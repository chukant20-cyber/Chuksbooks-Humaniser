"use client";

import Link from "next/link";
import { Footprints, Instagram, MessageCircle, Mail } from "lucide-react";
import { CONTACT, buildWhatsAppLink } from "@/lib/contact";

const FOOTER_LINKS = [
  {
    title: "Explore",
    links: [
      { href: "#story", label: "Our story" },
      { href: "#catalogue", label: "Catalogue" },
      { href: "#studio", label: "Design studio" },
      { href: "#sizing", label: "Find your size" },
    ],
  },
  {
    title: "Connect",
    links: [
      { href: "#contact", label: "Contact Adjoa" },
      { href: "#order", label: "Submit an order" },
      { href: buildWhatsAppLink("Hi Adjoa, I'd like to ask about bespoke footwear."), label: "WhatsApp" },
      { href: CONTACT.instagramUrl, label: "Instagram" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand block */}
          <div className="md:col-span-5">
            <Link href="#top" className="flex items-center gap-2 group">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-foreground text-primary shadow-sm transition-transform group-hover:scale-105">
                <Footprints className="h-5 w-5" />
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-display text-lg font-bold tracking-tight">
                  Feets by Adjoa
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] opacity-70">
                  Port Harcourt · Bespoke
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-80">
              Handcrafted bespoke footwear, designed with you and made for you.
              AI-assisted design studio in Port Harcourt, Rivers State,
              Nigeria.
            </p>
            <div className="mt-5 flex gap-3">
              <a
                href={buildWhatsAppLink("Hi Adjoa, I'd like to ask about bespoke footwear.")}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/10 transition-colors hover:bg-primary-foreground/20"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/10 transition-colors hover:bg-primary-foreground/20"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                aria-label="Email"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/10 transition-colors hover:bg-primary-foreground/20"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {FOOTER_LINKS.map((col) => (
            <div key={col.title} className="md:col-span-3">
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] opacity-70">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-primary-foreground/80 transition-colors hover:text-primary-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Newsletter-ish block */}
          <div className="md:col-span-1" />
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-primary-foreground/15 pt-6 text-xs text-primary-foreground/70 sm:flex-row sm:items-center sm:justify-between">
          <div>
            © {new Date().getFullYear()} Feets by Adjoa. All rights reserved.
            Handcrafted in Port Harcourt, Rivers State, Nigeria.
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Made with patience, not factories.
          </div>
        </div>
      </div>
    </footer>
  );
}
