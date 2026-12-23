// src/constants/vehicleInspection/vehicleInspectionConstants.ts
import type { SegmentedOption } from "@/types/components/common/commonTypes";
import type {
  ToolDocStatus,
  ComponentConditionStatus,
  ToolDocItem,
  PhysicalCheckItem,
  BatteryCheckData,
} from "@/types/VehicleInspection";
import type { InspectionTab } from "@/types/VehicleInspection";
import { Wrench, Truck, SlidersHorizontal, Zap, Camera } from "lucide-react";

/**
 * Opsi tombol status kelengkapan Tools & Dokumen (Seksi 1)
 */
export const TOOL_DOC_STATUS_OPTIONS: SegmentedOption<ToolDocStatus>[] = [
  { value: "B", label: "Baik (B)", variant: "success" },
  { value: "R", label: "Rusak (R)", variant: "danger" },
  { value: "H", label: "Hilang (H)", variant: "danger" },
  { value: "T", label: "Tidak Ada (T)", variant: "secondary" },
];

/**
 * Opsi tombol status kondisi Fisik Komponen Body & Sasis (Seksi 2 & 3)
 */
export const COMPONENT_CONDITION_OPTIONS: SegmentedOption<ComponentConditionStatus>[] = [
  { value: "B", label: "Baik (B)", variant: "success" },
  { value: "RM", label: "Rusak Minor (RM)", variant: "warning" },
  { value: "RB", label: "Rusak Berat (RB)", variant: "danger" },
  { value: "H", label: "Hilang (H)", variant: "danger" },
];

/**
 * Daftar 14 item Tools, Perlengkapan, dan Dokumen Legalitas (Seksi 1); KIR untuk head dan sasis
 */
export const INITIAL_TOOL_DOC_ITEMS: ToolDocItem[] = [
  { id: "doc-stnk", name: "STNK Asli", hasExpiryDate: false, status: null },
  {
    id: "doc-kir-card",
    name: "Kartu Uji Berkala (KIR) Head",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "doc-kir-paper",
    name: "Kertas Hasil Uji KIR Head",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "doc-chassis-kir-card",
    name: "Kartu Uji Berkala (KIR) Sasis",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "doc-chassis-kir-paper",
    name: "Kertas Hasil Uji KIR Sasis",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "doc-stid",
    name: "Kartu STID Pelabuhan (Tanjung Priok)",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "tool-apar",
    name: "Tabung Pemadam (APAR)",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "tool-triangle",
    name: "Segitiga Pengaman Darurat",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "tool-wrench",
    name: "Kunci Roda Standar Truk",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "tool-jack",
    name: "Dongkrak Hidrolik Truk (20-30 Ton)",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "tool-helmet",
    name: "Helm Keselamatan Kerja (APD)",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "tool-vest",
    name: "Rompi Reflektor Safety",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "tool-ecu",
    name: "Modul Komputer ECU Truk",
    hasExpiryDate: false,
    status: null,
  },
  {
    id: "tool-audio",
    name: "Head Unit / Audio Tape Hino",
    hasExpiryDate: false,
    status: null,
  },
];

/**
 * Daftar 50 item pemeriksaan fisik body, kabin, lampu & sasis (Seksi 2)
 */
export const INITIAL_PHYSICAL_CHECK_ITEMS: PhysicalCheckItem[] = [
  // I. WAJAH DEPAN (FRONT - 5 Item)
  {
    id: "front-windshield",
    name: "Kaca Depan (Windshield)",
    section: "FRONT",
    status: null,
  },
  {
    id: "front-wiper",
    name: "Wiper & Tabung Air Washer",
    section: "FRONT",
    status: null,
  },
  {
    id: "front-grill",
    name: "Grill Depan & Lambang Hino",
    section: "FRONT",
    status: null,
  },
  {
    id: "front-bumper",
    name: "Bumper Depan & Lis Bumper",
    section: "FRONT",
    status: null,
  },
  {
    id: "front-sidemirror",
    name: "Kaca Spion Depan (Spion Bawah Trotoar)",
    section: "FRONT",
    status: null,
  },

  // II. SISI KANAN SUPIR 🇮🇩 (RIGHT_SIDE - 9 Item)
  {
    id: "r-door",
    name: "Pintu Kabin Kanan (Handle & Engsel)",
    section: "RIGHT_SIDE",
    status: null,
  },
  {
    id: "r-window",
    name: "Kaca Pintu Kanan & Regulator",
    section: "RIGHT_SIDE",
    status: null,
  },
  {
    id: "r-mirror-main",
    name: "Kaca Spion Utama Kanan",
    section: "RIGHT_SIDE",
    status: null,
  },
  {
    id: "r-mirror-convex",
    name: "Spion Cembung Tambahan Kanan",
    section: "RIGHT_SIDE",
    status: null,
  },
  {
    id: "r-footstep",
    name: "Footstep / Tangga Pijakan Kanan",
    section: "RIGHT_SIDE",
    status: null,
  },
  {
    id: "r-fender",
    name: "Fender & Spakbor Depan Kanan",
    section: "RIGHT_SIDE",
    status: null,
  },
  {
    id: "r-fueltank",
    name: "Tangki Bahan Bakar Solar & Bracket",
    section: "RIGHT_SIDE",
    status: null,
  },
  {
    id: "r-airtank",
    name: "Tabung Angin Rem Sisi Kanan",
    section: "RIGHT_SIDE",
    status: null,
  },
  {
    id: "r-guardrail",
    name: "Palang Pengaman Samping Kanan (Side Guard)",
    section: "RIGHT_SIDE",
    status: null,
  },

  // III. SISI KIRI PENUMPANG / KERNET (LEFT_SIDE - 9 Item)
  {
    id: "l-door",
    name: "Pintu Kabin Kiri (Handle & Engsel)",
    section: "LEFT_SIDE",
    status: null,
  },
  {
    id: "l-window",
    name: "Kaca Pintu Kiri & Regulator",
    section: "LEFT_SIDE",
    status: null,
  },
  {
    id: "l-mirror-main",
    name: "Kaca Spion Utama Kiri",
    section: "LEFT_SIDE",
    status: null,
  },
  {
    id: "l-mirror-convex",
    name: "Spion Cembung Tambahan Kiri",
    section: "LEFT_SIDE",
    status: null,
  },
  {
    id: "l-footstep",
    name: "Footstep / Tangga Pijakan Kiri",
    section: "LEFT_SIDE",
    status: null,
  },
  {
    id: "l-fender",
    name: "Fender & Spakbor Depan Kiri",
    section: "LEFT_SIDE",
    status: null,
  },
  {
    id: "l-airdryer",
    name: "Filter Air Dryer & Tabung Kiri",
    section: "LEFT_SIDE",
    status: null,
  },
  {
    id: "l-toolbox",
    name: "Kotak Box Perkakas Kiri",
    section: "LEFT_SIDE",
    status: null,
  },
  {
    id: "l-guardrail",
    name: "Palang Pengaman Samping Kiri (Side Guard)",
    section: "LEFT_SIDE",
    status: null,
  },

  // IV. INTERIOR KABIN KEMUDI (CABIN - 7 Item)
  {
    id: "cab-dashboard",
    name: "Dashboard & Panel Instrumen Spedometer",
    section: "CABIN",
    status: null,
  },
  {
    id: "cab-steering",
    name: "Roda Kemudi (Setir) & Klakson",
    section: "CABIN",
    status: null,
  },
  {
    id: "cab-pedals",
    name: "Pedal Gas, Rem, dan Kopling",
    section: "CABIN",
    status: null,
  },
  {
    id: "cab-shifter",
    name: "Tuas Persneling & Rem Tangan (Handbrake)",
    section: "CABIN",
    status: null,
  },
  {
    id: "cab-driverseat",
    name: "Kursi Supir (Jok) & Sabuk Pengaman (Seatbelt)",
    section: "CABIN",
    status: null,
  },
  {
    id: "cab-passengerseat",
    name: "Kursi Kernet & Ranjang Area Istirahat",
    section: "CABIN",
    status: null,
  },
  {
    id: "cab-rearwindow",
    name: "Kaca Dinding Belakang Kabin",
    section: "CABIN",
    status: null,
  },

  // V. SISTEM LAMPU-LAMPU (LIGHTS - 8 Item)
  {
    id: "light-head",
    name: "Lampu Utama Dekat & Jauh (Headlamp)",
    section: "LIGHTS",
    status: null,
  },
  {
    id: "light-fog",
    name: "Lampu Kabut Depan (Fog Lamp)",
    section: "LIGHTS",
    status: null,
  },
  {
    id: "light-turn-f",
    name: "Lampu Sein Depan (Kanan & Kiri)",
    section: "LIGHTS",
    status: null,
  },
  {
    id: "light-turn-r",
    name: "Lampu Sein Belakang (Kepala & Sasis)",
    section: "LIGHTS",
    status: null,
  },
  {
    id: "light-brake",
    name: "Lampu Rem Belakang (Kepala & Sasis)",
    section: "LIGHTS",
    status: null,
  },
  {
    id: "light-reverse",
    name: "Lampu Mundur & Buzzer Alarm Mundur",
    section: "LIGHTS",
    status: null,
  },
  {
    id: "light-interior",
    name: "Lampu Plafon / Interior Kabin",
    section: "LIGHTS",
    status: null,
  },
  {
    id: "light-rotary",
    name: "Lampu Hazard / Lampu Rotary Atap",
    section: "LIGHTS",
    status: null,
  },

  // VI. BODY SASIS, LANDING GEAR & PIN LOCK (CHASSIS - 12 Item)
  {
    id: "ch-5thwheel",
    name: "Meja Coupler 5th Wheel & Tuas Rilis",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-kingpin",
    name: "Kingpin Sasis Trailer",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-frame",
    name: "Rangka Balok Utama Sasis (Main Beam)",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-landinggear",
    name: "Kaki Penyangga Sasis (Landing Gear Kanan & Kiri)",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-landinghandle",
    name: "Engkol / Tuas Pemutar Landing Gear",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-pin-front",
    name: "Pin Lock Kontainer Depan (Kanan & Kiri)",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-pin-rear",
    name: "Pin Lock Kontainer Belakang (Kanan & Kiri)",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-pin-mid",
    name: "Pin Lock Kontainer Tengah (Khusus Sasis 40ft)",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-mudguard",
    name: "Spakbor & Karpet Lumpur Sasis (Mud Guard)",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-spiralhose",
    name: "Selang Spiral Angin Rem & Kabel Socket Trailer",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-bumper",
    name: "Bumper Belakang Sasis & Stiker Reflektor",
    section: "CHASSIS",
    status: null,
  },
  {
    id: "ch-fuelcap",
    name: "Tutup Tangki Solar (Kencang & Anti-Bocor)",
    section: "CHASSIS",
    status: null,
  },
];

/**
 * Data awal pemeriksaan aki unit (Seksi 3)
 */
export const DEFAULT_BATTERY_CHECK: BatteryCheckData = {
  battery1: {
    brand: "",
    serialNumber: "",
    condition: null,
    notes: "",
  },
  battery2: {
    brand: "",
    serialNumber: "",
    condition: null,
    notes: "",
  },
  caseLockedWithChain: null,
  notes: "",
};

/**
 * Pilihan lokasi pool & depo standar PT ALN
 */
export const DEFAULT_INSPECTION_LOCATIONS = [
  "Pool Utama Cakung (Jakarta Timur)",
  "Pool Marunda Logistik (Jakarta Utara)",
  "Depo Tanjung Priok (Dermaga)",
  "Pool Transit Cikarang Dry Port",
];

/**
 * TABS Constants Inspection Surveyor
 */
export const INSPECTION_TABS: Array<{
  id: InspectionTab;
  label: string;
  icon: typeof Truck;
  step: number;
}> = [
  { id: "HEADER", label: "Identitas Unit", icon: Truck, step: 1 },
  { id: "TOOLS", label: "Tools & Dokumen", icon: Wrench, step: 2 },
  { id: "PHYSICAL", label: "50 Item Fisik", icon: SlidersHorizontal, step: 3 },
  { id: "BATTERY", label: "Cek Aki 24V", icon: Zap, step: 4 },
  { id: "CONFIRMATION", label: "Foto & BAP", icon: Camera, step: 5 },
];
