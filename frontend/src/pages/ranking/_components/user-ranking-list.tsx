import { type UserRankingInfo } from '../../../types/ranking'
import { EmptyState } from '../../components/empty-state'
import { UserRankingRow } from './user-ranking-row'

type UserRankingListProps = {
  users: UserRankingInfo[]
  onFollowStatusChange: (userId: number, followStatus: boolean) => void
}

export const UserRankingList = ({ users, onFollowStatusChange }: UserRankingListProps) => {
  if (users.length === 0)
    return (
      <EmptyState
        title="ランキングはまだありません"
        description="本を読み終えるとランキングに反映されます"
      />
    )

  return (
    <ol>
      {users.map((rankingInfo) => (
        <UserRankingRow
          key={rankingInfo.user.id}
          rankingInfo={rankingInfo}
          onFollowStatusChange={onFollowStatusChange}
        />
      ))}
    </ol>
  )
}
