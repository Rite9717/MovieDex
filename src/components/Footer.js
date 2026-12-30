import { Link } from "react-router-dom";
import { LogoMark, GithubIcon } from "./Icons";

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-slate-200/80 dark:border-[#1E2534] bg-white/60 dark:bg-[#0B0E14]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-center gap-3">
            <LogoMark className="w-7 h-7" />
            <div>
              <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Movie<span className="text-cyan-500">Dex</span>
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Movie discovery dashboard &amp; adaptive HLS cinema player.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Link to="/" className="hover:text-cyan-500 transition-colors">
              Discover
            </Link>
            <Link to="/movie/popular" className="hover:text-cyan-500 transition-colors">
              Popular
            </Link>
            <Link to="/movie/top" className="hover:text-cyan-500 transition-colors">
              Top Rated
            </Link>
            <Link to="/movie/watch" className="hover:text-cyan-500 transition-colors">
              Watch Now
            </Link>
            <a
              href="https://github.com/Rite9717/MovieDex"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              GitHub
            </a>
            <a
              href="https://x.com/Riteshkuma97619"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              X / Twitter
            </a>
            <a
              href="https://www.instagram.com/rite_261"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Instagram
            </a>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-[#1E2534] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400 dark:text-slate-500">
          <span>© {year} MovieDex. All rights reserved.</span>
          <span>Data provided by The Movie Database (TMDB).</span>
        </div>
      </div>
    </footer>
  );
};
