"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Upload, FileImage, X, Ruler, Info, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SIZE_CHART } from "@/lib/catalogue";
import { useOrderStore } from "@/lib/order-store";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const REFERENCE_OBJECTS = [
  { id: "a4", label: "A4 paper (210 × 297mm)" },
  { id: "naira100", label: "₦100 note (151 × 78mm)" },
  { id: "idcard", label: "ID card (85.6 × 54mm)" },
  { id: "coin", label: "₦5 coin (24mm diameter)" },
];

const STEP_TIPS = [
  "Place the reference object flat on the floor next to your bare foot.",
  "Stand with your full weight on the foot — that's when it's longest.",
  "Shoot from directly above, framing both the foot and the reference object.",
  "Make sure the whole foot is in the frame, heel to longest toe.",
  "Good light helps. Avoid shadows across the foot.",
];

export function SizingSection() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [reference, setReference] = useState<string>("");
  const [estimatedSize, setEstimatedSize] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setFootMeasurement } = useOrderStore();
  const { toast } = useToast();

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Image only, please",
        description: "Upload a photo of your foot (JPG, PNG, HEIC).",
        variant: "destructive",
      });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast({
        title: "Photo is too large",
        description: "Please keep the file under 8MB.",
        variant: "destructive",
      });
      return;
    }

    setFileName(file.name);
    setFileSize(file.size);
    setUploading(true);

    // Show local preview immediately
    const previewUrl = URL.createObjectURL(file);
    setUploadedPreviewUrl(previewUrl);

    // Optimistic local state — final URL comes from server
    setFootMeasurement({
      fileName: file.name,
      fileSize: file.size,
      referenceObject: reference,
      uploadedAt: new Date().toISOString(),
    });

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
      const data = await res.json();

      // Persist the server URL — this is what gets attached to the order
      setFootMeasurement({
        fileName: file.name,
        fileSize: file.size,
        referenceObject: reference,
        uploadedAt: new Date().toISOString(),
        uploadedUrl: data.publicUrl,
        uploadedAbsoluteUrl: data.absoluteUrl,
      });

      toast({
        title: "Photo uploaded",
        description: "It'll be attached to your order automatically.",
      });
    } catch (err) {
      console.error("Upload error:", err);
      toast({
        title: "Upload failed",
        description:
          "We couldn't upload your photo. You can still submit your order — Adjoa will request the photo via WhatsApp.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const clearFile = () => {
    setFileName(null);
    setFileSize(null);
    setUploadedPreviewUrl(null);
    setFootMeasurement({
      fileName: undefined,
      fileSize: undefined,
      referenceObject: reference,
      uploadedUrl: undefined,
      uploadedAbsoluteUrl: undefined,
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <section
      id="sizing"
      className="scroll-mt-20 border-y border-border bg-secondary/30 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="mb-3 inline-flex items-center gap-2">
            <span className="h-px w-8 bg-accent" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Find your size
            </span>
            <span className="h-px w-8 bg-accent" />
          </div>
          <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl text-balance">
            One photo. No wrong-size lottery.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            No 3D scanner required. A single photo of your foot against a
            reference object, plus a size chart, gets us close enough to start.
            Adjoa confirms the final fit before production.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upload card */}
          <Card className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <Upload className="h-5 w-5 text-accent" />
              <h3 className="font-display text-lg font-semibold text-foreground">
                Upload your foot photo
              </h3>
            </div>

            {/* Reference selector */}
            <div className="mb-4">
              <Label className="mb-1.5 block text-sm font-medium">
                What reference object is in the photo?
              </Label>
              <Select
                value={reference}
                onValueChange={(v) => {
                  setReference(v);
                  setFootMeasurement({ referenceObject: v });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pick your reference object" />
                </SelectTrigger>
                <SelectContent>
                  {REFERENCE_OBJECTS.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="mt-1.5 text-xs text-muted-foreground">
                We use this to estimate scale from the photo.
              </p>
            </div>

            {/* Dropzone */}
            {!fileName ? (
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-secondary/40 p-8 text-center transition-colors",
                  "hover:border-accent/50 hover:bg-accent/5"
                )}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <FileImage className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">
                    Drop a photo here, or click to browse
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    JPG, PNG, or HEIC · up to 8MB
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={onInputChange}
                />
              </label>
            ) : (
              <div className="rounded-2xl border border-border bg-secondary/40 p-4">
                <div className="flex items-center gap-3">
                  {uploadedPreviewUrl ? (
                    <img
                      src={uploadedPreviewUrl}
                      alt="Foot photo preview"
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm font-medium text-foreground">
                      {fileName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {fileSize ? `${(fileSize / 1024).toFixed(0)} KB` : ""}
                      {reference ? ` · ${REFERENCE_OBJECTS.find((r) => r.id === reference)?.label}` : ""}
                      {uploading ? " · uploading..." : " · uploaded"}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={clearFile}
                    aria-label="Remove photo"
                    disabled={uploading}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Estimated size */}
            <div className="mt-4">
              <Label className="mb-1.5 block text-sm font-medium">
                Estimated EU size (optional)
              </Label>
              <Select
                value={estimatedSize}
                onValueChange={(v) => {
                  setEstimatedSize(v);
                  setFootMeasurement({ estimatedSizeEu: Number(v) });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pick your usual EU size, if you know it" />
                </SelectTrigger>
                <SelectContent>
                  {SIZE_CHART.map((s) => (
                    <SelectItem key={s.eu} value={String(s.eu)}>
                      EU {s.eu} · UK {s.uk} · US {s.us} · {s.cm}cm
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </Card>

          {/* How-to + chart */}
          <div className="flex flex-col gap-6">
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <Info className="h-5 w-5 text-accent" />
                <h3 className="font-display text-lg font-semibold text-foreground">
                  How to take the photo
                </h3>
              </div>
              <ol className="space-y-3">
                {STEP_TIPS.map((tip, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-bold text-accent">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed text-muted-foreground">
                      {tip}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-border bg-secondary/40 px-5 py-3">
                <div className="flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-accent" />
                  <h3 className="font-display text-base font-semibold text-foreground">
                    Size chart
                  </h3>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  EU · UK · US · cm
                </Badge>
              </div>
              <div className="overflow-x-auto scrollbar-warm">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="px-4 py-2 text-left font-medium">EU</th>
                      <th className="px-4 py-2 text-left font-medium">UK</th>
                      <th className="px-4 py-2 text-left font-medium">US</th>
                      <th className="px-4 py-2 text-right font-medium">Foot (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SIZE_CHART.map((s, i) => (
                      <tr
                        key={s.eu}
                        className={cn(
                          "border-b border-border/50 last:border-0",
                          estimatedSize === String(s.eu) && "bg-accent/10"
                        )}
                      >
                        <td className="px-4 py-2 font-semibold text-foreground">{s.eu}</td>
                        <td className="px-4 py-2 text-muted-foreground">{s.uk}</td>
                        <td className="px-4 py-2 text-muted-foreground">{s.us}</td>
                        <td className="px-4 py-2 text-right text-muted-foreground">{s.cm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
