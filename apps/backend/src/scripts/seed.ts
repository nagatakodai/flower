import {
  ExecArgs,
  IStoreModuleService,
} from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils"

/**
 * 最小限の Medusa v2 シードスクリプトのひな形。
 *
 * 実行方法:
 *     pnpm seed
 *     # 展開すると: medusa exec ./src/scripts/seed.ts
 *
 * エクスポートされるデフォルト関数は、アプリケーションの `container` を含む
 * `ExecArgs` オブジェクトを受け取る。そこからモジュールやサービスを解決する。
 *
 * これは意図的に小さくしてある。デフォルトのセールスチャネルが存在することを保証し、
 * ストアをログに出力するだけ。完全にデータが揃ったカタログが必要になったら、
 * 公式の Medusa v2 スターターシードに合わせてリージョン、配送オプション、
 * 商品カテゴリ、商品を追加して拡張すること。
 */
export default async function seed({ container }: ExecArgs): Promise<void> {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  const storeModuleService: IStoreModuleService = container.resolve(
    Modules.STORE
  )
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL)

  logger.info("ストアデータを投入中...")

  const [store] = await storeModuleService.listStores()

  if (!store) {
    logger.warn(
      "ストアが見つかりません。先にデータベースマイグレーションを実行してください: `pnpm db:migrate`。"
    )
    return
  }

  // デフォルトのセールスチャネルが存在することを保証する。
  let [defaultSalesChannel] = await salesChannelModuleService.listSalesChannels(
    { name: "Default Sales Channel" }
  )

  if (!defaultSalesChannel) {
    logger.info("デフォルトのセールスチャネルを作成中...")
    defaultSalesChannel = (
      await salesChannelModuleService.createSalesChannels([
        { name: "Default Sales Channel" },
      ])
    )[0]
  }

  // まだ設定されていなければ、デフォルトのセールスチャネルをストアに紐付ける。
  if (!store.default_sales_channel_id) {
    await storeModuleService.updateStores(store.id, {
      default_sales_channel_id: defaultSalesChannel.id,
    })
  }

  logger.info(
    `シード完了。ストア "${store.name}" はセールスチャネル "${defaultSalesChannel.name}" を使用しています。`
  )
  logger.info(
    "これは出発点です。リージョンや商品などを seed.ts に追加して拡張してください。"
  )
}
