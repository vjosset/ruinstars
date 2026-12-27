import { GearCategory } from '@/types/gearCategory.model'
import { GearCategoryRepository } from '@/src/repositories/gear-category.repository'
import { SpecialService } from './special.service'
import { resolveGearDescription } from '@/lib/utils/gearDescriptions'

export class GearCategoryService {
  private static repository = new GearCategoryRepository()

  static async getGearCategoryRow(gearCategoryId: string): Promise<GearCategory | null> {
    return this.repository.getGearCategoryRow(gearCategoryId)
  }

  static async getGearCategory(gearCategoryId: string): Promise<GearCategory | null> {
    const category = await this.repository.getGearCategory(gearCategoryId)
    if (!category) return null

    const allSpecials = await SpecialService.getAllSpecials()
    category.gears.forEach(gear => {
      gear.description = resolveGearDescription(gear.description, allSpecials)
    })
    return category
  }

  static async getAllGearCategories(): Promise<GearCategory[]> {
    return this.repository.getAllGearCategories()
  }
}
