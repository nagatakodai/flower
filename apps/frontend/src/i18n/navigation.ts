import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * ロケールを自動で前置する Link / ナビゲーション API。
 * `next/link` や `next/navigation` の代わりにこれらを使うことで、
 * すべての内部リンクが現在のロケール（/ja, /en, /zh）を保持する。
 */
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
