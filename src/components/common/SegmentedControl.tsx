// src/components/common/SegmentedControl.tsx
import type {
  ButtonSize,
  SegmentedOption,
} from "@/types/components/common/commonTypes";
import Button from "./Button";

interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentedOption<T>>;
  /** null = belum ada yang dipilih */
  value: T | null;
  onChange: (value: T) => void;
  size?: ButtonSize;
  /** Tombol dibagi rata selebar kontainer */
  isFullWidth?: boolean;
  ariaLabel?: string;
}

/** Deretan tombol pilih satu: warna tiap pilihan ditentukan oleh opsinya */
export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = "xs",
  isFullWidth = false,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5 ${
        isFullWidth ? "w-full" : "shrink-0"
      }`}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Button
            key={option.value}
            type="button"
            size={size}
            variant={isSelected ? (option.variant ?? "secondary") : "ghost"}
            aria-pressed={isSelected}
            aria-label={option.label}
            title={option.label}
            onClick={() => onChange(option.value)}
            className={isFullWidth ? "flex-1" : ""}>
            {option.shortLabel ?? option.value}
          </Button>
        );
      })}
    </div>
  );
}
