import { Route, Routes } from "react-router-dom";
import {
  MovieList,
  MovieDetail,
  PageNotFound,
  Search,
  Player,
  Watchlist,
} from "../Pages";

export const AllRoute = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <MovieList
            apiPath="movie/now_playing"
            title="Now Playing"
            subtitle="Fresh theatrical releases currently trending in cinemas worldwide."
            badge="Now Playing"
            showHero
          />
        }
      />
      <Route
        path="/movie/popular"
        element={
          <MovieList
            apiPath="movie/popular"
            title="Popular Movies"
            subtitle="The most watched and talked-about titles right now."
            badge="Trending"
            showHero
          />
        }
      />
      <Route
        path="/movie/top"
        element={
          <MovieList
            apiPath="movie/top_rated"
            title="Top Rated"
            subtitle="Critically acclaimed classics and highest-scoring films of all time."
            badge="Top Rated"
            showHero
          />
        }
      />
      <Route
        path="/movie/upcoming"
        element={
          <MovieList
            apiPath="movie/upcoming"
            title="Upcoming Releases"
            subtitle="Anticipated movies arriving soon to theaters near you."
            badge="Coming Soon"
            showHero
          />
        }
      />
      <Route path="/movie/watch" element={<Player />} />
      <Route path="/movie/:id" element={<MovieDetail />} />
      <Route path="/watchlist" element={<Watchlist />} />
      <Route path="/search" element={<Search apiPath="search/movie" />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};
