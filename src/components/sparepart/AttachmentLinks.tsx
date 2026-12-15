// src/components/sparepart/AttachmentLinks.tsx
import { Paperclip } from "lucide-react";
import { resolveApiUrl } from "@/lib/api-client";
import type { AttachmentDto } from "@/types/apiDtos";

/** Tautan bertanda tangan ke foto DO / tagihan / bukti bayar */
export default function AttachmentLinks({ files }: { files: AttachmentDto[] }) {
  if (files.length === 0) {
    return null;
  }
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {files.map((file) => (
        <a
          key={file.id}
          href={resolveApiUrl(file.url)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline">
          <Paperclip size={12} />
          {file.originalName}
        </a>
      ))}
    </span>
  );
}
