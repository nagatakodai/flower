import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { listProducts } from "@/lib/products";
import { MEDUSA_PUBLISHABLE_KEY } from "@/lib/medusa";

export const metadata: Metadata = {
  title: "商品一覧",
  description: "ストアで取り扱っているすべての商品を閲覧できます。",
};

// カタログを定期的に再検証する (ISR)。商品が分単位で変わることはまれなため。
export const revalidate = 60;

export default async function ProductsPage() {
  const products = await listProducts({ limit: 24 });

  if (products.length === 0) {
    return (
      <section className="py-12">
        <h1 className="mb-8 text-2xl font-bold tracking-tight sm:text-3xl">
          商品一覧
        </h1>
        <EmptyState configured={Boolean(MEDUSA_PUBLISHABLE_KEY)} />
      </section>
    );
  }

  return (
    <section className="py-4">
      <h1 className="mb-8 text-2xl font-bold tracking-tight sm:text-3xl">
        Products
      </h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

function EmptyState({ configured }: { configured: boolean }) {
  return (
    <div className="rounded-lg border border-dashed border-black/15 p-10 text-center dark:border-white/20">
      <p className="text-lg font-medium">表示できる商品がまだありません</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-black/60 dark:text-white/60">
        {configured
          ? "バックエンドから商品を読み込めませんでした。Medusa サーバーが起動していること、設定したセールスチャネルに公開済みの商品があることを確認してください。"
          : "フロントエンドはまだバックエンドに接続されていません。環境変数に NEXT_PUBLIC_MEDUSA_BACKEND_URL と NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY を設定してから、再読み込みしてください。"}
      </p>
    </div>
  );
}
