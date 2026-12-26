/*
  Parsers for squad and unit request bodies. A body is checked field by field before it
  reaches a service, so a wrong type or an out-of-range value gets a 400 that says what
  is wrong instead of failing inside Prisma as a 500. Only the fields named here get
  through: anything else in the body is dropped.
*/

const MAX_INT = 2147483647
const MAX_NAME_LENGTH = 250 // VARCHAR(250) columns like names etc.
const MAX_TEXT_LENGTH = 10000 // Longer descriptive text columns
const MAX_ID_LIST_LENGTH = 2000 // Comma-separated gearids

export type Parsed<T> = { data: T; error?: undefined } | { data?: undefined; error: string }

/** Thrown by the field checkers; caught by parse() and turned into { error }. */
class InputError extends Error {}

function parse<T>(build: () => T): Parsed<T> {
  try {
    return { data: build() }
  } catch (err) {
    if (err instanceof InputError) return { error: err.message }
    throw err
  }
}

function asObject(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new InputError('Request body must be a JSON object')
  }
  return body as Record<string, unknown>
}

function name(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '' || value.length > MAX_NAME_LENGTH) {
    throw new InputError(`${field} must be text of 1 to ${MAX_NAME_LENGTH} characters`)
  }
  return value.trim()
}

/** Like name(), but may be blank (the unit editor allows clearing a unit's name). */
function blankableName(value: unknown, field: string): string {
  if (value === null) return ''
  if (typeof value !== 'string' || value.length > MAX_NAME_LENGTH) {
    throw new InputError(`${field} must be text of at most ${MAX_NAME_LENGTH} characters`)
  }
  return value.trim()
}

function id(value: unknown, field: string): string {
  if (typeof value !== 'string' || value === '' || value.length > 20) {
    throw new InputError(`${field} must be a valid id`)
  }
  return value
}

function optionalText(value: unknown, field: string, maxLength = MAX_TEXT_LENGTH): string | null {
  if (value === null || value === '') return null
  if (typeof value !== 'string' || value.length > maxLength) {
    throw new InputError(`${field} must be text of at most ${maxLength} characters`)
  }
  return value
}

function wholeNumber(value: unknown, field: string, min: number): number {
  if (!Number.isInteger(value) || (value as number) < min || (value as number) > MAX_INT) {
    throw new InputError(`${field} must be a whole number of at least ${min}`)
  }
  return value as number
}

function bool(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') throw new InputError(`${field} must be true or false`)
  return value
}

// ---- Squads ----

export type SquadUpdates = {
  squadName?: string
  description?: string | null
  notes?: string | null
  maxGP?: number
  turn?: number
  MP?: number
  TO?: number
}

/** PATCH /api/squads/[squadId]. Campaigns are saved through /campaign, never here. */
export function parseSquadUpdates(body: unknown): Parsed<SquadUpdates> {
  return parse(() => {
    const b = asObject(body)
    const data: SquadUpdates = {}
    if (b.squadName !== undefined) data.squadName = name(b.squadName, 'squadName')
    if (b.description !== undefined) data.description = optionalText(b.description, 'description')
    if (b.notes !== undefined) data.notes = optionalText(b.notes, 'notes')
    if (b.maxGP !== undefined) data.maxGP = wholeNumber(b.maxGP, 'maxGP', 0)
    if (b.turn !== undefined) data.turn = wholeNumber(b.turn, 'turn', 1)
    if (b.MP !== undefined) data.MP = wholeNumber(b.MP, 'MP', 0)
    if (b.TO !== undefined) data.TO = wholeNumber(b.TO, 'TO', 0)
    return data
  })
}

/** POST /api/squads */
export function parseNewSquad(body: unknown): Parsed<{ squadName: string; squadTypeId: string }> {
  return parse(() => {
    const b = asObject(body)
    return {
      squadName: name(b.squadName, 'squadName'),
      squadTypeId: id(b.squadTypeId, 'squadTypeId'),
    }
  })
}

/** POST /api/squads/[squadId]/clone. The name is optional: the route picks one when it is missing. */
export function parseCloneSquad(body: unknown): Parsed<{ squadName?: string }> {
  return parse(() => {
    const b = body == null ? {} : asObject(body)
    return b.squadName === undefined || b.squadName === null || b.squadName === ''
      ? {}
      : { squadName: name(b.squadName, 'squadName') }
  })
}

// ---- Units ----

export type UnitUpdates = {
  unitName?: string
  unitTypeId?: string
  gearIds?: string | null
  medalIds?: string | null
  currHIT?: number
  isActivated?: boolean
}

/** PATCH /api/units/[unitId] */
export function parseUnitUpdates(body: unknown): Parsed<UnitUpdates> {
  return parse(() => {
    const b = asObject(body)
    const data: UnitUpdates = {}
    if (b.unitName !== undefined) data.unitName = blankableName(b.unitName, 'unitName')
    if (b.unitTypeId !== undefined) data.unitTypeId = id(b.unitTypeId, 'unitTypeId')
    if (b.gearIds !== undefined) data.gearIds = optionalText(b.gearIds, 'gearIds', MAX_ID_LIST_LENGTH)
    if (b.medalIds !== undefined) data.medalIds = optionalText(b.medalIds, 'medalIds', MAX_ID_LIST_LENGTH)
    if (b.currHIT !== undefined) data.currHIT = wholeNumber(b.currHIT, 'currHIT', 0)
    if (b.isActivated !== undefined) data.isActivated = bool(b.isActivated, 'isActivated')
    return data
  })
}

export type NewUnit = {
  squadId: string
  unitTypeId: string
  unitName: string
  gearIds: string | null
  medalIds: string | null
  currHIT?: number
}

/** POST /api/units */
export function parseNewUnit(body: unknown): Parsed<NewUnit> {
  return parse(() => {
    const b = asObject(body)
    return {
      squadId: id(b.squadId, 'squadId'),
      unitTypeId: id(b.unitTypeId, 'unitTypeId'),
      unitName: b.unitName === undefined ? '' : blankableName(b.unitName, 'unitName'),
      gearIds: b.gearIds === undefined ? null : optionalText(b.gearIds, 'gearIds', MAX_ID_LIST_LENGTH),
      medalIds: b.medalIds === undefined ? null : optionalText(b.medalIds, 'medalIds', MAX_ID_LIST_LENGTH),
      // Left out when missing: the route defaults it to the unit type's HIT
      currHIT: b.currHIT === undefined || b.currHIT === null ? undefined : wholeNumber(b.currHIT, 'currHIT', 0),
    }
  })
}

// ---- Reordering ----

/** POST /api/squads/reorder and /api/units/reorder: [{ <idField>: string, seq: number }] */
export function parseReorder<K extends 'squadId' | 'unitId'>(body: unknown, idField: K): Parsed<Array<Record<K, string> & { seq: number }>> {
  return parse(() => {
    if (!Array.isArray(body)) throw new InputError('Request body must be a list of { ' + idField + ', seq }')
    return body.map(item => {
      const b = asObject(item)
      return { [idField]: id(b[idField], idField), seq: wholeNumber(b.seq, 'seq', 0) } as Record<K, string> & { seq: number }
    })
  })
}

/** Reads the JSON body; returns undefined when it is not valid JSON so the parsers can reject it. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json()
  } catch {
    return undefined
  }
}
