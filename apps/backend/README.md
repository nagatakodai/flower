# @ec/backend — Medusa v2 バックエンド

このeコマーステンプレートのコマースバックエンドで、[Medusa v2](https://docs.medusajs.com/) 上に構築されています。
このパッケージは**自己完結型**です。ワークスペースパッケージへの依存を持たないため、
ビルドコンテキストを `apps/backend` に設定すれば `Dockerfile` だけで単独でビルドできます。

- ローカルのAPIポート: **9000**
- 本番環境: コンテナ化して **GCP Cloud Run** にデプロイ（`$PORT` を尊重します。
  Cloud Run はこれを `8080` に設定します）。

---

## 前提条件

- Node **22**（リポジトリルートの `.nvmrc` で固定）
- pnpm **9.15.0**（固定バージョンを使うには `corepack enable`）
- Docker（ローカルの Postgres + Redis データストア用）

---

## ローカル開発

### 1. 環境変数の設定

```bash
cp .env.template .env
```

デフォルト値はすでに Docker Compose で起動するローカルのデータストアを指しています。
`REDIS_URL` は任意です。削除すると、バックエンドはインメモリキャッシュ、
ローカルイベントバス、インメモリのワークフローエンジンにフォールバックします（Redis 不要）。

### 2. データストアの起動

```bash
docker compose up -d        # postgres:16 を :5432、redis:7 を :6379 で起動
```

どちらのサービスもヘルスチェックを持っています。healthy になるまで待ってください。

```bash
docker compose ps
```

### 3. 依存関係のインストール

リポジトリルートから（推奨。モノレポを認識します）、または `apps/backend` から実行します。

```bash
pnpm install
```

### 4. データベースの作成とマイグレーション

```bash
pnpm db:setup     # medusa db:create || true && medusa db:migrate
```

以降のマイグレーション実行:

```bash
pnpm db:migrate
```

### 5. （任意）初期データの投入

```bash
pnpm seed         # medusa exec ./src/scripts/seed.ts
```

シードスクリプト（`src/scripts/seed.ts`）はデフォルトのセールスチャネルが存在することを保証する
最小限の出発点です。リージョンや商品などを追加して拡張してください。

### 6. 開発サーバーの起動

```bash
pnpm dev          # medusa develop — http://localhost:9000
```

- 管理ダッシュボード: <http://localhost:9000/app>
- カスタムルートの例: <http://localhost:9000/store/custom>
  （Store ルートは、実際のリクエストでは `x-publishable-api-key` ヘッダーが必要です。）

管理ユーザーを作成するには:

```bash
npx medusa user -e admin@example.com -p supersecret
```

---

## プロジェクト構成

```
apps/backend
├── medusa-config.ts         # defineConfig: db/redis、HTTP の CORS+シークレット、モジュール
├── tsconfig.json
├── .env.template            # 環境変数の定義（.env にコピー）
├── docker-compose.yml       # ローカルの postgres + redis
├── Dockerfile               # 本番用マルチステージイメージ
├── docker-entrypoint.sh     # マイグレーション後に起動、$PORT を尊重
└── src
    ├── api/store/custom/route.ts   # GET /store/custom の例
    ├── admin/               # 管理 UI のカスタマイズ（ウィジェット、ルート）
    ├── jobs/                # スケジュールジョブ
    ├── subscribers/         # イベントサブスクライバー
    ├── workflows/           # カスタムワークフロー
    ├── modules/             # カスタムコマースモジュール
    ├── links/               # モジュールリンク
    └── scripts/seed.ts      # シードスクリプト（medusa exec）
```

### 設定に関する補足

- **ローカルでは Redis は任意です。** `REDIS_URL` が設定されている場合、`medusa-config.ts` は
  キャッシュ（`@medusajs/cache-redis`）、イベントバス（`@medusajs/event-bus-redis`）、
  ワークフローエンジン（`@medusajs/workflow-engine-redis`）を Redis に接続します。
  未設定の場合は、インメモリ / ローカルの同等実装にフォールバックします。
- 管理ダッシュボードは `DISABLE_MEDUSA_ADMIN=true` で無効化できます
  （API 専用のデプロイに便利です）。

---

## 本番ビルド（`medusa build`）

```bash
pnpm build
```

`medusa build` はプロジェクトを **`.medusa/server`** にコンパイルします。これは独自の `package.json` を持つ
完全に自己完結した Node アプリケーションです。本番サーバーはソースツリーからではなく、
**このディレクトリから**起動します。

```bash
cd .medusa/server
pnpm install --prod
npx medusa db:migrate
npx medusa start          # $PORT でリッスン
```

これはまさに `Dockerfile` と `docker-entrypoint.sh` が自動化している処理です。

---

## Docker

イメージをビルドします（ビルドコンテキストはこのディレクトリなので単独でビルド可能です）。

```bash
docker build -t medusa-backend apps/backend
```

Compose のデータストアに対して実行します（ホストネットワークの扱いはプラットフォームによって異なります。
Linux では `--network host` が使えますが、それ以外では URL をホストの IP に向けてください）。

```bash
docker run --rm -p 9000:9000 \
  -e DATABASE_URL=postgres://medusa:medusa@host.docker.internal:5432/medusa \
  -e REDIS_URL=redis://host.docker.internal:6379 \
  -e JWT_SECRET=supersecret -e COOKIE_SECRET=supersecret \
  -e STORE_CORS=http://localhost:3000 \
  -e ADMIN_CORS=http://localhost:9000 \
  -e AUTH_CORS=http://localhost:3000,http://localhost:9000 \
  -e MEDUSA_BACKEND_URL=http://localhost:9000 \
  medusa-backend
```

エントリポイントは `medusa db:migrate` を実行してから `medusa start` を実行します。サーバーは
`$PORT`（イメージ内のデフォルトは `9000`）でリッスンします。

---

## GCP Cloud Run へのデプロイ

イメージは CI パイプラインによって Artifact Registry にプッシュされ、Cloud Run にデプロイされます。
`infra/terraform` の Terraform は以下をプロビジョニングします。

- Artifact Registry リポジトリ `medusa`、イメージ
  `REGION-docker.pkg.dev/PROJECT_ID/medusa/medusa-backend`
- Cloud Run サービス **`medusa-backend`**
- Cloud SQL Postgres `medusa-postgres`（db/user は `medusa`、`POSTGRES_16`）
- Memorystore Redis `medusa-redis`
- Secret Manager: `medusa-database-url`、`medusa-redis-url`、
  `medusa-jwt-secret`、`medusa-cookie-secret`
- Serverless VPC Access コネクタ（Cloud Run から Redis のプライベート IP に到達するため）

### `$PORT`

Cloud Run は `PORT=8080` を注入します。Medusa は `process.env.PORT` を読み取り、
エントリポイントは起動前に `PORT` をエクスポートするため、コンテナは自動的に正しいポートで
リッスンします。ローカルと Cloud Run の間でコードを変更する必要はありません。

### Cloud SQL 接続（unix ソケットの `DATABASE_URL`）

Cloud Run は `run.googleapis.com/cloudsql-instances` アノテーションを通じて Cloud SQL に接続します。
これは `/cloudsql/CONNECTION_NAME` に unix ソケットをマウントします。そのため
`DATABASE_URL` シークレットはソケットディレクトリをホストとして使用します。

```
postgres://medusa:PASSWORD@/medusa?host=/cloudsql/PROJECT:REGION:medusa-postgres
```

### Redis（Memorystore）

`REDIS_URL`（シークレット `medusa-redis-url`）は Memorystore のプライベート IP を指します。
これは Serverless VPC Access コネクタ経由で Cloud Run から到達可能です。

```
redis://10.x.x.x:6379
```

`REDIS_URL` が設定されていると、Redis ベースのキャッシュ、イベントバス、ワークフローエンジンが
本番環境で自動的に有効になります。
