# Medusa バックエンドのイメージを保管する Docker リポジトリ。
# イメージパス: REGION-docker.pkg.dev/PROJECT_ID/medusa/medusa-backend

resource "google_artifact_registry_repository" "medusa" {
  repository_id = "medusa"
  location      = var.region
  format        = "DOCKER"
  description   = "Container images for the Medusa backend (Cloud Run)."

  depends_on = [google_project_service.services]
}
