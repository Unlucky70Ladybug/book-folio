class Auth::OmniauthCallbacksController < DeviseTokenAuth::OmniauthCallbacksController
  def redirect_callbacks
    auth = request.env["omniauth.auth"] # googleから認証情報を取得
    return redirect_to_login_with_error if auth.nil?

    # request.env["omniauth.auth"]にリクエストパラメータのユーザー情報が入ってくる
    user = User.from_omniauth(auth)
    # from_omniauthはログインを拒否する場合にnilを返す
    return redirect_to_login_with_error unless user&.persisted?

    # create_new_auth_tokenでトークン情報を全て生成し、DBにも保存する
    token = user.create_new_auth_token
    # フロントエンド側でトークン情報を取得できるようにURLのパラメーター内にトークン情報を入れる
    query = {
      status: "success",
      "access-token": token["access-token"],
      uid: user.uid,
      client: token["client"],
      expiry: token["expiry"]
    }.to_query
    redirect_to "#{ENV.fetch("FRONTEND_URL")}/login?#{query}", allow_other_host: true
  end

  private

  # 失敗理由の詳細は外に出さず、固定の値だけを渡してログイン画面へ戻す
  def redirect_to_login_with_error
    redirect_to "#{ENV.fetch("FRONTEND_URL")}/login?error=oauth_failed", allow_other_host: true
  end
end
