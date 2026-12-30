import { useState } from "react";
import { Link } from "react-router-dom";
import { getPosterUrl } from "../config";
import {
  formatDate,
  formatRating,
  formatCompactNumber,
  getGenreNames,
  getRatingBarColor,
} from "../constants/genres";
import { BookmarkIcon, StarIcon, FilmIcon } from "./Icons";
import { useWatchlist } from "../context/WatchlistContext";

export const MovieTableRow = ({ movie, index }) => {
  const { id, title, original_title, poster_path, release_date, vote_average, vote_count } =
    movie;
  const displayTitle = title || original_title || "Untitled";
  const imageUrl = getPosterUrl(poster_path, "w92");
  const [imgFailed, setImgFailed] = useState(false);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(id);
  const genres = getGenreNames(movie).slice(0, 2);
  const ratingPct = Math.min(Math.max(((vote_average || 0) / 10) * 100, 0), 100);

  return (
    <tr className="group border-b border-slate-200/70 dark:border-[#1E2534] last:border-b-0 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
      <td className="py-3 pl-4 pr-2 text-xs font-mono text-slate-400 dark:text-slate-500 w-10 hidden sm:table-cell">
        {String(index + 1).padStart(2, "0")}
      </td>
      <td className="py-3 px-3">
        <Link to={`/movie/${id}`} className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-14 rounded-lg overflow-hidden shrink-0 bg-slate-200 dark:bg-[#0F131B] border border-slate-200/60 dark:border-[#222A3A]">
            {imageUrl && !imgFailed ? (
              <img
                src={imageUrl}
                alt={displayTitle}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                <FilmIcon className="w-4 h-4" />
              </div>
            )}
          </div>
          <div className="min-w-0 max-w-[155px] xs:max-w-[220px] sm:max-w-none">
            <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 truncate transition-colors">
              {displayTitle}
            </p>
            <div className="mt-1 flex flex-wrap gap-1 md:hidden">
              <span className="text-[11px] font-mono text-slate-500">
                {formatDate(release_date)}
              </span>
            </div>
          </div>
        </Link>
      </td>
      <td className="py-3 px-3 hidden lg:table-cell">
        <div className="flex flex-wrap gap-1">
          {genres.length > 0 ? (
            genres.map((genre) => (
              <span
                key={genre}
                className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400"
              >
                {genre}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400">—</span>
          )}
        </div>
      </td>
      <td className="py-3 px-3 text-xs font-mono text-slate-600 dark:text-slate-400 hidden md:table-cell whitespace-nowrap">
        {formatDate(release_date)}
      </td>
      <td className="py-3 px-3 whitespace-nowrap">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 w-11">
            <StarIcon className="w-3.5 h-3.5 text-amber-400" filled />
            {formatRating(vote_average)}
          </span>
          <div className="hidden lg:block w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full ${getRatingBarColor(vote_average || 0)}`}
              style={{ width: `${ratingPct}%` }}
            />
          </div>
        </div>
      </td>
      <td className="py-3 px-3 text-xs font-mono text-slate-500 dark:text-slate-400 hidden lg:table-cell whitespace-nowrap">
        {formatCompactNumber(vote_count)}
      </td>
      <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
        <button
          type="button"
          onClick={() => toggleWatchlist(movie)}
          className={`inline-flex items-center justify-center p-2 rounded-lg border transition-colors ${
            saved
              ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30"
              : "text-slate-400 border-slate-200 dark:border-[#222A3A] hover:text-cyan-500 hover:border-cyan-500/30"
          }`}
          aria-label={saved ? "Remove from watchlist" : "Add to watchlist"}
          title={saved ? "Remove from watchlist" : "Add to watchlist"}
        >
          <BookmarkIcon className="w-4 h-4" filled={saved} />
        </button>
      </td>
    </tr>
  );
};
