// src/components/digitalTwin/EmptyFleetNotice.tsx
import { Card } from "@/components/common";

/** Digital Twin tanpa truk sama sekali (mis. database baru) */
export default function EmptyFleetNotice() {
  return (
    <Card>
      <p className="py-10 text-center text-sm text-slate-500">
        Belum ada truk terdaftar. Data truk dan sasis diisi oleh Admin Sistem.
      </p>
    </Card>
  );
}
