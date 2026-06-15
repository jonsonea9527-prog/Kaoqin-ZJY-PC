import React, { useState, useRef, useEffect } from 'react';
import { Calendar, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface YearPickerProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function YearPicker({ value = '', onChange, placeholder = '请选择年份', className = '' }: YearPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [displayValue, setDisplayValue] = useState(value);
  const [isHovering, setIsHovering] = useState(false);
  const currentYear = new Date().getFullYear();
  const [startYear, setStartYear] = useState(Math.floor(currentYear / 10) * 10);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 同步外部值
  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  // 点击外部关闭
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

  // 生成年份列表（上一个区间最后1个 + 当前十年区间10个 + 下一个区间第1个，共12个年份）
  const generateYears = () => {
    const years = [
      startYear - 1, // 上一个10年区间的最后1个年份
      ...Array.from({ length: 10 }, (_, i) => startYear + i), // 当前10年区间的10个年份
      startYear + 10  // 下一个10年区间的第1个年份
    ];
    return years;
  };

  // 选择年份
  const handleYearSelect = (year: number) => {
    const yearStr = year.toString();
    setDisplayValue(yearStr);
    onChange?.(yearStr);
    setIsOpen(false);
  };

  // 清除选择
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDisplayValue('');
    onChange?.('');
    inputRef.current?.focus();
  };

  // 上一页（前10年）
  const handlePrevPage = () => {
    setStartYear(startYear - 10);
  };

  // 下一页（后10年）
  const handleNextPage = () => {
    setStartYear(startYear + 10);
  };

  const years = generateYears();
  const selectedYear = displayValue ? parseInt(displayValue) : null;

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <div 
        className="relative"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <input
          ref={inputRef}
          type="text"
          value={displayValue}
          onClick={() => setIsOpen(!isOpen)}
          onChange={(e) => {
            const val = e.target.value;
            // 只允许输入数字
            if (val === '' || /^\d{0,4}$/.test(val)) {
              setDisplayValue(val);
            }
          }}
          onBlur={() => {
            // 验证年份格式
            if (displayValue && /^\d{4}$/.test(displayValue)) {
              onChange?.(displayValue);
            } else if (displayValue) {
              // 无效格式，恢复原值
              setDisplayValue(value);
            }
          }}
          placeholder={placeholder}
          className={`w-32 h-8 px-3 pr-8 border border-gray-300 rounded-[5px] text-sm focus:outline-none focus:border-blue-500 ${
            displayValue ? 'text-gray-900' : 'text-gray-400'
          }`}
        />
        
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {isHovering && displayValue ? (
            <button
              onClick={handleClear}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          ) : (
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <Calendar className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>
      </div>

      {/* 年份选择器弹窗 */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-[#FFFFFF] border border-[#E8E8E8] rounded-lg shadow-lg z-50 w-[280px] flex flex-col">
          {/* 顶部 - 显示选中的年份 */}


          {/* 十年区间标题栏 */}
          <div className="bg-[#F5F5F5] flex items-center justify-between px-4 py-2">
            <button
              onClick={handlePrevPage}
              className="text-[#8C8C8C] hover:text-[#434343] transition-colors w-4 h-4 flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[14px] font-medium text-[#434343]">
              {startYear}-{startYear + 9}
            </span>
            <button
              onClick={handleNextPage}
              className="text-[#8C8C8C] hover:text-[#434343] transition-colors w-4 h-4 flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 年份网格（4行 × 3列，共12个年份） */}
          <div className="px-4 py-4">
            <div className="grid grid-cols-3 gap-2">
              {years.map((year) => {
                const isSelected = selectedYear === year;
                const isInRange = year >= startYear && year <= startYear + 9;
                const isDisabled = year > 2026;
                
                return (
                  <button
                    key={year}
                    onClick={() => !isDisabled && handleYearSelect(year)}
                    disabled={isDisabled}
                    className={`
                      h-8 flex items-center justify-center text-[14px] rounded transition-all duration-200
                      ${isDisabled
                        ? 'text-[#D9D9D9] cursor-not-allowed'
                        : isSelected 
                          ? 'bg-[#1890FF] text-white shadow-sm cursor-pointer' 
                          : isInRange
                            ? 'text-[#262626] hover:bg-[#F0F7FF] hover:text-[#1890FF] cursor-pointer'
                            : 'text-[#BFBFBF] hover:bg-[#F0F7FF] hover:text-[#1890FF] cursor-pointer'
                      }
                    `}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}