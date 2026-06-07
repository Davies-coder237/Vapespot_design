import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Info, Send, Trash2, X } from "lucide-react";
import { findProduct, formatPrice, onImageError, productCard } from "@/lib/data";
import { useMyList } from "@/lib/storage";
import type { Product } from "@/lib/types";
import { QuantitySelector } from "./QuantitySelector";
import { buildTelegramMessage, buildTelegramUrl, buildOrderLines } from "@/lib/telegram";

export function MyList() {
  const { items, setQuantity, remove } = useMyList();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(items.map((i) => findProduct(i.productId))).then((list) => {
      if (!cancelled) setProducts(list.filter((p): p is Product => p !== null));
    });
    return () => {
      cancelled = true;
    };
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="px-4 py-16 text-center space-y-4">
        <p className="text-[#6E6E73]">Your list is empty.</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center bg-black text-white rounded-[10px] px-5 py-3 font-semibold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const lines = items
    .map((i) => ({ item: i, product: products.find((p) => p.id === i.productId) }))
    .filter((l) => l.product) as {
    item: { productId: string; quantity: number };
    product: Product;
  }[];

  const orderLines = buildOrderLines(items, products);
  const url = buildTelegramUrl(buildTelegramMessage(orderLines));

  return (
    <div className="space-y-4 px-4 pb-6">
      <ul className="space-y-4">
        {lines.map(({ item, product }) => {
          const firstSpec = Object.values(product.specs || {})[0];
          const nicSpec = Object.entries(product.specs || {}).find(([k]) =>
            /nicotine/i.test(k),
          )?.[1];
          return (
            <li
              key={product.id}
              className="relative bg-white border border-[#E8E8E8] rounded-2xl p-3 flex gap-3"
            >
              <button
                type="button"
                onClick={() => remove(product.id)}
                aria-label="Remove"
                className="absolute top-2 left-2 text-[#9E9E9E] hover:text-black z-10"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="w-[110px] h-[110px] shrink-0 bg-white flex items-center justify-center">
                <img
                  src={productCard(product)}
                  alt={product.name}
                  onError={onImageError}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[16px] font-bold text-black leading-tight line-clamp-2">
                    {product.name}
                  </p>
                  <QuantitySelector
                    value={item.quantity}
                    onChange={(v) => setQuantity(product.id, v)}
                  />
                </div>
                {product.series && (
                  <p className="text-[13px] text-[#7C3AED] font-medium">{product.series}</p>
                )}
                {firstSpec && (
                  <p className="text-[13px] text-[#6E6E73]">{firstSpec}</p>
                )}
                {nicSpec && (
                  <span className="inline-block self-start text-[11px] bg-[#F5F5F7] rounded-md px-2 py-0.5 text-[#6E6E73]">
                    {nicSpec}
                  </span>
                )}
                <div className="flex items-center justify-between mt-1 gap-2">
                  <span className="text-[18px] font-bold text-black">
                    {formatPrice(product.price_aud)}
                  </span>
                  <div className="flex gap-2">
                    <Link
                      to="/product/$id"
                      params={{ id: product.id }}
                      className="inline-flex items-center gap-1 bg-white border-[1.5px] border-black text-black text-[13px] font-semibold rounded-[10px] px-3 py-2"
                    >
                      <Info className="h-3.5 w-3.5" /> More Info
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(product.id)}
                      className="inline-flex items-center gap-1 bg-black text-white text-[13px] font-semibold rounded-[10px] px-3 py-2"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <Link
        to="/order-summary"
        className="w-full inline-flex items-center justify-center gap-2 bg-black text-white rounded-[14px] py-[18px] text-[16px] font-bold hover:opacity-90"
      >
        <Send className="h-4 w-4" strokeWidth={2} />
        Contact on Telegram
      </Link>
      <p className="text-center text-xs text-[#9E9E9E]">
        Send your list to us on Telegram to place your order.
      </p>
      {/* hidden direct telegram link for users who want to skip preview */}
      <a href={url} target="_blank" rel="noopener noreferrer" className="sr-only">
        Telegram
      </a>
    </div>
  );
}
