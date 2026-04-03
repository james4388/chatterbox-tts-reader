import React, { createContext, useContext, useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { getUserSettings } from '../utils/storage';
import type { UserSettings } from '../utils/storage';
import { parseTextIntoChunks } from '../utils/textParser';
import { ttsEngine } from '../api/tts/ChatterboxEngine';

interface AudioContextState {
  chunks: string[];
  activeIndex: number;
  isPlaying: boolean;
  isReady: boolean;
  isBuffering: boolean;
  error: string | null;
  loadText: (text: string) => Promise<void>;
  play: (index?: number) => void;
  pause: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
}

const AudioContext = createContext<AudioContextState | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [chunks, setChunks] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);

  // Cache stores object URLs: index -> blobUrl
  const audioCache = useRef<Map<number, string>>(new Map());
  const inFlightRequests = useRef<Set<number>>(new Set());
  const sessionIdRef = useRef<number>(0); // Used to ignore stale async prefetch requests

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize settings
  useEffect(() => {
    getUserSettings().then(setSettings);
  }, []);

  // Initialize Audio element
  useEffect(() => {
    audioRef.current = new Audio();


    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      // Cleanup all blobs
      for (const url of audioCache.current.values()) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  // State refs to use inside the ended listener
  const activeIndexRef = useRef(activeIndex);
  const chunksRef = useRef(chunks);
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => { activeIndexRef.current = activeIndex; }, [activeIndex]);
  useEffect(() => { chunksRef.current = chunks; }, [chunks]);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  // Audio Event Listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      // Auto-advance
      if (activeIndexRef.current < chunksRef.current.length - 1) {
        setActiveIndex(prev => prev + 1);
        setIsPlaying(true);
      } else {
        setIsPlaying(false);
      }
    };

    // Sometimes play fails or pauses unexpectedly (e.g. user hits a media key on their keyboard)
    const handlePause = () => {
      if (isPlayingRef.current) {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
    };
  }, []);

  const prefetchQueue = useCallback(async () => {
    if (!settings || chunks.length === 0) return;

    const { prefetchCount, keepPreviousCount } = settings;
    const current = activeIndex;

    // 1. Evict old blobs
    for (const [idx, url] of audioCache.current.entries()) {
      if (idx < current - keepPreviousCount || idx > current + prefetchCount) {
        URL.revokeObjectURL(url);
        audioCache.current.delete(idx);
      }
    }

    for (let i = current; i <= current + prefetchCount && i < chunks.length; i++) {
      if (!audioCache.current.has(i) && !inFlightRequests.current.has(i)) {
        inFlightRequests.current.add(i);
        const currentSessionId = sessionIdRef.current;
        let blobUrl = '';
        try {
          blobUrl = await ttsEngine.generateAudio(chunks[i], settings);

          // Bail out if the user started reading a completely new text block while this request was still inflight
          if (sessionIdRef.current !== currentSessionId) {
            URL.revokeObjectURL(blobUrl);
            continue;
          }

          audioCache.current.set(i, blobUrl);
        } catch (e: any) {
          console.error(`Failed to prefetch chunk ${i}:`, e);
          if (i === current) {
            setError(e.message || "Failed to generate audio from API.");
            setIsPlaying(false);
          }
        } finally {
          inFlightRequests.current.delete(i);

          const currentSessionId = sessionIdRef.current;

          // If this was the current index, and we are supposed to be playing, we should trigger playback now!
          if (sessionIdRef.current === currentSessionId && activeIndexRef.current === i && isPlayingRef.current && blobUrl) {
            setIsBuffering(false);
            playAudio(blobUrl);
          }
        }
      }
    }
  }, [chunks, activeIndex, settings]);

  useEffect(() => {
    // Whenever activeIndex or chunks change, re-run prefetch
    prefetchQueue();
  }, [prefetchQueue]);



  const playAudio = (url: string) => {
    if (audioRef.current) {
      if (audioRef.current.src !== url) {
        audioRef.current.src = url;
      }
      audioRef.current.play().catch(e => console.error("Playback error:", e));
    }
  };

  useEffect(() => {
    if (isPlaying) {
      const currentUrl = audioCache.current.get(activeIndex);
      if (currentUrl) {
        setIsBuffering(false);
        playAudio(currentUrl);
      } else {
        setIsBuffering(true);
      }
    } else {
      setIsBuffering(false);
      audioRef.current?.pause();
    }
  }, [activeIndex, isPlaying]);


  const loadText = useCallback(async (rawText: string) => {
    const settings = await getUserSettings();
    setSettings(settings);

    // Reset state & bump session ID to invalidate pending async requests
    sessionIdRef.current += 1;
    audioRef.current?.pause();
    for (const url of audioCache.current.values()) {
      URL.revokeObjectURL(url);
    }
    audioCache.current.clear();
    inFlightRequests.current.clear();

    const parsedChunks = parseTextIntoChunks(rawText, settings.maxLength);
    setChunks(parsedChunks);
    setActiveIndex(0);
    setIsPlaying(false);
    setIsBuffering(false);
    setError(null);
  }, []);

  const play = useCallback((index?: number) => {
    if (index !== undefined) {
      setActiveIndex(index);
    }
    setIsPlaying(true); // effect handles actual playback
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const stop = useCallback(() => {
    setIsPlaying(false);
    setActiveIndex(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  const next = useCallback(() => {
    setActiveIndex(prev => prev < chunksRef.current.length - 1 ? prev + 1 : prev);
  }, []);

  const previous = useCallback(() => {
    setActiveIndex(prev => prev > 0 ? prev - 1 : prev);
  }, []);

  const value: AudioContextState = useMemo(() => ({
    chunks,
    activeIndex,
    isPlaying,
    isReady: chunks.length > 0,
    isBuffering,
    error,
    loadText,
    play,
    pause,
    stop,
    next,
    previous,
  }), [chunks, activeIndex, isPlaying, isBuffering, error, loadText, play, pause, stop, next, previous]);

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
}
