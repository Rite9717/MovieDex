import { useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import { useTitle } from "../hooks/useTitle";
import { Card, MovieTableRow, Pagination, SkeletonCard } from "../components";
import {
  SearchIcon,
  GridIcon,
  ListIcon,
  AlertCircleIcon,
  RefreshIcon,
  FilmIcon,
} from "../components/Icons";

const QUICK_SEARCHES = [
  "Interstellar",
  "Dune",
  "Oppenheimer",
  "Inception",
  "Spider-Man",
  "Batman",
];

export const Search = ({ apiPath }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawQuery = searchParams.get("q") || "";
  const queryTerm = rawQuery.trim();
  const currentPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const [draft, setDraft] = useState(queryTerm);
  const [sortBy, setSortBy] = useState("default");
  const [viewMode, setViewMode] = useState("grid");

  const { data: movies, totalPages, totalResults, loading, error, retry } = useFetch(
    apiPath,
    queryTerm,
    currentPage,
    !queryTerm
  );

  useTitle(queryTerm ? `Search: ${queryTerm}` : "Search Movies");

  const visibleMovies = useMemo(() => {
    if (sortBy === "rating") {
      return [...movies].sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    }
    if (sortBy === "newest") {
      return [...movies].sort((a, b) =>
        String(b.release_date || "").localeCompare(String(a.release_date || ""))
      );
    }
    if (sortBy === "popular") {
      return [...movies].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    }
    return movies;
  }, [movies, sortBy]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    navigate(`/search?q=${encodeURIComponent(cleaned)}`);
  };

  const handlePageChange = (newPage) => {
    const safePage = Math.max(1, Math.min(newPage, totalPages));
    setSearchParams({
      q: queryTerm,
      ...(safePage > 1 ? { page: String(safePage) } : {}),
    });
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn">
      {/* Header Panel */}
      <section className="rounded-3xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-1.5">
              Catalog Search
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              {!queryTerm
                ? "Search the Movie Database"
                : loading
                ? `Searching for “${queryTerm}”…`
                : `Results for “${queryTerm}”`}
            </h1>
            {queryTerm && !loading && !error && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Found{" "}
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {totalResults.toLocaleString()}
                </span>{" "}
                matching {totalResults === 1 ? "title" : "titles"}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-80">
              <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Refine search..."
                className="w-full h-10 pl-10 pr-4 rounded-xl text-sm bg-slate-100 dark:bg-[#0F131B] text-slate-900 dark:text-white border border-slate-200 dark:border-[#222A3A] focus:outline-none focus:border-cyan-500"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 rounded-xl text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-white shrink-0 transition-colors"
            >
              Search
            </button>
          </form>
        </div>

        {/* View & Sort Controls */}
        {queryTerm && movies.length > 0 && !loading && (
          <div className="mt-5 pt-5 border-t border-slate-200/70 dark:border-[#1E2534] flex flex-wrap items-center justify-between gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort search results"
              className="h-9 px-3 rounded-xl text-xs font-medium bg-slate-50 dark:bg-[#0F131B] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#222A3A] focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="default">Sort: Relevance</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
              <option value="popular">Most Popular</option>
            </select>

            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#0F131B] border border-slate-200 dark:border-[#222A3A]">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-[#222A3A] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <GridIcon className="w-3.5 h-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  viewMode === "table"
                    ? "bg-white dark:bg-[#222A3A] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <ListIcon className="w-3.5 h-3.5" />
                List
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Empty Query Suggestions */}
      {!queryTerm && (
        <section className="rounded-3xl border border-dashed border-slate-300 dark:border-[#2A3346] p-12 text-center bg-white/50 dark:bg-[#141923]/40">
          <SearchIcon className="w-10 h-10 mx-auto text-cyan-500/70 mb-3" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Start exploring by title
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
            Type a movie name above or pick one of these popular searches:
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {QUICK_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setDraft(term);
                  navigate(`/search?q=${encodeURIComponent(term)}`);
                }}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-[#1A202E] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#2A3346] hover:border-cyan-500/50 hover:text-cyan-500 transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircleIcon className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-semibold text-rose-700 dark:text-rose-300">
                Search failed
              </h3>
              <p className="text-sm text-rose-600/80 dark:text-rose-200/80 mt-0.5">
                {error}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-500 text-white"
          >
            <RefreshIcon className="w-4 h-4" />
            Retry
          </button>
        </div>
      )}

      {/* Loading */}
      {queryTerm && loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      )}

      {/* No Results */}
      {queryTerm && !loading && !error && visibleMovies.length === 0 && (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-[#2A3346] p-12 text-center bg-white/50 dark:bg-[#141923]/40">
          <FilmIcon className="w-10 h-10 mx-auto text-slate-400 mb-3" />
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            No matches for “{queryTerm}”
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Check spelling or try a broader keyword.
          </p>
        </div>
      )}

      {/* Results */}
      {queryTerm && !loading && !error && visibleMovies.length > 0 && (
        <>
          {viewMode === "grid" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
              {visibleMovies.map((movie) => (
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
