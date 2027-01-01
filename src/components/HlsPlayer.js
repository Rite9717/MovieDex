import React, { useRef, useState, useEffect, useCallback } from "react";
import Hls from "hls.js";
import {
  PlayIcon,
  RefreshIcon,
  AlertCircleIcon,
  SlidersIcon,
  VolumeIcon,
} from "./Icons";

const MAX_NETWORK_RETRIES = 2;
const MAX_MEDIA_RETRIES = 2;

const normalizeStreamUrl = (rawUrl) => {
  if (!rawUrl) return "";
  try {
    // Decode first so we never double-encode already encoded URLs
    return encodeURI(decodeURI(rawUrl.trim()));
  } catch {
    return encodeURI(rawUrl.trim());
  }
};

const HlsPlayer = ({ src, title = "Stream" }) => {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const nativeCleanupRef = useRef(null);
  const retriesRef = useRef({ network: 0, media: 0 });

  const [status, setStatus] = useState("idle"); // idle | loading | ready | playing | paused | error
  const [error, setError] = useState(null);
  const [levels, setLevels] = useState([]);
  const [activeLevel, setActiveLevel] = useState(-1); // -1 = Auto
  const [audioTracks, setAudioTracks] = useState([]);
  const [activeAudioTrack, setActiveAudioTrack] = useState(0);

  const destroyPlayer = useCallback(() => {
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    if (nativeCleanupRef.current) {
      nativeCleanupRef.current();
      nativeCleanupRef.current = null;
    }
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
  }, []);

  useEffect(() => {
    retriesRef.current = { network: 0, media: 0 };
    setStatus("idle");
    setError(null);
    setLevels([]);
    setActiveLevel(-1);
    setAudioTracks([]);
    setActiveAudioTrack(0);
    return () => {
      destroyPlayer();
    };
  }, [src, destroyPlayer]);

  const handlePlay = useCallback(() => {
    const video = videoRef.current;
    const cleanSrc = normalizeStreamUrl(src);
    if (!video || !cleanSrc) {
      setStatus("error");
      setError("Invalid stream URL provided.");
      return;
    }

    destroyPlayer();
    retriesRef.current = { network: 0, media: 0 };
    setStatus("loading");
    setError(null);

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      hlsRef.current = hls;

      const formatAudioTracks = (tracks) =>
        Array.isArray(tracks)
          ? tracks.map((track, idx) => {
              const lang = track.lang ? track.lang.toUpperCase() : "";
              const name = track.name || lang || `Audio ${idx + 1}`;
              return {
                index: idx,
                label: lang && !name.toUpperCase().includes(lang) ? `${name} (${lang})` : name,
              };
            })
          : [];

      hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, (_, data) => {
        setAudioTracks(formatAudioTracks(data.audioTracks));
        setActiveAudioTrack(hls.audioTrack >= 0 ? hls.audioTrack : 0);
      });

      hls.on(Hls.Events.AUDIO_TRACK_SWITCHED, (_, data) => {
        if (typeof data.id === "number") {
          setActiveAudioTrack(data.id);
        }
      });

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setError(null);
        const parsedLevels = Array.isArray(data.levels)
          ? data.levels.map((lvl, idx) => ({
              index: idx,
              label: lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`,
              bitrate: lvl.bitrate || 0,
            }))
          : [];
        setLevels(parsedLevels);
        setActiveLevel(-1);
        setAudioTracks(formatAudioTracks(hls.audioTracks));
        setActiveAudioTrack(hls.audioTrack >= 0 ? hls.audioTrack : 0);
        setStatus("ready");

        video
          .play()
          .then(() => setStatus("playing"))
          .catch(() => {
            // Autoplay might be blocked; controls remain available
            setStatus("paused");
          });
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return;

        if (
          data.type === Hls.ErrorTypes.NETWORK_ERROR &&
          retriesRef.current.network < MAX_NETWORK_RETRIES
        ) {
          retriesRef.current.network += 1;
          hls.startLoad();
          return;
        }

        if (
          data.type === Hls.ErrorTypes.MEDIA_ERROR &&
          retriesRef.current.media < MAX_MEDIA_RETRIES
        ) {
          retriesRef.current.media += 1;
          hls.recoverMediaError();
          return;
        }

        const msg =
          data.type === Hls.ErrorTypes.NETWORK_ERROR
            ? "Network error: unable to load this HLS stream. Verify the URL or CORS headers and try again."
            : data.type === Hls.ErrorTypes.MEDIA_ERROR
            ? "Media decoding error: the browser could not play this stream."
            : "Unable to initialize video playback for this stream.";

        setError(msg);
        setStatus("error");
        hls.destroy();
        hlsRef.current = null;
      });

      hls.loadSource(cleanSrc);
      hls.attachMedia(video);
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      const onLoadedMetadata = () => {
        setError(null);
        // Native Safari HLS audio track support
        if (video.audioTracks && video.audioTracks.length > 0) {
          const nativeTracks = [];
          let enabledIdx = 0;
          for (let i = 0; i < video.audioTracks.length; i += 1) {
            const t = video.audioTracks[i];
            const lang = t.language ? t.language.toUpperCase() : "";
            const name = t.label || lang || `Audio ${i + 1}`;
            nativeTracks.push({
              index: i,
              label: lang && !name.toUpperCase().includes(lang) ? `${name} (${lang})` : name,
            });
            if (t.enabled) enabledIdx = i;
          }
          setAudioTracks(nativeTracks);
          setActiveAudioTrack(enabledIdx);
        }
        setStatus("ready");
        video
          .play()
          .then(() => setStatus("playing"))
          .catch(() => setStatus("paused"));
      };
      const onError = () => {
        setError("Unable to load native HLS video stream. Please try again.");
        setStatus("error");
      };

      video.addEventListener("loadedmetadata", onLoadedMetadata);
      video.addEventListener("error", onError);
      nativeCleanupRef.current = () => {
        video.removeEventListener("loadedmetadata", onLoadedMetadata);
        video.removeEventListener("error", onError);
      };

      video.src = cleanSrc;
      video.load();
    } else {
      setStatus("error");
      setError("Your browser does not support HLS video playback.");
    }
  }, [src, destroyPlayer]);

  const handleQualityChange = (e) => {
    const val = Number(e.target.value);
    setActiveLevel(val);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = val;
    }
  };

  const handleAudioChange = (e) => {
    const val = Number(e.target.value);
    setActiveAudioTrack(val);
    if (hlsRef.current) {
      hlsRef.current.audioTrack = val;
      return;
    }
    const video = videoRef.current;
    if (video && video.audioTracks) {
      for (let i = 0; i < video.audioTracks.length; i += 1) {
        video.audioTracks[i].enabled = i === val;
      }
    }
  };

  const statusConfig = {
    idle: { label: "Ready", dot: "bg-slate-400", text: "text-slate-400" },
    loading: { label: "Buffering", dot: "bg-amber-400 animate-pulse", text: "text-amber-400" },
    ready: { label: "Stream Loaded", dot: "bg-cyan-400", text: "text-cyan-400" },
    playing: { label: "Playing", dot: "bg-emerald-400 animate-pulse", text: "text-emerald-400" },
    paused: { label: "Paused", dot: "bg-sky-400", text: "text-sky-400" },
    error: { label: "Error", dot: "bg-rose-500", text: "text-rose-400" },
  }[status];

  const hasLoadedVideo = status === "ready" || status === "playing" || status === "paused";

  return (
    <div className="bg-white dark:bg-[#141923] border border-slate-200 dark:border-[#222A3A] rounded-2xl overflow-hidden shadow-card">
      {/* 16:9 Cinema Stage */}
      <div className="relative aspect-video w-full bg-[#05070B]">
        <video
          ref={videoRef}
          controls
          playsInline
          onPlay={() => setStatus("playing")}
          onPause={() => {
            if (status !== "loading" && status !== "error" && status !== "idle") {
              setStatus("paused");
            }
          }}
          className={`w-full h-full object-contain transition-opacity duration-300 ${
            hasLoadedVideo ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Idle Overlay */}
        {status === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.16),rgba(5,7,11,0.96)_70%)]">
            <button
              type="button"
              onClick={handlePlay}
              className="group relative flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 text-white shadow-glow hover:scale-105 active:scale-95 transition-transform"
              aria-label={`Play ${title}`}
            >
              <PlayIcon className="w-8 h-8 ml-1" filled />
            </button>
            <h3 className="mt-5 font-display text-lg sm:text-xl font-bold text-white">
              {title}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400">
              Click play to initialize adaptive HLS streaming
            </p>
          </div>
        )}

        {/* Loading Overlay */}
        {status === "loading" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="w-12 h-12 rounded-full border-[3px] border-cyan-500/30 border-t-cyan-400 animate-spin" />
            <p className="mt-4 text-sm font-medium text-slate-200">
              Connecting to HLS manifest...
            </p>
          </div>
        )}

        {/* Error Overlay */}
        {status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center p-6 bg-black/90 backdrop-blur-sm">
            <div className="max-w-md w-full bg-[#181116] border border-rose-500/30 rounded-2xl p-6 text-center">
              <div className="mx-auto w-11 h-11 rounded-full bg-rose-500/15 flex items-center justify-center text-rose-400 mb-3">
                <AlertCircleIcon className="w-6 h-6" />
              </div>
              <h4 className="font-display font-bold text-white text-base mb-1.5">
                Playback Interrupted
              </h4>
              <p className="text-xs sm:text-sm text-rose-200/80 leading-relaxed mb-5">
                {error}
              </p>
              <button
                type="button"
                onClick={handlePlay}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors"
              >
                <RefreshIcon className="w-4 h-4" />
                Retry Stream
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Telemetry & Control Bar */}
      <div className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-[#222A3A] bg-slate-50 dark:bg-[#0F131B]">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-medium shrink-0">
            <span className={`w-2 h-2 rounded-full ${statusConfig.dot}`} />
            <span className={statusConfig.text}>{statusConfig.label}</span>
          </span>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
            {title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {audioTracks.length > 1 && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#141923] border border-slate-200 dark:border-[#222A3A]">
              <VolumeIcon className="w-3.5 h-3.5 text-cyan-500" />
              <select
                value={activeAudioTrack}
                onChange={handleAudioChange}
                aria-label="Audio track"
                className="bg-transparent text-xs font-mono font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {audioTracks.map((track) => (
                  <option
                    key={track.index}
                    value={track.index}
                    className="bg-white dark:bg-[#141923]"
                  >
                    {track.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {levels.length > 0 && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#141923] border border-slate-200 dark:border-[#222A3A]">
              <SlidersIcon className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={activeLevel}
                onChange={handleQualityChange}
                aria-label="Stream quality"
                className="bg-transparent text-xs font-mono font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value={-1} className="bg-white dark:bg-[#141923]">
                  Auto
                </option>
                {levels.map((lvl) => (
                  <option
                    key={lvl.index}
                    value={lvl.index}
                    className="bg-white dark:bg-[#141923]"
                  >
                    {lvl.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={handlePlay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border border-cyan-500/25 hover:bg-cyan-500/25 transition-colors"
          >
            {status === "idle" ? (
              <>
                <PlayIcon className="w-3.5 h-3.5" filled />
                Start Stream
              </>
            ) : (
              <>
                <RefreshIcon className="w-3.5 h-3.5" />
                Reload
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HlsPlayer;
