import { useState, useEffect } from "react";
import "./App.css";
import { Header, Sidebar, Footer, ScrollToTop } from "./components";
import { AllRoute } from "./Routes/AllRoute";
import { WatchlistProvider } from "./context/WatchlistContext";

const getInitialDark = () => {
  try {
    const stored = localStorage.getItem("moviedex_theme");
    return stored !== "light";
  } catch {
    return true;
  }
};

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(getInitialDark);

  useEffect(() => {
    try {
      localStorage.setItem("moviedex_theme", dark ? "dark" : "light");
    } catch {
      // Ignore storage error
    }
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  const toggleTheme = () => setDark((prev) => !prev);

  return (
    <WatchlistProvider>
      <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-[#090B10] dark:text-slate-100 transition-colors duration-200">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          dark={dark}
          onToggleTheme={toggleTheme}
        />

        <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
          <Header
            onOpenSidebar={() => setSidebarOpen(true)}
            dark={dark}
            onToggleTheme={toggleTheme}
          />
          <div className="flex-1">
            <AllRoute />
          </div>
          <Footer />
        </div>

        <ScrollToTop />
      </div>
    </WatchlistProvider>
  );
}

export default App;
