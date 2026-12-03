// src/components/layout/sidebar/SidebarSchedulingMenu.tsx
import { useMemo } from "react";
import { CalendarClock } from "lucide-react";
import { getSchedulingSubMenus } from "@/constants/sidebar";
import type { TireMaintenanceView } from "@/types/components/layout/layoutTypes";
import SidebarModuleMenu from "./SidebarModuleMenu";

interface SidebarSchedulingMenuProps {
  activeView: TireMaintenanceView;
  onSelectView: (view: TireMaintenanceView) => void;
  overdueCount?: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

/**
 * Parent Sidebar Dedicated untuk Penjadwalan & Kontrol Audit Bulanan
 */
export default function SidebarSchedulingMenu({
  activeView,
  onSelectView,
  overdueCount = 0,
  isCollapsed,
  onToggleCollapse,
}: SidebarSchedulingMenuProps) {
  const schedulingSubMenus = useMemo(
    () => getSchedulingSubMenus(overdueCount),
    [overdueCount],
  );

  return (
    <SidebarModuleMenu
      label="Penjadwalan & Audit"
      icon={CalendarClock}
      iconColor="text-amber-600"
      activeColor="amber"
      borderColor="border-amber-200/60"
      menus={schedulingSubMenus}
      activeView={activeView}
      onSelectView={onSelectView}
      hasAlert={overdueCount > 0}
      isCollapsed={isCollapsed}
      onToggleCollapse={onToggleCollapse}
    />
  );
}
