import { Calendar, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useState, useEffect, useRef } from "react";

interface MonthRangePickerProps {
  startMonth?: string; // 格式: "YYYY-MM"
  endMonth?: string;   // 格式: "YYYY-MM"
  onStartMonthChange: (month: string) => void;
  onEndMonthChange: (month: string) => void;
  width?: string;
}

export function MonthRangePicker({
  startMonth,
  endMonth,
  onStartMonthChange,
  onEndMonthChange,
  width = "242px"
}: MonthRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const currentYear = 2026;
  const [leftPanelYear, setLeftPanelYear] = useState(currentYear);
  const [rightPanelYear, setRightPanelYear] = useState(currentYear);
  const [tempStartMonth, setTempStartMonth] = useState(startMonth || '');
  const [tempEndMonth, setTempEndMonth] = useState(endMonth || '');
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

  // 格式化显示的月份文本
  const formatMonthDisplay = (monthStr: string) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    return `${year}-${month}`;
  };

  // 处理左面板（开始月份）点击
  const handleLeftMonthClick = (year: number, monthIndex: number) => {
    const monthStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    setTempStartMonth(monthStr);
    onStartMonthChange(monthStr);
  };

  // 处理右面板（结束月份）点击
  const handleRightMonthClick = (year: number, monthIndex: number) => {
    const monthStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    setTempEndMonth(monthStr);
    onEndMonthChange(monthStr);
    // 点击第二个选项后自动关闭
    setIsOpen(false);
  };

  // 清空
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTempStartMonth('');
    setTempEndMonth('');
    onStartMonthChange('');
    onEndMonthChange('');
  };

  // 初始化临时值
  useEffect(() => {
    if (isOpen) {
      setTempStartMonth(startMonth || '');
      setTempEndMonth(endMonth || '');
    }
  }, [isOpen, startMonth, endMonth]);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        panelRef.current &&
        triggerRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // 渲染月份面板
  const renderMonthPanel = (year: number, isLeftPanel: boolean) => (
    <div style={{ 
      width: '275px', 
      padding: '16px 24px 20px 24px'
    }}>
      {/* 年份控制 */}
      <div style={{ 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '20px',
        gap: '12px'
      }}>
        <button
          onClick={() => isLeftPanel ? setLeftPanelYear(prev => prev - 1) : setRightPanelYear(prev => prev - 1)}
          style={{
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#BFBFBF'
          }}
        >
          <ChevronsLeft style={{ width: '16px', height: '16px' }} />
        </button>
        
        <span style={{
          fontSize: '14px',
          color: '#262626',
          fontWeight: 500,
          minWidth: '60px',
          textAlign: 'center'
        }}>
          {year}
        </span>
        
        <button
          onClick={() => isLeftPanel ? setLeftPanelYear(prev => prev + 1) : setRightPanelYear(prev => prev + 1)}
          style={{
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#BFBFBF'
          }}
        >
          <ChevronsRight style={{ width: '16px', height: '16px' }} />
        </button>
      </div>
      
      {/* 月份网格 */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '8px 12px'
      }}>
        {months.map((month, index) => {
          const monthStr = `${year}-${String(index + 1).padStart(2, '0')}`;
          const isSelected = isLeftPanel 
            ? monthStr === tempStartMonth 
            : monthStr === tempEndMonth;
          
          return (
            <button
              key={index}
              onClick={() => isLeftPanel ? handleLeftMonthClick(year, index) : handleRightMonthClick(year, index)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '32px',
                fontSize: '14px',
                color: isSelected ? '#ffffff' : '#595959',
                backgroundColor: isSelected ? '#1890ff' : 'transparent',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontWeight: 400
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.backgroundColor = '#F5F5F5';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              {month}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <div
        ref={triggerRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between px-3 border rounded text-sm cursor-pointer transition-colors bg-white"
        style={{ 
          borderColor: isOpen ? "#1890FF" : "#D9D9D9",
          width: width,
          height: "32px"
        }}
        onMouseOver={(e) => {
          if (!isOpen) {
            e.currentTarget.style.borderColor = "#1890FF";
          }
        }}
        onMouseOut={(e) => {
          if (!isOpen) {
            e.currentTarget.style.borderColor = "#D9D9D9";
          }
        }}
      >
        <div className="flex-1 flex items-center justify-center gap-3 text-[rgb(1,0,0)] font-bold font-normal">
          <span style={{ color: startMonth ? "#333333" : "#999999", fontSize: "12px" }}>
            {formatMonthDisplay(startMonth || '') || "开始日期"}
          </span>
          <span style={{ color: "#999999" }}>~</span>
          <span style={{ color: endMonth ? "#333333" : "#999999", fontSize: "12px" }}>
            {formatMonthDisplay(endMonth || '') || "结束日期"}
          </span>
        </div>
        {isHovered && (startMonth || endMonth) && (
          <div
            role="button"
            tabIndex={0}
            onClick={handleClear}
            className="focus:outline-none"
          >
            <X 
              className="w-4 h-4 text-gray-400 hover:text-gray-600 flex-shrink-0 cursor-pointer transition-colors" 
            />
          </div>
        )}
      </div>

      {isOpen && (
        <div
          ref={panelRef}
          style={{
            position: 'absolute',
            top: '36px',
            right: '0',
            zIndex: 1050,
            backgroundColor: '#fff',
            border: '1px solid #E8E8E8',
            borderRadius: '4px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            display: 'flex'
          }}
        >
          {/* 左面板 - 开始月份 */}
          {renderMonthPanel(leftPanelYear, true)}
          
          {/* 分隔线 */}
          <div style={{
            width: '1px',
            backgroundColor: '#E8E8E8',
            alignSelf: 'stretch'
          }}></div>
          
          {/* 右面板 - 结束月份 */}
          {renderMonthPanel(rightPanelYear, false)}
        </div>
      )}
    </div>
  );
}