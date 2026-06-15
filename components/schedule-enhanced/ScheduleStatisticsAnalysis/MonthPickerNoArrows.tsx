import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface MonthPickerNoArrowsProps {
  /** 当前选中的月份，格式: "2025-12-01" 或 "2025-12" */
  value: string;
  /** 月份变化回调 */
  onChange: (date: string) => void;
  /** 占位符文字 */
  placeholder?: string;
  /** 输入框宽度 */
  width?: string;
}

/**
 * 单月选择器组件 - 无箭头版本
 * 专用于排班统计分析页面
 */
export function MonthPickerNoArrows({ 
  value, 
  onChange, 
  placeholder = '请选择月份',
  width = '120px'
}: MonthPickerNoArrowsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentYear, setCurrentYear] = useState(2025);
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

  // 初始化年份
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      setCurrentYear(d.getFullYear());
    } else {
      setCurrentYear(new Date().getFullYear());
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
  const formatMonthDisplay = (date: string) => {
    if (!date) return '';
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  // 判断是否为选中的月份
  const isSelectedMonth = (year: number, month: number) => {
    if (!value) return false;
    const d = new Date(value);
    return d.getFullYear() === year && d.getMonth() + 1 === month;
  };

  // 处理月份点击
  const handleMonthClick = (year: number, month: number) => {
    const date = new Date(year, month - 1, 1);
    onChange(date.toISOString());
    setIsOpen(false);
  };

  // 渲染月份面板
  const renderMonthPanel = () => {
    const today = new Date();
    const currentYearToday = today.getFullYear();
    const currentMonthToday = today.getMonth() + 1;

    return (
      <div className="p-4">
        <table className="w-full" cellSpacing="0" role="grid">
          <tbody>
            {[0, 1, 2, 3].map((row) => (
              <tr key={row} role="row">
                {[0, 1, 2].map((col) => {
                  const index = row * 3 + col;
                  const month = index + 1;
                  const monthName = monthNames[index];
                  const isSelected = isSelectedMonth(currentYear, month);
                  const isCurrent = currentYear === currentYearToday && month === currentMonthToday;
                  
                  return (
                    <td
                      key={col}
                      role="gridcell"
                      title={monthName}
                      className={`ant-calendar-month-panel-cell text-center py-3 cursor-pointer ${
                        isSelected ? 'ant-calendar-month-panel-selected-cell' : ''
                      } ${isCurrent ? 'ant-calendar-month-panel-current-cell' : ''}`}
                      onClick={() => handleMonthClick(currentYear, month)}
                    >
                      <a className={`ant-calendar-month-panel-month text-sm px-4 py-2 rounded inline-block transition-colors ${
                        isSelected
                          ? 'bg-blue-500 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}>
                        {monthName}
                      </a>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="relative inline-block" ref={containerRef}>
      {/* 月份显示区域 - 无箭头 */}
      <div
        className="flex items-center justify-between cursor-pointer border border-gray-300 hover:border-blue-500 rounded"
        style={{ height: '32px', width, paddingLeft: '10px', paddingRight: '10px' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={`text-sm ${value ? 'text-gray-700' : 'text-gray-400'}`}>
          {formatMonthDisplay(value) || placeholder}
        </span>
        <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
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
          {/* 年份切换头部 */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            <button
              className="text-gray-400 hover:text-gray-600"
              onClick={() => setCurrentYear(currentYear - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-700">{currentYear}</span>
            <button
              className="text-gray-400 hover:text-gray-600"
              onClick={() => setCurrentYear(currentYear + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 月份面板 */}
          {renderMonthPanel()}
        </div>
      )}
    </div>
  );
}