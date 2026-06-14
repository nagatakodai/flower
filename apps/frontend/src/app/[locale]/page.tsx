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

const TEXT_SHADOW = { textShadow: "0 2px 16px rgba(0,0,0,0.75)" } as const;

function HomeContent() {
  const t = useTranslations("home");

  return (
    // 左右いっぱい（全幅 / w-screen）のファーストビュー。
    <section className="relative left-1/2 -mt-8 w-screen -translate-x-1/2 overflow-hidden">
      {/* 背景動画：色鮮やかな花のループ（音声なし・自動再生・スマホ対応）。 */}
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

      {/* 鮮やかさを活かしつつ、文字を読みやすくする控えめな暗オーバーレイ。 */}
      <div className="absolute inset-0 bg-black/40" />

      {/* テキスト：中央ぞろえ・白文字＋影で高コントラスト（高齢の方にも読みやすく）。
          スマホでは高さ・余白・文字を控えめにして縦長になりすぎないようにする。 */}
      <div className="relative mx-auto flex min-h-[58svh] max-w-4xl flex-col items-center justify-center gap-4 px-4 py-12 text-center sm:min-h-[72vh] sm:gap-6 sm:py-24">
        <span
          className="rounded-full border border-white/50 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur sm:px-4 sm:py-1.5 sm:text-sm"
          style={TEXT_SHADOW}
        >
          {t("badge")}
        </span>

        <h1
          className="text-3xl font-bold leading-snug tracking-tight text-white sm:text-5xl lg:text-6xl"
          style={TEXT_SHADOW}
        >
          {t("title")}
        </h1>

        <p
          className="max-w-2xl text-base font-medium leading-relaxed text-white/95 sm:text-xl"
          style={TEXT_SHADOW}
        >
          {t("subtitle")}
        </p>

        <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Link
            href="/products"
            className="rounded-full bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground shadow-lg transition-opacity hover:opacity-90 sm:py-4"
          >
            {t("ctaProducts")}
          </Link>
          <Link
            href="/products"
            className="hidden rounded-full border border-white/70 bg-white/15 px-8 py-3.5 text-base font-semibold text-white shadow-lg backdrop-blur transition-colors hover:bg-white/25 sm:block sm:py-4"
          >
            {t("ctaSecondary")}
          </Link>
        </div>
      </div>
    </section>
  );
}
