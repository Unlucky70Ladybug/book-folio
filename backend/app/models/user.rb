# frozen_string_literal: true

class User < ActiveRecord::Base
  GUEST_EMAIL = "guest_user@example.com".freeze

  # Bookshelfと紐づけ
  has_many :bookshelves, dependent: :destroy
  has_many :book_genres, through: :bookshelves, source: :book_genres

  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable, :confirmable,
         :omniauthable,
         omniauth_providers: [ :google_oauth2 ]

  include DeviseTokenAuth::Concerns::User

  # Userモデルにアップローダーをマウント
  mount_uploader :avatar_image, AvatarImageUploader # 追記

  # フォローしているユーザーとの関係
  has_many :active_relationships, class_name: "Relationship", foreign_key: "follower_id", dependent: :destroy
  has_many :following, through: :active_relationships, source: :followed

  # フォロワーとの関係
  has_many :passive_relationships, class_name: "Relationship", foreign_key: "followed_id", dependent: :destroy
  has_many :followers, through: :passive_relationships, source: :follower

  validates :name, presence: true
  validates_integrity_of :avatar_image

  # ユーザーをフォローするメソッド
  def follow(other_user)
    @following_ids_set = nil
    active_relationships.create(followed_id: other_user.id)
  end

  # フォローを解除するメソッド
  def unfollow(other_user)
    @following_ids_set = nil
    active_relationships.find_by!(followed_id: other_user.id).destroy
  end

  # 対象ユーザーとのフォロー関係を返す
  def following?(user_id)
    return nil if user_id == id

    following_ids_set.include?(user_id)
  end

  # ゲストユーザーのIDを返すサブクエリ(where.not などに渡して使う)
  def self.guest_ids
    where(email: GUEST_EMAIL).select(:id)
  end

  # ゲストユーザー
  def self.guest
    find_or_create_by!(email: GUEST_EMAIL) do |user|
      password = SecureRandom.alphanumeric(32)
      user.name = "ゲスト"
      user.email = GUEST_EMAIL
      user.password = password
      user.password_confirmation = password
      user.confirmed_at = Time.current
    end
  end

  def self.from_omniauth(auth)
    # Google側でメール認証が済んでいないアカウントは拒否（なりすまし対策）
    return nil if auth.provider == "google_oauth2" && !auth.info.email_verified
    # このアプリはemail必須なので、空なら拒否
    return nil if auth.info.email.blank?

    # (provider, uid) で既存ユーザーを検索
    user = find_by(provider: auth.provider, uid: auth.uid)
    return user if user

    # 同じメアドの別ユーザーがいたら拒否（アカウント乗っ取り防止）
    return nil if User.exists?(email: auth.info.email)

    # 初回ログイン時、ユーザー作成
    attributes = {
      provider: auth.provider,
      uid: auth.uid,
      email: auth.info.email,
      name: auth.info.name,
      password: SecureRandom.hex(16)
    }

    # Googleの画像はURLで渡されるため、remote_〜_urlでダウンロードして保存する
    user = new(attributes.merge(remote_avatar_image_url: auth.info.image))
    # 画像が原因で登録できない場合は、画像なしで登録する
    user = new(attributes) if user.invalid? && user.errors.include?(:avatar_image)
    user.save
    user
  end

  # OAuthユーザーにはパスワード入力を要求しない
  def password_required?
    super && provider == "email"
  end

  def password_changeable?
    provider == "email"
  end

  private

  # フォロー中ユーザーID
  def following_ids_set
    @following_ids_set ||= following.ids.to_set
  end
end
