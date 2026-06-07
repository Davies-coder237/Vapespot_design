import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function ProductGrid({
  products,
  onProductClick,
}: {
  products: Product[];
  onProductClick?: (id: string) => void;
}) {
  if (products.length === 0) {
    return <p className="text-[#6E6E73] px-4">Aucun produit trouvé.</p>;
  }
  return (
    <div className="px-4 flex flex-col gap-4">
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
