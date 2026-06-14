import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// next-intl のリクエスト設定（src/i18n/request.ts）を読み込むプラグイン。
const withNextIntl = createNextIntlPlugin();

/**
 * Medusa バックエンドのホスト名を取り出し、そこにアップロードされた商品
 * サムネイル (例: /uploads/*) を next/image で最適化できるようにする。
 */
function backendHostname(): string | undefined {
  const url = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;
  if (!url) return undefined;
  try {
    return new URL(url).hostname;
  } catch {
    return undefined;
  }
}

const host = backendHostname();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Medusa デモ / ホスティング済みアセット
      { protocol: "https", hostname: "*.medusajs.app" },
      { protocol: "https", hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com" },
      { protocol: "https", hostname: "medusa-server-testing.s3.amazonaws.com" },
      { protocol: "https", hostname: "medusa-server-testing.s3.us-east-1.amazonaws.com" },
      // Google Cloud Storage (GCP でセルフホストする場合によく使う)
      { protocol: "https", hostname: "storage.googleapis.com" },
      // シードのサンプル鉢花画像 (Unsplash)
      { protocol: "https", hostname: "images.unsplash.com" },
      // 開発中のローカル Medusa バックエンド
      { protocol: "http", hostname: "localhost", port: "9000" },
      // 設定されたバックエンドのホスト (http + https)、解決できる場合
      ...(host
        ? [
            { protocol: "https" as const, hostname: host },
            { protocol: "http" as const, hostname: host },
          ]
        : []),
    ],
  },
};

export default withNextIntl(nextConfig);
