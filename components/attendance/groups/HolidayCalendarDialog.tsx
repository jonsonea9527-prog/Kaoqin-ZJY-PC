import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import emptyStateImage from 'figma:asset/6d7fdc94892af75a172b638309c877e2b3d06b8b.png';

interface HolidayCalendarDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Holiday {
  name: string;
  description: string;
  dates: {
    date: string; // YYYY-MM-DD
    type: 'holiday' | 'rest' | 'workday'; // 节假日 | 调休 | 补班
  }[];
}

interface YearHolidays {
  [key: string]: Holiday[];
}

export function HolidayCalendarDialog({ open, onOpenChange }: HolidayCalendarDialogProps) {
  const currentYear = 2026; // 当前年份
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedHoliday, setSelectedHoliday] = useState<string>('元旦');
  const [currentMonth, setCurrentMonth] = useState<number>(1); // 1-12

  // 节假日数据
  const holidaysData: YearHolidays = {
    '2024': [
      {
        name: '元旦',
        description: '放假1天，01月01日为节假日',
        dates: [
          { date: '2024-01-01', type: 'holiday' },
        ],
      },
      {
        name: '春节',
        description: '放假8天，其中02月10日至02月12日为节假日，02月13日至02月17日为调休',
        dates: [
          { date: '2024-02-10', type: 'holiday' },
          { date: '2024-02-11', type: 'holiday' },
          { date: '2024-02-12', type: 'holiday' },
          { date: '2024-02-13', type: 'rest' },
          { date: '2024-02-14', type: 'rest' },
          { date: '2024-02-15', type: 'rest' },
          { date: '2024-02-16', type: 'rest' },
          { date: '2024-02-17', type: 'rest' },
          { date: '2024-02-04', type: 'workday' },
          { date: '2024-02-18', type: 'workday' },
        ],
      },
      {
        name: '清明',
        description: '放假3天，04月04日至04月06日为调休',
        dates: [
          { date: '2024-04-04', type: 'rest' },
          { date: '2024-04-05', type: 'rest' },
          { date: '2024-04-06', type: 'rest' },
          { date: '2024-04-07', type: 'workday' },
        ],
      },
      {
        name: '劳动节',
        description: '放假5天，05月01日至05月03日为节假日，05月04日至05月05日为调休',
        dates: [
          { date: '2024-05-01', type: 'holiday' },
          { date: '2024-05-02', type: 'holiday' },
          { date: '2024-05-03', type: 'holiday' },
          { date: '2024-05-04', type: 'rest' },
          { date: '2024-05-05', type: 'rest' },
          { date: '2024-04-28', type: 'workday' },
          { date: '2024-05-11', type: 'workday' },
        ],
      },
      {
        name: '端午节',
        description: '放假3天，06月10日为节假日，06月08日至06月09日为调休',
        dates: [
          { date: '2024-06-10', type: 'holiday' },
          { date: '2024-06-08', type: 'rest' },
          { date: '2024-06-09', type: 'rest' },
        ],
      },
      {
        name: '中秋节',
        description: '放假3天，09月15日至09月17日为调休',
        dates: [
          { date: '2024-09-15', type: 'rest' },
          { date: '2024-09-16', type: 'rest' },
          { date: '2024-09-17', type: 'rest' },
          { date: '2024-09-14', type: 'workday' },
        ],
      },
      {
        name: '国庆节',
        description: '放假7天，10月01日至10月03日为节假日，10月04日至10月07日为调休',
        dates: [
          { date: '2024-10-01', type: 'holiday' },
          { date: '2024-10-02', type: 'holiday' },
          { date: '2024-10-03', type: 'holiday' },
          { date: '2024-10-04', type: 'rest' },
          { date: '2024-10-05', type: 'rest' },
          { date: '2024-10-06', type: 'rest' },
          { date: '2024-10-07', type: 'rest' },
          { date: '2024-09-29', type: 'workday' },
          { date: '2024-10-12', type: 'workday' },
        ],
      },
    ],
    '2025': [
      {
        name: '元旦',
        description: '放假1天，01月01日为节假日',
        dates: [
          { date: '2025-01-01', type: 'holiday' },
        ],
      },
      {
        name: '春节',
        description: '放假8天，其中01月28日至01月30日为节假日，01月31日至02月04日为调休',
        dates: [
          { date: '2025-01-28', type: 'holiday' },
          { date: '2025-01-29', type: 'holiday' },
          { date: '2025-01-30', type: 'holiday' },
          { date: '2025-01-31', type: 'rest' },
          { date: '2025-02-01', type: 'rest' },
          { date: '2025-02-02', type: 'rest' },
          { date: '2025-02-03', type: 'rest' },
          { date: '2025-02-04', type: 'rest' },
          { date: '2025-01-26', type: 'workday' },
          { date: '2025-02-08', type: 'workday' },
        ],
      },
      {
        name: '清明',
        description: '放假3天，04月04日至04月06日为调休',
        dates: [
          { date: '2025-04-04', type: 'rest' },
          { date: '2025-04-05', type: 'rest' },
          { date: '2025-04-06', type: 'rest' },
        ],
      },
      {
        name: '劳动节',
        description: '放假5天，05月01日至05月03日为节假日，05月04日至05月05日为调休',
        dates: [
          { date: '2025-05-01', type: 'holiday' },
          { date: '2025-05-02', type: 'holiday' },
          { date: '2025-05-03', type: 'holiday' },
          { date: '2025-05-04', type: 'rest' },
          { date: '2025-05-05', type: 'rest' },
          { date: '2025-04-27', type: 'workday' },
        ],
      },
      {
        name: '端午节',
        description: '放假3天，05月31日为节假日，06月01日至06月02日为调休',
        dates: [
          { date: '2025-05-31', type: 'holiday' },
          { date: '2025-06-01', type: 'rest' },
          { date: '2025-06-02', type: 'rest' },
        ],
      },
      {
        name: '中秋节',
        description: '放假3天，10月06日至10月08日为调休',
        dates: [
          { date: '2025-10-06', type: 'rest' },
          { date: '2025-10-07', type: 'rest' },
          { date: '2025-10-08', type: 'rest' },
        ],
      },
      {
        name: '国庆节',
        description: '放假7天，10月01日至10月03日为节假日，10月04日至10月05日为调休',
        dates: [
          { date: '2025-10-01', type: 'holiday' },
          { date: '2025-10-02', type: 'holiday' },
          { date: '2025-10-03', type: 'holiday' },
          { date: '2025-10-04', type: 'rest' },
          { date: '2025-10-05', type: 'rest' },
          { date: '2025-09-28', type: 'workday' },
          { date: '2025-10-11', type: 'workday' },
        ],
      },
    ],
    '2026': [
      {
        name: '元旦',
        description: '放假3天，01月01日为节假日',
        dates: [
          { date: '2026-01-01', type: 'holiday' },
          { date: '2026-01-02', type: 'rest' },
          { date: '2026-01-03', type: 'rest' },
          { date: '2026-01-04', type: 'workday' },
        ],
      },
      {
        name: '春节',
        description: '放假7天，其中02月17日至02月19日为节假日，02月20日至02月23日为调休',
        dates: [
          { date: '2026-02-17', type: 'holiday' },
          { date: '2026-02-18', type: 'holiday' },
          { date: '2026-02-19', type: 'holiday' },
          { date: '2026-02-20', type: 'rest' },
          { date: '2026-02-21', type: 'rest' },
          { date: '2026-02-22', type: 'rest' },
          { date: '2026-02-23', type: 'rest' },
          { date: '2026-02-15', type: 'workday' },
          { date: '2026-02-28', type: 'workday' },
        ],
      },
      {
        name: '清明',
        description: '放假3天，04月05日至04月07日为调休',
        dates: [
          { date: '2026-04-05', type: 'rest' },
          { date: '2026-04-06', type: 'rest' },
          { date: '2026-04-07', type: 'rest' },
        ],
      },
      {
        name: '劳动节',
        description: '放假5天，05月01日至05月03日为节假日，05月04日至05月05日为调休',
        dates: [
          { date: '2026-05-01', type: 'holiday' },
          { date: '2026-05-02', type: 'holiday' },
          { date: '2026-05-03', type: 'holiday' },
          { date: '2026-05-04', type: 'rest' },
          { date: '2026-05-05', type: 'rest' },
          { date: '2026-04-26', type: 'workday' },
          { date: '2026-05-09', type: 'workday' },
        ],
      },
      {
        name: '端午节',
        description: '放假3天，06月19日为节假日，06月20日至06月21日为调休',
        dates: [
          { date: '2026-06-19', type: 'holiday' },
          { date: '2026-06-20', type: 'rest' },
          { date: '2026-06-21', type: 'rest' },
        ],
      },
      {
        name: '中秋节',
        description: '放假3天，09月26日至09月28日为调休',
        dates: [
          { date: '2026-09-26', type: 'rest' },
          { date: '2026-09-27', type: 'rest' },
          { date: '2026-09-28', type: 'rest' },
        ],
      },
      {
        name: '国庆节',
        description: '放假7天，10月01日至1003日为节假日，10月04日至10月07日为调休',
        dates: [
          { date: '2026-10-01', type: 'holiday' },
          { date: '2026-10-02', type: 'holiday' },
          { date: '2026-10-03', type: 'holiday' },
          { date: '2026-10-04', type: 'rest' },
          { date: '2026-10-05', type: 'rest' },
          { date: '2026-10-06', type: 'rest' },
          { date: '2026-10-07', type: 'rest' },
          { date: '2026-09-27', type: 'workday' },
          { date: '2026-10-10', type: 'workday' },
        ],
      },
    ],
  };

  const holidays = holidaysData[String(selectedYear)] || [];

  // 获取当前选中节假日的数据
  const currentHoliday = holidays.find(h => h.name === selectedHoliday) || holidays[0];

  // 生成月度日历数据
  const calendarDays = useMemo(() => {
    const year = selectedYear;
    const month = currentMonth;
    
    // 获取当月第一天和最后一天
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    
    // 获取当月第一天是星期几 (0-6, 0是星期天)
    const firstDayOfWeek = firstDay.getDay();
    // 转换为星期一为0的形式
    const firstDayIndex = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    
    // 获取上个月的天数
    const prevMonthLastDay = new Date(year, month - 1, 0).getDate();
    
    const days: Array<{
      date: number;
      isCurrentMonth: boolean;
      fullDate: string;
      type?: 'holiday' | 'rest' | 'workday';
      label?: string;
    }> = [];
    
    // 添加上个月的日期
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const date = prevMonthLastDay - i;
      const prevMonth = month === 1 ? 12 : month - 1;
      const prevYear = month === 1 ? year - 1 : year;
      days.push({
        date,
        isCurrentMonth: false,
        fullDate: `${prevYear}-${String(prevMonth).padStart(2, '0')}-${String(date).padStart(2, '0')}`,
      });
    }
    
    // 添加当月的日期
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const fullDate = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const holidayInfo = currentHoliday?.dates.find(d => d.date === fullDate);
      
      days.push({
        date: i,
        isCurrentMonth: true,
        fullDate,
        type: holidayInfo?.type,
        label: holidayInfo?.type === 'holiday' ? '节假日' : 
               holidayInfo?.type === 'rest' ? '调休' : 
               holidayInfo?.type === 'workday' ? '补班' : undefined,
      });
    }
    
    // 添加下个月的日期，补齐到6行
    const remainingDays = 42 - days.length; // 6行 x 7列
    for (let i = 1; i <= remainingDays; i++) {
      const nextMonth = month === 12 ? 1 : month + 1;
      const nextYear = month === 12 ? year + 1 : year;
      days.push({
        date: i,
        isCurrentMonth: false,
        fullDate: `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`,
      });
    }
    
    return days;
  }, [selectedYear, currentMonth, currentHoliday]);

  // 分组为周
  const weeks = useMemo(() => {
    const result: typeof calendarDays[] = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
      result.push(calendarDays.slice(i, i + 7));
    }
    return result;
  }, [calendarDays]);

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setSelectedYear(selectedYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setSelectedYear(selectedYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!w-[720px] !h-[630px] !max-w-[720px] p-0 gap-0 flex flex-col">
        <DialogHeader className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <DialogTitle className="text-base font-normal">
            <div className="flex items-center gap-2">
              <span className="text-gray-900 font-bold">中国大陆法定节日</span>
              <span className="text-sm text-gray-500">可查看去年、今年、明年的节假日</span>
            </div>
          </DialogTitle>
          <DialogDescription className="sr-only">查看中国大陆法定节假日</DialogDescription>
        </DialogHeader>

        <div className="px-6 py-4 flex-1 overflow-y-auto overflow-x-hidden">
          {/* 年份选择和节假日列表 */}
          <div className="mb-4">
            <div className="mb-3 flex items-center gap-2">
              <Select value={String(selectedYear)} onValueChange={(value) => setSelectedYear(Number(value))}>
                <SelectTrigger className="w-[150px] bg-white border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2025">2025节假日</SelectItem>
                  <SelectItem value="2026">2026节假日</SelectItem>
                  <SelectItem value="2027">2027节假日</SelectItem>
                </SelectContent>
              </Select>
              {selectedYear === 2027 && (
                <span className="text-sm text-[#858B9C]">节假日: 暂无数据</span>
              )}
            </div>

            {/* 节假日标签列表 */}
            {selectedYear !== 2027 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {holidays.map((holiday) => (
                  <button
                    key={holiday.name}
                    onClick={() => {
                      setSelectedHoliday(holiday.name);
                      // 自动跳转到该节假日所在的月份
                      if (holiday.dates.length > 0) {
                        const firstDate = new Date(holiday.dates[0].date);
                        setCurrentMonth(firstDate.getMonth() + 1);
                      }
                    }}
                    className={`px-4 py-2 rounded text-sm transition-colors ${
                      selectedHoliday === holiday.name
                        ? 'bg-blue-50 text-blue-600'
                        : 'bg-[#EAECED] text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {holiday.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedYear === 2027 ? (
            <div className="flex flex-col items-center justify-center pt-12 pb-20">
              <img src={emptyStateImage} alt="暂无数据" className="w-[120px] h-[120px] object-contain mb-2" />
              <div className="text-base text-[#111213] font-medium mb-1">暂无2027年的节假日</div>
              <div className="text-sm text-[#858B9C] mb-6">法定节假日信息需国务院颁布后方可同步</div>
              <button 
                onClick={() => {
                  setSelectedYear(2026);
                  setCurrentMonth(1);
                  // 重置选中状态为2026年的第一个节假日（如果有）
                  const holidays2026 = holidaysData['2026'] || [];
                  if (holidays2026.length > 0) {
                    setSelectedHoliday(holidays2026[0].name);
                  }
                }}
                className="px-4 py-[5px] bg-[#1677FF] rounded text-sm text-white hover:bg-[#4096FF] transition-colors border-none"
              >
                查看今年的节假日
              </button>
            </div>
          ) : (
            <>
              {/* 节假日描述 */}
              {currentHoliday && (
                <div className="mb-4 p-3 bg-[#F1F2F3] rounded">
                  <span className="text-sm text-gray-900 mr-2">{currentHoliday.name}</span>
                  <span className="text-sm text-gray-600">{currentHoliday.description}</span>
                </div>
              )}

              {/* 月度日历 */}
              <div className="w-[673px] border border-gray-200 rounded">
                {/* 月份导航 */}
                <div className="flex items-center gap-3 px-4 h-[46px] border-b border-gray-200 bg-gray-50">
                  <button
                    onClick={() => {
                      handlePrevMonth();
                      const nextMonth = currentMonth === 1 ? 12 : currentMonth - 1;
                      const nextYear = currentMonth === 1 ? selectedYear - 1 : selectedYear;
                      
                      const yearData = holidaysData[String(nextYear)] || [];
                      const matches = yearData.filter(h => 
                        h.dates.some(d => d.type === 'holiday' && Number(d.date.split('-')[1]) === nextMonth)
                      );
                      
                      if (matches.length === 1) {
                        setSelectedHoliday(matches[0].name);
                      } else {
                        setSelectedHoliday('');
                      }
                    }}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <span className="text-sm text-gray-900 font-bold">
                    {selectedYear}年{String(currentMonth).padStart(2, '0')}月
                  </span>
                  <button
                    onClick={() => {
                      handleNextMonth();
                      const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
                      const nextYear = currentMonth === 12 ? selectedYear + 1 : selectedYear;
                      
                      const yearData = holidaysData[String(nextYear)] || [];
                      const matches = yearData.filter(h => 
                        h.dates.some(d => d.type === 'holiday' && Number(d.date.split('-')[1]) === nextMonth)
                      );
                      
                      if (matches.length === 1) {
                        setSelectedHoliday(matches[0].name);
                      } else {
                        setSelectedHoliday('');
                      }
                    }}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </button>
                </div>

                {/* 日历表格 */}
                <table className="w-full table-fixed">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="w-[96px] h-[46px] text-xs text-gray-600 text-center">星期一</th>
                      <th className="w-[96px] h-[46px] text-xs text-gray-600 text-center">星期二</th>
                      <th className="w-[96px] h-[46px] text-xs text-gray-600 text-center">星期三</th>
                      <th className="w-[96px] h-[46px] text-xs text-gray-600 text-center">星期四</th>
                      <th className="w-[96px] h-[46px] text-xs text-gray-600 text-center">星期五</th>
                      <th className="w-[96px] h-[46px] text-xs text-gray-600 text-center">星期六</th>
                      <th className="w-[96px] h-[46px] text-xs text-gray-600 text-center">星期天</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weeks.map((week, weekIndex) => (
                      <tr key={weekIndex}>
                        {week.map((day, dayIndex) => (
                          <td
                            key={dayIndex}
                            className="w-[96px] h-[52px] border border-gray-100 p-2 text-center"
                          >
                            <div className={`text-sm ${day.isCurrentMonth ? 'text-gray-900' : 'text-gray-400'}`}>
                              {day.date}
                            </div>
                            {day.label && (
                              <div
                                className={`w-[80px] h-[22px] mx-auto text-xs rounded flex items-center justify-center ${
                                  day.type === 'holiday'
                                    ? 'bg-green-50 text-green-600'
                                    : day.type === 'rest'
                                    ? 'bg-green-50 text-green-600'
                                    : 'bg-orange-50 text-orange-600'
                                }`}
                              >
                                {day.label}
                              </div>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}