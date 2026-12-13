import { generateId } from '@/lib/id'
import { prisma } from '@/lib/prisma'
import { SquadService } from '@/services'
import { hash } from 'bcryptjs'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const { userName, password } = await req.json()

  if (!userName || !password || typeof userName !== 'string' || typeof password !== 'string') {
    return new NextResponse('Missing fields', { status: 400 })
  }

  if (userName.length < 4) {
    return new NextResponse('UserName is too short (minimum 4 characters)', { status: 400 })
  }

  if (password.length < 6) {
    return new NextResponse('Password is too short (minimum 6 characters)', { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { userName } })
  if (existing) {
    return new NextResponse('User already exists', { status: 409 })
  }

  const hashed = await hash(password, 10)

  const user = await prisma.user.create({
    data: {
      userId: generateId(6),
      userName,
      password: hashed,
    },
  })

  if (!user) return new NextResponse('Could not register new user', { status: 500 })

  // Now clone the default squad
  await SquadService.cloneSquad('DRN', user.userId, 'Swarm Drone Pod')
  await SquadService.cloneSquad('KF', user.userId, 'Krumpfists')
  await SquadService.cloneSquad('INT', user.userId, 'Interdictors')
  await SquadService.cloneSquad('FM', user.userId, 'First Mission')

  return NextResponse.json({ success: true, userid: user.userId })
}
