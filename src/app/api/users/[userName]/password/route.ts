import { getAuthSession } from '@/lib/auth'
import { MIN_PASSWORD_LENGTH } from '@/lib/config/game_config'
import { prisma } from '@/lib/prisma'
import { UserService } from '@/services'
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

  if (password.length < MIN_PASSWORD_LENGTH) {
    return new NextResponse(`Password is too short (minimum ${MIN_PASSWORD_LENGTH} characters)`, { status: 400 })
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
    data: { password: hashed },
    select: { password: true }
  })
  
  // If update is successful, res should be the updated user.
  if (!res || res.password !== hashed) {
    // This branch is rarely reached because Prisma should either return the updated record or throw an error, but it's a safeguard.
    return new NextResponse('Failed to update password', { status: 500 })
  }

  const user = await UserService.getUser(session.user.userId)
  return NextResponse.json(user)
}
