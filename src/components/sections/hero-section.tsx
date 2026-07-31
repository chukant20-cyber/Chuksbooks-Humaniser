"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-grain"
    >
      {/* Soft decorative background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 50% at 80% 10%, oklch(0.72 0.16 60 / 0.10) 0%, transparent 60%), radial-gradient(50% 40% at 10% 90%, oklch(0.55 0.10 35 / 0.08) 0%, transparent 60%)",
        }}
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24 lg:px-8 lg:py-28">
        {/* Left: copy */}
        <div className="flex flex-col gap-6 animate-float-in">
          <Badge
            variant="outline"
            className="w-fit gap-1.5 border-accent/40 bg-accent/10 px-3 py-1 text-accent-foreground"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              AI-assisted bespoke footwear
            </span>
          </Badge>

          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-foreground text-balance sm:text-5xl md:text-6xl">
            Shoes designed{" "}
            <span className="italic text-accent">with you,</span>{" "}
            made for you.
          </h1>

          <p className="max-w-prose text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
            Feets by Adjoa is a bespoke footwear studio in Port Harcourt,
            Nigeria. Skip the endless back-and-forth of samples — tell our
            AI design assistant what you want, browse curated matches from
            our catalogue, and walk away with a pair made to your foot and
            your style.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="group">
              <Link href="#studio">
                Start designing
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#catalogue">Browse the catalogue</Link>
            </Button>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 text-accent" />
            <span>Port Harcourt · Rivers State · Nigeria</span>
          </div>
        </div>

        {/* Right: hero visual */}
        <div className="relative animate-float-in" style={{ animationDelay: "120ms" }}>
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-secondary shadow-xl">
            {/* Use one of our catalogue images as the hero */}
            {/* LCP element — priority preloads it and skips lazy loading. */}
            <Image
              src="/shoes/multi-woven-logo-sandals-34.png"
              alt="Pair of multi-colour woven leather sandals handcrafted by Feets by Adjoa"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-transparent" />
          </div>

          {/* Floating cards */}
          <div className="absolute -left-4 top-8 hidden rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur-sm sm:block">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-accent">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="leading-tight">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  AI match
                </div>
                <div className="text-sm font-semibold">3–5 designs</div>
              </div>
            </div>
          </div>

          <div className="absolute -right-4 bottom-8 hidden rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur-sm sm:block">
            <div className="leading-tight">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Lead time
              </div>
              <div className="text-sm font-semibold">2–4 weeks</div>
            </div>
          </div>
        </div>
      </div>

      {/* Brand strip / marquee */}
      <div className="border-y border-border bg-secondary/40 py-4 overflow-hidden">
        <div className="flex w-max animate-marquee items-center gap-12 px-6">
          {[
            "Full-grain leather",
            "Hand-stitched",
            "Made in Port Harcourt",
            "Photo-based sizing",
            "AI-curated matches",
            "Resoleable construction",
            "Bespoke fit",
            "Vegetable-tanned",
            "Lead time 2–4 weeks",
            "Nationwide delivery",
          ]
            .concat([
              "Full-grain leather",
              "Hand-stitched",
              "Made in Port Harcourt",
              "Photo-based sizing",
              "AI-curated matches",
              "Resoleable construction",
              "Bespoke fit",
              "Vegetable-tanned",
              "Lead time 2–4 weeks",
              "Nationwide delivery",
            ])
            .map((label, i) => (
              <span
                key={i}
                className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {label}
              </span>
            ))}
        </div>
      </div>
    </section>
  );
}
