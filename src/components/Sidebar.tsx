import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Send, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  buildNavTree,
  categoryImage,
  loadMeta,
  onImageError,
  subcategoryImage,
} from "@/lib/data";
import type { NavNode } from "@/lib/data";
import { useMyList } from "@/lib/storage";
import { TELEGRAM_HANDLE } from "@/lib/telegram";

function initials(label: string) {
  return label
    .split(/[\s-]+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Placeholder({ label, size = 28 }: { label: string; size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-lg bg-gradient-to-br from-[#C9A84C] to-[#E8C97A] text-white font-semibold flex items-center justify-center text-[10px] shrink-0"
    >
      {initials(label)}
    </div>
  );
}

export function Sidebar({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [tree, setTree] = useState<NavNode[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const { items } = useMyList();
  const listCount = items.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    loadMeta().then((m) => setTree(buildNavTree(m))).catch(() => setTree([]));
  }, []);

  const close = () => onOpenChange(false);
  const toggle = (key: string) =>
    setExpanded((s) => ({ ...s, [key]: !s[key] }));

  const leafLink = (node: NavNode, parent?: NavNode, grand?: NavNode) => {
    if (grand && parent) {
      return {
        to: "/products/$category" as const,
        params: { category: grand.slug },
        search: { sub: parent.slug, subsub: node.slug },
      };
    }
    if (parent) {
      return {
        to: "/products/$category" as const,
        params: { category: parent.slug },
        search: { sub: node.slug },
      };
    }
    return {
      to: "/products/$category" as const,
      params: { category: node.slug },
      search: {},
    };
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[300px] sm:w-[340px] p-0 bg-white border-r-0 overflow-y-auto [&>button]:hidden"
      >
        <SheetHeader className="px-5 pt-5 pb-4">
          <SheetTitle asChild>
            <div className="flex items-center justify-between">
              <Link to="/" onClick={close} aria-label="Vape Spot">
                <img
                  src="/images/logo-vapespot.webp"
                  alt="Vape Spot"
                  className="h-8 w-auto"
                />
              </Link>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="p-1.5 text-black hover:opacity-70"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="px-3 pb-4">
          {/* Home + My List */}
          <Link
            to="/"
            onClick={close}
            className="flex items-center gap-3 px-2 py-2.5 rounded-lg hover:bg-[#F5F5F7] transition-colors"
          >
            <div className="h-10 w-10 rounded-full bg-[#F5F5F7] flex items-center justify-center overflow-hidden">
              <img
                src="/images/cat/Hero-mobile.webp"
                alt=""
                className="w-full h-full object-cover"
                onError={onImageError}
              />
            </div>
            <span className="text-[15px] font-semibold text-black">Home</span>
          </Link>

          <Link
            to="/my-list"
            onClick={close}
            className="flex items-center gap-3 px-2 py-2.5 rounded-lg hover:bg-[#F5F5F7] transition-colors"
          >
            <div className="h-10 w-10 rounded-full bg-[#F5F5F7] flex items-center justify-center text-[10px] font-semibold text-[#6E6E73]">
              List
            </div>
            <span className="text-[15px] font-medium text-[#6E6E73] flex-1">My List</span>
            {listCount > 0 && (
              <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#7C3AED] text-white text-[11px] font-semibold flex items-center justify-center">
                {listCount}
              </span>
            )}
          </Link>

          <p className="px-2 pt-5 pb-2 text-[11px] font-semibold tracking-[0.1em] text-[#7C3AED]">
            CATEGORIES
          </p>

          <div className="space-y-0.5">
            {tree.map((cat) => {
              const catOpen = !!expanded[cat.slug];
              const isLeafCat = cat.action === "load";

              const catRow = (
                <>
                  <img
                    src={categoryImage(cat.slug)}
                    alt=""
                    className="h-12 w-12 object-contain shrink-0"
                    onError={onImageError}
                  />
                  <span className="text-[15px] font-medium text-black flex-1 text-left capitalize">
                    {cat.label}
                  </span>
                  {isLeafCat ? (
                    <ChevronRight className="h-4 w-4 text-[#9E9E9E]" />
                  ) : catOpen ? (
                    <ChevronDown className="h-4 w-4 text-[#9E9E9E]" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[#9E9E9E]" />
                  )}
                </>
              );

              return (
                <div key={cat.slug}>
                  {isLeafCat ? (
                    <Link
                      {...leafLink(cat)}
                      onClick={close}
                      className="flex items-center gap-3 px-2 py-3 rounded-lg hover:bg-[#F5F5F7] transition-colors"
                    >
                      {catRow}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggle(cat.slug)}
                      className="w-full flex items-center gap-3 px-2 py-3 rounded-lg hover:bg-[#F5F5F7] transition-colors"
                    >
                      {catRow}
                    </button>
                  )}

                  {!isLeafCat && catOpen && (
                    <ul className="pl-4 space-y-0.5 pb-1">
                      {cat.children.map((sub) => {
                        const subKey = `${cat.slug}/${sub.slug}`;
                        const subOpen = !!expanded[subKey];
                        const isLeafSub = sub.action === "load";

                        const subRow = (
                          <>
                            <img
                              src={subcategoryImage(sub.slug)}
                              alt=""
                              className="h-9 w-9 object-contain shrink-0"
                              onError={onImageError}
                            />
                            <span className="text-sm text-[#6E6E73] flex-1 text-left capitalize">
                              {sub.label}
                            </span>
                            {isLeafSub ? null : subOpen ? (
                              <ChevronDown className="h-3.5 w-3.5 text-[#9E9E9E]" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 text-[#9E9E9E]" />
                            )}
                          </>
                        );

                        return (
                          <li key={sub.slug}>
                            {isLeafSub ? (
                              <Link
                                {...leafLink(sub, cat)}
                                onClick={close}
                                className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[#F5F5F7] transition-colors"
                              >
                                {subRow}
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={() => toggle(subKey)}
                                className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[#F5F5F7] transition-colors"
                              >
                                {subRow}
                              </button>
                            )}
                            {subOpen && !isLeafSub && (
                              <ul className="pl-8 space-y-0.5 py-1">
                                {sub.children.map((ss) => (
                                  <li key={ss.slug}>
                                    <Link
                                      {...leafLink(ss, sub, cat)}
                                      onClick={close}
                                      className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-[#F5F5F7] transition-colors"
                                    >
                                      <Placeholder label={ss.label} size={28} />
                                      <span className="text-[13px] text-[#6E6E73] capitalize">
                                        {ss.label}
                                      </span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          <a
            href={`https://t.me/${TELEGRAM_HANDLE}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex items-center gap-3 p-4 rounded-2xl bg-[#F5F5F7]"
          >
            <div className="h-10 w-10 rounded-full bg-black flex items-center justify-center text-white shrink-0">
              <Send className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-[#6E6E73]">Contact us on</p>
              <p className="text-sm font-bold leading-tight text-black">Telegram</p>
              <p className="text-[11px] text-[#6E6E73]">We reply fast 24/7</p>
            </div>
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
