import { Link } from "@tanstack/react-router";
import type { Product } from "@/lib/types";
import { formatPrice, onImageError, productCard } from "@/lib/data";
import { useMyList } from "@/lib/storage";
import { toast } from "sonner";

export function ProductCard({
  product,
  onClick,
}: {
  product: Product;
  onClick?: () => void;
}) {
  const { add } = useMyList();
  const specs = Object.entries(product.specs).slice(0, 2);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    add(product.id, 1);
    toast.success(`${product.name} ajouté à votre liste`);
  };

  return (
    <div className="w-full flex items-stretch bg-[#F5F5F5] rounded-2xl overflow-hidden min-h-[200px]">
      {/* Image — LEFT */}
      <Link
        to="/product/$id"
        params={{ id: product.id }}
        onClick={onClick}
        className="shrink-0 w-[140px] flex items-center justify-center p-4"
      >
        <img
          src={productCard(product)}
          alt={product.name}
          loading="lazy"
          onError={onImageError}
          className="w-full h-full object-contain max-h-[160px]"
        />
      </Link>

      {/* Text + button — RIGHT */}
      <div className="flex-1 min-w-0 flex flex-col justify-between p-4 pl-2">
        <Link
          to="/product/$id"
          params={{ id: product.id }}
          onClick={onClick}
          className="flex flex-col gap-1"
        >
          <span className="text-[17px] font-bold leading-snug text-black line-clamp-3">
            {product.name}
          </span>

          {specs.length > 0 && (
            <span className="text-[13px] text-[#9E9E9E]">
              {specs.map(([, v]) => v).join(", ")}
            </span>
          )}

          <span className="mt-2 text-[20px] font-bold text-black">
            {formatPrice(product.price_aud)}&nbsp;$
          </span>
        </Link>

        <button
          type="button"
          onClick={handleAdd}
          className="mt-3 w-full bg-black text-white text-[14px] font-semibold rounded-xl py-3 px-4 hover:opacity-90 transition-opacity text-center"
        >
          Choisissez les options
        </button>
      </div>
    </div>
  );
}
