import { type User } from './user'

export type UserRankingInfo = {
  user: User
  finished_count: number
  ranking: number
  follow_status?: boolean
}

export type GenreUserRanking = {
  genre: string
  users: UserRankingInfo[]
}

export type UserRankingResult = {
  top_users: UserRankingInfo[]
  top_genre_users: GenreUserRanking[]
}
