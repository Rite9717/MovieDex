import { Link } from "react-router-dom";
import { useTitle } from "../hooks/useTitle";
import { Button } from "../components";
import { CompassIcon, FilmIcon, PlayIcon } from "../components/Icons";

export const PageNotFound = () => {
  useTitle("Page Not Found");

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-16 animate-fadeIn">
      <div className="max-w-lg w-full text-center p-10 rounded-3xl bg-white dark:bg-[#141923] border border-slate-200 dark:border-[#222A3A] shadow-card">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-500 flex items-center justify-center mb-5">
          <FilmIcon className="w-8 h-8" />
        </div>
        <p className="font-mono text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          404
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-slate-800 dark:text-slate-100">
          Scene Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          The page you are looking for doesn&apos;t exist on MovieDex or may have been moved.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button variant="primary">
              <CompassIcon className="w-4 h-4" />
              Back to Discover
            </Button>
          </Link>
          <Link to="/movie/watch">
            <Button variant="secondary">
              <PlayIcon className="w-4 h-4 text-cyan-500" filled />
              Watch Now
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
};
