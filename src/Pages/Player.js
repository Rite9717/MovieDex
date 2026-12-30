import React, { useState } from "react";
import HlsPlayer from "../components/HlsPlayer";
import { useTitle } from "../hooks/useTitle";
import { PlayIcon, FilmIcon, CheckIcon } from "../components/Icons";

const STREAMS = [
  {
    id: "fantastic-four",
    name: "The Fantastic Four",
    subtitle: "Adaptive HLS · GCS Bucket",
    format: "HLS / m3u8",
    url: "https://storage.googleapis.com/ritesh_movies/movie/Fantastic four/master.m3u8",
  },
  {
    id: "conjuring-last-rites",
    name: "The Conjuring: Last Rites",
    subtitle: "Adaptive HLS · GCS Bucket",
    format: "HLS / m3u8",
    url: "https://storage.googleapis.com/ritesh_movies/movie/Conjuring The Last Rites/master.m3u8",
  },
];

export const Player = () => {
  useTitle("Watch Now");
  const [activeStream, setActiveStream] = useState(STREAMS[0]);
  const [customUrl, setCustomUrl] = useState("");
  const [customError, setCustomError] = useState("");

  const handleLoadCustom = (e) => {
    e.preventDefault();
    const trimmed = customUrl.trim();
    if (!trimmed) {
      setCustomError("Please enter a valid .m3u8 stream URL.");
      return;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      setCustomError("Stream URL must start with http:// or https://");
      return;
    }
    setCustomError("");
    setActiveStream({
      id: `custom-${Date.now()}`,
      name: "Custom HLS Stream",
      subtitle: trimmed,
      format: "Custom m3u8",
      url: trimmed,
    });
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
            Adaptive HLS Studio
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Watch Now
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select a title from your streaming queue or load any compatible HLS manifest.
          </p>
        </div>
      </div>

      {/* Main Theater + Queue Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Player Column */}
        <div className="xl:col-span-8 space-y-4">
          <HlsPlayer
            key={activeStream.id}
            src={activeStream.url}
            title={activeStream.name}
          />

          <div className="p-5 rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Active Stream Source
              </p>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                {activeStream.name}
              </h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5 max-w-2xl">
                {activeStream.url}
              </p>
            </div>
            <span className="text-xs font-mono font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0F131B] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#222A3A] shrink-0">
              {activeStream.format}
            </span>
          </div>
        </div>

        {/* Stream Queue & Custom URL Sidebar */}
        <aside className="xl:col-span-4 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Stream Library
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                {STREAMS.length} sources
              </span>
            </div>

            <div className="space-y-2.5">
              {STREAMS.map((stream) => {
                const isSelected = activeStream.id === stream.id;
                return (
                  <button
                    key={stream.id}
                    type="button"
                    onClick={() => setActiveStream(stream)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-500/40 shadow-sm"
                        : "bg-slate-50 dark:bg-[#0F131B] border-slate-200/70 dark:border-[#1E2534] hover:border-cyan-500/30"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "bg-cyan-500 text-white"
                            : "bg-slate-200 dark:bg-[#1A202E] text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {isSelected ? (
                          <PlayIcon className="w-4 h-4 ml-0.5" filled />
                        ) : (
                          <FilmIcon className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`font-display font-semibold text-sm truncate ${
                            isSelected
                              ? "text-cyan-700 dark:text-cyan-300"
                              : "text-slate-800 dark:text-slate-100"
                          }`}
                        >
                          {stream.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {stream.subtitle}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckIcon className="w-4 h-4 text-cyan-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom HLS URL Form */}
          <div className="rounded-2xl bg-white dark:bg-[#141923] border border-slate-200/80 dark:border-[#222A3A] p-5">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white mb-1">
              Load Custom HLS URL
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3.5">
              Test any publicly accessible <span className="font-mono">.m3u8</span> manifest with adaptive quality switching.
            </p>
            <form onSubmit={handleLoadCustom} className="space-y-3">
              <input
                type="url"
                value={customUrl}
                onChange={(e) => {
                  setCustomUrl(e.target.value);
                  if (customError) setCustomError("");
                }}
                placeholder="https://example.com/master.m3u8"
                className="w-full h-10 px-3.5 rounded-xl text-xs font-mono bg-slate-50 dark:bg-[#0F131B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#222A3A] focus:outline-none focus:border-cyan-500"
              />
              {customError && (
                <p className="text-xs text-rose-500">{customError}</p>
              )}
              <button
                type="submit"
                className="w-full h-10 rounded-xl text-sm font-semibold bg-slate-900 dark:bg-cyan-500 hover:bg-slate-800 dark:hover:bg-cyan-400 text-white transition-colors"
              >
                Load Stream
              </button>
            </form>
          </div>
        </aside>
      </div>
    </main>
  );
};
