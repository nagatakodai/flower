# デプロイ

このガイドでは、スタックの両側のデプロイを扱います。

- **パートA** — Medusa バックエンドを **GCP Cloud Run** へ（インフラは Terraform、
  デプロイは GitHub Actions + Workload Identity Federation）。
- **パートB** — Next.js フロントエンドを **Vercel** へ。

---

## パートA — バックエンドを GCP へ

### A.1 前提条件

- 課金が有効な GCP プロジェクト。
- `gcloud` CLI で認証済みであること: `gcloud auth login` と
  `gcloud auth application-default login`。
- `terraform` >= 1.5。
- 以下の API を使用します（Terraform は可能な範囲で有効化しますが、初回は手動での
  有効化が必要な場合があります）: Cloud Run, Cloud SQL Admin, Memorystore (Redis),
  Artifact Registry, Secret Manager, Serverless VPC Access, IAM, IAM Credentials。

### A.2 Terraform でインフラをプロビジョニング

```bash
cd infra/terraform

# 例から変数ファイルを作成して編集します。
cp terraform.tfvars.example terraform.tfvars
#   project_id = "your-gcp-project-id"
#   region     = "asia-northeast1"   # default; change if desired

terraform init
terraform plan
terraform apply
```

これにより以下がプロビジョニングされます。

- **Artifact Registry** の Docker リポジトリ `medusa`（イメージパスは
  `REGION-docker.pkg.dev/PROJECT_ID/medusa/medusa-backend`）。
- **Cloud SQL** の Postgres 16 インスタンス `medusa-postgres`、データベース `medusa`、
  ユーザー `medusa`。
- **Memorystore** の Redis インスタンス `medusa-redis`（BASIC tier、1 GB）。
- **Serverless VPC Access コネクタ**。Cloud Run が Redis のプライベート IP に
  到達できるようにします。
- **Secret Manager** のシークレット: `medusa-database-url`、`medusa-redis-url`、
  `medusa-jwt-secret`、`medusa-cookie-secret`。
- **Cloud Run** サービス `medusa-backend`。ランタイムサービスアカウント
  `medusa-backend-sa`、Cloud SQL コネクションアノテーション
  （`run.googleapis.com/cloudsql-instances`）、VPC コネクタ、そして環境変数として
  組み込まれたシークレットを伴います。Cloud Run は `PORT=8080` を注入し、
  コンテナは `$PORT` に従います。
- **IAM + Workload Identity Federation**。GitHub Actions が長期間有効なキーなしで
  デプロイできるようにします。

> Cloud Run は unix ソケット経由で Postgres に到達します。`DATABASE_URL` はホストに
> `/cloudsql/CONNECTION_NAME` を使用します。Redis へは VPC コネクタ経由で到達し、
> `REDIS_URL` 内の Memorystore のプライベート IP を使用します。

### A.3 最初のイメージ

Cloud Run は起動するためにイメージを必要とします。CI パイプライン（後述）は
`REGION-docker.pkg.dev/PROJECT_ID/medusa/medusa-backend` をビルドしてプッシュし、
デプロイします。手動での初回デプロイでは、`apps/backend` からイメージをビルドして
プッシュし（そのアプリの Dockerfile を参照）、`gcloud run deploy medusa-backend ...`
を実行することもできますが、推奨される方法は GitHub Actions に任せることです。

### A.4 CI のデプロイの仕組み（Workload Identity Federation）

`.github/workflows` 内のバックエンドデプロイワークフローは、**Workload Identity
Federation**（キーレス）を使って GCP に認証し、Docker イメージをビルドして
Artifact Registry にプッシュし、`medusa-backend` の新しい Cloud Run リビジョンを
デプロイします。

以下の **GitHub Actions シークレット**を設定します（Settings → Secrets and variables →
Actions）。

| シークレット                       | 内容                                                       | 入手方法                                                                       |
| --------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `GCP_PROJECT_ID`                  | あなたの GCP プロジェクト ID                               | `terraform.tfvars` に設定した `project_id`                                      |
| `GCP_REGION`                      | デプロイ先リージョン                                       | `region` の値（デフォルトは `asia-northeast1`）                                 |
| `GCP_WORKLOAD_IDENTITY_PROVIDER`  | WIF プロバイダのフルリソース名                             | Terraform の出力（例: `workload_identity_provider`）                            |
| `GCP_SERVICE_ACCOUNT`             | デプロイ用サービスアカウントのメールアドレス               | Terraform の出力（デプロイ SA のメールアドレス）                                |

インフラ由来の値は以下で取得します。

```bash
cd infra/terraform
terraform output            # lists all outputs
terraform output -raw workload_identity_provider
terraform output -raw deployer_sa_email
```

シークレットを設定したら、デフォルトブランチへのプッシュ（またはワークフローの手動実行）で、
バックエンドのビルド・プッシュ・デプロイが自動的に行われます。

### A.5 バックエンドのランタイム設定

Cloud Run サービスは `DATABASE_URL`、`REDIS_URL`、`JWT_SECRET`、`COOKIE_SECRET` を
Secret Manager から受け取り、CORS / URL 系の変数（`STORE_CORS`、`ADMIN_CORS`、
`AUTH_CORS`、`MEDUSA_BACKEND_URL`）はプレーンな環境変数として受け取ります。
`STORE_CORS` には Vercel のフロントエンドのオリジンを、`ADMIN_CORS` には Cloud Run の
URL を設定します（管理画面は `/app` で配信されます）。これらは Terraform 経由で更新します。

---

## パートB — フロントエンドを Vercel へ

フロントエンドは Vercel のダッシュボード（B.1）または GitHub Action（B.2）の
いずれかでデプロイできます。どちらの場合も、フロントエンドの環境変数と Medusa の
publishable key を設定する必要があります（B.3）。

### B.1 オプション1 — Vercel ダッシュボードでリポジトリをインポート

1. Vercel で **Add New → Project** を選び、この GitHub リポジトリをインポートします。
2. **Root Directory** を `apps/frontend` に設定します。Vercel が Next.js を検出し、
   標準のビルド / 出力設定を使用します。
3. B.3 の環境変数を追加します。
4. デプロイします。Vercel は PR ごとにプレビューデプロイを、デフォルトブランチに対して
   本番デプロイを作成します。

### B.2 オプション2 — GitHub Action でデプロイ

`.github/workflows` 内のフロントエンドデプロイワークフローが、Vercel へのビルドと
デプロイを行います。以下の **GitHub Actions シークレット**を設定します。

| シークレット        | 入手方法                                                              |
| ------------------ | -------------------------------------------------------------------- |
| `VERCEL_TOKEN`     | Vercel → Account Settings → Tokens                                   |
| `VERCEL_ORG_ID`    | Vercel プロジェクトの `.vercel/project.json`（または `vercel link`）の org id |
| `VERCEL_PROJECT_ID`| Vercel プロジェクトの `.vercel/project.json`（または `vercel link`）の proj id |

### B.3 フロントエンドの環境変数

以下を Vercel（Project → Settings → Environment Variables）またはデプロイ
ワークフローに設定します。

| 変数                                 | 値                                                          |
| ------------------------------------ | ----------------------------------------------------------- |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL`     | Cloud Run のバックエンド URL（例: `https://medusa-backend-…`）|
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | publishable API key（後述）                                 |
| `NEXT_PUBLIC_BASE_URL`               | フロントエンドのパブリック URL（Vercel のドメイン）          |
| `NEXT_PUBLIC_DEFAULT_REGION`         | デフォルトのリージョンコード（例: `us`）                     |

### B.4 Medusa の publishable API key を作成する

フロントエンドは **publishable API key** を使って Store API リクエストを認証します。
このキーはリクエストをセールスチャネルにスコープします。

1. Medusa の管理画面（バックエンドが `/app` で配信。例: `https://<cloud-run-url>/app`）を
   開いてサインインします。
2. **Settings → Publishable API Keys** に移動してキーを作成します（またはシード時に
   作成されたものを使用します）。セールスチャネルと関連付けます。
3. キー（`pk_...` のような形式）をコピーし、Vercel（およびローカルでは
   `apps/frontend/.env.local`）の `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` に設定します。
4. 新しい環境変数を反映させるため、フロントエンドを再デプロイします。

---

## デプロイ後のチェックリスト

- [ ] バックエンド `medusa-backend` が Cloud Run 上で正常に稼働し、管理画面が `/app` で
      読み込めること。
- [ ] `STORE_CORS` に Vercel のフロントエンドのオリジンが含まれ、`ADMIN_CORS` に
      Cloud Run の URL が含まれていること。
- [ ] `NEXT_PUBLIC_MEDUSA_BACKEND_URL` が Cloud Run の URL を指していること。
- [ ] `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` に publishable key が設定されていること。
- [ ] フロントエンドがバックエンドからリージョン / 商品を一覧できること。
