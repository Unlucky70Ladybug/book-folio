import { useEffect, useState } from 'react'
import { getUserRankingResult } from '../_hooks/get-user-ranking'
import { useNotification } from '../../hooks/use-notification'
import { type UserRankingResult } from '../../../types/ranking'
import Spinner from '../../components/layouts/ui/spinner'
import { UserRankingList } from '../_components/user-ranking-list'

// 総合ランキングを表すタブのキー(ジャンル名と被らないよう null を使う)
const OVERALL_TAB = null

const Ranking = () => {
  const { notify } = useNotification()
  const [userRanking, setUserRanking] = useState<UserRankingResult>({
    top_users: [],
    top_genre_users: [],
  })
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [selectedGenre, setSelectedGenre] = useState<string | null>(OVERALL_TAB)

  useEffect(() => {
    let ignore = false

    getUserRankingResult()
      .then((userRankingResult) => {
        if (ignore) return
        setUserRanking(userRankingResult)
      })
      .catch((err) => {
        if (!ignore)
          notify(err instanceof Error ? err.message : 'ランキングの取得に失敗しました', 'error')
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [notify])

  if (isLoading) return <Spinner message="ランキングを読み込み中..." />

  const { top_users, top_genre_users } = userRanking
  const displayedUsers =
    selectedGenre === OVERALL_TAB
      ? top_users
      : (top_genre_users.find(({ genre }) => genre === selectedGenre)?.users ?? [])

  return (
    <div className="card card-border bg-base-100 mx-auto w-full max-w-2xl shadow-sm">
      <div className="card-body gap-4">
        <div>
          <h1 className="card-title text-2xl">読書量ランキング</h1>
          <p className="text-sm text-base-content/60">読み終えた本の数が多いユーザー上位5名</p>
        </div>

        {/* 総合とジャンルごとのランキングを切り替える。ジャンルが多い場合は横スクロール */}
        <div className="overflow-x-auto">
          <div role="tablist" className="tabs tabs-box w-max flex-nowrap">
            <button
              type="button"
              role="tab"
              className={`tab ${selectedGenre === OVERALL_TAB ? 'tab-active' : ''}`}
              aria-selected={selectedGenre === OVERALL_TAB}
              onClick={() => setSelectedGenre(OVERALL_TAB)}
            >
              総合
            </button>
            {top_genre_users.map(({ genre }) => (
              <button
                key={genre}
                type="button"
                role="tab"
                className={`tab whitespace-nowrap ${selectedGenre === genre ? 'tab-active' : ''}`}
                aria-selected={selectedGenre === genre}
                onClick={() => setSelectedGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        <UserRankingList users={displayedUsers} />

        <div role="note" className="alert alert-info alert-soft text-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="size-5 shrink-0 stroke-current"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>
            補足:読み終えた本の数が同じ場合は、先に読み終えたユーザーの方が上位になります。
          </span>
        </div>
      </div>
    </div>
  )
}

export default Ranking
