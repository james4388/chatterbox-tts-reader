import { useEffect, useRef } from 'react';
import { useAudio } from '../store/AudioProvider';
import { cn } from '../utils/cn';

export function SegmentList() {
  const { chunks, activeIndex, play } = useAudio();
  const listRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  // Auto-scroll to active item
  useEffect(() => {
    if (activeRef.current && listRef.current) {
      activeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeIndex]);

  return (
    <div 
      ref={listRef}
      className="flex-1 overflow-y-auto p-4 space-y-2 scroll-smooth"
    >
      {chunks.map((chunk, index) => {
        const isActive = index === activeIndex;
        const isPast = index < activeIndex;
        
        return (
          <button
            key={index}
            ref={isActive ? activeRef : null}
            onClick={() => play(index)}
            className={cn(
              "w-full text-left p-3 rounded-xl transition-all duration-300 relative group overflow-hidden",
              isActive 
                ? "bg-primary/10 border border-primary/20 shadow-sm" 
                : "hover:bg-black/5 dark:hover:bg-white/5 border border-transparent",
            )}
          >
            {isActive && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-xl" />
            )}
            <p className={cn(
              "text-sm leading-relaxed",
              isActive ? "text-slate-900 dark:text-white font-medium" : 
              isPast ? "text-slate-400 dark:text-slate-500" : "text-slate-600 dark:text-slate-400"
            )}>
              {chunk}
            </p>
          </button>
        );
      })}
    </div>
  );
}
