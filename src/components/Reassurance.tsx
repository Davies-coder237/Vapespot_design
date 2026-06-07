import { Truck, ShieldCheck, BadgeCheck, Send } from "lucide-react";

const BLOCKS = [
  {
    icon: Truck,
    title: "Fast Australia-wide Delivery",
    subtitle: "1-3 business days delivery to all states.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    subtitle: "PayID & Bank Transfer accepted.",
  },
  {
    icon: BadgeCheck,
    title: "100% Authentic Products",
    subtitle: "Genuine & trusted products from top brands.",
  },
  {
    icon: Send,
    title: "Telegram Support",
    subtitle: "Chat with us on Telegram 24/7 support.",
  },
];

export function Reassurance() {
  return (
    <section className="px-4 md:px-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
        {BLOCKS.map((b) => {
          const Icon = b.icon;
          return (
            <div key={b.title} className="flex items-center gap-5">
              <div className="h-14 w-14 md:h-16 md:w-16 shrink-0 rounded-full bg-[#EEEAFB] flex items-center justify-center">
                <Icon className="h-6 w-6 md:h-7 md:w-7 text-[#5B3DF5]" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="text-[17px] md:text-lg font-bold text-black leading-tight">
                  {b.title}
                </p>
                <p className="text-[15px] text-[#6E6E73] mt-1.5">{b.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
