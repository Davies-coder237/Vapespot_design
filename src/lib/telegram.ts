import type { ListItem, Product } from "./types";

export const TELEGRAM_HANDLE = "vapespot_store";

export interface OrderLine {
  product: Product;
  quantity: number;
}

export function buildOrderLines(items: ListItem[], products: Product[]): OrderLine[] {
  return items
    .map((i) => {
      const product = products.find((p) => p.id === i.productId);
      return product ? { product, quantity: i.quantity } : null;
    })
    .filter((x): x is OrderLine => x !== null);
}

export function lineTotal(line: OrderLine): number {
  return (line.product.price_aud ?? 0) * line.quantity;
}

export function ordersTotal(lines: OrderLine[]): number {
  return lines.reduce((s, l) => s + lineTotal(l), 0);
}

function fmt(p: number | null | undefined): string {
  if (p == null) return "Price on request";
  return `A$ ${p.toFixed(2)}`;
}

export function buildTelegramMessage(lines: OrderLine[]): string {
  if (lines.length === 0) {
    return "🛒 NOUVELLE COMMANDE — VAPE SPOT\n\nHi! I'd like to place an order.";
  }
  const header = "🛒 NOUVELLE COMMANDE — VAPE SPOT";
  const productsHeader = "📦 Produits :";
  const body = lines
    .map((l) => {
      const flavour = l.product.series ? ` (${l.product.series})` : "";
      const total = l.product.price_aud == null ? "Price on request" : fmt(lineTotal(l));
      return `- ${l.product.name}${flavour} × ${l.quantity} — ${total}`;
    })
    .join("\n\n");
  const total = `💰 Total estimé : ${fmt(ordersTotal(lines))} AUD`;
  const payment = "💳 Paiement : PayID ou Bank Transfer\n⚠️ Paiement requis avant livraison";
  return `${header}\n\n${productsHeader}\n\n${body}\n\n${total}\n\n${payment}`;
}

export function buildTelegramUrl(message: string, handle = TELEGRAM_HANDLE): string {
  return `https://t.me/${handle}?text=${encodeURIComponent(message)}`;
}
