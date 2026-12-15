// src/components/purchasing/RecapPanel.tsx
import { useState } from "react";
import {
  DataStatus,
  FactCard,
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/common";
import { Select } from "@/components/forms";
import { usePurchaseRecapQuery } from "@/hooks/queries";
import type { PurchaseRecapDto } from "@/types/apiDtos";
import { formatRupiah } from "@/utils/sparepart";
import MonthlyBars from "./MonthlyBars";

const YEARS_BACK = 4;

function changeText(recap: PurchaseRecapDto): string {
  const previous = Number(recap.previousYearTotal);
  if (previous <= 0) {
    return `Belum ada data ${recap.year - 1}`;
  }
  const change = ((Number(recap.total) - previous) / previous) * 100;
  return `${change >= 0 ? "+" : ""}${change.toFixed(0)}% dari ${recap.year - 1} (${formatRupiah(previous)})`;
}

function monthlyAmounts(recap: PurchaseRecapDto): number[] {
  const amounts = Array.from({ length: 12 }, () => 0);
  recap.months.forEach((month) => {
    amounts[month.month - 1] = Number(month.amount);
  });
  return amounts;
}

/** Rekap pembelian: per bulan + per kategori, setahun (dasar: harga di PO × barang diterima) */
export default function RecapPanel() {
  const thisYear = Number(new Date().toISOString().slice(0, 4));
  const [year, setYear] = useState(thisYear);
  const recap = usePurchaseRecapQuery(year);
  const data = recap.data;
  const total = Number(data?.total ?? 0);
  const yearOptions = Array.from({ length: YEARS_BACK }, (_, index) => {
    const value = String(thisYear - index);
    return { value, label: value };
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-slate-600">Dihitung dari barang yang sudah diterima gudang × harga di PO.</p>
        <div className="w-36 shrink-0">
          <Select isSearchable={false} options={yearOptions} value={String(year)} onChange={(e) => setYear(Number(e.target.value))} />
        </div>
      </div>
      <DataStatus isLoading={recap.isLoading} error={recap.error} onRetry={() => void recap.refetch()} />
      {data && (
        <>
          <div className="grid grid-cols-4 gap-3 bg-white">
            <FactCard label={`Total pembelian ${data.year}`} value={formatRupiah(data.total)} sub={changeText(data)} />
            <FactCard label="Sudah dibayar" value={formatRupiah(data.paidTotal)} />
            <FactCard label="Rata-rata per bulan" value={formatRupiah(total / 12)} />
            <FactCard label={`Penjualan ban afkir ${data.year}`} value={formatRupiah(data.tireSalesTotal)} sub={`${data.tireSoldCount} ban terjual · pemasukan`} />
          </div>
          <div className={`rounded-xl border border-slate-200 bg-white px-5 pt-4 ${total > 0 ? "pb-10" : "pb-2"}`}>
            <span className="text-sm font-bold text-slate-900">Pembelian per bulan</span>
            {total > 0 ? (
              <MonthlyBars amounts={monthlyAmounts(data)} />
            ) : (
              <p className="py-10 text-center text-sm text-slate-500">Belum ada barang PO yang diterima pada {data.year}.</p>
            )}
          </div>
          <Table>
            <TableHeader>
              <tr>
                <TableHead className="px-5!">Kategori</TableHead>
                <TableHead>Total {data.year}</TableHead>
                <TableHead>Porsi</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {data.byCategory.length === 0 && <TableEmptyRow colSpan={3} message="Belum ada pembelian tahun ini." />}
              {data.byCategory.map((category) => (
                <TableRow key={category.categoryId}>
                  <TableCell className="px-5! text-sm font-bold text-slate-900">{category.categoryName}</TableCell>
                  <TableCell className="text-sm text-slate-900">{formatRupiah(category.amount)}</TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {total > 0 ? `${((Number(category.amount) / total) * 100).toFixed(0)}%` : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      )}
    </div>
  );
}
