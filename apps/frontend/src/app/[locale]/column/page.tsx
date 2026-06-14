import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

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
  const t = await getTranslations("column");

  return (
    <section className="py-4">
      <h1 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">
        {t("title")}
      </h1>
      <p className="max-w-2xl text-base leading-relaxed text-black/70 dark:text-white/70">
        {t("body")}
      </p>
    </section>
  );
}
