import { useMemo, useState } from "react";
import type { SortDirection } from "@/types/components/common/commonTypes";

export interface useClientTableOptions<T, K extends string = string> {
  data: T[];
  initialLimit?: number;
  initialSortKey?: K | null;
  initialSortDirection?: SortDirection;
  searchFields?: (item: T) => Array<string | number | null | undefined>;
  sortComparators?: Partial<Record<K, (a: T, b: T) => number>>;
}

/**
 * Hook generic untuk mengelola search, sorting header kolom, dan pagination client-side.
 */

export function useClientTable<T, K extends string = string>({
  data,
  initialLimit = 10,
  initialSortKey = null,
  initialSortDirection = "asc",
  searchFields,
  sortComparators,
}: useClientTableOptions<T, K>) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortKey, setSortKey] = useState<K | null>(initialSortKey);
  const [sortDirection, setSortDirection] =
    useState<SortDirection>(initialSortDirection);
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(initialLimit);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleLimitChange = (nextLimit: number) => {
    setLimit(Math.max(1, nextLimit));
    setPage(1);
  };

  const toggleSort = (key: K) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDirection("asc");
    } else if (sortDirection === "asc") {
      setSortDirection("desc");
    } else {
      setSortKey(null);
      setSortDirection("asc");
    }
    setPage(1);
  };

  const getSortDirection = (key: K): SortDirection | null => {
    if (sortKey !== key) {
      return null;
    }
    return sortDirection;
  };

  const filteredData = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized || !searchFields) {
      return data;
    }

    return data.filter((item) => {
      return searchFields(item).some(
        (field: string | number | null | undefined) => {
          if (field === null || field === undefined) {
            return false;
          }
          return String(field).toLowerCase().includes(normalized);
        },
      );
    });
  }, [data, searchQuery, searchFields]);

  const sortedData = useMemo(() => {
    const comparator = sortKey ? sortComparators?.[sortKey] : undefined;
    if (!comparator) {
      return filteredData;
    }

    const factor = sortDirection === "asc" ? 1 : -1;
    return [...filteredData].sort((a, b) => comparator(a, b) * factor);
  }, [filteredData, sortKey, sortDirection, sortComparators]);

  const total = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const paginatedData = useMemo(() => {
    const startIndex = (safePage - 1) * limit;
    return sortedData.slice(startIndex, startIndex + limit);
  }, [sortedData, safePage, limit]);

  return {
    searchQuery,
    setSearchQuery: handleSearchChange,
    sortKey,
    sortDirection,
    toggleSort,
    getSortDirection,
    page: safePage,
    limit,
    total,
    totalPages,
    setPage,
    setLimit: handleLimitChange,
    filteredData,
    sortedData,
    paginatedData,
  };
}
