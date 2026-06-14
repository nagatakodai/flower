import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/** 監修・運営の外部リンク。 */
const TOYOAKE_KAKI_URL = "https://www.toyoake.or.jp/";
const AICHI_TOYOAKE_MARKET_URL = "https://fengming.jp/";

/**
 * グローバルフッター。ヘッダーと同程度のコンパクトな高さで、主要ナビ・
 * 監修クレジット（外部リンク付き）・著作権表記を表示する。
 */
export function SiteFooter() {
  const t = useTranslations();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-black/10 dark:border-white/15">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium">
          <li>
            <Link href="/" className="transition-opacity hover:opacity-70">
              {t("nav.home")}
            </Link>
          </li>
          <li>
            <Link
              href="/products"
              className="transition-opacity hover:opacity-70"
            >
              {t("nav.products")}
            </Link>
          </li>
          <li>
            <Link href="/column" className="transition-opacity hover:opacity-70">
              {t("nav.column")}
            </Link>
          </li>
          <li>
            <Link href="/about" className="transition-opacity hover:opacity-70">
              {t("nav.about")}
            </Link>
          </li>
        </ul>

        <div className="text-xs text-black/55 dark:text-white/50">
          <p>
            {t("footer.supervisedByLabel")}
            <a
              href={TOYOAKE_KAKI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 transition-opacity hover:opacity-70"
            >
              {t("footer.company")}
            </a>
            <span aria-hidden="true"> ／ </span>
            <a
              href={AICHI_TOYOAKE_MARKET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 transition-opacity hover:opacity-70"
            >
              {t("footer.market")}
            </a>
          </p>
          <p className="mt-0.5">{t("footer.rights", { year })}</p>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
