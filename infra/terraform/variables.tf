variable "project_id" {
  description = "すべてのリソースを作成する GCP プロジェクト ID。"
  type        = string
}

variable "region" {
  description = "すべてのリージョナルリソース(Cloud Run, Cloud SQL, Memorystore, Artifact Registry, VPC コネクタ)の GCP リージョン。"
  type        = string
  default     = "asia-northeast1"
}

# ---------------------------------------------------------------------------
# Cloud SQL (Postgres)
# ---------------------------------------------------------------------------

variable "db_tier" {
  description = "Postgres インスタンス用の Cloud SQL マシンティア。"
  type        = string
  default     = "db-f1-micro"
}

variable "db_deletion_protection" {
  description = "Cloud SQL インスタンスを削除から保護するかどうか。テンプレート / 開発では false のまま、本番では true に設定する。"
  type        = bool
  default     = false
}

# ---------------------------------------------------------------------------
# Memorystore (Redis)
# ---------------------------------------------------------------------------

variable "redis_memory_size_gb" {
  description = "Memorystore Redis インスタンス(BASIC ティア)のメモリサイズ(GiB)。"
  type        = number
  default     = 1
}

# ---------------------------------------------------------------------------
# Cloud Run
# ---------------------------------------------------------------------------

variable "cloud_run_image" {
  description = <<-EOT
    Medusa バックエンドの Cloud Run サービス用の完全修飾コンテナイメージ。
    空のままにすると project_id / region から
    REGION-docker.pkg.dev/PROJECT_ID/medusa/medusa-backend:latest として導出する。
    ごく最初の apply 時(CI がイメージをプッシュする前)は、Cloud Run に
    実行可能なイメージが存在しない。CI がイメージをプッシュした後に再デプロイされる。
  EOT
  type        = string
  default     = ""
}

variable "min_instances" {
  description = "Cloud Run インスタンスの最小数(0 でゼロスケールを許可)。"
  type        = number
  default     = 0
}

variable "max_instances" {
  description = "Cloud Run インスタンスの最大数。"
  type        = number
  default     = 3
}

# ---------------------------------------------------------------------------
# Medusa アプリケーション設定(CORS + パブリック URL)
# ---------------------------------------------------------------------------

variable "store_cors" {
  description = "Store API で許可するオリジンのカンマ区切りリスト(フロントエンドの URL、例えば Vercel デプロイ)。"
  type        = string
  default     = "http://localhost:3000"
}

variable "admin_cors" {
  description = "Admin API で許可するオリジンのカンマ区切りリスト(Medusa 管理ダッシュボードのオリジン)。"
  type        = string
  default     = "http://localhost:9000"
}

variable "auth_cors" {
  description = "Auth API で許可するオリジンのカンマ区切りリスト。"
  type        = string
  default     = "http://localhost:3000,http://localhost:9000"
}

variable "medusa_backend_url" {
  description = "Medusa バックエンドのパブリックなベース URL。初回 apply 後に Cloud Run の URL(またはカスタムドメイン)を設定する。"
  type        = string
  default     = "http://localhost:9000"
}

# ---------------------------------------------------------------------------
# ネットワーキング
# ---------------------------------------------------------------------------

variable "subnet_cidr" {
  description = "Serverless VPC Access コネクタを収容する VPC サブネットのプライマリ IPv4 CIDR 範囲。"
  type        = string
  default     = "10.8.0.0/28"
}

variable "vpc_connector_cidr" {
  description = "Serverless VPC Access コネクタ用に予約する /28 CIDR 範囲。subnet_cidr と重複してはならない。"
  type        = string
  default     = "10.8.1.0/28"
}

# ---------------------------------------------------------------------------
# Workload Identity Federation (GitHub Actions)
# ---------------------------------------------------------------------------

variable "github_repo" {
  description = "Workload Identity Federation 経由でデプロイヤ用サービスアカウントを引き受けることを許可する GitHub リポジトリ。'owner/repo' 形式。"
  type        = string
  default     = "owner/repo"
}
