// src/components/common/ActionMenu.tsx
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Check, ChevronDown, MoreHorizontal } from "lucide-react";
import type { ActionMenuItem } from "@/types/components/common/commonTypes";
import Button from "./Button";

const MENU_WIDTH = 220;
const ITEM_HEIGHT = 40;
const DETAIL_HEIGHT = 16;
const GAP = 4;

/** Menu di bawah tombol, atau di atasnya jika ruang di bawah tidak cukup */
function getMenuPosition(
  button: HTMLElement,
  items: ActionMenuItem[],
  isLeftAligned: boolean,
): CSSProperties {
  const rect = button.getBoundingClientRect();
  const detailCount = items.filter((item) => item.detail).length;
  const menuHeight =
    items.length * ITEM_HEIGHT + detailCount * DETAIL_HEIGHT + 16;
  const fitsBelow = rect.bottom + GAP + menuHeight <= window.innerHeight;
  return {
    left: isLeftAligned ? rect.left : Math.max(GAP, rect.right - MENU_WIDTH),
    top: fitsBelow ? rect.bottom + GAP : rect.top - GAP - menuHeight,
  };
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  /** Dibaca screen reader, mis. "Aksi untuk SG-5509" */
  ariaLabel: string;
  /** Teks tombol; jika diisi, tombol tampil sebagai dropdown, bukan ⋯ */
  triggerLabel?: string;
  disabled?: boolean;
}

/**
 * Tombol ⋯ berisi aksi per baris tabel, atau dropdown pilihan jika `triggerLabel` diisi.
 * Memakai popover bawaan browser: tidak terpotong tabel, tertutup lewat Esc / klik di luar.
 */
export default function ActionMenu({
  items,
  ariaLabel,
  triggerLabel,
  disabled = false,
}: ActionMenuProps) {
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<CSSProperties>({});

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const close = () => menuRef.current?.hidePopover();
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [isOpen]);

  return (
    <div
      className="inline-block text-left"
      onClick={(event) => event.stopPropagation()}>
      <Button
        type="button"
        variant={triggerLabel ? "outline" : "ghost"}
        size="sm"
        icon={triggerLabel ? ChevronDown : MoreHorizontal}
        iconPosition={triggerLabel ? "right" : "left"}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        popoverTarget={menuId}
        onClick={(event) =>
          setPosition(
            getMenuPosition(event.currentTarget, items, Boolean(triggerLabel)),
          )
        }
        className={`${isOpen ? "bg-slate-200" : ""} ${
          triggerLabel ? "text-[13px]! font-semibold! whitespace-nowrap" : ""
        }`}>
        {triggerLabel}
      </Button>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        onToggle={(event) => setIsOpen(event.newState === "open")}
        style={{ ...position, width: MENU_WIDTH }}
        className="fixed inset-auto m-0 whitespace-normal rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
        {items.map((item) => (
          <Button
            key={item.label}
            type="button"
            variant="ghost"
            onClick={() => {
              menuRef.current?.hidePopover();
              item.onSelect();
            }}
            aria-current={item.isSelected}
            className={`min-h-10 w-full justify-between! text-left text-[13px]! ${
              item.tone === "danger" ? "text-red-700!" : "text-slate-800!"
            }`}>
            <span>
              {item.label}
              {item.detail && (
                <span className="block text-xs font-normal text-slate-500">
                  {item.detail}
                </span>
              )}
            </span>
            {item.isSelected && <Check size={16} className="shrink-0" />}
          </Button>
        ))}
      </div>
    </div>
  );
}
