// src/components/vehicleInspection/InspectionHeaderCard.tsx
import { getChassisTypeLabel } from "@/constants/truck";
import { Truck, UserCheck, Database } from "lucide-react";
import { Card, Badge } from "@/components/common";
import { FormInput, NumberInput, Select } from "@/components/forms";
import { DEFAULT_INSPECTION_LOCATIONS } from "@/constants/vehicleInspection";
import type { VehicleInspectionHeader } from "@/types/VehicleInspection";
import { formatInspector } from "@/utils/vehicleInspection";

interface InspectionHeaderCardProps {
  header: VehicleInspectionHeader;
  truckOptions: Array<{ value: string; label: string; subLabel?: string }>;
  onSelectTruck: (unitCode: string) => void;
  onChangeHeader: (patch: Partial<VehicleInspectionHeader>) => void;
  /** Mode revisi: unit BAP tidak bisa diganti */
  isUnitLocked?: boolean;
}

export default function InspectionHeaderCard({
  header,
  truckOptions,
  onSelectTruck,
  onChangeHeader,
  isUnitLocked = false,
}: InspectionHeaderCardProps) {
  const hasChassis = Boolean(header.chassisCode);
  const inspector = formatInspector(header.inspectorName, header.inspectorNik);
  return (
    <Card className="space-y-4">
      {/* Title Bar & PIC Info */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-xl bg-blue-600 text-white shadow-xs">
            <Truck size={18} />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">
              Formulir Pengecekan Fisik Unit Truk & Sasis
            </h3>
          </div>
        </div>

        {/* Badge Gabungan Mekanik = Surveyor */}
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs text-emerald-900 shadow-2xs">
          <UserCheck size={14} className="text-emerald-600 shrink-0" />
          <span>
            Petugas Pemeriksa: <strong>{inspector}</strong>
          </span>
          <Badge variant="success" className="text-[9px]">
            Mekanik & Surveyor
          </Badge>
        </div>
      </div>

      {/* Grid Formulir Identitas Truk */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        {/* 1. Pilih Unit Truk (Dropdown Database) */}
        <div className="sm:col-span-2">
          <Select
            label="Pilih Unit Truk (Database Armada)"
            icon={Database}
            value={header.unitCode}
            onChange={(e) => onSelectTruck(e.target.value)}
            options={truckOptions}
            disabled={isUnitLocked}
            helperText={
              isUnitLocked
                ? "Unit BAP yang direvisi tidak bisa diganti"
                : "Auto-detect data unit, sasis aktif, dan supir batangan dari database"
            }
            required
          />
        </div>

        <div className="sm:col-span-2">
          <Select
            label="Lokasi Pool / Depo Pengecekan"
            value={header.location}
            onChange={(e) => onChangeHeader({ location: e.target.value })}
            options={DEFAULT_INSPECTION_LOCATIONS.map((loc) => ({
              value: loc,
              label: loc,
            }))}
            required
          />
        </div>

        {/* 3. Nomor Lambung (Auto - Disabled) */}
        <FormInput
          label="Nomor Lambung (Kode Head)"
          value={header.unitCode}
          disabled
          helperText="Auto-fill dari database"
        />

        {/* 4. Kode Sasis Trailer (Auto - Disabled) */}
        <FormInput
          label="Kode Sasis Trailer (Aktif)"
          value={header.chassisCode || "Tanpa sasis (bobtail)"}
          disabled
          helperText="Sinkron dari perangkaian sasis"
        />

        {/* 5 & 6. Spesifikasi sasis aktif (dari master sasis) */}
        <FormInput
          label="Panjang Sasis"
          value={hasChassis ? header.chassisLengthCategory : "-"}
          disabled
        />
        <FormInput
          label="Konfigurasi Gandar"
          value={hasChassis ? getChassisTypeLabel(header.chassisType) : "-"}
          disabled
        />

        {/* 7. Odometer Aktual */}
        <NumberInput
          label="Odometer Fisik Aktual (KM)"
          value={header.odometer}
          onChange={(val) => onChangeHeader({ odometer: val })}
          suffixText="KM"
          helperText="Sesuaikan dengan angka di dashboard truk"
        />

        {/* 8. Nama Pengemudi (Auto dari Supir Batangan) */}
        <FormInput
          label="Nama Pengemudi (Supir)"
          value={header.driverName}
          onChange={(e) => onChangeHeader({ driverName: e.target.value })}
          placeholder="Nama supir yang membawa unit"
        />

        {/* 10. Jam / Waktu Inspeksi (Input Surveyor) */}
        <FormInput
          label="Waktu / Jam Inspeksi"
          type="time"
          value={header.inspectionTime}
          onChange={(e) => onChangeHeader({ inspectionTime: e.target.value })}
          helperText="Jam pelaksanaan inspeksi unit (WIB)"
          required
        />

        {/* 11. Petugas Mekanik / Surveyor (Auto-Auth & Disabled) */}
        <div className="sm:col-span-2 md:col-span-4">
          <FormInput
            label="Petugas Pemeriksa (Mekanik = Surveyor)"
            value={inspector}
            disabled
            helperText="Diambil dari akun yang login"
          />
        </div>
      </div>
    </Card>
  );
}
