import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface MonthPickerProps {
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
 * 单月选择器组件
 * 
 * 用于选择年月，复用 MonthRangePicker 的设计风格。
 * 
 * ## 样式规范
 * 
 * - **输入框宽度**：默认 `160px`，可自定义
 * - **面板宽度**：`280px`
 * - **月份布局**：3列x4行网格
 * - **选中状态**：蓝色背景 `#1890FF`
 * - **当前月份**：特殊标记
 * 
 * ## 功能特性
 * 
 * - **年份切换**：左右箭头切换年份
 * - **月份选择**：点击月份格子选择
 * - **点击外部关闭**：自动关闭面板
 * - **格式化显示**：`2025-12` 格式
 * 
 * ## 使用示例
 * 
 * ```tsx
 * const [selectedDate, setSelectedDate] = useState('2025-12');
 * 
 * <MonthPicker
 *   value={selectedDate}
 *   onChange={setSelectedDate}
 *   placeholder="请选择月份"
 * />
 * ```
 */
export function MonthPicker({ 
  value, 
  onChange, 
  placeholder = '请选择月份',
  width = '160px'
}: MonthPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentYear, setCurrentYear] = useState(() => {
    // 初始化时就尝试从 value 解析，如果失败则使用当前年份
    if (value) {
      const dateStr = value.includes('T') ? value : (value.length === 7 ? `${value}-01` : value);
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return d.getFullYear();
      }
    }
    return new Date().getFullYear();
  });
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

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
    // 处理 "2025-11" 或 "2025-11-01" 格式
    const dateStr = date.includes('T') ? date : (date.length === 7 ? `${date}-01` : date);
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  // 判断是否为选中的月份
  const isSelectedMonth = (year: number, month: number) => {
    if (!value) return false;
    // 处理 "2025-11" 或 "2025-11-01" 格式
    const dateStr = value.includes('T') ? value : (value.length === 7 ? `${value}-01` : value);
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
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
      <div
        className={`flex items-center gap-2 px-3 py-1.5 border rounded text-sm cursor-pointer transition-colors ${
          isOpen ? 'border-blue-500 shadow-sm' : 'border-gray-300 hover:border-gray-400'
        }`}
        style={{ width }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={value ? 'text-gray-900' : 'text-gray-400'}>
          {formatMonthDisplay(value) || placeholder}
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