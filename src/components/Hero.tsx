import { TELEGRAM_HANDLE, buildTelegramUrl, buildTelegramMessage } from "@/lib/telegram";
import { Send } from "lucide-react";

export function Hero() {
  const telegramUrl = buildTelegramUrl(buildTelegramMessage([]), TELEGRAM_HANDLE);

  return (
    <section className="relative w-full">
      <picture>
        <source media="(min-width: 768px)" srcSet="/images/cat/Hero-desktop.webp" />
        <img
          src="/images/cat/Hero-mobile.webp"
          alt="Vape Spot catalogue"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="w-full h-auto block"
        />
      </picture>

      {/* Only the Contact us button, anchored to the bottom of the image */}
      <div className="absolute inset-x-0 bottom-0 flex justify-center px-6 pb-6 md:pb-10">
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-black text-white font-semibold rounded-[10px] px-7 py-3.5 hover:opacity-90 transition-opacity text-sm md:text-base"
        >
          <Send className="h-4 w-4" strokeWidth={2} />
          Contact us
        </a>
      </div>
    </section>
  );
}
