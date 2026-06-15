import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../ui/dialog';
import { useState } from 'react';
import { HelpCircle, Info, ChevronLeft } from 'lucide-react';
import { Button } from '../../ui/button';
import { Checkbox } from '../../ui/checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../ui/popover';
import { SelectShiftModal, Shift } from './SelectShiftModal';
import { CustomMatchTimeBody } from './CustomMatchTimeDrawer';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../../ui/hover-card';
import { Input } from '../../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { toast } from 'sonner';
import helpImage from 'figma:asset/e0cf51d20e2f5de33513c926fd3f48f90c372a62.png';
import autoMatchClockInImg from 'figma:asset/983290a86202fe6eacd5452be76f9743513590e3.png';
import bestMatchImg from 'figma:asset/ee17999580504540b5b5facd12dac3707fbb88fe.png';

const TAG_COLORS = [
  'rgb(49, 126, 208)', 'rgb(185, 99, 211)', 'rgb(90, 200, 250)',
  'rgb(236, 69, 137)', 'rgb(0, 166, 146)', 'rgb(244, 200, 0)',
  'rgb(111, 146, 0)', 'rgb(0, 126, 153)', 'rgb(56, 103, 235)',
  'rgb(255, 117, 90)'
];

export interface AutoMatchSettingsProps {
  hideAutoMatchConfig?: boolean;
  selectedShifts?: Shift[];
  onShiftsChange?: (shifts: Shift[]) => void;
  allowChooseShift?: boolean;
  onAllowChooseShiftChange?: (allow: boolean) => void;
  allowClockIn?: boolean;
  onAllowClockInChange?: (allow: boolean) => void;
}

export function AutoMatchSettings({ 
  hideAutoMatchConfig = false,
  selectedShifts: propSelectedShifts,
  onShiftsChange,
  allowChooseShift: propAllowChooseShift,
  onAllowChooseShiftChange,
  allowClockIn: propAllowClockIn,
  onAllowClockInChange
}: AutoMatchSettingsProps) {
  // Internal state for uncontrolled mode
  const [internalSelectedShifts, setInternalSelectedShifts] = useState<Shift[]>([]);
  const [internalAllowChooseShift, setInternalAllowChooseShift] = useState(true);
  const [internalAllowClockIn, setInternalAllowClockIn] = useState(true);

  // Use props if available, otherwise internal state
  const selectedShifts = propSelectedShifts !== undefined ? propSelectedShifts : internalSelectedShifts;
  const allowChooseShift = propAllowChooseShift !== undefined ? propAllowChooseShift : internalAllowChooseShift;
  const allowClockIn = propAllowClockIn !== undefined ? propAllowClockIn : internalAllowClockIn;

  const handleShiftsChange = (shifts: Shift[]) => {
    if (onShiftsChange) {
      onShiftsChange(shifts);
    } else {
      setInternalSelectedShifts(shifts);
    }
  };

  const handleAllowChooseShiftChange = (checked: boolean) => {
    if (onAllowChooseShiftChange) {
      onAllowChooseShiftChange(checked);
    } else {
      setInternalAllowChooseShift(checked);
    }
  };

  const handleAllowClockInChange = (checked: boolean) => {
    if (onAllowClockInChange) {
      onAllowClockInChange(checked);
    } else {
      setInternalAllowClockIn(checked);
    }
  };

  const [matchRule, setMatchRule] = useState('clock-in'); // 'clock-in' | 'best-match'
  const [view, setView] = useState<'main' | 'customMatch'>('main');
  const [showSelectShiftModal, setShowSelectShiftModal] = useState(false);
  
  // 排班周期弹窗状态
  const [showScheduleCycleModal, setShowScheduleCycleModal] = useState(false);
  const [cycleName, setCycleName] = useState('');
  const [cycleDays, setCycleDays] = useState<number | string>(2);
  const [cycleShifts, setCycleShifts] = useState<Record<number, string>>({});
  
  interface ScheduleCycle {
    id: string;
    name: string;
    days: number;
    shifts: Record<number, string>;
  }
  const [scheduleCycles, setScheduleCycles] = useState<ScheduleCycle[]>([
    // Example data to match the screenshot provided by user initially if they want to see it immediately
    // { id: '1', name: '周期1', days: 2, shifts: { 1: '1', 2: '1' } } 
  ]);

  const getShiftName = (shiftId: string) => {
    if (shiftId === 'rest') return '休';
    const shift = selectedShifts.find(s => s.id === shiftId);
    return shift ? shift.name : '';
  };

  const getCycleShiftsString = (cycle: ScheduleCycle) => {
    return Array.from({ length: cycle.days }, (_, i) => i + 1)
      .map(day => getShiftName(cycle.shifts[day] || 'rest') || '休')
      .join('-');
  };

  const getCycleCount = () => {
    const count = typeof cycleDays === 'string' ? parseInt(cycleDays) : cycleDays;
    return isNaN(count) ? 0 : count;
  };

  if (view === 'customMatch') {
    return (
       <div 
         className="absolute inset-0 bg-white flex flex-col z-50" 
       >
         {/* Fixed Header */}
         <div className="flex-shrink-0 bg-white sticky top-0 z-10">
            <div className="flex items-center gap-3 px-6 py-4">
              <button 
                onClick={() => setView('main')} 
                className="text-muted-foreground hover:text-foreground cursor-pointer -ml-[7px]"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h1 style={{ fontSize: '16px', fontWeight: 'bold', marginLeft: '-5px' }}>自定义对班时段</h1>
            </div>
            <div className="h-px bg-border"></div>
         </div>

         {/* Scrollable Content */}
         <div className="flex-1 overflow-auto bg-[rgb(255,255,255)]">
            <div className="w-full p-6 pb-24">
              <CustomMatchTimeBody shifts={selectedShifts} />
            </div>
         </div>

         {/* Fixed Action Buttons */}
         <div className="flex-shrink-0 bg-white border-t border-border px-6 py-4">
            <div className="max-w-4xl flex items-center gap-3">
              <Button 
                onClick={() => setView('main')} 
                className="px-5 py-2 shadow-sm"
              >
                保存
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setView('main')} 
                className="px-5 py-2 shadow-sm"
              >
                取消
              </Button>
            </div>
         </div>
       </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 考勤班次 */}
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-gray-900">考勤班次</label>
        {selectedShifts.length > 0 ? (
          <div 
            className="w-[545px] min-h-[34px] max-h-[100px] border border-[#E5E5E5] rounded-[4px] p-1 flex flex-wrap gap-x-2 gap-y-1 overflow-y-auto cursor-pointer bg-white transition-colors hover:border-[#1890FF]"
            onClick={() => setShowSelectShiftModal(true)}
          >
            {selectedShifts.map((shift, index) => (
              <span 
                key={shift.id}
                className="h-[24px] flex items-center px-3 text-sm text-white rounded" 
                style={{ backgroundColor: TAG_COLORS[index % TAG_COLORS.length] }}
              >
                {shift.name}: {shift.time}
              </span>
            ))}
          </div>
        ) : (
          <Button 
            variant="outline" 
            className="w-[88px] h-[32px] rounded-[5px] text-black bg-white border-[#E5E5E5] hover:bg-gray-50 font-normal p-0"
            onClick={() => setShowSelectShiftModal(true)}
          >
            选择班次
          </Button>
        )}
      </div>

      {/* 未排班打卡规则 */}
      <div className="space-y-3">
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-gray-900">未排班打卡规则</span>
          <HoverCard>
            <HoverCardTrigger asChild>
              <button className="flex items-center outline-none cursor-pointer">
                <svg className="w-4 h-4 text-gray-400" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="200" height="200">
                  <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" fill="currentColor"></path>
                </svg>
              </button>
            </HoverCardTrigger>
            <HoverCardContent className="w-[400px] p-4 bg-white shadow-lg">
              <div className="space-y-2">
                <div className="text-black text-sm font-medium">如何设置员工在未排班时打卡？</div>
                <img src={helpImage} alt="操作说明" className="w-full h-auto border rounded-sm" />
              </div>
            </HoverCardContent>
          </HoverCard>
        </div>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="allow-choose-shift" 
              checked={allowChooseShift}
              onCheckedChange={(checked) => handleAllowChooseShiftChange(checked as boolean)}
            />
            <label
              htmlFor="allow-choose-shift"
              className="text-sm text-gray-700 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              未排班时，员工可选择班次打卡
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="allow-clock-in" 
              checked={allowClockIn}
              onCheckedChange={(checked) => handleAllowClockInChange(checked as boolean)}
            />
            <label
              htmlFor="allow-clock-in"
              className="text-sm text-gray-700 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              未排班时，员工可打卡
            </label>
          </div>
        </div>
      </div>

      {/* 自动对班设置 */}
      {!hideAutoMatchConfig && (
        <div className="space-y-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium text-gray-900">自动对班设置</span>
              <span className="text-xs text-gray-500 text-[14px]">结果将于次日9:00通过工作通知推送给考勤组负责人</span>
            </div>
          </div>
          
          <div className="space-y-3">
            {/* Option 1 */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="matchRule"
                  value="clock-in"
                  checked={matchRule === 'clock-in'}
                  onChange={(e) => setMatchRule(e.target.value)}
                  className="w-4 h-4 text-[#1890FF] border-gray-300 focus:ring-0 cursor-pointer"
                />
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-900">根据上班打卡时间匹配班次</span>
                  <HoverCard>
                    <HoverCardTrigger asChild>
                      <button className="flex items-center outline-none cursor-pointer">
                        <svg className="w-4 h-4 text-gray-400" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="200" height="200">
                          <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" fill="currentColor"></path>
                        </svg>
                      </button>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-[400px] p-4 bg-white shadow-lg">
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <div className="text-black text-sm font-medium">根据员工第1次上班打卡匹配班次，适用于倒班、跨天班</div>
                          <p className="text-xs text-gray-500 leading-relaxed">
                            例：考勤组内有白班 8:00-20:00、夜班 20:00-次日8:00，自动对班时段设置为上班前2小时，则员工06:00-08:00上班打卡的自动对班结果为白班，18:00-20:00上班打卡的自动对班结果为夜班
                          </p>
                        </div>
                        <img src={autoMatchClockInImg} alt="自动对班说明" className="w-full h-auto border rounded-sm" />
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                </div>
              </label>
              
              {matchRule === 'clock-in' && (
                <div className="ml-6 mt-2 p-3 bg-gray-5 rounded border border-dashed border-gray-200 bg-[rgb(246,246,246)]">
                  <div className="text-sm text-gray-900">
                    自定义对班时段: <button className="text-[#1890FF] hover:underline text-[14px] cursor-pointer" onClick={() => setView('customMatch')}>去设置</button>
                  </div>
                </div>
              )}
            </div>

            {/* Option 2 */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="matchRule"
                  value="best-match"
                  checked={matchRule === 'best-match'}
                  onChange={(e) => setMatchRule(e.target.value)}
                  className="w-4 h-4 text-[#1890FF] border-gray-300 focus:ring-0 cursor-pointer"
                />
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-900">根据上班和下班打卡时间匹配最佳班次</span>
                  <HoverCard>
                    <HoverCardTrigger asChild>
                      <button className="flex items-center outline-none cursor-pointer">
                        <svg className="w-4 h-4 text-gray-400" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="200" height="200">
                          <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" fill="currentColor"></path>
                        </svg>
                      </button>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-[400px] p-4 bg-white shadow-lg">
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <div className="text-black text-sm font-medium">根据员工第1次和最后1次打卡匹配班次，适用于上班时间相同的非跨天班</div>
                          <p className="text-xs text-gray-500 leading-relaxed">
                            例：考勤组内有长白班：8:00-20:00、普通白班：8:00-17:00，员工当天打卡时间为7:50和18:30，则自动对班结果为普通白班
                          </p>
                        </div>
                        <img src={bestMatchImg} alt="最佳班次说明" className="w-full h-auto border rounded-sm" />
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* 排班周期 */}
      <div className="space-y-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-900">排班周期</span>
            <span className="text-xs text-gray-500">排班周期适用于大小周、做一休一、三班倒等规律性排班</span>
          </div>
        </div>
        
        {scheduleCycles.length > 0 && (
          <div className="rounded border border-[#EBEBEB] overflow-hidden mb-2">
            <table className="w-full text-left border-collapse table-auto">
              <colgroup>
                <col style={{ width: '90px' }} />
                <col style={{ width: '249px' }} />
                <col style={{ width: '90px' }} />
                <col style={{ width: '116px' }} />
              </colgroup>
              <thead className="bg-[#F4F6F9]">
                <tr>
                  <th className="px-4 py-3 text-[14px] font-medium text-gray-600 border-b border-[#EBEBEB]">周期名称</th>
                  <th className="px-4 py-3 text-[14px] font-medium text-gray-600 border-b border-[#EBEBEB]">周期班次</th>
                  <th className="px-4 py-3 text-[14px] font-medium text-gray-600 border-b border-[#EBEBEB]">周期天数</th>
                  <th className="px-4 py-3 text-[14px] font-medium text-gray-600 border-b border-[#EBEBEB]">操作</th>
                </tr>
              </thead>
              <tbody>
                {scheduleCycles.map((cycle) => (
                  <tr key={cycle.id} className="hover:bg-gray-50 border-b last:border-0 border-[#EBEBEB]">
                    <td className="px-4 py-3 text-[14px] text-gray-900">{cycle.name}</td>
                    <td className="px-4 py-3 text-[14px] text-gray-900">
                      <span className="inline-block px-1 rounded">{getCycleShiftsString(cycle)}</span>
                    </td>
                    <td className="px-4 py-3 text-[14px] text-gray-900">{cycle.days}</td>
                    <td className="px-4 py-3 text-[14px]">
                      <div className="flex gap-3">
                        <button className="text-[#1890FF] hover:underline cursor-pointer text-[14px]">编辑</button>
                        <button 
                          className="text-[#1890FF] hover:underline cursor-pointer text-[14px]"
                          onClick={() => {
                            setScheduleCycles(scheduleCycles.filter(c => c.id !== cycle.id));
                          }}
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Button variant="outline" className="h-8 text-sm px-3 rounded-[5px]" onClick={() => setShowScheduleCycleModal(true)}>
          新增排班周期
        </Button>
      </div>

      <SelectShiftModal 
        open={showSelectShiftModal} 
        onOpenChange={setShowSelectShiftModal} 
        selectedShiftIds={selectedShifts.map(s => s.id)}
        onSelectShift={handleShiftsChange}
      />

      {/* 新增排班周期弹窗 */}
      <Dialog open={showScheduleCycleModal} onOpenChange={setShowScheduleCycleModal}>
        <DialogContent className="w-[480px] max-w-[480px] p-0 gap-0">
          <DialogHeader className="px-6 h-[55px] flex flex-row items-center gap-0 text-left">
            <DialogTitle className="text-base text-left">新增排班周期</DialogTitle>
            <DialogDescription className="sr-only">
              新增排班周期设置
            </DialogDescription>
          </DialogHeader>
          
          <div className="px-6 py-6 space-y-5 border-t border-b border-[#E5E5E5] h-[350px] overflow-y-auto">
            {/* 周期名称 */}
            <div className="space-y-2">
              <label className="text-sm text-gray-900 font-medium">周期名称</label>
              <div className="relative w-[240px]">
                <Input
                  placeholder="请输入"
                  maxLength={30}
                  value={cycleName}
                  onChange={(e) => setCycleName(e.target.value)}
                  className="pr-16 h-9 bg-white border-gray-300"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">
                  <span className={cycleName.length > 0 ? 'text-gray-900' : ''}>{cycleName.length}</span>
                  <span>/30</span>
                </div>
              </div>
            </div>

            {/* 周期天数 */}
            <div className="space-y-2">
              <label className="text-sm text-gray-900 font-medium">周期天数</label>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <span>以</span>
                <input
                  type="number"
                  min={2}
                  max={31}
                  value={cycleDays}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '') {
                      setCycleDays('');
                      return;
                    }
                    const inputVal = parseInt(val);
                    if (isNaN(inputVal)) return;
                    
                    if (inputVal > 31) {
                      toast.error('最大周期天数为31天');
                      setCycleDays(31);
                      return;
                    }
                    setCycleDays(inputVal);
                  }}
                  onBlur={(e) => {
                    const val = e.target.value;
                    const inputVal = parseInt(val);
                    if (val === '' || isNaN(inputVal) || inputVal < 2) {
                      toast.error('最小周期天数为2天');
                      setCycleDays(2);
                    }
                  }}
                  className="w-20 h-9 border border-gray-300 bg-white rounded-md px-3 text-center focus:border-ring focus:ring-[3px] focus:ring-ring/50 outline-none"
                />
                <span>天为周期进行循环，最大周期天数为31天</span>
              </div>
            </div>

            {/* 设置班次 */}
            <div className="space-y-2">
              <label className="text-sm text-gray-900 font-medium">设置班次</label>
              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-2">
                {Array.from({ length: getCycleCount() }, (_, i) => i + 1).map((day) => (
                  <div key={day} className="flex items-center gap-3">
                    <label className="text-sm text-gray-700 w-[50px] shrink-0 text-right">第{day}天:</label>
                    <Select
                      value={cycleShifts[day] || ''}
                      onValueChange={(value) => {
                        setCycleShifts((prev) => ({ ...prev, [day]: value }));
                      }}
                    >
                      <SelectTrigger className="w-[300px] h-9 bg-white border-gray-300">
                        <SelectValue placeholder="请选择班次" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rest">休息</SelectItem>
                        {selectedShifts.map((shift) => (
                          <SelectItem key={shift.id} value={shift.id}>
                            {shift.name} {shift.time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="px-6 h-[53px] flex-shrink-0 sm:justify-between items-center py-0 gap-0">
            <span className="text-xs text-gray-500">设置后在排班管理页面，点击单元格进行排班</span>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowScheduleCycleModal(false)}
                className="px-4 rounded-[4px]"
              >
                取消
              </Button>
              <Button 
                onClick={() => {
                  if (!cycleName.trim()) {
                    toast.error('请输入周期名称');
                    return;
                  }
                  
                  const newCycle: ScheduleCycle = {
                    id: Math.random().toString(36).substring(7),
                    name: cycleName,
                    days: typeof cycleDays === 'number' ? cycleDays : parseInt(cycleDays as string) || 2,
                    shifts: cycleShifts
                  };
                  
                  setScheduleCycles([...scheduleCycles, newCycle]);
                  setShowScheduleCycleModal(false);
                  
                  // Reset form
                  setCycleName('');
                  setCycleDays(2);
                  setCycleShifts({});
                  
                  toast.success('排班周期已保存');
                }}
                className="px-4 rounded-[4px]"
              >
                确定
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}