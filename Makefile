# ec-template monorepo 用の便利ターゲット集。
# README.md や docs/deployment.md に記載されているのと同じコマンドをラップしています。

COMPOSE_FILE := apps/backend/docker-compose.yml
TF_DIR       := infra/terraform

.DEFAULT_GOAL := help

.PHONY: help install dev build lint test fmt clean backend-up backend-down tf-init tf-plan tf-apply

help: ## このヘルプを表示
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

install: ## すべてのワークスペース依存関係をインストール
	pnpm install

dev: ## 全アプリを開発モードで起動
	pnpm dev

build: ## 全アプリをビルド
	pnpm build

lint: ## 全アプリを Lint
	pnpm lint

test: ## テストを実行
	pnpm test

fmt: ## Prettier でリポジトリを整形
	pnpm format

clean: ## ビルド成果物を削除
	pnpm clean

backend-up: ## バックエンド用のローカル Postgres + Redis を起動
	docker compose -f $(COMPOSE_FILE) up -d

backend-down: ## ローカル Postgres + Redis を停止
	docker compose -f $(COMPOSE_FILE) down

tf-init: ## Terraform を初期化 (infra/terraform)
	terraform -chdir=$(TF_DIR) init

tf-plan: ## Terraform の plan を表示
	terraform -chdir=$(TF_DIR) plan

tf-apply: ## Terraform の plan を適用
	terraform -chdir=$(TF_DIR) apply
