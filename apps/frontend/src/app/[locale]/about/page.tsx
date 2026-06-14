import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

type LocaleParams = { locale: string };

const TEXT_SHADOW = { textShadow: "0 2px 14px rgba(0,0,0,0.6)" } as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("title"), description: t("metaDescription") };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const points = [1, 2, 3].map((n) => ({
    title: t(`about.point${n}Title`),
    body: t(`about.point${n}Body`),
  }));

  return (
    <section className="py-6 sm:py-10">
      {/* 背景画像付きのヒーローヘッダー（花のプロフェッショナル） */}
      <div className="relative overflow-hidden rounded-2xl">
        <Image
          src="/about.jpg"
          alt={t("about.heroAlt")}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 1152px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/60" />
        <div className="relative px-6 py-20 text-center sm:py-28">
          <h1
            className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
            style={TEXT_SHADOW}
          >
            {t("about.title")}
          </h1>
          <p
            className="mx-auto mt-4 max-w-2xl text-lg font-medium leading-relaxed text-white/95 sm:text-xl"
            style={TEXT_SHADOW}
          >
            {t("about.lead")}
          </p>
        </div>
      </div>

      {/* 本文 */}
      <p className="mx-auto mt-10 max-w-2xl text-center text-base leading-relaxed text-black/75 dark:text-white/75">
        {t("about.body")}
      </p>

      {/* 3つの訴求ポイント */}
      <ul className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
        {points.map((point) => (
          <li
            key={point.title}
            className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-6 text-center"
          >
            <p className="text-base font-bold text-primary">{point.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-black/70 dark:text-white/70">
              {point.body}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-10 text-center">
        <Link
          href="/products"
          className="inline-block rounded-full bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {t("home.ctaProducts")}
        </Link>
      </div>
    </section>
  );
}
