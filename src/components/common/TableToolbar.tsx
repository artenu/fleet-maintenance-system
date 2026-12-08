import SearchInput from "@/components/forms/SearchInput";
import type { TableToolbarProps } from "@/types/components/common/commonTypes";

export default function TableToolbar({
  title,
  description,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Cari data...",
  filters,
  actions,
  className = "",
}: TableToolbarProps) {
  const hasHeaderText = Boolean(title || description);

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 ${className}`}>
      {hasHeaderText ? (
        <div className="min-w-0">
          {title && (
            <h3 className="text-sm font-black text-slate-900">{title}</h3>
          )}
          {description && (
            <p className="text-xs text-slate-500 mt-0.5">{description}</p>
          )}
        </div>
      ) : (
        filters && (
          <div className="flex flex-wrap items-center gap-2">{filters}</div>
        )
      )}

      <div className="flex flex-wrap items-center gap-2.5 ml-auto">
        {hasHeaderText && filters}

        {searchValue !== undefined && onSearchChange && (
          <div className="w-full sm:w-60">
            <SearchInput
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={onSearchChange}
            />
          </div>
        )}

        {actions}
      </div>
    </div>
  );
}
