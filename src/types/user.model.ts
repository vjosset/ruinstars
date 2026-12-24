import { Squad, SquadPlain } from '.'

export type UserPlain = {
  userId: string
  userName?: string | null
  eloRating?: number
  squads?: SquadPlain[] | null
}

export class User {
  userId: string
  userName: string
  eloRating?: number
  squads?: Squad[] | null

  constructor(data: {
    userId: string
    userName: string
    eloRating?: number
    squads?: Squad[] | null
  }) {
    this.userId = data.userId
    this.userName = data.userName
    this.eloRating = data.eloRating
    this.squads = data.squads ?? [] // Provide default empty array
  }

  toPlain(): UserPlain {
    return {
      userId: this.userId,
      userName: this.userName,
      eloRating: this.eloRating,
      squads: this.squads?.map((squad) => squad.toPlain()),
    }
  }
}
