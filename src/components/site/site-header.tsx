"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, Footprints, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "#story", label: "Our Story" },
  { href: "#catalogue", label: "Catalogue" },
  { href: "#studio", label: "Design Studio" },
  { href: "#sizing", label: "Find Your Size" },
  { href: "#contact", label: "Contact" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "bg-background/85 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="#top" className="flex items-center gap-2 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
            <Footprints className="h-4 w-4" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-base font-bold tracking-tight text-foreground">
              Feets by Adjoa
            </span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Port Harcourt · Bespoke
            </span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <Button asChild size="sm" className="ml-2">
            <Link href="#studio">Start Designing</Link>
          </Button>
          <Link
            href="#admin"
            aria-label="Admin login"
            title="Admin"
            className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground/50 transition-all hover:bg-secondary hover:text-foreground"
          >
            <Lock className="h-4 w-4" />
          </Link>
        </nav>

        {/* Mobile toggle */}
        <button
          aria-label="Toggle menu"
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile nav */}
      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-3 text-sm font-medium text-foreground/90 transition-colors hover:bg-secondary"
              >
                {link.label}
              </Link>
            ))}
            <Button asChild className="mt-2" onClick={() => setOpen(false)}>
              <Link href="#studio">Start Designing</Link>
            </Button>
            <Link
              href="#admin"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-md border border-border py-2.5 text-sm font-medium text-foreground/70 transition-colors hover:bg-secondary"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
