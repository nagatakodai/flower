"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, localeLabels, type Locale } from "@/i18n/routing";

/**
 * 言語切替（ja / en / zh）。現在のパスを保持したままロケールだけを差し替える。
 * next-intl のナビゲーション API を使うため、商品詳細など動的ルートでも
 * 同じページのまま言語が切り替わる。
 */
export function LanguageSwitcher() {
  const t = useTranslations("language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function onSelect(event: React.ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as Locale;
    startTransition(() => {
      router.replace(pathname, { locale: next });
    });
  }

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{t("label")}</span>
      <select
        value={locale}
        onChange={onSelect}
        disabled={isPending}
        aria-label={t("label")}
        className="cursor-pointer appearance-none rounded-full border border-black/15 bg-transparent py-1.5 pl-3 pr-8 text-sm font-medium transition-colors hover:bg-black/[0.04] focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60 sm:py-2 sm:pl-4 sm:pr-9 sm:text-base dark:border-white/20 dark:hover:bg-white/[0.06]"
      >
        {locales.map((code) => (
          <option key={code} value={code}>
            {localeLabels[code]}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute right-2.5 h-4 w-4 text-black/50 dark:text-white/50"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="m6 8 4 4 4-4" />
      </svg>
    </label>
  );
}

export default LanguageSwitcher;
