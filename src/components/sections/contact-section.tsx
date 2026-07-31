"use client";

import { useState } from "react";
import {
  MapPin,
  Phone,
  MessageCircle,
  Instagram,
  Clock,
  Send,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CONTACT, buildWhatsAppLink } from "@/lib/contact";

export function ContactSection() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !message) {
      toast({
        title: "All fields are required",
        description: "So Adjoa can reach you back.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    // Simulate send (real impl would POST to /api/contact)
    await new Promise((r) => setTimeout(r, 700));
    setSubmitting(false);
    toast({
      title: "Message sent",
      description: "Adjoa will reply on WhatsApp within 24 hours.",
    });
    setName("");
    setPhone("");
    setMessage("");
  };

  const whatsappHref = buildWhatsAppLink(
    "Hi Adjoa, I'd like to ask about bespoke footwear."
  );

  return (
    <section
      id="contact"
      className="scroll-mt-20 border-t border-border bg-background py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left: info */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-8 bg-accent" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                Talk to Adjoa directly
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl text-balance">
              The AI is fast.
              <br />
              <span className="text-muted-foreground">
                Adjoa is the human touch.
              </span>
            </h2>
            <p className="mt-4 max-w-prose text-base leading-relaxed text-muted-foreground">
              If you want something genuinely outside the catalogue, or you'd
              rather just talk to a person, reach out on any of these channels.
              Adjoa replies on WhatsApp fastest.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <ContactCard
                icon={MessageCircle}
                title="WhatsApp"
                value={CONTACT.whatsappDisplay}
                href={whatsappHref}
                cta="Open chat"
              />
              <ContactCard
                icon={Instagram}
                title="Instagram"
                value={`@${CONTACT.instagramHandle}`}
                href={CONTACT.instagramUrl}
                cta="View profile"
              />
              <ContactCard
                icon={Phone}
                title="Call"
                value={CONTACT.phoneDisplay}
                href={`tel:${CONTACT.phoneTel}`}
                cta="Call now"
              />
              <ContactCard
                icon={MapPin}
                title="Workshop"
                value={CONTACT.workshopLocation}
                href="#"
                cta="By appointment only"
              />
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-secondary/40 p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="text-sm text-muted-foreground">
                <div className="font-medium text-foreground">
                  Workshop hours
                </div>
                {CONTACT.workshopHours}. Orders submitted outside hours are queued and answered
                the next working day.
              </div>
            </div>
          </div>

          {/* Right: form */}
          <Card className="p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-foreground">
              Send a message
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Prefer email-style? Drop your message here. Adjoa will reply on
              WhatsApp.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="c-name" className="mb-1.5 block text-sm font-medium">
                  Your name
                </Label>
                <Input
                  id="c-name"
                  placeholder="e.g. Tunde Bakare"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="c-phone" className="mb-1.5 block text-sm font-medium">
                  WhatsApp number
                </Label>
                <Input
                  id="c-phone"
                  placeholder="+234 803 000 0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="c-msg" className="mb-1.5 block text-sm font-medium">
                  Your message
                </Label>
                <Textarea
                  id="c-msg"
                  rows={5}
                  placeholder="Tell Adjoa what you're after — shoe type, occasion, anything specific."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Send message
                  </>
                )}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </section>
  );
}

function ContactCard({
  icon: Icon,
  title,
  value,
  href,
  cta,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  value: string;
  href: string;
  cta: string;
}) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className="group rounded-2xl border border-border bg-card p-4 transition-all hover:border-accent/40 hover:shadow-md"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            {title}
          </div>
          <div className="truncate text-sm font-semibold text-foreground">
            {value}
          </div>
        </div>
      </div>
      <div className="mt-2 text-xs font-medium text-accent opacity-0 transition-opacity group-hover:opacity-100">
        {cta} →
      </div>
    </a>
  );
}
