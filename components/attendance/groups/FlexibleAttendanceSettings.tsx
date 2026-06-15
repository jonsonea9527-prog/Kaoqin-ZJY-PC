import { useState, useRef, useEffect } from 'react';
import { Plus, Clock, HelpCircle, ChevronDown, ChevronRight, PlusCircle, XCircle } from 'lucide-react';
import { Button } from '../../ui/button';
import { Checkbox } from '../../ui/checkbox';
import { Switch } from '../../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../ui/popover';
import { HolidayCalendarDialog } from './HolidayCalendarDialog';
import { MustPunchDateDialog } from './MustPunchDateDialog';
import { NoNeedPunchDateDialog } from './NoNeedPunchDateDialog';
import { HourMinuteCascader } from '../../schedule-enhanced/HourMinuteCascader';
import { TimePickerPopover } from '../../schedule-enhanced/TimePickerPopover';

interface FlexibleAttendanceSettingsProps {
  workdays?: {
    monday: boolean;
    tuesday: boolean;
    wednesday: boolean;
    thursday: boolean;
    friday: boolean;
    saturday: boolean;
    sunday: boolean;
  };
  onWorkdaysChange?: (workdays: {
    monday: boolean;
    tuesday: boolean;
    wednesday: boolean;
    thursday: boolean;
    friday: boolean;
    saturday: boolean;
    sunday: boolean;
  }) => void;
}

export function FlexibleAttendanceSettings({ 
  workdays: externalWorkdays,
  onWorkdaysChange 
}: FlexibleAttendanceSettingsProps = {}) {
  const [workdays, setWorkdays] = useState(externalWorkdays || {
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false,
  });

  // 同步外部 workdays 的变化
  useEffect(() => {
    if (externalWorkdays) {
      setWorkdays(externalWorkdays);
    }
  }, [externalWorkdays]);

  // 处理工作日变化
  const handleWorkdaysChange = (key: string, checked: boolean) => {
    const newWorkdays = { ...workdays, [key]: checked };
    setWorkdays(newWorkdays);
    if (onWorkdaysChange) {
      onWorkdaysChange(newWorkdays);
    }
  };

  const [holidayRest, setHolidayRest] = useState(true);
  const [workDuration, setWorkDuration] = useState('8');
  const [startTime, setStartTime] = useState('05:00');
  const [endTime, setEndTime] = useState('04:59');
  const [restTimeEnabled, setRestTimeEnabled] = useState(true);
  const [restDeductType, setRestDeductType] = useState('period'); // period | duration
  const [restPeriods, setRestPeriods] = useState([{ start: '12:00', end: '13:00' }]);
  const [clockMode, setClockMode] = useState('standard');
  const [minInterval, setMinInterval] = useState('unlimited');
  const [exceptionStats, setExceptionStats] = useState(false);
  const [isRulesExpanded, setIsRulesExpanded] = useState(true);
  const [showHolidayCalendar, setShowHolidayCalendar] = useState(false);
  const [mandatoryDates, setMandatoryDates] = useState<{date: string; time: string}[]>([]);
  const [optionalDates, setOptionalDates] = useState<{date: string; time: string}[]>([]);
  const [isMustPunchDateDialogOpen, setIsMustPunchDateDialogOpen] = useState(false);
  const [showNoNeedPunchDialog, setShowNoNeedPunchDialog] = useState(false);
  const [showWorkDurationPicker, setShowWorkDurationPicker] = useState(false);
  const workDurationRef = useRef<HTMLButtonElement>(null);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [startTimeAnchor, setStartTimeAnchor] = useState<HTMLElement | null>(null);
  const [endTimeAnchor, setEndTimeAnchor] = useState<HTMLElement | null>(null);
  const [restTimePickers, setRestTimePickers] = useState<{[key: string]: boolean}>({});
  const [restTimeAnchors, setRestTimeAnchors] = useState<{[key: string]: HTMLElement | null}>({});
  const [durationDeductions, setDurationDeductions] = useState([{ workDuration: '8小时', deduction: '1小时' }]);
  const [showDurationPickers, setShowDurationPickers] = useState<{[key: string]: boolean}>({});
  const durationPickerRefs = useRef<{[key: string]: HTMLButtonElement | null}>({});

  const days = [
    { key: 'monday', label: '周一' },
    { key: 'tuesday', label: '周二' },
    { key: 'wednesday', label: '周三' },
    { key: 'thursday', label: '周四' },
    { key: 'friday', label: '周五' },
    { key: 'saturday', label: '周六' },
    { key: 'sunday', label: '周日' },
  ];

  return (
    <div className="space-y-6 pt-2">
      {/* 工作日 */}
      <div>
        <div className="flex items-center gap-1 mb-3">
          <span className="text-sm font-medium text-gray-900">工作日</span>
          <Popover>
            <PopoverTrigger asChild>
              <button className="outline-none text-gray-400 group relative">
                <svg className="w-3.5 h-3.5" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="200" height="200" fill="currentColor">
                  <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z"></path>
                </svg>
                <div className="absolute left-[-8px] bottom-full mb-2 hidden group-hover:block w-max max-w-[300px] px-3 py-2 bg-black text-white text-xs rounded z-50 whitespace-normal text-left shadow-lg leading-relaxed">
                  请假时工作日以外的时间不计入请假时长
                  <div className="absolute left-[11px] top-full border-4 border-transparent border-t-black"></div>
                </div>
              </button>
            </PopoverTrigger>
          </Popover>
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-4">
            {days.map((day) => (
              <div key={day.key} className="flex items-center gap-2">
                <Checkbox 
                  id={`workday-${day.key}`}
                  checked={workdays[day.key as keyof typeof workdays]}
                  onCheckedChange={(checked) => 
                    handleWorkdaysChange(day.key, checked as boolean)
                  }
                />
                <label htmlFor={`workday-${day.key}`} className="text-sm text-gray-700 cursor-pointer">
                  {day.label}
                </label>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Checkbox 
                id="holiday-auto-rest" 
                checked={holidayRest}
                onCheckedChange={(checked) => setHolidayRest(checked as boolean)}
              />
              <label htmlFor="holiday-auto-rest" className="text-sm text-gray-700 cursor-pointer">
                节假日自动排休
              </label>
            </div>
            <Select defaultValue="mainland-china">
              <SelectTrigger className="w-[240px] h-8 text-sm border-gray-300 bg-white">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mainland-china">中国大陆法定节假日</SelectItem>
              </SelectContent>
            </Select>
            <button 
              className="text-sm text-[#1890FF] hover:underline"
              onClick={() => setShowHolidayCalendar(true)}
            >
              查看节假日日历
            </button>
            <HolidayCalendarDialog open={showHolidayCalendar} onOpenChange={setShowHolidayCalendar} />
            <MustPunchDateDialog
              open={isMustPunchDateDialogOpen}
              onOpenChange={setIsMustPunchDateDialogOpen}
              disabledDates={optionalDates.map(d => d.date)}
              onConfirm={(data) => {
                if (data.type === 'single' && data.shift) {
                  setMandatoryDates(prev => [
                     ...prev, 
                     { 
                       date: data.date, 
                       time: `${data.shift.name}：${data.shift.time}` 
                     }
                   ]);
                }
              }}
            />
            <NoNeedPunchDateDialog
              open={showNoNeedPunchDialog}
              onOpenChange={setShowNoNeedPunchDialog}
              disabledDates={mandatoryDates.map(d => d.date)}
              onConfirm={(data) => {
                if (data.type === 'single') {
                  setOptionalDates(prev => [
                     ...prev, 
                     { 
                       date: data.date, 
                       time: '休息' 
                     }
                   ]);
                } else {
                   setOptionalDates(prev => [
                     ...prev, 
                     { 
                       date: `${data.startDate} 至 ${data.endDate}`, 
                       time: '休息' 
                     }
                   ]);
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* 特殊日期 */}
      <div>
        <label className="block text-sm text-gray-900 mb-3">
          特殊日期
        </label>
        <div className="space-y-2">
          {/* 必须打卡的日期 */}
          <div>
            <Button 
              variant="outline" 
              className="w-full md:w-[220px] h-9 text-sm border-gray-300 rounded-[4px] bg-white hover:bg-gray-50 flex items-center justify-start px-3 gap-2 mb-2"
              onClick={() => {
                setIsMustPunchDateDialogOpen(true);
              }}
            >
              <Plus className="w-4 h-4 text-gray-400" />
              <span className="text-gray-900 font-normal">新增必须打卡的日期</span>
            </Button>
            {mandatoryDates.length > 0 && (
              <div className="border border-gray-200 rounded overflow-hidden mb-4">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-[#F6F6F6] border-b border-gray-200">
                    <tr>
                      <th className="px-3 py-2 text-left font-normal text-gray-600 w-[60px]">
                        <Checkbox />
                      </th>
                      <th className="px-3 py-2 text-left font-normal text-gray-600 w-[120px]">日期</th>
                      <th className="px-3 py-2 text-left font-normal text-gray-600 w-[270px]">考勤时间</th>
                      <th className="px-3 py-2 text-left font-normal text-gray-600 w-24">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {mandatoryDates.map((item, index) => (
                      <tr key={index}>
                        <td className="px-3 py-2">
                          <Checkbox />
                        </td>
                        <td className="px-3 py-2 text-gray-900">{item.date}</td>
                        <td className="px-3 py-2 text-gray-900">{item.time}</td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-3">
                            <button className="text-blue-600 hover:text-blue-700 text-[14px]">编辑</button>
                            <button className="text-blue-600 hover:text-blue-700">删除</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 无需打卡的日期 */}
          <div>
            <Button 
              variant="outline" 
              className="w-full md:w-[220px] h-9 text-sm border-gray-300 rounded-[4px] bg-white hover:bg-gray-50 flex items-center justify-start px-3 gap-2 mb-2"
              onClick={() => setShowNoNeedPunchDialog(true)}
            >
              <Plus className="w-4 h-4 text-gray-400" />
              <span className="text-gray-900 font-normal">新增无需打卡的日期</span>
            </Button>
            {optionalDates.length > 0 && (
              <div className="border border-gray-200 rounded overflow-hidden">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-[#F6F6F6] border-b border-gray-200">
                    <tr>
                      <th className="px-3 py-2 text-left font-normal text-gray-600 w-[60px]">
                        <Checkbox />
                      </th>
                      <th className="px-3 py-2 text-left font-normal text-gray-600 w-[120px]">日期</th>
                      <th className="px-3 py-2 text-left font-normal text-gray-600 w-[270px]">考勤时间</th>
                      <th className="px-3 py-2 text-left font-normal text-gray-600 w-[100px]">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {optionalDates.map((item, index) => (
                      <tr key={index}>
                        <td className="px-3 py-2">
                          <Checkbox />
                        </td>
                        <td className="px-3 py-2 text-gray-900">{item.date}</td>
                        <td className="px-3 py-2 text-gray-900">{item.time}</td>
                        <td className="px-3 py-2">
                          <button className="text-blue-600 hover:text-blue-700 text-[14px]">删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 工作时长 */}
      <div>
        <div className="flex items-center gap-1 mb-3">
          <span className="text-sm font-medium text-gray-900">工作时长</span>
          <button className="outline-none text-gray-400 group relative">
            <svg className="w-3.5 h-3.5" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="200" height="200" fill="currentColor">
              <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z"></path>
            </svg>
            <div className="absolute left-[-8px] bottom-full mb-2 hidden group-hover:block w-max max-w-[300px] px-3 py-2 bg-black text-white text-xs rounded z-50 whitespace-normal text-left shadow-lg leading-relaxed">
              超过工作时长的部分参与加班计算
              <div className="absolute left-[11px] top-full border-4 border-transparent border-t-black"></div>
            </div>
          </button>
        </div>
        <button
          ref={workDurationRef}
          className="w-[120px] h-8 text-sm border border-gray-300 bg-white rounded px-3 flex items-center justify-between outline-none focus:border-[#1890FF]"
          onClick={() => setShowWorkDurationPicker(true)}
        >
          <span className="text-gray-900">
            {workDuration.includes('小时') ? workDuration : `${workDuration}小时`}
          </span>
          <ChevronDown className="w-4 h-4 text-gray-400 opacity-50" />
        </button>
        {showWorkDurationPicker && (
          <HourMinuteCascader
            value={workDuration.includes('小时') ? workDuration : `${workDuration}小时`}
            onChange={(val) => setWorkDuration(val)}
            onClose={() => setShowWorkDurationPicker(false)}
            position={{ top: 0, left: 0 }}
            buttonRef={workDurationRef}
            hideNotSet={true}
          />
        )}
      </div>

      {/* 打卡时间范围 */}
      <div>
        <div className="flex items-center gap-1 mb-3">
          <span className="text-sm font-medium text-gray-900">打卡时间范围</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <div
              className="w-[100px] h-8 border border-gray-300 rounded px-2 text-sm flex items-center justify-center cursor-pointer bg-white hover:border-[#1890FF]"
              onClick={(e) => {
                setStartTimeAnchor(e.currentTarget);
                setShowStartTimePicker(true);
              }}
            >
              {startTime}
            </div>
            <Clock className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-2.5 pointer-events-none" />
            <TimePickerPopover
              isOpen={showStartTimePicker}
              onClose={() => setShowStartTimePicker(false)}
              value={startTime}
              onChange={setStartTime}
              anchorEl={startTimeAnchor}
            />
          </div>
          <span className="text-gray-400">-</span>
          <div className="relative">
            <div
              className="w-[100px] h-8 border border-gray-300 rounded px-2 text-sm flex items-center justify-center cursor-pointer bg-white hover:border-[#1890FF]"
              onClick={(e) => {
                setEndTimeAnchor(e.currentTarget);
                setShowEndTimePicker(true);
              }}
            >
              {endTime}
            </div>
            <Clock className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-2.5 pointer-events-none" />
            <TimePickerPopover
              isOpen={showEndTimePicker}
              onClose={() => setShowEndTimePicker(false)}
              value={endTime}
              onChange={setEndTime}
              anchorEl={endTimeAnchor}
            />
          </div>
          {endTime < startTime && (
            <span className="text-xs text-[#ff4d4f] border border-[#ff4d4f] bg-[#fff1f0] px-1 rounded transform scale-90 origin-left">次日</span>
          )}
        </div>
      </div>

      {/* 休息时间 */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm font-medium text-gray-900">休息时间</span>
          <Switch 
            checked={restTimeEnabled}
            onCheckedChange={setRestTimeEnabled}
            className="data-[state=checked]:bg-[#1890FF]"
          />
        </div>
        
        {restTimeEnabled && (
          <div className="pl-0 space-y-4">
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="restDeductType"
                  value="period"
                  checked={restDeductType === 'period'}
                  onChange={() => setRestDeductType('period')}
                  className="w-4 h-4 text-[#1890FF] border-gray-300 focus:ring-0 cursor-pointer"
                />
                <span className="text-sm text-gray-900">按休息时段扣除</span>
              </label>
              
              {restDeductType === 'period' && (
                <div className="flex flex-col gap-2 pl-6">
                  {restPeriods.map((period, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="text-sm text-gray-700">休息开始</span>
                      <div className="relative">
                        <div
                          className="w-[100px] h-8 border border-gray-300 rounded px-2 text-sm flex items-center justify-center cursor-pointer bg-white hover:border-[#1890FF]"
                          onClick={(e) => {
                            setRestTimeAnchors({...restTimeAnchors, [`start-${index}`]: e.currentTarget});
                            setRestTimePickers({...restTimePickers, [`start-${index}`]: true});
                          }}
                        >
                          {period.start}
                        </div>
                        <Clock className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-2.5 pointer-events-none" />
                        <TimePickerPopover
                          isOpen={restTimePickers[`start-${index}`] || false}
                          onClose={() => setRestTimePickers({...restTimePickers, [`start-${index}`]: false})}
                          value={period.start}
                          onChange={(value) => {
                            const newPeriods = [...restPeriods];
                            newPeriods[index].start = value;
                            setRestPeriods(newPeriods);
                          }}
                          anchorEl={restTimeAnchors[`start-${index}`]}
                        />
                      </div>
                      
                      <span className="text-sm text-gray-700 ml-4">休息结束</span>
                      <div className="relative">
                        <div
                          className="w-[100px] h-8 border border-gray-300 rounded px-2 text-sm flex items-center justify-center cursor-pointer bg-white hover:border-[#1890FF]"
                          onClick={(e) => {
                            setRestTimeAnchors({...restTimeAnchors, [`end-${index}`]: e.currentTarget});
                            setRestTimePickers({...restTimePickers, [`end-${index}`]: true});
                          }}
                        >
                          {period.end}
                        </div>
                        <Clock className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-2.5 pointer-events-none" />
                        <TimePickerPopover
                          isOpen={restTimePickers[`end-${index}`] || false}
                          onClose={() => setRestTimePickers({...restTimePickers, [`end-${index}`]: false})}
                          value={period.end}
                          onChange={(value) => {
                            const newPeriods = [...restPeriods];
                            newPeriods[index].end = value;
                            setRestPeriods(newPeriods);
                          }}
                          anchorEl={restTimeAnchors[`end-${index}`]}
                        />
                      </div>
                      
                      <div className="relative group flex items-center ml-2">
                        <button
                          onClick={() => {
                            if (restPeriods.length > 1) {
                              const newPeriods = restPeriods.filter((_, i) => i !== index);
                              setRestPeriods(newPeriods);
                            }
                          }}
                          disabled={restPeriods.length <= 1}
                          className={`hover:text-gray-600 ${restPeriods.length <= 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-400'}`}
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                        {restPeriods.length <= 1 && (
                          <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block px-2 py-1.5 bg-black text-white text-xs rounded z-50 whitespace-nowrap shadow-lg">
                            至少需要保留一个休息时段
                            <div className="absolute left-1/2 -translate-x-1/2 top-full border-4 border-transparent border-t-black"></div>
                          </div>
                        )}
                      </div>
                      
                      <button
                        onClick={() => {
                          const newPeriods = [...restPeriods];
                          newPeriods.splice(index + 1, 0, { start: '12:00', end: '13:00' });
                          setRestPeriods(newPeriods);
                        }}
                        className="text-[#1890FF] hover:text-blue-600"
                      >
                        <PlusCircle className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="restDeductType"
                value="duration"
                checked={restDeductType === 'duration'}
                onChange={() => setRestDeductType('duration')}
                className="w-4 h-4 text-[#1890FF] border-gray-300 focus:ring-0 cursor-pointer"
              />
              <span className="text-sm text-gray-900">按工作时长扣除</span>
            </label>

            {restDeductType === 'duration' && (
              <div className="pl-6 space-y-3">
                {durationDeductions.map((deduction, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="text-sm text-gray-700">工作时长</span>
                    <div className="relative">
                      <button
                        ref={el => durationPickerRefs.current[`workDuration-${index}`] = el}
                        className="w-[100px] h-8 text-sm border border-gray-300 bg-white rounded px-3 flex items-center justify-between outline-none focus:border-[#1890FF]"
                        onClick={() => setShowDurationPickers({...showDurationPickers, [`workDuration-${index}`]: true})}
                      >
                        <span className="text-gray-900">
                          {deduction.workDuration.includes('小时') ? deduction.workDuration : `${deduction.workDuration}小时`}
                        </span>
                        <ChevronDown className="w-4 h-4 text-gray-400 opacity-50" />
                      </button>
                      {showDurationPickers[`workDuration-${index}`] && durationPickerRefs.current[`workDuration-${index}`] && (
                        <HourMinuteCascader
                          value={deduction.workDuration.includes('小时') ? deduction.workDuration : `${deduction.workDuration}小时`}
                          onChange={(val) => {
                            const newDeductions = [...durationDeductions];
                            newDeductions[index].workDuration = val;
                            setDurationDeductions(newDeductions);
                          }}
                          onClose={() => setShowDurationPickers({...showDurationPickers, [`workDuration-${index}`]: false})}
                          position={{ top: 0, left: 0 }}
                          buttonRef={{current: durationPickerRefs.current[`workDuration-${index}`]}}
                          hideNotSet={true}
                        />
                      )}
                    </div>
                    <span className="text-sm text-gray-700">扣除</span>
                    <div className="relative">
                      <button
                        ref={el => durationPickerRefs.current[`deduction-${index}`] = el}
                        className="w-[100px] h-8 text-sm border border-gray-300 bg-white rounded px-3 flex items-center justify-between outline-none focus:border-[#1890FF]"
                        onClick={() => setShowDurationPickers({...showDurationPickers, [`deduction-${index}`]: true})}
                      >
                        <span className="text-gray-900">
                          {deduction.deduction.includes('小时') ? deduction.deduction : `${deduction.deduction}小时`}
                        </span>
                        <ChevronDown className="w-4 h-4 text-gray-400 opacity-50" />
                      </button>
                      {showDurationPickers[`deduction-${index}`] && durationPickerRefs.current[`deduction-${index}`] && (
                        <HourMinuteCascader
                          value={deduction.deduction.includes('小时') ? deduction.deduction : `${deduction.deduction}小时`}
                          onChange={(val) => {
                            const newDeductions = [...durationDeductions];
                            newDeductions[index].deduction = val;
                            setDurationDeductions(newDeductions);
                          }}
                          onClose={() => setShowDurationPickers({...showDurationPickers, [`deduction-${index}`]: false})}
                          position={{ top: 0, left: 0 }}
                          buttonRef={{current: durationPickerRefs.current[`deduction-${index}`]}}
                          hideNotSet={true}
                        />
                      )}
                    </div>
                    <div className="relative group flex items-center ml-2">
                      <button
                        onClick={() => {
                          if (durationDeductions.length > 1) {
                            const newDeductions = durationDeductions.filter((_, i) => i !== index);
                            setDurationDeductions(newDeductions);
                          }
                        }}
                        disabled={durationDeductions.length <= 1}
                        className={`hover:text-gray-600 ${durationDeductions.length <= 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-400'}`}
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                      {durationDeductions.length <= 1 && (
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block px-2 py-1.5 bg-black text-white text-xs rounded z-50 whitespace-nowrap shadow-lg">
                          至少需要保留一个扣除项
                          <div className="absolute left-1/2 -translate-x-1/2 top-full border-4 border-transparent border-t-black"></div>
                        </div>
                      )}
                    </div>
                    
                    <button
                      onClick={() => {
                        const newDeductions = [...durationDeductions];
                        newDeductions.splice(index + 1, 0, { workDuration: '8小时', deduction: '1小时' });
                        setDurationDeductions(newDeductions);
                      }}
                      className="text-[#1890FF] hover:text-blue-600"
                    >
                      <PlusCircle className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 打卡规则 */}
      <div>
        <button 
          className="flex items-center gap-1 text-sm font-medium text-gray-900 hover:text-[#1890FF] mb-4"
          onClick={() => setIsRulesExpanded(!isRulesExpanded)}
        >
          <span>打卡规则</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${isRulesExpanded ? 'rotate-180' : ''}`} />
        </button>

        {isRulesExpanded && (
          <div className="bg-[rgb(241,242,243)] rounded p-4 space-y-5">
            <div>
              <div className="text-sm text-gray-900 mb-2">打卡模式</div>
              <div className="space-y-3">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="clockMode"
                    value="standard"
                    checked={clockMode === 'standard'}
                    onChange={() => setClockMode('standard')}
                    className="mt-1 w-4 h-4 text-[#1890FF] border-gray-300 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <div className="text-sm text-gray-900">标准打卡模式</div>
                    <div className="text-xs text-gray-500 mt-0.5">第1次打卡是上班，第2次卡是下班，后续更新下班打卡</div>
                  </div>
                </label>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="clockMode"
                    value="strict"
                    checked={clockMode === 'strict'}
                    onChange={() => setClockMode('strict')}
                    className="mt-1 w-4 h-4 text-[#1890FF] border-gray-300 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <div className="text-sm text-gray-900">严格打卡模式</div>
                    <div className="text-xs text-gray-500 mt-0.5">第1次打卡是上班，第2次打卡是下班，第3次打卡是上班，依次交替</div>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-900 mb-2">最小打卡间隔</div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-900">上班打卡</span>
                <Select value={minInterval} onValueChange={setMinInterval}>
                  <SelectTrigger className="w-[100px] h-8 text-sm border-gray-300 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unlimited">不限</SelectItem>
                    <SelectItem value="5">5分钟</SelectItem>
                    <SelectItem value="10">10分钟</SelectItem>
                    <SelectItem value="30">30分钟</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-sm text-gray-900">后可打下班卡</span>
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-900 mb-2">异常结果统计</div>
              <div className="flex items-center gap-2">
                <Checkbox 
                  id="exception-stats" 
                  checked={exceptionStats}
                  onCheckedChange={(checked) => setExceptionStats(checked as boolean)}
                  className="bg-white"
                />
                <label htmlFor="exception-stats" className="text-sm text-gray-700 cursor-pointer">
                  工作日没打卡记为缺卡
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}