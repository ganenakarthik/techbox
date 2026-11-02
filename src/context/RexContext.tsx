"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface RexContextType {
  isRexOpen: boolean;
  openRex: (initialQuery?: string, activeTool?: string) => void;
  closeRex: () => void;
  toggleRex: () => void;
  activeTool: string | null;
  setActiveTool: (tool: string | null) => void;
  prefillQuery: string;
}

const RexContext = createContext<RexContextType | undefined>(undefined);

export function RexProvider({ children }: { children: React.ReactNode }) {
  const [isRexOpen, setIsRexOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [prefillQuery, setPrefillQuery] = useState("");

  const openRex = (initialQuery?: string, tool?: string) => {
    if (initialQuery) setPrefillQuery(initialQuery);
    if (tool) setActiveTool(tool);
    setIsRexOpen(true);
  };

  const closeRex = () => {
    setIsRexOpen(false);
  };

  const toggleRex = () => {
    setIsRexOpen((prev) => !prev);
  };

  // Keyboard shortcut: Cmd+J or Ctrl+J to toggle Rex
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        toggleRex();
      }
      if (e.key === "Escape" && isRexOpen) {
        closeRex();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isRexOpen]);

  return (
    <RexContext.Provider
      value={{
        isRexOpen,
        openRex,
        closeRex,
        toggleRex,
        activeTool,
        setActiveTool,
        prefillQuery,
      }}
    >
      {children}
    </RexContext.Provider>
  );
}

export function useRex() {
  const context = useContext(RexContext);
  if (!context) {
    throw new Error("useRex must be used within a RexProvider");
  }
  return context;
}
