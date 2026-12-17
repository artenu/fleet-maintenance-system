// src/components/truckCoupling/AtmsIssueNotice.tsx
// Hal yang perlu dicek dari sinkron ATMS terakhir: satu baris, sisanya dibuka jika perlu
import { useState } from "react";
import { Button } from "@/components/common";
import type { AtmsSyncRunDto } from "@/types/apiDtos";

interface AtmsIssueNoticeProps {
  issues: AtmsSyncRunDto["issues"];
}

export default function AtmsIssueNotice({ issues }: AtmsIssueNoticeProps) {
  const [isClosed, setIsClosed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  if (isClosed || issues.length === 0) {
    return null;
  }
  const shownIssues = isExpanded ? issues : issues.slice(0, 1);
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
      <div className="flex gap-2 py-1">
        <strong className="shrink-0">{issues.length} hal perlu dicek:</strong>
        <ul className="max-h-48 space-y-1 overflow-y-auto">
          {shownIssues.map((issue) => (
            <li key={`${issue.subject}-${issue.message}`}>
              {issue.subject}: {issue.message}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 gap-1">
        {issues.length > 1 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-amber-900!"
            onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? "Ringkas" : "Lihat semua"}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="text-amber-900!"
          onClick={() => setIsClosed(true)}>
          Tutup
        </Button>
      </div>
    </div>
  );
}
