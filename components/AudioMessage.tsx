import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

interface AudioMessageProps {
  duration: number; // in seconds
  variant?: 'default' | 'self'; // 'self' for current user's message
}

export const AudioMessage: React.FC<AudioMessageProps> = ({ duration, variant = 'default' }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isSpeedPlaying, setIsSpeedPlaying] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlay = () => {
    if (isPlaying) {
      // 如果正在播放,则暂停
      setIsPlaying(false);
    } else {
      // 如果未播放,则开始播放,并停止倍速播放
      setIsPlaying(true);
      setIsSpeedPlaying(false);
    }
  };

  const toggleSpeedPlay = () => {
    if (isSpeedPlaying) {
      // 如果正在倍速播放,则暂停
      setIsSpeedPlaying(false);
    } else {
      // 如果未倍速播放,则开始倍速播放,并停止普通播放
      setIsSpeedPlaying(true);
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    const currentRate = isSpeedPlaying ? 2 : 1;
    if ((isPlaying || isSpeedPlaying) && currentTime < duration) {
      const startTime = Date.now();
      const startCurrentTime = currentTime;
      
      const animate = () => {
        const elapsed = (Date.now() - startTime) / 1000 * currentRate;
        const newTime = Math.min(startCurrentTime + elapsed, duration);
        setCurrentTime(newTime);
        
        if (newTime < duration) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          setIsPlaying(false);
          setIsSpeedPlaying(false);
          setCurrentTime(0);
        }
      };
      
      animationRef.current = requestAnimationFrame(animate);
      
      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }
  }, [isPlaying, isSpeedPlaying, duration, currentTime]);

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    setCurrentTime(percentage * duration);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleProgressClick(e);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !progressBarRef.current) return;
      const rect = progressBarRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const percentage = Math.max(0, Math.min(1, clickX / rect.width));
      setCurrentTime(percentage * duration);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, duration]);

  const progress = (currentTime / duration) * 100;

  // Calculate container width based on duration
  // 1s = 180px (min), 60s+ = 320px (max)
  const calculateWidth = (dur: number) => {
    if (dur >= 60) return 320;
    if (dur <= 1) return 180;
    return 180 + 140 * (dur - 1) / 59;
  };

  const containerWidth = calculateWidth(duration);
  const isSelf = variant === 'self';
  const bgColor = isSelf ? '#C3D7F7' : '#FFFFFF';

  return (
    <div 
      className="flex items-center rounded-lg px-4 h-12" 
      style={{ width: `${containerWidth}px`, backgroundColor: bgColor }}
    >
      {/* Play/Pause Button */}
      <button
        onClick={togglePlay}
        className="w-[26px] h-[26px] rounded-md flex items-center justify-center hover:bg-gray-300/60 transition-colors flex-shrink-0 relative"
      >
        <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ border: '1px solid #9CA3AF' }}>
          {isPlaying ? (
            <Pause className="w-2.5 h-2.5 text-gray-700" fill="currentColor" />
          ) : (
            <Play className={`w-2.5 h-2.5 ml-[1px] ${isSpeedPlaying ? 'text-gray-400' : 'text-gray-700'}`} fill="currentColor" />
          )}
        </div>
      </button>

      {/* Speed Playback Button (2x) */}
      <div className="relative flex-shrink-0 ml-1.5">
        <button
          onClick={toggleSpeedPlay}
          className="w-[26px] h-[26px] rounded-md flex items-center justify-center hover:bg-gray-300/60 transition-colors relative"
        >
          <div className="w-6 h-6 rounded-full flex items-center justify-center relative">
            {/* Border circle with gap at top-right (0-80 degrees) for 2x text */}
            <svg width="24" height="24" viewBox="0 0 24 24" className="absolute inset-0" style={{ pointerEvents: 'none' }}>
              {/* Draw arc from 80° to 360° (280° arc), leaving 0-80° as gap */}
              <path
                d="M 13.82 2.16 A 10.5 10.5 0 1 0 22.3 11"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </svg>
            
            {isSpeedPlaying ? (
              // 倍速播放中 - 显示暂停图标（两条竖线）
              <div className="flex gap-[1.5px]">
                <div className="w-[1.5px] h-[6px] bg-gray-700 rounded-full"></div>
                <div className="w-[1.5px] h-[6px] bg-gray-700 rounded-full"></div>
              </div>
            ) : (
              // 未播放 - 显示快进图标（两个细长三角形,向右箭头,圆角）
              <div className="flex items-center" style={{ gap: '0px' }}>
                <svg width="5" height="10" viewBox="0 0 5 10" fill="none">
                  <path 
                    d="M 0.3 0.8 L 4.5 5 L 0.3 9.2 Z" 
                    fill={isPlaying ? '#9CA3AF' : '#1F2937'}
                    stroke={isPlaying ? '#9CA3AF' : '#1F2937'}
                    strokeWidth="0.8"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </svg>
                <svg width="5" height="10" viewBox="0 0 5 10" fill="none">
                  <path 
                    d="M 0.3 0.8 L 4.5 5 L 0.3 9.2 Z" 
                    fill={isPlaying ? '#9CA3AF' : '#1F2937'}
                    stroke={isPlaying ? '#9CA3AF' : '#1F2937'}
                    strokeWidth="0.8"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            )}
          </div>
        </button>
        
        {/* 2x text in top-right corner, inside the gap */}
        <span className="absolute top-0 right-0 text-[9px] text-gray-400 pointer-events-none leading-none">2x</span>
      </div>

      {/* Progress Bar */}
      <div className="flex-1 flex items-center gap-3 ml-4">
        <div
          ref={progressBarRef}
          className="flex-1 bg-gray-200 rounded-full cursor-pointer relative"
          style={{ height: '2px' }}
          onMouseDown={handleMouseDown}
        >
          <div
            className="bg-black rounded-full relative"
            style={{ width: `${progress}%`, height: '2px' }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-black rounded-full" style={{ marginRight: '-5px' }}></div>
          </div>
        </div>
        
        {/* Time Display */}
        <span className="text-sm text-gray-700 flex-shrink-0 w-10 text-right">
          {formatTime(isPlaying || isSpeedPlaying ? currentTime : duration)}
        </span>
      </div>
    </div>
  );
};
