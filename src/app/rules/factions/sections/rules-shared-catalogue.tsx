import WeaponTable from '@/components/shared/WeaponTable'
import { SpecialRule } from '@/lib/utils/specialRules'
import { Gear, UnitType } from '@/types'

type ChassisGroup = {
  name: string
  unitTypes: UnitType[]
}

/** Shared last word of the unit type names ("Light Melee", "Heavy Melee" → "Melee"), else all the names */
function getGroupName(unitTypes: UnitType[]): string {
  const lastWords = new Set(unitTypes.map(u => u.unitTypeName.split(' ').pop()))
  const [lastWord] = lastWords
  return lastWords.size === 1 && lastWord ? lastWord : unitTypes.map(u => u.unitTypeName).join(' / ')
}

/** Groups the unit types that share the same weapon list */
export function getChassisGroups(unitTypes: UnitType[]): ChassisGroup[] {
  const groups = new Map<string, UnitType[]>()
  for (const unitType of unitTypes) {
    const key = (unitType.weapons ?? []).map(w => w.gearId).sort().join(',')
    groups.set(key, [...(groups.get(key) ?? []), unitType])
  }
  return Array.from(groups.values()).map(members => ({ name: getGroupName(members), unitTypes: members }))
}

/** Which chassis can take this gear, e.g. "Melee only". Empty when all of them can. */
export function getRestriction(gearId: string, unitTypes: UnitType[], groups: ChassisGroup[]): string {
  const hasGear = (u: UnitType) => (u.gears ?? []).some(g => g.gearId === gearId)
  if (unitTypes.every(hasGear)) return ''

  const names = groups.flatMap(group => {
    const members = group.unitTypes.filter(hasGear)
    return members.length === group.unitTypes.length ? [group.name] : members.map(u => u.unitTypeName)
  })
  return `${names.join(', ')} only`
}

/** Most common GP cost in a list of gear, so that only the exceptions need their cost printed */
export function getUsualGP(gears: Gear[]): number {
  const counts = new Map<number, number>()
  for (const gear of gears) counts.set(gear.GP, (counts.get(gear.GP) ?? 0) + 1)
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0
}

/**
 * Replaces the unit cards for squad types whose units all pick from the same long lists.
 * Those lists don't fit on fixed-size printed cards, so each one is shown once.
 */
export default function RulesSharedCatalogue({ unitTypes, allSpecials }: { unitTypes: UnitType[], allSpecials: SpecialRule[] }) {
  return (
    <>
      <div className="section">
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-muted border-b border-border">
              <th><h6>Unit Type</h6></th>
              {['GP', 'ACT', 'ARM', 'HIT', 'Melee SKL', 'Ranged SKL'].map(label => (
                <th key={label} style={{ textAlign: 'center' }}><h6>{label}</h6></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {unitTypes.map(u => (
              <tr key={u.unitTypeId} className="border-b border-border">
                <td className="py-1 px-2"><strong>{u.unitTypeName}</strong></td>
                {[u.GP, u.ACT, u.ARM, u.HIT, u.MSK, u.RSK].map((value, idx) => (
                  <td key={idx} className="text-center py-1"><span className="stat text-main text-lg">{value}</span></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mt-4">
        {getChassisGroups(unitTypes).map(group => (
          <div key={group.unitTypes[0].unitTypeId} className="section">
            <h4>{group.name} Units</h4>
            <WeaponTable
              weapons={(group.unitTypes[0].weapons ?? []).map(w => w.toPlain())}
              allSpecials={allSpecials}
            />
          </div>
        ))}
      </div>
    </>
  )
}
