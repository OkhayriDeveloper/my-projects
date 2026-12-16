import { useState } from "react";
import type { ReactNode } from "react";
import {
  PortfolioContext,
  type Language,
} from "./portfolio-context";
export function PortfolioProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setLanguage] = useState<Language>("fa");
  return (
    <PortfolioContext.Provider
      value={{
        language,
        setLanguage,
        isFa: language === "fa",
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}