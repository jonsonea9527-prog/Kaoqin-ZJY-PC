import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface WeekPickerNoArrowsProps {
  value: string; // 格式: "2025-49"
  onChange: (week: string) => void;
  placeholder?: string;
  width?: string;
}

/**
 * 周选择器组件 - 无箭头版本
 * 专用于排班统计分析页面
 */
export function WeekPickerNoArrows({ value, onChange, placeholder = '请选择周', width = '120px' }: WeekPickerNoArrowsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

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

  // 关闭弹窗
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

  // 获取某年某月的所有周
  const getWeeksInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const weeks: Array<{ weekNumber: number; start: Date; end: Date; days: (Date | null)[] }> = [];
    
    // 获取第一天是星期几 (0=周日, 1=周一, ..., 6=周六)
    let currentWeekStart = new Date(firstDay);
    const firstDayOfWeek = firstDay.getDay();
    
    // 调整到周一
    if (firstDayOfWeek === 0) {
      currentWeekStart.setDate(firstDay.getDate() - 6);
    } else {
      currentWeekStart.setDate(firstDay.getDate() - firstDayOfWeek + 1);
    }

    while (currentWeekStart <= lastDay || currentWeekStart.getMonth() === month) {
      const weekStart = new Date(currentWeekStart);
      const weekEnd = new Date(currentWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);

      // 计算周数
      const weekNumber = getWeekNumber(weekStart);

      // 生成这一周的7天
      const days: (Date | null)[] = [];
      for (let i = 0; i < 7; i++) {
        const day = new Date(weekStart);
        day.setDate(weekStart.getDate() + i);
        days.push(day);
      }

      weeks.push({
        weekNumber,
        start: weekStart,
        end: weekEnd,
        days,
      });

      currentWeekStart.setDate(currentWeekStart.getDate() + 7);
      
      // 如果下一周的开始日期已经超过了下个月的第一周，则停止
      if (currentWeekStart.getMonth() > month && currentWeekStart.getDate() > 7) {
        break;
      }
    }

    return weeks;
  };

  // 计算周数（ISO 8601标准）
  const getWeekNumber = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  // 处理周选择
  const handleWeekSelect = (week: { weekNumber: number; start: Date; end: Date }) => {
    const weekString = `${week.start.getFullYear()}-${week.weekNumber}`;
    onChange(weekString);
    setIsOpen(false);
  };

  // 上一个月
  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  // 下一个月
  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  // 格式化显示周
  const formatWeekDisplay = (weekStr: string) => {
    if (!weekStr) return '';
    const [year, week] = weekStr.split('-');
    return `${year}-${week}周`;
  };

  const weeks = getWeeksInMonth(currentMonth);
  const selectedWeek = value.split('-')[1];

  return (
    <div className="relative inline-block" ref={containerRef}>
      {/* 周显示区域 - 无箭头 */}
      <div
        className="flex items-center justify-between cursor-pointer border border-gray-300 hover:border-blue-500 rounded"
        style={{ height: '32px', width, paddingLeft: '10px', paddingRight: '10px' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={`text-sm ${value ? 'text-gray-700' : 'text-gray-400'}`}>
          {formatWeekDisplay(value) || placeholder}
        </span>
        <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
      </div>

      {isOpen && (
        <div 
          className="fixed z-[9999] bg-white border border-gray-200 rounded shadow-lg p-4"
          style={{ 
            minWidth: '320px',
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
              <div key={day} className="text-center text-xs text-gray-500 py-1">
                {day}
              </div>
            ))}
          </div>

          {/* 周列表 */}
          <div className="space-y-1">
            {weeks.map((week, weekIndex) => {
              const isSelected = week.weekNumber.toString() === selectedWeek;
              const isCurrentWeek = getWeekNumber(new Date()) === week.weekNumber && 
                                   new Date().getFullYear() === currentMonth.getFullYear();

              return (
                <div
                  key={weekIndex}
                  className={`grid grid-cols-7 gap-1 rounded cursor-pointer transition-colors ${
                    isSelected ? 'bg-blue-100' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleWeekSelect(week)}
                >
                  {week.days.map((day, dayIndex) => {
                    if (!day) return <div key={dayIndex} />;
                    
                    const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
                    const isToday = day.toDateString() === new Date().toDateString();

                    return (
                      <div
                        key={dayIndex}
                        className={`text-center py-1.5 text-xs rounded ${
                          isCurrentMonth ? 'text-gray-700' : 'text-gray-300'
                        } ${isToday ? 'font-bold text-blue-600' : ''} ${
                          isSelected ? 'font-medium' : ''
                        }`}
                      >
                        {day.getDate()}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* 周数说明 */}
          <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-500">
            点击一周的任意日期选择该周
          </div>
        </div>
      )}
    </div>
  );
}