import { useState, useEffect, useCallback } from "react";
import { API_KEY, TMDB_BASE_URL } from "../config";

export const useFetch = (apiPath, queryTerm = "", page = 1, skip = false) => {
  const [data, setData] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  const safeQuery = typeof queryTerm === "string" ? queryTerm.trim() : "";
  const safePage = Number.isInteger(page) && page > 0 ? Math.min(page, 500) : 1;

  const params = new URLSearchParams({
    api_key: API_KEY,
    page: String(safePage),
  });
  if (safeQuery) {
    params.set("query", safeQuery);
  }
  const url = `${TMDB_BASE_URL}/${apiPath}?${params.toString()}`;

  useEffect(() => {
    if (skip) {
      setData([]);
      setTotalPages(1);
      setTotalResults(0);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();

    async function fetchMovies() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }
        const json = await response.json();
        const rawResults = Array.isArray(json.results) ? json.results : [];
        // Deduplicate by movie ID to avoid React key collisions across pages
        const seen = new Set();
        const uniqueResults = rawResults.filter((item) => {
          if (!item || seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        });
        setData(uniqueResults);
        setTotalPages(Math.min(json.total_pages || 1, 500));
        setTotalResults(json.total_results || uniqueResults.length);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Failed to fetch movies");
        setData([]);
        setTotalPages(1);
        setTotalResults(0);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMovies();
    return () => controller.abort();
  }, [url, skip, reloadKey]);

  return { data, totalPages, totalResults, loading, error, retry };
};
