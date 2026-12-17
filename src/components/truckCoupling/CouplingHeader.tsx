// src/components/truckCoupling/CouplingHeader.tsx
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/common";
import type { AtmsStatusDto } from "@/types/apiDtos";
import { getLastSyncText } from "@/utils/truckCoupling/atmsSync";

interface CouplingHeaderProps {
  coupledCount: number;
  /** Kosong = ATMS belum terhubung, pasangan diatur di FMS */
  atmsStatus?: AtmsStatusDto;
  isSyncing: boolean;
  /** Hanya diisi untuk Admin */
  onSync?: () => void;
}

/** Judul halaman, ringkasan pasangan, dan tombol sinkron ATMS */
export default function CouplingHeader({
  coupledCount,
  atmsStatus,
  isSyncing,
  onSync,
}: CouplingHeaderProps) {
  return (
    <header className="flex items-end justify-between gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Perangkaian Sasis
        </h1>
        <p className="text-[15px] text-slate-600">
          <strong className="text-slate-900">
            {coupledCount} truk membawa sasis.
          </strong>{" "}
          {atmsStatus && getLastSyncText(atmsStatus)}
        </p>
      </div>
      {atmsStatus && onSync && (
        <Button
          variant="outline"
          icon={RefreshCw}
          className="shrink-0"
          isLoading={isSyncing}
          onClick={onSync}>
          Sinkronkan sekarang
        </Button>
      )}
    </header>
  );
}
