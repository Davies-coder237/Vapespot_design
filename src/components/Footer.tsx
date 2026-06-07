import { Link } from "@tanstack/react-router";
import { Send, Mail, MapPin } from "lucide-react";
import { TELEGRAM_HANDLE } from "@/lib/telegram";

export function Footer() {
  return (
    <footer className="mt-4 bg-white">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 items-center">
          <Link to="/" className="flex items-center" aria-label="Vape Spot">
            <img
              src="/images/logo-vapespot.webp"
              alt="Vape Spot"
              className="h-8 w-auto"
            />
          </Link>

          <a
            href={`https://t.me/${TELEGRAM_HANDLE}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 hover:opacity-70"
          >
            <Send className="h-[18px] w-[18px] text-black shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-black leading-tight">Telegram</p>
              <p className="text-xs text-[#6E6E73] truncate">@{TELEGRAM_HANDLE}</p>
            </div>
          </a>

          <a
            href="mailto:support@vapespot.store"
            className="flex items-center gap-3 hover:opacity-70"
          >
            <Mail className="h-[18px] w-[18px] text-black shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-black leading-tight">Email</p>
              <p className="text-xs text-[#6E6E73] truncate">support@vapespot.store</p>
            </div>
          </a>

          <div className="flex items-center gap-3">
            <MapPin className="h-[18px] w-[18px] text-black shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-black leading-tight">Australia</p>
              <p className="text-xs text-[#6E6E73]">Australia Only</p>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-[#F0F0F0]">
        <p className="text-center text-[11px] text-[#9E9E9E] py-3">
          © 2026 Vape Spot. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
