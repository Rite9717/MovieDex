import React from "react";
import { NavLink, Link } from "react-router-dom";
import {
  LogoMark,
  CompassIcon,
  FlameIcon,
  StarIcon,
  CalendarIcon,
  PlayIcon,
  BookmarkIcon,
  SunIcon,
  MoonIcon,
  CloseIcon,
  GithubIcon,
} from "./Icons";
import { useWatchlist } from "../context/WatchlistContext";

const discoverLinks = [
  { to: "/", label: "Discover", icon: CompassIcon, end: true },
  { to: "/movie/popular", label: "Popular", icon: FlameIcon },
  { to: "/movie/top", label: "Top Rated", icon: StarIcon },
  { to: "/movie/upcoming", label: "Upcoming", icon: CalendarIcon },
];

const libraryLinks = [
  { to: "/movie/watch", label: "Watch Now", icon: PlayIcon, badge: "HLS" },
  { to: "/watchlist", label: "Watchlist", icon: BookmarkIcon, count: true },
];

export const Sidebar = ({ isOpen, onClose, dark, onToggleTheme }) => {
  const { watchlist } = useWatchlist();

  const linkClasses = ({ isActive }) =>
    `group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
      isActive
        ? "bg-gradient-to-r from-cyan-500/15 to-teal-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25 shadow-sm"
        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-slate-100 border border-transparent"
    }`;

  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-200 lg:hidden ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-white dark:bg-[#0F131B] border-r border-slate-200 dark:border-[#1E2534] transition-transform duration-250 ease-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Primary Navigation"
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-[#1E2534]">
          <Link to="/" onClick={onClose} className="flex items-center gap-3 group">
            <LogoMark className="w-9 h-9 transition-transform duration-200 group-hover:scale-105" />
            <div className="leading-tight">
              <span className="block font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                Movie<span className="text-cyan-500">Dex</span>
              </span>
              <span className="block text-[10px] font-mono font-medium uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                Cinema Hub
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
            aria-label="Close sidebar"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-7">
          <div>
            <p className="px-3.5 mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Browse Catalog
            </p>
            <ul className="space-y-1">
              {discoverLinks.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink to={to} end={end} onClick={onClose} className={linkClasses}>
                    <span className="flex items-center gap-3">
                      <Icon className="w-[18px] h-[18px]" />
                      <span>{label}</span>
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="px-3.5 mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Library & Stream
            </p>
            <ul className="space-y-1">
              {libraryLinks.map(({ to, label, icon: Icon, badge, count }) => (
                <li key={to}>
                  <NavLink to={to} onClick={onClose} className={linkClasses}>
                    <span className="flex items-center gap-3">
                      <Icon className="w-[18px] h-[18px]" />
                      <span>{label}</span>
                    </span>
                    {badge && (
                      <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                        {badge}
                      </span>
                    )}
                    {count && watchlist.length > 0 && (
                      <span className="text-[11px] font-mono font-semibold min-w-[22px] text-center px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                        {watchlist.length}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Tip Card */}
          <div className="mx-1 p-3.5 rounded-xl bg-gradient-to-br from-cyan-500/10 via-teal-500/5 to-transparent border border-cyan-500/20">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 mb-1">
              Live Streaming Studio
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              Adaptive HLS playback with quality control and custom stream support.
            </p>
            <Link
              to="/movie/watch"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500"
            >
              <PlayIcon className="w-3.5 h-3.5" filled />
              Open Player
            </Link>
          </div>
        </nav>

        {/* Footer Controls */}
        <div className="p-3 border-t border-slate-200/80 dark:border-[#1E2534] space-y-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] transition-colors"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            <span className="flex items-center gap-2.5">
              {dark ? <MoonIcon className="w-4 h-4 text-cyan-400" /> : <SunIcon className="w-4 h-4 text-amber-500" />}
              <span>{dark ? "Dark Mode" : "Light Mode"}</span>
            </span>
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                dark ? "bg-cyan-600" : "bg-amber-500"
              }`}
              aria-hidden="true"
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                  dark ? "translate-x-[18px]" : "translate-x-1"
                }`}
              />
            </span>
          </button>

          <div className="flex items-center justify-between px-2 pt-1 text-[11px] text-slate-400 dark:text-slate-500">
            <span>Powered by TMDB</span>
            <a
              href="https://github.com/Rite9717/MovieDex"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              aria-label="MovieDex GitHub Repository"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </aside>
    </>
  );
};
