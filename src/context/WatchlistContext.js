import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "moviedex_watchlist";
const WatchlistContext = createContext(null);

const readInitialWatchlist = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const WatchlistProvider = ({ children }) => {
  const [watchlist, setWatchlist] = useState(readInitialWatchlist);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchlist]);

  const isInWatchlist = useCallback(
    (movieId) => watchlist.some((item) => item.id === Number(movieId)),
    [watchlist]
  );

  const toggleWatchlist = useCallback((movie) => {
    if (!movie || !movie.id) return;
    setWatchlist((prev) => {
      const exists = prev.some((item) => item.id === movie.id);
      if (exists) {
        return prev.filter((item) => item.id !== movie.id);
      }
      const snapshot = {
        id: movie.id,
        title: movie.title || movie.original_title || "Untitled",
        original_title: movie.original_title || movie.title || "Untitled",
        overview: movie.overview || "",
        poster_path: movie.poster_path || null,
        backdrop_path: movie.backdrop_path || null,
        release_date: movie.release_date || "",
        vote_average: movie.vote_average || 0,
        vote_count: movie.vote_count || 0,
        popularity: movie.popularity || 0,
        genre_ids:
          Array.isArray(movie.genre_ids) && movie.genre_ids.length > 0
            ? movie.genre_ids
            : Array.isArray(movie.genres)
            ? movie.genres.map((g) => g.id)
            : [],
        addedAt: Date.now(),
      };
      return [snapshot, ...prev];
    });
  }, []);

  const removeFromWatchlist = useCallback((movieId) => {
    setWatchlist((prev) => prev.filter((item) => item.id !== Number(movieId)));
  }, []);

  const clearWatchlist = useCallback(() => {
    setWatchlist([]);
  }, []);

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        isInWatchlist,
        toggleWatchlist,
        removeFromWatchlist,
        clearWatchlist,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error("useWatchlist must be used inside WatchlistProvider");
  }
  return ctx;
};
