import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface DaySelectProps {
  value: string;
  onChange: (value: string) => void;
  maxDays?: number;
  width?: string;
}

export function DaySelect({ value, onChange, maxDays = 30, width = '60px' }: DaySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const days = Array.from({ length: maxDays }, (_, i) => i + 1);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-1.5 border border-gray-300 rounded text-sm outline-none hover:border-gray-400 bg-white flex items-center justify-between"
        style={{ width }}
      >
        <span>{value}</span>
        <ChevronDown className="w-3 h-3 ml-1 text-gray-400" />
      </button>

      {isOpen && (
        <div
          className="absolute mt-1 bg-white border border-gray-300 rounded shadow-lg overflow-y-auto"
          style={{
            width,
            maxHeight: '200px', // 约8个选项的高度
            zIndex: 9999,
          }}
        >
          {days.map((day) => (
            <div
              key={day}
              onClick={() => {
                onChange(day.toString());
                setIsOpen(false);
              }}
              className={`px-3 py-1.5 text-sm cursor-pointer hover:bg-blue-50 ${
                value === day.toString() ? 'bg-blue-100 text-blue-600' : ''
              }`}
            >
              {day}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}