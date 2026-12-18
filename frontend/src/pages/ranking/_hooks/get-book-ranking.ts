import { type BookRankingResult } from '../../../types/ranking'
import Cookies from 'js-cookie'

export const getBookRankingResult = async (): Promise<BookRankingResult> => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/rankings/books`, {
    headers: {
      'Content-Type': 'application/json',
      'access-token': Cookies.get('_access_token') ?? '',
      client: Cookies.get('_client') ?? '',
      uid: Cookies.get('_uid') ?? '',
    },
  })

  const json = await res.json()
  if (!res.ok) throw new Error(json?.error || 'ランキングの取得に失敗しました')

  return json
}
