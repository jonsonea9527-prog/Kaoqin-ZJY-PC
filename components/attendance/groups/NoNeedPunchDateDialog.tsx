import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../ui/dialog';
import { Label } from '../../ui/label';
import { Button } from '../../ui/button';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Calendar } from '../../ui/calendar';
import { format, eachDayOfInterval } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '../../ui/utils';
import { DateRangePicker } from '../../schedule-enhanced/DateRangePicker';
import { toast } from 'sonner';

interface NoNeedPunchDateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (data: any) => void;
  disabledDates: string[];
}

export function NoNeedPunchDateDialog({ open, onOpenChange, onConfirm, disabledDates }: NoNeedPunchDateDialogProps) {
  const [addMethod, setAddMethod] = useState<'single' | 'range'>('single');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date('2026-01-04'));
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const checkConflict = () => {
    if (!disabledDates || disabledDates.length === 0) return false;
    
    const forbiddenSet = new Set<string>();
    disabledDates.forEach(dateStr => {
      if (dateStr.includes(' 至 ')) {
        const [sStr, eStr] = dateStr.split(' 至 ');
        try {
          const s = new Date(sStr);
          const e = new Date(eStr);
          const days = eachDayOfInterval({ start: s, end: e });
          days.forEach(d => forbiddenSet.add(format(d, 'yyyy-MM-dd')));
        } catch (e) {}
      } else {
        forbiddenSet.add(dateStr);
      }
    });

    if (addMethod === 'single') {
        if (!selectedDate) return false;
        return forbiddenSet.has(format(selectedDate, 'yyyy-MM-dd'));
    } else {
        if (!startDate || !endDate) return false;
        try {
            const s = new Date(startDate);
            const e = new Date(endDate);
            const days = eachDayOfInterval({ start: s, end: e });
            return days.some(d => forbiddenSet.has(format(d, 'yyyy-MM-dd')));
        } catch(e) { return false; }
    }
  };

  const hasConflict = checkConflict();

  const handleConfirm = () => {
    if (hasConflict) {
      toast.error('该日期已被指定，请重新选择');
      return;
    }

    if (addMethod === 'single') {
        if (!selectedDate) {
          return;
        }
        onConfirm({
            type: 'single',
            date: format(selectedDate, 'yyyy-MM-dd'),
            isNoPunch: true
        });
    } else {
        if (!startDate || !endDate) {
            return;
        }
        onConfirm({
            type: 'range',
            startDate,
            endDate,
            isNoPunch: true
        });
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[530px] p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <DialogTitle className="text-base font-medium text-[#111213]">无需打卡的日期</DialogTitle>
          <DialogDescription className="hidden">
            设置无需打卡的日期
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-4 max-h-[600px] overflow-y-auto">
          {/* 添加方式 */}
          <div className="mb-6">
            <div className="text-sm font-bold text-[#111213] mb-3">选择添加方式</div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="single_nopunch"
                  checked={addMethod === 'single'}
                  onChange={() => setAddMethod('single')}
                  className="w-4 h-4 cursor-pointer"
                />
                <Label htmlFor="single_nopunch" className="font-normal text-[#111213] cursor-pointer">单个日期</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="range_nopunch"
                  checked={addMethod === 'range'}
                  onChange={() => setAddMethod('range')}
                  className="w-4 h-4 cursor-pointer"
                />
                <Label htmlFor="range_nopunch" className="font-normal text-[#111213] cursor-pointer">时间段</Label>
              </div>
            </div>
          </div>

          {/* 选择日期 */}
          <div className="mb-6">
            <div className="text-sm font-bold text-[#111213] mb-2">
              {addMethod === 'single' ? '选择日期' : '选择时间段'}
            </div>
            {addMethod === 'single' ? (
              <div className="flex flex-col gap-1">
                <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-[200px] justify-between text-left font-normal bg-white border-[#D9D9D9] hover:bg-white h-8 rounded-[5px]",
                        !selectedDate && "text-muted-foreground",
                        hasConflict && "border-red-500 hover:border-red-500"
                      )}
                    >
                      {selectedDate ? format(selectedDate, "yyyy-MM-dd") : <span>请选择日期</span>}
                      <CalendarIcon className={cn("mr-2 h-4 w-4 opacity-50", hasConflict && "text-red-500 opacity-100")} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        setSelectedDate(date);
                        setIsCalendarOpen(false);
                      }}
                      initialFocus
                      locale={zhCN}
                      className="[&_button]:cursor-pointer"
                    />
                  </PopoverContent>
                </Popover>
                {hasConflict && <div className="text-xs text-red-500">该日期已被指定为必须打卡</div>}
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <DateRangePicker
                  startDate={startDate}
                  endDate={endDate}
                  onStartDateChange={setStartDate}
                  onEndDateChange={setEndDate}
                  width="200px"
                  className={cn(hasConflict && "border-red-500")}
                />
                {hasConflict && <div className="text-xs text-red-500">该日期已被指定为必须打卡</div>}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="px-4">取 消</Button>
          <Button onClick={handleConfirm} className="bg-[#1677FF] hover:bg-[#4096FF] px-4">确 定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
