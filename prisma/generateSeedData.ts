/*
  This file contains code to pull data from the main database to be converted to JSON objects for seeding.
  This is used when playtesting and maintenance involves updates directly in the DB and we want to rebuild the seeding scripts for others to contribute to the project.
*/

import { PrismaClient } from '@prisma/client'
import fs from 'fs/promises'
import path from 'path'

const prisma = new PrismaClient()

// System accounts whose squads ship with the seed data:
// - ruinstars: starter/default squads
// - pve: NPC squads used by the Missions rulebook (matched by userId or userName, same as the rules pages)
const SEED_USER_IDS = ['ruinstars', 'pve']
const seedUserFilter = {
  OR: [
    { userId: { in: SEED_USER_IDS } },
    { userName: { in: SEED_USER_IDS } }
  ]
}

async function exportCoreData() {
  try {
    // Get data from database
    const [
      factions,
      squadTypes,
      gearCategories,
      gears,
      unitTypes, 
      specials,
      users,
      squads,
      units
    ] = await Promise.all([
      prisma.faction.findMany({ orderBy: { seq: 'asc' } }),
      prisma.squadType.findMany({ orderBy: { seq: 'asc' } }),
      prisma.gearCategory.findMany({ orderBy: { seq: 'asc' } }),
      prisma.gear.findMany({ orderBy: { gearId: 'asc' } }),
      prisma.unitType.findMany({ orderBy: [{ squadTypeId: 'asc' }, { seq: 'asc' }] }),
      prisma.special.findMany({ orderBy: [{scope: 'asc'}, {code: 'asc' }]}),
      // Never export password hashes: this file is committed to a public repo.
      // seed.ts gives these accounts a random password instead.
      prisma.user.findMany({ where: seedUserFilter, select: { userId: true, userName: true } }),
      prisma.squad.findMany({
        where: { user: seedUserFilter },
        orderBy: [{ userId: 'asc' }, { seq: 'asc' }]
      }),
      prisma.unit.findMany({
        where: { squad: { user: seedUserFilter } },
        orderBy: [{ squadId: 'asc' }, { seq: 'asc' }]
      })
    ])

    // Combine into single object
    const coreData = {
      factions,
      squadTypes,
      gearCategories,
      gears,
      unitTypes,
      specials,
      users,
      squads,
      units
    }

    // Write to file
    await fs.writeFile(
      path.join(__dirname, '../prisma/seed-data-core.json'),
      JSON.stringify(coreData, null, 2)
    )

    console.log('Core data exported successfully')
  } catch (error) {
    console.error('Error exporting core data:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Run if called directly
if (require.main === module) {
  exportCoreData()
}
