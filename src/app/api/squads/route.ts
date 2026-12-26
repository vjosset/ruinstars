import { getAuthSession } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { SquadService } from '@/services/squad.service'
import { SquadTypeService } from '@/services/squadType.service'
import { parseNewSquad, readJson } from '@/lib/utils/requestInput'

// Create new squad
export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user) return new NextResponse('Unauthorized', { status: 401 })

  // Get the request payload
  const parsed = parseNewSquad(await readJson(req))
  if (parsed.error !== undefined) return new NextResponse(parsed.error, { status: 400 })
  const { squadName, squadTypeId } = parsed.data

  if (!(await SquadTypeService.getSquadTypeRow(squadTypeId))) {
    return new NextResponse('Unknown squadTypeId', { status: 400 })
  }

  // Create the squad for the current user. Never pass the raw body through: it could set
  // isSpotlight, eloRating, etc.
  const squad = await SquadService.createSquad({ squadName, squadTypeId, userId: session.user.userId })

  return NextResponse.json(squad)
}
