import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/**
 * ロケール配下の 404。商品詳細などで notFound() が呼ばれた際に表示される。
 * locale レイアウト内で描画されるため、ヘッダー・フッター・翻訳が利用できる。
 */
export default function LocaleNotFound() {
  const t = useTranslations("notFound");

  return (
    <section className="flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-5xl font-bold tracking-tight">404</p>
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <p className="max-w-md text-sm text-black/60 dark:text-white/60">
        {t("description")}
      </p>
      <Link
        href="/"
        className="mt-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        {t("backHome")}
      </Link>
    </section>
  );
}
