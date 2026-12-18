import { type User } from './user'
import { type DisplayBook } from './book'
import { type Genre } from './genre'

export type UserRankingInfo = {
  user: User
  finished_count: number
  ranking: number
  follow_status: boolean | null
}

export type GenreUserRanking = {
  genre: string
  users: UserRankingInfo[]
}

export type UserRankingResult = {
  top_users: UserRankingInfo[]
  top_genre_users: GenreUserRanking[]
}

export type BookRankingInfo = {
  book: DisplayBook
  genres: Genre[]
  bookshelf_count: number
  ranking: number
}

export type GenreBookRanking = {
  genre: string
  books: BookRankingInfo[]
}

export type BookRankingResult = {
  top_books: BookRankingInfo[]
  top_genre_books: GenreBookRanking[]
  favorite_books: BookRankingInfo[]
  interested_books: BookRankingInfo[]
}
