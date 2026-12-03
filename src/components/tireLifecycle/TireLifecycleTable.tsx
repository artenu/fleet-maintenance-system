// src/components/tireLifecycle/TireLifecycleTable.tsx
import { Eye, Gavel, Filter, Calendar, Truck, Lock } from "lucide-react";
import {
  Card,
  Badge,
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
import { getTireCasingBadge } from "@/constants/tireInventory";
import {
  TIRE_LIFECYCLE_STATUS_FILTER_OPTIONS,
  getTireLifecycleStatusBadge,
} from "@/constants/tireLifecycle";
import type {
  TireLifecycleStatusFilter,
  TireLifecycleTableProps,
} from "@/types/TireLifecycleView";

/**
 * Tabel Pelacakan Historical Lengkap Setiap Unit Ban:
 * Pembelian -> Merk & Thn Pembuatan -> Pemakaian Awal -> Status Terakhir -> Status Akhir (Afkir/Dimusnahkan atau Dijual)
 */
export default function TireLifecycleTable({
  records,
  totalCount,
  searchTerm,
  onSearchTermChange,
  statusFilter,
  onStatusFilterChange,
  brandFilter,
  onBrandFilterChange,
  brandOptions,
  canViewFinancials,
  onSelectRecord,
  onOpenDisposalModal,
}: TireLifecycleTableProps) {
  const { canDisposeTire } = usePermissions();
  return (
    <Card className="space-y-4">
      {/* Toolbar Pencarian & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            Buku Paspor & Pelacakan Siklus Hidup Unit Ban
          </h3>
          <p className="text-xs text-slate-500">
            Menampilkan {records.length} dari {totalCount} unit ban terdaftar
            (aktif, gudang, afkir, &amp; disposal akhir)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-60">
            <SearchInput
              placeholder="Cari serial, merk, nopol, pembeli..."
              value={searchTerm}
              onChange={onSearchTermChange}
            />
          </div>

          <div className="w-56">
            <Select
              icon={Filter}
              value={statusFilter}
              onChange={(e) =>
                onStatusFilterChange(
                  e.target.value as TireLifecycleStatusFilter,
                )
              }
              options={TIRE_LIFECYCLE_STATUS_FILTER_OPTIONS}
            />
          </div>

          {brandOptions.length > 0 && (
            <div className="w-48">
              <Select
                value={brandFilter}
                onChange={(e) => onBrandFilterChange(e.target.value)}
                options={[
                  { value: "ALL", label: "Semua Merk Ban" },
                  ...brandOptions.map((b) => ({ value: b, label: b })),
                ]}
              />
            </div>
          )}
        </div>
      </div>

      {/* Tabel Data */}
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Serial (DOT) &amp; Pembelian</TableHead>
            <TableHead>Merk &amp; Thn Buat</TableHead>
            <TableHead>Pemakaian Awal</TableHead>
            <TableHead>Status Terakhir</TableHead>
            <TableHead>Status Akhir</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {records.length > 0 ? (
            records.map((rec) => (
              <TableRow key={rec.tireId}>
                {/* 1. Serial & Waktu Pembelian */}
                <TableCell>
                  <div className="space-y-0.5">
                    <span className="font-black text-slate-900 tracking-wide block">
                      {rec.serialNumber}
                    </span>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Calendar size={10} /> Beli: {rec.purchaseDate}
                    </span>
                  </div>
                </TableCell>

                {/* 2. Merk, Ukuran & Tahun Pembuatan */}
                <TableCell>
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-800 block">
                      {rec.brand}
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      {rec.size} • Thn Buat{" "}
                      <strong className="text-slate-700">
                        {rec.productionYear}
                      </strong>
                    </span>
                  </div>
                </TableCell>

                {/* 3. Nopol Pengguna Awal, Posisi Awal & Kondisi Awal */}
                <TableCell>
                  {rec.initialPlateNumber ? (
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1 text-xs font-bold text-slate-800">
                        <Truck size={11} className="text-blue-600 shrink-0" />
                        <span>{rec.initialPlateNumber}</span>
                        {rec.initialPosition && (
                          <Badge
                            variant="info"
                            className="text-[9px] py-0 px-1">
                            {rec.initialPosition}
                          </Badge>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 block">
                        Kondisi Awal:{" "}
                        <strong className="text-emerald-700">
                          {rec.initialPhysicalPercent ?? 100}%
                        </strong>
                      </span>
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">
                      Belum pernah dipasang
                    </span>
                  )}
                </TableCell>

                {/* 4. Status Terakhir */}
                <TableCell>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1">
                      {getTireLifecycleStatusBadge(rec.currentLocationStatus)}
                      {getTireCasingBadge(rec.currentRetreadStatus)}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {rec.currentPlateNumber ? (
                        <span>
                          Unit <strong>{rec.currentPlateNumber}</strong> (
                          {rec.currentPosition}) •{" "}
                        </span>
                      ) : null}
                      Fisik <strong>{rec.lastPhysicalPercent}%</strong> •{" "}
                      {rec.accumulatedKm.toLocaleString("id-ID")} KM • Tambal{" "}
                      <strong
                        className={
                          rec.totalPunctures >= 3 ? "text-rose-600" : ""
                        }>
                        {rec.totalPunctures}x
                      </strong>
                    </div>
                  </div>
                </TableCell>

                {/* 5. Status Akhir (Diafkirkan/Dimusnahkan atau Dijual) */}
                <TableCell>
                  {rec.finalDisposition === "SCRAPPED" ? (
                    <div className="space-y-0.5">
                      <Badge variant="danger">Diafkirkan / Dimusnahkan</Badge>
                      <span className="block text-[10px] text-slate-500">
                        Tgl: {rec.disposedAt || "-"}
                      </span>
                    </div>
                  ) : rec.finalDisposition === "SOLD" ? (
                    <div className="space-y-0.5">
                      <Badge variant="purple">Dijual</Badge>
                      <span className="block text-[10px] text-slate-700 font-semibold">
                        Pembeli: {rec.buyerName || "-"}
                      </span>
                      {canViewFinancials && rec.salePrice ? (
                        <span className="block text-[10px] font-bold text-emerald-700">
                          Rp {rec.salePrice.toLocaleString("id-ID")}
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">
                      Belum ditetapkan
                    </span>
                  )}
                </TableCell>

                {/* 6. Aksi Detail & Disposal */}
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={Eye}
                      onClick={() => onSelectRecord(rec)}
                      className="text-[11px]">
                      Timeline ({rec.events.length})
                    </Button>
                    {!rec.finalDisposition && canDisposeTire && (
                      <Button
                        variant={
                          rec.currentLocationStatus === "PENDING_DISPOSAL"
                            ? "danger"
                            : "outline"
                        }
                        size="sm"
                        icon={Gavel}
                        onClick={() => onOpenDisposalModal(rec)}
                        className="text-[11px]">
                        Status Akhir
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={6}
                className="py-12 text-center text-slate-400 italic">
                Tidak ada data unit ban yang cocok dengan filter pencarian.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {!canViewFinancials && (
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
          <Lock size={14} className="text-slate-400 shrink-0" />
          <p className="text-[11px]">
            <strong>Perlindungan Data Finansial (RBAC):</strong> Nominal harga
            beli dan harga penjualan limbah ban hanya ditampilkan untuk role
            Admin/Finance.
          </p>
        </div>
      )}
    </Card>
  );
}
