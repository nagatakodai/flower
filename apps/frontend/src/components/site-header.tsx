import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";

/**
 * グローバルヘッダー。ブランド名・主要ナビ・言語切替を表示する。
 * Server Component として描画し、翻訳は同期 API（useTranslations）で解決する。
 */
export function SiteHeader() {
  const t = useTranslations();

  return (
    <header className="sticky top-0 z-10 border-b border-black/10 bg-[rgb(var(--background))]/80 backdrop-blur dark:border-white/15">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span aria-hidden="true" className="text-lg">
            🌸
          </span>
          <span className="text-lg font-bold tracking-tight">
            {t("common.siteName")}
          </span>
          <span className="hidden text-xs text-black/50 sm:inline dark:text-white/50">
            {t("common.tagline")}
          </span>
        </Link>

        <div className="flex items-center gap-5">
          <ul className="flex items-center gap-5 text-sm font-medium">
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
          </ul>
          <LanguageSwitcher />
        </div>
      </nav>
    </header>
  );
}

export default SiteHeader;
