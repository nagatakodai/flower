# ---------------------------------------------------------------------------
# Memorystore for Redis
# ---------------------------------------------------------------------------
# BASIC tier。Cloud Run からは Serverless VPC Access コネクタ経由で到達する。
# connect_mode = DIRECT_PEERING とし、Redis の IP を authorized_network(= 当 VPC)
# 内に直接割り当てることで、同じ VPC につながるコネクタから直接ルーティングできる。
# (PRIVATE_SERVICE_ACCESS はコネクタからカスタムルートなしでは到達できないため使わない)

resource "google_redis_instance" "medusa" {
  name           = "medusa-redis"
  tier           = "BASIC"
  memory_size_gb = var.redis_memory_size_gb
  region         = var.region

  authorized_network      = google_compute_network.vpc.id
  connect_mode            = "DIRECT_PEERING"
  redis_version           = "REDIS_7_0"
  transit_encryption_mode = "DISABLED"

  depends_on = [
    google_project_service.services,
  ]
}
