module Rankings
  class UserRankingService
    # 各順位を5位までに設定
    LIMIT = 5

    def initialize(current_user)
      @current_user = current_user
      @guest_id = User.guest.id
    end

    def call
      {
        top_users: top_users,
        top_genre_users: top_genre_users
      }
    end

    private

    # 読了数が多いユーザー
    def top_users
      finished_scope.joins(:bookshelves)
                    .group(:id)
                    .select("users.*, COUNT(bookshelves.id) AS finished_count")
                    .order("COUNT(bookshelves.id) DESC, users.created_at DESC")
                    .limit(LIMIT)
                    .map.with_index(1) { |user, rank| user_json(user, rank) }
    end

    # ジャンルごとの読了数上位ユーザー
    def top_genre_users
      # サブクエリを使用して、各ジャンルの上位だけを取り出す
      User.from(ranked_genre_users, :users)
          .where("users.genre_rank <= ?", LIMIT)
          .order("users.genre_name, users.genre_rank")
          .group_by(&:genre_name)
          .map do |genre_name, users|
            { genre: genre_name, users: users.map { |user| user_json(user, user.genre_rank) } }
          end
    end

    # ジャンル×ユーザーごとに読了数を集計し、ジャンル内で順位を付ける
    def ranked_genre_users
      finished_scope.joins(bookshelves: :genres)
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
    end

    def finished_scope
      User.where.not(id: @guest_id).where(bookshelves: { reading_status: :finished })
    end

    def user_json(user, rank)
      {
        user: UserSerializer.new(user).as_json,
        finished_count: user.finished_count,
        ranking: rank,
        follow_status: @current_user.following?(user.id)
      }
    end
  end
end
