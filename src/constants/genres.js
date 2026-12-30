export const GENRE_MAP = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
};

export const FILTER_GENRES = [
  { id: "all", name: "All Genres" },
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 18, name: "Drama" },
  { id: 27, name: "Horror" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
];

export const formatRating = (value) => {
  if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
    return "NR";
  }
  return value.toFixed(1);
};

export const getRatingBadgeClasses = (value) => {
  if (typeof value !== "number" || value <= 0) {
    return "bg-slate-950/85 text-slate-200 border-slate-500/50";
  }
  if (value >= 7.5) {
    return "bg-slate-950/85 text-emerald-300 border-emerald-400/50";
  }
  if (value >= 6.0) {
    return "bg-slate-950/85 text-amber-300 border-amber-400/50";
  }
  return "bg-slate-950/85 text-rose-300 border-rose-400/50";
};

export const getRatingBarColor = (value) => {
  if (value >= 7.5) return "bg-emerald-500";
  if (value >= 6.0) return "bg-amber-500";
  return "bg-rose-500";
};

export const formatYear = (dateStr) => {
  if (!dateStr) return "TBA";
  const year = String(dateStr).slice(0, 4);
  return /^\d{4}$/.test(year) ? year : "TBA";
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "TBA";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const formatRuntime = (minutes) => {
  if (!minutes || minutes <= 0) return "N/A";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
};

export const formatCurrency = (amount) => {
  if (typeof amount !== "number" || amount <= 0) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatCompactCurrency = (amount) => {
  if (typeof amount !== "number" || amount <= 0) return "N/A";
  if (amount >= 1e9) return `$${(amount / 1e9).toFixed(2)}B`;
  if (amount >= 1e6) return `$${(amount / 1e6).toFixed(1)}M`;
  if (amount >= 1e3) return `$${(amount / 1e3).toFixed(0)}K`;
  return `$${amount}`;
};

export const formatCompactNumber = (num) => {
  if (typeof num !== "number" || num <= 0) return "0";
  if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return num.toLocaleString();
};

export const getGenreNames = (movie) => {
  if (Array.isArray(movie?.genres) && movie.genres.length > 0) {
    return movie.genres.map((g) => g.name).filter(Boolean);
  }
  if (Array.isArray(movie?.genre_ids) && movie.genre_ids.length > 0) {
    return movie.genre_ids.map((id) => GENRE_MAP[id]).filter(Boolean);
  }
  return [];
};
