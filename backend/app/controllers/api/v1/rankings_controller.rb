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
    user_result = top_users.map do |user| {
      user:  ActiveModelSerializers::SerializableResource.new(user, serializer: UserSerializer).as_json,
      finished_count: user.finished_count
    }
    end
    render json: { top_users: user_result }
  end

  def books

  end

end
