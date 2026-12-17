class Api::V1::RankingsController < ApplicationController
  before_action :authenticate_user!

  def users
    render json: Rankings::UserRankingService.new(current_user).call
  end

  def books
    render json: Rankings::BookRankingService.new.call
  end
end
