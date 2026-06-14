import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

type LocaleParams = { locale: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "column" });
  return { title: t("title"), description: t("metaDescription") };
}

export default async function ColumnPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <section className="py-6 sm:py-10">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {t("column.title")}
      </h1>

      <div className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-primary/30 bg-primary/[0.03] px-6 py-16 text-center">
        <span aria-hidden="true" className="text-5xl">
          🌱
        </span>
        <p className="text-xl font-medium text-primary">
          {t("column.emptyTitle")}
        </p>
        <p className="mx-auto max-w-md text-base leading-relaxed text-black/70 dark:text-white/70">
          {t("column.body")}
        </p>
        <Link
          href="/products"
          className="mt-2 rounded-full border border-black/15 px-6 py-3 text-base font-semibold transition-colors hover:bg-black/[0.04] dark:border-white/20 dark:hover:bg-white/[0.06]"
        >
          {t("nav.products")}
        </Link>
      </div>
    </section>
  );
}
