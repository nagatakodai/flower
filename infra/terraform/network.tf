# ---------------------------------------------------------------------------
# VPC ネットワーク + サブネット
# ---------------------------------------------------------------------------
# Cloud Run はサーバーレスで自身の NIC を持たない。Memorystore(Redis)の
# プライベート IP へ到達するため、この VPC に接続した Serverless VPC Access
# コネクタ経由で下り(egress)通信を行う。Redis は DIRECT_PEERING で同じ VPC
# (authorized_network)側に IP が割り当てられるため、コネクタから直接到達できる。

resource "google_compute_network" "vpc" {
  name                    = "medusa-vpc"
  auto_create_subnetworks = false
  routing_mode            = "REGIONAL"

  depends_on = [google_project_service.services]
}

resource "google_compute_subnetwork" "subnet" {
  name                     = "medusa-subnet"
  ip_cidr_range            = var.subnet_cidr
  region                   = var.region
  network                  = google_compute_network.vpc.id
  private_ip_google_access = true
}

# ---------------------------------------------------------------------------
# Serverless VPC Access コネクタ
# ---------------------------------------------------------------------------
# Cloud Run はこのコネクタに接続し、下り通信(PRIVATE_RANGES_ONLY)を VPC へ
# ルーティングすることで Redis のプライベート IP への経路を得る。

resource "google_vpc_access_connector" "connector" {
  name          = "medusa-connector"
  region        = var.region
  network       = google_compute_network.vpc.name
  ip_cidr_range = var.vpc_connector_cidr

  min_instances = 2
  max_instances = 3

  depends_on = [google_project_service.services]
}
