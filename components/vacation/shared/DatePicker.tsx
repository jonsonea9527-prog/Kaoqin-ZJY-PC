import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface DatePickerProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function DatePicker({ value = '', onChange, placeholder = '请选择日期', className = '' }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [displayValue, setDisplayValue] = useState(value);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 同步外部值
  useEffect(() => {
    if (value) {
      // 如果外部传入的是完整日期格式 YYYY-MM-DD，转换为 M-D 格式
      const dateMatch = value.match(/^\d{4}-(\d{1,2})-(\d{1,2})$/);
      if (dateMatch) {
        const month = parseInt(dateMatch[1], 10);
        const day = parseInt(dateMatch[2], 10);
        setDisplayValue(`${month}-${day}`);
      } else {
        setDisplayValue(value);
      }
    } else {
      setDisplayValue('');
    }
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

  // 计算弹窗位置
  useEffect(() => {
    if (isOpen && inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      const calendarHeight = 380; // 日历弹窗的大概高度
      setPosition({
        top: rect.top - calendarHeight,
        left: rect.left
      });
    }
  }, [isOpen]);

  // 获取某月的天数
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // 获取某月第一天是星期几（0-6，0是周日）
  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  // 生成日历数据
  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
    const daysInPrevMonth = currentMonth === 0 
      ? getDaysInMonth(currentYear - 1, 11)
      : getDaysInMonth(currentYear, currentMonth - 1);

    const days: Array<{ day: number; isCurrentMonth: boolean; date: Date }> = [];

    // 上个月的日期
    for (let i = firstDay - 1; i >= 0; i--) {
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      days.push({
        day: daysInPrevMonth - i,
        isCurrentMonth: false,
        date: new Date(prevYear, prevMonth, daysInPrevMonth - i)
      });
    }

    // 当前月的日期
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        date: new Date(currentYear, currentMonth, i)
      });
    }

    // 下个月的日期（补齐42天，6行7列）
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
      days.push({
        day: i,
        isCurrentMonth: false,
        date: new Date(nextYear, nextMonth, i)
      });
    }

    return days;
  };

  // 格式化日期为 MM-DD
  const formatDate = (date: Date) => {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}-${day}`;
  };

  // 格式化完整日期为 YYYY-MM-DD
  const formatFullDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // 选择日期
  const handleSelectDate = (date: Date) => {
    const formatted = formatDate(date);
    const fullDate = formatFullDate(date);
    setDisplayValue(formatted);
    onChange?.(fullDate);
    setIsOpen(false);
  };

  // 清除日期
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDisplayValue('');
    onChange?.('');
  };

  // 月份导航
  const goToPrevYear = () => {
    setCurrentYear(currentYear - 1);
  };

  const goToNextYear = () => {
    setCurrentYear(currentYear + 1);
  };

  const goToPrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // 跳转到今天
  const goToToday = () => {
    const today = new Date();
    handleSelectDate(today);
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
  };

  // 判断是否是今天
  const isToday = (date: Date) => {
    const today = new Date();
    return date.getFullYear() === today.getFullYear() &&
           date.getMonth() === today.getMonth() &&
           date.getDate() === today.getDate();
  };

  // 判断是否是选中的日期
  const isSelected = (date: Date) => {
    if (!displayValue) return false;
    const formatted = formatDate(date);
    return formatted === displayValue;
  };

  const calendarDays = generateCalendarDays();
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* 输入框 */}
      <div 
        className="relative w-full cursor-text"
        onClick={() => setIsOpen(true)}
      >
        <input
          ref={inputRef}
          type="text"
          value={displayValue}
          readOnly
          placeholder={placeholder}
          className={`w-full h-[30px] box-border pl-3 pr-8 rounded text-sm text-gray-900 cursor-text focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white transition-colors ${
            isOpen ? "border-2 border-[#E6F7FF]" : "border border-gray-300"
          }`}
          style={{ caretColor: 'transparent' }}
        />
        
        {/* 右侧图标 */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
          {displayValue ? (
            <button
              onClick={handleClear}
              className="w-4 h-4 flex items-center justify-center rounded-full bg-gray-400 hover:bg-gray-500 text-white transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          ) : (
            <Calendar className="w-4 h-4 text-gray-400" strokeWidth={2} />
          )}
        </div>
      </div>

      {/* 日期选择器弹窗 */}
      {isOpen && (
        createPortal(
          <div 
            className="fixed bg-white border border-gray-200 rounded shadow-lg z-[9999] w-[320px]" 
            style={{ top: `${position.top}px`, left: `${position.left}px` }}
          >
            {/* 头部 - 月份导航 */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <button
                  onClick={goToPrevYear}
                  className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={goToPrevMonth}
                  className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
              
              <span className="text-gray-900 font-medium">
                {currentYear}年 {currentMonth + 1}月
              </span>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={goToNextMonth}
                  className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={goToNextYear}
                  className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 日历主体 */}
            <div className="p-4">
              {/* 星期标题 */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="h-8 flex items-center justify-center text-gray-600 text-sm"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* 日期格子 */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleSelectDate(item.date)}
                    className={`
                      h-8 flex items-center justify-center text-sm rounded transition-colors
                      ${!item.isCurrentMonth ? 'text-gray-400' : 'text-gray-900'}
                      ${isToday(item.date) ? 'bg-blue-100 text-blue-600 font-medium' : ''}
                      ${isSelected(item.date) ? 'bg-blue-500 text-white font-medium' : ''}
                      ${!isToday(item.date) && !isSelected(item.date) ? 'hover:bg-gray-100' : ''}
                    `}
                  >
                    {item.day}
                  </button>
                ))}
              </div>
            </div>

            {/* 底部 - 今天按钮 */}
            <div className="border-t border-gray-200">
              <button
                onClick={goToToday}
                className="w-full py-2 text-sm text-gray-900 hover:bg-gray-50 transition-colors"
              >
                今天
              </button>
            </div>
          </div>,
          document.body
        )
      )}
    </div>
  );
}