import { getAuthSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { UserService } from '@/services'
import { isRateLimited } from '@/lib/rateLimit'
import { compare, hash } from 'bcryptjs'
import { NextResponse } from 'next/server'

export async function PUT(req: Request, { params }: { params: Promise<{ userName: string }> }) {
  const { userName } = await params
  const { currentPassword, password } = await req.json()

  const session = await getAuthSession()
  if (!session?.user || session.user.userName !== userName) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  if (typeof currentPassword !== 'string' || typeof password !== 'string') {
    return new NextResponse('Missing fields', { status: 400 })
  }

  if (password.length < 6) {
    return new NextResponse('Password is too short (minimum 6 characters)', { status: 400 })
  }

  if (isRateLimited(`password:${session.user.userId}`, 10, 15 * 60 * 1000)) {
    return new NextResponse('Too many attempts. Please try again later.', { status: 429 })
  }

  const existing = await prisma.user.findUnique({
    where: { userId: session.user.userId },
    select: { password: true }
  })
  if (!existing || !(await compare(currentPassword, existing.password))) {
    return new NextResponse('Current password is incorrect', { status: 403 })
  }

  const hashed = await hash(password, 10)

  const res = await prisma.user.update( {
    where: { userId: session.user.userId },
    data: { password: hashed }
  })
  
  // If update is successful, res should be the updated user.
  if (!res || res.password !== hashed) {
    // This branch is rarely reached because Prisma should either return the updated record or throw an error, but it's a safeguard.
    return new NextResponse('Failed to update password', { status: 500 })
  }

  const user = await UserService.getUser(session.user.userId)
  return NextResponse.json(user)
}
