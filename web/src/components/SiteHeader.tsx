"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { brand, pillars } from "@/lib/content";

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Transparent only over the ivory homepage hero; solid elsewhere so it reads over coloured heroes.
  const solid = scrolled || pathname !== "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[var(--ease-breath)] ${
        solid ? "bg-ivory/90 backdrop-blur-md border-b border-ivory-line" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-10">
        <Link href="/" aria-label="The Reset home" className="flex items-center gap-3 text-merlot">
          <span className="brand-mark block h-9 w-8" aria-hidden />
          <span className="font-serif text-lg font-semibold tracking-[0.18em]">THE RESET</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {pillars.map((p) => (
            <Link
              key={p.id}
              href={`/${p.id}`}
              className="group relative text-[13px] font-semibold tracking-[0.2em] text-charcoal-soft transition-colors hover:text-merlot"
            >
              {p.name}
              <span
                className="absolute -bottom-1.5 left-0 h-[2px] w-0 transition-all duration-500 group-hover:w-full"
                style={{ background: p.colorVar }}
              />
            </Link>
          ))}
          <span className="h-5 w-px bg-ivory-line" aria-hidden />
          <Link href="/organisations" className="text-sm font-medium text-charcoal-soft hover:text-merlot">
            For organisations
          </Link>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a href={brand.edenflowUrl} target="_blank" rel="noopener noreferrer" className="rounded-full px-4 py-2 text-sm font-medium text-merlot hover:bg-ivory-deep">
            EdenFlow
          </a>
          <Link
            href="/membership"
            className="rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-12px_rgba(201,107,75,0.8)] transition-transform duration-300 hover:-translate-y-0.5 hover:bg-clay-deep"
          >
            Join free
          </Link>
        </div>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full text-merlot lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative block h-3 w-5">
            <span className={`absolute left-0 top-0 h-0.5 w-5 bg-current transition-transform ${open ? "translate-y-[5px] rotate-45" : ""}`} />
            <span className={`absolute bottom-0 left-0 h-0.5 w-5 bg-current transition-transform ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>

      {open && (
        <div className="border-t border-ivory-line bg-ivory px-4 pb-8 pt-4 lg:hidden">
          <ul className="grid grid-cols-2 gap-3">
            {pillars.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/${p.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-2xl border border-ivory-line px-4 py-3 text-sm font-semibold tracking-[0.16em] text-merlot"
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.colorVar }} />
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2 text-sm">
            <Link href="/organisations" onClick={() => setOpen(false)} className="py-2 text-charcoal-soft">
              For organisations
            </Link>
            <a href={brand.edenflowUrl} target="_blank" rel="noopener noreferrer" className="py-2 text-charcoal-soft">
              EdenFlow
            </a>
            <Link href="/membership" className="mt-2 rounded-full bg-clay px-5 py-3 text-center font-semibold text-white">
              Join free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
