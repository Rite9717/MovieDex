import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTitle } from "../hooks/useTitle";
import { useWatchlist } from "../context/WatchlistContext";
import { getGenreNames } from "../constants/genres";
import { Card, MovieTableRow } from "../components";
import {
  BookmarkIcon,
  GridIcon,
  ListIcon,
  TrashIcon,
  CompassIcon,
  StarIcon,
  FilmIcon,
} from "../components/Icons";

export const Watchlist = () => {
  useTitle("My Watchlist");
  const { watchlist, clearWatchlist } = useWatchlist();
  const [viewMode, setViewMode] = useState("grid");
  const [confirmClear, setConfirmClear] = useState(false);

  const metrics = useMemo(() => {
    if (!watchlist.length) return { avgRating: "0.0", genreCount: 0 };
    const avg =
      watchlist.reduce((acc, m) => acc + (m.vote_average || 0), 0) / watchlist.length;
    const uniqueGenres = new Set();
    watchlist.forEach((m) => getGenreNames(m).forEach((g) => uniqueGenres.add(g)));
    return { avgRating: avg.toFixed(1), genreCount: uniqueGenres.size };
  }, [watchlist]);

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-mono font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-1">
            Personal Library
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            My Watchlist
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Movies saved locally in your browser so you never lose track of what to watch next.
          </p>
        </div>

        {watchlist.length > 0 && (
          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#141923] border border-slate-200 dark:border-[#222A3A]">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-[#222A3A] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500"
                }`}
              >
                <GridIcon className="w-3.5 h-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                  viewMode === "table"
                    ? "bg-white dark:bg-[#222A3A] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500"
                }`}
              >
                <ListIcon className="w-3.5 h-3.5" />
                List
              </button>
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
              >
                <TrashIcon className="w-3.5 h-3.5" />
                Clear All
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    clearWatchlist();
                    setConfirmClear(false);
                  }}
                  className="h-9 px-3 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="h-9 px-3 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-[#222A3A] text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mini KPIs */}
      {watchlist.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Saved Titles</p>
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {watchlist.length}
              </p>
            </div>
            <BookmarkIcon className="w-6 h-6 text-cyan-500" filled />
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Average Rating</p>
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {metrics.avgRating}
              </p>
            </div>
            <StarIcon className="w-6 h-6 text-amber-400" filled />
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Unique Genres</p>
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {metrics.genreCount}
              </p>
            </div>
            <FilmIcon className="w-6 h-6 text-indigo-400" />
          </div>
        </div>
      )}

      {/* Empty State */}
      {watchlist.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-[#2A3346] p-14 text-center bg-white/50 dark:bg-[#141923]/40">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center mb-4">
            <BookmarkIcon className="w-7 h-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Your watchlist is empty
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
            Click the bookmark icon on any movie card or detail page to build your personal queue.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-glow hover:from-cyan-400 hover:to-teal-400 transition-all"
          >
            <CompassIcon className="w-4 h-4" />
            Explore Movies
          </Link>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {watchlist.map((movie) => (
            <Card key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#222A3A] bg-slate-50/80 dark:bg-[#0F131B] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 pl-4 pr-2 hidden sm:table-cell">#</th>
                  <th className="py-3 px-3">Title</th>
                  <th className="py-3 px-3 hidden lg:table-cell">Genres</th>
                  <th className="py-3 px-3 hidden md:table-cell">Release</th>
                  <th className="py-3 px-3">Rating</th>
                  <th className="py-3 px-3 hidden lg:table-cell">Votes</th>
                  <th className="py-3 pl-2 pr-4 text-right">Save</th>
                </tr>
              </thead>
              <tbody>
                {watchlist.map((movie, index) => (
                  <MovieTableRow key={movie.id} movie={movie} index={index} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};
