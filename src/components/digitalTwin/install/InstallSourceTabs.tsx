// src/components/digitalTwin/install/InstallSourceTabs.tsx
import { ArrowLeftRight, Truck, Warehouse } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type {
  InstallSourceTabsProps,
  InstallSourceType,
} from "@/types/DigitalTwinView/DigitalTwinViewTypes";

interface InstallSourceTabOption {
  id: InstallSourceType;
  icon: LucideIcon;
  getLabel: (props: InstallSourceTabsProps) => string;
}

const INSTALL_SOURCE_TABS: InstallSourceTabOption[] = [
  {
    id: "WAREHOUSE",
    icon: Warehouse,
    getLabel: ({ warehouseCount }) => `Gudang (${warehouseCount})`,
  },
  {
    id: "INTERNAL_SLOT",
    icon: ArrowLeftRight,
    getLabel: ({ internalTireCount }) =>
      `Tukar Roda Truk Ini (${internalTireCount})`,
  },
  {
    id: "OTHER_TRUCK",
    icon: Truck,
    getLabel: ({ otherTruckCount }) => `Dari Truk Lain (${otherTruckCount})`,
  },
];

/**
 * Navigasi 3 mode sumber ban pada modal pasang ban
 */
export default function InstallSourceTabs(props: InstallSourceTabsProps) {
  const { sourceType, onChangeSourceType } = props;

  return (
    <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl">
      {INSTALL_SOURCE_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = sourceType === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeSourceType(tab.id)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition shadow-2xs ${
              isActive
                ? "bg-white text-blue-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}>
            <Icon size={14} />
            <span>{tab.getLabel(props)}</span>
          </button>
        );
      })}
    </div>
  );
}
