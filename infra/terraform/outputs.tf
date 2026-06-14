output "cloud_run_url" {
  description = "Medusa バックエンドの Cloud Run サービスのパブリック URL。NEXT_PUBLIC_MEDUSA_BACKEND_URL と MEDUSA_BACKEND_URL に使用する。"
  value       = google_cloud_run_v2_service.medusa.uri
}

output "artifact_registry_repo" {
  description = "Artifact Registry の Docker リポジトリパス。<this>/medusa-backend へイメージをプッシュする。"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.medusa.repository_id}"
}

output "sql_connection_name" {
  description = "Cloud SQL インスタンスのコネクション名(PROJECT:REGION:INSTANCE)。/cloudsql のソケットパスとして使用する。"
  value       = google_sql_database_instance.medusa.connection_name
}

output "runtime_sa_email" {
  description = "Cloud Run のランタイム用サービスアカウントのメールアドレス。"
  value       = google_service_account.runtime.email
}

output "deployer_sa_email" {
  description = "GitHub Actions のデプロイヤ用サービスアカウントのメールアドレス。GCP_SERVICE_ACCOUNT の GitHub secret に設定する。"
  value       = google_service_account.deployer.email
}

output "workload_identity_provider" {
  description = "WIF プロバイダの完全なリソース名。GCP_WORKLOAD_IDENTITY_PROVIDER の GitHub secret に設定する。"
  value       = google_iam_workload_identity_pool_provider.github.name
}

output "region" {
  description = "GCP リージョン。GCP_REGION の GitHub secret に設定する。"
  value       = var.region
}

output "project_id" {
  description = "GCP プロジェクト ID。GCP_PROJECT_ID の GitHub secret に設定する。"
  value       = var.project_id
}

output "redis_host" {
  description = "Memorystore Redis インスタンスのプライベート IP(参照 / デバッグ用)。"
  value       = google_redis_instance.medusa.host
}
