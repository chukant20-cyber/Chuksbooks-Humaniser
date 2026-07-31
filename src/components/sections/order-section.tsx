"use client";

import { useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  ShoppingBag,
  PencilLine,
  Send,
  Loader2,
  Package,
  MessageCircle,
  Mail,
  ExternalLink,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useOrderStore } from "@/lib/order-store";
import { useToast } from "@/hooks/use-toast";
import { COLOUR_HEX, TYPE_LABEL } from "@/lib/catalogue";

const COLOUR_OPTIONS = [
  { id: "tan", label: "Tan", hex: COLOUR_HEX.tan },
  { id: "burgundy", label: "Burgundy", hex: COLOUR_HEX.burgundy },
  { id: "brown", label: "Brown", hex: COLOUR_HEX.brown },
  { id: "black", label: "Black", hex: COLOUR_HEX.black },
  { id: "red", label: "Red", hex: COLOUR_HEX.red },
  { id: "terracotta", label: "Terracotta", hex: COLOUR_HEX.terracotta },
  { id: "pink", label: "Pink", hex: COLOUR_HEX.pink },
  { id: "grey", label: "Grey", hex: COLOUR_HEX.grey },
  { id: "multi", label: "Multi-colour", hex: "#c19a6b" },
];

const STRAP_OPTIONS = ["Thin", "Medium", "Wide", "Ankle wrap", "No strap"];
const SOLE_OPTIONS = ["Leather", "Rubber", "Crepe", "Stacked wood"];
const MATERIAL_OPTIONS = ["Leather", "Suede", "Patent", "Fabric", "Cork", "Snake-print"];

export function OrderSection() {
  const {
    preferences,
    customization,
    selectedDesign,
    selectDesign,
    setCustomization,
    order,
    setCustomer,
    submitOrder,
    resetOrder,
    footMeasurement,
  } = useOrderStore();
  const [submitting, setSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitted, setSubmitted] = useState<{
    orderNumber: string;
    nextStep: string;
    whatsappLink?: string;
    emailLink?: string;
    viewUrl?: string;
    autoSent?: boolean;
    autoSentVia?: string[];
    whatsappResult?: { sentText: boolean; sentShoeImage: boolean; sentFootImage: boolean };
    emailResult?: { ok: boolean; attachmentsSent: number; error?: string };
    attachedImages?: { kind: "shoe" | "foot"; url: string; label: string }[];
  } | null>(null);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!selectedDesign) {
      toast({
        title: "Pick a design first",
        description: "Choose a design from the catalogue above.",
        variant: "destructive",
      });
      document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (!order.customerName || !order.customerPhone) {
      toast({
        title: "We need your name and phone",
        description: "Adjoa will reach out via WhatsApp to confirm details.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerCity: order.customerCity ?? "",
        selectedDesign: {
          id: selectedDesign.id,
          name: selectedDesign.name,
          priceNaira: selectedDesign.priceNaira,
          priceBand: selectedDesign.priceBand,
          image: selectedDesign.image,
        },
        preferences,
        customization,
        footMeasurement,
        // Honeypot: real customers never see this field, bots fill it in.
        website: honeypot,
      };
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Order failed");
      const data = await res.json();
      const orderNumber: string = data.orderNumber;
      submitOrder(orderNumber);
      setSubmitted({
        orderNumber,
        nextStep: data.nextStep,
        whatsappLink: data.whatsappLink,
        emailLink: data.emailLink,
        viewUrl: data.viewUrl,
        autoSent: data.autoSent,
        autoSentVia: data.autoSentVia,
        whatsappResult: data.whatsappResult,
        emailResult: data.emailResult,
        attachedImages: data.attachedImages,
      });
      toast({
        title: data.autoSent
          ? "Order sent to Adjoa!"
          : "Order saved — last step!",
        description: data.autoSent
          ? `Reference ${orderNumber}. Sent via ${data.autoSentVia?.join(" + ")} with images attached.`
          : `Reference ${orderNumber}. Tap WhatsApp below to fire it to Adjoa.`,
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Couldn't submit order",
        description: "Please try again, or reach Adjoa directly via WhatsApp.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <section id="order" className="scroll-mt-20 bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <Card className="overflow-hidden text-center">
            <div className="bg-gradient-to-br from-accent/20 via-accent/5 to-transparent p-10">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-md">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="font-display text-3xl font-bold text-foreground">
                Order received
              </h2>
              <p className="mt-2 text-muted-foreground">
                Your design brief is on its way to Adjoa's workshop.
              </p>
              <div className="mx-auto mt-6 inline-flex flex-col gap-1 rounded-2xl border border-border bg-card px-6 py-4">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  Order reference
                </span>
                <span className="font-display text-2xl font-bold text-foreground">
                  {submitted.orderNumber}
                </span>
              </div>
              <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
                {submitted.nextStep}
              </p>

              {/* Auto-send status — shown when WhatsApp/Email API is configured */}
              {submitted.autoSent && (
                <div className="mx-auto mt-5 max-w-md rounded-2xl border border-accent/30 bg-accent/10 p-4 text-left">
                  <div className="flex items-center gap-2 text-accent-foreground">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-sm font-semibold">
                      Sent directly to Adjoa
                    </span>
                  </div>
                  <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {submitted.whatsappResult?.sentText && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-accent">✓</span>
                        WhatsApp text message with order summary
                        {submitted.whatsappResult.sentShoeImage && " + design photo"}
                        {submitted.whatsappResult.sentFootImage && " + foot photo"}
                      </div>
                    )}
                    {submitted.emailResult?.ok && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-accent">✓</span>
                        Email with {submitted.emailResult.attachmentsSent} image attachment{submitted.emailResult.attachmentsSent === 1 ? "" : "s"}
                      </div>
                    )}
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Images were sent as actual media messages and file attachments —
                    not links. Adjoa received them directly in her WhatsApp &amp; inbox.
                  </p>
                </div>
              )}

              {/* Manual send fallback — shown when auto-send isn't configured */}
              {!submitted.autoSent && (
                <>
                  <div className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
                    {submitted.whatsappLink && (
                      <a
                        href={submitted.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-105 hover:shadow-md"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Send to Adjoa on WhatsApp
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                    )}
                    {submitted.emailLink && (
                      <a
                        href={submitted.emailLink}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-all hover:border-accent/40 hover:shadow-md"
                      >
                        <Mail className="h-4 w-4" />
                        Send via email
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                    )}
                  </div>
                  <p className="mx-auto mt-4 max-w-sm text-xs text-muted-foreground">
                    Your order is saved in our queue. Tap WhatsApp to fire the
                    full brief to Adjoa — the message includes a link to view
                    both photos in one page.
                  </p>
                </>
              )}

              {/* Always show the "view online" link */}
              {submitted.viewUrl && (
                <div className="mx-auto mt-5 max-w-md">
                  <a
                    href={submitted.viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    View full order with photos (single page)
                  </a>
                </div>
              )}

              {/* Attached images — show what will be in the message */}
              {submitted.attachedImages && submitted.attachedImages.length > 0 && (
                <div className="mx-auto mt-6 max-w-md rounded-2xl border border-border bg-card p-4 text-left">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Attached to the message
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {submitted.attachedImages.map((img, i) => (
                      <a
                        key={i}
                        href={img.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-2 rounded-lg border border-border bg-secondary/40 p-2 transition-colors hover:border-accent/40"
                      >
                        <img
                          src={img.url}
                          alt={img.label}
                          className="h-10 w-10 rounded object-cover"
                        />
                        <div className="text-xs">
                          <div className="font-medium text-foreground">
                            {img.kind === "shoe" ? "Design" : "Foot photo"}
                          </div>
                          <div className="text-muted-foreground group-hover:text-accent">
                            Open →
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    These image links are embedded in the WhatsApp &amp; email
                    message Adjoa receives. She can tap to view and save them.
                  </p>
                </div>
              )}
            </div>
            <div className="border-t border-border bg-secondary/40 p-6">
              <Button
                variant="outline"
                onClick={() => {
                  setSubmitted(null);
                  resetOrder();
                }}
              >
                Start a new design
              </Button>
            </div>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section
      id="order"
      className="scroll-mt-20 bg-background py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="mb-3 inline-flex items-center gap-2">
            <span className="h-px w-8 bg-accent" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Lock it in
            </span>
            <span className="h-px w-8 bg-accent" />
          </div>
          <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl text-balance">
            Your order summary
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Customise your selection, leave your details, and Adjoa receives a
            structured brief instead of a scattered chat thread.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: selected design + customization */}
          <div className="lg:col-span-7">
            {selectedDesign ? (
              <Card className="overflow-hidden">
                <div className="grid gap-0 sm:grid-cols-2">
                  <div className="relative aspect-square bg-secondary/60">
                    <Image
                      src={selectedDesign.image}
                      alt={selectedDesign.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-3 p-5">
                    <Badge variant="outline" className="w-fit">
                      {TYPE_LABEL[selectedDesign.type]}
                    </Badge>
                    <h3 className="font-display text-xl font-bold text-foreground">
                      {selectedDesign.name}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span
                        className="h-3 w-3 rounded-full border border-border"
                        style={{ backgroundColor: COLOUR_HEX[selectedDesign.colour] }}
                      />
                      {selectedDesign.colourLabel} · {selectedDesign.material}
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {selectedDesign.description}
                    </p>
                    <div className="mt-auto flex items-end justify-between">
                      <div>
                        <div className="font-display text-2xl font-bold text-foreground">
                          ₦{selectedDesign.priceNaira.toLocaleString()}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {selectedDesign.priceBand} · {selectedDesign.leadTimeWeeks} weeks lead
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          // Deselect: pass a sentinel by clearing via store action
                          useOrderStore.setState({ selectedDesign: undefined });
                          document
                            .getElementById("catalogue")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        Change
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="flex h-full flex-col items-center justify-center gap-3 p-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  No design selected yet
                </h3>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Pick a design from the catalogue above, or chat with the
                  Design Studio and let Adjoa narrow it down for you.
                </p>
                <Button asChild variant="outline">
                  <a href="#catalogue">Browse catalogue</a>
                </Button>
              </Card>
            )}

            {/* Customization */}
            <Card className="mt-6 p-6">
              <div className="mb-4 flex items-center gap-2">
                <PencilLine className="h-5 w-5 text-accent" />
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Customisation requests
                </h3>
              </div>
              <p className="mb-4 text-sm text-muted-foreground">
                Optional. Adjoa will flag what's feasible against current stock
                before production.
              </p>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Colour swap */}
                <div>
                  <Label className="mb-2 block text-sm font-medium">
                    Colour swap
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {COLOUR_OPTIONS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setCustomization({
                            colourSwap:
                              customization.colourSwap === c.id ? "" : c.id,
                          })
                        }
                        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all ${
                          customization.colourSwap === c.id
                            ? "border-accent bg-accent/10 text-accent-foreground"
                            : "border-border bg-secondary/40 text-muted-foreground hover:border-accent/40"
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-border"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Material swap */}
                <div>
                  <Label className="mb-2 block text-sm font-medium">
                    Material swap
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {MATERIAL_OPTIONS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() =>
                          setCustomization({
                            materialSwap:
                              customization.materialSwap === m ? "" : m,
                          })
                        }
                        className={`rounded-full border px-3 py-1 text-xs transition-all ${
                          customization.materialSwap === m
                            ? "border-accent bg-accent/10 text-accent-foreground"
                            : "border-border bg-secondary/40 text-muted-foreground hover:border-accent/40"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Strap style */}
                <div>
                  <Label className="mb-2 block text-sm font-medium">
                    Strap style
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {STRAP_OPTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          setCustomization({
                            strapStyle:
                              customization.strapStyle === s ? "" : s,
                          })
                        }
                        className={`rounded-full border px-3 py-1 text-xs transition-all ${
                          customization.strapStyle === s
                            ? "border-accent bg-accent/10 text-accent-foreground"
                            : "border-border bg-secondary/40 text-muted-foreground hover:border-accent/40"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sole type */}
                <div>
                  <Label className="mb-2 block text-sm font-medium">
                    Sole type
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {SOLE_OPTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          setCustomization({
                            soleType: customization.soleType === s ? "" : s,
                          })
                        }
                        className={`rounded-full border px-3 py-1 text-xs transition-all ${
                          customization.soleType === s
                            ? "border-accent bg-accent/10 text-accent-foreground"
                            : "border-border bg-secondary/40 text-muted-foreground hover:border-accent/40"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <Label htmlFor="notes" className="mb-2 block text-sm font-medium">
                  Extra notes for Adjoa
                </Label>
                <Textarea
                  id="notes"
                  placeholder="Anything else she should know — narrow heel, high instep, allergies to certain leathers, a wedding date, etc."
                  rows={3}
                  value={customization.extraNotes ?? ""}
                  onChange={(e) =>
                    setCustomization({ extraNotes: e.target.value })
                  }
                />
              </div>
            </Card>
          </div>

          {/* Right: customer details + summary */}
          <div className="lg:col-span-5">
            <Card className="p-6 lg:sticky lg:top-20">
              <div className="mb-5 flex items-center gap-2">
                <Package className="h-5 w-5 text-accent" />
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Your details
                </h3>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="mb-1.5 block text-sm font-medium">
                    Full name *
                  </Label>
                  <Input
                    id="name"
                    placeholder="e.g. Ngozi Okonkwo"
                    value={order.customerName ?? ""}
                    onChange={(e) => setCustomer({ customerName: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="phone" className="mb-1.5 block text-sm font-medium">
                    WhatsApp number *
                  </Label>
                  <Input
                    id="phone"
                    placeholder="+234 803 000 0000"
                    value={order.customerPhone ?? ""}
                    onChange={(e) => setCustomer({ customerPhone: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="city" className="mb-1.5 block text-sm font-medium">
                    City
                  </Label>
                  <Input
                    id="city"
                    placeholder="e.g. Port Harcourt"
                    value={order.customerCity ?? ""}
                    onChange={(e) => setCustomer({ customerCity: e.target.value })}
                  />
                </div>
              </div>

              {/*
                Honeypot. Hidden from sight and from screen readers, and skipped
                in the tab order, so only an automated submitter fills it in.
              */}
              <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <Separator className="my-5" />

              {/* Order recap */}
              <div className="rounded-2xl bg-secondary/40 p-4 text-sm">
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Order recap
                </h4>
                <dl className="space-y-2">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Design</dt>
                    <dd className="text-right font-medium text-foreground">
                      {selectedDesign ? selectedDesign.name : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Base price</dt>
                    <dd className="text-right font-medium text-foreground">
                      {selectedDesign
                        ? `₦${selectedDesign.priceNaira.toLocaleString()}`
                        : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Lead time</dt>
                    <dd className="text-right font-medium text-foreground">
                      {selectedDesign
                        ? `${selectedDesign.leadTimeWeeks} weeks`
                        : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Customisations</dt>
                    <dd className="text-right font-medium text-foreground">
                      {[
                        customization.colourSwap,
                        customization.strapStyle,
                        customization.soleType,
                        customization.materialSwap,
                      ]
                        .filter(Boolean)
                        .length || "None"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Foot photo</dt>
                    <dd className="text-right font-medium text-foreground">
                      {footMeasurement.fileName ? "Uploaded" : "Pending"}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs text-muted-foreground">
                  Final pricing confirmed by Adjoa within 24 hours. Customisations
                  may adjust the base price.
                </p>
              </div>

              <Button
                className="mt-5 w-full"
                size="lg"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending to workshop...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Send to workshop
                  </>
                )}
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
