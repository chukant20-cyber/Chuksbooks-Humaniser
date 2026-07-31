"use client";

import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { HeroSection } from "@/components/sections/hero-section";
import { HowItWorksSection } from "@/components/sections/how-it-works-section";
import { StorySection } from "@/components/sections/story-section";
import { CatalogueSection } from "@/components/sections/catalogue-section";
import { StudioSection } from "@/components/sections/studio-section";
import { SizingSection } from "@/components/sections/sizing-section";
import { OrderSection } from "@/components/sections/order-section";
import { ContactSection } from "@/components/sections/contact-section";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { useAdminAuth } from "@/lib/admin-auth";

export default function Home() {
  const [adminMode, setAdminMode] = useState(false);
  const isAuthenticated = useAdminAuth((s) => s.isAuthenticated);

  // Check URL hash on mount + whenever it changes
  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      setAdminMode(hash === "#admin" || params.has("admin"));
    };
    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => window.removeEventListener("hashchange", checkHash);
  }, []);

  // === ADMIN MODE ===
  if (adminMode) {
    if (isAuthenticated) {
      return <AdminDashboard />;
    }
    return <AdminLogin onBack={() => (window.location.hash = "")} />;
  }

  // === STOREFRONT (default) ===
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <StorySection />
        <CatalogueSection />
        <StudioSection />
        <SizingSection />
        <OrderSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </div>
  );
}
