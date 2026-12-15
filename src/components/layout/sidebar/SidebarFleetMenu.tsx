// src/components/layout/sidebar/SidebarFleetMenu.tsx
import { useState } from "react";
import { Truck, Link2, ClipboardCheck, Wrench } from "lucide-react";
import type { TireMaintenanceView } from "@/types/components/layout/layoutTypes";
import SidebarNavAccordion from "./SidebarNavAccordion";
import SidebarNavItem from "./SidebarNavItem";

const FLEET_VIEWS = new Set<TireMaintenanceView>([
  "coupling",
  "vehicle-inspection",
  "work-orders",
]);

interface SidebarFleetMenuProps {
  activeView: TireMaintenanceView;
  onSelectView: (view: TireMaintenanceView) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export default function SidebarFleetMenu({
  activeView,
  onSelectView,
  isCollapsed,
  onToggleCollapse,
}: SidebarFleetMenuProps) {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const isModuleActive = FLEET_VIEWS.has(activeView);

  return (
    <SidebarNavAccordion
      label="Manajemen Armada & Sasis"
      icon={Truck}
      iconColor="text-blue-600"
      isOpen={isOpen}
      onToggle={() => {
        if (isCollapsed) {
          onToggleCollapse();
        }
        setIsOpen((prev) => !prev);
      }}
      isCollapsed={isCollapsed}
      isModuleActive={isModuleActive}
      borderColor="border-blue-200/60">
      <SidebarNavItem
        label="Perangkaian Sasis (Coupling)"
        icon={Link2}
        isActive={activeView === "coupling"}
        activeColor="blue"
        onClick={() => onSelectView("coupling")}
      />
      <SidebarNavItem
        label="Inspeksi Unit (BAP)"
        icon={ClipboardCheck}
        isActive={activeView === "vehicle-inspection"}
        activeColor="blue"
        onClick={() => onSelectView("vehicle-inspection")}
      />
      <SidebarNavItem
        label="SPK / Work Order"
        icon={Wrench}
        isActive={activeView === "work-orders"}
        activeColor="blue"
        onClick={() => onSelectView("work-orders")}
      />
    </SidebarNavAccordion>
  );
}
