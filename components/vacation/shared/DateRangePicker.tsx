import { Calendar, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useState, useRef, useEffect } from "react";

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
  /** 输入框宽度（默认240px） */
  width?: string;
  /** 输入框高度（默认32px） */
  height?: string;
  /** 自定义类名 */
  className?: string;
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
 * 
 * ### 带初始值
 * ```tsx
 * const [startDate, setStartDate] = useState("2024-01-01");
 * const [endDate, setEndDate] = useState("2024-01-31");
 * 
 * <DateRangePicker
 *   startDate={startDate}
 *   endDate={endDate}
 *   onStartDateChange={setStartDate}
 *   onEndDateChange={setEndDate}
 * />
 * ```
 * 
 * ### 自定义尺寸
 * ```tsx
 * <DateRangePicker
 *   startDate={startDate}
 *   endDate={endDate}
 *   onStartDateChange={setStartDate}
 *   onEndDateChange={setEndDate}
 *   width="280px"
 *   height="36px"
 * />
 * ```
 * 
 * ## 交互流程
 * 
 * 1. **点击输入框**：打开日历弹窗
 * 2. **选择第一个日期**：设置为开始日期，等待选择结束日期
 * 3. **悬停第二个日期**：显示预览范围（蓝色背景）
 * 4. **点击第二个日期**：完成选择，自动关闭
 * 5. **点击外部**：取消修改，恢复原值
 * 6. **悬停清除按钮**：点击清空日期
 */
export function DateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  placeholder = "选择日期范围",
  width = "240px",
  height = "32px",
  className = "",
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const [selectingStart, setSelectingStart] = useState(true);
  const [tempStartDate, setTempStartDate] = useState<string>("");
  const [originalStartDate, setOriginalStartDate] = useState<string>("");
  const [originalEndDate, setOriginalEndDate] = useState<string>("");
  const [currentMonth, setCurrentMonth] = useState(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const containerRef = useRef<HTMLDivElement>(null);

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

  // 点击外部关闭并取消修改
  const handleClickOutside = () => {
    // 恢复原始值
    onStartDateChange(originalStartDate);
    onEndDateChange(originalEndDate);
    setIsOpen(false);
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

  // 打开/关闭选择器
  const togglePicker = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setSelectingStart(true);
      setTempStartDate("");
      setHoverDate(null);
      // 保存原始值
      setOriginalStartDate(startDate);
      setOriginalEndDate(endDate);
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
      // 选择结束日期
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
      setIsOpen(false);
      setSelectingStart(true);
      setTempStartDate("");
      setHoverDate(null);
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

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* 输入框 */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={togglePicker}
        className="flex items-center justify-between px-3 border rounded text-sm cursor-pointer transition-colors bg-white"
        style={{ 
          width,
          height,
          borderColor: "#D9D9D9"
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.borderColor = "#1890FF";
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.borderColor = "#D9D9D9";
        }}
      >
        <div className="flex-1 flex items-center justify-center gap-3 text-[14px]">
          <span style={{ color: sortedStart ? "#333333" : "#BFBFBF", fontSize: "12px" }}>
            {sortedStart || "开始日期"}
          </span>
          <span className="text-gray-400">~</span>
          <span style={{ color: sortedEnd ? "#333333" : "#BFBFBF", fontSize: "12px" }}>
            {sortedEnd || "结束日期"}
          </span>
        </div>
        {isHovered && (startDate || endDate) ? (
          <X 
            className="w-4 h-4 text-gray-400 hover:text-gray-600 flex-shrink-0 cursor-pointer transition-colors" 
            onClick={handleClear}
          />
        ) : (
          <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
        )}
      </div>

      {/* 日期选择器弹窗 */}
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-30" 
            onClick={handleClickOutside}
          />
          <div
            className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded shadow-xl z-40"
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

              {/* 中间月份显示 */}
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
        </>
      )}
    </div>
  );
}
