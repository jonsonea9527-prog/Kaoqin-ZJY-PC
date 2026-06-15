import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../../ui/utils';

interface TimeDurationPickerProps {
  value?: number; // minutes
  defaultValue?: number;
  onChange?: (minutes: number) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function TimeDurationPicker({ 
  value, 
  defaultValue,
  onChange,
  className,
  placeholder = "请选择时长",
  disabled
}: TimeDurationPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hourListRef = useRef<HTMLDivElement>(null);
  const minuteListRef = useRef<HTMLDivElement>(null);

  // Internal state for uncontrolled mode
  const [internalValue, setInternalValue] = useState<number>(defaultValue ?? 0);
  
  const currentValue = value !== undefined ? value : internalValue;

  const hours = Math.floor(currentValue / 60);
  const minutes = currentValue % 60;

  // Generate options
  // Hours: 0-12 (based on common needs for "before/after work" shifts, but can be 0-23)
  // Image showed "0小时", "1小时"...
  const hourOptions = Array.from({ length: 24 }, (_, i) => i);
  // Minutes: 0, 30, 60? Or 0-59?
  // The user image shows "0分钟", "1分钟"... implying granular control.
  // But typically shift offsets are 30/60 mins.
  // However, "standard" picker usually allows minute precision.
  // I will support 0-59.
  const minuteOptions = Array.from({ length: 60 }, (_, i) => i);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll to selected item when opened
  useEffect(() => {
    if (isOpen) {
      if (hourListRef.current) {
        const index = hourOptions.findIndex(h => h === hours);
        if (index >= 0) {
          hourListRef.current.scrollTop = index * 32 - 32 * 2; // Center it roughly
        }
      }
      if (minuteListRef.current) {
        const index = minuteOptions.findIndex(m => m === minutes);
        if (index >= 0) {
          minuteListRef.current.scrollTop = index * 32 - 32 * 2;
        }
      }
    }
  }, [isOpen]); // Depend on isOpen to scroll when opened

  const handleSelect = (h: number, m: number) => {
    const totalMinutes = h * 60 + m;
    setInternalValue(totalMinutes);
    onChange?.(totalMinutes);
    // Don't close immediately? Or close?
    // Standard pickers might stay open or close.
    // Given two columns, user might want to adjust both.
    // I'll keep it open unless user clicks outside? 
    // Or maybe close if they click the same one?
    // "Select" usually closes on selection. But here we have two independent selections.
    // I'll keep it open.
  };
  
  // Format display text
  const displayText = currentValue === 0 ? "0分钟" : 
    (hours > 0 ? `${hours}小时` : '') + (minutes > 0 ? `${minutes}分钟` : '');

  // But if both are 0, it is 0分钟.
  // If hours > 0 and minutes = 0, e.g. "1小时".
  
  const formatDisplay = () => {
     if (hours === 0 && minutes === 0) return "0分钟";
     let str = "";
     if (hours > 0) str += `${hours}小时`;
     if (minutes > 0) str += `${minutes}分钟`;
     return str;
  }

  return (
    <div className={cn("relative inline-block", className)} ref={containerRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          "flex items-center justify-between w-[110px] h-8 px-2 text-xs border rounded transition-colors focus:outline-none",
          disabled 
            ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed" 
            : "bg-white border-gray-300 hover:border-blue-400 focus:border-blue-400"
        )}
      >
        <span className={cn("truncate", disabled ? "text-gray-400" : "text-gray-900")}>
          {formatDisplay()}
        </span>
        <ChevronDown className={cn("w-3.5 h-3.5 flex-shrink-0 ml-1", disabled ? "text-gray-300" : "text-gray-400")} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-gray-200 rounded-md shadow-lg flex overflow-hidden">
          {/* Hours Column */}
          <div className="border-r border-gray-100 w-[80px]">
            <div 
              ref={hourListRef}
              className="max-h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200"
            >
              {hourOptions.map((h) => (
                <div
                  key={h}
                  onClick={() => handleSelect(h, minutes)}
                  className={cn(
                    "px-3 py-2 text-xs cursor-pointer flex items-center justify-between",
                    hours === h ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-600 hover:bg-gray-50"
                  )}
                >
                  <span>{h}小时</span>
                  {/* Maybe an arrow or check? Image showed '>' possibly for hierarchy, but here it's flat selection */}
                </div>
              ))}
            </div>
          </div>

          {/* Minutes Column */}
          <div className="w-[80px]">
            <div 
              ref={minuteListRef}
              className="max-h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200"
            >
              {minuteOptions.map((m) => (
                <div
                  key={m}
                  onClick={() => handleSelect(hours, m)}
                  className={cn(
                    "px-3 py-2 text-xs cursor-pointer flex items-center justify-between",
                    minutes === m ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-600 hover:bg-gray-50"
                  )}
                >
                   <span>{m}分钟</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
