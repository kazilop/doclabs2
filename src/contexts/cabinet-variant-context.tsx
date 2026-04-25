"use client";

import { createContext, useContext } from "react";
import type { CabinetVariant } from "@/lib/cabinet-theme";

const CabinetVariantContext = createContext<CabinetVariant>("company_admin");

export function CabinetVariantProvider({
  value,
  children,
}: {
  value: CabinetVariant;
  children: React.ReactNode;
}) {
  return (
    <CabinetVariantContext.Provider value={value}>{children}</CabinetVariantContext.Provider>
  );
}

export function useCabinetVariant(): CabinetVariant {
  return useContext(CabinetVariantContext);
}
