import { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import { useTitle } from "../hooks/useTitle";
import { getBackdropUrl } from "../config";
import {
  FILTER_GENRES,
  formatCompactNumber,
  formatRating,
  formatYear,
  getGenreNames,
} from "../constants/genres";
import {
  Card,
  MovieTableRow,
  Pagination,
  SkeletonCard,
  SkeletonHero,
} from "../components";
import {
  StarIcon,
  BookmarkIcon,
  PlayIcon,
  GridIcon,
  ListIcon,
  FilmIcon,
  TrendingUpIcon,
  UsersIcon,
  RefreshIcon,
  AlertCircleIcon,
} from "../components/Icons";
import { useWatchlist } from "../context/WatchlistContext";

export const MovieList = ({ apiPath, title, subtitle, badge = "Now Playing", showHero = true }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const { data: movies, totalPages, totalResults, loading, error, retry } = useFetch(
    apiPath,
    "",
    currentPage
  );
  useTitle(title || "Discover");

  const [selectedGenre, setSelectedGenre] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [viewMode, setViewMode] = useState("grid");
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  // Reset genre filter when switching categories
  useEffect(() => {
    setSelectedGenre("all");
    setSortBy("default");
  }, [apiPath]);

  const handlePageChange = (newPage) => {
    const safePage = Math.max(1, Math.min(newPage, totalPages));
    setSearchParams(safePage === 1 ? {} : { page: String(safePage) });
  };

  // Pick a compelling featured movie with a backdrop
  const heroMovie = useMemo(() => {
    if (!showHero || currentPage !== 1 || !movies.length) return null;
    return movies.find((m) => m.backdrop_path && m.overview) || movies[0];
  }, [showHero, currentPage, movies]);

  // Live dashboard KPIs from fetched page
  const stats = useMemo(() => {
    if (!movies.length) {
      return { avgRating: "0.0", topRating: "0.0", totalVotes: 0, releaseSpan: "—" };
    }
    const rated = movies.filter((m) => typeof m.vote_average === "number" && m.vote_average > 0);
    const avg = rated.length
      ? rated.reduce((sum, m) => sum + m.vote_average, 0) / rated.length
      : 0;
    const top = rated.length ? Math.max(...rated.map((m) => m.vote_average)) : 0;
    const votes = movies.reduce((sum, m) => sum + (m.vote_count || 0), 0);
    const years = movies
      .map((m) => parseInt(String(m.release_date || "").slice(0, 4), 10))
      .filter((y) => !Number.isNaN(y));
    const span =
      years.length > 0
        ? Math.min(...years) === Math.max(...years)
          ? String(Math.max(...years))
          : `${Math.min(...years)}–${Math.max(...years)}`
        : "—";

    return {
      avgRating: avg.toFixed(1),
      topRating: top.toFixed(1),
      totalVotes: votes,
      releaseSpan: span,
    };
  }, [movies]);

  // Filtered and sorted list
  const visibleMovies = useMemo(() => {
    let list = movies;
    if (selectedGenre !== "all") {
      list = list.filter(
        (m) => Array.isArray(m.genre_ids) && m.genre_ids.includes(selectedGenre)
      );
    }
    if (sortBy === "rating") {
      list = [...list].sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    } else if (sortBy === "newest") {
      list = [...list].sort((a, b) =>
        String(b.release_date || "").localeCompare(String(a.release_date || ""))
      );
    } else if (sortBy === "popular") {
      list = [...list].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    } else if (sortBy === "title") {
      list = [...list].sort((a, b) =>
        String(a.title || a.original_title || "").localeCompare(
          String(b.title || b.original_title || "")
        )
      );
    }
    return list;
  }, [movies, selectedGenre, sortBy]);

  const heroSaved = heroMovie ? isInWatchlist(heroMovie.id) : false;
  const heroBackdrop = heroMovie ? getBackdropUrl(heroMovie.backdrop_path, "w1280") : null;

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-7 animate-fadeIn">
      {/* Featured Hero Spotlight */}
      {showHero && currentPage === 1 && (
        loading ? (
          <SkeletonHero />
        ) : heroMovie ? (
          <section className="relative rounded-3xl overflow-hidden border border-slate-200/80 dark:border-[#222A3A] shadow-card bg-[#0B0E14] min-h-[320px] sm:min-h-[380px] flex items-end">
            {heroBackdrop && (
              <img
                src={heroBackdrop}
                alt={heroMovie.title || heroMovie.original_title}
                className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#07090E]/95 via-[#07090E]/75 to-[#07090E]/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07090E]/95 via-transparent to-transparent" />

            <div className="relative z-10 p-6 sm:p-10 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 mb-3.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 backdrop-blur-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  {badge}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-black/50 text-amber-300 border border-white/10 backdrop-blur-md">
                  <StarIcon className="w-3.5 h-3.5" filled />
                  {formatRating(heroMovie.vote_average)}
                </span>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-black/50 text-slate-200 border border-white/10 backdrop-blur-md">
                  {formatYear(heroMovie.release_date)}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.1]">
                {heroMovie.title || heroMovie.original_title}
              </h1>

              {getGenreNames(heroMovie).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {getGenreNames(heroMovie)
                    .slice(0, 3)
                    .map((g) => (
                      <span
                        key={g}
                        className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-white/10 text-slate-200 backdrop-blur-sm border border-white/10"
                      >
                        {g}
                      </span>
                    ))}
                </div>
              )}

              <p className="mt-4 text-sm sm:text-[15px] text-slate-300 leading-relaxed line-clamp-3">
                {heroMovie.overview}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={`/movie/${heroMovie.id}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-glow transition-all"
                >
                  <FilmIcon className="w-4 h-4" />
                  Explore Details
                </Link>
                <button
                  type="button"
                  onClick={() => toggleWatchlist(heroMovie)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border backdrop-blur-md transition-all ${
                    heroSaved
                      ? "bg-cyan-500/20 text-cyan-200 border-cyan-400/40"
                      : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                  }`}
                >
                  <BookmarkIcon className="w-4 h-4" filled={heroSaved} />
                  {heroSaved ? "Saved" : "Watchlist"}
                </button>
                <Link
                  to="/movie/watch"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-black/40 hover:bg-black/60 text-slate-100 border border-white/15 backdrop-blur-md transition-all"
                >
                  <PlayIcon className="w-4 h-4 text-cyan-400" filled />
                  Watch Stream
                </Link>
              </div>
            </div>
          </section>
        ) : null
      )}

      {/* Dashboard KPI Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4" aria-label="Catalog Metrics">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Catalog Titles
            </span>
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <FilmIcon className="w-4 h-4" />
            </span>
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {loading ? "—" : formatCompactNumber(totalResults)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
            Page {currentPage} of {totalPages}
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Average Score
            </span>
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
              <StarIcon className="w-4 h-4" filled />
            </span>
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {loading ? "—" : `${stats.avgRating}`}
            <span className="text-sm font-normal text-slate-400">/10</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
            Across {movies.length} titles on page
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Peak Rating
            </span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
              <TrendingUpIcon className="w-4 h-4" />
            </span>
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {loading ? "—" : stats.topRating}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
            Release window {stats.releaseSpan}
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Audience Votes
            </span>
            <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <UsersIcon className="w-4 h-4" />
            </span>
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {loading ? "—" : formatCompactNumber(stats.totalVotes)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
            Verified TMDB community votes
          </p>
        </div>
      </section>

      {/* Section Header & Controls Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort movies"
              className="h-9 px-3 rounded-xl text-xs font-medium bg-white dark:bg-[#141923] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#222A3A] focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="default">Sort: Featured</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
              <option value="popular">Most Popular</option>
              <option value="title">Title (A–Z)</option>
            </select>

            {/* Grid / Table View Switcher */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#141923] border border-slate-200 dark:border-[#222A3A]"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-[#222A3A] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
                aria-pressed={viewMode === "grid"}
              >
                <GridIcon className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  viewMode === "table"
                    ? "bg-white dark:bg-[#222A3A] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
                aria-pressed={viewMode === "table"}
              >
                <ListIcon className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Genre Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {FILTER_GENRES.map((genre) => {
            const active = selectedGenre === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => setSelectedGenre(genre.id)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  active
                    ? "bg-cyan-600 text-white border-cyan-600 shadow-sm"
                    : "bg-white dark:bg-[#141923] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-[#222A3A] hover:border-cyan-500/40 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {genre.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Error State */}
      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircleIcon className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-semibold text-rose-700 dark:text-rose-300">
                Could not load movies
              </h3>
              <p className="text-sm text-rose-600/80 dark:text-rose-200/80 mt-0.5">
                {error}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-500 text-white shrink-0 transition-colors"
          >
            <RefreshIcon className="w-4 h-4" />
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && !error && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      )}

      {/* Content: Grid or Table */}
      {!loading && !error && (
        <>
          {visibleMovies.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#2A3346] p-12 text-center bg-white/50 dark:bg-[#141923]/50">
              <FilmIcon className="w-10 h-10 mx-auto text-slate-400 mb-3" />
              <h3 className="font-display text-lg font-bold text-slate-800 dark:text-slate-100">
                No titles match this filter
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4">
                Try selecting a different genre or clearing your filters.
              </p>
              {selectedGenre !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedGenre("all")}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-white transition-colors"
                >
                  Show All Genres
                </button>
              )}
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
              {visibleMovies.map((movie) => (
                <Card key={movie.id} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] overflow-hidden shadow-sm">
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
                    {visibleMovies.map((movie, index) => (
                      <MovieTableRow key={movie.id} movie={movie} index={index} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </main>
  );
};
