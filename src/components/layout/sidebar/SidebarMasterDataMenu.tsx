// src/components/layout/sidebar/SidebarMasterDataMenu.tsx
import { Database } from "lucide-react";
import { getMasterDataSubMenus } from "@/constants/sidebar";
import { usePermissions } from "@/hooks/auth";
import type { TireMaintenanceView } from "@/types/components/layout/layoutTypes";
import SidebarModuleMenu from "./SidebarModuleMenu";

interface SidebarMasterDataMenuProps {
  activeView: TireMaintenanceView;
  onSelectView: (view: TireMaintenanceView) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const MASTER_DATA_MENUS = getMasterDataSubMenus();

/**
 * Parent Sidebar Master Data (supplier) — Gudang & Finance mengelola; Direktur hanya melihat
 */
export default function SidebarMasterDataMenu({
  activeView,
  onSelectView,
  isCollapsed,
  onToggleCollapse,
}: SidebarMasterDataMenuProps) {
  const { canViewSuppliers } = usePermissions();
  if (!canViewSuppliers) {
    return null;
  }

  return (
    <SidebarModuleMenu
      label="Master Data"
      icon={Database}
      iconColor="text-blue-600"
      activeColor="blue"
      borderColor="border-blue-200/60"
      menus={MASTER_DATA_MENUS}
      activeView={activeView}
      onSelectView={onSelectView}
      isCollapsed={isCollapsed}
      onToggleCollapse={onToggleCollapse}
    />
  );
}
