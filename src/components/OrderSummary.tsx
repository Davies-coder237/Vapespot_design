import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Send, ShieldAlert, Wallet, Landmark, Lock } from "lucide-react";
import { findProduct, formatPrice, onImageError, productCard } from "@/lib/data";
import { useMyList } from "@/lib/storage";
import type { Product } from "@/lib/types";
import {
  buildOrderLines,
  buildTelegramMessage,
  buildTelegramUrl,
  lineTotal,
  ordersTotal,
} from "@/lib/telegram";

export function OrderSummary() {
  const { items } = useMyList();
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

  const lines = buildOrderLines(items, products);
  const url = buildTelegramUrl(buildTelegramMessage(lines));

  if (lines.length === 0) {
    return (
      <div className="px-4 py-16 text-center space-y-4">
        <p className="text-[#6E6E73]">Nothing to order yet.</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center bg-black text-white rounded-[10px] px-5 py-3 font-semibold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-4 pb-6">
      {/* Your Products */}
      <div className="bg-white border border-[#E8E8E8] rounded-2xl p-4">
        <div className="flex items-baseline gap-2 mb-3">
          <h2 className="font-bold text-black">Your Products</h2>
          <span className="text-xs text-[#9E9E9E]">({lines.length} items)</span>
        </div>
        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-3 text-[12px] text-[#9E9E9E] uppercase pb-2 border-b border-[#F0F0F0]">
          <span>Product</span>
          <span className="text-right">Price</span>
          <span className="text-center">Qty</span>
          <span className="text-right">Total</span>
        </div>
        <ul>
          {lines.map((l, i) => {
            const firstSpec = Object.values(l.product.specs || {})[0];
            return (
              <li
                key={l.product.id}
                className={`grid grid-cols-[1fr_auto_auto_auto] gap-x-3 items-center py-3 ${
                  i < lines.length - 1 ? "border-b border-[#F0F0F0]" : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-[60px] h-[60px] shrink-0">
                    <img
                      src={productCard(l.product)}
                      alt={l.product.name}
                      onError={onImageError}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-black leading-tight line-clamp-2">
                      {l.product.name}
                    </p>
                    {l.product.series && (
                      <p className="text-[13px] text-[#7C3AED]">{l.product.series}</p>
                    )}
                    {firstSpec && (
                      <span className="inline-block mt-1 text-[11px] bg-[#F5F5F7] rounded-md px-2 py-0.5 text-[#6E6E73]">
                        {firstSpec}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-right text-[14px] text-[#6E6E73]">
                  {formatPrice(l.product.price_aud)}
                </span>
                <span className="text-center text-[14px] text-[#6E6E73]">
                  × {l.quantity}
                </span>
                <span className="text-right text-[14px] font-bold text-black">
                  {formatPrice(lineTotal(l))}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Estimated Total */}
      <div className="bg-white border border-[#E8E8E8] rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="font-bold text-black">Estimated Total</p>
          <p className="text-xs text-[#6E6E73]">Including products only</p>
        </div>
        <p className="text-[24px] font-extrabold text-black">
          {formatPrice(ordersTotal(lines))} <span className="text-base font-bold">AUD</span>
        </p>
      </div>

      {/* Payment */}
      <div className="bg-[#F3F0FF] rounded-2xl p-4 space-y-3">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-[#7C3AED] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-[#7C3AED]">Payment is required before delivery.</p>
            <p className="text-[13px] text-[#6E6E73] mt-1">
              Your order will be processed after payment confirmation.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#EAE3FF] flex items-center justify-center text-[#7C3AED]">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-black">PayID</p>
              <p className="text-xs text-[#6E6E73]">Accepted</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#EAE3FF] flex items-center justify-center text-[#7C3AED]">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-black">Bank Transfer</p>
              <p className="text-xs text-[#6E6E73]">Accepted</p>
            </div>
          </div>
        </div>
      </div>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-flex items-center justify-center gap-2 bg-black text-white rounded-[14px] py-[18px] text-[16px] font-bold hover:opacity-90"
      >
        <Send className="h-4 w-4" strokeWidth={2} />
        Contact on Telegram
      </a>
      <div className="flex items-center justify-center gap-1.5 text-xs text-[#9E9E9E]">
        <Lock className="h-3 w-3" />
        We'll receive your list on Telegram and confirm your order.
      </div>
    </div>
  );
}
