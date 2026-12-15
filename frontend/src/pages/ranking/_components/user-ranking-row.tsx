import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useNotification } from '../../hooks/use-notification'
import { type UserRankingInfo } from '../../../types/ranking'
import { type RelationshipStats } from '../../../types/relationship'
import { postFollow } from '../../relationship/_hooks/post-follow'
import { deleteFollow } from '../../relationship/_hooks/delete-follow'
import FollowButton from '../../relationship/_components/follow'
import UnFollowButton from '../../relationship/_components/unfollow'
import defaultUserImage from '../../../assets/default_user_image.png'

// 1位だけ主張させ、4位以降は数字を薄くして上位との差をつける
const rankNumberStyle = (ranking: number) => {
  if (ranking === 1) return 'text-3xl text-primary'
  if (ranking <= 3) return 'text-2xl text-base-content'
  return 'text-xl text-base-content/40'
}

type UserRankingRowProps = {
  rankingInfo: UserRankingInfo
  onFollowStatusChange: (userId: number, followStatus: boolean) => void
}

export const UserRankingRow = ({ rankingInfo, onFollowStatusChange }: UserRankingRowProps) => {
  const { user, finished_count, ranking, follow_status } = rankingInfo
  const { notify } = useNotification()
  const [isRelationshipLoading, setIsRelationshipLoading] = useState<boolean>(false)

  const handleFollowToggle = async (
    action: (id: number) => Promise<RelationshipStats>,
    message: string,
  ) => {
    if (!user?.id) return
    setIsRelationshipLoading(true)
    try {
      await action(user.id)
      // 成功したらフォロー状態は現在の反対になる
      onFollowStatusChange(user.id, !follow_status)
      notify(message, 'success')
    } catch {
      notify('操作に失敗しました', 'error')
    } finally {
      setIsRelationshipLoading(false)
    }
  }

  return (
    <li className="flex items-center gap-4 border-b border-base-300 py-4 last:border-b-0">
      <span
        className={`w-10 shrink-0 text-center font-bold tabular-nums ${rankNumberStyle(ranking)}`}
        aria-label={`${ranking}位`}
      >
        {ranking}
      </span>
      <Link to={`/bookshelf/${user.id}`} className="avatar shrink-0">
        <div className="w-10 rounded-full">
          <img src={user.avatarImage ?? defaultUserImage} alt={`${user.name}さんのアイコン`} />
        </div>
      </Link>
      <Link
        to={`/bookshelf/${user.id}`}
        className="link link-hover min-w-0 flex-1 truncate font-semibold"
      >
        {user.name}
      </Link>
      <p className="shrink-0 text-right tabular-nums">
        <span className="text-lg font-bold">{finished_count}</span>
        <span className="ml-1 text-sm text-base-content/60">冊</span>
      </p>
      {/* 自分の行はボタンの代わりにバッジを置き、列の幅をそろえる */}
      <div className="flex w-28 shrink-0 justify-end">
        {follow_status === null && <span className="badge badge-sm badge-neutral">自分</span>}
        {follow_status === false && (
          <FollowButton
            onClick={() => handleFollowToggle(postFollow, 'フォローしました')}
            isLoading={isRelationshipLoading}
          />
        )}
        {follow_status === true && (
          <UnFollowButton
            onClick={() => handleFollowToggle(deleteFollow, 'フォローを解除しました')}
            isLoading={isRelationshipLoading}
          />
        )}
      </div>
    </li>
  )
}
