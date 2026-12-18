import { useEffect, useState, type MouseEvent } from 'react'
import { getUserRankingResult } from '../_hooks/get-user-ranking'
import { useNotification } from '../../hooks/use-notification'
import { type UserRankingInfo, type UserRankingResult } from '../../../types/ranking'
import Spinner from '../../components/layouts/ui/spinner'
import { UserRankingList } from '../_components/user-ranking-list'
import { useSidebarMaxHeight } from '../_hooks/use-sidebar-max-height'
import { RankingTabs } from '../_components/ranking-tabs'

// サイドバーを固定する位置(lg:top-24)と、画面下端との余白(px)
const SIDEBAR_STICKY_TOP = 96
const SIDEBAR_BOTTOM_GAP = 32

type RankingSection = {
  id: string
  label: string
  users: UserRankingInfo[]
}

// ジャンル名は日本語や記号を含むため、アンカー用の id は並び順から作る
const toSections = ({ top_users, top_genre_users }: UserRankingResult): RankingSection[] => [
  { id: 'ranking-overall', label: '総合', users: top_users },
  ...top_genre_users.map(({ genre, users }, i) => ({
    id: `ranking-genre-${i}`,
    label: genre,
    users,
  })),
]

// URL にハッシュを残さず、固定ヘッダーの下へなめらかにスクロールさせる
const scrollToSection = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const UserRanking = () => {
  const { notify } = useNotification()
  const [userRanking, setUserRanking] = useState<UserRankingResult>({
    top_users: [],
    top_genre_users: [],
  })
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const sidebarRef = useSidebarMaxHeight<HTMLElement>(
    SIDEBAR_STICKY_TOP,
    SIDEBAR_BOTTOM_GAP,
    !isLoading,
  )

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

  // 同じユーザーが総合と各ジャンルに載るため、すべてのランキングで状態をそろえる
  const handleFollowStatusChange = (userId: number, followStatus: boolean) => {
    const update = (users: UserRankingInfo[]) =>
      users.map((info) =>
        info.user.id === userId ? { ...info, follow_status: followStatus } : info,
      )

    setUserRanking((prev) => ({
      top_users: update(prev.top_users),
      top_genre_users: prev.top_genre_users.map((genreRanking) => ({
        ...genreRanking,
        users: update(genreRanking.users),
      })),
    }))
  }

  if (isLoading) return <Spinner message="ランキングを読み込み中..." />

  const sections = toSections(userRanking)

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-8">
      {/* 広い画面ではサイドバーと同じ列幅でタブを左に置き、見出しをランキングの左端にそろえる */}
      <div className="flex flex-col gap-6 border-b border-base-300 pt-6 pb-6 lg:grid lg:grid-cols-[9rem_minmax(0,1fr)] lg:items-center lg:gap-x-12">
        <RankingTabs />
        <div className="flex flex-col gap-1 pl-2 lg:pl-0">
          <h1 className="m-0! text-2xl! font-bold! tracking-normal! text-base-content!">
            読書量ランキング
          </h1>
          <p className="text-sm text-base-content/70">
            読み終えた本の数が多いユーザー上位5名を、総合とジャンルごとに掲載しています。
          </p>
          <p className="text-xs text-base-content/50">
            ※ 読み終えた本の数が同じ場合は、先に読み終えたユーザーが上位になります。
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-8 pt-8 lg:grid lg:grid-cols-[9rem_minmax(0,1fr)] lg:gap-x-12">
        <aside
          ref={sidebarRef}
          className="lg:sticky lg:top-24 lg:max-h-(--sidebar-max-h) lg:self-start lg:overflow-y-auto lg:overscroll-contain"
        >
          <nav aria-label="ランキングの種類">
            <ul className="flex gap-x-5 gap-y-1 overflow-x-auto text-sm lg:flex-col lg:overflow-visible lg:border-l lg:border-base-300">
              {sections.map(({ id, label }) => (
                <li key={id} className="shrink-0">
                  <a
                    href={`#${id}`}
                    onClick={(e) => scrollToSection(e, id)}
                    className="block py-1.5 whitespace-nowrap text-base-content/70 transition-colors hover:text-primary lg:-ml-px lg:border-l-2 lg:border-transparent lg:pl-4 lg:hover:border-primary"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="grid min-w-0 gap-x-12 gap-y-14 xl:grid-cols-2">
          {sections.map(({ id, label, users }) => (
            <section key={id} id={id} className="flex scroll-mt-24 flex-col gap-2">
              <h2 className="m-0! flex items-center gap-3 border-b-2 border-base-content pb-2">
                <span className="text-lg font-bold text-base-content">{label}</span>
                <span className="badge badge-sm">{users.length}名</span>
              </h2>
              <UserRankingList users={users} onFollowStatusChange={handleFollowStatusChange} />
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export default UserRanking
