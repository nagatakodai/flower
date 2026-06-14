import { loadEnv, defineConfig, Modules } from "@medusajs/framework/utils"

/**
 * 環境変数を読み込む。
 *
 * 開発環境では `.env`（および `.env.<NODE_ENV>`）を読み取り、本番環境では
 * 変数はプラットフォーム（Cloud Run / Secret Manager）から注入される。
 */
loadEnv(process.env.NODE_ENV || "development", process.cwd())

/**
 * ローカル開発では Redis は任意。REDIS_URL が設定されている場合、キャッシュ、
 * イベントバス、ワークフローエンジンを Redis に接続する（本番構成）。未設定の場合は
 * インメモリ / ローカル実装にフォールバックし、Redis サーバーなしでバックエンドを
 * 起動できるようにする。
 */
const REDIS_URL = process.env.REDIS_URL
const redisEnabled = Boolean(REDIS_URL)

/**
 * 管理ダッシュボードは `medusa build` によってバンドルされる。DISABLE_MEDUSA_ADMIN=true で
 * 無効化できる（例えばヘッドレスな API 専用デプロイの場合）。
 */
const adminDisabled =
  process.env.DISABLE_MEDUSA_ADMIN === "true" ||
  process.env.DISABLE_MEDUSA_ADMIN === "1"

/**
 * モジュール定義。デフォルト実装を上書きしたいモジュール（キャッシュ /
 * イベントバス / ワークフローエンジン）のみを明示的に宣言する。Medusa の
 * その他のコマースモジュールはデフォルトのまま読み込まれる。
 */
const modules: Record<
  string,
  { resolve: string; options?: Record<string, unknown> }
> = {}

if (redisEnabled) {
  modules[Modules.CACHE] = {
    resolve: "@medusajs/cache-redis",
    options: {
      redisUrl: REDIS_URL,
    },
  }

  modules[Modules.EVENT_BUS] = {
    resolve: "@medusajs/event-bus-redis",
    options: {
      redisUrl: REDIS_URL,
    },
  }

  modules[Modules.WORKFLOW_ENGINE] = {
    resolve: "@medusajs/workflow-engine-redis",
    options: {
      redis: {
        url: REDIS_URL,
      },
    },
  }
}
// REDIS_URL が未設定の場合は modules を空のままにし、Medusa 既定の
// インメモリキャッシュ / ローカルイベントバス / インメモリ・ワークフローエンジンを使う
//（これらは @medusajs/medusa に同梱されているため追加インストールは不要）。

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: REDIS_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET || "supersecret",
      cookieSecret: process.env.COOKIE_SECRET || "supersecret",
    },
  },
  admin: {
    disable: adminDisabled,
    backendUrl: process.env.MEDUSA_BACKEND_URL || "http://localhost:9000",
  },
  modules,
})
