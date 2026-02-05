import { createContext, useContext, useState, ReactNode } from "react";

interface BottomNavContextType {
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
}

const BottomNavContext = createContext<BottomNavContextType | undefined>(undefined);

export function BottomNavProvider({ children }: { children: ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <BottomNavContext.Provider value={{ isMenuOpen, setIsMenuOpen }}>
      {children}
    </BottomNavContext.Provider>
  );
}

export function useBottomNav() {
  const context = useContext(BottomNavContext);
  if (context === undefined) {
    throw new Error("useBottomNav must be used within a BottomNavProvider");
  }
  return context;
}
