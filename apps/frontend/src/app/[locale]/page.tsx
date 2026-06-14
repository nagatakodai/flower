import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HomeContent />;
}

function HomeContent() {
  const t = useTranslations("home");

  return (
    <section className="flex flex-col items-center gap-6 py-16 text-center sm:py-24">
      <span className="rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
        {t("badge")}
      </span>

      <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
        {t("title")}
      </h1>

      <p className="max-w-xl text-base text-black/60 dark:text-white/60">
        {t("subtitle")}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/products"
          className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {t("ctaProducts")}
        </Link>
        <Link
          href="/products"
          className="rounded-full border border-black/15 px-6 py-3 text-sm font-semibold transition-colors hover:bg-black/[0.04] dark:border-white/20 dark:hover:bg-white/[0.06]"
        >
          {t("ctaSecondary")}
        </Link>
      </div>

      {/* 国産・監修の訴求バンド */}
      <div className="mt-10 grid w-full max-w-3xl gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-5 text-left">
          <p className="text-sm font-semibold text-primary">
            {t("domestic")}
          </p>
        </div>
        <div className="rounded-xl border border-black/10 bg-black/[0.02] p-5 text-left dark:border-white/15 dark:bg-white/[0.03]">
          <p className="text-sm font-medium text-black/70 dark:text-white/70">
            {t("supervisedBy")}
          </p>
        </div>
      </div>
    </section>
  );
}
