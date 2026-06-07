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
  return `A$${p.toFixed(2)}`;
}

export function buildTelegramMessage(lines: OrderLine[]): string {
  if (lines.length === 0) {
    return "Hello! I'd like to place an order on Vape Spot.";
  }

  const date = new Date().toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const divider = "─────────────────────────";

  const header = [
    "🛒  NEW ORDER — VAPE SPOT",
    `📅  ${date}`,
  ].join("\n");

  const productLines = lines.map((l, i) => {
    const series = l.product.series ? ` — ${l.product.series}` : "";
    const brand = l.product.brand ? `${l.product.brand} · ` : "";
    const specEntries = Object.entries(l.product.specs || {}).slice(0, 2);
    const specs = specEntries.length
      ? `     📌 ${specEntries.map(([, v]) => v).join(" / ")}`
      : "";
    const total =
      l.product.price_aud == null
        ? "Price on request"
        : `${fmt(l.product.price_aud)} × ${l.quantity} = ${fmt(lineTotal(l))}`;

    return [
      `${i + 1}. ${brand}${l.product.name}${series}`,
      specs,
      `     💰 ${total}`,
    ]
      .filter(Boolean)
      .join("\n");
  });

  const totalLine = `ESTIMATED TOTAL:  ${fmt(ordersTotal(lines))} AUD`;

  const payment = [
    "💳  PAYMENT",
    "    PayID or Bank Transfer accepted.",
    "    ⚠️  Payment is required before delivery.",
  ].join("\n");

  const footer = "Reply to this message to confirm your order. Thank you! 🙏";

  return [
    header,
    divider,
    "📦  PRODUCTS\n",
    productLines.join("\n\n"),
    divider,
    totalLine,
    divider,
    payment,
    divider,
    footer,
  ].join("\n");
}

export function buildTelegramUrl(message: string, handle = TELEGRAM_HANDLE): string {
  return `https://t.me/${handle}?text=${encodeURIComponent(message)}`;
}
