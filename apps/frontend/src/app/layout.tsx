import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const SITE_NAME = "EC Store";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: "Next.js と Medusa で構築したモダンなフロントエンド。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <header className="sticky top-0 z-10 border-b border-black/10 bg-[rgb(var(--background))]/80 backdrop-blur dark:border-white/15">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-bold tracking-tight">
              {SITE_NAME}
            </Link>
            <ul className="flex items-center gap-6 text-sm font-medium">
              <li>
                <Link
                  href="/products"
                  className="transition-opacity hover:opacity-70"
                >
                  商品一覧
                </Link>
              </li>
            </ul>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>

        <footer className="mx-auto mt-16 w-full max-w-6xl px-4 py-8 text-sm text-black/50 dark:text-white/40">
          <p>
            &copy; {new Date().getFullYear()} {SITE_NAME}. Next.js &amp; Medusa
            で構築。
          </p>
        </footer>
      </body>
    </html>
  );
}
