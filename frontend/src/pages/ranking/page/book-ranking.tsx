import { useEffect, useState, type MouseEvent } from 'react'
import { getBookRankingResult } from '../_hooks/get-book-ranking'
import { useNotification } from '../../hooks/use-notification'
import { type BookRankingInfo, type BookRankingResult } from '../../../types/ranking'
import Spinner from '../../components/layouts/ui/spinner'
import { BookRankingList } from '../_components/book-ranking-list'
import { useSidebarMaxHeight } from '../_hooks/use-sidebar-max-height'
import { RankingTabs } from '../_components/ranking-tabs'

// サイドバーを固定する位置(lg:top-24)と、画面下端との余白(px)
const SIDEBAR_STICKY_TOP = 96
const SIDEBAR_BOTTOM_GAP = 32

type RankingSection = {
  id: string
  label: string
  books: BookRankingInfo[]
}

// ジャンル名は日本語や記号を含むため、アンカー用の id は並び順から作る
const toSections = ({
  top_books,
  favorite_books,
  interested_books,
  top_genre_books,
}: BookRankingResult): RankingSection[] => [
  { id: 'ranking-overall', label: '総合', books: top_books },
  { id: 'ranking-favorite', label: 'お気に入り', books: favorite_books },
  { id: 'ranking-interested', label: '気になる', books: interested_books },
  ...top_genre_books.map(({ genre, books }, i) => ({
    id: `ranking-genre-${i}`,
    label: genre,
    books,
  })),
]

// URL にハッシュを残さず、固定ヘッダーの下へなめらかにスクロールさせる
const scrollToSection = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const BookRanking = () => {
  const { notify } = useNotification()
  const [bookRanking, setBookRanking] = useState<BookRankingResult>({
    top_books: [],
    top_genre_books: [],
    favorite_books: [],
    interested_books: [],
  })
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const sidebarRef = useSidebarMaxHeight<HTMLElement>(
    SIDEBAR_STICKY_TOP,
    SIDEBAR_BOTTOM_GAP,
    !isLoading,
  )

  useEffect(() => {
    let ignore = false

    getBookRankingResult()
      .then((bookRankingResult) => {
        if (ignore) return
        setBookRanking(bookRankingResult)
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

  const sections = toSections(bookRanking)

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-8">
      <div className="flex flex-col gap-6 border-b border-base-300 pt-6 pb-6 lg:grid lg:grid-cols-[9rem_minmax(0,1fr)] lg:items-center lg:gap-x-12">
        <RankingTabs />
        <div className="flex flex-col gap-1 pl-2 lg:pl-0">
          <h1 className="m-0! text-2xl! font-bold! tracking-normal! text-base-content!">
            人気の本ランキング
          </h1>
          <p className="text-sm text-base-content/70">
            本棚に登録したユーザーが多い本上位5冊を、総合・お気に入り・気になる・ジャンルごとに掲載しています。
          </p>
          <p className="text-xs text-base-content/50">
            ※ 登録したユーザー数が同じ場合は、新しく登録された本が上位になります。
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
          {sections.map(({ id, label, books }) => (
            <section key={id} id={id} className="flex scroll-mt-24 flex-col gap-2">
              <h2 className="m-0! flex items-center gap-3 border-b-2 border-base-content pb-2">
                <span className="text-lg font-bold text-base-content">{label}</span>
                <span className="badge badge-sm">{books.length}冊</span>
              </h2>
              <BookRankingList books={books} />
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export default BookRanking
