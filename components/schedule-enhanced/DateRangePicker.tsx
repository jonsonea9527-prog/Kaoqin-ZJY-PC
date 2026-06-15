import { Calendar, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useState, useEffect } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

const DateRangeClearIcon = () => (
  <svg
    viewBox="0 0 1024 1024"
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={16}
    className="flex-shrink-0 cursor-pointer"
    aria-hidden
  >
    <path
      d="M512 32C251.4285715625 32 32 251.4285715625 32 512s219.4285715625 480 480 480 480-219.4285715625 480-480-219.4285715625-480-480-480z m205.7142853125 617.142856875c20.5714284375 20.5714284375 20.5714284375 48 0 61.714286249999994-20.5714284375 20.5714284375-48 20.5714284375-61.714285312499996 0l-137.142856875-137.1428578125L374.857143125 717.7142853125c-20.5714284375 20.5714284375-48 20.5714284375-68.5714284375 0s-20.5714284375-54.857143125 0-68.5714284375l144-144-137.1428578125-137.142856875c-20.5714284375-13.714285312500001-20.5714284375-41.142856875 0-61.714285312499996 20.5714284375-20.5714284375 48-20.5714284375 61.714286249999994 0l137.142856875 137.142856875 144-144c20.5714284375-20.5714284375 48-20.5714284375 68.5714284375 0 20.5714284375 20.5714284375 20.5714284375 48 0 68.5714284375L580.5714284375 512l137.142856875 137.142856875z"
      fill="#999999"
    />
  </svg>
);

interface DateRangePickerProps {
  /** 开始日期 (格式: YYYY-MM-DD) */
  startDate: string;
  /** 结束日期 (格式: YYYY-MM-DD) */
  endDate: string;
  /** 开始日期变化回调 */
  onStartDateChange: (date: string) => void;
  /** 结束日期变化回调 */
  onEndDateChange: (date: string) => void;
  /** 占位符文本（未使用，保留用于扩展） */
  placeholder?: string;
  /** 开始侧占位符 */
  startPlaceholder?: string;
  /** 结束侧占位符 */
  endPlaceholder?: string;
  /** 起止分隔符 */
  rangeSeparator?: string;
  /** 输入框宽度（默认240px） */
  width?: string;
  /** 输入框高度（默认32px） */
  height?: string;
  /** 自定义类名 */
  className?: string;
  /** 输入框内文字大小（默认12px） */
  fontSize?: string;
  /** 输入框内边距（如 ant-picker-range：4px 11px） */
  padding?: string;
  /** 输入框圆角（默认 4px） */
  borderRadius?: string;
  /** 外层 flex-shrink（默认不设置） */
  flexShrink?: number;
  /** 起止文案对齐（节假日弹窗为 left，与 ant-picker-range 一致） */
  contentAlign?: 'left' | 'center';
}

/**
 * 日期区间选择器组件
 * 
 * 系统标准的日期区间选择组件，支持双月日历视图、范围预览、清除功能等。
 * 
 * ## 样式规范
 * 
 * ### 输入框
 * - **尺寸**：默认 `240px × 32px`
 * - **边框**：`#D9D9D9`，悬停时 `#1890FF`
 * - **文字颜色**：未填写 `#BFBFBF`，已填写 `#333333`
 * - **字号**：`12px`
 * - **图标**：右侧日历图标，悬停时显示清除按钮
 * 
 * ### 日历弹窗
 * - **宽度**：`560px`（双月并排）
 * - **布局**：左右两个月份，中间分隔线
 * - **导航**：年份快速切换、月份切换
 * - **范围高亮**：蓝色背景 `bg-blue-50`
 * - **选中日期**：蓝色圆形背景 `bg-blue-500`
 * 
 * ## 功能特性
 * 
 * - **双月视图**：同时显示连续两个月份
 * - **范围预览**：选择第一个日期后，悬停显示预览范围
 * - **智能排序**：自动将较早的日期作为开始日期
 * - **日期清除**：悬停输入框时显示清除按钮
 * - **取消操作**：点击外部关闭时恢复原值
 * - **快速导航**：支持年份和月份快速切换
 * - **跨月显示**：日历显示相邻月份的日期（灰色不可选）
 * 
 * ## 使用示例
 * 
 * ### 基础用法
 * ```tsx
 * const [startDate, setStartDate] = useState("");
 * const [endDate, setEndDate] = useState("");
 * 
 * <DateRangePicker
 *   startDate={startDate}
 *   endDate={endDate}
 *   onStartDateChange={setStartDate}
 *   onEndDateChange={setEndDate}
 * />
 * ```
 */
export function DateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  placeholder = "选择日期范围",
  startPlaceholder = "开始日期",
  endPlaceholder = "结束日期",
  rangeSeparator = "~",
  width = "240px",
  height = "32px",
  className = "",
  fontSize = "12px",
  padding,
  borderRadius = "4px",
  flexShrink,
  contentAlign = 'center',
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const [selectingStart, setSelectingStart] = useState(true);
  const [tempStartDate, setTempStartDate] = useState<string>("");
  const [originalStartDate, setOriginalStartDate] = useState<string>("");
  const [originalEndDate, setOriginalEndDate] = useState<string>("");
  const [isCompletingSelection, setIsCompletingSelection] = useState(false); // 标记是否正在完成选择
  const [currentMonth, setCurrentMonth] = useState(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  // 解析日期字符串
  const parseDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    const parts = dateStr.split("-");
    if (parts.length !== 3) return null;
    return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  };

  // 排序日期，确保起始日期总是较早的日期
  const getSortedDates = () => {
    if (!startDate || !endDate) {
      return { sortedStart: startDate, sortedEnd: endDate };
    }
    const startTime = parseDate(startDate)?.getTime() || 0;
    const endTime = parseDate(endDate)?.getTime() || 0;
    
    if (startTime <= endTime) {
      return { sortedStart: startDate, sortedEnd: endDate };
    } else {
      return { sortedStart: endDate, sortedEnd: startDate };
    }
  };

  const { sortedStart, sortedEnd } = getSortedDates();

  // 取消/回滚操作
  const handleCancel = () => {
    // 如果正在完成选择，不执行回滚
    if (isCompletingSelection) {
      return;
    }
    
    // 恢复原始值
    onStartDateChange(originalStartDate);
    onEndDateChange(originalEndDate);
    // 重置内部状态
    setHoverDate(null);
    setSelectingStart(true);
    setTempStartDate("");
  };

  // 清除日期
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onStartDateChange("");
    onEndDateChange("");
    setTempStartDate("");
    setSelectingStart(true);
  };

  // 打开时的处理
  const handleOpenChange = (open: boolean) => {
    if (open) {
      setIsOpen(true);
      // 保存原始值
      setOriginalStartDate(startDate);
      setOriginalEndDate(endDate);
    } else {
      setIsOpen(false);
      // 关闭时重置选择状态
      setSelectingStart(true);
      setTempStartDate("");
      setHoverDate(null);
    }
  };

  // 获取月份的所有日期
  const getMonthDates = (month: Date) => {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    // 将周日(0)转换为7，使周一为1
    const adjustedStartDay = startingDayOfWeek === 0 ? 7 : startingDayOfWeek;

    const dates: (Date | null)[] = [];

    // 添加上个月的日期（从周一开始）
    for (let i = 1; i < adjustedStartDay; i++) {
      const prevDate = new Date(year, monthIndex, -(adjustedStartDay - i - 1));
      dates.push(prevDate);
    }

    // 添加当前月的日期
    for (let i = 1; i <= daysInMonth; i++) {
      dates.push(new Date(year, monthIndex, i));
    }

    // 添加下个月的日期以填满6行
    const remainingDays = 42 - dates.length;
    for (let i = 1; i <= remainingDays; i++) {
      dates.push(new Date(year, monthIndex + 1, i));
    }

    return dates;
  };

  // 格式化日期为 YYYY-MM-DD
  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // 检查日期是否在范围内
  const isDateInRange = (date: Date, start: string, end: string): boolean => {
    if (!start || !end) return false;
    const dateTime = date.getTime();
    const startTime = parseDate(start)?.getTime() || 0;
    const endTime = parseDate(end)?.getTime() || 0;
    return dateTime > startTime && dateTime < endTime;
  };

  // 检查是否是范围的起始或结束日期
  const isRangeEdge = (date: Date, start: string, end: string): "start" | "end" | null => {
    const dateStr = formatDate(date);
    if (dateStr === start) return "start";
    if (dateStr === end) return "end";
    return null;
  };

  // 处理日期选择
  const handleDateClick = (date: Date) => {
    const dateStr = formatDate(date);

    if (selectingStart) {
      // 选择开始日期
      setTempStartDate(dateStr);
      onStartDateChange(dateStr);
      onEndDateChange("");
      setSelectingStart(false);
      setHoverDate(null);
    } else {
      // 选择结束日期 - 标记为正在完成选择
      setIsCompletingSelection(true);
      
      if (tempStartDate) {
        const startTime = parseDate(tempStartDate)?.getTime() || 0;
        const endTime = date.getTime();

        if (endTime >= startTime) {
          onEndDateChange(dateStr);
        } else {
          // 如果选择的日期早于开始日期交换
          onStartDateChange(dateStr);
          onEndDateChange(tempStartDate);
        }
      }
      
      // 使用 setTimeout 确保状态更新后再关闭
      setTimeout(() => {
        setIsOpen(false);
        setSelectingStart(true);
        setTempStartDate("");
        setHoverDate(null);
        setIsCompletingSelection(false);
      }, 0);
    }
  };

  // 处理鼠标悬停
  const handleDateHover = (date: Date) => {
    if (!selectingStart && tempStartDate) {
      setHoverDate(formatDate(date));
    }
  };

  // 上一年
  const previousYear = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear() - 1, currentMonth.getMonth(), 1));
  };

  // 上一月
  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  // 下一月
  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  // 下一年
  const nextYear = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear() + 1, currentMonth.getMonth(), 1));
  };

  // 渲染单个月份
  const renderMonth = (month: Date) => {
    const dates = getMonthDates(month);
    const year = month.getFullYear();
    const monthIndex = month.getMonth();

    return (
      <div className="flex-1 px-3">
        {/* 月份标题 */}
        <div className="mb-3 h-0">
        </div>

        {/* 星期标题 */}
        <div className="grid grid-cols-7 mb-1">
          {["一", "二", "三", "四", "五", "六", "日"].map((day) => (
            <div
              key={day}
              className="text-center text-xs h-7 flex items-center justify-center"
              style={{ color: "#999999" }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* 日期网格 */}
        <div className="grid grid-cols-7">
          {dates.map((date, index) => {
            if (!date) return <div key={index} className="h-7" />;

            const dateStr = formatDate(date);
            const isCurrentMonth = date.getMonth() === monthIndex;
            
            // 计算预览范围
            let previewStart = tempStartDate;
            let previewEnd = hoverDate;
            if (previewStart && previewEnd) {
              const startTime = parseDate(previewStart)?.getTime() || 0;
              const endTime = parseDate(previewEnd)?.getTime() || 0;
              if (endTime < startTime) {
                [previewStart, previewEnd] = [previewEnd, previewStart];
              }
            }

            // 计算最终范围
            let finalStart = sortedStart;
            let finalEnd = sortedEnd;
            if (finalStart && finalEnd) {
              const startTime = parseDate(finalStart)?.getTime() || 0;
              const endTime = parseDate(finalEnd)?.getTime() || 0;
              if (endTime < startTime) {
                [finalStart, finalEnd] = [finalEnd, finalStart];
              }
            }

            const rangeEdge = isRangeEdge(date, finalStart, finalEnd);
            const previewEdge = !selectingStart && tempStartDate && hoverDate
              ? isRangeEdge(date, previewStart || "", previewEnd || "")
              : null;
            
            // 选择第一个日期后，在选择第二个日期前，也要显示第一个日期
            const isTempStart = !selectingStart && tempStartDate && dateStr === tempStartDate;
            
            const isInFinalRange = isDateInRange(date, finalStart, finalEnd);
            const isInPreviewRange = !selectingStart && tempStartDate && hoverDate
              ? isDateInRange(date, previewStart || "", previewEnd || "")
              : false;

            const isEdge = rangeEdge || previewEdge || isTempStart;
            const isInRange = isInFinalRange || isInPreviewRange;

            return (
              <div
                key={index}
                className="relative h-7 flex items-center justify-center"
              >
                {/* 范围背景 */}
                {isInRange && (
                  <div 
                    className="absolute inset-y-0 bg-blue-50"
                    style={{
                      left: 0,
                      right: 0,
                    }}
                  />
                )}
                
                {/* 日期按钮 */}
                <button
                  onClick={() => handleDateClick(date)}
                  onMouseEnter={() => handleDateHover(date)}
                  disabled={!isCurrentMonth}
                  className={`
                    relative z-10 w-6 h-6 flex items-center justify-center text-xs rounded transition-all
                    ${!isCurrentMonth ? "text-gray-300 cursor-not-allowed" : ""}
                    ${isCurrentMonth && !isEdge ? "text-gray-700 hover:bg-gray-100" : ""}
                    ${isEdge ? "bg-blue-500 text-white" : ""}
                  `}
                >
                  {date.getDate()}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const nextMonthDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
  const placeholderColor = padding ? 'rgba(0, 0, 0, 0.25)' : '#BFBFBF';
  const separatorColor = padding ? 'rgba(0, 0, 0, 0.25)' : '#9ca3af';

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <div 
          className={`relative inline-block ${className}`}
          style={{
            width,
            height,
            padding: 0,
            flexShrink,
            boxSizing: 'border-box',
          }}
        >
          {/* 输入框 */}
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`flex items-center justify-between border text-sm cursor-pointer transition-colors bg-white ${
              padding ? '' : 'pl-3 pr-2'
            }`}
            style={{
              borderColor: '#D9D9D9',
              width,
              height,
              padding: padding ?? undefined,
              borderRadius,
              boxSizing: 'border-box',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = "#1890FF";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = "#D9D9D9";
            }}
          >
            <div
              className={`flex-1 flex items-center min-w-0 mr-1 overflow-hidden ${
                contentAlign === 'left' ? 'gap-2' : 'justify-center gap-1.5'
              }`}
            >
              <span
                style={{ color: sortedStart ? '#333333' : placeholderColor, fontSize }}
                className={
                  contentAlign === 'left'
                    ? 'flex-1 min-w-0 truncate text-left'
                    : 'whitespace-nowrap'
                }
              >
                {sortedStart || startPlaceholder}
              </span>
              <span
                style={{ color: separatorColor, fontSize }}
                className={contentAlign === 'left' ? 'flex-shrink-0' : undefined}
              >
                {rangeSeparator}
              </span>
              <span
                style={{ color: sortedEnd ? '#333333' : placeholderColor, fontSize }}
                className={
                  contentAlign === 'left'
                    ? 'flex-1 min-w-0 truncate text-left'
                    : 'whitespace-nowrap'
                }
              >
                {sortedEnd || endPlaceholder}
              </span>
            </div>
            {isHovered && (startDate || endDate) ? (
              <div
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear(e);
                }}
                className="focus:outline-none"
              >
                <DateRangeClearIcon />
              </div>
            ) : (
              <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
            )}
          </div>
        </div>
      </PopoverTrigger>
      
      <PopoverContent 
        className="w-auto p-0 border-none bg-transparent shadow-none !z-[10002]" 
        align="start" 
        sideOffset={4}
        onPointerDownOutside={handleCancel}
        onEscapeKeyDown={handleCancel}
      >
        <div
          className="bg-white border border-gray-200 rounded shadow-xl overflow-hidden"
          style={{ width: "560px" }}
        >
          {/* 顶部日期显示和导航 */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            {/* 左侧箭头 */}
            <div className="flex items-center gap-1">
              <button
                onClick={previousYear}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                title="上一年"
              >
                <ChevronsLeft className="w-4 h-4 text-gray-600" />
              </button>
              <button
                onClick={previousMonth}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                title="上一月"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {/* 中间份显示 */}
            <div className="flex items-center gap-16 text-sm" style={{ color: "#333333" }}>
              <span>
                {currentMonth.getFullYear()}年 {currentMonth.getMonth() + 1}月
              </span>
              <span>
                {nextMonthDate.getFullYear()}年 {nextMonthDate.getMonth() + 1}月
              </span>
            </div>

            {/* 右侧箭头 */}
            <div className="flex items-center gap-1">
              <button
                onClick={nextMonth}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                title="下一月"
              >
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
              <button
                onClick={nextYear}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                title="下一年"
              >
                <ChevronsRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>

          {/* 双月日历 */}
          <div className="flex py-3">
            {renderMonth(currentMonth)}
            <div className="w-px bg-gray-200" />
            {renderMonth(nextMonthDate)}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}