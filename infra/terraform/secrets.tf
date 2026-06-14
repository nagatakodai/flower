# ---------------------------------------------------------------------------
# Secret Manager 内のアプリケーションシークレット
# ---------------------------------------------------------------------------
# Cloud Run は cloud_run.tf の value_source.secret_key_ref 経由で、これらを
# 環境変数(DATABASE_URL, REDIS_URL, JWT_SECRET, COOKIE_SECRET)としてマウントする。
# ランタイム用サービスアカウントには iam.tf でシークレット単位の secretAccessor が付与される。

resource "random_password" "jwt_secret" {
  length  = 64
  special = false
}

resource "random_password" "cookie_secret" {
  length  = 64
  special = false
}

locals {
  # Cloud Run は /cloudsql/<CONNECTION_NAME> にマウントされた unix ソケット経由で
  # Cloud SQL に到達する。Postgres は "/" で始まる "host" を、ソケットを含む
  # ディレクトリとして扱う。DB パスワードは special=false なので、ここでの
  # URL エンコードは不要。
  database_url = format(
    "postgres://%s:%s@/%s?host=/cloudsql/%s",
    google_sql_user.medusa.name,
    random_password.db_password.result,
    google_sql_database.medusa.name,
    google_sql_database_instance.medusa.connection_name,
  )

  redis_url = format(
    "redis://%s:%d",
    google_redis_instance.medusa.host,
    google_redis_instance.medusa.port,
  )
}

# ---- DATABASE_URL --------------------------------------------------------

resource "google_secret_manager_secret" "database_url" {
  secret_id = "medusa-database-url"

  replication {
    auto {}
  }

  depends_on = [google_project_service.services]
}

resource "google_secret_manager_secret_version" "database_url" {
  secret      = google_secret_manager_secret.database_url.id
  secret_data = local.database_url
}

# ---- REDIS_URL -----------------------------------------------------------

resource "google_secret_manager_secret" "redis_url" {
  secret_id = "medusa-redis-url"

  replication {
    auto {}
  }

  depends_on = [google_project_service.services]
}

resource "google_secret_manager_secret_version" "redis_url" {
  secret      = google_secret_manager_secret.redis_url.id
  secret_data = local.redis_url
}

# ---- JWT_SECRET ----------------------------------------------------------

resource "google_secret_manager_secret" "jwt_secret" {
  secret_id = "medusa-jwt-secret"

  replication {
    auto {}
  }

  depends_on = [google_project_service.services]
}

resource "google_secret_manager_secret_version" "jwt_secret" {
  secret      = google_secret_manager_secret.jwt_secret.id
  secret_data = random_password.jwt_secret.result
}

# ---- COOKIE_SECRET -------------------------------------------------------

resource "google_secret_manager_secret" "cookie_secret" {
  secret_id = "medusa-cookie-secret"

  replication {
    auto {}
  }

  depends_on = [google_project_service.services]
}

resource "google_secret_manager_secret_version" "cookie_secret" {
  secret      = google_secret_manager_secret.cookie_secret.id
  secret_data = random_password.cookie_secret.result
}
