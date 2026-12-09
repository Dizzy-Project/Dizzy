import { useEffect, useState } from "react";
import { themeContext } from "./initialContext";

const STORAGE_KEY = "dizzy-theme";

export default function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  const theme = {
    light: { bgColor: "bg-slate-100" },
    dark: { bgColor: "bg-slate-950" },
  };

  useEffect(() => {
    document.documentElement.dataset.theme = currentTheme;
    document.documentElement.style.colorScheme = currentTheme;
    try {
      localStorage.setItem(STORAGE_KEY, currentTheme);
    } catch {
      // The theme still works when browser storage is unavailable.
    }
  }, [currentTheme]);

  return (
    <themeContext.Provider value={{ currentTheme, setCurrentTheme, theme }}>
      {children}
    </themeContext.Provider>
  );
}
