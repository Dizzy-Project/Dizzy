import { useContext } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import { themeContext } from "./contexts/initialContext";
import HomePage from "./pages/HomePage";
import LobbyPage from "./pages/LobbyPage";
import RoomPage from "./pages/RoomPage";
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  const { currentTheme, theme } = useContext(themeContext);

  return (
    // data-theme lets index.css switch the colors of everything inside for light mode
    <div
      data-theme={currentTheme}
      style={{ colorScheme: currentTheme }}
      className={`min-h-screen ${theme[currentTheme].bgColor} transition-colors duration-200`}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lobby" element={<LobbyPage />} />
          <Route path="/room/:code" element={<RoomPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
