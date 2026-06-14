# ec-template — Eコマーステンプレート Monorepo

Turborepo の monorepo として構築された、本番運用に耐えるEコマースのスターターです。
**フロントエンド**は **Vercel** にデプロイする Next.js 15（App Router）アプリで、
**バックエンド**は **GCP Cloud Run** にデプロイする [Medusa v2](https://medusajs.com) のコマースサーバーです。
バックエンドは Cloud SQL（Postgres）と Memorystore（Redis）を利用し、
インフラはすべて Terraform で管理されています。

## アーキテクチャ

```
                         ┌──────────────────────────────────────────┐
                         │                  Browser                  │
                         └─────────────────────┬────────────────────┘
                                               │ HTTPS
                                               ▼
                         ┌──────────────────────────────────────────┐
                         │         Vercel — Next.js frontend         │
                         │              (apps/frontend)              │
                         └─────────────────────┬────────────────────┘
                                               │ @medusajs/js-sdk (HTTPS, Store API)
                                               ▼
                         ┌──────────────────────────────────────────┐
                         │     GCP Cloud Run — Medusa v2 backend     │
                         │             (apps/backend)                │
                         └───────────┬──────────────────┬───────────┘
                                     │                  │
              Cloud SQL connector    │                  │  Serverless VPC Access
              (unix socket)          ▼                  ▼  connector (private IP)
                         ┌────────────────────┐  ┌────────────────────┐
                         │  Cloud SQL          │  │  Memorystore        │
                         │  Postgres 16        │  │  Redis              │
                         │  (medusa-postgres)  │  │  (medusa-redis)     │
                         └────────────────────┘  └────────────────────┘
```

## スタック

| レイヤー          | 技術                                                              |
| ---------------- | ----------------------------------------------------------------- |
| フロントエンド    | Next.js 15 (App Router), React 19, TypeScript 5, Tailwind CSS 3.4 |
| フロントエンドSDK | `@medusajs/js-sdk` v2                                             |
| バックエンド      | Medusa v2 (`@medusajs/medusa`, `@medusajs/framework`)             |
| データベース      | PostgreSQL 16 (Cloud SQL)                                         |
| キャッシュ / イベント | Redis (Memorystore)                                          |
| Monorepoツール   | Turborepo 2, pnpm 9, Node 22                                      |
| バックエンドホスティング | GCP Cloud Run                                               |
| フロントエンドホスティング | Vercel                                                     |
| インフラ          | Terraform (GCP)                                                   |
| CI/CD            | GitHub Actions (Workload Identity Federation + Vercel)            |

## リポジトリ構成

```
ec-template/
├── apps/
│   ├── frontend/         # Next.js 15 フロントエンド（Vercel にデプロイ）
│   └── backend/          # Medusa v2 サーバー（Cloud Run にデプロイ）
├── packages/             # 共有ワークスペースパッケージ用（予約）
├── infra/
│   └── terraform/        # GCP のインフラ（Infrastructure as Code）
├── docs/
│   ├── architecture.md   # システム設計とリクエストフロー
│   └── deployment.md      # バックエンド（GCP）+ フロントエンド（Vercel）のデプロイ
├── .github/workflows/    # CI + デプロイパイプライン
├── package.json          # ルートのワークスペーススクリプト
├── pnpm-workspace.yaml
├── turbo.json
└── Makefile
```

## 前提条件

- **Node 22**（`.nvmrc` を参照。`nvm use` で自動的に選択されます）
- **pnpm 9**（`corepack enable` のあと `corepack prepare pnpm@9.15.0 --activate`）
- **Docker**（`apps/backend` の compose ファイルでローカルの Postgres + Redis を起動するため）
- **gcloud** CLI（対象の GCP プロジェクトで認証済みであること）
- **terraform**（>= 1.5）
- **Vercel** アカウント（フロントエンド用）
- 課金が有効な **GCP プロジェクト**（バックエンド + インフラ用）

## クイックスタート（ローカル）

1. リポジトリのルートで依存関係をインストールします。

   ```bash
   pnpm install
   ```

2. ローカルの Postgres + Redis を起動します（Docker compose は `apps/backend` にあります）。

   ```bash
   make backend-up
   # 同等のコマンド: docker compose -f apps/backend/docker-compose.yml up -d
   ```

3. 環境変数ファイルを設定します。

   ```bash
   cp apps/backend/.env.template apps/backend/.env
   cp apps/frontend/.env.example apps/frontend/.env.local
   ```

   デフォルト値はローカルの Docker に合わせてあります
   （`DATABASE_URL=postgres://medusa:medusa@localhost:5432/medusa`、
   `REDIS_URL=redis://localhost:6379`）。

4. データベースのマイグレーションを実行してバックエンドにシードを投入し（正確なスクリプトは
   `apps/backend` を参照）、Medusa の管理画面で **publishable API key** を作成して、
   `apps/frontend/.env.local` の `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` に設定します。

5. Turborepo ですべてを起動します。

   ```bash
   pnpm dev
   # または個別に実行:
   #   pnpm --filter @ec/backend dev   → http://localhost:9000 (admin は /app)
   #   pnpm --filter @ec/frontend dev  → http://localhost:3000
   ```

フロントエンドは `@medusajs/js-sdk` を使って Store API 経由でバックエンドと通信します。
接続は `NEXT_PUBLIC_MEDUSA_BACKEND_URL` と `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` で設定します。

## よく使うコマンド

| コマンド      | 説明                                              |
| ------------- | ------------------------------------------------- |
| `pnpm dev`    | 全アプリを開発モードで起動（`turbo run dev`）      |
| `pnpm build`  | 全アプリをビルド（`turbo run build`）              |
| `pnpm lint`   | 全アプリを Lint（`turbo run lint`）                |
| `pnpm test`   | テストを実行（`turbo run test`）                   |
| `pnpm format` | Prettier でリポジトリを整形                        |
| `pnpm clean`  | ビルド成果物をクリーン（`turbo run clean`）        |

`Makefile` はこれらに加えて Terraform や Docker のヘルパー（`make install`、
`make dev`、`make backend-up`、`make tf-plan` など）をラップしています。

## デプロイ

バックエンドは **GCP Cloud Run** にデプロイされ（Terraform でプロビジョニングし、
Workload Identity Federation を介して GitHub Actions でデプロイ）、フロントエンドは
**Vercel** にデプロイされます。手順の詳細は
[docs/deployment.md](docs/deployment.md) を参照してください。システム設計については
[docs/architecture.md](docs/architecture.md) を参照してください。

## ライセンス

[MIT](LICENSE)
