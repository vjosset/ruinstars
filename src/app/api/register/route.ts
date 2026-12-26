import { MIN_PASSWORD_LENGTH, getUserNameError } from '@/lib/config/game_config'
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

  const userNameError = getUserNameError(userName)
  if (userNameError) {
    return new NextResponse(userNameError, { status: 400 })
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return new NextResponse(`Password is too short (minimum ${MIN_PASSWORD_LENGTH} characters)`, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { userName }, select: { userId: true } })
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
