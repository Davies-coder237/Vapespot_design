import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Info, Minus, Plus, Send, Trash2, X } from "lucide-react";
import { findProduct, formatPrice, onImageError, productCard } from "@/lib/data";
import { useMyList } from "@/lib/storage";
import type { Product } from "@/lib/types";
import { buildTelegramMessage, buildTelegramUrl, buildOrderLines } from "@/lib/telegram";

export function MyList() {
  const { items, setQuantity, remove } = useMyList();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(items.map((i) => findProduct(i.productId))).then((list) => {
      if (!cancelled) setProducts(list.filter((p): p is Product => p !== null));
    });
    return () => { cancelled = true; };
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="px-4 py-16 text-center space-y-4">
        <p className="text-[#6E6E73]">Your list is empty.</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center bg-black text-white rounded-none px-5 py-3 font-semibold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const lines = items
    .map((i) => ({ item: i, product: products.find((p) => p.id === i.productId) }))
    .filter((l) => l.product) as { item: { productId: string; quantity: number }; product: Product }[];

  const orderLines = buildOrderLines(items, products);
  const url = buildTelegramUrl(buildTelegramMessage(orderLines));

  return (
    <div className="space-y-4 px-4 pb-6">
      <ul className="space-y-4">
        {lines.map(({ item, product }) => {
          const specs = Object.entries(product.specs || {});
          const firstSpec = specs[0]?.[1];
          const nicEntry = specs.find(([k]) => /nicotine/i.test(k));
          const nicSpec = nicEntry?.[1];

          return (
            <li
              key={product.id}
              className="relative bg-white border border-[#E8E8E8] p-3 flex gap-3"
            >
              {/* X remove top-left */}
              <button
                type="button"
                onClick={() => remove(product.id)}
                aria-label="Remove"
                className="absolute top-2 left-2 text-[#9E9E9E] hover:text-black z-10"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Product image */}
              <div className="w-[110px] h-[130px] shrink-0 flex items-center justify-center pt-4">
                <img
                  src={productCard(product)}
                  alt={product.name}
                  onError={onImageError}
                  className="max-w-full max-h-full object-contain"
                />
              </div>

              {/* Right content */}
              <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                {/* Name + Quantity */}
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[15px] font-bold text-black leading-tight line-clamp-2 flex-1">
                    {product.name}
                  </p>
                  {/* Quantity selector */}
                  <div className="inline-flex items-center border border-[#E8E8E8] shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity(product.id, Math.max(1, item.quantity - 1))}
                      aria-label="Decrease"
                      className="w-8 h-8 flex items-center justify-center hover:bg-[#F5F5F7] text-lg font-light"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 h-8 flex items-center justify-center text-[14px] font-semibold border-x border-[#E8E8E8]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(product.id, item.quantity + 1)}
                      aria-label="Increase"
                      className="w-8 h-8 flex items-center justify-center hover:bg-[#F5F5F7]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Series */}
                {product.series && (
                  <p className="text-[12px] text-[#7C3AED] font-medium">{product.series}</p>
                )}

                {/* First spec */}
                {firstSpec && (
                  <p className="text-[12px] text-[#6E6E73]">{firstSpec}</p>
                )}

                {/* Nicotine badge */}
                {nicSpec && (
                  <span className="inline-block self-start text-[11px] bg-[#F0F0F5] px-2 py-0.5 text-[#6E6E73] font-medium">
                    {nicSpec}
                  </span>
                )}

                {/* Price + buttons */}
                <div className="flex items-center justify-between mt-auto pt-1 gap-2">
                  <span className="text-[18px] font-bold text-black">
                    {formatPrice(product.price_aud)}
                  </span>
                  <div className="flex gap-1.5">
                    <Link
                      to="/product/$id"
                      params={{ id: product.id }}
                      className="inline-flex items-center gap-1 border border-black text-black text-[12px] font-semibold rounded-none px-3 py-2 hover:bg-[#F5F5F7] transition-colors"
                    >
                      <Info className="h-3 w-3" />
                      More Info
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(product.id)}
                      className="inline-flex items-center gap-1 bg-black text-white text-[12px] font-semibold rounded-none px-3 py-2 hover:opacity-90 transition-opacity"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Telegram CTA */}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-flex items-center justify-center gap-2 bg-black text-white rounded-none py-5 text-[16px] font-bold hover:opacity-90 transition-opacity"
      >
        <Send className="h-4 w-4" strokeWidth={2} />
        Contact on Telegram
      </a>
      <p className="text-center text-xs text-[#9E9E9E]">
        Send your list to us on Telegram to place your order.
      </p>
    </div>
  );
}
