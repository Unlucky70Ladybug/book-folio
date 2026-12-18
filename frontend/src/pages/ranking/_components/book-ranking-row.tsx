import { Link } from 'react-router-dom'
import { type BookRankingInfo } from '../../../types/ranking'

// 1位だけ主張させ、4位以降は数字を薄くして上位との差をつける
const rankNumberStyle = (ranking: number) => {
  if (ranking === 1) return 'text-3xl text-primary'
  if (ranking <= 3) return 'text-2xl text-base-content'
  return 'text-xl text-base-content/40'
}

type BookRankingRowProps = {
  rankingInfo: BookRankingInfo
}

export const BookRankingRow = ({ rankingInfo }: BookRankingRowProps) => {
  const { book, genres, bookshelf_count, ranking } = rankingInfo

  return (
    <li className="flex items-center gap-4 border-b border-base-300 py-4 last:border-b-0">
      <span
        className={`w-10 shrink-0 text-center font-bold tabular-nums ${rankNumberStyle(ranking)}`}
        aria-label={`${ranking}位`}
      >
        {ranking}
      </span>
      <Link to={`/books/${book.isbn}/posts`} className="shrink-0">
        {book.large_image_url ? (
          <img
            src={book.large_image_url}
            alt={book.title}
            className="h-16 w-11 rounded object-cover shadow-sm"
          />
        ) : (
          <div className="flex h-16 w-11 items-center justify-center rounded bg-base-200 text-[10px] text-base-content/50">
            No Image
          </div>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link to={`/books/${book.isbn}/posts`} className="link link-hover truncate font-semibold">
          {book.title}
        </Link>
        <p className="truncate text-sm text-base-content/60">{book.author}</p>
        {genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {genres.map((genre) => (
              <span key={genre.id} className="badge badge-ghost badge-xs">
                {genre.name}
              </span>
            ))}
          </div>
        )}
      </div>
      <p className="shrink-0 text-right tabular-nums">
        <span className="text-lg font-bold">{bookshelf_count}</span>
        <span className="ml-1 text-sm text-base-content/60">人</span>
      </p>
    </li>
  )
}
