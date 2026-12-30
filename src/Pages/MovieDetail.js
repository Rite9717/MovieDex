import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTitle } from "../hooks/useTitle";
import {
  API_KEY,
  TMDB_BASE_URL,
  getBackdropUrl,
  getPosterUrl,
  getProfileUrl,
} from "../config";
import {
  formatCompactCurrency,
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatRating,
  formatRuntime,
  formatYear,
  getRatingBadgeClasses,
} from "../constants/genres";
import { Card } from "../components";
import {
  ArrowLeftIcon,
  BookmarkIcon,
  StarIcon,
  PlayIcon,
  ExternalLinkIcon,
  ShareIcon,
  CheckIcon,
  ClockIcon,
  FilmIcon,
  AlertCircleIcon,
  RefreshIcon,
  CloseIcon,
} from "../components/Icons";
import { useWatchlist } from "../context/WatchlistContext";

export const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [posterFailed, setPosterFailed] = useState(false);

  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = movie ? isInWatchlist(movie.id) : false;

  useTitle(movie?.title || "Movie Details");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMovie() {
      try {
        setLoading(true);
        setError(null);
        setPosterFailed(false);
        const url = `${TMDB_BASE_URL}/movie/${encodeURIComponent(
          id
        )}?api_key=${API_KEY}&append_to_response=credits,videos,recommendations`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Movie not found."
              : `Failed to fetch movie details (${response.status}).`
          );
        }
        const json = await response.json();
        setMovie(json);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Failed to load movie details.");
        setMovie(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMovie();
    return () => controller.abort();
  }, [id, reloadKey]);

  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, []);

  if (loading) {
    return (
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="h-[340px] rounded-3xl skeleton-shimmer" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      </main>
    );
  }

  if (error || !movie) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="rounded-3xl bg-white dark:bg-[#141923] border border-slate-200 dark:border-[#222A3A] p-10">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center mb-4">
            <AlertCircleIcon className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Unable to Load Movie
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {error || "This movie could not be found."}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-[#2A3346] text-slate-700 dark:text-slate-200 hover:border-cyan-500/40"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Go Back
            </button>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-white"
            >
              <RefreshIcon className="w-4 h-4" />
              Retry
            </button>
          </div>
        </div>
      </main>
    );
  }

  const displayTitle = movie.title || movie.original_title || "Untitled";
  const posterUrl = getPosterUrl(movie.poster_path, "w500");
  const backdropUrl = getBackdropUrl(movie.backdrop_path, "w1280");
  const cast = (movie.credits?.cast || []).slice(0, 10);
  const director = (movie.credits?.crew || []).find((c) => c.job === "Director");
  const recommendations = (movie.recommendations?.results || []).slice(0, 5);

  const trailer =
    (movie.videos?.results || []).find(
      (v) => v.site === "YouTube" && v.type === "Trailer" && v.official
    ) ||
    (movie.videos?.results || []).find(
      (v) => v.site === "YouTube" && v.type === "Trailer"
    ) ||
    (movie.videos?.results || []).find((v) => v.site === "YouTube");

  const hasFinancials = movie.budget > 0 && movie.revenue > 0;
  const roiPercent = hasFinancials
    ? Math.round(((movie.revenue - movie.budget) / movie.budget) * 100)
    : null;

  return (
    <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 animate-fadeIn">
      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back
      </button>

      {/* Hero Backdrop Card */}
      <section className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-[#222A3A] bg-[#0B0E14] shadow-card">
        {backdropUrl && (
          <img
            src={backdropUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/85 to-[#090B10]/60" />

        <div className="relative z-10 p-6 sm:p-10 flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* Poster */}
          <div className="w-48 sm:w-60 lg:w-72 shrink-0 mx-auto lg:mx-0">
            <div className="aspect-[2/3] rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-[#141923]">
              {posterUrl && !posterFailed ? (
                <img
                  src={posterUrl}
                  alt={displayTitle}
                  onError={() => setPosterFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-500">
                  <FilmIcon className="w-12 h-12" />
                  <span className="text-xs">No Poster</span>
                </div>
              )}
            </div>
          </div>

          {/* Info Column */}
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {movie.status && (
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  {movie.status}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${getRatingBadgeClasses(
                  movie.vote_average
                )}`}
              >
                <StarIcon className="w-3.5 h-3.5 text-amber-400" filled />
                {formatRating(movie.vote_average)}
                <span className="text-slate-400 font-normal ml-0.5">
                  ({formatCompactNumber(movie.vote_count)})
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-mono px-2.5 py-1 rounded-full bg-white/10 text-slate-200 border border-white/10">
                <ClockIcon className="w-3.5 h-3.5 text-slate-300" />
                {formatRuntime(movie.runtime)}
              </span>
              <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-white/10 text-slate-200 border border-white/10">
                {formatYear(movie.release_date)}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {displayTitle}
            </h1>

            {movie.tagline && (
              <p className="mt-2.5 text-base italic text-cyan-300/90">
                “{movie.tagline}”
              </p>
            )}

            {Array.isArray(movie.genres) && movie.genres.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {movie.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="text-xs font-medium px-3 py-1 rounded-lg bg-white/10 text-slate-100 border border-white/15 backdrop-blur-sm"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              {movie.overview || "No overview available for this movie."}
            </p>

            {director && (
              <p className="mt-4 text-sm text-slate-400">
                Directed by{" "}
                <span className="font-semibold text-white">{director.name}</span>
              </p>
            )}

            {/* Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {trailer && (
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-glow transition-all"
                >
                  <PlayIcon className="w-4 h-4" filled />
                  Watch Trailer
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleWatchlist(movie)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                  saved
                    ? "bg-cyan-500/20 text-cyan-200 border-cyan-400/40"
                    : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                }`}
              >
                <BookmarkIcon className="w-4 h-4" filled={saved} />
                {saved ? "In Watchlist" : "Add to Watchlist"}
              </button>

              {movie.imdb_id && (
                <a
                  href={`https://www.imdb.com/title/${movie.imdb_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/30 hover:bg-amber-500/30 transition-all"
                >
                  <span className="font-mono font-bold">IMDb</span>
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </a>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 text-slate-200 border border-white/15 hover:bg-white/20 transition-all"
              >
                {copied ? (
                  <>
                    <CheckIcon className="w-4 h-4 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <ShareIcon className="w-4 h-4" />
                    Share
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Box Office & Metadata KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Movie Financials and Metadata">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Release Date
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold text-slate-900 dark:text-white">
            {formatDate(movie.release_date)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {movie.original_language ? `Language: ${movie.original_language.toUpperCase()}` : "Global Release"}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Runtime
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold text-slate-900 dark:text-white">
            {formatRuntime(movie.runtime)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {movie.runtime > 0 ? `${movie.runtime} minutes total` : "Runtime unannounced"}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Production Budget
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold text-slate-900 dark:text-white">
            {formatCompactCurrency(movie.budget)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 truncate">
            {formatCurrency(movie.budget)}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Box Office Revenue
            </p>
            {roiPercent !== null && (
              <span
                className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded ${
                  roiPercent >= 0
                    ? "bg-emerald-500/15 text-emerald-500"
                    : "bg-rose-500/15 text-rose-500"
                }`}
              >
                {roiPercent >= 0 ? `+${roiPercent}%` : `${roiPercent}%`}
              </span>
            )}
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold text-slate-900 dark:text-white">
            {formatCompactCurrency(movie.revenue)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 truncate">
            {formatCurrency(movie.revenue)}
          </p>
        </div>
      </section>

      {/* Top Cast */}
      {cast.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Top Cast
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            {cast.map((person) => {
              const profile = getProfileUrl(person.profile_path, "w185");
              return (
                <div
                  key={person.cast_id || person.credit_id || person.id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A]"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-slate-200 dark:bg-[#0F131B] flex items-center justify-center text-slate-400 font-display font-bold text-sm">
                    {profile ? (
                      <img
                        src={profile}
                        alt={person.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (person.name || "?").charAt(0)
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {person.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {person.character || "Cast"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Production Companies */}
      {Array.isArray(movie.production_companies) && movie.production_companies.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Production Studios
          </p>
          <div className="flex flex-wrap gap-2">
            {movie.production_companies.map((company) => (
              <span
                key={company.id}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-white/[0.06]"
              >
                {company.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            More Like This
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {recommendations.map((rec) => (
              <Card key={rec.id} movie={rec} />
            ))}
          </div>
        </section>
      )}

      {/* Trailer Modal */}
      {trailerOpen && trailer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setTrailerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${displayTitle} Trailer`}
        >
          <div
            className="w-full max-w-4xl bg-[#0F131B] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-white/10">
              <h3 className="font-display font-semibold text-white text-sm sm:text-base truncate">
                {trailer.name || `${displayTitle} — Official Trailer`}
              </h3>
              <button
                type="button"
                onClick={() => setTrailerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                aria-label="Close trailer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                title={`${displayTitle} Trailer`}
                src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
