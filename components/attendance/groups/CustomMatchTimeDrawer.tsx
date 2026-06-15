import React, { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { cn } from '../../ui/utils';
import { StandardDrawer } from '../../shared/StandardDrawer';
import { Checkbox } from '../../ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Shift } from './SelectShiftModal';
import { TimeDurationPicker } from './TimeDurationPicker';

interface CustomMatchTimeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shifts: Shift[];
}

const TAG_COLORS = [
  'rgb(49, 126, 208)', 'rgb(185, 99, 211)', 'rgb(90, 200, 250)',
  'rgb(236, 69, 137)', 'rgb(0, 166, 146)', 'rgb(244, 200, 0)',
  'rgb(111, 146, 0)', 'rgb(0, 126, 153)', 'rgb(56, 103, 235)',
  'rgb(255, 117, 90)'
];

export function CustomMatchTimeBody({ shifts }: { shifts: Shift[] }) {
  const [showAlert, setShowAlert] = useState(true);
  const [checkedShifts, setCheckedShifts] = useState<Set<string>>(() => new Set(shifts.map(s => s.id)));

  const handleCheckChange = (id: string, checked: boolean) => {
    const newSet = new Set(checkedShifts);
    if (checked) {
      newSet.add(id);
    } else {
      newSet.delete(id);
    }
    setCheckedShifts(newSet);
  };

  return (
    <>
          {showAlert && (
            <div className="mb-4 bg-[rgb(246,246,246)] p-4 rounded-sm relative shadow-sm w-[560px] h-[108px]">
               <div className="flex justify-between items-start mb-2">
                   <span className="text-sm font-medium text-gray-900">对班时段如何设置?</span>
                   <button 
                     className="text-gray-400 hover:text-gray-600 outline-none"
                     onClick={() => setShowAlert(false)}
                   >
                      <X className="w-3.5 h-3.5" />
                   </button>
               </div>
               <p className="text-xs text-gray-500 leading-relaxed">
                 例：班次白班的上下班时间为08:00-17:00，自动对班时段设置为上班前2小时，则员工在06:00-08:00之间有打卡记录时，该员工当天的自动对班结果为白班
               </p>
            </div>
          )}

          <div className="space-y-3">
            {shifts.length > 0 ? shifts.map((shift, index) => (
              <div key={shift.id} className="w-[560px] h-[134px] bg-white border border-gray-200 rounded-[4px] shadow-sm flex flex-col">
                <div className="flex items-center justify-between px-4 h-[47px] border-b border-gray-200 bg-[rgb(246,246,246)] shrink-0">
                   <div className="flex items-center gap-2">
                      <span 
                        className="w-1 h-3 rounded-[1px]" 
                        style={{ backgroundColor: TAG_COLORS[index % TAG_COLORS.length] }}
                      />
                      <span className="font-medium text-sm text-gray-900 text-[12px]">{shift.name}</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <Checkbox 
                        id={`check-${shift.id}`} 
                        checked={checkedShifts.has(shift.id)}
                        onCheckedChange={(checked) => handleCheckChange(shift.id, checked as boolean)}
                        className="w-4 h-4 border-gray-300 text-blue-600 data-[state=checked]:bg-[#1890FF] data-[state=checked]:border-[#1890FF]" 
                      />
                      <label htmlFor={`check-${shift.id}`} className="text-sm text-gray-600 cursor-pointer select-none text-[12px]">参与自动对班</label>
                   </div>
                </div>

                <div className="px-4 h-[85px] flex flex-col justify-center gap-2 bg-[rgb(246,246,246)] shrink-0">
                   <div className="flex text-sm items-center">
                      <span className="text-gray-500 w-24 shrink-0 text-[12px]">上下班时间段</span>
                      <span className="text-gray-900 font-mono text-[12px]">{shift.time}</span>
                   </div>
                   
                   <div className="flex text-sm items-center">
                      <span className="text-gray-500 w-24 shrink-0 text-[12px]">自动对班时段</span>
                      <div className="flex items-center gap-2 text-gray-900 flex-nowrap">
                         <div className="flex items-center gap-2">
                            <span className="text-gray-600 text-[12px]">第1次上班前</span>
                            <TimeDurationPicker defaultValue={120} disabled={!checkedShifts.has(shift.id)} />
                         </div>
                         
                         <span className="text-gray-400 mx-2">
                             <ArrowRight className="w-3.5 h-3.5" />
                         </span>
                         
                         <div className="flex items-center gap-2">
                            <span className="text-gray-600 text-[12px]">第1次上班后</span>
                            <TimeDurationPicker defaultValue={0} disabled={!checkedShifts.has(shift.id)} />
                         </div>
                      </div>
                   </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-10 text-gray-400 text-sm">
                暂无选择的班次，请先选择考勤班次
              </div>
            )}
          </div>
    </>
  );
}

export function CustomMatchTimeDrawer({ open, onOpenChange, shifts }: CustomMatchTimeDrawerProps) {
  return (
    <StandardDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="自定义对班时段"
      description="设置自动对班的具体时间规则"
      onConfirm={() => onOpenChange(false)}
      onCancel={() => onOpenChange(false)}
    >
       <CustomMatchTimeBody shifts={shifts} />
    </StandardDrawer>
  );
}
