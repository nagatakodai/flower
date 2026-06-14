# このスタックが必要とする Google Cloud API をすべて有効化する。
# disable_on_destroy = false としているのは、この Terraform 構成を destroy しても
# プロジェクト内の他のワークロードが依存している可能性のある API を無効化しないようにするため。

locals {
  required_services = [
    "run.googleapis.com",                  # Cloud Run
    "sqladmin.googleapis.com",             # Cloud SQL
    "redis.googleapis.com",                # Memorystore for Redis
    "artifactregistry.googleapis.com",     # Artifact Registry
    "secretmanager.googleapis.com",        # Secret Manager
    "vpcaccess.googleapis.com",            # Serverless VPC Access
    "compute.googleapis.com",              # VPC ネットワーク / Compute
    "iam.googleapis.com",                  # IAM
    "iamcredentials.googleapis.com",       # WIF のトークン交換に必要
    "sts.googleapis.com",                  # Security Token Service (WIF)
    "cloudresourcemanager.googleapis.com", # Resource Manager
  ]
}

resource "google_project_service" "services" {
  for_each = toset(local.required_services)

  project = var.project_id
  service = each.value

  disable_on_destroy         = false
  disable_dependent_services = false
}
