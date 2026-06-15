import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface WeekPickerCalendarProps {
  selectedWeek: { start: string; end: string };
  onSelectWeek: (week: { start: string; end: string }) => void;
  onClose: () => void;
}

export function WeekPickerCalendar({ 
  selectedWeek, 
  onSelectWeek, 
  onClose 
}: WeekPickerCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const date = new Date(selectedWeek.start);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [tempSelectedWeek, setTempSelectedWeek] = useState(selectedWeek);

  // Calculate ISO week number (Monday as first day of week)
  const getISOWeek = (date: Date): number => {
    const target = new Date(date.valueOf());
    const dayNr = (date.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    const firstThursday = target.valueOf();
    target.setMonth(0, 1);
    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
    }
    return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
  };

  // Generate calendar grid with always 6 rows (6 weeks)
  const generateCalendarWeeks = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    let firstDayOfWeek = firstDay.getDay();
    firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    
    const weeks: Array<{
      weekNumber: number;
      days: Array<{ day: number; month: 'prev' | 'current' | 'next'; date: Date }>;
    }> = [];
    
    let currentDate = new Date(year, month, 1 - firstDayOfWeek);
    
    for (let week = 0; week < 6; week++) {
      const weekDays: Array<{ day: number; month: 'prev' | 'current' | 'next'; date: Date }> = [];
      const weekStart = new Date(currentDate);
      
      for (let day = 0; day < 7; day++) {
        const date = new Date(currentDate);
        const dayMonth = date.getMonth();
        const monthType = dayMonth < month ? 'prev' : dayMonth > month ? 'next' : 'current';
        
        weekDays.push({
          day: date.getDate(),
          month: monthType,
          date: new Date(date)
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      const weekNumber = getISOWeek(weekStart);
      weeks.push({ weekNumber, days: weekDays });
    }
    
    return weeks;
  };

  const weeks = generateCalendarWeeks();

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleWeekClick = (weekDays: Array<{ day: number; month: 'prev' | 'current' | 'next'; date: Date }>) => {
    const startDate = weekDays[0].date;
    const endDate = weekDays[6].date;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const sixMonthsAgo = new Date(today);
    sixMonthsAgo.setMonth(today.getMonth() - 6);
    sixMonthsAgo.setHours(0, 0, 0, 0);
    
    // Allow selection if the week starts before or on today, and starts after 6 months ago
    // This allows selecting the current week even if it extends into the future
    if (startDate > today || startDate < sixMonthsAgo) {
      return;
    }
    
    setTempSelectedWeek({
      start: formatDate(startDate),
      end: formatDate(endDate)
    });
  };

  const handleToday = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    setTempSelectedWeek({
      start: formatDate(monday),
      end: formatDate(sunday)
    });
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const handleConfirm = () => {
    onSelectWeek(tempSelectedWeek);
  };

  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const sixMonthsAgo = new Date(today);
  sixMonthsAgo.setMonth(today.getMonth() - 6);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  return (
    <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 z-50" style={{ width: '280px' }}>
      {/* Header - 280*61, padding 16 20 9 */}
      <div className="flex items-center justify-between" style={{ height: '61px', paddingTop: '16px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '9px' }}>
        <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#000' }}>
          {currentMonth.getFullYear()}年{monthNames[currentMonth.getMonth()]}
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handlePrevMonth}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <button 
            onClick={handleNextMonth}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Calendar Grid - 280*230, padding 14 14 20 */}
      <div style={{ height: '230px', paddingTop: '14px', paddingLeft: '14px', paddingRight: '14px', paddingBottom: '20px' }}>
        {/* Week days header - 8 columns with week number column */}
        <div className="grid grid-cols-8 gap-0" style={{ marginBottom: '8px' }}>
          <div className="text-center" style={{ fontSize: '14px', color: '#666', height: '24px', lineHeight: '24px' }}>
            {/* Empty cell for week number column */}
          </div>
          {weekDays.map(day => (
            <div key={day} className="text-center" style={{ fontSize: '14px', color: '#666', height: '24px', lineHeight: '24px' }}>
              {day}
            </div>
          ))}
        </div>

        {/* Weeks grid - 6 rows with row-gap 4px */}
        <div className="flex flex-col" style={{ gap: '4px' }}>
          {weeks.map((week, weekIndex) => {
            const isSelected = week.days[0] && week.days[6] && 
              formatDate(week.days[0].date) === tempSelectedWeek.start &&
              formatDate(week.days[6].date) === tempSelectedWeek.end;
            
            const weekStartDate = week.days[0].date;
            const weekEndDate = week.days[6].date;
            const isDisabled = weekStartDate > today || weekStartDate < sixMonthsAgo;

            return (
              <div
                key={weekIndex}
                onClick={() => !isDisabled && handleWeekClick(week.days)}
                className={`grid grid-cols-8 transition-colors ${
                  isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
                style={{
                  height: '24px',
                  backgroundColor: isSelected ? '#1890FF' : 'transparent',
                  borderRadius: isSelected ? '12px' : '0',
                }}
                onMouseEnter={(e) => {
                  if (!isDisabled && !isSelected) {
                    e.currentTarget.style.backgroundColor = '#E0EFFF';
                    e.currentTarget.style.borderRadius = '12px';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isDisabled && !isSelected) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.borderRadius = '0';
                  }
                }}
              >
                {/* Week number column */}
                <div className="flex items-center justify-center" style={{ fontSize: '14px', color: isSelected ? '#fff' : 'rgba(23, 26, 29, 0.4)' }}>
                  {week.weekNumber}
                </div>
                
                {/* Day columns */}
                {week.days.map((dayObj, dayIndex) => {
                  const isCurrentMonth = dayObj.month === 'current';
                  const isFutureDate = dayObj.date > today;
                  
                  return (
                    <div key={dayIndex} className="flex items-center justify-center" style={{
                      fontSize: '14px',
                      color: isDisabled
                        ? 'rgba(23, 26, 29, 0.4)'
                        : isFutureDate
                        ? 'rgba(23, 26, 29, 0.4)'
                        : isSelected
                        ? '#fff'
                        : !isCurrentMonth
                        ? 'rgba(23, 26, 29, 0.4)'
                        : '#171A1D',
                    }}>
                      {dayObj.day}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer - 280*51 */}
      <div className="flex items-center justify-between border-t border-gray-200" style={{ height: '51px', paddingLeft: '20px', paddingRight: '20px' }}>
        <button
          onClick={handleToday}
          className="text-sm text-[#1890FF] hover:text-[#0070E0] transition-colors"
        >
          本周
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