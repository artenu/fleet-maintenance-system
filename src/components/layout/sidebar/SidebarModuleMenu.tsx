// src/components/layout/sidebar/SidebarModuleMenu.tsx
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/common";
import type { TireMaintenanceView } from "@/types/components/layout/layoutTypes";
import type { TireSubMenuItemConfig } from "@/constants/sidebar";
import SidebarNavAccordion, {
  type SidebarAccordionColor,
} from "./SidebarNavAccordion";
import SidebarNavItem from "./SidebarNavItem";

interface SidebarModuleMenuProps {
  label: string;
  icon: LucideIcon;
  iconColor: string;
  activeColor: SidebarAccordionColor;
  borderColor: string;
  menus: TireSubMenuItemConfig[];
  activeView: TireMaintenanceView;
  onSelectView: (view: TireMaintenanceView) => void;
  hasAlert?: boolean;
  defaultOpen?: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

/**
 * Komponen accordion menu sidebar berbasis data konfigurasi (`TireSubMenuItemConfig[]`)
 */
export default function SidebarModuleMenu({
  label,
  icon,
  iconColor,
  activeColor,
  borderColor,
  menus,
  activeView,
  onSelectView,
  hasAlert = false,
  defaultOpen = true,
  isCollapsed,
  onToggleCollapse,
}: SidebarModuleMenuProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const isModuleActive = menus.some(
    (m) => !m.comingSoonMessage && m.id === activeView,
  );

  return (
    <SidebarNavAccordion
      label={label}
      icon={icon}
      iconColor={iconColor}
      activeColor={activeColor}
      isOpen={isOpen}
      onToggle={() => {
        if (isCollapsed) {
          onToggleCollapse();
        }
        setIsOpen((prev) => !prev);
      }}
      isCollapsed={isCollapsed}
      isModuleActive={isModuleActive}
      hasAlert={hasAlert}
      borderColor={borderColor}>
      {menus.map((menu) => {
        const isActive = !menu.comingSoonMessage && activeView === menu.id;

        return (
          <SidebarNavItem
            key={`${menu.id}-${menu.label}`}
            label={menu.label}
            icon={menu.icon}
            isActive={isActive}
            activeColor={activeColor}
            isCollapsed={isCollapsed}
            badge={
              menu.badge ? (
                <Badge
                  variant={menu.badgeVariant || "neutral"}
                  pulse={menu.pulse}
                  className={`text-[9px] px-1.5 py-0 font-extrabold tracking-tight shrink-0 ${
                    isActive ? "bg-white/20 text-white border-transparent" : ""
                  }`}>
                  {menu.badge}
                </Badge>
              ) : undefined
            }
            onClick={() => {
              if (menu.comingSoonMessage) {
                alert(menu.comingSoonMessage);
                return;
              }
              onSelectView(menu.id);
            }}
          />
        );
      })}
    </SidebarNavAccordion>
  );
}
