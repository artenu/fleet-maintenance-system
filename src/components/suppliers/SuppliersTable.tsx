// src/components/suppliers/SuppliersTable.tsx
import { ChevronRight } from "lucide-react";
import { Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/common";
import type { SupplierDto } from "@/types/apiDtos";
import { formatPaymentTerm } from "@/utils/sparepart";
import { SUPPLIER_CATEGORY_LABEL } from "@/utils/suppliers";

interface SupplierRowProps {
  supplier: SupplierDto;
  showBank: boolean;
  /** Kosong = hanya melihat */
  onSelect?: (supplier: SupplierDto) => void;
}

interface SuppliersTableProps extends Omit<SupplierRowProps, "supplier"> {
  suppliers: SupplierDto[];
}

function BankCell({ supplier }: { supplier: SupplierDto }) {
  if (!supplier.bankAccountNumber) {
    return <span className="text-sm text-slate-500">Belum diisi</span>;
  }
  return (
    <>
      <span className="block text-sm font-semibold text-slate-900">
        {supplier.bankName} · {supplier.bankAccountNumber}
      </span>
      <span className="text-xs text-slate-500">a.n. {supplier.bankAccountHolder}</span>
    </>
  );
}

function SupplierRow({ supplier, showBank, onSelect }: SupplierRowProps) {
  return (
    <TableRow
      onClick={onSelect ? () => onSelect(supplier) : undefined}
      className={`h-[60px] ${supplier.isActive ? "" : "opacity-60"}`}>
      <TableCell className="px-5!">
        <strong className="block text-[15px] font-extrabold text-slate-900">{supplier.name}</strong>
        {supplier.address && <span className="block truncate text-xs text-slate-500">{supplier.address}</span>}
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1.5">
          {supplier.categories.map((category) => (
            <Badge key={category}>{SUPPLIER_CATEGORY_LABEL[category]}</Badge>
          ))}
        </div>
      </TableCell>
      <TableCell>
        <span className="block text-sm text-slate-900">{supplier.contactName || "-"}</span>
        {supplier.phone && <span className="text-xs text-slate-500">{supplier.phone}</span>}
      </TableCell>
      <TableCell className="text-sm text-slate-700">{formatPaymentTerm(supplier.paymentTermDays)}</TableCell>
      {showBank && (
        <TableCell>
          <BankCell supplier={supplier} />
        </TableCell>
      )}
      <TableCell className="text-right text-slate-400">{onSelect && <ChevronRight size={18} />}</TableCell>
    </TableRow>
  );
}

/** Daftar supplier: jenis layanan, kontak, tempo bayar, dan rekening (Finance) */
export default function SuppliersTable({ suppliers, showBank, onSelect }: SuppliersTableProps) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <tr>
          <TableHead className="w-[28%] px-5!">Supplier</TableHead>
          <TableHead className="w-[20%]">Jenis layanan</TableHead>
          <TableHead>Kontak</TableHead>
          <TableHead className="w-[14%]">Tempo bayar</TableHead>
          {showBank && <TableHead className="w-[20%]">Rekening</TableHead>}
          <TableHead className="w-12" />
        </tr>
      </TableHeader>
      <TableBody>
        {suppliers.map((supplier) => (
          <SupplierRow key={supplier.id} supplier={supplier} showBank={showBank} onSelect={onSelect} />
        ))}
      </TableBody>
    </Table>
  );
}
