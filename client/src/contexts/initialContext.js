import { createContext } from "react";

export const themeContext = createContext({
  currentTheme: "dark",
  setCurrentTheme: () => {},
  theme: {
    light: { bgColor: "bg-slate-100" },
    dark: { bgColor: "bg-slate-950" },
  },
});
