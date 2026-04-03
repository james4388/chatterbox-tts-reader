import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, GripHorizontal } from 'lucide-react';
import { useAudio } from '../store/AudioProvider';
import { AudioControls } from './AudioControls';
import { SegmentList } from './SegmentList';
import { cn } from '../utils/cn';

interface PlayerOverlayProps {
  onClose: () => void;
}

export function PlayerOverlay({ onClose }: PlayerOverlayProps) {
  const { isReady, stop, error } = useAudio();
  const [isMinimized, setIsMinimized] = useState(false);

  const handleClose = () => {
    stop();
    onClose();
  };

  if (!isReady) return null;

  return (
    <motion.div
      drag
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className={cn(
        "fixed right-8 bottom-8 flex flex-col",
        "w-[380px] rounded-2xl glass-panel-light dark:glass-panel overflow-hidden transition-all duration-300",
        isMinimized ? "h-auto" : "h-[450px]"
      )}
      style={{ touchAction: "none" }}
    >
      {/* Draggable Header */}
      <div 
        className="flex items-center justify-between px-4 py-3 bg-white/5 dark:bg-black/20 border-b border-black/5 dark:border-white/5 cursor-grab active:cursor-grabbing backdrop-blur-md"
        onDoubleClick={() => setIsMinimized(!isMinimized)}
      >
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 pointer-events-none">
          <GripHorizontal size={18} opacity={0.6} />
          <span className="font-semibold text-sm tracking-wide">Chatterbox TTS</span>
        </div>
        
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <div className="w-3 h-0.5 bg-current rounded-full" />
          </button>
          <button 
            onClick={handleClose}
            className="p-1 rounded-full hover:bg-red-500/10 hover:text-red-500 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {!isMinimized && (
        <div className="flex flex-col flex-1 overflow-hidden pointer-events-auto">
          {error && (
            <div className="mx-4 mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-600 dark:text-red-400 text-sm font-medium">
              Error: {error}
            </div>
          )}
          
          {/* Audio Tracks List */}
          <SegmentList />
          
          {/* Controls Footer */}
          <div className="p-4 bg-white/40 dark:bg-black/40 border-t border-black/5 dark:border-white/5 backdrop-blur-xl">
             <AudioControls />
          </div>
        </div>
      )}
    </motion.div>
  );
}
