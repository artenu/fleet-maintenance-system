// src/hooks/tireManagement/useTireDisposalApi.ts
// Halaman Area Afkir & Historical Ban di mode API: status akhir ban (dijual / dimusnahkan) ke BE
import {
  useDisposeTireMutation,
  useRecordTireSaleMutation,
} from "@/hooks/mutations";
import type { ApiError } from "@/lib/api-client";
import type { TireDisposalPayload } from "@/types/TireLifecycleView";

type AddToast = (
  type: "success" | "warning" | "info",
  title: string,
  description?: string,
) => void;

export function useTireDisposalApi(addToast: AddToast) {
  const dispose = useDisposeTireMutation();
  const recordSale = useRecordTireSaleMutation();

  const onError = (title: string) => (error: ApiError) => {
    addToast("warning", title, error.message);
  };

  const disposeTire = (payload: TireDisposalPayload) => {
    const { tireId, serialNumber, disposition, disposedAt, reason } = payload;
    const title = `Status Akhir Ban ${serialNumber} Ditetapkan`;
    const base = { disposition, disposedAt, reason };
    const handleError = onError("Status akhir ban gagal disimpan");

    if (disposition === "SOLD") {
      recordSale.mutate(
        {
          tireId,
          payload: {
            ...base,
            salePrice: payload.salePrice?.toFixed(2),
            buyerName: payload.buyerName,
            files: payload.proofFiles ?? [],
          },
        },
        {
          onSuccess: () =>
            addToast("info", title, `Ban tercatat resmi DIJUAL ke ${payload.buyerName || "Pembeli"}.`),
          onError: handleError,
        },
      );
      return;
    }
    dispose.mutate(
      { tireId, payload: base },
      {
        onSuccess: () =>
          addToast("warning", title, "Ban tercatat resmi DIAFKIRKAN / DIMUSNAHKAN dari armada."),
        onError: handleError,
      },
    );
  };

  return { disposeTire };
}
