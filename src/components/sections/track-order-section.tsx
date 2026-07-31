"use client";

import { useState } from "react";
import { Loader2, PackageSearch, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CONTACT } from "@/lib/contact";

interface TrackResult {
  orderNumber: string;
  designName: string | null;
  statusLabel: string;
  statusDetail: string;
  placedAt: string;
  updatedAt: string;
}

/**
 * Self-service order status.
 *
 * Statuses were already tracked in the database but only visible to Adjoa,
 * so every "where are my shoes?" arrived on WhatsApp.
 */
export function TrackOrderSection() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) {
      setError("Enter both your order reference and the phone number you ordered with.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: orderNumber.trim(), phone: phone.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data?.error ?? "We couldn't check that order. Please try again.");
        return;
      }
      setResult(data);
    } catch {
      setError("We couldn't reach the workshop just now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="track"
      className="scroll-mt-20 border-t border-border bg-secondary/30 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="outline" className="mb-4 gap-1.5">
            <PackageSearch className="h-3.5 w-3.5" />
            Order status
          </Badge>
          <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
            Track your order
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Enter the reference from your confirmation and the phone number you
            ordered with.
          </p>
        </div>

        <Card className="mt-8 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="track-ref" className="mb-1.5 block text-sm font-medium">
                  Order reference
                </Label>
                <Input
                  id="track-ref"
                  placeholder="FBA-XXXXXX-XX"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  autoComplete="off"
                />
              </div>
              <div>
                <Label htmlFor="track-phone" className="mb-1.5 block text-sm font-medium">
                  Phone number
                </Label>
                <Input
                  id="track-phone"
                  type="tel"
                  placeholder="e.g. 0803 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <PackageSearch className="mr-2 h-4 w-4" />
                  Check status
                </>
              )}
            </Button>
          </form>

          {error && (
            <p
              role="status"
              className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          {result && (
            <div role="status" className="mt-6 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">
                    {result.orderNumber}
                  </div>
                  <div className="mt-1 font-display text-xl font-bold text-foreground">
                    {result.designName ?? "Custom pair"}
                  </div>
                </div>
                <Badge className="gap-1.5 whitespace-nowrap">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {result.statusLabel}
                </Badge>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {result.statusDetail}
              </p>

              <dl className="mt-4 grid gap-1 border-t border-border pt-4 text-sm sm:grid-cols-2">
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">Placed</dt>
                  <dd className="font-medium text-foreground">
                    {new Date(result.placedAt).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">Last update</dt>
                  <dd className="font-medium text-foreground">
                    {new Date(result.updatedAt).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <p className="mt-5 text-center text-xs text-muted-foreground">
            Can&apos;t find your reference?{" "}
            <a
              href={CONTACT.whatsappShortLink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground underline underline-offset-2"
            >
              Message Adjoa on WhatsApp
            </a>
          </p>
        </Card>
      </div>
    </section>
  );
}
