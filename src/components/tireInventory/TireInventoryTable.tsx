// src/components/tireInventory/TireInventoryTable.tsx
import type {
  TireInventoryTableProps,
  RetreadFilterType,
} from "@/types/TireInventoryView/TireInventoryViewTypes";

// 🧱 Komponen Reusable Design System
import {
  Card,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/common";
import { SearchInput, Select } from "@/components/forms";
import { usePermissions } from "@/hooks/auth";
import {
  TIRE_INVENTORY_FILTER_OPTIONS,
  getTireCasingBadge,
} from "@/constants/tireInventory";
import { calculateTireExpiryInfo } from "@/utils/tireManagement/tireCalculations";

import {
  Filter,
  CheckCircle2,
  Warehouse,
  Clock,
  Lock,
  Flame,
  RefreshCw,
  Eye,
  Gavel,
} from "lucide-react";

/**
 * Komponen Tabel Master Stok & Gudang Ban Pool
 * Terintegrasi dengan penerimaan selesai vulkanisir, paspor timeline lifecycle, dan status akhir Afkir.
 */
export default function TireInventoryTable({
  filteredTires,
  totalWarehouseTires,
  searchTerm,
  onSearchTermChange,
  retreadFilter,
  onRetreadFilterChange,
  selectedBrand,
  onSelectedBrandChange,
  brandList,
  canViewFinancials,
  lifecycleRecords = [],
  onSelectLifecycle,
  onOpenDisposal,
  onReturnFromRetread,
}: TireInventoryTableProps) {
  const { canCompleteRetread, canDisposeTire } = usePermissions();
  return (
    <Card className="space-y-4">
      {/* Toolbar Pencarian & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            Pencatatan Stok, Vulkanisir, &amp; Area Afkir Gudang Pool
          </h3>
          <p className="text-xs text-slate-500">
            Menampilkan {filteredTires.length} unit tercatat (
            {totalWarehouseTires} ban siap pasang di rak gudang)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input Reusable */}
          <div className="w-56">
            <SearchInput
              placeholder="Cari serial, merk, ukuran..."
              value={searchTerm}
              onChange={onSearchTermChange}
            />
          </div>

          {/* Filter Casing Reusable Select */}
          <div className="w-48">
            <Select
              icon={Filter}
              value={retreadFilter}
              onChange={(e) =>
                onRetreadFilterChange(e.target.value as RetreadFilterType)
              }
              options={TIRE_INVENTORY_FILTER_OPTIONS}
            />
          </div>

          {/* Filter Merk Reusable Select */}
          {brandList.length > 0 && (
            <div className="w-44">
              <Select
                value={selectedBrand}
                onChange={(e) => onSelectedBrandChange(e.target.value)}
                options={[
                  { value: "ALL", label: "Semua Merk" },
                  ...brandList.map((brand) => ({
                    value: brand,
                    label: brand,
                  })),
                ]}
              />
            </div>
          )}
        </div>
      </div>

      {/* Reusable Design System Table */}
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Nomor Seri (DOT)</TableHead>
            <TableHead>Merk & Tipe</TableHead>
            <TableHead>Ukuran</TableHead>
            <TableHead>Siklus Casing</TableHead>
            <TableHead>Kondisi Fisik</TableHead>
            <TableHead>Status Lokasi</TableHead>
            <TableHead>Tanggal Masuk</TableHead>
            {canViewFinancials && (
              <TableHead className="text-right">Harga Beli</TableHead>
            )}
            <TableHead className="text-right">Aksi Gudang</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {filteredTires.length > 0 ? (
            filteredTires.map((t) => {
              const lifecycleMatch = lifecycleRecords.find(
                (r) => r.tireId === t.id,
              );
              const isAfkir =
                t.currentPosition === "AFKIR" || t.retreadStatus === "AFKIR";
              const isVulkanisir = t.currentPosition === "VULKANISIR";

              return (
                <TableRow key={t.id}>
                  <TableCell className="font-black text-slate-900 tracking-wide">
                    {t.serialNumber}
                  </TableCell>
                  <TableCell className="font-semibold text-slate-700">
                    {t.brand}
                  </TableCell>
                  <TableCell className="text-slate-600">{t.size}</TableCell>
                  <TableCell>{getTireCasingBadge(t.retreadStatus)}</TableCell>
                  <TableCell className="font-black text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      <span>{t.lastInspectionPercent}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {isAfkir ? (
                      <div className="space-y-0.5">
                        <span className="inline-flex items-center gap-1 font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 text-[11px]">
                          <Flame size={12} />
                          Area Afkir / Scrap
                        </span>
                        {t.disposalReason && (
                          <span className="block text-[10px] text-rose-600 max-w-[200px] truncate">
                            {t.disposalReason}
                          </span>
                        )}
                      </div>
                    ) : isVulkanisir ? (
                      <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 text-[11px]">
                        <RefreshCw size={12} />
                        Proses Vulkanisir
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 text-[11px]">
                        <Warehouse size={12} />
                        {t.currentPosition} (Siap Pakai)
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-slate-500 font-medium">
                    <div className="space-y-0.5 text-[11px]">
                      <div className="flex items-center gap-1">
                        <Clock size={11} className="text-slate-400" />
                        <span>
                          {t.warehouseEntryDate || t.lastInspectionDate || "-"}
                        </span>
                      </div>
                      {(() => {
                        const exp = calculateTireExpiryInfo(t);
                        if (!exp.expiryDate) {
                          return null;
                        }
                        return (
                          <span
                            className={`block text-[10px] font-bold ${
                              exp.isExpired
                                ? "text-rose-600"
                                : exp.isExpiringSoon
                                  ? "text-amber-600"
                                  : "text-slate-400"
                            }`}>
                            Exp (5 Thn): {exp.expiryDate}
                          </span>
                        );
                      })()}
                    </div>
                  </TableCell>
                  {canViewFinancials && (
                    <TableCell className="text-right font-black text-slate-900">
                      {t.purchasePrice
                        ? `Rp ${t.purchasePrice.toLocaleString("id-ID")}`
                        : "-"}
                    </TableCell>
                  )}
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {isVulkanisir &&
                        onReturnFromRetread &&
                        canCompleteRetread && (
                          <Button
                            size="sm"
                            variant="outline"
                            icon={RefreshCw}
                            onClick={() => onReturnFromRetread(t.id)}
                            className="text-[11px] border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
                            Selesai Retread
                          </Button>
                        )}
                      {isAfkir &&
                        lifecycleMatch &&
                        onOpenDisposal &&
                        canDisposeTire && (
                          <Button
                            size="sm"
                            variant="danger"
                            icon={Gavel}
                            onClick={() => onOpenDisposal(lifecycleMatch)}
                            className="text-[11px]">
                            Status Akhir
                          </Button>
                        )}
                      {lifecycleMatch && onSelectLifecycle && (
                        <Button
                          size="sm"
                          variant="outline"
                          icon={Eye}
                          onClick={() => onSelectLifecycle(lifecycleMatch)}
                          className="text-[11px]">
                          Timeline
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell
                colSpan={canViewFinancials ? 9 : 8}
                className="py-10 text-center text-slate-400 italic">
                Tidak ada ban gudang yang cocok dengan kriteria pencarian /
                filter.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Catatan Privasi RBAC untuk Non-Admin */}
      {!canViewFinancials && (
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
          <Lock size={14} className="text-slate-400 shrink-0" />
          <p className="text-[11px]">
            <strong>Perlindungan Data Finansial (RBAC):</strong> Kolom harga
            beli dan biaya jasa disembunyikan untuk role selain Admin/Finance
            sesuai SOP PT ALN.
          </p>
        </div>
      )}
    </Card>
  );
}
