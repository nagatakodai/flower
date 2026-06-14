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
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:py-4">
        <Link href="/" className="flex min-w-0 items-baseline gap-1.5 sm:gap-2">
          <span aria-hidden="true" className="text-lg sm:text-xl">
            🌸
          </span>
          <span className="truncate text-lg font-bold tracking-tight sm:text-2xl">
            {t("common.siteName")}
          </span>
          <span className="hidden text-sm text-black/60 lg:inline dark:text-white/60">
            {t("common.tagline")}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <ul className="hidden items-center gap-4 text-base font-medium sm:flex sm:gap-5">
            <li className="hidden sm:block">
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
            <li className="hidden lg:block">
              <Link
                href="/column"
                className="transition-opacity hover:opacity-70"
              >
                {t("nav.column")}
              </Link>
            </li>
            <li className="hidden lg:block">
              <Link
                href="/about"
                className="transition-opacity hover:opacity-70"
              >
                {t("nav.about")}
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
