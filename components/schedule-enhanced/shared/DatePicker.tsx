import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface DatePickerProps {
  value: string; // 格式: "2025-12-15"
  onChange: (date: string) => void;
  placeholder?: string;
  width?: string;
}

export function DatePicker({ 
  value, 
  onChange, 
  placeholder = '请选择日期',
  width = '160px'
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentYear, setCurrentYear] = useState(2025);
  const [currentMonth, setCurrentMonth] = useState(12);
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // 初始化年月
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      setCurrentYear(d.getFullYear());
      setCurrentMonth(d.getMonth() + 1);
    } else {
      const today = new Date();
      setCurrentYear(today.getFullYear());
      setCurrentMonth(today.getMonth() + 1);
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

  // 格式化显示
  const formatDateDisplay = (date: string) => {
    if (!date) return '';
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // 判断是否为选中的日期
  const isSelectedDate = (year: number, month: number, day: number) => {
    if (!value) return false;
    const d = new Date(value);
    return d.getFullYear() === year && d.getMonth() + 1 === month && d.getDate() === day;
  };

  // 判断是否为今天
  const isToday = (year: number, month: number, day: number) => {
    const today = new Date();
    return today.getFullYear() === year && today.getMonth() + 1 === month && today.getDate() === day;
  };

  // 处理日期点击
  const handleDateClick = (year: number, month: number, day: number) => {
    const date = new Date(year, month - 1, day);
    onChange(date.toISOString().split('T')[0]);
    setIsOpen(false);
  };

  // 上一个月
  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentYear(currentYear - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  // 下一个月
  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentYear(currentYear + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // 渲染日期面板
  const renderDatePanel = () => {
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const firstDayOfWeek = new Date(currentYear, currentMonth - 1, 1).getDay();
    const adjustedFirstDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; // 周一为0
    
    const days: (number | null)[] = [];
    
    // 填充前面的空白
    for (let i = 0; i < adjustedFirstDay; i++) {
      days.push(null);
    }
    
    // 填充实际日期
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return (
      <div className="p-4">
        {/* 星期标题 */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['一', '二', '三', '四', '五', '六', '日'].map((day) => (
            <div key={day} className="text-center text-xs text-gray-500 py-1">
              {day}
            </div>
          ))}
        </div>

        {/* 日期网格 */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="w-8 h-8" />;
            }

            const selected = isSelectedDate(currentYear, currentMonth, day);
            const today = isToday(currentYear, currentMonth, day);
            const isWeekend = (index % 7 === 5 || index % 7 === 6);

            return (
              <button
                key={day}
                className={`w-8 h-8 text-xs rounded transition-colors ${
                  selected
                    ? 'bg-blue-600 text-white font-medium'
                    : today
                    ? 'bg-blue-100 text-blue-600 font-medium'
                    : isWeekend
                    ? 'text-blue-600 hover:bg-gray-100'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                onClick={() => handleDateClick(currentYear, currentMonth, day)}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="relative inline-block" ref={containerRef}>
      <div
        className={`flex items-center gap-2 px-3 border rounded text-sm cursor-pointer transition-colors ${
          isOpen ? 'border-blue-500 shadow-sm' : 'border-gray-300 hover:border-gray-400'
        }`}
        style={{ width, height: '32px' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={value ? 'text-gray-900' : 'text-gray-400'}>
          {formatDateDisplay(value) || placeholder}
        </span>
        <Calendar className="w-4 h-4 text-gray-400 ml-auto" />
      </div>

      {isOpen && (
        <div 
          className="fixed z-[9999] bg-white border border-gray-200 rounded shadow-lg"
          style={{ 
            width: '280px', 
            top: `${panelPosition.top}px`, 
            left: `${panelPosition.left}px` 
          }}
        >
          {/* 年月切换头部 */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            <button
              className="text-gray-400 hover:text-gray-600"
              onClick={handlePrevMonth}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-700">
              {currentYear}年{currentMonth}月
            </span>
            <button
              className="text-gray-400 hover:text-gray-600"
              onClick={handleNextMonth}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 日期面板 */}
          {renderDatePanel()}
        </div>
      )}
    </div>
  );
}