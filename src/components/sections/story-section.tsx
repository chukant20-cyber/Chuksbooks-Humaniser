"use client";

import { Quote, Hammer, HeartHandshake, Ruler } from "lucide-react";

const VALUES = [
  {
    icon: Hammer,
    title: "Made by hand",
    body: "Every pair is cut, stitched, and lasted by Adjoa and her small team in our Port Harcourt workshop. No factories, no shortcuts — just patient hand-work.",
  },
  {
    icon: HeartHandshake,
    title: "Designed with you",
    body: "Our AI design assistant narrows down your preferences before a human ever gets involved. You get a curated shortlist, not a flood of samples.",
  },
  {
    icon: Ruler,
    title: "Fit, not guesswork",
    body: "A photo of your foot against a reference object gives us a working size estimate. No 3D scanner required, no wrong-size lottery.",
  },
];

export function StorySection() {
  return (
    <section id="story" className="scroll-mt-20 bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: narrative */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex items-center gap-2">
              <span className="h-px w-8 bg-accent" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                Our story
              </span>
            </div>

            <h2 className="font-display text-3xl font-bold leading-tight text-foreground text-balance sm:text-4xl">
              The sample shuffle was broken.
              <br />
              <span className="text-muted-foreground">
                So we built a better way.
              </span>
            </h2>

            <div className="mt-6 space-y-5 text-base leading-relaxed text-muted-foreground">
              <p>
                For years, the bespoke shoe process ran on a frustrating loop:
                you message the shoemaker, they send a sample, you wait, they
                send another, you wait some more, you go quiet. It burned hours
                for everyone and rarely scaled past a handful of customers at
                a time.
              </p>
              <p>
                Adjoa Faith, a shoemaker based in Port Harcourt, decided to fix
                that. Feets by Adjoa replaces the sample shuffle with a focused
                AI design assistant that asks the right questions, narrows your
                taste down to a shortlist of three to five designs from our
                catalogue, and forwards a structured order summary straight to
                the workshop floor.
              </p>
              <p>
                The shoemaker's job shifts from endlessly resending samples to
                pricing and producing what's already been chosen. Your job
                shifts from waiting to wearing. That's the whole point.
              </p>
            </div>

            <figure className="mt-8 rounded-2xl border border-border bg-secondary/40 p-6">
              <Quote className="h-5 w-5 text-accent" />
              <blockquote className="mt-3 font-display text-lg italic leading-snug text-foreground">
                "I'd rather spend my evening making shoes than chasing the same
                five samples around WhatsApp. The studio does the chasing for
                me."
              </blockquote>
              <figcaption className="mt-3 text-sm text-muted-foreground">
                — Adjoa Faith, founder &amp; master shoemaker
              </figcaption>
            </figure>
          </div>

          {/* Right: values cards */}
          <div className="lg:col-span-5">
            <div className="grid gap-4">
              {VALUES.map((value) => (
                <div
                  key={value.title}
                  className="group rounded-2xl border border-border bg-card p-6 transition-all hover:border-accent/40 hover:shadow-md"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                      <value.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-foreground">
                        {value.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {value.body}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-dashed border-border bg-secondary/30 p-5 text-center">
              <div className="font-display text-2xl font-bold text-foreground">
                100% Port Harcourt
              </div>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Designed · Cut · Stitched · Lasted
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
