import { getAuthSession } from '@/lib/auth'
import { generateId } from '@/lib/id'
import { SquadService, UnitService } from '@/src/services'
import { NextResponse } from 'next/server'
import { UnitTypeService } from '@/services/unitType.service'
import { parseNewUnit, readJson } from '@/lib/utils/requestInput'

export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user) return new NextResponse('Unauthorized', { status: 401 })

  const parsed = parseNewUnit(await readJson(req))
  if (parsed.error !== undefined) return new NextResponse(parsed.error, { status: 400 })
  const { unitName, unitTypeId, squadId, gearIds, medalIds } = parsed.data

  const squad = await SquadService.getSquad(squadId)

  // Check if the squad belongs to this user
  if (!squad || squad?.userId !== session?.user.userId) return new NextResponse('Forbidden', { status: 403 })

  // The unit type must exist and belong to this squad's type
  const unitType = await UnitTypeService.getUnitTypeRow(unitTypeId)
  if (!unitType || unitType.squadTypeId !== squad.squadTypeId) {
    return new NextResponse('unitTypeId does not belong to this squad\'s type', { status: 400 })
  }
  // A new unit starts at full health unless told otherwise
  const currHIT = parsed.data.currHIT ?? unitType.HIT

  // Set the seq on this new unit to be the last one)
  const seq = squad.units? squad.units.length + 1 : 1

  const unit = await UnitService.createUnit({
    unitId: generateId(10),
    currHIT,
    unitName,
    squadId,
    unitTypeId,
    seq,
    gearIds,
    medalIds,
  })

  if (!unit) return new NextResponse('Failed to create unit', { status: 500 })
  return NextResponse.json(unit.toPlain())
}
