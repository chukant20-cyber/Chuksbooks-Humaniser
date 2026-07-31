"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ShoeDesign } from "@/lib/catalogue";

export interface DesignPreferences {
  shoeType: string;
  occasion: string;
  colour: string;
  budget: string;
  material: string;
  heelHeight: string;
  notes: string;
}

export interface CustomizationRequest {
  colourSwap?: string;
  strapStyle?: string;
  soleType?: string;
  materialSwap?: string;
  extraNotes?: string;
}

export interface FootMeasurement {
  fileName?: string;
  fileSize?: number;
  referenceObject?: string;
  estimatedSizeEu?: number;
  uploadedAt?: string;
  // After upload to /api/uploads, these are populated:
  uploadedFilename?: string; // stored name under DATA_DIR/uploads/orders
  uploadedUrl?: string;      // signed path, e.g. /api/uploads/xxx.jpg?sig=…
}

export interface OrderSummary {
  customerName: string;
  customerPhone: string;
  customerCity: string;
  selectedDesign?: ShoeDesign;
  preferences: DesignPreferences;
  customization: CustomizationRequest;
  footMeasurement: FootMeasurement;
  orderNumber?: string;
  submittedAt?: string;
  status: "draft" | "submitted";
}

interface OrderStore {
  preferences: DesignPreferences;
  customization: CustomizationRequest;
  footMeasurement: FootMeasurement;
  selectedDesign?: ShoeDesign;
  order: Partial<OrderSummary>;
  setPreferences: (p: Partial<DesignPreferences>) => void;
  setCustomization: (c: Partial<CustomizationRequest>) => void;
  setFootMeasurement: (f: Partial<FootMeasurement>) => void;
  selectDesign: (d: ShoeDesign) => void;
  setCustomer: (c: Partial<OrderSummary>) => void;
  /** Record the order number the server assigned when it saved the order. */
  submitOrder: (orderNumber: string) => void;
  resetOrder: () => void;
}

const defaultPreferences: DesignPreferences = {
  shoeType: "",
  occasion: "",
  colour: "",
  budget: "",
  material: "",
  heelHeight: "",
  notes: "",
};

const defaultCustomization: CustomizationRequest = {
  colourSwap: "",
  strapStyle: "",
  soleType: "",
  materialSwap: "",
  extraNotes: "",
};

const defaultFootMeasurement: FootMeasurement = {};

export const useOrderStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      preferences: defaultPreferences,
      customization: defaultCustomization,
      footMeasurement: defaultFootMeasurement,
      selectedDesign: undefined,
      order: { status: "draft" },

      setPreferences: (p) =>
        set((s) => ({ preferences: { ...s.preferences, ...p } })),

      setCustomization: (c) =>
        set((s) => ({ customization: { ...s.customization, ...c } })),

      setFootMeasurement: (f) =>
        set((s) => ({
          footMeasurement: { ...s.footMeasurement, ...f },
        })),

      selectDesign: (d) => set({ selectedDesign: d }),

      setCustomer: (c) =>
        set((s) => ({ order: { ...s.order, ...c } })),

      // The server is the only place an order number is minted — generating
      // one here too produced a reference that matched nothing in the database.
      submitOrder: (orderNumber) => {
        set((s) => ({
          order: {
            ...s.order,
            selectedDesign: s.selectedDesign,
            preferences: s.preferences,
            customization: s.customization,
            footMeasurement: s.footMeasurement,
            orderNumber,
            submittedAt: new Date().toISOString(),
            status: "submitted",
          },
        }));
      },

      resetOrder: () =>
        set({
          preferences: defaultPreferences,
          customization: defaultCustomization,
          footMeasurement: defaultFootMeasurement,
          selectedDesign: undefined,
          order: { status: "draft" },
        }),
    }),
    {
      name: "fba-order-store",
      partialize: (s) => ({
        preferences: s.preferences,
        customization: s.customization,
        footMeasurement: s.footMeasurement,
        selectedDesign: s.selectedDesign,
        order: s.order,
      }),
    }
  )
);
