# アプリ名
![BookFolio](images/bookfolio-image.png)

URL：https://bookfolio.jp

## サービス概要
**BookFolio** は、読んだ本を記録して、読書の傾向をグラフで見える化する読書記録サービスです。

- 読んだ本を本棚に記録・蓄積
- ジャンル別・著者別の読書傾向をグラフで可視化
- ほかのユーザーをフォローして、タイムラインで読んでいる本を知る

自分の好みを客観的に知ることで、次に読む本を選ぶときの迷いや「合わなかった」という失敗を減らします。

## なぜこのアプリを作ったのか
本を選ぶとき、「次に何を読めばいいか分からない」「自分に合う本を探すのに時間がかかる」と感じることがよくありました。

読んだ本を記録して振り返れば、自分がどんなジャンルや著者を好むのかが見えてきて、本選びがもっと楽になると考えました。

ただ、自分の好みだけで選んでいると、読む本の幅が狭くなってしまいます。
そこで、ほかの人が読んでいる本に出会える仕組みも入れて、**「自分では手に取らなかった本」との出会い**も作れるサービスにしたいと思い、BookFolio を開発しました。

## 想定されるユーザー層
**10代〜20代の読書初心者**

- 自由に使えるお金が限られていて、本選びで失敗したくない人
- 読書経験がまだ少なく、自分の好みや次に読む本が分からない人
- 進学や就職で環境が変わった人

そのため、自分の好みを知りながら、これまで興味がなかった本にも出会えるサービスが役立つと考えました。


## 機能
★ がついているものはユーザー登録すると使える機能です。
### トップページ

![TopPage](images/feature/top_page.gif)

### ユーザー機能
- アカウント登録
- ログイン / ログアウト
- ゲストログイン

### ★ 本の検索
![BookSearch](images/feature/BookSearch.gif)

- ISBN・キーワード・タイトルで本を検索

### ★ 本棚へ登録
![BookRegister](images/feature/book_register.gif)

- 本を「読み終わった」「読書中」「気になる本」のいずれかで登録
- 本のジャンル（ミステリー・サスペンス、SF、ホラー、恋愛、ライトノベルなど）を手動で設定
- コメントを記入（ネタバレの有無を選択可能）

### ★ 本棚の表示
- 他のユーザーの本棚・コメントを閲覧
- 自分の本棚を表示
- ジャンルごとの表示、タイトル・作者順の並べ替え
- お気に入り」「面白い」「普通」「合わなかった」ごとの表示

### ★ 好み診断
![Preference](images/feature/preference.gif)

- 本棚の本を「お気に入り」「面白い」「普通」「合わなかった」の4段階で評価

### ★ ジャンル比較
![GenreCompare](images/feature/genre_compare.gif)

- 本棚の本をジャンルごとに集計し、円グラフで表示
- 他のユーザーとジャンルの割合を比較し、読書傾向の類似度をスコア化
- 読書傾向が似ているユーザー・異なるユーザーを一覧で表示

### ★ 著者分析
![AuthorAnalysis](images/feature/author_analysis.gif)

- 本棚の本を著者ごとに集計し、円グラフで表示
- 同じ著者の本を検索する

### ★ ソーシャル機能
![Timeline](images/feature/timeline.gif)

- 他のユーザーをフォロー
- タイムラインでフォローしているユーザーが読んでいる本を確認

## 技術スタック

| カテゴリー     | 技術スタック |
| -------------- | ---------------------------------------------------------------------------------------------- |
| フロントエンド | React 19, TypeScript 6, Vite 8, React Router 7 |
| CSS            | Tailwind CSS 4, daisyUI 5 |
| バックエンド   | Ruby 3.3, Ruby on Rails 8.0（API モード） |
| データベース   | PostgreSQL |
| インフラ       | Render（Web / DB / Cron Job）, AWS S3 |
| 外部 API       | 楽天ブックス API, openBD |
| 開発環境       | Docker |
| CI             | GitHub Actions |
| 主な Gem       | devise_token_auth, CarrierWave, fog-aws, active_model_serializers, kaminari, enum_help |
| テスト・品質   | RSpec, FactoryBot, Faker, SimpleCov, RuboCop, Brakeman, Bullet |

## 画面遷移図
https://www.figma.com/board/vgt3vtNEsohZz00WpewgMN/BookFolio?node-id=0-1&p=f&t=fDt9qMCygPZvC53r-0

## ER図
![ER図](images/er/ER図.png)

## 大変だったこと

## 工夫したこと

## 今後の実装予定