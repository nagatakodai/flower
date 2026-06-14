# アーキテクチャ

このドキュメントでは、`ec-template` Eコマーステンプレートのコンポーネント、リクエストの流れ、
データストア、およびデプロイ構成の背後にある設計判断について説明します。

## コンポーネント

| コンポーネント         | 場所               | ランタイム / ホスト       | 責務                                                                       |
| --------------------- | ------------------ | ----------------------- | ------------------------------------------------------------------------ |
| **フロントエンド**     | `apps/frontend`  | Vercel 上の Next.js 15  | 顧客向けUI。サーバー + クライアントレンダリング。Medusa Store API を呼び出す |
| **バックエンド (Medusa)** | `apps/backend`  | Cloud Run 上の Medusa v2 | コマースエンジン。商品・カート・注文・顧客。Store + Admin API             |
| **管理ダッシュボード** | バックエンドが配信  | Cloud Run (`/app`)      | バックエンドに同梱された Medusa の管理UI                                   |
| **PostgreSQL**        | Cloud SQL          | `medusa-postgres` (PG16)| 主データストア（カタログ、注文、顧客など）                                 |
| **Redis**             | Memorystore        | `medusa-redis` (BASIC)  | キャッシュ、イベントバス、ワークフローエンジン、モジュールのサブスクライバー |
| **インフラ**           | `infra/terraform`  | GCP                     | Cloud Run, Cloud SQL, Memorystore, Artifact Registry, Secrets, IAM/WIF   |
| **CI/CD**             | `.github/workflows`| GitHub Actions          | ビルド/テスト、イメージのビルド & プッシュ、バックエンド + フロントエンドのデプロイ |

## リクエストの流れ

1. **ブラウザ**が **Vercel** から HTTPS でフロントエンドを読み込みます。Next.js は
   App Router からサーバーレンダリングおよび静的に最適化されたページを配信します。
2. コマースデータ（リージョン、商品、カート、チェックアウト）については、フロントエンドが
   **`@medusajs/js-sdk`** を使って Medusa の **Store API** を呼び出します。リクエストには
   **publishable API key**（`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`）が付与され、許可された
   セールスチャネルにスコープされます。これらの呼び出しは `NEXT_PUBLIC_MEDUSA_BACKEND_URL`
   を宛先とし、本番環境では Cloud Run の URL になります。
3. **Cloud Run** が Medusa コンテナを実行します。Cloud Run は `PORT=8080` を注入し、
   コンテナは `$PORT` に従うため、Medusa は本番では `8080`、ローカルでは `9000` を
   リッスンします。
4. Medusa は Cloud SQL コネクション（`run.googleapis.com/cloudsql-instances` アノテーション）
   を介して **Cloud SQL Postgres** に接続します。接続は `DATABASE_URL` に埋め込まれた
   unix ソケットのホスト（`/cloudsql/CONNECTION_NAME`）を使用します。
5. Medusa は **Serverless VPC Access コネクタ**を介して VPC 経由で **Memorystore Redis**
   に接続します。接続には `REDIS_URL` 内のインスタンスのプライベート IP を使用します。
6. **CORS** は Medusa によって適用されます。`STORE_CORS` はフロントエンドのオリジンを、
   `ADMIN_CORS` は管理画面のオリジンを許可し、`AUTH_CORS` は両方の認証エンドポイントを
   許可します。

```
Browser ──HTTPS──▶ Vercel (Next.js) ──Store API (js-sdk)──▶ Cloud Run (Medusa)
                                                              │
                              Cloud SQL connector ────────────┼──▶ Postgres 16
                              Serverless VPC connector ───────┴──▶ Redis
```

## データストア

- **PostgreSQL 16（Cloud SQL `medusa-postgres`）** — システムの記録元（system of record）。
  Medusa のスキーマ（商品、バリアント、価格、在庫、カート、注文、顧客、リージョン、
  セールスチャネルなど）を保持します。Cloud Run からは Cloud SQL コネクタ経由で unix ソケット
  により接続されます（パブリック IP は不要）。データベースは `medusa`、ユーザーは `medusa`。
- **Redis（Memorystore `medusa-redis`、BASIC tier、1 GB）** — Medusa の
  キャッシュモジュール、イベントバスモジュール、ワークフローエンジンを支えます。Cloud Run からは
  Serverless VPC Access コネクタを介して VPC 経由で接続され、インスタンスのプライベート IP を
  使用します。ローカルでは Redis は任意で、`REDIS_URL` が未設定の場合 Medusa はインメモリ
  モジュールにフォールバックしますが、本テンプレートでは Docker compose 経由で Redis を
  提供します。

## なぜ Cloud Run + Vercel なのか

- **フロントエンドに Vercel** — 一級の Next.js ホスティング。エッジネットワーク、
  PR ごとの自動プレビューデプロイ、画像最適化、App Router のゼロコンフィグ対応を備えます。
  フロントエンドはステートレスであり、CDN を背後に持つプラットフォームに最適です。
- **バックエンドに Cloud Run** — Medusa は長時間稼働する Node サーバーであり、
  scale-to-zero、リクエストベースのオートスケーリング、マネージドな HTTPS エンドポイントを
  備えたコンテナランタイムの恩恵を受けます。Cloud Run は GCP の他のサービス（Cloud SQL
  コネクタ、Memorystore への VPC コネクタ、Secret Manager、Artifact Registry）と
  きれいに統合され、Workload Identity Federation によるキーレスデプロイを利用するため、
  長期間有効なサービスアカウントキーを避けられます。
- **関心の分離** — フロントエンドとバックエンドは独立してスケール、デプロイ、障害対応が
  できます。フロントエンドはバックエンドのパブリック URL と publishable key だけを必要とし、
  バックエンドはデータベース / Redis を VPC 内に閉じたまま維持します。

## 環境変数

### バックエンド（`apps/backend/.env.template`）

| 変数                 | 用途                                                 | ローカルのデフォルト                                       |
| -------------------- | ---------------------------------------------------- | -------------------------------------------------------- |
| `DATABASE_URL`       | Postgres の接続文字列                                 | `postgres://medusa:medusa@localhost:5432/medusa`         |
| `REDIS_URL`          | Redis の接続文字列                                    | `redis://localhost:6379`                                 |
| `JWT_SECRET`         | JWT 署名用のシークレット                              | （環境ごとに設定）                                        |
| `COOKIE_SECRET`      | クッキー署名用のシークレット                          | （環境ごとに設定）                                        |
| `STORE_CORS`         | Store API で許可するオリジン                          | `http://localhost:3000`                                  |
| `ADMIN_CORS`         | Admin API で許可するオリジン                          | `http://localhost:9000`                                  |
| `AUTH_CORS`          | 認証エンドポイントで許可するオリジン                  | `http://localhost:3000,http://localhost:9000`            |
| `MEDUSA_BACKEND_URL` | バックエンドのパブリック URL                          | `http://localhost:9000`                                  |
| `PORT`               | サーバーがリッスンするポート（Cloud Run は `8080` を設定） | `9000`                                              |

本番環境では、`DATABASE_URL`、`REDIS_URL`、`JWT_SECRET`、`COOKIE_SECRET` は
**Secret Manager**（`medusa-database-url`、`medusa-redis-url`、`medusa-jwt-secret`、
`medusa-cookie-secret`）から取得され、Cloud Run に注入されます。

### フロントエンド（`apps/frontend/.env.example`）

| 変数                                | 用途                                               | ローカルのデフォルト        |
| ----------------------------------- | -------------------------------------------------- | -------------------------- |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL`    | js-sdk が使う Medusa バックエンドのベース URL       | `http://localhost:9000`    |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`| Store API リクエストをスコープする publishable API key | `pk_xxx`               |
| `NEXT_PUBLIC_BASE_URL`              | フロントエンド自身のパブリック URL                  | `http://localhost:3000`    |
| `NEXT_PUBLIC_DEFAULT_REGION`        | デフォルトのリージョン / ロケールコード             | `us`                       |
