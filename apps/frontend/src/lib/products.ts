import { sdk, MEDUSA_PUBLISHABLE_KEY } from "@/lib/medusa";
import type { HttpTypes } from "@medusajs/types";

export type StoreProduct = HttpTypes.StoreProduct;
export type StoreRegion = HttpTypes.StoreRegion;

export interface ListProductsOptions {
  limit?: number;
  offset?: number;
  /** 価格解決に使うリージョン ID。省略した場合はデフォルトリージョンが解決される。 */
  regionId?: string;
}

/**
 * 設定されたデフォルトのリージョンコード (例: "us") からリージョン ID を解決する。
 * 通貨/国が一致する最初のリージョンを返し、見つからなければ利用可能な最初の
 * リージョンを返す。どれも解決できない場合は undefined を返す。
 */
export async function getDefaultRegion(): Promise<StoreRegion | undefined> {
  if (!MEDUSA_PUBLISHABLE_KEY) {
    return undefined;
  }

  try {
    const { regions } = await sdk.store.region.list();
    if (!regions?.length) return undefined;

    const wanted = (
      process.env.NEXT_PUBLIC_DEFAULT_REGION ?? "us"
    ).toLowerCase();

    const match = regions.find((region) =>
      region.countries?.some(
        (country) => country.iso_2?.toLowerCase() === wanted,
      ),
    );

    return match ?? regions[0];
  } catch (error) {
    console.error("[frontend] Medusa からのリージョン読み込みに失敗しました:", error);
    return undefined;
  }
}

/**
 * Medusa Store API から商品の一覧を取得する。
 *
 * 防御的に設計されている: バックエンドが到達不能、公開可能キーが欠けている、
 * またはエラーが発生した場合は、ログを出力して空配列を返す。これにより UI は
 * クラッシュせず、分かりやすい空状態を表示できる。
 */
export async function listProducts(
  options: ListProductsOptions = {},
): Promise<StoreProduct[]> {
  const { limit = 24, offset = 0 } = options;

  if (!MEDUSA_PUBLISHABLE_KEY) {
    console.warn(
      "[frontend] NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY が設定されていないため、商品の取得をスキップします。",
    );
    return [];
  }

  try {
    const regionId =
      options.regionId ?? (await getDefaultRegion())?.id;

    const query: HttpTypes.StoreProductListParams = {
      limit,
      offset,
      fields: "*variants.calculated_price",
    };

    if (regionId) {
      query.region_id = regionId;
    }

    const { products } = await sdk.store.product.list(query);
    return products ?? [];
  } catch (error) {
    console.error("[frontend] Medusa からの商品読み込みに失敗しました:", error);
    return [];
  }
}

/**
 * handle（URL スラッグ）から単一の商品を取得する。
 * 商品詳細ページ (/products/[handle]) で使用する。見つからない・バックエンドが
 * 未設定・エラーの場合は null を返し、呼び出し側で 404 を表示できるようにする。
 */
export async function getProductByHandle(
  handle: string,
): Promise<StoreProduct | null> {
  if (!MEDUSA_PUBLISHABLE_KEY) {
    return null;
  }

  try {
    const regionId = (await getDefaultRegion())?.id;

    const query: HttpTypes.StoreProductListParams = {
      handle,
      limit: 1,
      fields: "*variants.calculated_price,*images",
    };

    if (regionId) {
      query.region_id = regionId;
    }

    const { products } = await sdk.store.product.list(query);
    return products?.[0] ?? null;
  } catch (error) {
    console.error(
      `[frontend] handle="${handle}" の商品読み込みに失敗しました:`,
      error,
    );
    return null;
  }
}

/**
 * 商品の最安の計算済み価格を表示用に整形する。
 * 価格情報がまったくない場合は undefined を返す。
 * `locale` を渡すと、その言語の慣習で金額（桁区切りなど）を整形する。
 */
export function formatProductPrice(
  product: StoreProduct,
  locale = "en",
): string | undefined {
  const prices = (product.variants ?? [])
    .map((variant) => variant.calculated_price)
    .filter(
      (price): price is NonNullable<typeof price> =>
        !!price && typeof price.calculated_amount === "number",
    );

  if (!prices.length) return undefined;

  const cheapest = prices.reduce((min, price) =>
    (price.calculated_amount ?? Infinity) <
    (min.calculated_amount ?? Infinity)
      ? price
      : min,
  );

  const amount = cheapest.calculated_amount ?? 0;
  const currency = cheapest.currency_code ?? "usd";

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency.toUpperCase()}`;
  }
}
