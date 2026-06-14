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
    // 左右いっぱい（全幅）のファーストビュー。最大幅コンテナの外へはみ出させる。
    <section className="relative left-1/2 -mt-8 w-screen -translate-x-1/2 overflow-hidden">
      {/* 背景動画：軽量ループ。音声なし・自動再生・スマホ対応。 */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/hero-poster.jpg"
        aria-hidden="true"
      >
        <source src="/hero.mp4" type="video/mp4" />
      </video>

      {/* 明るい映像の上で文字を読みやすくする、左を濃くした白系オーバーレイ。 */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/65 to-white/25" />

      {/* テキスト：濃色で高コントラスト（高齢のお客様にも読みやすく）。 */}
      <div className="relative mx-auto flex min-h-[60vh] max-w-6xl flex-col items-start justify-center gap-6 px-4 py-16 text-left sm:min-h-[72vh] sm:py-24">
        <span className="rounded-full border border-primary/40 bg-white/80 px-4 py-1.5 text-sm font-semibold uppercase tracking-wide text-primary shadow-sm">
          {t("badge")}
        </span>

        <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-neutral-900 sm:text-6xl">
          {t("title")}
        </h1>

        <p className="max-w-xl text-lg font-medium leading-relaxed text-neutral-800 sm:text-xl">
          {t("subtitle")}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/products"
            className="rounded-full bg-primary px-8 py-4 text-base font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            {t("ctaProducts")}
          </Link>
          <Link
            href="/products"
            className="rounded-full border border-neutral-400 bg-white/80 px-8 py-4 text-base font-semibold text-neutral-900 shadow-sm transition-colors hover:bg-white"
          >
            {t("ctaSecondary")}
          </Link>
        </div>
      </div>
    </section>
  );
}
