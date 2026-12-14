import { type UserRankingResult } from '../../../types/ranking'
import Cookies from 'js-cookie'

export const getUserRankingResult = async (): Promise<UserRankingResult[]> => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/rankings/users`, {
    headers: {
      'Content-Type': 'application/json',
      'access-token': Cookies.get('_access_token') ?? '',
      client: Cookies.get('_client') ?? '',
      uid: Cookies.get('_uid') ?? '',
    },
  })

  const json = await res.json()
  if (!res.ok) throw new Error(json?.error || 'ユーザー情報の取得に失敗しました')

  return json
}
