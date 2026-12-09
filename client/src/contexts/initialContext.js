import { createContext } from "react";

// initial skeleton, used for destructuring
export const themeContext = createContext({
  currentTheme: "",
  setCurrentTheme: () => {},
  theme: {
    light: {
      bgColor: "",
    },
    dark: {
      bgColor: "",
    },
  },
});

// initial skeleton for the wheel style picker
export const wheelStyleContext = createContext({
  currentWheelStyle: "",
  setCurrentWheelStyle: () => {},
  wheelStyles: {},
});
