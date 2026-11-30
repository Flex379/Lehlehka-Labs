"use client";

import { createContext, useContext, useState } from "react";
import { usePathname } from "next/navigation";

export type JourneyTab = "baby" | "mom";

interface JourneyTabContextValue {
  activeTab: JourneyTab;
  setActiveTab: (tab: JourneyTab) => void;
}

const JourneyTabContext = createContext<JourneyTabContextValue | null>(null);

export function JourneyTabProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const scope = pathname.startsWith("/journey") ? "journey" : "other";

  return (
    <JourneyTabStateProvider key={scope}>
      {children}
    </JourneyTabStateProvider>
  );
}

function JourneyTabStateProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeTab, setActiveTab] = useState<JourneyTab>("baby");

  return (
    <JourneyTabContext.Provider value={{ activeTab, setActiveTab }}>
      {children}
    </JourneyTabContext.Provider>
  );
}

export function useJourneyTab() {
  const context = useContext(JourneyTabContext);

  if (!context) {
    throw new Error("useJourneyTab must be used within JourneyTabProvider");
  }

  return context;
}
