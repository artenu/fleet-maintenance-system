// src/utils/apiAdapters/chassisTypeAdapter.ts
// AxleConfig BE ⇄ ChassisType FE
import type { ChassisAxleConfigDto } from "@/types/apiDtos";
import type { ChassisType } from "@/types/TireManagement/tires";

const CHASSIS_TYPES: Record<ChassisAxleConfigDto, ChassisType> = {
  TWO_AXLE: "2_AXLE",
  THREE_AXLE_14: "3_AXLE_14",
  THREE_AXLE: "3_AXLE",
};

const AXLE_CONFIGS: Record<ChassisType, ChassisAxleConfigDto> = {
  "2_AXLE": "TWO_AXLE",
  "3_AXLE_14": "THREE_AXLE_14",
  "3_AXLE": "THREE_AXLE",
};

/** Truk tanpa sasis dianggap 2 sumbu (tidak dipakai selama bobtail) */
export function toChassisType(axleConfig?: ChassisAxleConfigDto): ChassisType {
  return axleConfig ? CHASSIS_TYPES[axleConfig] : "2_AXLE";
}

export function toAxleConfig(type: ChassisType): ChassisAxleConfigDto {
  return AXLE_CONFIGS[type];
}
