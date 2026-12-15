// src/components/purchasing/TireSalesPanel.tsx
import { useState } from "react";
import {
  Badge,
  Button,
  DataStatus,
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/common";
import { usePermissions } from "@/hooks/auth";
import { useTiresByStatusQuery } from "@/hooks/queries";
import type { TireDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { formatRupiah } from "@/utils/sparepart";
import TireSaleModal from "./TireSaleModal";

const MAX_SOLD_ROWS = 20;

/** Yang diajukan gudang / mekanik untuk dijual tampil paling atas */
const requestedFirst = (a: TireDto, b: TireDto): number =>
  Number(Boolean(b.saleRequestedAt)) - Number(Boolean(a.saleRequestedAt));

const tireLabel = (tire: TireDto): string => `${tire.brand.name}${tire.size ? ` · ${tire.size}` : ""} · ${tire.retreadStatus}`;

function PendingTable({ tires, onSell }: { tires: TireDto[]; onSell?: (tire: TireDto) => void }) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Ban AFKIR di gudang</TableHead>
          <TableHead>Pengajuan jual</TableHead>
          <TableHead className="w-40" />
        </tr>
      </TableHeader>
      <TableBody>
        {tires.length === 0 && <TableEmptyRow colSpan={3} message="Tidak ada ban AFKIR yang menunggu status akhir." />}
        {tires.map((tire) => (
          <TableRow key={tire.id} className="h-[60px]">
            <TableCell className="px-5!">
              <strong className="block text-sm font-bold text-slate-900">{tire.serialNumber}</strong>
              <span className="text-xs text-slate-500">{tireLabel(tire)}</span>
            </TableCell>
            <TableCell className="text-sm text-slate-700">
              {tire.saleRequestedAt ? (
                <>
                  <Badge variant="warning">Diajukan dijual</Badge>
                  <span className="mt-1 block text-xs text-slate-500">
                    {tire.saleRequestedByName ?? "-"}
                    {tire.saleRequestNote ? ` · ${tire.saleRequestNote}` : ""}
                  </span>
                </>
              ) : (
                <span className="text-xs text-slate-500">Belum diajukan</span>
              )}
            </TableCell>
            <TableCell className="text-right">
              {onSell && (
                <Button variant="primary" size="sm" onClick={() => onSell(tire)}>
                  Catat penjualan
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function SoldTable({ tires }: { tires: TireDto[] }) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Ban terjual</TableHead>
          <TableHead>Pembeli</TableHead>
          <TableHead>Tanggal</TableHead>
          <TableHead className="text-right">Harga jual</TableHead>
        </tr>
      </TableHeader>
      <TableBody>
        {tires.length === 0 && <TableEmptyRow colSpan={4} message="Belum ada ban yang dijual." />}
        {tires.map((tire) => (
          <TableRow key={tire.id}>
            <TableCell className="px-5!">
              <strong className="block text-sm font-bold text-slate-900">{tire.serialNumber}</strong>
              <span className="text-xs text-slate-500">{tireLabel(tire)}</span>
            </TableCell>
            <TableCell className="text-sm text-slate-700">{tire.buyerName ?? "-"}</TableCell>
            <TableCell className="text-sm text-slate-700">{formatDayMonthYear(tire.disposedAt)}</TableCell>
            <TableCell className="text-right text-sm font-bold text-slate-900">{formatRupiah(tire.salePrice)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** Penjualan ban AFKIR (Finance): ajuan gudang → harga, pembeli & bukti → pemasukan di rekap */
export default function TireSalesPanel({ notify }: { notify: Notify }) {
  const { canManagePurchasing } = usePermissions();
  const pending = useTiresByStatusQuery("PENDING_DISPOSAL");
  const sold = useTiresByStatusQuery("DISPOSED_SOLD");
  const [selling, setSelling] = useState<TireDto | null>(null);
  const pendingRows = [...(pending.data ?? [])].sort(requestedFirst);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-slate-600">
        Gudang / mekanik mengajukan ban AFKIR untuk dijual. Finance mencatat harga, pembeli, dan bukti penerimaan uang; ban yang
        dimusnahkan dicatat gudang.
      </p>
      <DataStatus isLoading={pending.isLoading} error={pending.error} onRetry={() => void pending.refetch()} />
      {pending.data && <PendingTable tires={pendingRows} onSell={canManagePurchasing ? setSelling : undefined} />}
      <h3 className="text-sm font-extrabold text-slate-900">Riwayat penjualan</h3>
      <DataStatus isLoading={sold.isLoading} error={sold.error} onRetry={() => void sold.refetch()} />
      {sold.data && <SoldTable tires={sold.data.slice(0, MAX_SOLD_ROWS)} />}
      {selling && <TireSaleModal key={selling.id} tire={selling} notify={notify} onClose={() => setSelling(null)} />}
    </div>
  );
}
