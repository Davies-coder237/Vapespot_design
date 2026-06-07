import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

/**
 * Product list — 1 column on mobile, 2 on desktop.
 * Cards are full-width horizontal (image left, text right) and float freely.
 */
export function ProductGrid({
  products,
  onProductClick,
}: {
  products: Product[];
  onProductClick?: (id: string) => void;
}) {
  if (products.length === 0) {
    return <p className="text-[#6E6E73] px-4">No products yet.</p>;
  }
  return (
    <div className="px-4 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
      {products.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          onClick={onProductClick ? () => onProductClick(p.id) : undefined}
        />
      ))}
    </div>
  );
}
