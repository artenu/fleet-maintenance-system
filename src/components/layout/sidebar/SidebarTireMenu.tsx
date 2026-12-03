// src/components/layout/sidebar/SidebarTireMenu.tsx
import { useMemo } from "react";
import { Disc } from "lucide-react";
import { getTireSubMenus } from "@/constants/sidebar";
import type { TireMaintenanceView } from "@/types/components/layout/layoutTypes";
import SidebarModuleMenu from "./SidebarModuleMenu";

interface SidebarTireMenuProps {
  activeView: TireMaintenanceView;
  onSelectView: (view: TireMaintenanceView) => void;
  incompleteTiresTruckCount?: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export default function SidebarTireMenu({
  activeView,
  onSelectView,
  incompleteTiresTruckCount = 0,
  isCollapsed,
  onToggleCollapse,
}: SidebarTireMenuProps) {
  const tireSubMenus = useMemo(
    () => getTireSubMenus(incompleteTiresTruckCount),
    [incompleteTiresTruckCount],
  );

  return (
    <SidebarModuleMenu
      label="Manajemen Ban (ATMS)"
      icon={Disc}
      iconColor="text-red-600"
      activeColor="red"
      borderColor="border-red-200/60"
      menus={tireSubMenus}
      activeView={activeView}
      onSelectView={onSelectView}
      hasAlert={incompleteTiresTruckCount > 0}
      isCollapsed={isCollapsed}
      onToggleCollapse={onToggleCollapse}
    />
  );
}
