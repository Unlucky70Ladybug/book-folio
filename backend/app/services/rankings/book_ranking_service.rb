module Rankings
  class BookRankingService
    # 各順位を5位までに設定
    LIMIT = 5

    def call
      top_books        = rank(base_scope)
      favorite_books   = rank(base_scope.where(bookshelves: { preference_rating: :favorite }))
      interested_books = rank(base_scope.where(bookshelves: { preference_rating: :interesting }))
      genre_books      = top_genre_books

      # 全ランキングに登場する本のジャンルを1クエリでまとめて取得する
      all_books = top_books + favorite_books + interested_books + genre_books
      @genres_by_book_id = genres_by_book_id(all_books.map(&:id).uniq)

      {
        top_books: ranking_json(top_books),
        top_genre_books: genre_ranking_json(genre_books),
        favorite_books: ranking_json(favorite_books),
        interested_books: ranking_json(interested_books)
      }
    end

    private

    def base_scope
      Book.joins(:bookshelves).where.not(bookshelves: { user_id: User.guest_ids })
    end

    # 本棚に登録された数が多い本
    def rank(scope)
      scope.group("books.id")
           .select("books.*, COUNT(bookshelves.id) AS bookshelf_count")
           .order("bookshelf_count DESC, books.id DESC")
           .limit(LIMIT)
           .to_a
    end

    # ジャンルごとによく読まれている本
    def top_genre_books
      # サブクエリを使用して、各ジャンルの上位だけを取り出す
      Book.from(ranked_genre_books, :books)
          .where("books.genre_rank <= ?", LIMIT)
          .order("books.genre_name, books.genre_rank")
          .to_a
    end

    # ジャンル×本ごとに本棚登録数を集計し、ジャンル内で順位を付ける
    def ranked_genre_books
      Book.joins(bookshelves: :genres)
          .where.not(bookshelves: { user_id: User.guest_ids })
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

    # { book_id => [Genre, ...] } の形で返す
    def genres_by_book_id(book_ids)
      Genre.joins(:bookshelves)
           .where(bookshelves: { book_id: book_ids })
           .select("DISTINCT genres.*, bookshelves.book_id AS book_id")
           .order("genres.id")
           .group_by(&:book_id)
    end

    def ranking_json(books)
      books.map.with_index(1) { |book, rank| book_json(book, rank) }
    end

    def genre_ranking_json(books)
      books.group_by(&:genre_name).map do |genre_name, genre_books|
        { genre: genre_name, books: genre_books.map { |book| book_json(book, book.genre_rank) } }
      end
    end

    def book_json(book, rank)
      genres = @genres_by_book_id.fetch(book.id, [])
      {
        book: BookSerializer.new(book).as_json,
        genres: genres.map { |genre| GenreSerializer.new(genre).as_json },
        bookshelf_count: book.bookshelf_count,
        ranking: rank
      }
    end
  end
end
