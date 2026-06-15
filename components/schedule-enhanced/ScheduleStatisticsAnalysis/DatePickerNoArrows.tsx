import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface DatePickerNoArrowsProps {
  /** 当前选中的日期，格式: "2025-12-15" */
  value: string;
  /** 日期变化回调 */
  onChange: (date: string) => void;
  /** 占位符文字 */
  placeholder?: string;
  /** 输入框宽度 */
  width?: string;
}

/**
 * 日期选择器组件 - 无箭头版本
 * 专用于排班统计分析页面的日维度
 * 显示格式：yyyy-mm-dd
 */
export function DatePickerNoArrows({ 
  value, 
  onChange, 
  placeholder = '请选择日期',
  width = '120px'
}: DatePickerNoArrowsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // 初始化月份
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    } else {
      setCurrentMonth(new Date());
    }
  }, [value]);

  // 计算弹窗位置
  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setPanelPosition({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX
      });
    }
  }, [isOpen]);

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

  // 格式化显示
  const formatDateDisplay = (date: string) => {
    if (!date) return '';
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // 获取当月日历数据
  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const firstDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    
    const days: (Date | null)[] = [];
    
    // 添加上月末尾的日期（补齐第一周）
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    
    for (let i = startOffset - 1; i >= 0; i--) {
      days.push(new Date(year, month - 1, prevMonthLastDay - i));
    }
    
    // 添加当月日期
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    // 添加下月开头的日期（补齐最后一周）
    const remainingDays = 42 - days.length; // 6行7列
    for (let i = 1; i <= remainingDays; i++) {
      days.push(new Date(year, month + 1, i));
    }
    
    return days;
  };

  // 处理日期点击
  const handleDateClick = (date: Date) => {
    const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    onChange(dateString);
    setIsOpen(false);
  };

  // 上一个月
  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  // 下一个月
  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  // 判断是否为选中的日期
  const isSelectedDate = (date: Date) => {
    if (!value) return false;
    const selected = new Date(value);
    return date.getFullYear() === selected.getFullYear() &&
           date.getMonth() === selected.getMonth() &&
           date.getDate() === selected.getDate();
  };

  // 判断是否为今天
  const isToday = (date: Date) => {
    const today = new Date();
    return date.getFullYear() === today.getFullYear() &&
           date.getMonth() === today.getMonth() &&
           date.getDate() === today.getDate();
  };

  // 判断是否为当前月
  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentMonth.getMonth();
  };

  const calendarDays = getCalendarDays();
  const weeks = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  return (
    <div className="relative inline-block" ref={containerRef}>
      {/* 日期显示区域 - 无箭头 */}
      <div
        className="flex items-center justify-between cursor-pointer border border-gray-300 hover:border-blue-500 rounded"
        style={{ height: '32px', width, paddingLeft: '10px', paddingRight: '10px' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={`text-sm ${value ? 'text-gray-700' : 'text-gray-400'}`}>
          {formatDateDisplay(value) || placeholder}
        </span>
        <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
      </div>

      {isOpen && (
        <div 
          className="fixed z-[9999] bg-white border border-gray-200 rounded shadow-lg p-4"
          style={{ 
            width: '280px',
            top: `${panelPosition.top}px`, 
            left: `${panelPosition.left}px` 
          }}
        >
          {/* 月份导航 */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handlePrevMonth}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium">
              {currentMonth.getFullYear()}年{currentMonth.getMonth() + 1}月
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* 星期标题 */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['一', '二', '三', '四', '五', '六', '日'].map((day) => (
              <div key={day} className="text-center text-xs text-gray-500 py-1 font-medium">
                {day}
              </div>
            ))}
          </div>

          {/* 日期网格 */}
          <div className="space-y-1">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-cols-7 gap-1">
                {week.map((date, dayIndex) => {
                  if (!date) return <div key={dayIndex} />;
                  
                  const selected = isSelectedDate(date);
                  const today = isToday(date);
                  const currentMonthDate = isCurrentMonth(date);

                  return (
                    <div
                      key={dayIndex}
                      className={`text-center py-1.5 text-xs rounded cursor-pointer transition-colors ${
                        currentMonthDate ? 'text-gray-700' : 'text-gray-300'
                      } ${today && !selected ? 'font-bold text-blue-600' : ''} ${
                        selected ? 'bg-blue-500 text-white font-medium' : 'hover:bg-gray-100'
                      }`}
                      onClick={() => handleDateClick(date)}
                    >
                      {date.getDate()}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}