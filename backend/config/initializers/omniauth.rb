# ログイン開始は自分のフロントエンドからのみ許可する(CSRF対策)
OmniAuth.config.request_validation_phase = lambda do |env|
  raise OmniAuth::AuthenticityError, "Invalid origin" unless env["HTTP_ORIGIN"] == ENV.fetch("FRONTEND_URL")
end

# キャンセルや認証失敗のときはログイン画面へ戻す
OmniAuth.config.on_failure = lambda do |_env|
  [ 302, { "location" => "#{ENV.fetch('FRONTEND_URL')}/login?error=oauth_failed" }, [] ]
end
