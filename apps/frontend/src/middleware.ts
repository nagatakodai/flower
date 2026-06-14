import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * ロケールのネゴシエーションとルーティングを行うミドルウェア。
 * localeDetection はデフォルトで有効なので、プレフィックスなしでアクセスした
 * 場合はブラウザの Accept-Language から ja / en / zh を判定して該当ロケールへ
 * リダイレクトする（対応外の言語のときは defaultLocale にフォールバック）。
 */
export default createMiddleware(routing);

export const config = {
  // API ルート・Next 内部・静的アセット（拡張子付き）を除くすべてに適用。
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
