import { getAuthSession } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { SquadService } from '@/services/squad.service'
import { Squad } from '@/types'

// The only fields an owner may change here. Never pass the raw body through: it could set
// userId, isSpotlight, eloRating, etc. Campaigns are saved through /campaign only.
const EDITABLE_FIELDS = ['squadName', 'description', 'notes', 'maxGP', 'turn', 'MP', 'TO'] as const

export async function GET(req: Request, { params }: { params: Promise<{ squadId: string }> }) {
  const { squadId } = await params

  // Get the Squad
  const squad = await SquadService.getSquad(squadId)

  // Return the Squad
  return NextResponse.json(squad)
}

export async function PATCH(req: Request, { params }: { params: Promise<{ squadId: string }> }) {
  const { squadId } = await params

  // Get the current user
  const session = await getAuthSession()

  // Check for unauthenticated
  if (!session?.user) return new NextResponse('Unauthorized', { status: 401 })

  // Get the Squad to update
  const squad = await SquadService.getSquadRow(squadId)

  // Check if this Squad belongs to current user
  if (!squad || squad.userId !== session.user.userId) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  // Keep only the editable fields from the request
  const body = await req.json()
  const updates: Partial<Squad> = Object.fromEntries(
    EDITABLE_FIELDS.filter(field => body?.[field] !== undefined).map(field => [field, body[field]])
  )

  // Run the update (returns the updated object)
  const updated = await SquadService.updateSquad(squadId, updates)

  return NextResponse.json(updated?.toPlain())
}

export async function DELETE(req: Request, { params }: { params: Promise<{ squadId: string }> }) {
  const { squadId } = await params
  
  // Get the current user
  const session = await getAuthSession()
  
  // Check for unauthenticated
  if (!session?.user) return new NextResponse('Unauthorized', { status: 401 })

  // Get the Squad to delete
  const squad = await SquadService.getSquadRow(squadId)
  
  // Check if this Squad belongs to current user
  if (!squad || squad.userId !== session.user.userId) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  // Delete the record
  await SquadService.deleteSquad(squadId)
  return NextResponse.json({ success: true })
}
