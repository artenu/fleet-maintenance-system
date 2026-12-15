// src/components/layout/sidebar/SidebarSettingsMenu.tsx
import { Settings } from "lucide-react";
import { getSettingsSubMenus } from "@/constants/sidebar";
import { usePermissions } from "@/hooks/auth";
import type { TireMaintenanceView } from "@/types/components/layout/layoutTypes";
import SidebarModuleMenu from "./SidebarModuleMenu";

interface SidebarSettingsMenuProps {
  activeView: TireMaintenanceView;
  onSelectView: (view: TireMaintenanceView) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const SETTINGS_MENUS = getSettingsSubMenus();

/**
 * Parent Sidebar Pengaturan — Admin Sistem (kelola pengguna) & Direktur (log aktivitas)
 */
export default function SidebarSettingsMenu({
  activeView,
  onSelectView,
  isCollapsed,
  onToggleCollapse,
}: SidebarSettingsMenuProps) {
  const { canViewActivityLog } = usePermissions();
  if (!canViewActivityLog) {
    return null;
  }

  return (
    <SidebarModuleMenu
      label="Pengaturan"
      icon={Settings}
      iconColor="text-purple-600"
      activeColor="purple"
      borderColor="border-purple-200/60"
      menus={SETTINGS_MENUS}
      activeView={activeView}
      onSelectView={onSelectView}
      isCollapsed={isCollapsed}
      onToggleCollapse={onToggleCollapse}
    />
  );
}
