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
    user_result = top_users.map.with_index(1) do |user, rank| {
      user:  ActiveModelSerializers::SerializableResource.new(user, serializer: UserSerializer).as_json,
      finished_count: user.finished_count,
      ranking: rank,
      follow_status: current_user.following?(user.id)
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

    genre_result = top_genre_users.group_by(&:genre_name).map do |genre_name, users|
      {
        genre: genre_name,
        users: users.map do |user|
          {
            user: ActiveModelSerializers::SerializableResource.new(user, serializer: UserSerializer).as_json,
            finished_count: user.finished_count,
            ranking: user.genre_rank,
            follow_status: current_user.following?(user.id)
          }
        end
      }
    end
    render json: { top_users: user_result, top_genre_users: genre_result }
  end

  def books
    # 本棚に追加された数が多い本
    top_books = Book.joins(:bookshelves)
                    .where.not(bookshelves: { user_id: User.guest.id })
                    .group("books.id")
                    .select("books.*, COUNT(bookshelves.id) AS bookshelf_count")
                    .order("bookshelf_count DESC, books.id DESC")
                    .limit(5)
                    .preload(:genres)

    top_books_ranking = return_ranking(top_books)

    favorite_books = Book.joins(:bookshelves)
                    .where(bookshelves: { preference_rating: :favorite })
                    .where.not(bookshelves: { user_id: User.guest.id })
                    .group("books.id")
                    .select("books.*, COUNT(bookshelves.id) AS bookshelf_count")
                    .order("bookshelf_count DESC, books.id DESC")
                    .limit(5)
                    .preload(:genres)
    favorite_books_ranking = return_ranking(favorite_books)

    interested_books = Book.joins(:bookshelves)
                           .where(bookshelves: { preference_rating: :interesting })
                           .where.not(bookshelves: { user_id: User.guest.id })
                           .group("books.id")
                           .select("books.*, COUNT(bookshelves.id) AS bookshelf_count")
                           .order("bookshelf_count DESC, books.id DESC")
                           .limit(5)
                           .preload(:genres)
    interested_books_ranking = return_ranking(interested_books)

    ranked_genre_books = Book.joins(bookshelves: :genres)
                             .where.not(bookshelves: { user_id: User.guest.id })
                             .group("books.id", "genres.name")
                             .select(<<~SQL)
                               books.*,
                               genres.name AS genre_name,
                               COUNT(bookshelves.id) AS bookshelf_count,
                               ROW_NUMBER() OVER (
                                 PARTITION BY genres.name
                                 ORDER BY COUNT(bookshelves.id) DESC, books.id DESC
                               ) AS genre_rank
                             SQL
                             .preload(:genres)
    # サブクエリを使用して、各ジャンルの上位5冊だけを取り出す
    top_genre_books = Book.from(ranked_genre_books, :books)
                          .where("books.genre_rank <= 5")
                          .order("books.genre_name, books.genre_rank")
    genre_books_result = top_genre_books.group_by(&:genre_name).map do |genre_name, books|
      {
        genre: genre_name,
        books: books.map do |book|
          {
            book: BookSerializer.new(book).as_json,
            genres: book.genres.map { |genre| GenreSerializer.new(genre).as_json },
            bookshelf_count: book.bookshelf_count,
            ranking: book.genre_rank,
          }
        end
      }
    end

    render json: {
      top_books: top_books_ranking,
      top_genre_books: genre_books_result,
      favorite_books: favorite_books_ranking,
      interested_books: interested_books_ranking
    }
  end

  private

  def return_ranking(books)
    books.map.with_index(1) do |book, rank|
      {
        book: BookSerializer.new(book).as_json,
        genres: book.genres.map { |genre| GenreSerializer.new(genre).as_json },
        bookshelf_count: book.bookshelf_count,
        ranking: rank
      }
    end
  end
end
