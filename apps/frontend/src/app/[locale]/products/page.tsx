import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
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
  const tNav = await getTranslations("nav");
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
          title={t("emptyTitle")}
          message={
            MEDUSA_PUBLISHABLE_KEY
              ? t("emptyConfigured")
              : t("emptyNotConfigured")
          }
          aboutLabel={tNav("about")}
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
  aboutLabel,
}: {
  title: string;
  message: string;
  aboutLabel: string;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-primary/30 bg-primary/[0.03] px-6 py-16 text-center">
      <span aria-hidden="true" className="text-5xl">
        🌱
      </span>
      <p className="text-xl font-medium text-primary">{title}</p>
      <p className="mx-auto max-w-md text-base leading-relaxed text-black/70 dark:text-white/70">
        {message}
      </p>
      <Link
        href="/about"
        className="mt-2 rounded-full border border-black/15 px-6 py-3 text-base font-semibold transition-colors hover:bg-black/[0.04] dark:border-white/20 dark:hover:bg-white/[0.06]"
      >
        {aboutLabel}
      </Link>
    </div>
  );
}
