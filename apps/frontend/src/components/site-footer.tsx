import { useTranslations } from "next-intl";

/**
 * グローバルフッター。監修クレジットと著作権表記を表示する。
 */
export function SiteFooter() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="mx-auto mt-16 w-full max-w-6xl px-4 py-8 text-base text-black/60 dark:text-white/50">
      <p className="font-medium text-black/80 dark:text-white/70">
        {t("supervisedBy")}
      </p>
      <p className="mt-1">{t("rights", { year })}</p>
    </footer>
  );
}

export default SiteFooter;
