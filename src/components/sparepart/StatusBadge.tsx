// src/components/sparepart/StatusBadge.tsx
import { Badge } from "@/components/common";
import type { StatusStyle } from "@/utils/sparepart";

/** Badge dari peta status (stok, servis, PO, tagihan) */
export default function StatusBadge({ style }: { style: StatusStyle }) {
  return <Badge variant={style.variant}>{style.label}</Badge>;
}
