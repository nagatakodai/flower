# Medusa バックエンド — GCP インフラ (Terraform)

Medusa v2 バックエンドが Google Cloud 上で必要とするものを一通りプロビジョニングする、そのまま apply できる Terraform 構成です。

| リソース | 用途 |
| --- | --- |
| Cloud Run (`medusa-backend`) | Medusa コンテナを実行する。パブリック公開、ゼロスケール対応 |
| Cloud SQL Postgres 16 (`medusa-postgres`) | プライマリデータベース。unix ソケット経由で接続する |
| Memorystore Redis (`medusa-redis`, BASIC 1 GB) | イベントバス / キャッシュ / ワークフローエンジン。プライベート IP |
| Artifact Registry (`medusa`) | バックエンドのコンテナイメージを保管する |
| Secret Manager | `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `COOKIE_SECRET` |
| VPC + Serverless VPC Access コネクタ | Cloud Run からプライベートな Redis IP へ到達できるようにする |
| サービスアカウント + Workload Identity Federation | ランタイム用 SA + 鍵レスな GitHub Actions デプロイ |

## 接続の仕組み

- **Cloud SQL** — Cloud Run サービスはインスタンスの Cloud SQL コネクションを
  バックエンドとする `cloudsql` ボリュームをマウントし、それを `/cloudsql` に配置します。
  `DATABASE_URL` シークレットは `postgres://medusa:<pass>@/medusa?host=/cloudsql/<CONNECTION_NAME>`
  であり、Postgres ドライバは unix ソケット経由でインスタンスと通信します。
  パブリック IP は不要です。
- **Redis** — Memorystore は `PRIVATE_SERVICE_ACCESS` を使用し、VPC にピアリングされます。
  Cloud Run は Serverless VPC Access コネクタ
  (`PRIVATE_RANGES_ONLY`) 経由で下り通信を行うため、プライベートな `REDIS_URL`
  (`redis://<host>:<port>`) へルーティングできます。
- **ポート** — Cloud Run は `PORT=8080` を注入します。コンテナは `$PORT` を待ち受け、
  サービスはコンテナポート `8080` にマッピングされます。

## 前提条件

- [Terraform](https://developer.hashicorp.com/terraform/downloads) >= 1.5
- [gcloud CLI](https://cloud.google.com/sdk/docs/install)
- 課金が有効な GCP プロジェクトと、初回の apply 時にあなたのアカウントが
  `Owner`(または同等の管理ロール一式)を持っていること。

```bash
gcloud auth login
gcloud auth application-default login
gcloud config set project <PROJECT_ID>
```

> 必要な API は Terraform (`apis.tf`) によって有効化されます。API を有効化した
> 直後は、初回の apply が一時的に失敗することがあります — その場合は
> `terraform apply` を再実行してください。

## 設定

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
# terraform.tfvars を編集: 最低限 project_id と github_repo を設定する
```

(任意)リモートステートを有効化する場合:

```bash
cp backend.tf.example backend.tf   # その後バケットを記入し、`terraform init -migrate-state` を実行する
```

## Apply

```bash
terraform init
terraform plan
terraform apply
```

### ブートストラップの鶏と卵問題(必読)

**初回**の apply 時点では、まだ Artifact Registry にコンテナイメージが存在しません。
そのため Terraform が作成する Cloud Run リビジョンは、存在しない `:latest` タグを
指しており、トラフィックを処理できません。これは想定どおりの挙動です。流れは以下のとおりです:

1. **初回の `terraform apply`** — Artifact Registry、VPC + Redis +
   Cloud SQL + シークレット、ランタイム / デプロイヤ用サービスアカウント、
   そして Workload Identity Federation をプロビジョニングします。
   (Cloud Run は作成されますが、まだ実体のあるイメージはありません。)
2. **GitHub secrets を設定**(下記)します。Terraform の出力から取得します。
3. **CI がイメージをビルドしてプッシュ**し
   (`REGION-docker.pkg.dev/PROJECT/medusa/medusa-backend:<tag>`)、
   そのイメージへ Cloud Run サービスをデプロイします。

`cloud_run.tf` は `ignore_changes = [template[0].containers[0].image]` を設定しているため、
以降の `terraform apply` 実行で CI がデプロイしたイメージが上書きされることはありません。

## 出力を GitHub Actions の secrets に取り込む

バックエンドのデプロイワークフローは Workload Identity Federation
(鍵レス — JSON キー不要)で GCP に認証します。`terraform apply` の後:

```bash
terraform output
```

出力をリポジトリの secrets (`gh secret set <NAME>`) に対応付けます:

| GitHub secret | Terraform output |
| --- | --- |
| `GCP_PROJECT_ID` | `project_id` |
| `GCP_REGION` | `region` |
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | `workload_identity_provider` |
| `GCP_SERVICE_ACCOUNT` | `deployer_sa_email` |

```bash
gh secret set GCP_PROJECT_ID                --body "$(terraform output -raw project_id)"
gh secret set GCP_REGION                    --body "$(terraform output -raw region)"
gh secret set GCP_WORKLOAD_IDENTITY_PROVIDER --body "$(terraform output -raw workload_identity_provider)"
gh secret set GCP_SERVICE_ACCOUNT           --body "$(terraform output -raw deployer_sa_email)"
```

(フロントエンドの Vercel secrets — `VERCEL_TOKEN`, `VERCEL_ORG_ID`,
`VERCEL_PROJECT_ID` — はこの Terraform とは無関係で、別途設定します。)

## DATABASE_URL / REDIS_URL がどう流れるか

これらを手動で設定することはありません:

1. Terraform が DB パスワード (`random_password`) を生成し、作成済みリソースから
   Cloud SQL のコネクション名と Redis のプライベートホスト / ポートを読み取ります。
2. 完全に組み立てた `DATABASE_URL` と `REDIS_URL`(および生成した
   `JWT_SECRET` / `COOKIE_SECRET`)を Secret Manager に書き込みます。
3. Cloud Run サービスは `value_source.secret_key_ref` (`version = "latest"`) 経由で
   これらを環境変数として注入します。
4. ランタイム用サービスアカウントには、各シークレットに対する
   `secretAccessor` が付与されます。

値のローテーション = 新しいシークレットバージョンを書き込むこと。Cloud Run は
次回リビジョンで `latest` を取り込みます。

## 初回デプロイ後

Cloud Run の URL (`terraform output cloud_run_url`) と Vercel のドメインが判明したら、
`terraform.tfvars` のうちパブリック URL に依存する変数を更新します:

```hcl
store_cors         = "https://<your-frontend>.vercel.app"
admin_cors         = "https://<cloud-run-url>"
auth_cors          = "https://<your-frontend>.vercel.app,https://<cloud-run-url>"
medusa_backend_url = "https://<cloud-run-url>"
```

その後、再度 `terraform apply` を実行して Cloud Run の環境変数を更新します(イメージは保持されます)。

## Destroy

```bash
terraform destroy
```

`db_deletion_protection` はテンプレート向けにデフォルトで `false` です。実データが
存在する環境では `terraform.tfvars` で `true` に設定してください。
</content>
</invoke>
