# ===========================================================================
# ランタイム用サービスアカウント(Cloud Run サービスが実行時に使用する)
# ===========================================================================

resource "google_service_account" "runtime" {
  account_id   = "medusa-backend-sa"
  display_name = "Medusa backend Cloud Run runtime service account"

  depends_on = [google_project_service.services]
}

# Cloud SQL へ unix ソケット経由で接続するための権限。
resource "google_project_iam_member" "runtime_cloudsql_client" {
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.runtime.email}"
}

# 備考: Redis(Memorystore)への実行時アクセスはネットワーク経路(VPC コネクタ)で
# 行うため、redis.* の IAM ロールは runtime SA には付与しない(最小権限)。

# 各アプリケーションシークレットを読み取る権限。プロジェクト全体の secretAccessor ではなく、
# シークレット単位で付与する(最小権限)。
resource "google_secret_manager_secret_iam_member" "runtime_database_url" {
  secret_id = google_secret_manager_secret.database_url.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_secret_manager_secret_iam_member" "runtime_redis_url" {
  secret_id = google_secret_manager_secret.redis_url.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_secret_manager_secret_iam_member" "runtime_jwt_secret" {
  secret_id = google_secret_manager_secret.jwt_secret.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_secret_manager_secret_iam_member" "runtime_cookie_secret" {
  secret_id = google_secret_manager_secret.cookie_secret.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.runtime.email}"
}

# ===========================================================================
# デプロイヤ用サービスアカウント(GitHub Actions が WIF 経由でなりすます)
# ===========================================================================

resource "google_service_account" "deployer" {
  account_id   = "medusa-deployer-sa"
  display_name = "GitHub Actions deployer for Medusa backend"

  depends_on = [google_project_service.services]
}

# Cloud Run サービスをデプロイ / 更新する。
resource "google_project_iam_member" "deployer_run_admin" {
  project = var.project_id
  role    = "roles/run.admin"
  member  = "serviceAccount:${google_service_account.deployer.email}"
}

# Artifact Registry へイメージをプッシュする。
resource "google_project_iam_member" "deployer_artifactregistry_writer" {
  project = var.project_id
  role    = "roles/artifactregistry.writer"
  member  = "serviceAccount:${google_service_account.deployer.email}"
}

# デプロイヤが Cloud Run サービスをランタイム用 SA として実行させるために必要
# (ランタイム用サービスアカウントに対する actAs 権限)。
resource "google_service_account_iam_member" "deployer_act_as_runtime" {
  service_account_id = google_service_account.runtime.name
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${google_service_account.deployer.email}"
}

# デプロイヤがプロジェクトのサービスを利用できるようにする(例: デプロイ時に gcloud が
# 有効化済み API / クォータプロジェクトを解決する必要がある場合)。
resource "google_project_iam_member" "deployer_serviceusage_consumer" {
  project = var.project_id
  role    = "roles/serviceusage.serviceUsageConsumer"
  member  = "serviceAccount:${google_service_account.deployer.email}"
}

# ===========================================================================
# GitHub Actions 向けの Workload Identity Federation(鍵レス認証)
# ===========================================================================

resource "google_iam_workload_identity_pool" "github" {
  workload_identity_pool_id = "github-pool"
  display_name              = "GitHub Actions pool"
  description               = "Workload Identity Pool for GitHub Actions OIDC."

  depends_on = [google_project_service.services]
}

resource "google_iam_workload_identity_pool_provider" "github" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "github-provider"
  display_name                       = "GitHub OIDC provider"

  attribute_mapping = {
    "google.subject"       = "assertion.sub"
    "attribute.actor"      = "assertion.actor"
    "attribute.repository" = "assertion.repository"
  }

  # トークン交換を、設定したリポジトリに限定する。
  attribute_condition = "assertion.repository == \"${var.github_repo}\""

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

# 設定した GitHub リポジトリの ID がデプロイヤ SA になりすますことを許可する。
resource "google_service_account_iam_member" "deployer_wif_binding" {
  service_account_id = google_service_account.deployer.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.repository/${var.github_repo}"
}
