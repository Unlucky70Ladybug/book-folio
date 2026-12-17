module Rankings
  class BookRankingService
    # 各順位を5位までに設定
    LIMIT = 5

    def initialize
      @guest_id = User.guest.id
    end

    def call
      {
        top_books: rank(base_scope),
        top_genre_books: top_genre_books,
        favorite_books: rank(base_scope.where(bookshelves: { preference_rating: :favorite })),
        interested_books: rank(base_scope.where(bookshelves: { preference_rating: :interesting }))
      }
    end

    private

    def base_scope
      Book.joins(:bookshelves).where.not(bookshelves: { user_id: @guest_id })
    end

    # 本棚に登録された数が多い本
    def rank(scope)
      scope.group("books.id")
           .select("books.*, COUNT(bookshelves.id) AS bookshelf_count")
           .order("bookshelf_count DESC, books.id DESC")
           .limit(LIMIT)
           .preload(:genres)
           .map.with_index(1) { |book, rank| book_json(book, rank) }
    end

    # ジャンルごとによく読まれている本
    def top_genre_books
      # サブクエリを使用して、各ジャンルの上位だけを取り出す
      Book.from(ranked_genre_books, :books)
          .where("books.genre_rank <= ?", LIMIT)
          .order("books.genre_name, books.genre_rank")
          .preload(:genres)
          .group_by(&:genre_name)
          .map do |genre_name, books|
            { genre: genre_name, books: books.map { |book| book_json(book, book.genre_rank) } }
          end
    end

    # ジャンル×本ごとに本棚登録数を集計し、ジャンル内で順位を付ける
    def ranked_genre_books
      Book.joins(bookshelves: :genres)
          .where.not(bookshelves: { user_id: @guest_id })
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
    end

    def book_json(book, rank)
      {
        book: BookSerializer.new(book).as_json,
        genres: book.genres.map { |genre| GenreSerializer.new(genre).as_json },
        bookshelf_count: book.bookshelf_count,
        ranking: rank
      }
    end
  end
end
