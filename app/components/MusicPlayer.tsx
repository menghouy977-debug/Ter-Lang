"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useLanguage } from "./LanguageContext";

const playlist = [
  { title: "បំណងស្នេហ៍", artist: "Kimly & Socheata", src: "/music/bomnang-sne.mp3" },
  { title: "ស្នេហ៍បរិសុទ្ធ", artist: "CHIWAWA (Seng & Cho)", src: "/music/sne-borisot.mp3" },
  { title: "ភ្ជាប់និស្ស័យ (NISAI)", artist: "OLICA ft. KZ", src: "/music/nisai.mp3" },
  { title: "Stay with Me V2", artist: "Phiti x All3gy", src: "/music/stay-with-me.mp3" },
  { title: "ផ្កាស្នេហ៍និរន្តរ៍", artist: "ផន សុផារី", src: "/music/pka-sne-nirun.mp3" },
];

type PlayerMode = "mini" | "compact" | "full";
type RepeatMode = "off" | "all" | "one";
type Point = { x: number; y: number };
type Preferences = {
  mode: PlayerMode;
  position: Point | null;
  currentIndex: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
};
type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  moved: boolean;
};

const PREFERENCES_KEY = "our-memories-music-player-preferences";
const defaultPreferences: Preferences = {
  mode: "compact",
  position: null,
  currentIndex: 0,
  volume: 0.45,
  muted: false,
  shuffle: false,
  repeat: "all",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readPreferences(): Preferences {
  const saved = window.localStorage.getItem(PREFERENCES_KEY);
  if (!saved) return defaultPreferences;

  let value: unknown;
  try {
    value = JSON.parse(saved);
  } catch {
    return defaultPreferences;
  }
  if (!isRecord(value)) return defaultPreferences;

  const position =
    isRecord(value.position) &&
    typeof value.position.x === "number" &&
    Number.isFinite(value.position.x) &&
    typeof value.position.y === "number" &&
    Number.isFinite(value.position.y)
      ? { x: value.position.x, y: value.position.y }
      : null;

  return {
    mode:
      value.mode === "mini" || value.mode === "full" || value.mode === "compact"
        ? value.mode
        : defaultPreferences.mode,
    position,
    currentIndex:
      typeof value.currentIndex === "number" &&
      Number.isInteger(value.currentIndex) &&
      value.currentIndex >= 0 &&
      value.currentIndex < playlist.length
        ? value.currentIndex
        : defaultPreferences.currentIndex,
    volume:
      typeof value.volume === "number" && Number.isFinite(value.volume)
        ? Math.min(1, Math.max(0, value.volume))
        : defaultPreferences.volume,
    muted: typeof value.muted === "boolean" ? value.muted : defaultPreferences.muted,
    shuffle: typeof value.shuffle === "boolean" ? value.shuffle : defaultPreferences.shuffle,
    repeat:
      value.repeat === "off" || value.repeat === "one" || value.repeat === "all"
        ? value.repeat
        : defaultPreferences.repeat,
  };
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function safeInset(element: HTMLElement, name: string) {
  const inset = Number.parseFloat(window.getComputedStyle(element).getPropertyValue(name));
  return Number.isFinite(inset) ? inset : 0;
}

function shuffledTrackIndex(currentIndex: number) {
  const randomOffset = Math.floor(Math.random() * (playlist.length - 1)) + 1;
  return (currentIndex + randomOffset) % playlist.length;
}

export default function MusicPlayer() {
  const { language } = useLanguage();
  const playerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const pendingTrackChange = useRef(false);
  const positionRef = useRef<Point | null>(null);
  const autoplayAttempted = useRef(false);
  const requestedPlayback = useRef(false);
  const suppressClick = useRef(false);
  const pendingBottom = useRef<number | null>(null);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [mode, setMode] = useState<PlayerMode>(defaultPreferences.mode);
  const [position, setPosition] = useState<Point | null>(null);
  const [currentIndex, setCurrentIndex] = useState(defaultPreferences.currentIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [volume, setVolume] = useState(defaultPreferences.volume);
  const [isMuted, setIsMuted] = useState(defaultPreferences.muted);
  const [shuffle, setShuffle] = useState(defaultPreferences.shuffle);
  const [repeat, setRepeat] = useState<RepeatMode>(defaultPreferences.repeat);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const currentSong = playlist[currentIndex];
  const isEnglish = language === "en";
  const miniPromptVisible = mode === "mini" && autoplayBlocked && !isPlaying;

  const playAudio = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      await audio.play();
      requestedPlayback.current = true;
      setIsPlaying(true);
      setAutoplayBlocked(false);
      setAudioError(false);
    } catch (error) {
      requestedPlayback.current = false;
      setIsPlaying(false);
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setAutoplayBlocked(true);
      } else if (error instanceof DOMException && error.name === "AbortError") {
        setAutoplayBlocked(true);
      } else {
        setAudioError(true);
      }
    }
  }, []);

  const clampPosition = useCallback((requested: Point): Point => {
    const panel = playerRef.current;
    if (!panel) return requested;

    const rect = panel.getBoundingClientRect();
    const safeTop = safeInset(panel, "--player-safe-top");
    const safeRight = safeInset(panel, "--player-safe-right");
    const safeBottom = safeInset(panel, "--player-safe-bottom");
    const safeLeft = safeInset(panel, "--player-safe-left");
    const minX = safeLeft + 8;
    const minY = safeTop + (miniPromptVisible ? 48 : 8);
    const maxX = Math.max(minX, window.innerWidth - safeRight - rect.width - 8);
    const maxY = Math.max(minY, window.innerHeight - safeBottom - rect.height - 8);
    const clamp = (point: Point): Point => ({
      x: Math.min(maxX, Math.max(minX, point.x)),
      y: Math.min(maxY, Math.max(minY, point.y)),
    });

    let result = clamp(requested);
    const languageSwitcher = document.querySelector<HTMLElement>(".language-switcher");
    if (!languageSwitcher) return result;

    const switcher = languageSwitcher.getBoundingClientRect();
    const overlapsSwitcher = (point: Point) =>
      point.x < switcher.right &&
      point.x + rect.width > switcher.left &&
      point.y < switcher.bottom &&
      point.y + rect.height > switcher.top;

    if (!overlapsSwitcher(result)) return result;

    const gap = 12;
    const alternatives = [
      { x: switcher.left - rect.width - gap, y: result.y },
      { x: result.x, y: switcher.top - rect.height - gap },
      { x: switcher.right + gap, y: result.y },
      { x: result.x, y: switcher.bottom + gap },
    ]
      .map(clamp)
      .filter((point) => !overlapsSwitcher(point));

    if (alternatives.length > 0) {
      result = alternatives.reduce((best, point) => {
        const distance = Math.hypot(point.x - requested.x, point.y - requested.y);
        const bestDistance = Math.hypot(best.x - requested.x, best.y - requested.y);
        return distance < bestDistance ? point : best;
      });
    }

    return result;
  }, [miniPromptVisible]);

  const applyPosition = useCallback((requested: Point, updateState: boolean) => {
    const next = clampPosition(requested);
    positionRef.current = next;
    const panel = playerRef.current;
    if (panel) {
      panel.style.left = `${next.x}px`;
      panel.style.top = `${next.y}px`;
      panel.style.right = "auto";
      panel.style.bottom = "auto";
    }
    if (updateState) setPosition(next);
  }, [clampPosition]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const saved = readPreferences();
      positionRef.current = saved.position;
      setMode(saved.mode);
      setPosition(saved.position);
      setCurrentIndex(saved.currentIndex);
      setVolume(saved.volume);
      setIsMuted(saved.muted);
      setShuffle(saved.shuffle);
      setRepeat(saved.repeat);
      setPreferencesLoaded(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    const frame = window.requestAnimationFrame(() => {
      if (autoplayAttempted.current) return;
      autoplayAttempted.current = true;
      const audio = audioRef.current;
      if (!audio) return;

      void audio.play().then(() => {
        requestedPlayback.current = true;
        setIsPlaying(true);
        setAutoplayBlocked(false);
      }).catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          setAutoplayBlocked(true);
        } else if (error instanceof DOMException && error.name === "AbortError") {
          setAutoplayBlocked(true);
        } else {
          setAudioError(true);
        }
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [preferencesLoaded]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [isMuted, volume]);

  useEffect(() => {
    if (!pendingTrackChange.current) return;
    const audio = audioRef.current;
    if (!audio) return;

    pendingTrackChange.current = false;
    audio.pause();
    if (audio.readyState > 0) audio.currentTime = 0;
    if (!requestedPlayback.current) return;

    const startPlayback = () => {
      if (requestedPlayback.current) void playAudio();
    };
    audio.addEventListener("canplay", startPlayback, { once: true });
    audio.load();

    return () => {
      audio.removeEventListener("canplay", startPlayback);
    };
  }, [currentIndex, playAudio]);

  useEffect(() => {
    if (!preferencesLoaded) return;
    window.localStorage.setItem(
      PREFERENCES_KEY,
      JSON.stringify({
        mode,
        position,
        currentIndex,
        volume,
        muted: isMuted,
        shuffle,
        repeat,
      } satisfies Preferences),
    );
  }, [currentIndex, isMuted, mode, position, preferencesLoaded, repeat, shuffle, volume]);

  useEffect(() => {
    if (!preferencesLoaded || positionRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      const panel = playerRef.current;
      if (!panel) return;
      const safeLeft = safeInset(panel, "--player-safe-left");
      const safeBottom = safeInset(panel, "--player-safe-bottom");
      const rect = panel.getBoundingClientRect();
      applyPosition({
        x: safeLeft + 16,
        y: window.innerHeight - safeBottom - rect.height - 84,
      }, true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [applyPosition, mode, preferencesLoaded]);

  useEffect(() => {
    if (!preferencesLoaded) return;
    const frame = window.requestAnimationFrame(() => {
      const panel = playerRef.current;
      const current = positionRef.current;
      if (!panel || !current) return;
      const bottom = pendingBottom.current;
      pendingBottom.current = null;
      const rect = panel.getBoundingClientRect();
      applyPosition({
        x: current.x,
        y: bottom === null ? current.y : bottom - rect.height,
      }, true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [applyPosition, audioError, autoplayBlocked, mode, preferencesLoaded]);

  useEffect(() => {
    function keepInsideViewport() {
      const current = positionRef.current;
      if (current) applyPosition(current, true);
    }

    window.addEventListener("resize", keepInsideViewport);
    window.visualViewport?.addEventListener("resize", keepInsideViewport);
    return () => {
      window.removeEventListener("resize", keepInsideViewport);
      window.visualViewport?.removeEventListener("resize", keepInsideViewport);
    };
  }, [applyPosition]);

  function changeMode(nextMode: PlayerMode) {
    const panel = playerRef.current;
    if (panel) pendingBottom.current = panel.getBoundingClientRect().bottom;
    setMode(nextMode);
  }

  function changeTrack(nextIndex: number, shouldPlay: boolean) {
    const index = (nextIndex + playlist.length) % playlist.length;
    requestedPlayback.current = shouldPlay;
    pendingTrackChange.current = true;
    setCurrentIndex(index);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(false);
  }

  function chooseNextIndex(direction: -1 | 1) {
    if (shuffle && playlist.length > 1) {
      return shuffledTrackIndex(currentIndex);
    }
    return (currentIndex + direction + playlist.length) % playlist.length;
  }

  function handleTrackEnded() {
    if (repeat === "one") {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        void playAudio();
      }
      return;
    }

    if (repeat === "off" && !shuffle && currentIndex === playlist.length - 1) {
      requestedPlayback.current = false;
      setIsPlaying(false);
      return;
    }

    changeTrack(chooseNextIndex(1), true);
  }

  function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      requestedPlayback.current = false;
      audio.pause();
      setIsPlaying(false);
    } else {
      void playAudio();
    }
  }

  function selectSong(index: number) {
    if (index === currentIndex) {
      if (!isPlaying) void playAudio();
      return;
    }
    changeTrack(index, true);
  }

  function toggleRepeat() {
    setRepeat((current) =>
      current === "all" ? "one" : current === "one" ? "off" : "all",
    );
  }

  function startDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const panel = playerRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    const origin = positionRef.current ?? { x: rect.left, y: rect.top };
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: origin.x,
      originY: origin.y,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(deltaX, deltaY) < 5) return;
    drag.moved = true;
    applyPosition({
      x: drag.originX + deltaX,
      y: drag.originY + deltaY,
    }, false);
  }

  function finishDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.moved) {
      if (positionRef.current) setPosition(positionRef.current);
      suppressClick.current = true;
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 0);
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function moveWithKeyboard(event: ReactKeyboardEvent<HTMLButtonElement>) {
    const directions: Record<string, Point> = {
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
      ArrowUp: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const panel = playerRef.current;
    const rect = panel?.getBoundingClientRect();
    const origin = positionRef.current ?? (rect ? { x: rect.left, y: rect.top } : null);
    if (!origin) return;
    const step = event.shiftKey ? 48 : 16;
    applyPosition({
      x: origin.x + direction.x * step,
      y: origin.y + direction.y * step,
    }, true);
  }

  function dragHandle(label: string) {
    return (
      <>
        <span id="music-player-drag-help" className="sr-only">
          {isEnglish
            ? "Drag to move the player, or use the arrow keys. Hold Shift to move farther."
            : "អូសដើម្បីផ្លាស់ទី ឬប្រើគ្រាប់ចុចព្រួញ។ សង្កត់ Shift ដើម្បីផ្លាស់ទីឱ្យឆ្ងាយ។"}
        </span>
        <button
          type="button"
          className="music-player-drag-handle grid h-9 w-8 shrink-0 touch-none place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-[#f3cbd1]"
          aria-label={label}
          aria-describedby="music-player-drag-help"
          aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onKeyDown={moveWithKeyboard}
        >
          ⠿
        </button>
      </>
    );
  }

  const shellPositionStyle = position
    ? { left: `${position.x}px`, top: `${position.y}px`, right: "auto", bottom: "auto" }
    : undefined;
  const shellWidth =
    mode === "mini"
      ? "w-14"
      : mode === "full"
        ? "w-[min(24rem,calc(100vw-2rem))]"
        : "w-[min(22rem,calc(100vw-2rem))]";
  const playingText = isPlaying
    ? (isEnglish ? `Now playing: ${currentSong.title}` : `កំពុងចាក់៖ ${currentSong.title}`)
    : (isEnglish ? "Music paused" : "តន្ត្រីត្រូវបានផ្អាក");

  return (
    <div
      ref={playerRef}
      className={`music-player-shell fixed bottom-[calc(env(safe-area-inset-bottom,0px)+5.25rem)] left-[calc(env(safe-area-inset-left,0px)+1rem)] z-[80] transition-[width,height] duration-200 ease-out ${shellWidth}`}
      style={shellPositionStyle}
    >
      <audio
        ref={audioRef}
        src={currentSong.src}
        preload="none"
        aria-hidden="true"
        onPlay={() => {
          requestedPlayback.current = true;
          setIsPlaying(true);
          setAutoplayBlocked(false);
        }}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const nextDuration = event.currentTarget.duration;
          setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
        }}
        onDurationChange={(event) => {
          const nextDuration = event.currentTarget.duration;
          setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
        }}
        onEnded={handleTrackEnded}
        onError={() => {
          requestedPlayback.current = false;
          setIsPlaying(false);
          setAutoplayBlocked(false);
          setAudioError(true);
        }}
      />

      <span className="sr-only" role="status" aria-live="polite">
        {playingText}
      </span>

      {mode === "mini" ? (
        <section
          className="music-player-panel relative rounded-full border border-[#d8a7b1]/35 bg-[#11141b]/95 p-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl"
          aria-label={isEnglish ? "Romantic music player" : "កម្មវិធីចាក់តន្ត្រីស្នេហា"}
        >
          {autoplayBlocked && !isPlaying && (
            <button
              type="button"
              onClick={() => void playAudio()}
              className="absolute bottom-[calc(100%+0.5rem)] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border border-[#d8a7b1]/30 bg-[#11141b]/95 px-3 py-2 text-xs font-medium text-[#f3cbd1] shadow-xl backdrop-blur-xl"
            >
              {isEnglish ? "Tap to Start Music" : "ចុចដើម្បីចាប់ផ្តើមតន្ត្រី"}
            </button>
          )}
          <button
            type="button"
            className="music-mini-button relative grid h-10 w-10 touch-none place-items-center rounded-full bg-gradient-to-br from-[#e7b5bd] to-[#d8b576] text-xl text-[#21191d] shadow-lg"
            data-playing={isPlaying}
            aria-label={
              isEnglish
                ? (autoplayBlocked ? "Open music player to start music" : "Open music player")
                : (autoplayBlocked ? "បើកកម្មវិធីដើម្បីចាប់ផ្តើមតន្ត្រី" : "បើកកម្មវិធីចាក់តន្ត្រី")
            }
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onKeyDown={moveWithKeyboard}
            onClick={() => {
              if (suppressClick.current) {
                suppressClick.current = false;
                return;
              }
              changeMode("compact");
            }}
          >
            <span aria-hidden="true">♫</span>
          </button>
        </section>
      ) : (
        <section
          className="music-player-panel flex flex-col overflow-hidden rounded-2xl border border-[#d8a7b1]/25 bg-[#11141b]/95 text-[#f8f5f0] shadow-2xl shadow-black/40 backdrop-blur-xl"
          style={
            mode === "full"
              ? {
                  height:
                    "min(38rem, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 8rem))",
                }
              : undefined
          }
          aria-label={isEnglish ? "Romantic music player" : "កម្មវិធីចាក់តន្ត្រីស្នេហា"}
        >
          {mode === "compact" ? (
            <>
              <div className="flex min-w-0 items-center gap-1.5 p-2">
                {dragHandle(isEnglish ? "Move music player" : "ផ្លាស់ទីកម្មវិធីចាក់តន្ត្រី")}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold" title={currentSong.title}>
                    {currentSong.title}
                  </p>
                  <p className="truncate text-xs text-slate-400" title={currentSong.artist}>
                    {currentSong.artist}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={togglePlayback}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#e7b5bd] to-[#d8b576] text-xs font-bold text-[#21191d]"
                  aria-label={
                    isPlaying
                      ? (isEnglish ? "Pause music" : "ផ្អាកតន្ត្រី")
                      : (isEnglish ? "Play music" : "ចាក់តន្ត្រី")
                  }
                >
                  {isPlaying ? "Ⅱ" : "▶"}
                </button>
                <button
                  type="button"
                  onClick={() => changeTrack(chooseNextIndex(1), isPlaying)}
                  className="grid h-9 w-8 shrink-0 place-items-center rounded-full text-lg text-slate-300 hover:bg-white/10 hover:text-white"
                  aria-label={isEnglish ? "Next song" : "បទចម្រៀងបន្ទាប់"}
                >
                  ›
                </button>
                <button
                  type="button"
                  onClick={() => changeMode("full")}
                  className="grid h-9 w-8 shrink-0 place-items-center rounded-full text-sm text-[#edc5cb] hover:bg-white/10"
                  aria-label={isEnglish ? "Expand playlist" : "ពង្រីកបញ្ជីចម្រៀង"}
                >
                  ☷
                </button>
                <button
                  type="button"
                  onClick={() => changeMode("mini")}
                  className="grid h-9 w-7 shrink-0 place-items-center rounded-full text-lg text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label={isEnglish ? "Minimize player" : "បង្រួមកម្មវិធីចាក់តន្ត្រី"}
                >
                  −
                </button>
              </div>
              {autoplayBlocked && !isPlaying && (
                <button
                  type="button"
                  onClick={() => void playAudio()}
                  className="mx-3 mb-3 rounded-xl border border-[#d8a7b1]/30 bg-[#d8a7b1]/10 px-3 py-2 text-sm font-medium text-[#f3cbd1] hover:bg-[#d8a7b1]/20"
                >
                  {isEnglish ? "Tap to Start Music" : "ចុចដើម្បីចាប់ផ្តើមតន្ត្រី"}
                </button>
              )}
              {audioError && (
                <p className="px-3 pb-3 text-xs text-rose-200" role="status">
                  {isEnglish ? "This song could not be played." : "មិនអាចចាក់បទចម្រៀងនេះបានទេ។"}
                </p>
              )}
            </>
          ) : (
            <>
              <header className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 py-3">
                {dragHandle(isEnglish ? "Move music player" : "ផ្លាស់ទីកម្មវិធីចាក់តន្ត្រី")}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold" title={currentSong.title}>
                    {currentSong.title}
                  </p>
                  <p className="truncate text-xs text-slate-400" title={currentSong.artist}>
                    {currentSong.artist}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => changeMode("compact")}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-base text-slate-300 hover:bg-white/10 hover:text-white"
                  aria-label={isEnglish ? "Close playlist and return to compact player" : "បិទបញ្ជីចម្រៀង"}
                >
                  ⌄
                </button>
                <button
                  type="button"
                  onClick={() => changeMode("mini")}
                  className="grid h-9 w-8 shrink-0 place-items-center rounded-full text-lg text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label={isEnglish ? "Minimize player" : "បង្រួមកម្មវិធីចាក់តន្ត្រី"}
                >
                  −
                </button>
              </header>

              {autoplayBlocked && !isPlaying && (
                <button
                  type="button"
                  onClick={() => void playAudio()}
                  className="mx-3 mt-3 shrink-0 rounded-xl border border-[#d8a7b1]/30 bg-[#d8a7b1]/10 px-3 py-2 text-sm font-medium text-[#f3cbd1] hover:bg-[#d8a7b1]/20"
                >
                  {isEnglish ? "Tap to Start Music" : "ចុចដើម្បីចាប់ផ្តើមតន្ត្រី"}
                </button>
              )}
              {audioError && (
                <p className="px-3 pt-2 text-xs text-rose-200" role="status">
                  {isEnglish ? "This song could not be played." : "មិនអាចចាក់បទចម្រៀងនេះបានទេ។"}
                </p>
              )}

              <div className="shrink-0 px-4 pb-3 pt-4">
                <div className="flex items-center gap-2 text-[10px] tabular-nums text-slate-400">
                  <span>{formatDuration(currentTime)}</span>
                  <input
                    type="range"
                    min="0"
                    max={duration || 1}
                    step="1"
                    value={Math.min(currentTime, duration || 0)}
                    onChange={(event) => {
                      const nextTime = Number(event.currentTarget.value);
                      if (audioRef.current) audioRef.current.currentTime = nextTime;
                      setCurrentTime(nextTime);
                    }}
                    className="h-1 min-w-0 flex-1 accent-[#e7b5bd]"
                    aria-label={isEnglish ? "Song progress" : "វឌ្ឍនភាពបទចម្រៀង"}
                  />
                  <span>{formatDuration(duration)}</span>
                </div>

                <div className="mt-3 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => changeTrack(chooseNextIndex(-1), isPlaying)}
                    className="grid h-9 w-9 place-items-center rounded-full text-lg text-slate-300 hover:bg-white/10 hover:text-white"
                    aria-label={isEnglish ? "Previous song" : "បទចម្រៀងមុន"}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={togglePlayback}
                    className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-[#e7b5bd] to-[#d8b576] text-sm font-bold text-[#21191d] shadow-lg"
                    aria-label={
                      isPlaying
                        ? (isEnglish ? "Pause music" : "ផ្អាកតន្ត្រី")
                        : (isEnglish ? "Play music" : "ចាក់តន្ត្រី")
                    }
                  >
                    {isPlaying ? "Ⅱ" : "▶"}
                  </button>
                  <button
                    type="button"
                    onClick={() => changeTrack(chooseNextIndex(1), isPlaying)}
                    className="grid h-9 w-9 place-items-center rounded-full text-lg text-slate-300 hover:bg-white/10 hover:text-white"
                    aria-label={isEnglish ? "Next song" : "បទចម្រៀងបន្ទាប់"}
                  >
                    ›
                  </button>
                  <button
                    type="button"
                    onClick={() => setShuffle((current) => !current)}
                    className={`grid h-9 w-9 place-items-center rounded-full text-sm transition hover:bg-white/10 ${
                      shuffle ? "text-[#f3cbd1]" : "text-slate-400"
                    }`}
                    aria-label={isEnglish ? "Shuffle" : "ចាក់ចម្រៀងដោយចៃដន្យ"}
                    aria-pressed={shuffle}
                  >
                    ⤨
                  </button>
                  <button
                    type="button"
                    onClick={toggleRepeat}
                    className={`grid h-9 w-9 place-items-center rounded-full text-sm transition hover:bg-white/10 ${
                      repeat !== "off" ? "text-[#f3cbd1]" : "text-slate-400"
                    }`}
                    aria-label={
                      isEnglish ? `Repeat ${repeat}` : `ការចាក់ឡើងវិញ ${repeat === "off" ? "បិទ" : repeat === "one" ? "មួយបទ" : "ទាំងអស់"}`
                    }
                    aria-pressed={repeat !== "off"}
                    title={isEnglish ? `Repeat ${repeat}` : `ចាក់ឡើងវិញ៖ ${repeat}`}
                  >
                    {repeat === "one" ? "↻¹" : "↻"}
                  </button>
                </div>

                <div className="mt-3 flex items-center gap-2 border-t border-white/8 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsMuted((muted) => !muted)}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm text-slate-300 hover:bg-white/10 hover:text-white"
                    aria-label={isMuted ? (isEnglish ? "Unmute" : "បើកសំឡេង") : (isEnglish ? "Mute" : "បិទសំឡេង")}
                    aria-pressed={isMuted}
                  >
                    {isMuted || volume === 0 ? "×" : "♫"}
                  </button>
                  <span className="text-xs text-slate-400">
                    {isEnglish ? "Volume" : "សំឡេង"}
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(event) => setVolume(Number(event.currentTarget.value))}
                    className="h-1 min-w-0 flex-1 accent-[#e7b5bd]"
                    aria-label={isEnglish ? "Volume" : "កម្រិតសំឡេង"}
                  />
                </div>
              </div>

              <ol
                className="min-h-0 flex-1 space-y-1 overflow-y-auto border-t border-white/10 p-2"
                aria-label={isEnglish ? "Playlist" : "បញ្ជីចម្រៀង"}
              >
                {playlist.map((song, index) => {
                  const isCurrent = currentIndex === index;
                  return (
                    <li key={song.src}>
                      <button
                        type="button"
                        onClick={() => selectSong(index)}
                        aria-current={isCurrent ? "true" : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition ${
                          isCurrent
                            ? "bg-[#d8a7b1]/15 text-[#f3cbd1]"
                            : "text-slate-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span className="w-5 shrink-0 text-center text-xs text-[#d8a7b1]">
                          {isCurrent && isPlaying ? "♫" : String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{song.title}</span>
                          <span className="block truncate text-xs text-slate-400">{song.artist}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </section>
      )}
    </div>
  );
}
