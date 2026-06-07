import { Link } from "@tanstack/react-router";
import type { Product } from "@/lib/types";
import { formatPrice, onImageError, productCard } from "@/lib/data";
import { useMyList } from "@/lib/storage";
import { toast } from "sonner";

/**
 * The ONE and only product card used everywhere on the site.
 * Borderless, shadowless, frameless — image on the LEFT, all the text and the
 * button on the RIGHT, exactly like the reference. Everything floats on clean
 * white: no card outline, no background, no divider boxes.
 */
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
    toast.success(`Added ${product.name} to your list`);
  };

  return (
    <div className="w-full flex items-stretch gap-4 md:gap-6 bg-transparent">
      {/* Floating product image — LEFT */}
      <Link
        to="/product/$id"
        params={{ id: product.id }}
        onClick={onClick}
        className="shrink-0 w-[40%] max-w-[200px] flex items-center justify-center"
      >
        <div className="w-full aspect-square flex items-center justify-center">
          <img
            src={productCard(product)}
            alt={product.name}
            loading="lazy"
            onError={onImageError}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      </Link>

      {/* Text + button — RIGHT */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Link
          to="/product/$id"
          params={{ id: product.id }}
          onClick={onClick}
          className="flex flex-col gap-2"
        >
          {product.brand && (
            <span className="text-[11px] md:text-[12px] font-bold uppercase tracking-[0.18em] text-[#7C3AED]">
              {product.brand}
            </span>
          )}

          {product.series && (
            <>
              <span className="h-px w-8 bg-[#E6E0FA]" />
              <span className="text-[12px] md:text-[13px] font-bold uppercase tracking-[0.14em] text-[#7C3AED]">
                {product.series}
              </span>
            </>
          )}

          <span className="text-[17px] md:text-[22px] font-bold leading-tight line-clamp-2 text-black">
            {product.name}
          </span>

          {specs.length > 0 && (
            <div className="flex items-center gap-3 text-[11px] md:text-[13px] font-semibold uppercase tracking-wide text-[#6E6E73]">
              {specs.map(([k, v], i) => (
                <span key={k} className="flex items-center gap-3">
                  {i > 0 && <span className="h-3 w-px bg-[#E0E0E0]" />}
                  <span>{v}</span>
                </span>
              ))}
            </div>
          )}

          <span className="pt-1 text-[20px] md:text-[26px] font-bold text-black">
            {formatPrice(product.price_aud)}
            <span className="ml-1 text-[12px] md:text-[14px] font-semibold text-[#9E9E9E] align-top">
              AUD
            </span>
          </span>
        </Link>

        <button
          type="button"
          onClick={handleAdd}
          className="mt-3 w-full bg-black text-white text-[14px] md:text-[15px] font-semibold rounded-xl py-3 hover:opacity-90 transition-opacity"
        >
          Add to My List
        </button>
      </div>
    </div>
  );
}
