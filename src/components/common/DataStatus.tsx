// src/components/common/DataStatus.tsx
// Status muat data dari BE: spinner saat memuat, pesan + tombol coba lagi saat gagal
import { AlertTriangle } from "lucide-react";
import Button from "./Button";
import { Card } from "./Card";
import Spinner from "./Spinner";

interface DataStatusProps {
  isLoading: boolean;
  error: { message: string } | null;
  onRetry?: () => void;
}

export default function DataStatus({
  isLoading,
  error,
  onRetry,
}: DataStatusProps) {
  if (error) {
    return (
      <Card className="flex items-center justify-between gap-4 border-red-200 bg-red-50">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="text-[15px] font-semibold text-red-800">
              Data gagal dimuat dari server
            </p>
            <p className="text-sm text-red-700">{error.message}</p>
          </div>
        </div>
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Coba lagi
          </Button>
        )}
      </Card>
    );
  }
  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" text="Memuat data…" />
      </div>
    );
  }
  return null;
}
