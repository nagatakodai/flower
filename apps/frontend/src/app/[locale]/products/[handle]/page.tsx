import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getProductByHandle, formatProductPrice } from "@/lib/products";

type DetailParams = { locale: string; handle: string };

// バックエンドが更新されることがあるため ISR で再検証する。
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<DetailParams>;
}): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) {
    return {};
  }

  return {
    title: product.title ?? undefined,
    description: product.description ?? undefined,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<DetailParams>;
}) {
  const { locale, handle } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("product");
  const product = await getProductByHandle(handle);

  if (!product) {
    notFound();
  }

  const price = formatProductPrice(product, locale);
  const images =
    product.images?.length
      ? product.images
      : product.thumbnail
        ? [{ id: "thumb", url: product.thumbnail }]
        : [];
  const hero = images[0]?.url ?? null;

  return (
    <article className="py-4">
      <Link
        href="/products"
        className="inline-flex items-center gap-1 text-base text-black/70 transition-opacity hover:opacity-70 dark:text-white/70"
      >
        ← {t("backToProducts")}
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        {/* 画像ギャラリー */}
        <div className="flex flex-col gap-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-black/10 bg-black/[0.04] dark:border-white/15 dark:bg-white/[0.04]">
            {hero ? (
              <Image
                src={hero}
                alt={product.title ?? t("untitled")}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-black/40 dark:text-white/40">
                {t("noImage")}
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.slice(0, 8).map((image) => (
                <div
                  key={image.id ?? image.url}
                  className="relative aspect-square overflow-hidden rounded-lg border border-black/10 bg-black/[0.04] dark:border-white/15 dark:bg-white/[0.04]"
                >
                  <Image
                    src={image.url}
                    alt={product.title ?? t("untitled")}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 商品情報 */}
        <div className="flex flex-col gap-5">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {product.title ?? t("untitled")}
          </h1>

          <p className="text-2xl font-semibold">
            {price ?? t("priceUnavailable")}
          </p>

          <div>
            <button
              type="button"
              disabled
              className="w-full rounded-full bg-primary px-8 py-4 text-base font-semibold text-primary-foreground opacity-60 sm:w-auto"
            >
              {t("addToCart")}
            </button>
            <p className="mt-2 text-sm text-black/60 dark:text-white/60">
              {t("comingSoon")}
            </p>
          </div>

          <div className="border-t border-black/10 pt-5 dark:border-white/15">
            <h2 className="mb-2 text-base font-semibold uppercase tracking-wide text-black/60 dark:text-white/60">
              {t("descriptionHeading")}
            </h2>
            <p className="whitespace-pre-line text-base leading-relaxed text-black/80 dark:text-white/80">
              {product.description ?? t("noDescription")}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
