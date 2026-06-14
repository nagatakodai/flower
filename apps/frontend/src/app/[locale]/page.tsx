import Image from "next/image";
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
    <section className="grid items-center gap-8 py-10 sm:py-16 md:grid-cols-2 md:gap-12">
      {/* テキスト */}
      <div className="flex flex-col items-start gap-6 text-left">
        <span className="rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-sm font-semibold uppercase tracking-wide text-primary">
          {t("badge")}
        </span>

        <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          {t("title")}
        </h1>

        <p className="text-lg leading-relaxed text-black/70 dark:text-white/70">
          {t("subtitle")}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/products"
            className="rounded-full bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            {t("ctaProducts")}
          </Link>
          <Link
            href="/products"
            className="rounded-full border border-black/15 px-8 py-4 text-base font-semibold transition-colors hover:bg-black/[0.04] dark:border-white/20 dark:hover:bg-white/[0.06]"
          >
            {t("ctaSecondary")}
          </Link>
        </div>
      </div>

      {/* ファーストビュー画像（スマホでは上に表示） */}
      <div className="relative order-first aspect-[4/5] w-full overflow-hidden rounded-2xl border border-black/10 bg-black/[0.04] shadow-sm md:order-last md:aspect-[4/5] dark:border-white/15 dark:bg-white/[0.04]">
        <Image
          src="/hero.jpg"
          alt={t("heroAlt")}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-center"
        />
      </div>
    </section>
  );
}
