# ---------------------------------------------------------------------------
# Cloud SQL for PostgreSQL
# ---------------------------------------------------------------------------
# Cloud Run は、Cloud SQL コネクションが公開する unix ソケット
# (cloud_run.tf の /cloudsql ボリューム)経由でこのインスタンスに接続する。
# secrets.tf の DATABASE_URL シークレットは、このユーザー / パスワードと
# インスタンスのコネクション名から組み立てられる。

resource "random_password" "db_password" {
  length  = 32
  special = false
}

resource "google_sql_database_instance" "medusa" {
  name             = "medusa-postgres"
  database_version = "POSTGRES_16"
  region           = var.region

  deletion_protection = var.db_deletion_protection

  settings {
    tier              = var.db_tier
    availability_type = "ZONAL"
    disk_type         = "PD_SSD"
    disk_size         = 10
    disk_autoresize   = true

    backup_configuration {
      enabled = true
    }

    ip_configuration {
      # Cloud Run の Cloud SQL コネクタ(/cloudsql ソケット)はインスタンスのパブリック
      # IP 経路で接続するため、パブリック IP を有効化する。authorized_networks は
      # 設定しないので、直接の IP 接続は遮断され、接続は IAM 認証(cloudsql.client)
      # 経由のコネクタに限定される。
      ipv4_enabled = true
    }
  }

  depends_on = [
    google_project_service.services,
  ]
}

resource "google_sql_database" "medusa" {
  name     = "medusa"
  instance = google_sql_database_instance.medusa.name
}

resource "google_sql_user" "medusa" {
  name     = "medusa"
  instance = google_sql_database_instance.medusa.name
  password = random_password.db_password.result
}
