# flower — 晶寿 - SHOJU 鉢花オンラインショップ

> ## ⚠️ 現在このプロジェクトは更新停止中です
>
> 本リポジトリの開発は現在停止しています。コードはポートフォリオ / 参照用として公開しており、
> 掲載内容は停止時点のものです。

**晶寿 - SHOJU** — 純日本産の鉢花を扱うオンラインショップのモノレポです。
Next.js のフロントエンドと Medusa v2 のコマースバックエンドを pnpm + Turborepo の
monorepo として構成し、インフラ (GCP) は Terraform、CI/CD は GitHub Actions で管理しています。

## プロジェクト概要

- **サイト**: 季節の鉢花を紹介・販売するための EC サイト「晶寿 - SHOJU」。
  豊明花き株式会社・愛知豊明花き地方卸売市場の監修のもと、純国産の鉢花を扱うという
  コンセプトで構築しています。
- **ページ構成**: トップ (フルワイドのループ動画ヒーロー) / 商品一覧・商品詳細
  (Medusa Store API から取得) / 理事長コラム / 私たちについて / 404。
- **多言語対応**: `next-intl` による 3 言語対応 (日本語 / English / 中文)。
  すべての URL にロケールを前置し (`/ja/products` 等)、ブラウザの言語設定から自動判定します。
- **現状の到達点**: 商品カタログの表示までを実装済みです。カート・決済などの
  購入フローは未実装 (サイト上でも「準備中」の表示) で、コラムも空状態表示のみです。
  バックエンドのシードは最小限のひな形で、本格的なカタログ投入は今後の課題として残っています。

## 技術スタック

| レイヤー | 技術 |
| --- | --- |
| フロントエンド | Next.js 15 (App Router), React 19, TypeScript 5, Tailwind CSS 3.4 |
| 多言語化 | next-intl 4 (ja / en / zh) |
| バックエンド SDK | `@medusajs/js-sdk` v2 (Store API) |
| バックエンド | Medusa v2 (`@medusajs/medusa`, `@medusajs/framework`) |
| データベース | PostgreSQL 16 (本番: Cloud SQL / ローカル: Docker) |
| キャッシュ / イベント | Redis (本番: Memorystore / ローカル: Docker) |
| Monorepo ツール | Turborepo 2, pnpm 9, Node 22 |
| ホスティング | フロントエンド: Vercel / バックエンド: GCP Cloud Run |
| インフラ | Terraform (GCP) |
| CI/CD | GitHub Actions (Workload Identity Federation + Vercel CLI) |

## アーキテクチャ

```
Browser ──HTTPS──▶ Vercel (Next.js frontend)
                        │  @medusajs/js-sdk (Store API)
                        ▼
                   GCP Cloud Run (Medusa v2 backend)
                        ├── Cloud SQL Postgres 16 (Cloud SQL connector / unix socket)
                        └── Memorystore Redis (Serverless VPC Access connector)
```

詳細は [docs/architecture.md](docs/architecture.md) を参照してください。

## リポジトリ構成

```
flower/
├── apps/
│   ├── frontend/         # Next.js 15 フロントエンド (Vercel にデプロイ)
│   │   ├── messages/     #   ja / en / zh の翻訳メッセージ
│   │   └── src/
│   │       ├── app/[locale]/   # トップ / products / column / about
│   │       ├── components/     # ヘッダー・フッター・商品カード等
│   │       ├── i18n/           # next-intl のルーティング設定
│   │       └── lib/            # Medusa SDK クライアントと商品取得
│   └── backend/          # Medusa v2 サーバー (Cloud Run にデプロイ、自己完結型)
│       ├── docker-compose.yml  # ローカル用 Postgres + Redis
│       └── src/                # api / jobs / modules / scripts(seed) など
├── packages/             # 共有ワークスペースパッケージ用 (現在は空・予約)
├── infra/
│   └── terraform/        # GCP のインフラ (Cloud Run / Cloud SQL / Redis / IAM 等)
├── docs/
│   ├── architecture.md   # システム設計とリクエストフロー
│   └── deployment.md     # バックエンド (GCP) + フロントエンド (Vercel) のデプロイ手順
├── .github/workflows/    # ci / deploy-frontend / deploy-backend / terraform
├── Makefile              # pnpm / docker compose / terraform のラッパー
├── package.json          # ルートのワークスペーススクリプト
├── pnpm-workspace.yaml
└── turbo.json
```

各アプリの詳細は [apps/frontend/README.md](apps/frontend/README.md) /
[apps/backend/README.md](apps/backend/README.md) にもまとめています。

## セットアップ (ローカル開発)

### 前提条件

- **Node 22** (`.nvmrc` を参照。`nvm use` で自動選択)
- **pnpm 9.15.0** (`corepack enable` のあと `corepack prepare pnpm@9.15.0 --activate`)
- **Docker** (ローカルの Postgres + Redis 用)

### 手順

1. 依存関係をインストールします。

   ```bash
   pnpm install   # または make install
   ```

2. ローカルの Postgres + Redis を起動します。

   ```bash
   make backend-up
   # 同等: docker compose -f apps/backend/docker-compose.yml up -d
   ```

3. 環境変数ファイルを用意します。

   ```bash
   cp apps/backend/.env.template apps/backend/.env
   cp apps/frontend/.env.example apps/frontend/.env.local
   ```

   デフォルト値はローカル Docker に合わせてあります。フロントエンドから
   バックエンドへの接続は `NEXT_PUBLIC_MEDUSA_BACKEND_URL` と
   `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` で設定します
   (publishable key は Medusa 管理画面 `/app` で作成)。

4. バックエンドの DB を準備します。

   ```bash
   pnpm --filter @ec/backend db:setup   # db:create + db:migrate
   pnpm --filter @ec/backend seed       # 最小限のシード (セールスチャネル確認のみ)
   ```

5. 開発サーバーを起動します。

   ```bash
   pnpm dev   # turbo run dev (全アプリ)
   # 個別に:
   #   pnpm --filter @ec/backend dev   → http://localhost:9000 (admin は /app)
   #   pnpm --filter @ec/frontend dev  → http://localhost:3000
   ```

## よく使うコマンド

| コマンド | 説明 |
| --- | --- |
| `pnpm dev` | 全アプリを開発モードで起動 (`turbo run dev`) |
| `pnpm build` | 全アプリをビルド (`turbo run build`) |
| `pnpm lint` | 全アプリを Lint (`turbo run lint`) |
| `pnpm test` | テストを実行 (`turbo run test`) ※バックエンドは未設定 |
| `pnpm format` | Prettier でリポジトリを整形 |
| `pnpm clean` | ビルド成果物をクリーン (`turbo run clean`) |

`Makefile` はこれらに加えて Docker / Terraform のヘルパーをラップしています
(`make help` で一覧表示): `make backend-up` / `make backend-down` /
`make tf-init` / `make tf-plan` / `make tf-apply` など。

## デプロイ

- **フロントエンド**: GitHub Actions (`deploy-frontend.yml`) が `apps/frontend` の
  main への変更を Vercel CLI でデプロイします (Vercel の Git 連携に置き換えることも可能)。
- **バックエンド**: `deploy-backend.yml` がコンテナをビルドして Artifact Registry に
  プッシュし、Cloud Run にデプロイします。認証は Workload Identity Federation による
  キーレス認証で、DB マイグレーションはコンテナ起動時のエントリポイントで実行されます。
- **インフラ**: `infra/terraform` が Cloud Run / Cloud SQL / Memorystore /
  Artifact Registry / Secret Manager / VPC コネクタ / IAM をプロビジョニングします。
  `terraform.yml` は PR で fmt + validate のみを行い、`apply` は誤操作防止のため
  意図的に自動化していません。
- いずれもシークレット未設定の環境ではデプロイ job をスキップできるフラグ
  (リポジトリ変数 `VERCEL_DEPLOY_ENABLED` / `GCP_DEPLOY_ENABLED`) を備えています。

手順の詳細は [docs/deployment.md](docs/deployment.md) を参照してください。

## ライセンス

[MIT](LICENSE)
