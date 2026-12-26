import { prisma, type AppPrismaClient } from '@/src/lib/prisma'

export abstract class BaseRepository {
  protected prisma: AppPrismaClient

  constructor() {
    this.prisma = prisma
  }
}
