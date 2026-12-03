class UserSerializer < ActiveModel::Serializer
  attributes :id, :name, :avatarImage

  def avatarImage
    object.avatar_image.url
  end
end
