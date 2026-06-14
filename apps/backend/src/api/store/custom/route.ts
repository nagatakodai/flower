import type {
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

/**
 * カスタム Store API ルートの例。
 *
 * ファイルベースのルーティング: `src/api/store/custom/route.ts` のこのファイルは
 * 次のエンドポイントとして公開される:
 *   GET /store/custom
 *
 * Store ルートは、実際のリクエストでは publishable API キーのヘッダーが必要:
 *   x-publishable-api-key: <pk_...>
 *
 * これは意図的に最小限にしてある。独自のエンドポイントを作るための出発点。
 */
export async function GET(
  req: MedusaRequest,
  res: MedusaResponse
): Promise<void> {
  res.json({
    message: "Medusa v2 のカスタム store ルートからこんにちは!",
  })
}
