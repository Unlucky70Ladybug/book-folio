import { type BookRankingInfo } from '../../../types/ranking'
import { EmptyState } from '../../components/empty-state'
import { BookRankingRow } from './book-ranking-row'

type BookRankingListProps = {
  books: BookRankingInfo[]
}

export const BookRankingList = ({ books }: BookRankingListProps) => {
  if (books.length === 0)
    return (
      <EmptyState
        title="ランキングはまだありません"
        description="本棚に本が登録されるとランキングに反映されます"
      />
    )

  return (
    <ol>
      {books.map((rankingInfo) => (
        <BookRankingRow key={rankingInfo.book.id} rankingInfo={rankingInfo} />
      ))}
    </ol>
  )
}
