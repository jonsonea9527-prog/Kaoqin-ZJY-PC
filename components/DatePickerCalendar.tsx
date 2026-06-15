import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DatePickerCalendarProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onClose: () => void;
}

export function DatePickerCalendar({ 
  selectedDate, 
  onSelectDate, 
  onClose 
}: DatePickerCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const date = new Date(selectedDate);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [tempSelectedDate, setTempSelectedDate] = useState(selectedDate);

  // Generate calendar grid with always 6 rows (42 days total)
  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // Get first day of the month (0 = Sunday, 1 = Monday, ...)
    const firstDay = new Date(year, month, 1);
    let firstDayOfWeek = firstDay.getDay();
    
    // Adjust so Monday = 0, Sunday = 6
    firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    
    // Get last day of current month
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    // Get last day of previous month
    const prevMonthLastDay = new Date(year, month, 0);
    const daysInPrevMonth = prevMonthLastDay.getDate();
    
    const days: Array<{ day: number; month: 'prev' | 'current' | 'next'; date: Date }> = [];
    
    // Add days from previous month
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const date = new Date(year, month - 1, day);
      days.push({ day, month: 'prev', date });
    }
    
    // Add days from current month
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      days.push({ day: i, month: 'current', date });
    }
    
    // Add days from next month to fill 6 rows (42 total days)
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      days.push({ day: i, month: 'next', date });
    }
    
    return days;
  };

  const days = generateCalendarDays();

  const formatDate = (year: number, month: number, day: number) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleDayClick = (dayObj: { day: number; month: 'prev' | 'current' | 'next'; date: Date }) => {
    const dateStr = formatDate(dayObj.date.getFullYear(), dayObj.date.getMonth(), dayObj.day);
    const clickedDate = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 计算6个月前的日期
    const sixMonthsAgo = new Date(today);
    sixMonthsAgo.setMonth(today.getMonth() - 6);
    sixMonthsAgo.setHours(0, 0, 0, 0);
    
    // 不允许选择今日之后的日期，也不允许选择6个月之前的日期
    if (clickedDate > today || clickedDate < sixMonthsAgo) {
      return;
    }
    
    setTempSelectedDate(dateStr);
  };

  const handleToday = () => {
    const today = new Date();
    const dateStr = formatDate(today.getFullYear(), today.getMonth(), today.getDate());
    setTempSelectedDate(dateStr);
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const handleConfirm = () => {
    onSelectDate(tempSelectedDate);
  };

  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];

  // Get today's date for comparison
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Calculate 6 months ago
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

      {/* Calendar Grid - 280*230, padding 0 14 20 */}
      <div style={{ height: '230px', paddingTop: '14px', paddingLeft: '14px', paddingRight: '14px', paddingBottom: '20px' }}>
        {/* Week days header */}
        <div className="grid grid-cols-7 gap-0" style={{ marginBottom: '8px' }}>
          {weekDays.map(day => (
            <div key={day} className="text-center" style={{ fontSize: '14px', color: '#666', height: '24px', lineHeight: '24px' }}>
              {day}
            </div>
          ))}
        </div>

        {/* Days grid - 6 rows with row-gap 4px */}
        <div className="grid grid-cols-7" style={{ rowGap: '4px', columnGap: '0' }}>
          {days.map((dayObj, index) => {
            const dateStr = formatDate(dayObj.date.getFullYear(), dayObj.date.getMonth(), dayObj.day);
            const isSelected = dateStr === tempSelectedDate;
            const dateObjDate = dayObj.date;
            const isFuture = dateObjDate > today;
            const isTooOld = dateObjDate < sixMonthsAgo;
            const isDisabled = isFuture || isTooOld;
            const isCurrentMonth = dayObj.month === 'current';

            return (
              <div key={index} className="flex items-center justify-center" style={{ height: '24px' }}>
                <button
                  onClick={() => handleDayClick(dayObj)}
                  disabled={isDisabled}
                  className={`flex items-center justify-center transition-colors ${
                    isDisabled
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer'
                  }`}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    fontSize: '14px',
                    border: 'none',
                    backgroundColor: isSelected ? '#1890FF' : 'transparent',
                    color: isDisabled
                      ? 'rgba(23, 26, 29, 0.4)'
                      : isSelected
                      ? '#fff'
                      : !isCurrentMonth
                      ? 'rgba(23, 26, 29, 0.4)'
                      : '#171A1D',
                  }}
                  onMouseEnter={(e) => {
                    if (!isDisabled && !isSelected) {
                      e.currentTarget.style.backgroundColor = '#E0EFFF';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isDisabled && !isSelected) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  {dayObj.day}
                </button>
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
          今天
        </button>
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-1.5 text-sm bg-[#1890FF] text-white rounded hover:bg-[#0070E0] transition-colors"
          >
            确认
          </button>
        </div>
      </div>
    </div>
  );
}