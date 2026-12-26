import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'
import { randomBytes } from 'crypto'
import fs from 'fs/promises'
import path from 'path'

const prisma = new PrismaClient()

async function runSeed(seed: any) {
  // Users
  if (seed.users) {
    console.log('  Seeding Users...')
    for (const user of seed.users) {
      // Seed user. A plaintext password may be given for local test users (seed-data-dev.json).
      // System accounts (seed-data-core.json) carry none and get a random one nobody knows;
      // set SEED_SYSTEM_PASSWORD to log in as them on a local database.
      // Existing users are left untouched (update: {}), so this never changes a live password.
      const password = user.password ?? process.env.SEED_SYSTEM_PASSWORD ?? randomBytes(32).toString('hex')
      await prisma.user.upsert({
        where: { userId: user.userId },
        update: {},
        create: {
          userId: user.userId,
          userName: user.userName,
          password: await hash(password, 10)
        }
      })
    }
  }
  
  // GearCategories
  if (seed.gearCategories) {
    console.log('  Seeding GearCategories...')
    for (const gearCategory of seed.gearCategories) {
      // Seed gearCategory
      await prisma.gearCategory.upsert({
        where: { gearCategoryId: gearCategory.gearCategoryId },
        update: {},
        create: {
          ...gearCategory
        }
      })
    }
  }
  
  // Gears
  if (seed.gears) {
    console.log('  Seeding Gears...')
    for (const gear of seed.gears) {
      // Seed gear
      await prisma.gear.upsert({
        where: { gearId: gear.gearId },
        update: {},
        create: {
          ...gear   
        }
      })
    }
  }

  // Factions (must exist before SquadTypes)
  if (seed.factions) {
    console.log('  Seeding Factions...')
    for (const faction of seed.factions) {
      await prisma.faction.upsert({
        where: { factionId: faction.factionId },
        update: {},
        create: {
          ...faction
        }
      })
    }
  }

  // SquadTypes
  // defaultSquadId references a Squad, and Squads reference SquadTypes, so create
  // SquadTypes without it and link the default squads after Squads are seeded.
  if (seed.squadTypes) {
    console.log('  Seeding SquadTypes...')
    for (const squadType of seed.squadTypes) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { defaultSquadId, ...squadTypeData } = squadType
      await prisma.squadType.upsert({
        where: { squadTypeId: squadType.squadTypeId },
        update: {},
        create: {
          ...squadTypeData
        },
      })
    }
  }

  // UnitTypes
  if (seed.unitTypes) {
    console.log('  Seeding UnitTypes...')
    for (const unitType of seed.unitTypes) {
      await prisma.unitType.upsert({
        where: { unitTypeId: unitType.unitTypeId },
        update: {},
        create: {
          ...unitType,
        },
      })
    }
  }

  // Squads
  if (seed.squads) {
    console.log('  Seeding squads...')
    for (const squad of seed.squads) {
      // Seed squad
      await prisma.squad.upsert({
        where: { squadId: squad.squadId },
        update: {},
        create: {
          ...squad
        }
      })
    }
  }
  
  // Link SquadTypes to their default Squads now that Squads exist
  if (seed.squadTypes) {
    console.log('  Linking SquadType default squads...')
    for (const squadType of seed.squadTypes) {
      if (!squadType.defaultSquadId) continue
      await prisma.squadType.updateMany({
        where: { squadTypeId: squadType.squadTypeId, defaultSquadId: null },
        data: { defaultSquadId: squadType.defaultSquadId }
      })
    }
  }

  // Units
  if (seed.units) {
    console.log('  Seeding Units...')
    for (const unit of seed.units) {
      // Seed unit
      const u = JSON.parse(JSON.stringify(unit))
      await prisma.unit.upsert({
        where: { unitId: unit.unitId },
        update: {},
        create: {
          ...u
        }
      })
    }
  }
  
  // Specials
  if (seed.specials) {
    console.log('  Seeding Specials...')
    for (const special of seed.specials) {
      // Seed special
      const spec = JSON.parse(JSON.stringify(special))
      await prisma.special.upsert({
        where: { specialId: spec.specialId },
        update: {},
        create: {
          ...spec
        }
      })
    }
  }
  
  // Medals
  if (seed.medals) {
    console.log('  Seeding Medals...')
    for (const medal of seed.medals) {
      // Seed medal
      const med = JSON.parse(JSON.stringify(medal))
      await prisma.medal.upsert({
        where: { medalId: med.medalId },
        update: {},
        create: {
          ...med
        }
      })
    }
  }
  
  // Finally, update special users' passwords so they can't log in
  await prisma.user.updateMany(
    {
      data: {
        password: 'NoCantLogInGetOutOfhere'
      },
      where: {
        OR: [
          { userId: { in: ['ruinstars', 'pve'] } },
          { userName: { in: ['ruinstars', 'pve'] } }
        ]
      }
    }
  )
}

async function main() {
  console.log('🌱 Seeding core data...')

  // Load core data
  const dataPath = path.join(__dirname, 'seed-data-core.json')
  const json = await fs.readFile(dataPath, 'utf-8')
  const seed = JSON.parse(json)

  // Run the seed
  await runSeed(seed)

  console.log('✅ Seeding complete.')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(() => {
    prisma.$disconnect()
  })
