# @ec/frontend

**Next.js 15 (App Router)**、**TypeScript**、**Tailwind CSS** で構築した、最小構成ながら本番運用に耐えるフロントエンドです。公式 SDK [`@medusajs/js-sdk`](https://docs.medusajs.com/resources/js-sdk) を使って **Medusa v2** バックエンドの商品一覧を表示します。

## 技術スタック

- Next.js 15 App Router (Server Components)
- React 19
- TypeScript 5
- Tailwind CSS 3.4
- `@medusajs/js-sdk` v2 (Store API)

## プロジェクト構成

```
src/
  app/
    layout.tsx          ルートレイアウト: ヘッダーナビ + グローバルスタイル
    page.tsx            ホーム / ヒーロー
    products/page.tsx   商品一覧 (非同期 Server Component)
    globals.css         Tailwind レイヤー + ベーススタイル
  components/
    product-card.tsx    表示専用の商品タイル
  lib/
    medusa.ts           設定済みの Medusa JS SDK クライアント
    products.ts         listProducts()、リージョン・価格ヘルパー
```

## はじめに

1. **モノレポのルート**から依存関係をインストールします (pnpm ワークスペース):

   ```bash
   pnpm install
   ```

2. 環境変数を設定します:

   ```bash
   cp .env.example .env.local
   ```

   | 変数 | 説明 |
   | --- | --- |
   | `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | Medusa バックエンドのベース URL (デフォルトは `http://localhost:9000`)。 |
   | `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Medusa 管理画面で発行する公開可能 API キー。Store API で必須です。 |
   | `NEXT_PUBLIC_BASE_URL` | このフロントエンドの公開 URL (メタデータに使用)。 |
   | `NEXT_PUBLIC_DEFAULT_REGION` | 価格・通貨に使うデフォルトのリージョン/国コード (例: `us`)。 |

3. 開発サーバーを起動します (ポート **3000**):

   ```bash
   pnpm --filter @ec/frontend dev
   # または、このディレクトリから:
   pnpm dev
   ```

   <http://localhost:3000> を開き、**/products** に移動してください。

## Medusa との接続方法

- `src/lib/medusa.ts` は `NEXT_PUBLIC_MEDUSA_BACKEND_URL` と `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` を使って、単一の `Medusa` SDK クライアントを生成します。
- `src/lib/products.ts` は (正しい価格表示のために) デフォルトリージョンを解決し、`sdk.store.product.list(...)` を呼び出します。この呼び出しは `{ products }` を返します。
- すべての処理は**防御的**に設計されています。バックエンドが未設定/到達不能な場合や公開可能キーが欠けている場合、ヘルパーは警告をログ出力して `[]` を返し、`/products` ページはクラッシュせずに分かりやすい空状態を表示します。

公開可能キーを作成するには、Medusa 管理画面を開き **Settings → Publishable API Keys** から作成し、商品が紐づくセールスチャネルに割り当ててください。

## スクリプト

| スクリプト | 説明 |
| --- | --- |
| `pnpm dev` | 開発サーバーをポート 3000 で起動します。 |
| `pnpm build` | 本番ビルドを行います。 |
| `pnpm start` | 本番サーバーをポート 3000 で起動します。 |
| `pnpm lint` | ESLint (`next lint`) を実行します。 |

## Vercel へのデプロイ

このアプリは **Root Directory** を `apps/frontend` に設定して **Vercel** にデプロイします。

1. Vercel でリポジトリをインポートし、プロジェクトの **Root Directory** を `apps/frontend` に設定します。フレームワークは Next.js として自動検出されます。`vercel.json` が pnpm モノレポ向けのインストール/ビルドコマンドを固定します。
2. 上記の環境変数を **Project → Settings → Environment Variables** に追加します (`NEXT_PUBLIC_MEDUSA_BACKEND_URL` はデプロイ済みの Medusa Cloud Run URL を、`NEXT_PUBLIC_BASE_URL` は Vercel のドメインを指すように設定します)。
3. デプロイはリポジトリシークレットの `VERCEL_TOKEN`、`VERCEL_ORG_ID`、`VERCEL_PROJECT_ID` を使い、GitHub Actions 経由で実行されます。パイプラインの詳細はリポジトリの `docs/` と `.github/workflows/` を参照してください。
