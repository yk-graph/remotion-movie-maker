# remotion-movie-maker

Remotionで作った縦型ショート動画を管理するサイトです。Next.js 16（App Router）、TypeScript、Tailwind CSSを使っています。

## 開発

Node.js 20.9以上が必要です。

```bash
npm install
npm run dev
```

http://localhost:3000 を開くと表示を確認できます。

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバーを起動 |
| `npm run build` | 本番用にビルド |
| `npm run start` | ビルドしたサイトを起動 |
| `npm run lint` | ESLintでチェック |

`main` に入った変更は、Vercelが自動でデプロイします。
