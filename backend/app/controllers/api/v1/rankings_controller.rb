class Api::V1::RankingsController < ApplicationController
  before_action :authenticate_user!

  def users
    top_users = User.joins(:bookshelves)
                    .where.not(id: User.guest.id)
                    .where(bookshelves: { reading_status: :finished })
                    .group(:id)
                    .select("users.*, COUNT(bookshelves.id) AS finished_count")
                    .order("COUNT(bookshelves.id) DESC, users.created_at DESC")
                    .limit(5)
    current_user_following_ids = current_user.following.ids.to_set
    user_result = top_users.map.with_index(1) do |user, rank| {
      user:  ActiveModelSerializers::SerializableResource.new(user, serializer: UserSerializer).as_json,
      finished_count: user.finished_count,
      ranking: rank,
      follow_status: user.id == current_user.id ? nil : current_user_following_ids.include?(user.id)
    }
    end

    # ジャンル×ユーザーごとに読了数を集計し、ジャンル内で順位を付ける
    ranked_genre_users = User.joins(bookshelves: :genres)
                             .where.not(id: User.guest.id)
                             .where(bookshelves: { reading_status: :finished })
                             .group("users.id", "genres.name")
                             .select(<<~SQL)
                               users.*,
                               genres.name AS genre_name,
                               COUNT(bookshelves.id) AS finished_count,
                               ROW_NUMBER() OVER (
                                 PARTITION BY genres.name
                                 ORDER BY COUNT(bookshelves.id) DESC, users.created_at DESC
                               ) AS genre_rank
                             SQL

    # サブクエリを使用して、各ジャンルの上位5人だけを取り出す
    top_genre_users = User.from(ranked_genre_users, :users)
                          .where("users.genre_rank <= 5")
                          .order("users.genre_name, users.genre_rank")

    current_user_following_ids = current_user.following.ids.to_set
    genre_result = top_genre_users.group_by(&:genre_name).map do |genre_name, users|
      {
        genre: genre_name,
        users: users.map do |user|
          {
            user: ActiveModelSerializers::SerializableResource.new(user, serializer: UserSerializer).as_json,
            finished_count: user.finished_count,
            ranking: user.genre_rank,
            follow_status: user.id == current_user.id ? nil : current_user_following_ids.include?(user.id)
          }
        end
      }
    end
    render json: { top_users: user_result, top_genre_users: genre_result }
  end

  def books

  end

end
