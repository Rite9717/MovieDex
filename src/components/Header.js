import { useEffect, useRef, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import {
  SearchIcon,
  MenuIcon,
  SunIcon,
  MoonIcon,
  BookmarkIcon,
  CloseIcon,
} from "./Icons";
import { useWatchlist } from "../context/WatchlistContext";

const getSectionLabel = (pathname) => {
  if (pathname === "/") return "Discover / Now Playing";
  if (pathname.startsWith("/movie/popular")) return "Popular Movies";
  if (pathname.startsWith("/movie/top")) return "Top Rated";
  if (pathname.startsWith("/movie/upcoming")) return "Upcoming Releases";
  if (pathname.startsWith("/movie/watch")) return "Watch Now · HLS Studio";
  if (pathname.startsWith("/watchlist")) return "My Watchlist";
  if (pathname.startsWith("/search")) return "Search Results";
  if (pathname.startsWith("/movie/")) return "Movie Overview";
  return "MovieDex";
};

export const Header = ({ onOpenSidebar, dark, onToggleTheme }) => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);
  const { watchlist } = useWatchlist();

  // Keyboard shortcut: press "/" to focus search bar
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (
        e.key === "/" &&
        tag !== "INPUT" &&
        tag !== "TEXTAREA" &&
        tag !== "SELECT"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    inputRef.current?.blur();
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-[#090B10]/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-[#1E2534]">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu + Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
            aria-label="Open navigation menu"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex items-center gap-2 text-sm min-w-0">
            <span className="h-2 w-2 rounded-full bg-cyan-500 shrink-0" />
            <span className="font-display font-semibold text-slate-800 dark:text-slate-100 truncate">
              {getSectionLabel(location.pathname)}
            </span>
          </div>
        </div>

        {/* Center/Right: Global Search Command Input */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 max-w-md relative group"
          role="search"
        >
          <SearchIcon className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
          <input
            ref={inputRef}
            id="global-movie-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, franchises..."
            autoComplete="off"
            aria-label="Search movies"
            className="w-full h-10 pl-10 pr-14 rounded-xl text-sm bg-slate-100 dark:bg-[#141923] text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 border border-slate-200 dark:border-[#222A3A] focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <CloseIcon className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-400 dark:text-slate-500 bg-white dark:bg-[#0F131B] border border-slate-200 dark:border-[#2A3346] rounded">
              /
            </kbd>
          )}
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/watchlist"
            className="relative inline-flex items-center gap-2 h-10 px-3 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#141923] border border-slate-200 dark:border-[#222A3A] hover:border-cyan-500/40 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all"
            aria-label={`Watchlist (${watchlist.length} saved)`}
          >
            <BookmarkIcon className="w-4 h-4" filled={watchlist.length > 0} />
            <span className="hidden md:inline">Watchlist</span>
            {watchlist.length > 0 && (
              <span className="text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-cyan-500 text-white leading-none">
                {watchlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleTheme}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#141923] border border-slate-200 dark:border-[#222A3A] hover:border-cyan-500/40 transition-all"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? (
              <SunIcon className="w-[18px] h-[18px] text-amber-400" />
            ) : (
              <MoonIcon className="w-[18px] h-[18px] text-slate-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
