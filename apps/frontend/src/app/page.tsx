import Link from "next/link";

export default function HomePage() {
  return (
    <section className="flex flex-col items-center justify-center gap-6 py-20 text-center sm:py-28">
      <span className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-black/60 dark:border-white/20 dark:text-white/60">
        Next.js + Medusa
      </span>
      <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
        ヘッドレスコマースのバックエンド向けの、高速でモダンなフロントエンド。
      </h1>
      <p className="max-w-xl text-base text-black/60 dark:text-white/60">
        Medusa v2 バックエンドが提供するカタログを閲覧できます。このテンプレートは、
        本格的なショッピング体験へと拡張できる、本番運用に耐える出発点です。
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/products"
          className="rounded-full bg-[rgb(var(--foreground))] px-6 py-3 text-sm font-semibold text-[rgb(var(--background))] transition-opacity hover:opacity-90"
        >
          商品を見る
        </Link>
        <a
          href="https://docs.medusajs.com"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-black/15 px-6 py-3 text-sm font-semibold transition-colors hover:bg-black/[0.04] dark:border-white/20 dark:hover:bg-white/[0.06]"
        >
          Medusa ドキュメント
        </a>
      </div>
    </section>
  );
}
