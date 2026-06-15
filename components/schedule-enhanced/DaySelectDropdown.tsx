import { ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface DaySelectDropdownProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function DaySelectDropdown({ 
  value, 
  onChange,
  className = ''
}: DaySelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭下拉框
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 生成日期选项（1-31日）
  const dayOptions = Array.from({ length: 31 }, (_, i) => `${i + 1}日`);

  // 滚动到选中项
  useEffect(() => {
    if (isOpen && value && listRef.current) {
      const dayIndex = dayOptions.findIndex(d => d === value);
      if (dayIndex >= 0) {
        const itemHeight = 32;
        const visibleItems = 8;
        const scrollTop = Math.max(0, dayIndex * itemHeight - (visibleItems / 2) * itemHeight);
        listRef.current.scrollTop = scrollTop;
      }
    }
  }, [isOpen, value, dayOptions]);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white px-3 border border-gray-300 rounded text-sm outline-none flex items-center justify-between hover:border-gray-400 transition-colors focus:border-blue-400"
        style={{ width: '100px', height: '32px' }}
      >
        <span className={value ? 'text-gray-900' : 'text-gray-400'}>
          {value || '请选择日期'}
        </span>
        <ChevronDown className="w-4 h-4 text-gray-400 ml-2" />
      </button>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-50" style={{ width: '100px' }}>
          <div 
            ref={listRef}
            className="overflow-y-auto"
            style={{ maxHeight: '256px' }} // 8 items * 32px = 256px
          >
            {dayOptions.map((day) => (
              <button
                key={day}
                type="button"
                className={`w-full px-3 py-2 text-sm text-center transition-colors ${
                  value === day 
                    ? 'text-white' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
                style={{ 
                  height: '32px',
                  backgroundColor: value === day ? '#0089FF' : undefined
                }}
                onClick={() => {
                  onChange(day);
                  setIsOpen(false);
                }}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}