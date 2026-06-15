import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { createPortal } from 'react-dom';

interface SingleDatePickerProps {
  value: string; // 格式: "2025-12-15"
  onChange: (date: string) => void;
  placeholder?: string;
}

export function SingleDatePicker({ 
  value, 
  onChange, 
  placeholder = '请选择日期'
}: SingleDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(1);
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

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

  // 关闭弹窗 - 优化点击外部检测
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      
      // 检查点击是否在输入框内
      if (containerRef.current && containerRef.current.contains(target)) {
        return;
      }
      
      // 检查点击是否在日历浮窗内
      if (panelRef.current && panelRef.current.contains(target)) {
        return;
      }
      
      // 点击在外部，关闭浮窗
      setIsOpen(false);
    };

    if (isOpen) {
      // 使用 setTimeout 确保在当前点击事件完成后再添加监听
      setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 0);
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

  // 清空日期
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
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

  // ✅ 阻止浮窗事件穿透到底层
  const handlePanelInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();      // 阻止默认行为
    e.stopPropagation();     // 阻止事件冒泡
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
        className="flex items-center px-3 border rounded transition-colors cursor-pointer"
        style={{ 
          width: '120px',
          height: '32px',
          borderColor: isOpen ? '#40A9FF' : '#D9D9D9',
          backgroundColor: '#FFFFFF'
        }}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <span 
          className="flex-1 text-sm truncate" 
          style={{ color: value ? '#000000' : '#BFBFBF' }}
        >
          {value ? (() => {
            const d = new Date(value);
            return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
          })() : placeholder}
        </span>
        
        {/* 根据条件显示图标 */}
        {value && isHovered ? (
          <X 
            className="w-4 h-4 flex-shrink-0 ml-1" 
            style={{ color: '#BFBFBF' }}
            onClick={handleClear}
          />
        ) : (
          <Calendar 
            className="w-4 h-4 flex-shrink-0 ml-1" 
            style={{ color: '#BFBFBF' }}
          />
        )}
      </div>

      {isOpen && (
        createPortal(
          <div 
            className="fixed bg-white border rounded shadow-lg"
            data-calendar-popup="true"
            style={{ 
              width: '280px',
              borderColor: '#D9D9D9',
              top: `${panelPosition.top}px`, 
              left: `${panelPosition.left}px`,
              zIndex: 10010,
              pointerEvents: 'auto'
            }}
            ref={panelRef}
            onMouseDown={handlePanelInteraction}
            onMouseUp={handlePanelInteraction}
            onClick={handlePanelInteraction}
            onPointerDown={handlePanelInteraction}
            onPointerUp={handlePanelInteraction}
            onTouchStart={handlePanelInteraction}
            onTouchEnd={handlePanelInteraction}
          >
            {/* 年月切换头部 */}
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: '#E5E7EB' }}>
              <button
                className="text-gray-400 hover:text-gray-600"
                onClick={handlePrevMonth}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm" style={{ color: '#000000' }}>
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
          </div>,
          document.body
        )
      )}
    </div>
  );
}