"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageContext";

const playlist = [
  { title: "បំណងស្នេហ៍", artist: "Kimly & Socheata", src: "/music/bomnang-sne.mp3" },
  { title: "ស្នេហ៍បរិសុទ្ធ", artist: "CHIWAWA (Seng & Cho)", src: "/music/sne-borisot.mp3" },
  { title: "ភ្ជាប់និស្ស័យ (NISAI)", artist: "OLICA ft. KZ", src: "/music/nisai.mp3" },
  { title: "Stay with Me V2", artist: "Phiti x All3gy", src: "/music/stay-with-me.mp3" },
  { title: "ផ្កាស្នេហ៍និរន្តរ៍", artist: "ផន សុផារី", src: "/music/pka-sne-nirun.mp3" },
];

export default function MusicPlayer() {
  const { language } = useLanguage();
  const audioRef = useRef<HTMLAudioElement>(null);
  const hasMounted = useRef(false);
  const autoplayAttempted = useRef(false);
  const requestedPlayback = useRef(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [volume, setVolume] = useState(0.45);
  const [isMuted, setIsMuted] = useState(false);
  const currentSong = playlist[currentIndex];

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
      } else if (!(error instanceof DOMException && error.name === "AbortError")) {
        setAudioError(true);
      }
    }
  }, []);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [isMuted, volume]);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
    audio.load();
    setAudioError(false);

    if (requestedPlayback.current) {
      void playAudio();
    }
  }, [currentIndex, playAudio]);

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
    requestedPlayback.current = true;
    setCurrentIndex(index);
  }

  function changeTrack(offset: number) {
    setCurrentIndex((index) => (index + offset + playlist.length) % playlist.length);
  }

  const isEnglish = language === "en";

  return (
    <section
      className="music-player fixed bottom-20 left-4 z-[80] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#d8a7b1]/25 bg-[#11141b]/95 text-[#f8f5f0] shadow-2xl shadow-black/40 backdrop-blur-xl"
      aria-label={isEnglish ? "Romantic music player" : "កម្មវិធីចាក់តន្ត្រីស្នេហា"}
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
        onEnded={() => changeTrack(1)}
        onError={() => {
          requestedPlayback.current = false;
          setIsPlaying(false);
          setAudioError(true);
        }}
      />

      <div className="flex items-center gap-3 px-3 pt-3">
        <div
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#d8a7b1]/30 bg-gradient-to-br from-rose-300/20 to-amber-200/10 text-lg text-[#edc5cb]"
          aria-hidden="true"
        >
          ♫
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] uppercase tracking-[0.18em] text-[#d8a7b1]">
            {isEnglish ? "Our soundtrack" : "បទភ្លេងរបស់យើង"}
          </p>
          <p className="truncate text-sm font-semibold" title={currentSong.title}>
            {currentSong.title}
          </p>
          <p className="truncate text-xs text-slate-400" title={currentSong.artist}>
            {currentSong.artist}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded((expanded) => !expanded)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 text-sm text-slate-300 transition hover:border-[#d8a7b1]/50 hover:text-white"
          aria-label={isExpanded
            ? (isEnglish ? "Close playlist" : "បិទបញ្ជីចម្រៀង")
            : (isEnglish ? "Open playlist" : "បើកបញ្ជីចម្រៀង")}
          aria-expanded={isExpanded}
          aria-controls="romantic-playlist"
        >
          {isExpanded ? "⌄" : "☷"}
        </button>
      </div>

      {autoplayBlocked && !isPlaying && (
        <button
          type="button"
          onClick={() => void playAudio()}
          className="mx-3 mt-3 w-[calc(100%-1.5rem)] rounded-xl border border-[#d8a7b1]/30 bg-[#d8a7b1]/10 px-3 py-2 text-sm font-medium text-[#f3cbd1] transition hover:bg-[#d8a7b1]/20"
        >
          {isEnglish ? "Tap to Start Music" : "ចុចដើម្បីចាប់ផ្តើមតន្ត្រី"}
        </button>
      )}

      {audioError && (
        <p className="px-3 pt-2 text-xs text-rose-200" role="status">
          {isEnglish ? "This song could not be played." : "មិនអាចចាក់បទចម្រៀងនេះបានទេ។"}
        </p>
      )}

      <div className="flex items-center gap-1.5 px-3 pb-3 pt-3">
        <button
          type="button"
          onClick={() => changeTrack(-1)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
          aria-label={isEnglish ? "Previous song" : "បទចម្រៀងមុន"}
        >
          ‹
        </button>
        <button
          type="button"
          onClick={togglePlayback}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#e7b5bd] to-[#d8b576] text-sm font-bold text-[#21191d] shadow-lg shadow-rose-950/20 transition hover:brightness-110"
          aria-label={isPlaying
            ? (isEnglish ? "Pause music" : "ផ្អាកតន្ត្រី")
            : (isEnglish ? "Play music" : "ចាក់តន្ត្រី")}
        >
          {isPlaying ? "Ⅱ" : "▶"}
        </button>
        <button
          type="button"
          onClick={() => changeTrack(1)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
          aria-label={isEnglish ? "Next song" : "បទចម្រៀងបន្ទាប់"}
        >
          ›
        </button>
        <button
          type="button"
          onClick={() => setIsMuted((muted) => !muted)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
          aria-label={isMuted ? (isEnglish ? "Unmute" : "បើកសំឡេង") : (isEnglish ? "Mute" : "បិទសំឡេង")}
          aria-pressed={isMuted}
        >
          {isMuted || volume === 0 ? "×" : "♫"}
        </button>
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

      {isExpanded && (
        <ol
          id="romantic-playlist"
          className="max-h-40 space-y-1 overflow-y-auto border-t border-white/10 p-2"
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
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${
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
      )}
    </section>
  );
}
