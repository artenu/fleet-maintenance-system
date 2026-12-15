// src/components/sparepart/EvidenceFilesInput.tsx
import type { ChangeEvent } from "react";
import { FileText, X } from "lucide-react";
import { FileInput } from "@/components/forms";

interface EvidenceFilesInputProps {
  label: string;
  description: string;
  files: File[];
  onChange: (files: File[]) => void;
  max?: number;
}

const MAX_MB = 25;

/** Pilih foto / PDF bukti (DO, tagihan, bukti bayar); file diunggah saat disimpan */
export default function EvidenceFilesInput({
  label,
  description,
  files,
  onChange,
  max = 5,
}: EvidenceFilesInputProps) {
  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []).filter(
      (file) => file.size <= MAX_MB * 1024 * 1024,
    );
    onChange([...files, ...picked].slice(0, max));
    event.target.value = "";
  };

  return (
    <div className="space-y-2">
      <FileInput
        label={label}
        variant="dropzone"
        accept="image/jpeg,image/png,application/pdf"
        multiple
        dropzoneTitle="Klik untuk ambil foto atau pilih file"
        dropzoneDescription={`${description} JPG, PNG, atau PDF, maks. ${MAX_MB} MB.`}
        onChange={handleSelect}
      />
      {files.length > 0 && (
        <ul className="space-y-1">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-slate-700">
                <FileText size={16} className="shrink-0 text-slate-400" />
                <span className="truncate">{file.name}</span>
              </span>
              <button
                type="button"
                aria-label={`Hapus ${file.name}`}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
                className="cursor-pointer text-slate-400 hover:text-red-600">
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
