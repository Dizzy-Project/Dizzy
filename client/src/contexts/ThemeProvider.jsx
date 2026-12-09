import { useState } from "react";
import { themeContext } from "./initialContext";

// real context with provider wrapper
export default function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState("dark");

  return (
    <>
      <themeContext.Provider
        value={{
          currentTheme,
          setCurrentTheme,
          theme: {
            light: {
              bgColor: "bg-slate-100",
            },
            dark: {
              bgColor: "bg-slate-950",
            },
          },
        }}
      >
        {children}
      </themeContext.Provider>
    </>
  );
}
