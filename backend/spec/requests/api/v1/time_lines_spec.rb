require 'rails_helper'

RSpec.describe "Api::V1::TimeLines", type: :request do
  describe "GET /api/v1/time_lines" do

    context '未ログインの場合' do
      it '401が返ってくる' do
        get '/api/v1/time_lines'
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
