import type { LaboratoryType } from "@prisma/client";

const ALL_LAB_TYPES: LaboratoryType[] = ["LNK", "ELECTRO_LAB", "OTHER"];

export function parseEnabledLaboratoryTypes(csv: string | null | undefined): LaboratoryType[] {
  const values = (csv ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter((item): item is LaboratoryType => ALL_LAB_TYPES.includes(item as LaboratoryType));

  return values.length > 0 ? values : ["LNK"];
}

export function isLaboratoryTypeEnabled(
  selectedType: LaboratoryType,
  csv: string | null | undefined
): boolean {
  return parseEnabledLaboratoryTypes(csv).includes(selectedType);
}
