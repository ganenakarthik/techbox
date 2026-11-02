"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    setTheme("light");
    document.documentElement.setAttribute("data-theme", "light");
    try {
      localStorage.setItem("partsly-theme", "light");
    } catch (_) {}
  }, []);

  const toggleTheme = () => {
    // Kept for interface compatibility; Partsly maintains pure white + orange design system
    setTheme("light");
    document.documentElement.setAttribute("data-theme", "light");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
