"use client";

import { MessageSquare, Camera, Sparkles, Package } from "lucide-react";

const STEPS = [
  {
    icon: MessageSquare,
    step: "01",
    title: "Chat with the studio",
    body: "Open the Design Studio and answer five quick questions about what you're after — shoe type, occasion, colour, budget, heel height.",
  },
  {
    icon: Sparkles,
    step: "02",
    title: "Get matched in seconds",
    body: "The assistant highlights 3–5 designs from our catalogue that fit your brief. Tap the one you love to lock it in.",
  },
  {
    icon: Camera,
    step: "03",
    title: "Upload a foot photo",
    body: "One photo of your foot against any reference object — A4 paper, ID card, even a ₦5 coin — gives us a working size estimate.",
  },
  {
    icon: Package,
    step: "04",
    title: "Adjoa makes your shoes",
    body: "Your structured brief lands in the workshop. Adjoa confirms final pricing and timeline within 24 hours, then makes your pair.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <div className="mb-3 inline-flex items-center gap-2">
            <span className="h-px w-8 bg-accent" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              How it works
            </span>
            <span className="h-px w-8 bg-accent" />
          </div>
          <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl text-balance">
            From "I want new shoes" to wearing them
            <br />
            <span className="text-muted-foreground">in four simple steps.</span>
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div
              key={s.step}
              className="relative rounded-2xl border border-border bg-card p-6 transition-all hover:border-accent/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <s.icon className="h-5 w-5" />
                </div>
                <span className="font-display text-2xl font-bold text-secondary-foreground/40">
                  {s.step}
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                {s.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {s.body}
              </p>
              {i < STEPS.length - 1 && (
                <div
                  aria-hidden
                  className="absolute -right-3 top-1/2 hidden h-px w-6 bg-border lg:block"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
