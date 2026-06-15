import { DateRangePicker } from '../vacation/shared/DateRangePicker';

interface DateRangeSelectorProps {
  dateRange: { from: Date; to?: Date };
  onDateRangeChange: (range: { from: Date; to?: Date }) => void;
  showDatePicker: boolean;
  onShowDatePickerChange: (show: boolean) => void;
}

export function DateRangeSelector({
  dateRange,
  onDateRangeChange,
  showDatePicker,
  onShowDatePickerChange
}: DateRangeSelectorProps) {
  // 将 Date 对象转换为 YYYY-MM-DD 格式字符串
  const formatToString = (date?: Date): string => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // 将 YYYY-MM-DD 格式字符串转换为 Date 对象
  const parseFromString = (dateStr: string): Date | undefined => {
    if (!dateStr) return undefined;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return undefined;
    return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  };

  const startDate = formatToString(dateRange.from);
  const endDate = formatToString(dateRange.to);

  const handleStartDateChange = (date: string) => {
    const parsedDate = parseFromString(date);
    if (parsedDate) {
      onDateRangeChange({ from: parsedDate, to: dateRange.to });
    }
  };

  const handleEndDateChange = (date: string) => {
    const parsedDate = parseFromString(date);
    if (parsedDate) {
      onDateRangeChange({ from: dateRange.from, to: parsedDate });
    } else {
      // 如果结束日期被清空，只保留开始日期
      onDateRangeChange({ from: dateRange.from, to: undefined });
    }
  };

  return (
    <DateRangePicker
      startDate={startDate}
      endDate={endDate}
      onStartDateChange={handleStartDateChange}
      onEndDateChange={handleEndDateChange}
    />
  );
}