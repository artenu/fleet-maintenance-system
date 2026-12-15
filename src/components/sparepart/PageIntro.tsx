// src/components/sparepart/PageIntro.tsx
import type { ReactNode } from "react";

interface PageIntroProps {
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}

/** Judul halaman + satu kalimat ringkasan + tombol aksi di kanan */
export default function PageIntro({ title, children, actions }: PageIntroProps) {
  return (
    <header className="flex items-end justify-between gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          {title}
        </h1>
        {children && <p className="text-[15px] text-slate-600">{children}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </header>
  );
}
