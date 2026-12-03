// src/components/layout/sidebar/SidebarInventoryMenu.tsx
import { useMemo } from "react";
import { Warehouse } from "lucide-react";
import { getInventorySubMenus } from "@/constants/sidebar";
import type { TireMaintenanceView } from "@/types/components/layout/layoutTypes";
import SidebarModuleMenu from "./SidebarModuleMenu";

interface SidebarInventoryMenuProps {
  activeView: TireMaintenanceView;
  onSelectView: (view: TireMaintenanceView) => void;
  standbyWarehouseCount?: number;
  afkirWarehouseCount?: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

/**
 * Parent Sidebar Dedicated untuk Inventory Management (Ban Standby, Area Afkir/Scrap, & Sparepart)
 */
export default function SidebarInventoryMenu({
  activeView,
  onSelectView,
  standbyWarehouseCount = 0,
  afkirWarehouseCount = 0,
  isCollapsed,
  onToggleCollapse,
}: SidebarInventoryMenuProps) {
  const inventorySubMenus = useMemo(
    () => getInventorySubMenus(standbyWarehouseCount, afkirWarehouseCount),
    [standbyWarehouseCount, afkirWarehouseCount],
  );

  return (
    <SidebarModuleMenu
      label="Inventory Management"
      icon={Warehouse}
      iconColor="text-emerald-600"
      activeColor="emerald"
      borderColor="border-emerald-200/60"
      menus={inventorySubMenus}
      activeView={activeView}
      onSelectView={onSelectView}
      isCollapsed={isCollapsed}
      onToggleCollapse={onToggleCollapse}
    />
  );
}
