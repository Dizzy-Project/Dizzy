import { useState } from "react";
import { wheelStyleContext } from "./initialContext";

// Each style is a label for the dropdown + the react-custom-roulette props it uses.
// Defined outside the component so the arrays keep the same reference between renders.
const wheelStyles = {
  dark: {
    label: "Dizzy dark",
    props: {
      backgroundColors: ["#7C3AED", "#0891B2", "#BE123C", "#4F46E5", "#0E7490", "#9D174D"],
      textColors: ["#F8FAFC"],
      outerBorderColor: "#1E293B",
      outerBorderWidth: 8,
      innerRadius: 0,
      innerBorderColor: "#020617",
      innerBorderWidth: 4,
      radiusLineColor: "#020617",
      radiusLineWidth: 3,
      fontSize: 26,
      fontWeight: 700,
      perpendicularText: false,
      textDistance: 60,
    },
  },
  candy: {
    label: "Party candy",
    props: {
      backgroundColors: ["#FF4D8D", "#FFD23F", "#3EC1F3", "#7BE495", "#FF8A3D", "#B78CFF"],
      textColors: ["#1A1033"],
      outerBorderColor: "#FFFFFF",
      outerBorderWidth: 10,
      innerRadius: 0,
      innerBorderColor: "#FFFFFF",
      innerBorderWidth: 0,
      radiusLineColor: "#FFFFFF",
      radiusLineWidth: 6,
      fontSize: 28,
      fontWeight: 900,
      perpendicularText: false,
      textDistance: 62,
    },
  },
  neon: {
    label: "Neon ring",
    props: {
      backgroundColors: ["#111827", "#1F1B3A"],
      textColors: ["#A78BFA", "#22D3EE"],
      outerBorderColor: "#8B5CF6",
      outerBorderWidth: 6,
      innerRadius: 35,
      innerBorderColor: "#22D3EE",
      innerBorderWidth: 6,
      radiusLineColor: "#8B5CF6",
      radiusLineWidth: 2,
      fontSize: 26,
      fontWeight: 800,
      perpendicularText: false,
      textDistance: 70,
    },
  },
  casino: {
    label: "Casino classic",
    props: {
      backgroundColors: ["#C8102E", "#111111"],
      textColors: ["#FFFFFF"],
      outerBorderColor: "#D4AF37",
      outerBorderWidth: 12,
      innerRadius: 12,
      innerBorderColor: "#D4AF37",
      innerBorderWidth: 8,
      radiusLineColor: "#D4AF37",
      radiusLineWidth: 2,
      fontSize: 26,
      fontWeight: 800,
      perpendicularText: false,
      textDistance: 62,
    },
  },
  pastel: {
    label: "Soft pastel",
    props: {
      backgroundColors: ["#FBCFE8", "#BFDBFE", "#BBF7D0", "#FDE68A", "#DDD6FE", "#FED7AA"],
      textColors: ["#334155"],
      outerBorderColor: "#E2E8F0",
      outerBorderWidth: 4,
      innerRadius: 0,
      innerBorderColor: "#FFFFFF",
      innerBorderWidth: 0,
      radiusLineColor: "#FFFFFF",
      radiusLineWidth: 3,
      fontSize: 24,
      fontWeight: 800,
      perpendicularText: true,
      textDistance: 68,
    },
  },
};

// real context with provider wrapper: every player picks their own wheel style
export default function WheelStyleProvider({ children }) {
  const [currentWheelStyle, setCurrentWheelStyle] = useState("dark");

  return (
    <>
      <wheelStyleContext.Provider
        value={{
          currentWheelStyle,
          setCurrentWheelStyle,
          wheelStyles,
        }}
      >
        {children}
      </wheelStyleContext.Provider>
    </>
  );
}
