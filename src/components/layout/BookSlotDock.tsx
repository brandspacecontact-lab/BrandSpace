"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BOOK_SLOT_HREF } from "@/data/site";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { Calendar, WhatsApp } from "@/components/ui/Icons";

/**
 * Floating "Book Slot" button, on every page except the booking flow itself.
 * It appears once the visitor scrolls past the first screen (the navbar,
 * which also carries "Book Slot", hides on scroll down), so booking is always
 * one tap away. On phones it sits bottom-centre with a WhatsApp shortcut.
 */
export function BookSlotDock() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname.startsWith(BOOK_SLOT_HREF)) return null;

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] sm:justify-end sm:px-6 sm:pb-6",
        show ? "translate-y-0 opacity-100" : "translate-y-[140%] opacity-0",
      )}
    >
      <div
        inert={!show}
        className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-paper/10 bg-ink/90 p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] backdrop-blur-xl"
      >
        <Link
          href={BOOK_SLOT_HREF}
          className="group relative inline-flex h-12 items-center gap-2.5 overflow-hidden rounded-full bg-green pl-5 pr-1.5 text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-ink"
        >
          <span aria-hidden className="absolute inset-0 origin-left scale-x-0 rounded-full bg-green-bright transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
          <span className="relative">Book Slot</span>
          <span className="relative grid h-9 w-9 place-items-center rounded-full bg-ink text-green">
            <Calendar size={17} />
          </span>
        </Link>
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with BrandSpace on WhatsApp (opens in a new tab)"
          className="grid h-12 w-12 place-items-center rounded-full text-paper transition-colors hover:bg-paper/10 hover:text-green"
        >
          <WhatsApp size={20} />
        </a>
      </div>
    </div>
  );
}
