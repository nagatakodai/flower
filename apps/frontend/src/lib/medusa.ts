import Medusa from "@medusajs/js-sdk";

/**
 * バックエンドのベース URL。環境変数が未設定でもアプリが起動できる (そして
 * 適切にフォールバックする) よう、ローカルの Medusa 開発サーバーを既定値とする。
 */
export const MEDUSA_BACKEND_URL =
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? "http://localhost:9000";

/**
 * 公開可能 API キー。リクエストをセールスチャネルに紐づけるため、Medusa Store
 * API で必須となる。初期セットアップ中は空の場合があり、その際はリクエストが
 * 失敗するが、ヘルパーが適切にフォールバックする。
 */
export const MEDUSA_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? "";

/**
 * 価格と通貨を解決するために使うデフォルトのリージョン識別子 (ISO 国/リージョン
 * コード)。NEXT_PUBLIC_DEFAULT_REGION で設定できる。
 */
export const DEFAULT_REGION =
  process.env.NEXT_PUBLIC_DEFAULT_REGION ?? "us";

/**
 * 共有の Medusa JS SDK クライアント。Server Components から安全にインポートできる。
 */
export const sdk = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL,
  publishableKey: MEDUSA_PUBLISHABLE_KEY,
});
