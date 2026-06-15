import { useState, useEffect } from 'react';
import { Calendar, ChevronDown, Info, HelpCircle, X, Check, PlayCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { DatePickerCalendar } from './DatePickerCalendar';
import { WeekPickerCalendar } from './WeekPickerCalendar';
import reportIcon from '/assets/more-reports-icon.png';
import selectedCheckIcon from '/assets/selected-check.png';

// Organization structure data type
interface OrgNode {
  id: string;
  name: string;
  type: 'org' | 'dept';
  icon?: string;
  children?: OrgNode[];
  count?: number;
}

// Mock organization data with 4-level hierarchy
const orgData: OrgNode = {
  id: 'root',
  name: '得尔夫集团',
  type: 'org',
  icon: 'https://static.dingtalk.com/media/lQDPM486AoABPPnNAn7NAoCwZmnqWMkufyQHl4fBY9MQAA_640_638.jpg_620x10000q90.jpg',
  children: [
    {
      id: 'org-structure',
      name: '组织架构',
      type: 'dept',
      children: [
        { 
          id: 'dept-1', 
          name: '交付事业部', 
          type: 'dept', 
          count: 15,
          children: [
            { 
              id: 'dept-1-1', 
              name: '交付一部', 
              type: 'dept', 
              count: 8,
              children: [
                { id: 'dept-1-1-1', name: '交付一组', type: 'dept', count: 3 },
                { id: 'dept-1-1-2', name: '交付二组', type: 'dept', count: 5 },
              ]
            },
            { 
              id: 'dept-1-2', 
              name: '交付二部', 
              type: 'dept', 
              count: 7,
              children: [
                { id: 'dept-1-2-1', name: '交付三组', type: 'dept', count: 4 },
                { id: 'dept-1-2-2', name: '交付四组', type: 'dept', count: 3 },
              ]
            },
          ]
        },
        { 
          id: 'dept-2', 
          name: '行政管理中心', 
          type: 'dept', 
          count: 8,
          children: [
            { id: 'dept-2-1', name: '行政部', type: 'dept', count: 5 },
            { 
              id: 'dept-2-2', 
              name: '人力资源部', 
              type: 'dept', 
              count: 3,
              children: [
                { id: 'dept-2-2-1', name: '招聘组', type: 'dept', count: 2 },
                { id: 'dept-2-2-2', name: '培训组', type: 'dept', count: 1 },
              ]
            },
          ]
        },
        { 
          id: 'dept-3', 
          name: '财务管理中心', 
          type: 'dept', 
          count: 5,
          children: [
            { id: 'dept-3-1', name: '财务部', type: 'dept', count: 3 },
            { id: 'dept-3-2', name: '审计部', type: 'dept', count: 2 },
          ]
        },
        { 
          id: 'dept-4', 
          name: '研发一部', 
          type: 'dept', 
          count: 23,
          children: [
            { 
              id: 'dept-4-1', 
              name: '前端组', 
              type: 'dept', 
              count: 8,
              children: [
                { id: 'dept-4-1-1', name: 'React小组', type: 'dept', count: 4 },
                { id: 'dept-4-1-2', name: 'Vue小组', type: 'dept', count: 4 },
              ]
            },
            { 
              id: 'dept-4-2', 
              name: '后端组', 
              type: 'dept', 
              count: 10,
              children: [
                { id: 'dept-4-2-1', name: 'Java小组', type: 'dept', count: 6 },
                { id: 'dept-4-2-2', name: 'Python小组', type: 'dept', count: 4 },
              ]
            },
            { 
              id: 'dept-4-3', 
              name: '测试组', 
              type: 'dept', 
              count: 5,
              children: [
                { id: 'dept-4-3-1', name: '自动化测试', type: 'dept', count: 3 },
                { id: 'dept-4-3-2', name: '功能测试', type: 'dept', count: 2 },
              ]
            },
          ]
        },
        { 
          id: 'dept-5', 
          name: '事业发展部', 
          type: 'dept', 
          count: 12,
          children: [
            { 
              id: 'dept-5-1', 
              name: '市场部', 
              type: 'dept', 
              count: 6,
              children: [
                { id: 'dept-5-1-1', name: '品牌组', type: 'dept', count: 3 },
                { id: 'dept-5-1-2', name: '推广组', type: 'dept', count: 3 },
              ]
            },
            { id: 'dept-5-2', name: '销售部', type: 'dept', count: 6 },
          ]
        },
        { 
          id: 'dept-6', 
          name: '总裁办', 
          type: 'dept', 
          count: 6,
          children: [
            { id: 'dept-6-1', name: '战略规划组', type: 'dept', count: 3 },
            { id: 'dept-6-2', name: '秘书处', type: 'dept', count: 0 },
          ]
        },
        { 
          id: 'dept-7', 
          name: '质保三部', 
          type: 'dept', 
          count: 9,
          children: [
            { id: 'dept-7-1', name: '质检组', type: 'dept', count: 5 },
            { id: 'dept-7-2', name: '质量管理组', type: 'dept', count: 0 },
            { 
              id: 'dept-7-3', 
              name: '体系组', 
              type: 'dept', 
              count: 4,
              children: [
                { id: 'dept-7-3-1', name: '体系维护', type: 'dept', count: 2 },
                { id: 'dept-7-3-2', name: '体系审核', type: 'dept', count: 2 },
              ]
            },
          ]
        },
      ]
    }
  ]
};

// Get today's date string
const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Get current week range (Monday as first day)
const getCurrentWeekRange = () => {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 (Sunday) to 6 (Saturday)
  
  // Adjust so Monday = 0, Sunday = 6
  const adjustedDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  
  // Calculate Monday of this week
  const monday = new Date(today);
  monday.setDate(today.getDate() - adjustedDay);
  
  // Calculate Sunday of this week  
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  return {
    start: formatDate(monday),
    end: formatDate(sunday)
  };
};

// Get ISO week number
const getISOWeek = (dateStr: string): { year: number; week: number } => {
  const date = new Date(dateStr);
  
  // Set to nearest Thursday: current date + 4 - current day number
  // Make Sunday's day number 7
  const dayNum = date.getDay() || 7;
  date.setDate(date.getDate() + 4 - dayNum);
  
  // Get first day of year
  const yearStart = new Date(date.getFullYear(), 0, 1);
  
  // Calculate full weeks to nearest Thursday
  const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  
  return {
    year: date.getFullYear(),
    week: weekNo
  };
};

// Get current month string
const getCurrentMonthString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

// Month Picker Component (月分析)
function MonthPickerCalendar({ 
  selectedMonth, 
  onSelectMonth, 
  onClose 
}: { 
  selectedMonth: string; 
  onSelectMonth: (month: string) => void; 
  onClose: () => void;
}) {
  const [currentYear, setCurrentYear] = useState(() => {
    const date = new Date(selectedMonth);
    return date.getFullYear();
  });
  const [tempSelectedMonth, setTempSelectedMonth] = useState(selectedMonth);

  const formatMonth = (year: number, month: number) => {
    const m = String(month + 1).padStart(2, '0');
    return `${year}-${m}`;
  };

  const handlePrevYear = () => {
    setCurrentYear(currentYear - 1);
  };

  const handleNextYear = () => {
    setCurrentYear(currentYear + 1);
  };

  const handleMonthClick = (monthIndex: number) => {
    const monthStr = formatMonth(currentYear, monthIndex);
    const clickedDate = new Date(currentYear, monthIndex, 1);
    const today = new Date();
    const currentMonthDate = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // 计算6个月前的月份
    const sixMonthsAgo = new Date(today);
    sixMonthsAgo.setMonth(today.getMonth() - 6);
    const sixMonthsAgoDate = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth(), 1);
    
    // 不允许选择当月之后的月份，也不允许选择6个月之前的月份
    if (clickedDate > currentMonthDate || clickedDate < sixMonthsAgoDate) {
      return;
    }
    
    setTempSelectedMonth(monthStr);
  };

  const handleThisMonth = () => {
    const today = new Date();
    const monthStr = formatMonth(today.getFullYear(), today.getMonth());
    setTempSelectedMonth(monthStr);
    setCurrentYear(today.getFullYear());
  };

  const handleConfirm = () => {
    onSelectMonth(tempSelectedMonth);
  };

  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

  // Get current month for comparison
  const today = new Date();
  const currentMonthDate = new Date(today.getFullYear(), today.getMonth(), 1);
  
  // Calculate 6 months ago
  const sixMonthsAgo = new Date(today);
  sixMonthsAgo.setMonth(today.getMonth() - 6);
  const sixMonthsAgoDate = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth(), 1);

  // Generate month data with disabled status
  const monthsData = monthNames.map((monthName, index) => {
    const monthStr = formatMonth(currentYear, index);
    const monthDate = new Date(currentYear, index, 1);
    const isFuture = monthDate > currentMonthDate;
    const isTooOld = monthDate < sixMonthsAgoDate;
    const isDisabled = isFuture || isTooOld;
    const isSelected = monthStr === tempSelectedMonth;
    
    return { monthName, index, monthStr, isDisabled, isSelected };
  });

  // Group months by rows (3 per row)
  const monthRows: typeof monthsData[][] = [];
  for (let i = 0; i < monthsData.length; i += 3) {
    monthRows.push(monthsData.slice(i, i + 3));
  }

  return (
    <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 z-50" style={{ width: '280px', height: '392px' }}>
      {/* Header - 无底部边框 */}
      <div className="flex items-center justify-between" style={{ height: '61px', paddingTop: '16px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '9px' }}>
        <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#000' }}>
          {currentYear}年
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handlePrevYear}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <button 
            onClick={handleNextYear}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Months Grid - 内容区高度280px */}
      <div style={{ paddingLeft: '20px', paddingRight: '20px', paddingTop: '26px', paddingBottom: '26px', height: '280px' }}>
        <div className="flex flex-col" style={{ gap: '44px' }}>
          {monthRows.map((row, rowIndex) => {
            // Check if all months in this row are disabled
            const allDisabled = row.every(m => m.isDisabled);
            
            // Render as single gray bar if all disabled
            if (allDisabled) {
              return (
                <div
                  key={rowIndex}
                  style={{
                    height: '24px',
                    backgroundColor: '#F5F5F5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-around',
                  }}
                >
                  {row.map((month) => (
                    <div
                      key={month.index}
                      style={{
                        fontSize: '14px',
                        color: 'rgba(23, 26, 29, 0.4)',
                      }}
                    >
                      {month.monthName}
                    </div>
                  ))}
                </div>
              );
            }
            
            // If there are available months, render each month individually
            return (
              <div
                key={rowIndex}
                style={{
                  height: '24px',
                  display: 'flex',
                  gap: '8px',
                }}
              >
                {row.map((month) => {
                  // Disabled month - individual gray box
                  if (month.isDisabled) {
                    return (
                      <div
                        key={month.index}
                        style={{
                          flex: 1,
                          height: '24px',
                          backgroundColor: '#F5F5F5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14px',
                          color: 'rgba(23, 26, 29, 0.4)',
                        }}
                      >
                        {month.monthName}
                      </div>
                    );
                  }
                  
                  // Available month - clickable button
                  return (
                    <button
                      key={month.index}
                      onClick={() => handleMonthClick(month.index)}
                      style={{
                        flex: 1,
                        height: '24px',
                        fontSize: '14px',
                        borderRadius: '12px',
                        backgroundColor: month.isSelected ? '#1890FF' : 'transparent',
                        color: month.isSelected ? '#fff' : '#171A1D',
                        cursor: 'pointer',
                        border: 'none',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        if (!month.isSelected) {
                          e.currentTarget.style.backgroundColor = '#F5F5F5';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!month.isSelected) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }
                      }}
                    >
                      {month.monthName}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-gray-200" style={{ height: '51px', paddingLeft: '20px', paddingRight: '20px' }}>
        <button
          onClick={handleThisMonth}
          className="text-sm text-[#1890FF] hover:text-[#0070E0] transition-colors"
        >
          本月
        </button>
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors border border-gray-300"
            style={{ width: '60px', height: '32px' }}
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            className="text-sm bg-[#1890FF] text-white rounded hover:bg-[#0070E0] transition-colors"
            style={{ width: '60px', height: '32px' }}
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}

interface AttendanceAnalysisProps {
  preSelectedStats?: string[];
}

export function AttendanceAnalysis({ preSelectedStats }: AttendanceAnalysisProps = {}) {
  const [viewMode, setViewMode] = useState('日分析');
  const [showTooltip, setShowTooltip] = useState(false);
  const [showDataModal, setShowDataModal] = useState(false);
  const [selectedStats, setSelectedStats] = useState<string[]>(['应到人数', '打卡人数']); // 默认选中前两个
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  
  // 日期相关状态
  const [selectedDate, setSelectedDate] = useState(getTodayString()); // 默认为今天
  const [selectedWeek, setSelectedWeek] = useState(getCurrentWeekRange()); // 默认为本周
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString()); // 默认为本月
  
  const [selectedDepartment, setSelectedDepartment] = useState('全部');
  const [selectedDeptForPicker, setSelectedDeptForPicker] = useState<string | null>(null);
  const [currentNode, setCurrentNode] = useState<OrgNode>(orgData);
  const [navigationStack, setNavigationStack] = useState<OrgNode[]>([orgData]);

  // 悬浮窗状态
  const [hoveredDataIndex, setHoveredDataIndex] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);

  // 组件加载时设置预选指标
  useEffect(() => {
    if (preSelectedStats && preSelectedStats.length > 0) {
      setSelectedStats(preSelectedStats);
    }
  }, [preSelectedStats]);

  // 当切换视图模式时，自动选中当前模式的前两个卡片
  useEffect(() => {
    const currentCards = viewMode === '周分析' ? weekStatsCards : (viewMode === '月分析' ? monthStatsCards : statsCards);
    if (currentCards.length >= 2) {
      setSelectedStats([currentCards[0].label, currentCards[1].label]);
    } else if (currentCards.length === 1) {
      setSelectedStats([currentCards[0].label]);
    }
  }, [viewMode]);

  const handleStatClick = (label: string) => {
    if (selectedStats.includes(label)) {
      // 如果已选中，尝试取消选中
      // 只有在有多于1个选中时才能取消
      if (selectedStats.length > 1) {
        setSelectedStats(selectedStats.filter(stat => stat !== label));
      }
      // 否则不做任何操作（保持至少1个选中）
    } else {
      // 如果未选中
      if (selectedStats.length < 2) {
        // 如果少于2个，添加
        setSelectedStats([...selectedStats, label]);
      } else {
        // 如果已经有2个，替换第一个
        setSelectedStats([selectedStats[1], label]);
      }
    }
  };

  const statsCards = [
    { label: '应到人数', value: '3', unit: '人', change: '较昨日 持平', trend: 'neutral' as const, changeValue: null },
    { label: '打卡人数', value: '1', unit: '人', change: '较昨日 2', trend: 'up' as const, changeValue: 2 },
    { label: '出勤率', value: '33.33', unit: '%', change: '较昨日 10.5%', trend: 'up' as const, changeValue: 10.5 },
    { label: '平均工时', value: '5', unit: '小时', change: '较昨日 1.2', trend: 'up' as const, changeValue: 1.2 },
    { label: '请假人数', value: '0', unit: '人', change: '较昨日 持平', trend: 'neutral' as const, changeValue: null },
    { label: '加班人数', value: '0', unit: '人', change: '较昨日 持平', trend: 'neutral' as const, changeValue: null },
    { label: '迟到人数', value: '0', unit: '人', change: '较昨日 持平', trend: 'neutral' as const, changeValue: null },
  ];

  const weekStatsCards = [
    { label: '出勤率', value: '0.0', unit: '', change: '较上周 50.0%', trend: 'down' as const, changeValue: -50.0 },
    { label: '平均工时', value: '-', unit: '小时', change: '较上周 -', trend: 'neutral' as const, changeValue: null },
    { label: '请假人数', value: '0', unit: '', change: '较上周 1', trend: 'down' as const, changeValue: -1 },
    { label: '加班人数', value: '0', unit: '', change: '较上周 持平', trend: 'neutral' as const, changeValue: null },
    { label: '迟到人数', value: '0', unit: '人', change: '较上周 持平', trend: 'neutral' as const, changeValue: null },
  ];

  const monthStatsCards = [
    { label: '出勤率', value: '0.0', unit: '', change: '较上月 0%', trend: 'neutral' as const, changeValue: 0 },
    { label: '平均工时', value: '-', unit: '小时', change: '较上月 -', trend: 'neutral' as const, changeValue: null },
    { label: '请假数', value: '0', unit: '', change: '较上月 平', trend: 'neutral' as const, changeValue: null },
    { label: '加班数', value: '0', unit: '', change: '较上月 持平', trend: 'neutral' as const, changeValue: null },
    { label: '迟到人', value: '0', unit: '', change: '较上月 持平', trend: 'neutral' as const, changeValue: null },
  ];

  const currentStatsCards = viewMode === '周分析' ? weekStatsCards : (viewMode === '月分析' ? monthStatsCards : statsCards);

  // Format change value based on field type
  const formatChangeValue = (label: string, changeValue: number | null): string => {
    if (changeValue === null) return '';
    
    // 出勤率：百分数，1位小数，带%
    if (label === '出勤率') {
      return `${Math.abs(changeValue).toFixed(1)}%`;
    }
    
    // 应到人数、打卡人数、请假人数、加班人数、迟到人数、请假数、加班数、迟到人：整数
    if (label.includes('人数') || label === '请假数' || label === '加班数' || label === '迟到人') {
      return Math.abs(changeValue).toString();
    }
    
    // 平均工时：1位��数
    if (label === '平均工时') {
      return Math.abs(changeValue).toFixed(1);
    }
    
    return Math.abs(changeValue).toString();
  };

  // Generate date labels based on view mode
  const getDateLabels = () => {
    if (viewMode === '日分析') {
      // 从今日到前6日，共7日
      const labels: string[] = [];
      const today = new Date(selectedDate);
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        labels.push(`${month}-${day}`);
      }
      return labels;
    } else if (viewMode === '周分析') {
      // 从本周到前5周，共6周，只显示第1、3、5周
      const labels: string[] = [];
      const currentWeekStart = new Date(selectedWeek.start);
      
      for (let i = 0; i < 6; i++) {
        if (i === 0 || i === 2 || i === 4) {
          // 计算这一周的开始和结束日期
          const weekStart = new Date(currentWeekStart);
          weekStart.setDate(currentWeekStart.getDate() - i * 7);
          
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);
          
          // 格式化日期
          const startYear = weekStart.getFullYear();
          const endYear = weekEnd.getFullYear();
          const currentYear = new Date().getFullYear();
          
          const startMonth = String(weekStart.getMonth() + 1).padStart(2, '0');
          const startDay = String(weekStart.getDate()).padStart(2, '0');
          const endMonth = String(weekEnd.getMonth() + 1).padStart(2, '0');
          const endDay = String(weekEnd.getDate()).padStart(2, '0');
          
          // 如果跨年
          if (startYear !== currentYear || endYear !== currentYear) {
            labels.push(`${startYear} ${startMonth}.${startDay}-${endMonth}.${endDay}`);
          } else {
            labels.push(`${startMonth}.${startDay}-${endMonth}.${endDay}`);
          }
        } else {
          labels.push(''); // 不显示第2、4、6周
        }
      }
      return labels.reverse();
    } else {
      // 月分析：从本月到前5月，共6月，只显示第1、3、5月
      const labels: string[] = [];
      const [year, month] = selectedMonth.split('-').map(Number);
      const currentYear = new Date().getFullYear();
      
      for (let i = 0; i < 6; i++) {
        if (i === 0 || i === 2 || i === 4) {
          // 计算这个月的年份和月份
          let targetYear = year;
          let targetMonth = month - i;
          
          while (targetMonth <= 0) {
            targetMonth += 12;
            targetYear -= 1;
          }
          
          // 计算该月的第一天和最后一天
          const monthStart = new Date(targetYear, targetMonth - 1, 1);
          const monthEnd = new Date(targetYear, targetMonth, 0);
          
          const startMonth = String(monthStart.getMonth() + 1).padStart(2, '0');
          const startDay = String(monthStart.getDate()).padStart(2, '0');
          const endMonth = String(monthEnd.getMonth() + 1).padStart(2, '0');
          const endDay = String(monthEnd.getDate()).padStart(2, '0');
          
          // 如果不是当前年
          if (targetYear !== currentYear) {
            labels.push(`${targetYear}.${startMonth}.${startDay}-${targetYear}.${endMonth}.${endDay}`);
          } else {
            labels.push(`${startMonth}.${startDay}-${endMonth}.${endDay}`);
          }
        } else {
          labels.push(''); // 不显示第2、4、6月
        }
      }
      return labels.reverse();
    }
  };

  const dateLabels = getDateLabels();

  // 根据选中的部门获取子部门数据
  const getSubDepartments = () => {
    if (selectedDepartment === '全部') {
      // 显示组织架构下的第一级部门
      const orgStructure = orgData.children?.find(node => node.name === '组织架构');
      return orgStructure?.children || [];
    } else {
      // 查找选中的部门
      const findDept = (nodes: OrgNode[]): OrgNode | null => {
        for (const node of nodes) {
          if (node.name === selectedDepartment) {
            return node;
          }
          if (node.children) {
            const found = findDept(node.children);
            if (found) return found;
          }
        }
        return null;
      };
      const dept = findDept(orgData.children || []);
      return dept?.children || [];
    }
  };

  // 生成部门明细数据（包含动态字段）
  const getDepartmentDetails = () => {
    const subDepts = getSubDepartments();
    return subDepts.map(dept => {
      // 模拟数据
      const mockData: { [key: string]: any } = {
        name: dept.name,
        '应到人数': dept.count || 0,
        '打卡人数': Math.floor((dept.count || 0) * 0.8),
        '出勤率': dept.count ? `${((Math.floor((dept.count || 0) * 0.8) / dept.count) * 100).toFixed(1)}%` : '0%',
        '平均工时': dept.count && dept.count > 0 ? '7.5' : '-',
        '请假人数': Math.floor(Math.random() * 3),
        '加班人数': Math.floor(Math.random() * 5),
        '迟到人数': Math.floor(Math.random() * 2),
        '请假数': Math.floor(Math.random() * 3),
        '加班数': Math.floor(Math.random() * 5),
        '迟到人': Math.floor(Math.random() * 2),
      };
      return mockData;
    });
  };

  const departmentDetails = getDepartmentDetails();

  // Mock data for different stats
  const trendData = {
    '应到人数': [3, 3, 3, 3, 3, 3, 3],
    '打卡人数': [0, 1, 0, 1, 1, 1, 0],
    '出勤率': [0, 33.33, 0, 33.33, 33.33, 33.33, 0],
    '平均工时': [0, 5, 0, 5, 5, 5, 0],
    '请假人数': [0, 0, 0, 0, 0, 0, 0],
    '加班人数': [0, 0, 0, 0, 0, 0, 0],
    '迟到人数': [0, 0, 0, 0, 0, 0, 0],
    '请假数': [0, 0, 0, 0, 0, 0, 0],
    '加班数': [0, 0, 0, 0, 0, 0, 0],
    '迟到人': [0, 0, 0, 0, 0, 0, 0],
  };

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const getChartData = () => {
    if (selectedStats.length === 0) {
      return [];
    }
    return selectedStats
      .map((stat, idx) => {
        const values = trendData[stat as keyof typeof trendData];
        // Only return data if values exist
        if (!values) return null;
        return {
          values,
          color: colors[idx],
          label: stat,
        };
      })
      .filter((item): item is { values: number[]; color: string; label: string } => item !== null);
  };

  const chartData = getChartData();
  const maxValue = Math.max(...chartData.flatMap(d => d.values), 1) || 100;

  // Format display text based on view mode
  const getDateDisplayText = () => {
    if (viewMode === '日分析') {
      const date = new Date(selectedDate);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}.${month}.${day}`;
    } else if (viewMode === '周分析') {
      const startDate = new Date(selectedWeek.start);
      const endDate = new Date(selectedWeek.end);
      return `${startDate.getFullYear()}.${String(startDate.getMonth() + 1).padStart(2, '0')}.${String(startDate.getDate()).padStart(2, '0')} - ${endDate.getFullYear()}.${String(endDate.getMonth() + 1).padStart(2, '0')}.${String(endDate.getDate()).padStart(2, '0')}`;
    } else {
      // 月分析
      const [year, month] = selectedMonth.split('-');
      return `${year}.${month}.01`;
    }
  };

  return (
    <>
      {/* 滚动条样式 */}
      <style>{`
        .department-details-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .department-details-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .department-details-scroll::-webkit-scrollbar-thumb {
          background: #E5E6E8;
          border-radius: 3px;
        }
        .department-details-scroll::-webkit-scrollbar-thumb:hover {
          background: #E5E6E8;
        }
      `}</style>
      
      <div className="bg-[rgb(255,255,255)] h-full flex flex-col">
      {/* 固定标题栏 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center justify-between flex-shrink-0 h-[48px]">
        <div className="flex items-center gap-4">
          <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>假勤分析</h1>
          <div className="relative">
            <HelpCircle 
              className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              onClick={() => setShowDataModal(true)}
            />
            {showTooltip && (
              <div className="absolute left-0 top-6 bg-gray-900 text-white text-xs px-3 py-1.5 rounded shadow-lg whitespace-nowrap z-10">
                点击查数据说明
                <div className="absolute left-2 -top-1 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-b-4 border-b-gray-900"></div>
              </div>
            )}
          </div>
          <button
            className="text-blue-600 text-sm hover:text-blue-700 flex items-center gap-1"
            onClick={() => window.open('https://open-dev.dingtalk.com/fe/daas?hash=%23%2Funauth#/unauth', '_blank')}
          >
            <ImageWithFallback
              src={reportIcon}
              alt="更多数据报表"
              className="w-4 h-4"
            />
            更多数据报表
          </button>
        </div>
        <div className="flex items-center">
          <div 
            style={{ 
              color: 'rgba(23, 26, 29, 0.24)',
              fontSize: '12px',
              marginRight: '20px'
            }}
          >
            {getDateDisplayText()}
          </div>
          
          {/* 钉钉风格分段控制器 */}
          <div className="dtd-seg-wrapper">
            <div className="dtd-seg">
              {/* 选中项的背景滑块 */}
              <span 
                className="dtd-seg-cell" 
                style={{ 
                  left: viewMode === '日分析' ? '2px' : viewMode === '周分析' ? '91.33px' : '180.67px'
                }}
              ></span>
              
              {/* 日分析选项 */}
              <span className={`dtd-seg-item-wrapper ${viewMode === '日分析' ? 'dtd-seg-item-wrapper-selected' : ''}`}>
                <span 
                  className="dtd-seg-item"
                  onClick={() => setViewMode('日分析')}
                >
                  日分析
                </span>
              </span>
              
              {/* 周分析选项 */}
              <span className={`dtd-seg-item-wrapper ${viewMode === '周分析' ? 'dtd-seg-item-wrapper-selected' : ''}`}>
                {/* 分隔线 - 当日分析或周分析被选中时隐藏 */}
                <span 
                  className="dtd-seg-divider"
                  style={{ opacity: viewMode === '日分析' || viewMode === '周分析' ? 0 : 1 }}
                ></span>
                <span 
                  className="dtd-seg-item"
                  onClick={() => setViewMode('周分析')}
                >
                  周分析
                </span>
              </span>
              
              {/* 月分析选项 */}
              <span className={`dtd-seg-item-wrapper ${viewMode === '月分析' ? 'dtd-seg-item-wrapper-selected' : ''}`}>
                {/* 分隔线 - 当周分析或月分析被选中时隐藏 */}
                <span 
                  className="dtd-seg-divider"
                  style={{ opacity: viewMode === '周分析' || viewMode === '月分析' ? 0 : 1 }}
                ></span>
                <span 
                  className="dtd-seg-item"
                  onClick={() => setViewMode('月分析')}
                >
                  月分析
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto" style={{ paddingLeft: '20px', paddingRight: '20px', paddingTop: '16px', paddingBottom: '20px' }}>
      {/* Filters */}
      <div className="mb-6 flex items-start" style={{ gap: '44px' }}>
        <div className="flex flex-col gap-2 relative">
          <span className="text-sm text-gray-600">日期</span>
          <button 
            onClick={() => setShowDatePicker(!showDatePicker)}
            className="flex items-center gap-2 px-3 border border-gray-300 rounded text-sm hover:border-gray-400 bg-white justify-between"
            style={{ width: '280px', height: '32px' }}
          >
            <span>
              {viewMode === '日分析' 
                ? selectedDate 
                : viewMode === '周分析' 
                ? (() => {
                    const weekInfo = getISOWeek(selectedWeek.start);
                    return `${weekInfo.year}-${weekInfo.week}周`;
                  })()
                : selectedMonth}
            </span>
            <Calendar className="w-4 h-4 text-gray-400" />
          </button>
          
          {/* Date Picker Dropdown */}
          {showDatePicker && (
            <>
              <div 
                className="fixed inset-0 z-40"
                onClick={() => setShowDatePicker(false)}
              />
              {viewMode === '日分析' && (
                <DatePickerCalendar 
                  selectedDate={selectedDate}
                  onSelectDate={(date) => {
                    setSelectedDate(date);
                    setShowDatePicker(false);
                  }}
                  onClose={() => setShowDatePicker(false)}
                />
              )}
              {viewMode === '周分析' && (
                <WeekPickerCalendar 
                  selectedWeek={selectedWeek}
                  onSelectWeek={(week) => {
                    setSelectedWeek(week);
                    setShowDatePicker(false);
                  }}
                  onClose={() => setShowDatePicker(false)}
                />
              )}
              {viewMode === '月分析' && (
                <MonthPickerCalendar 
                  selectedMonth={selectedMonth}
                  onSelectMonth={(month) => {
                    setSelectedMonth(month);
                    setShowDatePicker(false);
                  }}
                  onClose={() => setShowDatePicker(false)}
                />
              )}
            </>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm text-gray-600">部门</span>
          <button 
            onClick={() => setShowDepartmentModal(true)}
            className="flex items-center gap-2 px-3 border border-gray-300 rounded text-sm hover:border-gray-400 bg-white justify-between"
            style={{ width: '280px', height: '32px' }}
          >
            <span>{selectedDepartment}</span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className={`grid ${viewMode === '日分析' ? 'grid-cols-7' : 'grid-cols-5'} gap-3`} style={{ marginBottom: '40px' }}>
        {currentStatsCards.map((stat, index) => {
          const isSelected = selectedStats.includes(stat.label);
          return (
            <div 
              key={index} 
              onClick={() => handleStatClick(stat.label)}
              style={{ 
                height: '107px',
                backgroundColor: isSelected ? '#FFFFFF' : '#F7F8FA',
                border: isSelected ? '1px solid #1890FF' : 'none',
                borderRadius: isSelected ? '10px' : '8px',
                boxSizing: 'border-box',
                overflow: 'hidden'
              }}
              className={`cursor-pointer transition-all relative ${
                isSelected ? 'shadow-md' : 'hover:shadow-md'
              }`}
            >
              {isSelected && (
                <div style={{ position: 'absolute', top: 0, right: 0 }}>
                  <img 
                    src={selectedCheckIcon} 
                    alt="Selected"
                    style={{ width: '28px', height: '28px' }}
                  />
                </div>
              )}
              
              {/* 卡片内容容器 */}
              <div style={{ 
                paddingTop: '14px',
                paddingLeft: '16px',
                paddingRight: '16px'
              }}>
                {/* 指标名称 - 距离卡片顶部14px，左侧16px */}
                <div 
                  style={{ 
                    color: '#171A1D', 
                    fontSize: '14px',
                    lineHeight: '14px',
                    marginBottom: '16px'
                  }}
                >
                  {stat.label}
                </div>
                
                {/* 数值和单位 - 距离指标名称16px */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '10px' }}>
                  <span style={{ 
                    color: '#000000', 
                    fontSize: '24px',
                    lineHeight: '24px',
                    fontWeight: 'bold'
                  }}>
                    {stat.value}
                  </span>
                  {stat.unit && (
                    <span style={{ 
                      color: 'rgba(23, 26, 29, 0.24)', 
                      fontSize: '12px',
                      lineHeight: '12px'
                    }}>
                      {stat.unit}
                    </span>
                  )}
                </div>
                
                {/* 变化描述 - 距离数值10px */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '4px',
                  fontSize: '12px',
                  lineHeight: '12px'
                }}>
                  {stat.trend === 'neutral' || stat.changeValue === null ? (
                    // 持平状态：只显示"持平"文本，灰色
                    <span style={{ color: 'rgba(23, 26, 29, 0.4)' }}>
                      {viewMode === '日分析' ? '较昨日' : viewMode === '周分析' ? '较上周' : '较上月'} 持平
                    </span>
                  ) : (
                    <>
                      {/* 前缀文本：灰色 */}
                      <span style={{ color: 'rgba(23, 26, 29, 0.4)' }}>
                        {viewMode === '日分析' ? '较昨日' : viewMode === '周分析' ? '较上周' : '较上月'}
                      </span>
                      {/* 数值和箭头：上升红色，下降绿色 */}
                      <span style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '4px',
                        color: stat.trend === 'up' ? '#FF3B30' : '#52C41A'
                      }}>
                        {formatChangeValue(stat.label, stat.changeValue)}
                        {/* 箭头图标 12*12px，带16*16px圆形背景 */}
                        <span style={{
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          backgroundColor: stat.trend === 'up' ? '#F7E5E0' : '#E5F7EC',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          {stat.trend === 'up' ? (
                            <svg viewBox="0 0 1024 1024" width="12" height="12" fill="currentColor">
                              <path d="M861.184 511.936a42.667 42.667 0 01-57.664.64l-2.645-2.56-246.208-262.528v627.179a42.667 42.667 0 01-85.227 3.2l-.107-3.2V247.21L223.147 509.973a42.667 42.667 0 01-57.536 4.374l-2.774-2.411a42.667 42.667 0 01-4.373-57.515l2.41-2.773 304.278-324.757a64 64 0 0187.424-5.632l3.925 3.541 2.027 2.07 304.619 324.757a42.667 42.667 0 01-1.92 60.309z"></path>
                            </svg>
                          ) : (
                            <svg viewBox="0 0 1024 1024" width="12" height="12" fill="currentColor">
                              <path d="M865.536 559.723l-2.41 2.773-304.278 324.757a64 64 0 01-87.424 5.611l-3.925-3.52-2.027-2.07-304.619-324.757a42.667 42.667 0 0159.606-60.949l2.645 2.56 246.23 262.485v-617.28a42.667 42.667 0 0185.226-3.2l.107 3.2v617.558l246.186-262.742a42.667 42.667 0 0157.536-4.352l2.774 2.411a42.667 42.667 0 014.373 57.515z"></path>
                            </svg>
                          )}
                        </span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-2 gap-4" style={{ marginTop: '-30px' }}>
        {/* Trend Chart */}
        <div className="p-6 bg-white">
          {/* 标题 */}
          <h3 style={{ fontSize: '14px', color: '#000000', fontWeight: 'bold', marginBottom: '16px' }}>近期趋势图</h3>
          
          {/* 图表区域 */}
          <div style={{ height: '334px' }} className="flex flex-col">
            {/* 图例 - 右对齐 */}
            {chartData.length > 0 && (
              <div className="flex items-center justify-end gap-4 text-xs" style={{ marginBottom: '12px', height: '20px' }}>
                {chartData.map((data, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: data.color }}></div>
                    <span className="text-gray-600">{data.label}</span>
                  </div>
                ))}
              </div>
            )}
            
            {/* SVG 图表 - 从图例下一行开始 */}
            <div 
              style={{ height: '280px', position: 'relative' }}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const width = rect.width;
                
                // 计算最近的数据点索引
                const dataPointIndex = Math.round((x / width) * (dateLabels.length - 1));
                const clampedIndex = Math.max(0, Math.min(dateLabels.length - 1, dataPointIndex));
                
                setHoveredDataIndex(clampedIndex);
                setTooltipPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
              }}
              onMouseLeave={() => {
                setHoveredDataIndex(null);
                setTooltipPosition(null);
              }}
            >
              <svg className="w-full h-full" viewBox="0 0 700 280" preserveAspectRatio="none">
                {/* Grid lines */}
                {[0, 1, 2, 3, 4].map((i) => (
                  <line
                    key={i}
                    x1="0"
                    y1={i * 70}
                    x2="700"
                    y2={i * 70}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                
                {/* 悬浮时的纵坐标竖线 */}
                {hoveredDataIndex !== null && (
                  <line
                    x1={(hoveredDataIndex / (dateLabels.length - 1)) * 700}
                    y1="0"
                    x2={(hoveredDataIndex / (dateLabels.length - 1)) * 700}
                    y2="280"
                    stroke="#999999"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray="4 4"
                  />
                )}
                
                {/* Line charts */}
                {chartData.map((data, dataIdx) => {
                  const points = data.values.map((value, idx) => {
                    const x = (idx / (dateLabels.length - 1)) * 700;
                    const y = 280 - (value / maxValue) * 250;
                    return `${x},${y}`;
                  }).join(' ');
                  
                  return (
                    <g key={dataIdx}>
                      {/* Line */}
                      <polyline
                        points={points}
                        fill="none"
                        stroke={data.color}
                        strokeWidth="2"
                        vectorEffect="non-scaling-stroke"
                      />
                      {/* Points - Removed for smoother line appearance */}
                      {/* {data.values.map((value, idx) => {
                        const x = (idx / (dateLabels.length - 1)) * 700;
                        const y = 280 - (value / maxValue) * 250;
                        return (
                          <circle
                            key={idx}
                            cx={x}
                            cy={y}
                            r="4"
                            fill={data.color}
                            vectorEffect="non-scaling-stroke"
                          />
                        );
                      })} */}
                    </g>
                  );
                })}
              </svg>
              
              {/* 悬浮窗 */}
              {hoveredDataIndex !== null && tooltipPosition && chartData.length > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${tooltipPosition.x}px`,
                    top: `${tooltipPosition.y - 80}px`,
                    transform: 'translateX(-50%)',
                    width: '130px',
                    height: '60px',
                    backgroundColor: 'white',
                    borderRadius: '4px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                    padding: '8px 12px',
                    pointerEvents: 'none',
                    zIndex: 10,
                  }}
                >
                  {chartData.map((data, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: idx === 0 ? '4px' : '0' }}>
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: data.color,
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ fontSize: '12px', color: '#666666', whiteSpace: 'nowrap' }}>
                        {data.label}:
                      </span>
                      <span style={{ fontSize: '12px', color: '#000000', fontWeight: 'bold', marginLeft: 'auto' }}>
                        {data.label === '出勤率' ? `${data.values[hoveredDataIndex]}%` : data.values[hoveredDataIndex]}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* X-axis labels - 在SVG下方 */}
            <div className="flex justify-between" style={{ paddingTop: '8px', paddingLeft: '2px', paddingRight: '2px' }}>
              {dateLabels.map((label, idx) => (
                <span key={idx} className="text-xs text-gray-500" style={{ minWidth: label ? 'auto' : '0' }}>
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Department Details */}
        <div className="p-6 bg-white">
          <h3 style={{ fontSize: '14px', color: '#000000', fontWeight: 'bold', marginBottom: '12px' }}>部门明细</h3>
          <div 
            className="department-details-scroll" 
            style={{ 
              maxHeight: '336px',
              overflowY: 'auto'
            }}
          >
            <table className="w-full">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-gray-200" style={{ height: '48px' }}>
                  <th className="px-3 text-left" style={{ fontSize: '14px', color: '#000000', fontWeight: 'normal' }}>部门</th>
                  {selectedStats.map((stat, index) => (
                    <th key={index} className="px-3 text-left" style={{ fontSize: '14px', color: '#000000', fontWeight: 'normal' }}>
                      {stat}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {departmentDetails.length > 0 ? (
                  departmentDetails.map((dept, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors" style={{ height: '48px' }}>
                      <td className="px-3" style={{ fontSize: '14px', color: 'rgba(23, 26, 29, 0.6)' }}>{dept.name}</td>
                      {selectedStats.map((stat, statIndex) => (
                        <td key={statIndex} className="px-3" style={{ fontSize: '14px', color: 'rgba(23, 26, 29, 0.6)' }}>
                          {dept[stat] !== undefined ? dept[stat] : '-'}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={selectedStats.length + 1} className="px-3 py-6 text-center" style={{ fontSize: '14px', color: 'rgba(23, 26, 29, 0.4)' }}>
                      暂无数据
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Data Modal */}
      {showDataModal && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.11)] flex items-center justify-center z-50">
          <div 
            className="bg-white rounded-lg shadow-2xl overflow-hidden"
            style={{
              width: '640px',
              height: '260px',
              padding: '24px'
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000000' }}>
                数据说明-假勤分析
              </h2>
              <button 
                className="text-gray-400 hover:text-gray-600 transition-colors" 
                onClick={() => setShowDataModal(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* 时效性 */}
              <div 
                style={{
                  width: '592px',
                  height: '82px',
                  backgroundColor: 'rgba(23, 26, 29, 0.03)',
                  borderRadius: '8px',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg 
                    className="dt__icon" 
                    viewBox="0 0 1024 1024" 
                    width="1em" 
                    height="1em" 
                    fill="currentColor" 
                    aria-hidden="true"
                    style={{ fontSize: '16px', color: '#1890FF' }}
                  >
                    <defs></defs>
                    <path d="M802.645 106.667C889.557 106.667 960 180.48 960 271.509v310.315c0 91.03-70.443 164.843-157.355 164.843h-249.92v83.413c0 .64 0 1.28-.042 1.92H768a42.667 42.667 0 013.2 85.227l-3.2.106H256a42.667 42.667 0 01-3.2-85.226L256 832h215.339l-.064-1.92-.022-83.413H221.355C134.443 746.667 64 672.853 64 581.824V271.509c0-91.029 70.443-164.842 157.355-164.842h581.29zM799.573 192H224.427c-41.472 0-75.094 35.605-75.094 79.51v310.314c0 43.883 33.622 79.51 75.094 79.51h575.146c41.472 0 75.094-35.606 75.094-79.51V271.509c0-43.882-33.622-79.509-75.094-79.509zm-70.826 114.56a42.667 42.667 0 0111.925 56.597l-1.92 2.923-83.2 116.821a85.333 85.333 0 01-113.408 23.659l-3.883-2.475-122.389-82.773-82.496 115.477a42.667 42.667 0 01-71.339-46.656l1.92-2.922 82.475-115.499a85.333 85.333 0 01113.387-23.552l3.861 2.475 122.39 82.773 83.178-116.821a42.667 42.667 0 0159.52-10.027z"></path>
                  </svg>
                  <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000000', margin: 0 }}>
                    时效性
                  </h3>
                </div>
                <p style={{ fontSize: '14px', color: '#000000', fontWeight: 'normal', margin: 0 }}>
                  实时更新（除部门关系数据T+1更新）
                </p>
              </div>

              {/* 数据周期 */}
              <div 
                style={{
                  width: '592px',
                  height: '82px',
                  backgroundColor: 'rgba(23, 26, 29, 0.03)',
                  borderRadius: '8px',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg 
                    className="dt__icon" 
                    viewBox="0 0 1024 1024" 
                    width="1em" 
                    height="1em" 
                    fill="currentColor" 
                    aria-hidden="true"
                    style={{ fontSize: '16px', color: '#1890FF' }}
                  >
                    <defs></defs>
                    <path d="M802.645 106.667C889.557 106.667 960 180.48 960 271.509v310.315c0 91.03-70.443 164.843-157.355 164.843h-249.92v83.413c0 .64 0 1.28-.042 1.92H768a42.667 42.667 0 013.2 85.227l-3.2.106H256a42.667 42.667 0 01-3.2-85.226L256 832h215.339l-.064-1.92-.022-83.413H221.355C134.443 746.667 64 672.853 64 581.824V271.509c0-91.029 70.443-164.842 157.355-164.842h581.29zM799.573 192H224.427c-41.472 0-75.094 35.605-75.094 79.51v310.314c0 43.883 33.622 79.51 75.094 79.51h575.146c41.472 0 75.094-35.606 75.094-79.51V271.509c0-43.882-33.622-79.509-75.094-79.509zm-70.826 114.56a42.667 42.667 0 0111.925 56.597l-1.92 2.923-83.2 116.821a85.333 85.333 0 01-113.408 23.659l-3.883-2.475-122.389-82.773-82.496 115.477a42.667 42.667 0 01-71.339-46.656l1.92-2.922 82.475-115.499a85.333 85.333 0 01113.387-23.552l3.861 2.475 122.39 82.773 83.178-116.821a42.667 42.667 0 0159.52-10.027z"></path>
                  </svg>
                  <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000000', margin: 0 }}>
                    数据周期
                  </h3>
                </div>
                <p style={{ fontSize: '14px', color: '#000000', fontWeight: 'normal', margin: 0 }}>
                  考勤数据为近6个月的数据
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Department Selection Modal */}
      {showDepartmentModal && (
        <div 
          className="fixed inset-0 bg-[rgba(0,0,0,0.11)] flex items-center justify-center z-50"
          onClick={() => {
            setShowDepartmentModal(false);
            setSelectedDeptForPicker(null);
            setCurrentNode(orgData);
            setNavigationStack([orgData]);
          }}
        >
          <div 
            className="bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col"
            style={{ width: '720px', height: '570px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header - 标题栏52px高度 */}
            <div 
              className="flex items-center justify-between border-b border-gray-200 flex-shrink-0"
              style={{ height: '52px', paddingLeft: '16px', paddingRight: '16px' }}
            >
              <h2 className="font-bold text-[#000000]" style={{ fontSize: '14px' }}>选择部门</h2>
              <button 
                className="text-gray-400 hover:text-gray-600 transition-colors" 
                onClick={() => {
                  setShowDepartmentModal(false);
                  setSelectedDeptForPicker(null);
                  setCurrentNode(orgData);
                  setNavigationStack([orgData]);
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body - Left/Right Split */}
            <div className="flex flex-1 overflow-hidden">
              {/* Left Panel - Organization Tree - 360px宽度 */}
              <div className="border-r border-gray-200 flex flex-col" style={{ width: '360px', height: '518px' }}>
                {/* Left Panel Header - Fixed - 左侧返回按钮，中间显示得尔夫集团 */}
                {navigationStack.length > 1 && (
                  <div className="px-4 py-3 border-b border-gray-200 flex items-center relative flex-shrink-0">
                    <button
                      onClick={() => {
                        const newStack = navigationStack.slice(0, -1);
                        setNavigationStack(newStack);
                        setCurrentNode(newStack[newStack.length - 1]);
                      }}
                      className="text-gray-600 hover:text-gray-800"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="text-sm text-gray-900 absolute left-1/2 transform -translate-x-1/2">{currentNode.name}</span>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto" style={{ paddingTop: '7px', paddingLeft: '12.5px', paddingRight: '12.5px' }}>
                  {/* Root Organization */}
                  {currentNode === orgData && (
                    <div className="space-y-2">
                      {/* 得尔夫集团行 - 悬浮背景色区域335*52，内间距8px */}
                      <div 
                        className="flex items-center justify-between rounded cursor-pointer hover:bg-gray-50"
                        style={{ width: '335px', height: '52px', padding: '8px' }}
                        onClick={() => {
                          if (currentNode.children && currentNode.children.length > 0) {
                            const firstChild = currentNode.children[0];
                            setCurrentNode(firstChild);
                            setNavigationStack([...navigationStack, firstChild]);
                          }
                        }}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {currentNode.icon && (
                            <img 
                              src={currentNode.icon} 
                              alt={currentNode.name}
                              className="w-8 h-8 rounded"
                            />
                          )}
                          <span className="text-sm">{currentNode.name}</span>
                        </div>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      </div>

                      {/* Children - 组织架构行 - 悬浮背景色335*38，内间距8px */}
                      {currentNode.children?.map((child, index) => (
                        <div 
                          key={child.id}
                          className="ml-4"
                        >
                          <div 
                            className="flex items-center justify-between rounded cursor-pointer hover:bg-gray-50"
                            style={{ width: '295px', height: '38px', padding: '8px' }}
                            onClick={() => {
                              if (child.children && child.children.length > 0) {
                                setCurrentNode(child);
                                setNavigationStack([...navigationStack, child]);
                              }
                            }}
                          >
                            <div className="flex items-center gap-2 flex-1">
                              <span className="text-sm text-gray-500">—</span>
                              <span className="text-sm text-gray-700">{child.name}</span>
                            </div>
                            {child.children && child.children.length > 0 && (
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                          {/* 在组织架构行下方添加横线 */}
                          {index === 0 && (
                            <div className="mt-2 mb-2 border-t border-gray-200" style={{ marginLeft: '8px', marginRight: '8px' }} />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Sub-departments - DingTalk Style */}
                  {currentNode !== orgData && (
                    <div>
                      <div className="space-y-1">
                        {/* All option - 全选勾选框距离次级标题栏8px */}
                        <div
                          className={`flex items-center justify-between rounded cursor-pointer transition-colors ${
                            selectedDeptForPicker === '全部'
                              ? 'bg-[#E6F7FF]'
                              : 'hover:bg-gray-50'
                          }`}
                          style={{ 
                            width: '334px',
                            height: '50px',
                            padding: '6px 4px 4px 8px'
                          }}
                          onClick={() => setSelectedDeptForPicker('全部')}
                        >
                          <div className="flex items-center gap-3 flex-1">
                            {/* Checkbox */}
                            <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                              selectedDeptForPicker === '全部'
                                ? 'bg-[#1890FF] border-[#1890FF]'
                                : 'border-gray-300'
                            }`}>
                              {selectedDeptForPicker === '全部' && (
                                <Check className="w-3 h-3 text-white" strokeWidth={3} />
                              )}
                            </div>
                            <span className="text-sm text-gray-700">全选</span>
                          </div>
                        </div>

                        {/* Department items - 部门行悬浮背景色334*50���padding 6 4 4 8 */}
                        {currentNode.children?.map((dept) => (
                          <div
                            key={dept.id}
                            className={`flex items-center justify-between rounded cursor-pointer transition-colors ${
                              selectedDeptForPicker === dept.name
                                ? 'bg-[#E6F7FF]'
                                : 'hover:bg-gray-50'
                            }`}
                            style={{ 
                              width: '334px',
                              height: '50px',
                              padding: '6px 4px 4px 8px'
                            }}
                            onClick={() => setSelectedDeptForPicker(dept.name)}
                          >
                            <div 
                              className="flex items-center gap-3 flex-1"
                            >
                              {/* Checkbox */}
                              <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                                selectedDeptForPicker === dept.name
                                  ? 'bg-[#1890FF] border-[#1890FF]'
                                  : 'border-gray-300'
                              }`}>
                                {selectedDeptForPicker === dept.name && (
                                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                                )}
                              </div>
                              
                              {/* Organization icon placeholder */}
                              <div className="w-6 h-6 bg-[#1890FF] rounded flex items-center justify-center flex-shrink-0">
                                <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <rect x="3" y="3" width="7" height="7" />
                                  <rect x="14" y="3" width="7" height="7" />
                                  <rect x="14" y="14" width="7" height="7" />
                                  <rect x="3" y="14" width="7" height="7" />
                                </svg>
                              </div>

                              {/* Department name and count */}
                              <div className="flex flex-col flex-1 min-w-0">
                                <span className="text-sm text-gray-900">{dept.name}</span>
                                {dept.count !== undefined && (
                                  <span className="text-xs text-gray-400">{dept.count}人</span>
                                )}
                              </div>
                            </div>

                            {/* Sub-level link */}
                            {dept.children && dept.children.length > 0 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCurrentNode(dept);
                                  setNavigationStack([...navigationStack, dept]);
                                }}
                                className="text-xs text-[#1890FF] hover:text-[#0070E0] px-2 py-1 flex items-center gap-1"
                              >
                                下级
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Panel - Selected Items - 360px宽度 */}
              <div className="bg-white flex flex-col" style={{ width: '360px', height: '518px' }}>
                <div className="p-4 border-b border-gray-200 flex-shrink-0">
                  <div className="text-sm text-gray-600">
                    已选择（ <span className="text-gray-900">{selectedDeptForPicker ? 1 : 0}</span>
                    <span className="text-gray-400">/1</span> ）
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {selectedDeptForPicker && (
                    <div className="inline-flex items-center gap-2 bg-[#F2F3F5] pl-2 pr-1.5 py-1.5 rounded-full">
                      {/* Organization icon */}
                      <div className="w-5 h-5 bg-[#1890FF] rounded flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="7" height="7" />
                          <rect x="14" y="3" width="7" height="7" />
                          <rect x="14" y="14" width="7" height="7" />
                          <rect x="3" y="14" width="7" height="7" />
                        </svg>
                      </div>
                      <span className="text-sm text-gray-900">{selectedDeptForPicker}</span>
                      <button 
                        onClick={() => setSelectedDeptForPicker(null)}
                        className="text-gray-400 hover:text-gray-600 p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Buttons */}
                <div className="p-4 border-t border-gray-200 flex gap-3 flex-shrink-0">
                  <button
                    onClick={() => {
                      setShowDepartmentModal(false);
                      setSelectedDeptForPicker(null);
                      setCurrentNode(orgData);
                      setNavigationStack([orgData]);
                    }}
                    className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      if (selectedDeptForPicker) {
                        setSelectedDepartment(selectedDeptForPicker);
                      }
                      setShowDepartmentModal(false);
                      setSelectedDeptForPicker(null);
                      setCurrentNode(orgData);
                      setNavigationStack([orgData]);
                    }}
                    disabled={!selectedDeptForPicker}
                    className={`flex-1 px-4 py-2 text-sm rounded transition-colors ${
                      selectedDeptForPicker
                        ? 'bg-[#1890FF] text-white hover:bg-[#0070E0]'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    确定
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
      </div>
    </>
  );
}