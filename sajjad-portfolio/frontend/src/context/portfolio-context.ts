import { createContext } from "react";
export type Language = "fa" | "en";
export type PortfolioContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  isFa: boolean;
};
export const PortfolioContext =
  createContext<PortfolioContextType | undefined>(undefined);