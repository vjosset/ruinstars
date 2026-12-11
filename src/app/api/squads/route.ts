import { getAuthSession } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { SquadService } from '@/services/squad.service'

// Create new squad
export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user) return new NextResponse('Unauthorized', { status: 401 })

  // Get the request payload
  const { squadName, squadTypeId } = await req.json()

  // Create the squad for the current user. Never pass the raw body through: it could set
  // isSpotlight, eloRating, etc.
  const squad = await SquadService.createSquad({ squadName, squadTypeId, userId: session.user.userId })

  return NextResponse.json(squad)
}
