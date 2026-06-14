import { defineRouting } from "next-intl/routing";

/** 対応ロケール。日本語・英語・中国語（簡体字）。 */
export const locales = ["ja", "en", "zh"] as const;
export type Locale = (typeof locales)[number];

/** 人間向けの表示ラベル（言語切替UIで使用）。 */
export const localeLabels: Record<Locale, string> = {
  ja: "日本語",
  en: "English",
  zh: "中文",
};

export const routing = defineRouting({
  locales,
  // 対応言語が判定できなかった場合のフォールバック。
  // 実際の表示言語はブラウザの Accept-Language から自動判定する
  // （localeDetection はデフォルトで有効）。
  defaultLocale: "en",
  // すべてのロケールを URL に前置する（例: /ja/products, /en/products）。
  localePrefix: "always",
});
