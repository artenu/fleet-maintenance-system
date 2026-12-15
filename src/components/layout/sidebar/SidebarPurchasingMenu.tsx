// src/components/layout/sidebar/SidebarPurchasingMenu.tsx
import { ShoppingCart } from "lucide-react";
import { getPurchasingSubMenus } from "@/constants/sidebar";
import { usePermissions } from "@/hooks/auth";
import type { TireMaintenanceView } from "@/types/components/layout/layoutTypes";
import SidebarModuleMenu from "./SidebarModuleMenu";

interface SidebarPurchasingMenuProps {
  activeView: TireMaintenanceView;
  onSelectView: (view: TireMaintenanceView) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const PURCHASING_MENUS = getPurchasingSubMenus();

/**
 * Parent Sidebar Purchasing (PO, tagihan, pembayaran, rekap) — Admin Sistem & Finance; Direktur hanya melihat
 */
export default function SidebarPurchasingMenu({
  activeView,
  onSelectView,
  isCollapsed,
  onToggleCollapse,
}: SidebarPurchasingMenuProps) {
  const { canViewPurchasing } = usePermissions();
  if (!canViewPurchasing) {
    return null;
  }

  return (
    <SidebarModuleMenu
      label="Purchasing"
      icon={ShoppingCart}
      iconColor="text-purple-600"
      activeColor="purple"
      borderColor="border-purple-200/60"
      menus={PURCHASING_MENUS}
      activeView={activeView}
      onSelectView={onSelectView}
      isCollapsed={isCollapsed}
      onToggleCollapse={onToggleCollapse}
    />
  );
}
