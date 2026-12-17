// src/utils/dashboard/fleetTruckText/toneText.ts
// Bentuk teks + warna yang dipakai semua sel & kartu

export type TextTone = "default" | "muted" | "warning" | "danger";

export interface ToneText {
  text: string;
  tone: TextTone;
}

export const TEXT_TONE_CLASSES: Record<TextTone, string> = {
  default: "text-slate-700",
  muted: "text-slate-400",
  warning: "text-amber-700",
  danger: "text-red-700",
};
