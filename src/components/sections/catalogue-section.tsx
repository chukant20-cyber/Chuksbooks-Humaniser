"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  CATALOGUE,
  COLOUR_HEX,
  TYPE_LABEL,
  OCCASION_LABEL,
  type ShoeDesign,
  type ShoeType,
  type Occasion,
  type PriceBand,
} from "@/lib/catalogue";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOrderStore } from "@/lib/order-store";
import { useToast } from "@/hooks/use-toast";
import { Check, Filter, RotateCcw, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const TYPES = Object.keys(TYPE_LABEL) as ShoeType[];
const OCCASIONS = Object.keys(OCCASION_LABEL) as Occasion[];
const PRICE_BANDS: PriceBand[] = [
  "₦15–35k",
  "₦35–60k",
  "₦60–95k",
  "₦95k+",
];

export function CatalogueSection() {
  const [typeFilter, setTypeFilter] = useState<ShoeType | "all">("all");
  const [occasionFilter, setOccasionFilter] = useState<Occasion | "all">("all");
  const [priceFilter, setPriceFilter] = useState<PriceBand | "all">("all");
  const [highlighted, setHighlighted] = useState<Set<string>>(new Set());

  const selectDesign = useOrderStore((s) => s.selectDesign);
  const selectedDesign = useOrderStore((s) => s.selectedDesign);
  const { toast } = useToast();

  const filtered = useMemo(() => {
    return CATALOGUE.filter((s) => {
      if (typeFilter !== "all" && s.type !== typeFilter) return false;
      if (occasionFilter !== "all" && !s.occasions.includes(occasionFilter))
        return false;
      if (priceFilter !== "all" && s.priceBand !== priceFilter) return false;
      return true;
    });
  }, [typeFilter, occasionFilter, priceFilter]);

  const resetFilters = () => {
    setTypeFilter("all");
    setOccasionFilter("all");
    setPriceFilter("all");
  };

  const handleSelect = (design: ShoeDesign) => {
    selectDesign(design);
    toast({
      title: `${design.name} locked in`,
      description: "Continue to the Design Studio to refine your preferences.",
    });
    // Smooth scroll to studio
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
  };

  // Listen for AI match-highlight events from the studio chat
  useEffect(() => {
    const handler = (e: Event) => {
      const ids = (e as CustomEvent<string[]>).detail ?? [];
      setHighlighted(new Set(ids));
    };
    window.addEventListener("fba:highlight-designs", handler as EventListener);
    return () =>
      window.removeEventListener("fba:highlight-designs", handler as EventListener);
  }, []);

  return (
    <section
      id="catalogue"
      className="scroll-mt-20 border-y border-border bg-secondary/30 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-8 bg-accent" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                The catalogue
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
              Eight designs. Endless combinations.
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Every pair below is currently makeable in our Port Harcourt
              workshop. Filter by what you're after, or let the Design Studio
              surface the matches for you.
            </p>
          </div>
        </div>

        {/* Filter bar */}
        <div className="mb-8 flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Filter className="h-4 w-4" />
            Filter
          </div>

          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Type
              </label>
              <Select
                value={typeFilter}
                onValueChange={(v) => setTypeFilter(v as ShoeType | "all")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  {TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {TYPE_LABEL[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Occasion
              </label>
              <Select
                value={occasionFilter}
                onValueChange={(v) => setOccasionFilter(v as Occasion | "all")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All occasions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All occasions</SelectItem>
                  {OCCASIONS.map((o) => (
                    <SelectItem key={o} value={o}>
                      {OCCASION_LABEL[o]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Price band
              </label>
              <Select
                value={priceFilter}
                onValueChange={(v) => setPriceFilter(v as PriceBand | "all")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Any budget" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any budget</SelectItem>
                  {PRICE_BANDS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
            className="shrink-0"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Reset
          </Button>
        </div>

        {/* Result count */}
        <div className="mb-5 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing <span className="font-semibold text-foreground">{filtered.length}</span> of{" "}
            {CATALOGUE.length} designs
          </span>
          {highlighted.size > 0 && (
            <Badge variant="outline" className="gap-1.5 border-accent/40 bg-accent/10 text-accent-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-soft" />
              {highlighted.size} AI matches highlighted
            </Badge>
          )}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <p className="text-muted-foreground">
              No designs match these filters. Try widening your selection, or
              ask the Design Studio to recommend something.
            </p>
            <Button variant="outline" onClick={resetFilters} className="mt-4">
              <RotateCcw className="mr-1.5 h-4 w-4" />
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((design) => {
              const isSelected = selectedDesign?.id === design.id;
              const isHighlighted = highlighted.has(design.id);
              return (
                <Card
                  key={design.id}
                  className={cn(
                    "group relative overflow-hidden border bg-card transition-all hover:shadow-lg",
                    isSelected && "border-primary ring-2 ring-primary/30",
                    isHighlighted && !isSelected && "border-accent ring-2 ring-accent/40"
                  )}
                >
                  {/* Image */}
                  <div className="relative aspect-square overflow-hidden bg-secondary/60">
                    <Image
                      src={design.image}
                      alt={`${design.name} — ${design.colourLabel} ${TYPE_LABEL[design.type]}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {isHighlighted && (
                      <div className="absolute left-3 top-3">
                        <Badge className="gap-1 bg-accent text-accent-foreground shadow-md">
                          <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse-soft" />
                          AI match
                        </Badge>
                      </div>
                    )}
                    {isSelected && (
                      <div className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
                        <Check className="h-4 w-4" />
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3">
                      <Badge
                        variant="outline"
                        className="border-border/80 bg-card/90 backdrop-blur-sm"
                      >
                        {TYPE_LABEL[design.type]}
                      </Badge>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-semibold leading-tight text-foreground">
                          {design.name}
                        </h3>
                        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          <span
                            className="h-3 w-3 rounded-full border border-border"
                            style={{ backgroundColor: COLOUR_HEX[design.colour] }}
                            aria-hidden
                          />
                          {design.colourLabel} · {design.material}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-display text-base font-bold text-foreground">
                          ₦{design.priceNaira.toLocaleString()}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {design.priceBand}
                        </div>
                      </div>
                    </div>

                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {design.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {design.occasions.map((o) => (
                        <Badge
                          key={o}
                          variant="secondary"
                          className="text-[10px] font-medium"
                        >
                          {OCCASION_LABEL[o]}
                        </Badge>
                      ))}
                    </div>

                    <Button
                      onClick={() => handleSelect(design)}
                      className="mt-2 w-full"
                      variant={isSelected ? "default" : "outline"}
                    >
                      {isSelected ? (
                        <>
                          <Check className="mr-1.5 h-4 w-4" />
                          Selected
                        </>
                      ) : (
                        <>
                          Choose this design
                          <ArrowRight className="ml-1.5 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
