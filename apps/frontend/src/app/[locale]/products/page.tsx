import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductCard } from "@/components/product-card";
import { listProducts } from "@/lib/products";
import { MEDUSA_PUBLISHABLE_KEY } from "@/lib/medusa";

type LocaleParams = { locale: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "products" });
  return {
    title: t("title"),
    description: t("metaDescription"),
  };
}

// カタログを定期的に再検証する (ISR)。商品が分単位で変わることはまれなため。
export const revalidate = 60;

export default async function ProductsPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("products");
  const products = await listProducts({ limit: 24 });

  return (
    <section className="py-6 sm:py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t("heading")}
        </h1>
        <p className="mt-2 text-base text-black/60 dark:text-white/60">
          {t("metaDescription")}
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyState
          configured={Boolean(MEDUSA_PUBLISHABLE_KEY)}
          title={t("emptyTitle")}
          message={
            MEDUSA_PUBLISHABLE_KEY
              ? t("emptyConfigured")
              : t("emptyNotConfigured")
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      )}
    </section>
  );
}

function EmptyState({
  title,
  message,
}: {
  configured: boolean;
  title: string;
  message: string;
}) {
  return (
    <div className="rounded-lg border border-dashed border-black/15 p-10 text-center dark:border-white/20">
      <p className="text-xl font-medium">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-base text-black/60 dark:text-white/60">
        {message}
      </p>
    </div>
  );
}
