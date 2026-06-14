# ---------------------------------------------------------------------------
# Cloud Run サービス: medusa-backend
# ---------------------------------------------------------------------------
# 接続の取り決め:
#   * Cloud SQL: "cloudsql" ボリューム + volume_mount により unix ソケットとして
#     /cloudsql にマウントする。DATABASE_URL(Secret Manager 由来)は
#     host=/cloudsql/<CONNECTION_NAME> を指す。
#   * Memorystore Redis: Serverless VPC Access コネクタ(PRIVATE_RANGES_ONLY の
#     下り通信)経由で到達する。REDIS_URL はプライベートな host:port を指す。
#   * Cloud Run は PORT=8080 を注入する。コンテナは $PORT に従い、8080 を公開する。

locals {
  # var.cloud_run_image が空のときにイメージを導出する。
  effective_image = var.cloud_run_image != "" ? var.cloud_run_image : "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.medusa.repository_id}/medusa-backend:latest"
}

resource "google_cloud_run_v2_service" "medusa" {
  name     = "medusa-backend"
  location = var.region

  # CI が実体のあるイメージをプッシュする前でも Terraform がサービスを管理できるようにする。
  deletion_protection = false

  template {
    service_account = google_service_account.runtime.email

    scaling {
      min_instance_count = var.min_instances
      max_instance_count = var.max_instances
    }

    # プライベートな Redis IP へ到達できるよう、VPC へ下り通信を行う。
    vpc_access {
      connector = google_vpc_access_connector.connector.id
      egress    = "PRIVATE_RANGES_ONLY"
    }

    # Cloud SQL の unix ソケットボリューム。
    volumes {
      name = "cloudsql"
      cloud_sql_instance {
        instances = [google_sql_database_instance.medusa.connection_name]
      }
    }

    containers {
      image = local.effective_image

      ports {
        # Cloud Run は PORT=8080 を設定し、このコンテナポートへルーティングする。
        container_port = 8080
      }

      # Cloud SQL のソケットを /cloudsql/<CONNECTION_NAME> にマウントする。
      volume_mounts {
        name       = "cloudsql"
        mount_path = "/cloudsql"
      }

      # ---- 平文(非シークレット)のアプリケーション設定 ----
      env {
        name  = "STORE_CORS"
        value = var.store_cors
      }
      env {
        name  = "ADMIN_CORS"
        value = var.admin_cors
      }
      env {
        name  = "AUTH_CORS"
        value = var.auth_cors
      }
      env {
        name  = "MEDUSA_BACKEND_URL"
        value = var.medusa_backend_url
      }

      # ---- Secret Manager から取得するシークレット ----
      env {
        name = "DATABASE_URL"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.database_url.secret_id
            version = "latest"
          }
        }
      }
      env {
        name = "REDIS_URL"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.redis_url.secret_id
            version = "latest"
          }
        }
      }
      env {
        name = "JWT_SECRET"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.jwt_secret.secret_id
            version = "latest"
          }
        }
      }
      env {
        name = "COOKIE_SECRET"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.cookie_secret.secret_id
            version = "latest"
          }
        }
      }

      resources {
        limits = {
          cpu    = "1"
          memory = "1Gi"
        }
        cpu_idle = true
      }
    }
  }

  depends_on = [
    google_project_service.services,
    # IAM 付与だけでなく、シークレットの「バージョン(値)」作成完了も待つ。
    # secret_key_ref は version="latest" を解決するため、最初のリビジョン作成時に
    # バージョンが存在しないと起動に失敗する。
    google_secret_manager_secret_iam_member.runtime_database_url,
    google_secret_manager_secret_iam_member.runtime_redis_url,
    google_secret_manager_secret_iam_member.runtime_jwt_secret,
    google_secret_manager_secret_iam_member.runtime_cookie_secret,
    google_secret_manager_secret_version.database_url,
    google_secret_manager_secret_version.redis_url,
    google_secret_manager_secret_version.jwt_secret,
    google_secret_manager_secret_version.cookie_secret,
  ]

  lifecycle {
    # CI は新しいイメージタグ / ダイジェストで再デプロイする。Terraform にそれを差し戻させない。
    ignore_changes = [
      template[0].containers[0].image,
      client,
      client_version,
    ]
  }
}

# フロントエンド向け API への未認証(パブリック)アクセスを許可する。
resource "google_cloud_run_v2_service_iam_member" "public_invoker" {
  name     = google_cloud_run_v2_service.medusa.name
  location = google_cloud_run_v2_service.medusa.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}
