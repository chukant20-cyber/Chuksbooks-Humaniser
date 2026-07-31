"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, RotateCcw, Bot, User, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
  ts: number;
}

const QUICK_REPLIES = [
  "Show me what you have",
  "I need sandals for a wedding",
  "Office loafers under ₦75k",
  "Surprise me",
];

const GREETING: Message = {
  role: "assistant",
  content:
    "Hello and welcome to Feets by Adjoa! I'm Adjoa's design assistant. I'll ask a few quick questions and surface 3–5 designs from our catalogue that match what you're after.\n\nFirst — what kind of shoe are you in the mood for? Sandals, loafers, ankle boots, heeled sandals, sneakers, mules, oxfords, or knee-high boots?",
  ts: Date.now(),
};

export function StudioSection() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = { role: "user", content: trimmed, ts: Date.now() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();

      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            ts: Date.now(),
          },
        ]);
      }

      // Highlight matching designs in the catalogue above
      if (Array.isArray(data.matchedDesigns) && data.matchedDesigns.length > 0) {
        const ids = data.matchedDesigns.map((d: { id: string }) => d.id);
        window.dispatchEvent(
          new CustomEvent("fba:highlight-designs", { detail: ids })
        );
        toast({
          title: `${ids.length} designs highlighted`,
          description: "Scroll up to the catalogue to see your matches.",
        });
      }
    } catch (err) {
      console.error("Studio chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm having trouble reaching the studio right now — please try again in a moment, or scroll down to leave your details and Adjoa will reach out directly.",
          ts: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setMessages([GREETING]);
    window.dispatchEvent(
      new CustomEvent("fba:highlight-designs", { detail: [] })
    );
  };

  return (
    <section
      id="studio"
      className="scroll-mt-20 bg-background py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="mb-3 inline-flex items-center gap-2">
            <span className="h-px w-8 bg-accent" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Design studio
            </span>
            <span className="h-px w-8 bg-accent" />
          </div>
          <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl text-balance">
            Tell Adjoa what you want.
            <br />
            <span className="text-muted-foreground">She'll do the rest.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Our AI assistant asks five quick questions — shoe type, occasion,
            colour, budget, heel height — then highlights 3–5 catalogue matches
            you can lock in instantly. No more sample shuffle.
          </p>
        </div>

        <Card className="overflow-hidden border-border shadow-lg">
          {/* Chat header */}
          <div className="flex items-center justify-between border-b border-border bg-secondary/40 px-5 py-3">
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Bot className="h-4 w-4" />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-accent" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">
                  Adjoa · Design Assistant
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Online · usually replies instantly
                </div>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-muted-foreground">
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>

          {/* Chat scroll area */}
          <div
            ref={scrollRef}
            className="scrollbar-warm h-[460px] overflow-y-auto bg-grain px-4 py-5 sm:px-6"
          >
            <div className="flex flex-col gap-4">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-end gap-2",
                    m.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {m.role === "assistant" && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm",
                      m.role === "user"
                        ? "rounded-br-md bg-primary text-primary-foreground"
                        : "rounded-bl-md bg-card border border-border text-foreground"
                    )}
                  >
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                  {m.role === "user" && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
                      <User className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-end gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <div className="rounded-2xl rounded-bl-md border border-border bg-card px-4 py-3 shadow-sm">
                    <div className="flex gap-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:0ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:150ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick replies */}
          <div className="border-t border-border bg-card px-4 pt-3 sm:px-6">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              <Lightbulb className="h-3 w-3" />
              Quick start
            </div>
            <div className="flex flex-wrap gap-2 pb-3">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                  className="rounded-full border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-accent-foreground disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-border bg-card p-3 sm:p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your reply..."
              disabled={loading}
              className="flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              className="h-10 w-10 rounded-full"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Card>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          The assistant only recommends designs from our current catalogue. If
          you want something genuinely outside it, scroll down and Adjoa will
          personally quote you.
        </p>
      </div>
    </section>
  );
}
