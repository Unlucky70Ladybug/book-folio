import { Link } from 'react-router-dom'
import { type UserRankingInfo } from '../../../types/ranking'
import { EmptyState } from '../../components/empty-state'
import defaultUserImage from '../../../assets/default_user_image.png'

// 上位3位はメダル色で強調し、ひと目で順位が分かるようにする
const rankStyle = (ranking: number) => {
  switch (ranking) {
    case 1:
      return 'bg-amber-400 text-amber-950 ring-2 ring-amber-300'
    case 2:
      return 'bg-slate-300 text-slate-800 ring-2 ring-slate-200'
    case 3:
      return 'bg-orange-400 text-orange-950 ring-2 ring-orange-300'
    default:
      return 'bg-base-200 text-base-content/70'
  }
}

type UserRankingListProps = {
  users: UserRankingInfo[]
}

export const UserRankingList = ({ users }: UserRankingListProps) => {
  if (users.length === 0)
    return (
      <EmptyState
        title="ランキングはまだありません"
        description="本を読み終えるとランキングに反映されます"
      />
    )

  return (
    <ol className="list rounded-box">
      {users.map(({ user, finished_count, ranking }) => (
        <li
          key={user.id}
          className={`list-row items-center ${ranking === 1 ? 'bg-amber-50/60' : ''}`}
        >
          <div
            className={`flex size-10 items-center justify-center rounded-full text-lg font-bold ${rankStyle(ranking)}`}
            aria-label={`${ranking}位`}
          >
            {ranking}
          </div>
          <Link to={`/bookshelf/${user.id}`} className="avatar">
            <div className="w-10 rounded-full">
              <img src={user.avatarImage ?? defaultUserImage} alt={`${user.name}さんのアイコン`} />
            </div>
          </Link>
          <Link
            to={`/bookshelf/${user.id}`}
            className="link link-hover list-col-grow self-center truncate font-semibold"
          >
            {user.name}
          </Link>
          <div className="self-center text-right">
            <span className="text-xl font-bold">{finished_count}</span>
            <span className="ml-1 text-sm text-base-content/60">冊</span>
          </div>
        </li>
      ))}
    </ol>
  )
}
