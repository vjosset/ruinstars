import { getAuthSession } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { UnitService } from '@/services/unit.service'
import { SquadService } from '@/services/squad.service'
import { UnitTypeService } from '@/services/unitType.service'
import { parseUnitUpdates, readJson } from '@/lib/utils/requestInput'

// Get a Unit
export async function GET(req: Request, { params }: { params: Promise<{ unitId: string }> }) {
  const { unitId } = await params
  const unit = await UnitService.getUnit(unitId)
  if (!unit) return new NextResponse('Not Found', { status: 404 })

  return NextResponse.json(unit)
}

// Update a Unit
export async function PATCH(req: Request, { params }: { params: Promise<{ unitId: string }> }) {
  const { unitId } = await params
  const parsed = parseUnitUpdates(await readJson(req))
  if (parsed.error !== undefined) return new NextResponse(parsed.error, { status: 400 })
  const updates = parsed.data

  const session = await getAuthSession()
  if (!session?.user) return new NextResponse('Unauthorized', { status: 401 })

  const unit = await UnitService.getUnit(unitId)

  const squad = (unit && unit.squadId) ? await SquadService.getSquadRow(unit.squadId) : null

  if (!unit || !squad || squad.userId !== session.user.userId) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  // A unit can only change to a unit type of its own squad's type
  if (updates.unitTypeId !== undefined && updates.unitTypeId !== unit.unitTypeId) {
    const unitType = await UnitTypeService.getUnitTypeRow(updates.unitTypeId)
    if (!unitType || unitType.squadTypeId !== squad.squadTypeId) {
      return new NextResponse('unitTypeId does not belong to this squad\'s type', { status: 400 })
    }
  }

  const newUnit = await UnitService.updateUnit(unitId, updates)

  if (!newUnit) return new NextResponse('Error', { status: 500 })

  const finalUnit = await UnitService.getUnit(unitId)
  if (!finalUnit) return new NextResponse('Error', { status: 500 })
  return NextResponse.json(finalUnit.toPlain())
}

// Delete a unit
export async function DELETE(req: Request, { params }: { params: Promise<{ unitId: string }> }) {
  const { unitId } = await params
  const session = await getAuthSession()
  if (!session?.user) return new NextResponse('Unauthorized', { status: 401 })

  const unit = await UnitService.getUnitRow(unitId)

  const squad = (unit && unit.squadId) ? await SquadService.getSquadRow(unit.squadId) : null

  if (!unit || !squad || squad.userId !== session.user.userId) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  await UnitService.deleteUnit(unitId)
  return NextResponse.json({ success: true })
}
