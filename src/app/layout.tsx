import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { SITE_URL } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  // Without this, Next can't turn the OG/Twitter image into the absolute URL
  // that WhatsApp and Instagram require to render a link preview.
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: "Feets by Adjoa — Bespoke Footwear from Port Harcourt",
  description:
    "Handcrafted bespoke footwear by Adjoa Faith in Port Harcourt, Rivers State, Nigeria. Design your perfect pair with our AI-assisted studio, browse our catalogue, and order custom-fit shoes made just for you.",
  keywords: [
    "bespoke footwear",
    "custom shoes",
    "Port Harcourt",
    "Nigeria",
    "handcrafted shoes",
    "Adjoa Faith",
    "Feets by Adjoa",
    "African footwear",
    "leather sandals",
    "custom boots",
  ],
  authors: [{ name: "Adjoa Faith" }],
  openGraph: {
    title: "Feets by Adjoa — Bespoke Footwear from Port Harcourt",
    description:
      "Handcrafted bespoke footwear designed with you, made for you. AI-assisted design studio in Port Harcourt, Nigeria.",
    siteName: "Feets by Adjoa",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Feets by Adjoa — Bespoke Footwear",
    description:
      "Handcrafted bespoke footwear designed with you, made for you.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
