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
  uploadedUrl?: string;     // relative URL e.g. /uploads/orders/xxx.jpg
  uploadedAbsoluteUrl?: string; // absolute URL for sharing in messages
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
  submitOrder: () => string;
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

      submitOrder: () => {
        const orderNumber =
          "FBA-" +
          Date.now().toString(36).toUpperCase().slice(-6) +
          "-" +
          Math.floor(Math.random() * 1000)
            .toString(36)
            .toUpperCase()
            .padStart(2, "0");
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
        return orderNumber;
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
