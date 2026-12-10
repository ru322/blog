# ru3の沈殿

Hono と Cloudflare Workers で動かす個人ブログです。Markdown で書いた記事をビルド時に HTML とメタデータへ変換し、静的アセットとして配信します。

## 環境準備

Node.js 24 と pnpm を使います。Nix と direnv がある環境ではリポジトリ直下で devShell が自動で有効になります。

```sh
pnpm install
```

## コマンド

```sh
pnpm run dev        # 記事をビルドしてローカルサーバーを起動する
pnpm run build      # 記事を HTML と JSON に変換する
pnpm test           # テストを実行する
pnpm run typecheck  # 型チェックを実行する
pnpm run deploy     # 記事をビルドして Cloudflare Workers へデプロイする
```

## 記事の追加

`src/contents/<slug>/index.md` を作成します。同じディレクトリに置いた画像ファイルのうち `png`、`jpg`、`jpeg`、`gif`、`svg`、`webp` はビルド時にそのままコピーされます。

```markdown
---
title: '記事タイトル'
description: '記事の概要'
date: '2026-01-01'
tags: [tag1, tag2]
visibility: public
---

本文を Markdown で書きます。
```

`visibility` は公開範囲を指定します。省略時は `public` になります。

- `public` は記事一覧とタグ一覧に掲載します
- `chirashinoura` はチラシの裏ページに掲載します
- `private` はビルド対象から除外します

数式を使う記事ではフロントマターに `math: true` を指定します。指定した記事ページだけで KaTeX を読み込み、`$...$` と `$$...$$` を描画します。

## デプロイ

Cloudflare Workers の Git 連携でデプロイするときは、ビルドコマンドに `pnpm run build` を指定します。記事のビルドでは Node.js の TypeScript 直接実行を使うため、ビルド環境には Node.js 24 以上を指定してください。
