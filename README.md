# 百人一首暗記アプリ

百人一首100首を、情景を味わいながら暗記するためのWebアプリ。

公開サイト: https://hyakunin.howlrs.net

## 特徴

- 100首一覧 → 句を選択 → 詳細で「いつ・誰が / 情景 / 意味」を読む → 関連する句で次へ巡る、読み物としての導線
- 番号・歌・作者での検索と、決まり字・テーマ・時代による絞り込み
- 上の句クイズ・下の句クイズ（ランダム10問・4択・即時フィードバック）
- クイズ結果で誤答した歌を振り返り、間違えた歌だけに絞って再挑戦
- 4軸の関連リンク: 同じ作者 / 同じテーマ / 同じ決まり字グループ / 同じ時代
- 縦書き表示（句本文）+ 読みがな + 男女2話者による朗詠
- SEOフレンドリー（JSON-LD / sitemap / セマンティックHTML）

## スタック

- Next.js 16 App Router + TypeScript
- Tailwind CSS
- Cloudflare Pages（静的書き出し）

## ディレクトリ

- `docs/100.md` — 学習構成の元データ
- `docs/superpowers/specs/` — 設計仕様書
- `src/app/` — ページとルーティング
- `src/components/` — UI・クイズ・朗詠コンポーネント
- `src/data/` — 100首のデータと型定義
- `src/lib/` — クイズ・関連句ロジック

## 開発と公開

```bash
npm ci
npm run dev        # 開発サーバー
npm run lint && npm run typecheck && npm test && npm run build
```

Cloudflare Pages とは Git 連携していないため、`main` へのマージだけでは公開されません。`npm run deploy` は手元の作業ツリーをそのまま本番へ出すので、次の順で行います。

1. `git switch main && git pull --ff-only` を実行し、`git status` に未コミットの変更がないことを確認する
2. `npm ci && npm run build` の後、`npx wrangler@4 pages deploy out --project-name=hyakunin-isshu --branch=preview` でプレビューを確認する
3. `npm run deploy` で本番へ公開する

問題があれば、Cloudflare の Pages 画面で一つ前のデプロイへロールバックします。

`/images/*` は1年間キャッシュされます（`public/_headers`）。画像を差し替えるときはファイル名を変えてください。

## 出典

- `docs/100.md` 由来の解説（独自表現）
- 不足分は公知の百人一首データから補完・独自要約
- 詳細は `/about/` ページに記載
