// src/hooks/history/useTireMutationLog.ts
import { useMemo, useState } from "react";
import {
  MUTATION_FILTER_KINDS,
  type MutationFilter,
} from "@/constants/tireDetail";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import { addDays } from "@/utils/auditSchedule";
import { getTodayDateOnly } from "@/utils/dateLabels";
import {
  buildMutationEntries,
  buildMutationRows,
  type MutationEntry,
} from "@/utils/tireDetail";

const PAGE_SIZE = 10;

function isInRange(entry: MutationEntry, range: string, today: string) {
  if (range === "ALL") {
    return true;
  }
  return entry.date >= addDays(today, -Number(range) + 1);
}

function matchesFilter(entry: MutationEntry, filter: MutationFilter) {
  if (filter === "ALL") {
    return true;
  }
  return MUTATION_FILTER_KINDS[filter].kinds.includes(entry.kind);
}

function matchesSearch(entry: MutationEntry, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  return entry.rows.some((row) =>
    [
      row.record.serialNumber,
      row.event.unitCodeSnapshot,
      row.event.plateNumberSnapshot,
    ].some((value) => (value ?? "").toLowerCase().includes(q)),
  );
}

function countByFilter(
  entries: MutationEntry[],
): Record<MutationFilter, number> {
  const counts = { ALL: entries.length } as Record<MutationFilter, number>;
  (
    Object.keys(MUTATION_FILTER_KINDS) as Exclude<MutationFilter, "ALL">[]
  ).forEach((key) => {
    counts[key] = entries.filter((entry) => matchesFilter(entry, key)).length;
  });
  return counts;
}

/** State halaman Log Mutasi & Rotasi (feed per hari) */
export function useTireMutationLog(records: TireLifecycleRecord[]) {
  const today = getTodayDateOnly();
  const [range, setRange] = useState<string>("7");
  const [filter, setFilter] = useState<MutationFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const allEntries = useMemo(
    () => buildMutationEntries(buildMutationRows(records)),
    [records],
  );

  const rangedEntries = useMemo(
    () =>
      allEntries.filter(
        (entry) =>
          isInRange(entry, range, today) && matchesSearch(entry, searchQuery),
      ),
    [allEntries, range, today, searchQuery],
  );

  const counts = useMemo(() => countByFilter(rangedEntries), [rangedEntries]);

  const filteredEntries = useMemo(
    () => rangedEntries.filter((entry) => matchesFilter(entry, filter)),
    [rangedEntries, filter],
  );

  const resetPaging =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setVisibleCount(PAGE_SIZE);
    };

  return {
    today,
    range,
    setRange: resetPaging(setRange),
    filter,
    setFilter: resetPaging(setFilter),
    searchQuery,
    setSearchQuery: resetPaging(setSearchQuery),
    counts,
    totalInRange: rangedEntries.length,
    filteredEntries,
    visibleEntries: filteredEntries.slice(0, visibleCount),
    hasMore: filteredEntries.length > visibleCount,
    showMore: () => setVisibleCount((prev) => prev + PAGE_SIZE),
  };
}
