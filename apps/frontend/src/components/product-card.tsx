import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatProductPrice, type StoreProduct } from "@/lib/products";

interface ProductCardProps {
  product: StoreProduct;
  /** 価格整形に使う現在のロケール。 */
  locale: string;
}

/**
 * 表示専用の商品タイル: サムネイル、タイトル、整形済みの価格を表示する。
 * Server Component として描画し、ラベルは翻訳メッセージから解決する。
 */
export function ProductCard({ product, locale }: ProductCardProps) {
  const t = useTranslations("products");
  const price = formatProductPrice(product, locale);
  const thumbnail = product.thumbnail ?? product.images?.[0]?.url ?? null;
  const href = product.handle
    ? `/products/${product.handle}`
    : "/products";

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-lg border border-black/10 bg-white transition-shadow hover:shadow-md dark:border-white/15 dark:bg-white/[0.03]"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-black/[0.04] dark:bg-white/[0.04]">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={product.title ?? t("untitled")}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-black/40 dark:text-white/40">
            {t("noImage")}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 text-base font-medium">
          {product.title ?? t("untitled")}
        </h3>
        <p className="mt-auto pt-2 text-lg font-semibold">
          {price ?? t("priceUnavailable")}
        </p>
      </div>
    </Link>
  );
}

export default ProductCard;
