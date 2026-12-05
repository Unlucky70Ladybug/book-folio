require 'rails_helper'

RSpec.describe "Api::V1::TimeLines", type: :request do
  describe "GET /api/v1/time_lines" do
    let(:user) { create(:user) }
    let(:headers) { sign_in(user) }
    let(:json) { JSON.parse(response.body) }

    context '未ログインの場合' do
      it '401が返ってくる' do
        get '/api/v1/time_lines'
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'ログイン済みの場合' do
      it '200が返ってくる' do
        get '/api/v1/time_lines', headers: headers
        expect(response).to have_http_status(:ok)
      end

      context 'タイムラインのデータがないとき' do
        it 'タイムラインから情報を取得できない' do
          get '/api/v1/time_lines', headers: headers
          expect(json['result']).to eq []
          expect(json['total_count']).to eq 0
        end
      end

      context 'タイムラインのデータがあるとき' do
        # 他ユーザー作成
        let(:other_user_1) { create(:user) } # フォロー中
        let(:other_user_2) { create(:user) } # 未フォロー

        # 本を登録
        let!(:my_bookshelf) do
          create(:bookshelf, user: user, genres: [ create(:genre) ], created_at: 3.days.ago)
        end
        let!(:followed_bookshelf) do
          create(:bookshelf, user: other_user_1, genres: [ create(:genre) ], created_at: 2.days.ago)
        end
        let!(:unfollowed_bookshelf) do
          create(:bookshelf, user: other_user_2, genres: [ create(:genre) ], created_at: 1.day.ago)
        end

        # フォロー関係
        before do
          create(:relationship, follower: user, followed: other_user_1)
        end

        context 'タイムライン一覧取得' do
          before { get '/api/v1/time_lines', headers: headers }

          let(:ids) { json['result'].map { |r| r['bookshelf']['id'] } }

          it '全ユーザーが本棚に登録した本が取得できること' do
            expect(ids).to contain_exactly(my_bookshelf.id, followed_bookshelf.id, unfollowed_bookshelf.id)
            expect(json['total_count']).to eq 3
          end

          it 'フォローしていないユーザーの本も取得できること' do
            expect(ids).to include(unfollowed_bookshelf.id)
          end

          it '本が登録日時の新しい順に返ること' do
            expect(ids).to eq [ unfollowed_bookshelf.id, followed_bookshelf.id, my_bookshelf.id ]
          end
        end
      end
    end
  end
end
