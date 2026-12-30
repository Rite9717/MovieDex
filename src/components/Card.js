import { useState } from "react";
import { Link } from "react-router-dom";
import { getPosterUrl } from "../config";
import {
  formatRating,
  formatYear,
  getGenreNames,
  getRatingBadgeClasses,
} from "../constants/genres";
import { BookmarkIcon, StarIcon, FilmIcon } from "./Icons";
import { useWatchlist } from "../context/WatchlistContext";

export const Card = ({ movie }) => {
  const { id, title, original_title, overview, poster_path, release_date, vote_average } =
    movie;
  const displayTitle = title || original_title || "Untitled";
  const imageUrl = getPosterUrl(poster_path, "w500");
  const [imgFailed, setImgFailed] = useState(false);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(id);
  const genres = getGenreNames(movie).slice(0, 2);

  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(movie);
  };

  return (
    <article className="group flex flex-col bg-white dark:bg-[#141923] rounded-2xl overflow-hidden border border-slate-200/80 dark:border-[#222A3A] hover:border-cyan-500/40 dark:hover:border-cyan-500/40 shadow-sm hover:shadow-card transition-all duration-300 hover:-translate-y-1">
      <Link to={`/movie/${id}`} className="relative aspect-[2/3] w-full overflow-hidden bg-slate-200 dark:bg-[#0F131B]">
        {imageUrl && !imgFailed ? (
          <img
            src={imageUrl}
            alt={displayTitle}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 dark:text-slate-600 p-4 text-center">
            <FilmIcon className="w-10 h-10" />
            <span className="text-xs font-medium">No Poster Available</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute inset-x-0 top-0 p-2.5 flex items-start justify-between gap-2 bg-gradient-to-b from-black/75 via-black/25 to-transparent">
          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-950/85 backdrop-blur-md text-slate-100 border border-white/15">
            {formatYear(release_date)}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md backdrop-blur-md border shadow-sm ${getRatingBadgeClasses(
              vote_average
            )}`}
          >
            <StarIcon className="w-3 h-3 text-amber-400" filled />
            {formatRating(vote_average)}
          </span>
        </div>

        {/* Hover Overlay + Watchlist Toggle */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/55 to-transparent flex items-end justify-between gap-2 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
          <span className="text-xs font-semibold text-white bg-cyan-500/90 hover:bg-cyan-500 px-3 py-1.5 rounded-lg backdrop-blur-sm">
            Details
          </span>
          <button
            type="button"
            onClick={handleWatchlistClick}
            className={`p-2 rounded-lg backdrop-blur-md border transition-colors ${
              saved
                ? "bg-cyan-500 text-white border-cyan-400"
                : "bg-black/60 text-white border-white/20 hover:bg-white/20"
            }`}
            aria-label={saved ? "Remove from watchlist" : "Add to watchlist"}
            title={saved ? "Remove from watchlist" : "Add to watchlist"}
          >
            <BookmarkIcon className="w-4 h-4" filled={saved} />
          </button>
        </div>
      </Link>

      <div className="p-3.5 flex flex-col flex-1">
        <Link to={`/movie/${id}`}>
          <h3 className="font-display font-bold text-[15px] leading-snug text-slate-900 dark:text-slate-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-2">
            {displayTitle}
          </h3>
        </Link>

        {genres.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {genres.map((genre) => (
              <span
                key={genre}
                className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-white/[0.06]"
              >
                {genre}
              </span>
            ))}
          </div>
        )}

        <p className="mt-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
          {overview || "No synopsis available for this title."}
        </p>
      </div>
    </article>
  );
};
