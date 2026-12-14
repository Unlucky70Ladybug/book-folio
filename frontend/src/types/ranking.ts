import { type User } from './user'

export type UserRankingInfo = {
  user: User
  finished_count: Number
  ranking: Number
  follow_status?: boolean
}

export type RankingResult = {
  genre: string
  users: UserRankingInfo[]
}