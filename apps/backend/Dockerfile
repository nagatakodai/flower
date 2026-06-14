# syntax=docker/dockerfile:1

# =============================================================================
# Medusa v2 バックエンド — マルチステージビルド。
#
# 重要: ビルドコンテキストは `apps/backend`（このディレクトリ）。そのためコンテナは
# バックエンドのファイルしか見えず、ワークスペース依存を持たないため、次のコマンドで
# 単独でビルドできる（例: Cloud Build / GitHub Actions 上）:
#
#     docker build -t medusa-backend apps/backend
#
# `medusa build` はプロジェクトを `.medusa/server` にコンパイルする。これは独自の
# package.json を持つ、完全に自己完結した Node アプリケーション。ランタイムステージでは
# そのディレクトリ*内*に本番依存をインストールする。
#
# コンテナは $PORT でリッスンする。Cloud Run は PORT=8080 を注入し、ローカルでは
# デフォルトで 9000 になる。データベースマイグレーションはサーバー起動前に
# コンテナ起動時（エントリポイント）に実行される。
# =============================================================================

# -----------------------------------------------------------------------------
# ステージ 1: ビルド
# -----------------------------------------------------------------------------
FROM node:22-slim AS builder

WORKDIR /app

# corepack 経由で pnpm を有効化する。
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# `medusa build` の実行に必要なすべての依存（dev を含む）をインストールする。
COPY package.json ./
COPY pnpm-lock.yaml* ./
RUN pnpm install

# 残りのソースをコピーしてビルドする。
COPY . .

# ./.medusa/server（実行可能で自己完結したサーバーバンドル）を生成する。
RUN pnpm build

# -----------------------------------------------------------------------------
# ステージ 2: ランタイム
# -----------------------------------------------------------------------------
FROM node:22-slim AS runtime

ENV NODE_ENV=production
# ローカルの docker 実行用のデフォルトポート。Cloud Run は PORT=8080 で上書きする。
ENV PORT=9000

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# builder ステージからコンパイル済みのサーバーバンドルをコピーする。
COPY --from=builder /app/.medusa/server ./

# コンパイル済みサーバー向けに本番依存のみをインストールする。
# `medusa build` はランタイム向けに調整された package.json を .medusa/server 内に出力する。
RUN pnpm install --prod

# エントリポイントはマイグレーションを実行してから $PORT でサーバーを起動する。
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 9000

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
