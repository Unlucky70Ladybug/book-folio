import { type ComparisonUser } from './user'

export type RelationshipStats = {
  following: ComparisonUser[]
  followers: ComparisonUser[]
  follow_status?: boolean
}
