import { Play, Pause, SkipBack, SkipForward, Square } from 'lucide-react';
import { useAudio } from '../store/AudioProvider';
import { cn } from '../utils/cn';

export function AudioControls() {
  const { isPlaying, isBuffering, activeIndex, chunks, play, pause, stop, next, previous } = useAudio();

  return (
    <div className="flex items-center justify-center gap-4">
      <button
        onClick={previous}
        disabled={activeIndex === 0}
        className={cn(
          "p-2 rounded-full transition-colors",
          activeIndex === 0 
            ? "text-slate-300 dark:text-slate-700 cursor-not-allowed" 
            : "text-slate-600 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
        )}
      >
        <SkipBack size={20} fill="currentColor" />
      </button>

      <div className="relative flex items-center justify-center">
        {isBuffering && (
          <div className="absolute -inset-1.5 rounded-full border-[2px] border-primary/20 border-t-primary animate-spin pointer-events-none" />
        )}
        
        {isPlaying ? (
          <button
            onClick={pause}
            className="p-3 rounded-full bg-primary text-white hover:bg-primaryHover hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/30 relative z-10"
          >
            <Pause size={24} fill="currentColor" />
          </button>
        ) : (
          <button
            onClick={() => play()}
            className="p-3 rounded-full bg-primary text-white hover:bg-primaryHover hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/30 relative z-10"
          >
            <Play size={24} fill="currentColor" className="ml-1" />
          </button>
        )}
      </div>

      <button
        onClick={next}
        disabled={activeIndex === chunks.length - 1}
        className={cn(
          "p-2 rounded-full transition-colors",
          activeIndex === chunks.length - 1 
            ? "text-slate-300 dark:text-slate-700 cursor-not-allowed" 
            : "text-slate-600 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
        )}
      >
        <SkipForward size={20} fill="currentColor" />
      </button>
      
      <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
      
      <button
        onClick={stop}
        className="p-2 rounded-full text-red-500/80 hover:bg-red-500/10 hover:text-red-500 transition-colors"
        title="Stop"
      >
        <Square size={18} fill="currentColor" />
      </button>
    </div>
  );
}
