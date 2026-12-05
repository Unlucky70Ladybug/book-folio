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
          create(:bookshelf, user: user, genres: [ create(:genre, name: 'SF') ], reading_status: :finished, created_at: 3.days.ago)
        end
        let!(:followed_bookshelf) do
          create(:bookshelf, user: other_user_1, genres: [ create(:genre, name: 'ミステリー') ], reading_status: :reading, created_at: 2.days.ago)
        end
        let!(:unfollowed_bookshelf) do
          create(:bookshelf, user: other_user_2, genres: [ create(:genre, name: 'ホラー') ], reading_status: :interested, created_at: 1.day.ago)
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

        context 'レスポンス内容' do
          before { get '/api/v1/time_lines', headers: headers }

          # { bookshelf_id => タイムライン1件分, ... } の形に変換して比較
          let(:time_lines) { json['result'].to_h { |time_line| [ time_line['bookshelf']['id'], time_line ] } }

          it '本の情報（タイトル・著者・画像）が正しく返ること' do
            [ my_bookshelf, followed_bookshelf, unfollowed_bookshelf ].each do |bookshelf|
              book = bookshelf.book
              result = time_lines[bookshelf.id]
              expect(result['bookshelf']['book']['title']).to eq book.title
              expect(result['bookshelf']['book']['author']).to eq book.author
              expect(result['bookshelf']['book']['large_image_url']).to eq book.large_image_url
            end
          end

          it '満足度・登録日時が正しく返ること' do
            [ my_bookshelf, followed_bookshelf, unfollowed_bookshelf ].each do |bookshelf|
              result = time_lines[bookshelf.id]
              expect(result['bookshelf']['preference_rating']).to eq bookshelf.preference_rating
              expect(Time.zone.parse(result['bookshelf']['created_at'])).to be_within(1.second).of(bookshelf.created_at)
            end
          end

          it 'ジャンルが正しく返ること' do
            [ my_bookshelf, followed_bookshelf, unfollowed_bookshelf ].each do |bookshelf|
              genre = bookshelf.genres.first
              result = time_lines[bookshelf.id]
              expect(result['bookshelf']['genres']).to eq [ { 'id' => genre.id, 'name' => genre.name } ]
            end
          end

          it '登録したユーザーの名前・アイコンが正しく返ること' do
            [ my_bookshelf, followed_bookshelf, unfollowed_bookshelf ].each do |bookshelf|
              result = time_lines[bookshelf.id]
              expect(result['user']['id']).to eq bookshelf.user.id
              expect(result['user']['name']).to eq bookshelf.user.name
              expect(result['user']['avatarImage']).to eq bookshelf.user.avatar_image.url
            end
          end

          it '自分の本では、自分の名前・アイコンが返ること' do
            result = time_lines[my_bookshelf.id]
            expect(result['user']['id']).to eq user.id
            expect(result['user']['name']).to eq user.name
            expect(result['user']['avatarImage']).to eq user.avatar_image.url
          end
        end

        context '読書状況' do
          before { get '/api/v1/time_lines', headers: headers }

          let(:statuses) { json['result'].to_h { |time_line| [ time_line['bookshelf']['id'], time_line['bookshelf']['reading_status'] ] } }

          it '読み終わった本は finished で返ること' do
            expect(statuses[my_bookshelf.id]).to eq my_bookshelf.reading_status
          end

          it '読書中の本は reading で返ること' do
            expect(statuses[followed_bookshelf.id]).to eq followed_bookshelf.reading_status
          end

          it '気になる本は interested で返ること' do
            expect(statuses[unfollowed_bookshelf.id]).to eq unfollowed_bookshelf.reading_status
          end
        end

        context 'フォロー状態' do
          before { get '/api/v1/time_lines', headers: headers }

          let(:follow_statuses) { json['result'].to_h { |time_line| [ time_line['bookshelf']['id'], time_line['follow_status'] ] } }

          it 'フォロー済みのユーザーの本では、フォロー状態が「フォロー中」(true)で返ること' do
            expect(follow_statuses[followed_bookshelf.id]).to be true
          end

          it '未フォローのユーザーの本では、フォロー状態が「未フォロー」(false)で返ること' do
            expect(follow_statuses[unfollowed_bookshelf.id]).to be false
          end

          it '自分の本では、フォロー状態が返らないこと（nullになること）' do
            expect(follow_statuses).to have_key(my_bookshelf.id)
            expect(follow_statuses[my_bookshelf.id]).to be_nil
          end
        end
      end

      context 'ページネーション' do
        let(:other_user_1) { create(:user) }
        let(:other_user_2) { create(:user) }

        # user / other_user_1 / other_user_2 が順番に1冊ずつ登録 → 各8件、合計24件
        # i が小さいほど新しい（i=0 が最新）ので、配列の並び = タイムラインの表示順になる
        let!(:bookshelves) do
          owners = [ user, other_user_1, other_user_2 ]
          Array.new(24) do |i|
            create(:bookshelf, user: owners[i % owners.size], created_at: (i + 1).hours.ago)
          end
        end

        let(:expected_ids) { bookshelves.map(&:id) }
        let(:ids) { json['result'].map { |r| r['bookshelf']['id'] } }

        it '1ページあたり10件で返ること' do
          get '/api/v1/time_lines', params: { page: 1 }, headers: headers
          expect(json['result'].size).to eq 10
          expect(json['total_count']).to eq 24
          expect(ids).to eq expected_ids[0, 10]
        end

        it 'ページを指定しない場合、1ページ目が返ること' do
          get '/api/v1/time_lines', headers: headers
          expect(ids).to eq expected_ids[0, 10]
        end

        it '2ページ目を指定した場合、11件目以降が返ること' do
          get '/api/v1/time_lines', params: { page: 2 }, headers: headers
          expect(ids).to eq expected_ids[10, 10]
        end

        it '最終ページで10件に満たない場合でも対応できること' do
          get '/api/v1/time_lines', params: { page: 3 }, headers: headers
          expect(response).to have_http_status(:ok)
          expect(json['result'].size).to eq 4
          expect(ids).to eq expected_ids[20, 4]
        end
      end
    end
  end
end
