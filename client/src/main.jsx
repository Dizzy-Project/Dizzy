import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import ThemeProvider from "./contexts/ThemeProvider.jsx";
import WheelStyleProvider from "./contexts/WheelStyleProvider.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <WheelStyleProvider>
        <App />
      </WheelStyleProvider>
    </ThemeProvider>
  </StrictMode>,
);
