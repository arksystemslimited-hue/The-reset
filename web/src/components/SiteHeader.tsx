"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { brand, pillars, sentence } from "@/lib/content";
import { Container, buttonClass } from "./ui";

const secondary = [
  { label: "30-Day Reset", href: "/30-day-reset" },
  { label: "For organisations", href: "/organisations" },
];

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const isCurrent = (href: string) => pathname === href;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 bg-ivory/95 backdrop-blur transition-shadow duration-300 ${
        scrolled || open ? "shadow-[0_1px_0_var(--color-ivory-line)]" : ""
      }`}
    >
      <Container className="flex h-16 items-center justify-between gap-6 lg:h-20">
        <Link href="/" aria-label="The Reset home" className="flex items-center gap-2.5 text-merlot">
          <span className="brand-mark block h-9 w-8" aria-hidden />
          <span className="font-serif text-[1.35rem] font-medium tracking-[-0.01em]">The Reset</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {pillars.map((p) => (
            <Link
              key={p.id}
              href={`/${p.id}`}
              aria-current={isCurrent(`/${p.id}`) ? "page" : undefined}
              className="flex items-center gap-2 text-[15px] font-medium text-charcoal-soft transition-colors hover:text-merlot aria-[current=page]:text-merlot"
            >
              <span className="h-2 w-2 rounded-full" style={{ background: p.colorVar }} aria-hidden />
              {sentence(p.name)}
            </Link>
          ))}
          <span className="h-4 w-px bg-ivory-line" aria-hidden />
          {secondary.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isCurrent(l.href) ? "page" : undefined}
              className="text-[15px] font-medium text-charcoal-soft transition-colors hover:text-merlot aria-[current=page]:text-merlot"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <a
            href={brand.edenflowUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[15px] font-medium text-merlot hover:text-clay"
          >
            EdenFlow
          </a>
          <Link href="/join" className={`${buttonClass("clay")} min-h-11 px-5`}>
            Join free
          </Link>
        </div>

        <button
          type="button"
          className="flex h-11 items-center gap-2 rounded-full px-3 text-[15px] font-semibold text-merlot lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div id="mobile-menu" className="h-[calc(100svh-4rem)] overflow-y-auto bg-ivory lg:hidden">
          <Container className="pb-10 pt-4">
            <ul>
              {pillars.map((p) => (
                <li key={p.id}>
                  <Link href={`/${p.id}`} className="flex items-center gap-4 py-3 font-serif text-3xl text-merlot">
                    <span className="h-3 w-3 rounded-full" style={{ background: p.colorVar }} aria-hidden />
                    {sentence(p.name)}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-6 space-y-1 border-t border-ivory-line pt-6 text-lg">
              {[...secondary, { label: "Membership", href: "/membership" }, { label: "About", href: "/about" }, { label: "Contact", href: "/contact" }].map(
                (l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block py-2 text-charcoal">
                      {l.label}
                    </Link>
                  </li>
                ),
              )}
              <li>
                <a href={brand.edenflowUrl} target="_blank" rel="noopener noreferrer" className="block py-2 text-charcoal">
                  EdenFlow
                </a>
              </li>
            </ul>
            <Link href="/join" className={`${buttonClass("clay")} mt-8 w-full`}>
              Join free
            </Link>
          </Container>
        </div>
      )}
    </header>
  );
}
