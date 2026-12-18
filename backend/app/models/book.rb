class Book < ApplicationRecord
  # Bookshelfと紐づけ
  has_many :bookshelves, dependent: :destroy
  # 各ユーザーが本棚でこの本に付けたジャンル(重複なし)
  has_many :genres, -> { distinct }, through: :bookshelves

  validates :isbn, presence: true, uniqueness: true
  validates :title, presence: true
  validates :author, presence: true
  validates :fetched_at, presence: true
end
