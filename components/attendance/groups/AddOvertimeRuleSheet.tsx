import { X, User, ChevronDown, ChevronLeft, Plus, Minus, AlertCircle } from 'lucide-react';
import { Button } from '../../ui/button';
import { Switch } from '../../ui/switch';
import { Checkbox } from '../../ui/checkbox';
import { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from '../../schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal, SelectedPerson } from '../../schedule-enhanced/PersonSelectorModal';
import { TimePickerPopover } from '../../schedule-enhanced/TimePickerPopover';
import { MoreRulesSheet } from './MoreRulesSheet';
import { InfoTooltip } from '../../ui/info-tooltip';

export interface OvertimeRuleEditData {
  ruleKey: string;
  ruleName: string;
  workdayCalcMethod: string;
  restdayCalcMethod: string;
  holidayCalcMethod: string;
}

interface AddOvertimeRuleSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  onOpenMoreRules?: () => void;
  showBackButton?: boolean;
  editData?: OvertimeRuleEditData | null;
}

export function AddOvertimeRuleSheet({ isOpen, onClose, onBack, onOpenMoreRules, showBackButton, editData }: AddOvertimeRuleSheetProps) {
  const [activeTab, setActiveTab] = useState<'workday' | 'restday' | 'holiday'>('workday');
  const [ruleName, setRuleName] = useState('');
  const [mounted, setMounted] = useState(false);
  
  // 考勤组选择器状态
  const [isAttendanceGroupSelectorOpen, setIsAttendanceGroupSelectorOpen] = useState(false);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  
  // 负责人选择器状态
  const [isPersonSelectorOpen, setIsPersonSelectorOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<SelectedPerson | null>(null);
  
  // 工作日状态
  const [workdayAllowOvertime, setWorkdayAllowOvertime] = useState(true);
  const [restdayAllowOvertime, setRestdayAllowOvertime] = useState(true);
  const [holidayAllowOvertime, setHolidayAllowOvertime] = useState(true);
  const [workdayDeductRest, setWorkdayDeductRest] = useState(true);
  const [restdayDeductRest, setRestdayDeductRest] = useState(true);
  const [holidayDeductRest, setHolidayDeductRest] = useState(true);
  const [workdayCountAsLeaveOrPay, setWorkdayCountAsLeaveOrPay] = useState(true);
  const [restdayCountAsLeaveOrPay, setRestdayCountAsLeaveOrPay] = useState(true);
  const [holidayCountAsLeaveOrPay, setHolidayCountAsLeaveOrPay] = useState(true);
  
  // 计算方式状态
  const [workdayCalcMethod, setWorkdayCalcMethod] = useState('approval');
  const [restdayCalcMethod, setRestdayCalcMethod] = useState('clock');
  const [holidayCalcMethod, setHolidayCalcMethod] = useState('approval');
  
  // 扣除休息时间方式状态
  const [workdayDeductMethod, setWorkdayDeductMethod] = useState<'period' | 'duration'>('period');
  const [restdayDeductMethod, setRestdayDeductMethod] = useState<'period' | 'duration'>('period');
  const [holidayDeductMethod, setHolidayDeductMethod] = useState<'period' | 'duration'>('period');
  
  // 休息时段列表（按休息段扣除）
  type RestPeriod = { id: string; startTime: string; endTime: string; };
  const [workdayRestPeriods, setWorkdayRestPeriods] = useState<RestPeriod[]>([
    { id: '1', startTime: '05:00', endTime: '06:00' }
  ]);
  const [restdayRestPeriods, setRestdayRestPeriods] = useState<RestPeriod[]>([
    { id: '1', startTime: '12:00', endTime: '13:00' }
  ]);
  const [holidayRestPeriods, setHolidayRestPeriods] = useState<RestPeriod[]>([
    { id: '1', startTime: '12:00', endTime: '13:00' }
  ]);
  
  // 按加班时长扣除规则列表
  type DurationRule = { id: string; hours: number; deductHours: number; };
  const [workdayDurationRules, setWorkdayDurationRules] = useState<DurationRule[]>([
    { id: '1', hours: 8, deductHours: 1 }
  ]);
  const [restdayDurationRules, setRestdayDurationRules] = useState<DurationRule[]>([
    { id: '1', hours: 8, deductHours: 1 }
  ]);
  const [holidayDurationRules, setHolidayDurationRules] = useState<DurationRule[]>([
    { id: '1', hours: 8, deductHours: 1 }
  ]);
  
  // TimePickerPopover 状态
  const [activeTimePicker, setActiveTimePicker] = useState<string | null>(null);
  const [timePickerAnchor, setTimePickerAnchor] = useState<HTMLElement | null>(null);
  
  // 假期类型弹窗状态
  const [showLeaveTypeDialog, setShowLeaveTypeDialog] = useState(false);
  
  // 计为调休/加班费/员工自主选择状态
  const [workdayOvertimeType, setWorkdayOvertimeType] = useState<'leave' | 'pay' | 'choice'>('leave');
  const [restdayOvertimeType, setRestdayOvertimeType] = useState<'leave' | 'pay' | 'choice'>('leave');
  const [holidayOvertimeType, setHolidayOvertimeType] = useState<'leave' | 'pay' | 'choice'>('leave');
  
  // 更多规则设置侧边栏状态
  const [showMoreRulesSheet, setShowMoreRulesSheet] = useState(false);

  const isEditMode = !!editData;

  // ===== Dirty Tracking - 初始表单数据 =====
  const [initialFormData, setInitialFormData] = useState<any>(null);
  
  // ===== 确认关闭弹窗状态 =====
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const CONFIRM_CLOSE_MESSAGE = '你修改的设置尚未保存，确定要离开吗？';

  useEffect(() => {
    setMounted(true);
  }, []);

  // 编辑模式下，用 editData 填充表单
  useEffect(() => {
    if (isOpen && editData) {
      setRuleName(editData.ruleName);
      setWorkdayCalcMethod(editData.workdayCalcMethod);
      setRestdayCalcMethod(editData.restdayCalcMethod);
      setHolidayCalcMethod(editData.holidayCalcMethod);
      setActiveTab('workday');
    } else if (isOpen && !editData) {
      // 新增模式重置
      setRuleName('');
      setWorkdayCalcMethod('approval');
      setRestdayCalcMethod('clock');
      setHolidayCalcMethod('approval');
      setActiveTab('workday');
    }
    
    // 保存初始表单数据快照（用于dirty tracking）
    if (isOpen) {
      setInitialFormData({
        ruleName: editData?.ruleName || '',
        workdayCalcMethod: editData?.workdayCalcMethod || 'approval',
        restdayCalcMethod: editData?.restdayCalcMethod || 'clock',
        holidayCalcMethod: editData?.holidayCalcMethod || 'approval',
        workdayAllowOvertime,
        restdayAllowOvertime,
        holidayAllowOvertime,
        workdayDeductRest,
        restdayDeductRest,
        holidayDeductRest,
        workdayCountAsLeaveOrPay,
        restdayCountAsLeaveOrPay,
        holidayCountAsLeaveOrPay,
      });
    }
  }, [isOpen, editData]);

  // Dirty检测
  const isDirty = useMemo(() => {
    if (!initialFormData) return false;
    
    return (
      ruleName !== initialFormData.ruleName ||
      workdayCalcMethod !== initialFormData.workdayCalcMethod ||
      restdayCalcMethod !== initialFormData.restdayCalcMethod ||
      holidayCalcMethod !== initialFormData.holidayCalcMethod ||
      workdayAllowOvertime !== initialFormData.workdayAllowOvertime ||
      restdayAllowOvertime !== initialFormData.restdayAllowOvertime ||
      holidayAllowOvertime !== initialFormData.holidayAllowOvertime ||
      workdayDeductRest !== initialFormData.workdayDeductRest ||
      restdayDeductRest !== initialFormData.restdayDeductRest ||
      holidayDeductRest !== initialFormData.holidayDeductRest ||
      workdayCountAsLeaveOrPay !== initialFormData.workdayCountAsLeaveOrPay ||
      restdayCountAsLeaveOrPay !== initialFormData.restdayCountAsLeaveOrPay ||
      holidayCountAsLeaveOrPay !== initialFormData.holidayCountAsLeaveOrPay
    );
  }, [
    initialFormData,
    ruleName,
    workdayCalcMethod,
    restdayCalcMethod,
    holidayCalcMethod,
    workdayAllowOvertime,
    restdayAllowOvertime,
    holidayAllowOvertime,
    workdayDeductRest,
    restdayDeductRest,
    holidayDeductRest,
    workdayCountAsLeaveOrPay,
    restdayCountAsLeaveOrPay,
    holidayCountAsLeaveOrPay,
  ]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // TimePickerPopover 处理函数
  const handleTimeChange = (timePickerId: string, newTime: string) => {
    const [tab, type, position, indexStr] = timePickerId.split('-');
    const index = parseInt(indexStr);

    if (tab === 'workday') {
      if (type === 'period') {
        const newPeriods = [...workdayRestPeriods];
        if (position === 'start') {
          newPeriods[index].startTime = newTime;
        } else {
          newPeriods[index].endTime = newTime;
        }
        setWorkdayRestPeriods(newPeriods);
      }
    } else if (tab === 'restday') {
      if (type === 'period') {
        const newPeriods = [...restdayRestPeriods];
        if (position === 'start') {
          newPeriods[index].startTime = newTime;
        } else {
          newPeriods[index].endTime = newTime;
        }
        setRestdayRestPeriods(newPeriods);
      }
    } else if (tab === 'holiday') {
      if (type === 'period') {
        const newPeriods = [...holidayRestPeriods];
        if (position === 'start') {
          newPeriods[index].startTime = newTime;
        } else {
          newPeriods[index].endTime = newTime;
        }
        setHolidayRestPeriods(newPeriods);
      }
    }

    setActiveTimePicker(null);
  };

  const getCurrentTimeValue = (timePickerId: string): string => {
    const [tab, type, position, indexStr] = timePickerId.split('-');
    const index = parseInt(indexStr);

    if (tab === 'workday' && type === 'period') {
      return position === 'start' ? workdayRestPeriods[index]?.startTime || '00:00' : workdayRestPeriods[index]?.endTime || '00:00';
    } else if (tab === 'restday' && type === 'period') {
      return position === 'start' ? restdayRestPeriods[index]?.startTime || '00:00' : restdayRestPeriods[index]?.endTime || '00:00';
    } else if (tab === 'holiday' && type === 'period') {
      return position === 'start' ? holidayRestPeriods[index]?.startTime || '00:00' : holidayRestPeriods[index]?.endTime || '00:00';
    }

    return '00:00';
  };

  if (!isOpen || !mounted) return null;

  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // 处理关闭前检查
  function handleCloseAttempt() {
    if (isDirty) {
      setShowCloseConfirm(true);
    } else {
      onClose();
    }
  }

  // 确认关闭
  function handleConfirmClose() {
    setShowCloseConfirm(false);
    onClose();
  }

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleCloseAttempt();
  };

  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  const content = (
    <>
      {/* 背景遮罩 */}
      <div 
        className="fixed inset-0 bg-transparent z-[150]" 
        style={{ pointerEvents: 'auto' }}
        onMouseDown={handleOverlayInteraction}
        onMouseUp={handleOverlayInteraction}
        onClick={handleOverlayClick}
        onPointerDown={handleOverlayInteraction}
        onPointerUp={handleOverlayInteraction}
        onTouchStart={handleOverlayInteraction}
        onTouchEnd={handleOverlayInteraction}
      />
      
      {/* 侧边抽屉 */}
      <div 
        className="fixed right-0 w-[600px] bg-white shadow-2xl z-[151] flex flex-col" 
        style={{ top: '65px', height: 'calc(100vh - 65px)', pointerEvents: 'auto' }}
        onClick={handleContentInteraction}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between h-14 px-6 border-b border-gray-200 bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            {showBackButton && (
              <button 
                onClick={onBack} 
                className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                title="返回"
              >
                <svg className="w-5 h-5" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                  <path d="M257.2 567.1h584.5c29 0 52.5-23.4 52.5-52.2V512c0-28.8-23.5-52.2-52.5-52.2H255.9L431 284.1c20.2-20.3 20.2-53 0-73.3l-0.4-0.4c-20.2-20.3-53.1-20.5-73.6-0.5l-0.5 0.5L71.8 496.1a26.013 26.013 0 0 0 0 36.7l55.7 55.9L352 813.8c20.4 20.5 53.7 20.6 74.3 0.4l0.4-0.4 1.7-1.7c20.3-20.3 20.3-53.1 0-73.4L257.2 567.1z" fill="#707070" />
                </svg>
              </button>
            )}
            <h2 className="text-lg font-medium text-gray-900 text-[16px] font-bold">{isEditMode ? '编辑加班规则' : '新增加班规则'}</h2>
          </div>
          <button onClick={handleCloseAttempt} className="p-1 hover:bg-gray-100 rounded-md transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {/* 规则名称 */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              <span className="text-red-500">*</span> 规则名称
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="请输入"
                maxLength={30}
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                {ruleName.length}/30
              </span>
            </div>
          </div>

          {/* 应用范围 */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-900 mb-2">应用范围</label>
            <div 
              className="w-full border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white flex items-center cursor-pointer hover:border-blue-500"
              style={{ height: '32px', padding: '2px 8px 2px 2px', gap: '4px' }}
              onClick={() => setIsAttendanceGroupSelectorOpen(true)}
            >
              {selectedAttendanceGroups.length > 0 ? (
                <>
                  <div className="flex items-center gap-1 flex-1 overflow-hidden">
                    {selectedAttendanceGroups.length > 5 ? (
                      <>
                        {selectedAttendanceGroups.slice(0, 4).map((group) => (
                          <div 
                            key={group.id} 
                            className="flex items-center px-2 rounded"
                            style={{ 
                              backgroundColor: '#EEEFF0', 
                              fontSize: '14px',
                              height: '24px',
                              lineHeight: '24px',
                              gap: '4px',
                              flexShrink: 1,
                              minWidth: 0
                            }}
                          >
                            <svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 800.000000 800.000000" preserveAspectRatio="xMidYMid meet" style={{ flexShrink: 0 }}>
                              <g transform="translate(83.058541,742.239345) scale(0.081969,-0.081969)" fill="#333333" stroke="none">
                                <path d="M3315 6580 c-461 -49 -847 -321 -1039 -731 -90 -193 -122 -355 -113 -578 6 -171 33 -288 96 -433 173 -394 507 -665 924 -748 124 -25 342 -27 472 -4 527 91 951 525 1031 1054 80 534 -195 1058 -688 1309 -208 105 -462 154 -683 131z m325 -441 c232 -58 443 -232 550 -454 69 -142 85 -212 83 -370 0 -110 -4 -143 -27 -218 -48 -161 -117 -269 -247 -390 -223 -208 -547 -275 -843 -176 -265 88 -475 309 -548 578 -17 60 -21 106 -21 216 -1 124 2 150 26 228 47 154 115 265 228 373 106 101 225 169 362 209 131 38 297 39 437 4z"/>
                                <path d="M5195 6131 c-74 -34 -125 -111 -125 -187 0 -20 19 -96 41 -168 59 -188 79 -291 86 -457 6 -154 -4 -278 -37 -430 -48 -226 -159 -468 -265 -584 -64 -69 -86 -116 -86 -180 0 -63 26 -120 72 -159 17 -15 111 -67 208 -116 270 -136 428 -248 571 -406 160 -175 279 -424 327 -687 23 -121 23 -437 0 -587 -16 -109 -13 -150 15 -205 76 -145 301 -136 378 15 43 85 64 541 35 765 -82 625 -410 1088 -1000 1410 -38 21 -71 39 -72 40 -2 1 17 36 40 78 97 168 182 436 218 681 37 254 24 543 -36 780 -48 193 -86 297 -124 340 -66 73 -163 95 -246 57z"/>
                                <path d="M3128 3730 c-631 -47 -1164 -239 -1473 -532 -160 -151 -277 -341 -326 -528 -30 -111 -33 -312 -6 -410 49 -182 176 -340 337 -419 170 -82 25 -76 1750 -76 1726 0 1612 -5 1766 75 313 162 435 513 312 894 -94 292 -344 554 -698 731 -244 123 -555 209 -895 251 -153 18 -597 26 -767 14z m587 -420 c412 -30 781 -140 1040 -308 98 -64 242 -212 283 -289 55 -105 72 -167 72 -262 0 -103 -18 -149 -77 -202 -76 -68 34 -64 -1618 -64 l-1500 0 -57 27 c-162 76 -182 297 -47 525 45 75 166 196 259 258 261 173 681 292 1120 318 132 8 396 6 525 -3z"/>
                              </g>
                            </svg>
                            <span 
                              style={{ 
                                color: '#333333',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                minWidth: 0
                              }}
                            >
                              {group.name}...
                            </span>
                          </div>
                        ))}
                        <div 
                          className="flex items-center px-2 rounded flex-shrink-0"
                          style={{ 
                            backgroundColor: '#EEEFF0', 
                            fontSize: '14px',
                            height: '24px',
                            lineHeight: '24px',
                            color: '#333333'
                          }}
                        >
                          +{selectedAttendanceGroups.length - 4}个...
                        </div>
                      </>
                    ) : (
                      selectedAttendanceGroups.map((group) => (
                        <div 
                          key={group.id} 
                          className="flex items-center px-2 rounded"
                          style={{ 
                            backgroundColor: '#EEEFF0', 
                            fontSize: '14px',
                            height: '24px',
                            lineHeight: '24px',
                            gap: '4px',
                            flexShrink: 1,
                            minWidth: 0
                          }}
                        >
                          <svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 800.000000 800.000000" preserveAspectRatio="xMidYMid meet" style={{ flexShrink: 0 }}>
                            <g transform="translate(83.058541,742.239345) scale(0.081969,-0.081969)" fill="#333333" stroke="none">
                              <path d="M3315 6580 c-461 -49 -847 -321 -1039 -731 -90 -193 -122 -355 -113 -578 6 -171 33 -288 96 -433 173 -394 507 -665 924 -748 124 -25 342 -27 472 -4 527 91 951 525 1031 1054 80 534 -195 1058 -688 1309 -208 105 -462 154 -683 131z m325 -441 c232 -58 443 -232 550 -454 69 -142 85 -212 83 -370 0 -110 -4 -143 -27 -218 -48 -161 -117 -269 -247 -390 -223 -208 -547 -275 -843 -176 -265 88 -475 309 -548 578 -17 60 -21 106 -21 216 -1 124 2 150 26 228 47 154 115 265 228 373 106 101 225 169 362 209 131 38 297 39 437 4z"/>
                              <path d="M5195 6131 c-74 -34 -125 -111 -125 -187 0 -20 19 -96 41 -168 59 -188 79 -291 86 -457 6 -154 -4 -278 -37 -430 -48 -226 -159 -468 -265 -584 -64 -69 -86 -116 -86 -180 0 -63 26 -120 72 -159 17 -15 111 -67 208 -116 270 -136 428 -248 571 -406 160 -175 279 -424 327 -687 23 -121 23 -437 0 -587 -16 -109 -13 -150 15 -205 76 -145 301 -136 378 15 43 85 64 541 35 765 -82 625 -410 1088 -1000 1410 -38 21 -71 39 -72 40 -2 1 17 36 40 78 97 168 182 436 218 681 37 254 24 543 -36 780 -48 193 -86 297 -124 340 -66 73 -163 95 -246 57z"/>
                              <path d="M3128 3730 c-631 -47 -1164 -239 -1473 -532 -160 -151 -277 -341 -326 -528 -30 -111 -33 -312 -6 -410 49 -182 176 -340 337 -419 170 -82 25 -76 1750 -76 1726 0 1612 -5 1766 75 313 162 435 513 312 894 -94 292 -344 554 -698 731 -244 123 -555 209 -895 251 -153 18 -597 26 -767 14z m587 -420 c412 -30 781 -140 1040 -308 98 -64 242 -212 283 -289 55 -105 72 -167 72 -262 0 -103 -18 -149 -77 -202 -76 -68 34 -64 -1618 -64 l-1500 0 -57 27 c-162 76 -182 297 -47 525 45 75 166 196 259 258 261 173 681 292 1120 318 132 8 396 6 525 -3z"/>
                            </g>
                          </svg>
                          <span 
                            style={{ 
                              color: '#333333',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              minWidth: 0
                            }}
                          >
                            {group.name}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-400" style={{ flexShrink: 0, marginLeft: 'auto' }} />
                </>
              ) : (
                <>
                  <span className="text-gray-400 px-2 flex-1">未设置</span>
                  <ChevronDown className="w-4 h-4 text-gray-400" style={{ flexShrink: 0, marginLeft: 'auto' }} />
                </>
              )}
            </div>
          </div>

          {/* 负责人 */}
          <div className="mb-5">
            <label className="flex items-center gap-1 text-sm font-medium text-gray-900 mb-2">
              负责人
              <InfoTooltip content="规则负责人默认为规则的创建人，有规则的全部设置和删除权限，可以转让给其他的管理员" />
            </label>
            <div className="relative">
              <div 
                className="w-full border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white flex items-center gap-1 cursor-pointer hover:border-blue-500"
                style={{ height: '32px', padding: '2px' }}
                onClick={() => setIsPersonSelectorOpen(true)}
              >
                {selectedPerson ? (
                  <div 
                    className="flex items-center px-2 rounded"
                    style={{ 
                      backgroundColor: '#EEEFF0', 
                      fontSize: '14px',
                      height: '24px',
                      lineHeight: '24px',
                      gap: '4px'
                    }}
                  >
                    <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                      <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
                    </svg>
                    <span style={{ color: '#333333' }}>{selectedPerson.name}</span>
                  </div>
                ) : (
                  <span className="text-gray-400 px-2">未设置</span>
                )}
                <ChevronDown className="w-4 h-4 text-gray-400 ml-auto mr-1" style={{ flexShrink: 0 }} />
              </div>
            </div>
          </div>

          {/* 工作日/休息日/节假日 标签页 */}
          <div className="mb-5">
            <div className="flex gap-6 border-b border-gray-200">
              <button 
                className={`pb-3 text-sm font-medium ${activeTab === 'workday' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
                onClick={() => setActiveTab('workday')}
              >
                工作日
              </button>
              <button 
                className={`pb-3 text-sm font-medium ${activeTab === 'restday' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
                onClick={() => setActiveTab('restday')}
              >
                休息日
              </button>
              <button 
                className={`pb-3 text-sm font-medium ${activeTab === 'holiday' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
                onClick={() => setActiveTab('holiday')}
              >
                节假日
              </button>
            </div>

            {/* 允许加班 */}
            <div className="mt-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm font-medium text-gray-900">允许加班：</span>
                <Switch 
                  checked={
                    activeTab === 'workday' ? workdayAllowOvertime :
                    activeTab === 'restday' ? restdayAllowOvertime :
                    holidayAllowOvertime
                  } 
                  onCheckedChange={(checked) => {
                    if (activeTab === 'workday') setWorkdayAllowOvertime(checked);
                    else if (activeTab === 'restday') setRestdayAllowOvertime(checked);
                    else setHolidayAllowOvertime(checked);
                  }} 
                  className="data-[state=checked]:bg-blue-600" 
                />
              </div>

              {/* 工作日内容 */}
              {activeTab === 'workday' && workdayAllowOvertime && (
                <>
                  {/* 允许加班时间 */}
                  <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-900 mb-3">允许加班时间</label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Checkbox id="before-work" defaultChecked className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600" />
                        <label htmlFor="before-work" className="text-sm text-gray-700 cursor-pointer">
                          上班前
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox id="rest-time" className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600" />
                        <label htmlFor="rest-time" className="text-sm text-gray-700 cursor-pointer">
                          班中的休息时间
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox id="after-work" defaultChecked className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600" />
                        <label htmlFor="after-work" className="text-sm text-gray-700 cursor-pointer">
                          下班后
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 计算方式 */}
                  <div className="mb-6">
                    <label className="block text-sm text-gray-900 mb-3">计算方式</label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <input 
                          type="radio" 
                          id="workday-calc-approval" 
                          name="workday-calc" 
                          className="w-4 h-4 accent-primary cursor-pointer" 
                          checked={workdayCalcMethod === 'approval'}
                          onChange={() => setWorkdayCalcMethod('approval')}
                        />
                        <label htmlFor="workday-calc-approval" className="text-sm text-gray-900 cursor-pointer">
                          按批时长计算
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input 
                          type="radio" 
                          id="workday-calc-clock" 
                          name="workday-calc" 
                          className="w-4 h-4 accent-primary cursor-pointer" 
                          checked={workdayCalcMethod === 'clock'}
                          onChange={() => setWorkdayCalcMethod('clock')}
                        />
                        <label htmlFor="workday-calc-clock" className="text-sm text-gray-900 cursor-pointer">
                          在审批的时段内，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input 
                          type="radio" 
                          id="workday-calc-no-approval" 
                          name="workday-calc" 
                          className="w-4 h-4 accent-primary cursor-pointer" 
                          checked={workdayCalcMethod === 'no-approval'}
                          onChange={() => setWorkdayCalcMethod('no-approval')}
                        />
                        <label htmlFor="workday-calc-no-approval" className="text-sm text-gray-900 cursor-pointer">
                          无需审批，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input 
                          type="radio" 
                          id="workday-calc-min" 
                          name="workday-calc" 
                          className="w-4 h-4 accent-primary cursor-pointer" 
                          checked={workdayCalcMethod === 'min'}
                          onChange={() => setWorkdayCalcMethod('min')}
                        />
                        <label htmlFor="workday-calc-min" className="text-sm text-gray-900 cursor-pointer">
                          审批时长和打卡时长取小值计算
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 加班起算时间 */}
                  <div className="mb-6">
                    <label className="block text-sm text-gray-900 mb-3">加班起算时间</label>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <span>下班</span>
                      <input 
                        type="number" 
                        defaultValue={30}
                        className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <span>分钟后算加班</span>
                    </div>
                  </div>

                  {/* 最小加班时间 */}
                  <div className="mb-6">
                    <label className="block text-sm text-gray-900 mb-3">最小加班时间</label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span>班前加班少于</span>
                        <input 
                          type="number" 
                          defaultValue={30}
                          className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <span>分钟，不计入加班</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span>班后加班少于</span>
                        <input 
                          type="number" 
                          defaultValue={30}
                          className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <span>分钟，不计入加班</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span>累计加班少于</span>
                        <input 
                          type="number" 
                          defaultValue={60}
                          className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <span>分钟，不计入加班</span>
                      </div>
                    </div>
                  </div>

                  {/* 扣除休息时间 */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm text-gray-900">扣除休息间：</span>
                      <Switch checked={workdayDeductRest} onCheckedChange={(checked) => setWorkdayDeductRest(checked)} className="data-[state=checked]:bg-primary" />
                    </div>

                    {workdayDeductRest && (
                      <div className="space-y-4">
                        {/* 按休息段扣除 */}
                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="workday-rest-period" 
                            name="workday-rest-deduct" 
                            className="mt-0.5" 
                            checked={workdayDeductMethod === 'period'}
                            onChange={() => setWorkdayDeductMethod('period')}
                          />
                          <div className="flex-1">
                            <label htmlFor="workday-rest-period" className="text-sm text-gray-700 cursor-pointer block mb-2">
                              按休息时段扣除
                            </label>
                            {workdayDeductMethod === 'period' && (
                              <div className="space-y-2">
                                {workdayRestPeriods.map((period, index) => (
                                  <div key={period.id} className="flex items-center text-sm text-gray-700" style={{ gap: '8px' }}>
                                    <span>休息开始</span>
                                    <div 
                                      className="border border-gray-200 rounded cursor-pointer hover:border-blue-500 bg-white"
                                      style={{ width: '100px', height: '32px', padding: '4px 11px', display: 'flex', alignItems: 'center' }}
                                      onClick={(e) => {
                                        setTimePickerAnchor(e.currentTarget);
                                        setActiveTimePicker(`workday-period-start-${index}`);
                                      }}
                                    >
                                      {period.startTime}
                                    </div>
                                    <span>休息结束</span>
                                    <div 
                                      className="border border-gray-200 rounded cursor-pointer hover:border-blue-500 bg-white"
                                      style={{ width: '100px', height: '32px', padding: '4px 11px', display: 'flex', alignItems: 'center' }}
                                      onClick={(e) => {
                                        setTimePickerAnchor(e.currentTarget);
                                        setActiveTimePicker(`workday-period-end-${index}`);
                                      }}
                                    >
                                      {period.endTime}
                                    </div>
                                    <button 
                                      onClick={() => {
                                        setWorkdayRestPeriods([...workdayRestPeriods, { 
                                          id: Date.now().toString(), 
                                          startTime: '12:00', 
                                          endTime: '13:00' 
                                        }]);
                                      }}
                                      className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                      style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                    >
                                      <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                        <path d="M512 938.666667C276.362667 938.666667 85.333333 747.637333 85.333333 512S276.362667 85.333333 512 85.333333s426.666667 191.029333 426.666667 426.666667-191.029333 426.666667-426.666667 426.666667z m0-64c200.298667 0 362.666667-162.368 362.666667-362.666667S712.298667 149.333333 512 149.333333 149.333333 311.701333 149.333333 512s162.368 362.666667 362.666667 362.666667z m32-394.666667h128a32 32 0 0 1 0 64H544v128a32 32 0 0 1-64 0V544H352a32 32 0 0 1 0-64h128V352a32 32 0 0 1 64 0v128z" fill="#3296FA" />
                                      </svg>
                                    </button>
                                    {workdayRestPeriods.length > 1 && (
                                      <button 
                                        onClick={() => {
                                          setWorkdayRestPeriods(workdayRestPeriods.filter(p => p.id !== period.id));
                                        }}
                                        className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                        style={{ width: '15px', height: '15px', background: 'transparent', border: 'none', padding: 0 }}
                                      >
                                        <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                          <path d="M511.984367 1024C229.223981 1024 0.007817 794.768202 0.007817 511.992183S229.223981 0.015633 511.984367 0.015633 1023.992183 229.231798 1023.992183 511.992183 794.744752 1024 511.984367 1024z m0.922367-945.489321C273.028626 78.510679 78.565396 272.801942 78.565396 512.461184s194.478863 433.966138 434.356972 433.966138S947.248073 752.136059 947.248073 512.461184 752.784843 78.510679 512.922368 78.510679z m174.374376 473.596678H338.547992a39.646173 39.646173 0 1 1 0-79.292347h348.733118a39.646173 39.646173 0 1 1 0 79.292347z" fill="#cc6153" />
                                        </svg>
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* 按加班时长扣除 */}
                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="workday-rest-duration" 
                            name="workday-rest-deduct" 
                            className="mt-0.5" 
                            checked={workdayDeductMethod === 'duration'}
                            onChange={() => setWorkdayDeductMethod('duration')}
                          />
                          <div className="flex-1">
                            <label htmlFor="workday-rest-duration" className="text-sm text-gray-700 cursor-pointer block mb-2">
                              按加班时长扣除
                            </label>
                            {workdayDeductMethod === 'duration' && (
                              <div className="space-y-2">
                                {workdayDurationRules.map((rule, index) => (
                                  <div key={rule.id} className="flex items-center text-sm text-gray-700" style={{ gap: '8px' }}>
                                    <span>每天加班满</span>
                                    <input 
                                      type="number" 
                                      value={rule.hours}
                                      onChange={(e) => {
                                        const newRules = [...workdayDurationRules];
                                        newRules[index].hours = Number(e.target.value);
                                        setWorkdayDurationRules(newRules);
                                      }}
                                      className="w-16 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                    <span>小时，扣除</span>
                                    <input 
                                      type="number" 
                                      value={rule.deductHours}
                                      onChange={(e) => {
                                        const newRules = [...workdayDurationRules];
                                        newRules[index].deductHours = Number(e.target.value);
                                        setWorkdayDurationRules(newRules);
                                      }}
                                      className="w-16 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                    <span>小时</span>
                                    <button 
                                      onClick={() => {
                                        setWorkdayDurationRules([...workdayDurationRules, { 
                                          id: Date.now().toString(), 
                                          hours: 8, 
                                          deductHours: 1 
                                        }]);
                                      }}
                                      className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                      style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                    >
                                      <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                        <path d="M512 938.666667C276.362667 938.666667 85.333333 747.637333 85.333333 512S276.362667 85.333333 512 85.333333s426.666667 191.029333 426.666667 426.666667-191.029333 426.666667-426.666667 426.666667z m0-64c200.298667 0 362.666667-162.368 362.666667-362.666667S712.298667 149.333333 512 149.333333 149.333333 311.701333 149.333333 512s162.368 362.666667 362.666667 362.666667z m32-394.666667h128a32 32 0 0 1 0 64H544v128a32 32 0 0 1-64 0V544H352a32 32 0 0 1 0-64h128V352a32 32 0 0 1 64 0v128z" fill="#3296FA" />
                                      </svg>
                                    </button>
                                    {workdayDurationRules.length > 1 && (
                                      <button 
                                        onClick={() => {
                                          setWorkdayDurationRules(workdayDurationRules.filter(r => r.id !== rule.id));
                                        }}
                                        className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                        style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                      >
                                        <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                          <path d="M511.984367 1024C229.223981 1024 0.007817 794.768202 0.007817 511.992183S229.223981 0.015633 511.984367 0.015633 1023.992183 229.231798 1023.992183 511.992183 794.744752 1024 511.984367 1024z m0.922367-945.489321C273.028626 78.510679 78.565396 272.801942 78.565396 512.461184s194.478863 433.966138 434.356972 433.966138S947.248073 752.136059 947.248073 512.461184 752.784843 78.510679 512.922368 78.510679z m174.374376 473.596678H338.547992a39.646173 39.646173 0 1 1 0-79.292347h348.733118a39.646173 39.646173 0 1 1 0 79.292347z" fill="#cc6153" />
                                        </svg>
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 加班时长计为调休或加班费 */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm text-gray-900">加班时长计为调休或加班费：</span>
                      <Switch checked={workdayCountAsLeaveOrPay} onCheckedChange={(checked) => setWorkdayCountAsLeaveOrPay(checked)} className="data-[state=checked]:bg-primary" />
                    </div>

                    {workdayCountAsLeaveOrPay && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <input 
                            type="radio" 
                            id="workday-type-leave" 
                            name="workday-type" 
                            className="w-4 h-4 accent-primary cursor-pointer" 
                            checked={workdayOvertimeType === 'leave'}
                            onChange={() => setWorkdayOvertimeType('leave')}
                          />
                          <label htmlFor="workday-type-leave" className="text-sm text-gray-900 cursor-pointer">
                            计为调休
                          </label>
                        </div>
                        {workdayOvertimeType === 'leave' && (
                          <div className="flex items-center gap-2 text-sm text-gray-900 ml-6">
                            <span className="whitespace-nowrap">按照</span>
                            <input 
                              type="number" 
                              defaultValue={1.00}
                              step={0.01}
                              className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
                            />
                            <span className="whitespace-nowrap">倍计为调休时长，并关联假期项</span>
                            <div className="relative flex-shrink-0">
                              <select 
                                className="border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white appearance-none pr-8"
                                style={{ width: '100px', height: '32px', paddingLeft: '8px' }}
                                onChange={(e) => {
                                  if (e.target.value === 'add-new') {
                                    setShowLeaveTypeDialog(true);
                                    e.target.value = '调休假';
                                  }
                                }}
                              >
                                <option value="add-new" style={{ color: '#0089FF' }}>+ 新增</option>
                                <option>调休假</option>
                              </select>
                              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <input 
                            type="radio" 
                            id="workday-type-pay" 
                            name="workday-type" 
                            className="w-4 h-4 accent-primary cursor-pointer" 
                            checked={workdayOvertimeType === 'pay'}
                            onChange={() => setWorkdayOvertimeType('pay')}
                          />
                          <label htmlFor="workday-type-pay" className="text-sm text-gray-900 cursor-pointer">
                            计为加班费
                          </label>
                        </div>

                        {workdayCalcMethod !== 'no-approval' && (
                          <>
                            <div className="flex items-center gap-2">
                              <input 
                                type="radio" 
                                id="workday-type-choice" 
                                name="workday-type" 
                                className="w-4 h-4 accent-primary cursor-pointer" 
                                checked={workdayOvertimeType === 'choice'}
                                onChange={() => setWorkdayOvertimeType('choice')}
                              />
                              <label htmlFor="workday-type-choice" className="text-sm text-gray-900 cursor-pointer">
                                员工自主选择
                              </label>
                            </div>
                            {workdayOvertimeType === 'choice' && (
                              <div className="flex items-center gap-2 text-sm text-gray-900 ml-6">
                                <span className="whitespace-nowrap">按照</span>
                                <input 
                                  type="number" 
                                  defaultValue={1.00}
                                  step={0.01}
                                  className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
                                />
                                <span className="whitespace-nowrap">倍计为调休时长，并关联假期项</span>
                                <div className="relative flex-shrink-0">
                                  <select 
                                    className="border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white appearance-none pr-8"
                                    style={{ width: '100px', height: '32px', paddingLeft: '8px' }}
                                    onChange={(e) => {
                                      if (e.target.value === 'add-new') {
                                        setShowLeaveTypeDialog(true);
                                        e.target.value = '调休假';
                                      }
                                    }}
                                  >
                                    <option value="add-new" style={{ color: '#0089FF' }}>+ 新增</option>
                                    <option>调休假</option>
                                  </select>
                                  <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* 休息日内容 */}
              {activeTab === 'restday' && restdayAllowOvertime && (
                <>
                  {/* 计算方式 */}
                  <div className="mb-6">
                    <label className="block text-sm text-gray-900 mb-3">计算方式</label>
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <input 
                          type="radio" 
                          id="rest-calc-approval" 
                          name="rest-calc" 
                          className="mt-0.5" 
                          checked={restdayCalcMethod === 'approval'}
                          onChange={() => setRestdayCalcMethod('approval')}
                        />
                        <label htmlFor="rest-calc-approval" className="text-sm text-gray-700 cursor-pointer">
                          按审时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input 
                          type="radio" 
                          id="rest-calc-clock" 
                          name="rest-calc" 
                          className="mt-0.5" 
                          checked={restdayCalcMethod === 'clock'}
                          onChange={() => setRestdayCalcMethod('clock')}
                        />
                        <label htmlFor="rest-calc-clock" className="text-sm text-gray-700 cursor-pointer">
                          在审批的时段内，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input 
                          type="radio" 
                          id="rest-calc-no-approval" 
                          name="rest-calc" 
                          className="mt-0.5" 
                          checked={restdayCalcMethod === 'no-approval'}
                          onChange={() => setRestdayCalcMethod('no-approval')}
                        />
                        <label htmlFor="rest-calc-no-approval" className="text-sm text-gray-700 cursor-pointer">
                          无需审批，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input 
                          type="radio" 
                          id="rest-calc-min" 
                          name="rest-calc" 
                          className="mt-0.5" 
                          checked={restdayCalcMethod === 'min'}
                          onChange={() => setRestdayCalcMethod('min')}
                        />
                        <label htmlFor="rest-calc-min" className="text-sm text-gray-700 cursor-pointer">
                          审批时长和打卡时长取小值计算
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 最小加班时间 */}
                  <div className="mb-6">
                    <label className="block text-sm text-gray-900 mb-3">最小加班时间</label>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <span>累计加班以下</span>
                      <input 
                        type="number" 
                        defaultValue={60}
                        className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <span>分钟，不计入加班</span>
                    </div>
                  </div>

                  {/* 扣除休息时间 */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm text-gray-900">扣除休息时间：</span>
                      <Switch checked={restdayDeductRest} onCheckedChange={(checked) => setRestdayDeductRest(checked)} className="data-[state=checked]:bg-primary" />
                    </div>

                    {restdayDeductRest && (
                      <div className="space-y-4">
                        {/* 按休息时段扣除 */}
                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="rest-deduct-period" 
                            name="rest-deduct" 
                            className="mt-0.5" 
                            checked={restdayDeductMethod === 'period'}
                            onChange={() => setRestdayDeductMethod('period')}
                          />
                          <div className="flex-1">
                            <label htmlFor="rest-deduct-period" className="text-sm text-gray-900 cursor-pointer block mb-2">
                              按休息时段扣除
                            </label>
                            {restdayDeductMethod === 'period' && (
                              <div className="space-y-2">
                                {restdayRestPeriods.map((period, index) => (
                                  <div key={period.id} className="flex items-center text-sm text-gray-900" style={{ gap: '8px' }}>
                                    <span className="whitespace-nowrap">休息开始</span>
                                    <div 
                                      className="border border-gray-200 rounded cursor-pointer hover:border-blue-500 bg-white"
                                      style={{ width: '100px', height: '32px', padding: '4px 11px', display: 'flex', alignItems: 'center' }}
                                      onClick={(e) => {
                                        setTimePickerAnchor(e.currentTarget);
                                        setActiveTimePicker(`restday-period-start-${index}`);
                                      }}
                                    >
                                      {period.startTime}
                                    </div>
                                    <span className="whitespace-nowrap">休息结束</span>
                                    <div 
                                      className="border border-gray-200 rounded cursor-pointer hover:border-blue-500 bg-white"
                                      style={{ width: '100px', height: '32px', padding: '4px 11px', display: 'flex', alignItems: 'center' }}
                                      onClick={(e) => {
                                        setTimePickerAnchor(e.currentTarget);
                                        setActiveTimePicker(`restday-period-end-${index}`);
                                      }}
                                    >
                                      {period.endTime}
                                    </div>
                                    <button 
                                      onClick={() => {
                                        setRestdayRestPeriods([...restdayRestPeriods, { 
                                          id: Date.now().toString(), 
                                          startTime: '12:00', 
                                          endTime: '13:00' 
                                        }]);
                                      }}
                                      className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                      style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                    >
                                      <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                        <path d="M512 938.666667C276.362667 938.666667 85.333333 747.637333 85.333333 512S276.362667 85.333333 512 85.333333s426.666667 191.029333 426.666667 426.666667-191.029333 426.666667-426.666667 426.666667z m0-64c200.298667 0 362.666667-162.368 362.666667-362.666667S712.298667 149.333333 512 149.333333 149.333333 311.701333 149.333333 512s162.368 362.666667 362.666667 362.666667z m32-394.666667h128a32 32 0 0 1 0 64H544v128a32 32 0 0 1-64 0V544H352a32 32 0 0 1 0-64h128V352a32 32 0 0 1 64 0v128z" fill="#3296FA" />
                                      </svg>
                                    </button>
                                    {restdayRestPeriods.length > 1 && (
                                      <button 
                                        onClick={() => {
                                          setRestdayRestPeriods(restdayRestPeriods.filter(p => p.id !== period.id));
                                        }}
                                        className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                        style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                      >
                                        <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                          <path d="M511.984367 1024C229.223981 1024 0.007817 794.768202 0.007817 511.992183S229.223981 0.015633 511.984367 0.015633 1023.992183 229.231798 1023.992183 511.992183 794.744752 1024 511.984367 1024z m0.922367-945.489321C273.028626 78.510679 78.565396 272.801942 78.565396 512.461184s194.478863 433.966138 434.356972 433.966138S947.248073 752.136059 947.248073 512.461184 752.784843 78.510679 512.922368 78.510679z m174.374376 473.596678H338.547992a39.646173 39.646173 0 1 1 0-79.292347h348.733118a39.646173 39.646173 0 1 1 0 79.292347z" fill="#cc6153" />
                                        </svg>
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* 按加班时长扣除 */}
                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="rest-deduct-duration" 
                            name="rest-deduct" 
                            className="mt-0.5" 
                            checked={restdayDeductMethod === 'duration'}
                            onChange={() => setRestdayDeductMethod('duration')}
                          />
                          <div className="flex-1">
                            <label htmlFor="rest-deduct-duration" className="text-sm text-gray-900 cursor-pointer block mb-2">
                              按加班时长扣除
                            </label>
                            {restdayDeductMethod === 'duration' && (
                              <div className="space-y-2">
                                {restdayDurationRules.map((rule, index) => (
                                  <div key={rule.id} className="flex items-center text-sm text-gray-700" style={{ gap: '8px' }}>
                                    <span>每天加班满</span>
                                    <input 
                                      type="number" 
                                      value={rule.hours}
                                      onChange={(e) => {
                                        const newRules = [...restdayDurationRules];
                                        newRules[index].hours = Number(e.target.value);
                                        setRestdayDurationRules(newRules);
                                      }}
                                      className="w-16 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                    <span>小时，扣除</span>
                                    <input 
                                      type="number" 
                                      value={rule.deductHours}
                                      onChange={(e) => {
                                        const newRules = [...restdayDurationRules];
                                        newRules[index].deductHours = Number(e.target.value);
                                        setRestdayDurationRules(newRules);
                                      }}
                                      className="w-16 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                    <span>小时</span>
                                    <button 
                                      onClick={() => {
                                        setRestdayDurationRules([...restdayDurationRules, { 
                                          id: Date.now().toString(), 
                                          hours: 8, 
                                          deductHours: 1 
                                        }]);
                                      }}
                                      className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                      style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                    >
                                      <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                        <path d="M512 938.666667C276.362667 938.666667 85.333333 747.637333 85.333333 512S276.362667 85.333333 512 85.333333s426.666667 191.029333 426.666667 426.666667-191.029333 426.666667-426.666667 426.666667z m0-64c200.298667 0 362.666667-162.368 362.666667-362.666667S712.298667 149.333333 512 149.333333 149.333333 311.701333 149.333333 512s162.368 362.666667 362.666667 362.666667z m32-394.666667h128a32 32 0 0 1 0 64H544v128a32 32 0 0 1-64 0V544H352a32 32 0 0 1 0-64h128V352a32 32 0 0 1 64 0v128z" fill="#3296FA" />
                                      </svg>
                                    </button>
                                    {restdayDurationRules.length > 1 && (
                                      <button 
                                        onClick={() => {
                                          setRestdayDurationRules(restdayDurationRules.filter(r => r.id !== rule.id));
                                        }}
                                        className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                        style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                      >
                                        <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                          <path d="M511.984367 1024C229.223981 1024 0.007817 794.768202 0.007817 511.992183S229.223981 0.015633 511.984367 0.015633 1023.992183 229.231798 1023.992183 511.992183 794.744752 1024 511.984367 1024z m0.922367-945.489321C273.028626 78.510679 78.565396 272.801942 78.565396 512.461184s194.478863 433.966138 434.356972 433.966138S947.248073 752.136059 947.248073 512.461184 752.784843 78.510679 512.922368 78.510679z m174.374376 473.596678H338.547992a39.646173 39.646173 0 1 1 0-79.292347h348.733118a39.646173 39.646173 0 1 1 0 79.292347z" fill="#cc6153" />
                                        </svg>
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 加班时长计为调休或加班费 */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm text-gray-900">加班时长计为调休或加班费：</span>
                      <Switch checked={restdayCountAsLeaveOrPay} onCheckedChange={(checked) => setRestdayCountAsLeaveOrPay(checked)} className="data-[state=checked]:bg-primary" />
                    </div>

                    {restdayCountAsLeaveOrPay && (
                      <div className="space-y-4">
                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="rest-type-leave" 
                            name="rest-type" 
                            className="mt-0.5" 
                            checked={restdayOvertimeType === 'leave'}
                            onChange={() => setRestdayOvertimeType('leave')}
                          />
                          <div className="flex-1">
                            <label htmlFor="rest-type-leave" className="text-sm text-gray-700 cursor-pointer block mb-2">
                              计为调休
                            </label>
                            {restdayOvertimeType === 'leave' && (
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <span className="whitespace-nowrap">按照</span>
                                <input 
                                  type="number" 
                                  defaultValue={1.00}
                                  step={0.01}
                                  className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
                                />
                                <span className="whitespace-nowrap">倍计为调休时长，并关联假期类别</span>
                                <div className="relative flex-shrink-0">
                                  <select 
                                    className="border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white appearance-none pr-8"
                                    style={{ width: '100px', height: '32px', paddingLeft: '8px' }}
                                    onChange={(e) => {
                                      if (e.target.value === 'add-new') {
                                        setShowLeaveTypeDialog(true);
                                        e.target.value = '调休假';
                                      }
                                    }}
                                  >
                                    <option value="add-new" style={{ color: '#0089FF' }}>+ 新增</option>
                                    <option>调休假</option>
                                  </select>
                                  <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="rest-type-pay" 
                            name="rest-type" 
                            className="mt-0.5" 
                            checked={restdayOvertimeType === 'pay'}
                            onChange={() => setRestdayOvertimeType('pay')}
                          />
                          <label htmlFor="rest-type-pay" className="text-sm text-gray-700 cursor-pointer">
                            计为加班费
                          </label>
                        </div>

                        {restdayCalcMethod !== 'no-approval' && (
                          <>
                            <div className="flex items-start gap-2">
                              <input 
                                type="radio" 
                                id="rest-type-choice" 
                                name="rest-type" 
                                className="mt-0.5" 
                                checked={restdayOvertimeType === 'choice'}
                                onChange={() => setRestdayOvertimeType('choice')}
                              />
                              <label htmlFor="rest-type-choice" className="text-sm text-gray-700 cursor-pointer">
                                员工自主选择
                              </label>
                            </div>
                            {restdayOvertimeType === 'choice' && (
                              <div className="flex items-center gap-2 text-sm text-gray-700 ml-6">
                                <span className="whitespace-nowrap">按照</span>
                                <input 
                                  type="number" 
                                  defaultValue={1.00}
                                  step={0.01}
                                  className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
                                />
                                <span className="whitespace-nowrap">倍计为调休时长，并关联假期类别</span>
                                <div className="relative flex-shrink-0">
                                  <select 
                                    className="border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white appearance-none pr-8"
                                    style={{ width: '100px', height: '32px', paddingLeft: '8px' }}
                                    onChange={(e) => {
                                      if (e.target.value === 'add-new') {
                                        setShowLeaveTypeDialog(true);
                                        e.target.value = '调休假';
                                      }
                                    }}
                                  >
                                    <option value="add-new" style={{ color: '#0089FF' }}>+ 新增</option>
                                    <option>调休假</option>
                                  </select>
                                  <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* 节假日内容 */}
              {activeTab === 'holiday' && holidayAllowOvertime && (
                <>
                  {/* 仅选定节假日加班记为节假日加班 */}
                  <div className="mb-6">
                    <div className="text-sm text-gray-500">
                      仅选定节假日加班记为节假日加班
                    </div>
                  </div>

                  {/* 计算方式 */}
                  <div className="mb-6">
                    <label className="block text-sm text-gray-900 mb-3">计算方式</label>
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <input 
                          type="radio" 
                          id="holiday-calc-approval" 
                          name="holiday-calc" 
                          className="mt-0.5" 
                          checked={holidayCalcMethod === 'approval'}
                          onChange={() => setHolidayCalcMethod('approval')}
                        />
                        <label htmlFor="holiday-calc-approval" className="text-sm text-gray-700 cursor-pointer">
                          按审批时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input 
                          type="radio" 
                          id="holiday-calc-clock" 
                          name="holiday-calc" 
                          className="mt-0.5" 
                          checked={holidayCalcMethod === 'clock'}
                          onChange={() => setHolidayCalcMethod('clock')}
                        />
                        <label htmlFor="holiday-calc-clock" className="text-sm text-gray-700 cursor-pointer">
                          在审批的时段内，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input 
                          type="radio" 
                          id="holiday-calc-no-approval" 
                          name="holiday-calc" 
                          className="mt-0.5" 
                          checked={holidayCalcMethod === 'no-approval'}
                          onChange={() => setHolidayCalcMethod('no-approval')}
                        />
                        <label htmlFor="holiday-calc-no-approval" className="text-sm text-gray-700 cursor-pointer">
                          无需审批，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input 
                          type="radio" 
                          id="holiday-calc-min" 
                          name="holiday-calc" 
                          className="mt-0.5" 
                          checked={holidayCalcMethod === 'min'}
                          onChange={() => setHolidayCalcMethod('min')}
                        />
                        <label htmlFor="holiday-calc-min" className="text-sm text-gray-700 cursor-pointer">
                          审批时长和打卡时长取小值计算
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 最小加班时间 */}
                  <div className="mb-6">
                    <label className="block text-sm text-gray-900 mb-3">最小加班时间</label>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <span>累计加班以下</span>
                      <input 
                        type="number" 
                        defaultValue={60}
                        className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <span>分钟，不计入加班</span>
                    </div>
                  </div>

                  {/* 扣除休息时间 */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm text-gray-900">扣除休息时间：</span>
                      <Switch checked={holidayDeductRest} onCheckedChange={(checked) => setHolidayDeductRest(checked)} className="data-[state=checked]:bg-primary" />
                    </div>

                    {holidayDeductRest && (
                      <div className="space-y-4">
                        {/* 按休息时段扣除 */}
                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="holiday-deduct-period" 
                            name="holiday-deduct" 
                            className="mt-0.5" 
                            checked={holidayDeductMethod === 'period'}
                            onChange={() => setHolidayDeductMethod('period')}
                          />
                          <div className="flex-1">
                            <label htmlFor="holiday-deduct-period" className="text-sm text-gray-900 cursor-pointer block mb-2">
                              按休息时段扣除
                            </label>
                            {holidayDeductMethod === 'period' && (
                              <div className="space-y-2">
                                {holidayRestPeriods.map((period, index) => (
                                  <div key={period.id} className="flex items-center text-sm text-gray-900" style={{ gap: '8px' }}>
                                    <span className="whitespace-nowrap">休息开始</span>
                                    <div 
                                      className="border border-gray-200 rounded cursor-pointer hover:border-blue-500 bg-white"
                                      style={{ width: '100px', height: '32px', padding: '4px 11px', display: 'flex', alignItems: 'center' }}
                                      onClick={(e) => {
                                        setTimePickerAnchor(e.currentTarget);
                                        setActiveTimePicker(`holiday-period-start-${index}`);
                                      }}
                                    >
                                      {period.startTime}
                                    </div>
                                    <span className="whitespace-nowrap">休息结束</span>
                                    <div 
                                      className="border border-gray-200 rounded cursor-pointer hover:border-blue-500 bg-white"
                                      style={{ width: '100px', height: '32px', padding: '4px 11px', display: 'flex', alignItems: 'center' }}
                                      onClick={(e) => {
                                        setTimePickerAnchor(e.currentTarget);
                                        setActiveTimePicker(`holiday-period-end-${index}`);
                                      }}
                                    >
                                      {period.endTime}
                                    </div>
                                    <button 
                                      onClick={() => {
                                        setHolidayRestPeriods([...holidayRestPeriods, { 
                                          id: Date.now().toString(), 
                                          startTime: '12:00', 
                                          endTime: '13:00' 
                                        }]);
                                      }}
                                      className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                      style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                    >
                                      <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                        <path d="M512 938.666667C276.362667 938.666667 85.333333 747.637333 85.333333 512S276.362667 85.333333 512 85.333333s426.666667 191.029333 426.666667 426.666667-191.029333 426.666667-426.666667 426.666667z m0-64c200.298667 0 362.666667-162.368 362.666667-362.666667S712.298667 149.333333 512 149.333333 149.333333 311.701333 149.333333 512s162.368 362.666667 362.666667 362.666667z m32-394.666667h128a32 32 0 0 1 0 64H544v128a32 32 0 0 1-64 0V544H352a32 32 0 0 1 0-64h128V352a32 32 0 0 1 64 0v128z" fill="#3296FA" />
                                      </svg>
                                    </button>
                                    {holidayRestPeriods.length > 1 && (
                                      <button 
                                        onClick={() => {
                                          setHolidayRestPeriods(holidayRestPeriods.filter(p => p.id !== period.id));
                                        }}
                                        className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                        style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                      >
                                        <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                          <path d="M511.984367 1024C229.223981 1024 0.007817 794.768202 0.007817 511.992183S229.223981 0.015633 511.984367 0.015633 1023.992183 229.231798 1023.992183 511.992183 794.744752 1024 511.984367 1024z m0.922367-945.489321C273.028626 78.510679 78.565396 272.801942 78.565396 512.461184s194.478863 433.966138 434.356972 433.966138S947.248073 752.136059 947.248073 512.461184 752.784843 78.510679 512.922368 78.510679z m174.374376 473.596678H338.547992a39.646173 39.646173 0 1 1 0-79.292347h348.733118a39.646173 39.646173 0 1 1 0 79.292347z" fill="#cc6153" />
                                        </svg>
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* 按加班时长扣除 */}
                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="holiday-deduct-duration" 
                            name="holiday-deduct" 
                            className="mt-0.5" 
                            checked={holidayDeductMethod === 'duration'}
                            onChange={() => setHolidayDeductMethod('duration')}
                          />
                          <div className="flex-1">
                            <label htmlFor="holiday-deduct-duration" className="text-sm text-gray-900 cursor-pointer block mb-2">
                              按加班时长扣除
                            </label>
                            {holidayDeductMethod === 'duration' && (
                              <div className="space-y-2">
                                {holidayDurationRules.map((rule, index) => (
                                  <div key={rule.id} className="flex items-center text-sm text-gray-700" style={{ gap: '8px' }}>
                                    <span>每天加班满</span>
                                    <input 
                                      type="number" 
                                      value={rule.hours}
                                      onChange={(e) => {
                                        const newRules = [...holidayDurationRules];
                                        newRules[index].hours = Number(e.target.value);
                                        setHolidayDurationRules(newRules);
                                      }}
                                      className="w-16 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                    <span>小时，扣除</span>
                                    <input 
                                      type="number" 
                                      value={rule.deductHours}
                                      onChange={(e) => {
                                        const newRules = [...holidayDurationRules];
                                        newRules[index].deductHours = Number(e.target.value);
                                        setHolidayDurationRules(newRules);
                                      }}
                                      className="w-16 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                    <span>小时</span>
                                    <button 
                                      onClick={() => {
                                        setHolidayDurationRules([...holidayDurationRules, { 
                                          id: Date.now().toString(), 
                                          hours: 8, 
                                          deductHours: 1 
                                        }]);
                                      }}
                                      className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                      style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                    >
                                      <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                        <path d="M512 938.666667C276.362667 938.666667 85.333333 747.637333 85.333333 512S276.362667 85.333333 512 85.333333s426.666667 191.029333 426.666667 426.666667-191.029333 426.666667-426.666667 426.666667z m0-64c200.298667 0 362.666667-162.368 362.666667-362.666667S712.298667 149.333333 512 149.333333 149.333333 311.701333 149.333333 512s162.368 362.666667 362.666667 362.666667z m32-394.666667h128a32 32 0 0 1 0 64H544v128a32 32 0 0 1-64 0V544H352a32 32 0 0 1 0-64h128V352a32 32 0 0 1 64 0v128z" fill="#3296FA" />
                                      </svg>
                                    </button>
                                    {holidayDurationRules.length > 1 && (
                                      <button 
                                        onClick={() => {
                                          setHolidayDurationRules(holidayDurationRules.filter(r => r.id !== rule.id));
                                        }}
                                        className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                                        style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                                      >
                                        <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                                          <path d="M511.984367 1024C229.223981 1024 0.007817 794.768202 0.007817 511.992183S229.223981 0.015633 511.984367 0.015633 1023.992183 229.231798 1023.992183 511.992183 794.744752 1024 511.984367 1024z m0.922367-945.489321C273.028626 78.510679 78.565396 272.801942 78.565396 512.461184s194.478863 433.966138 434.356972 433.966138S947.248073 752.136059 947.248073 512.461184 752.784843 78.510679 512.922368 78.510679z m174.374376 473.596678H338.547992a39.646173 39.646173 0 1 1 0-79.292347h348.733118a39.646173 39.646173 0 1 1 0 79.292347z" fill="#cc6153" />
                                        </svg>
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 加班时长计为调休或加班费 */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm text-gray-900">加班时长计为调休或加班费：</span>
                      <Switch checked={holidayCountAsLeaveOrPay} onCheckedChange={(checked) => setHolidayCountAsLeaveOrPay(checked)} className="data-[state=checked]:bg-primary" />
                    </div>

                    {holidayCountAsLeaveOrPay && (
                      <div className="space-y-4">
                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="holiday-type-leave" 
                            name="holiday-type" 
                            className="mt-0.5" 
                            checked={holidayOvertimeType === 'leave'}
                            onChange={() => setHolidayOvertimeType('leave')}
                          />
                          <div className="flex-1">
                            <label htmlFor="holiday-type-leave" className="text-sm text-gray-700 cursor-pointer block mb-2">
                              计为调休
                            </label>
                            {holidayOvertimeType === 'leave' && (
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <span className="whitespace-nowrap">按照</span>
                                <input 
                                  type="number" 
                                  defaultValue={1.00}
                                  step={0.01}
                                  className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
                                />
                                <span className="whitespace-nowrap">倍计为调休时长，并关联假期类别</span>
                                <div className="relative flex-shrink-0">
                                  <select 
                                    className="border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white appearance-none pr-8"
                                    style={{ width: '100px', height: '32px', paddingLeft: '8px' }}
                                    onChange={(e) => {
                                      if (e.target.value === 'add-new') {
                                        setShowLeaveTypeDialog(true);
                                        e.target.value = '调休假';
                                      }
                                    }}
                                  >
                                    <option value="add-new" style={{ color: '#0089FF' }}>+ 新增</option>
                                    <option>调休假</option>
                                  </select>
                                  <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <input 
                            type="radio" 
                            id="holiday-type-pay" 
                            name="holiday-type" 
                            className="mt-0.5" 
                            checked={holidayOvertimeType === 'pay'}
                            onChange={() => setHolidayOvertimeType('pay')}
                          />
                          <label htmlFor="holiday-type-pay" className="text-sm text-gray-700 cursor-pointer">
                            计加班费
                          </label>
                        </div>

                        {holidayCalcMethod !== 'no-approval' && (
                          <>
                            <div className="flex items-start gap-2">
                              <input 
                                type="radio" 
                                id="holiday-type-choice" 
                                name="holiday-type" 
                                className="mt-0.5" 
                                checked={holidayOvertimeType === 'choice'}
                                onChange={() => setHolidayOvertimeType('choice')}
                              />
                              <label htmlFor="holiday-type-choice" className="text-sm text-gray-700 cursor-pointer">
                                员工自主选择
                              </label>
                            </div>
                            {holidayOvertimeType === 'choice' && (
                              <div className="flex items-center gap-2 text-sm text-gray-700 ml-6">
                                <span className="whitespace-nowrap">按照</span>
                                <input 
                                  type="number" 
                                  defaultValue={1.00}
                                  step={0.01}
                                  className="w-20 px-2 py-1 border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
                                />
                                <span className="whitespace-nowrap">倍计为调休时长，并关联假期类别</span>
                                <div className="relative flex-shrink-0">
                                  <select 
                                    className="border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white appearance-none pr-8"
                                    style={{ width: '100px', height: '32px', paddingLeft: '8px' }}
                                    onChange={(e) => {
                                      if (e.target.value === 'add-new') {
                                        setShowLeaveTypeDialog(true);
                                        e.target.value = '调休假';
                                      }
                                    }}
                                  >
                                    <option value="add-new" style={{ color: '#0089FF' }}>+ 新增</option>
                                    <option>调休假</option>
                                  </select>
                                  <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 更多规则设置按钮 */}
          <div className="mt-5">
            <button 
              onClick={() => {
                setShowMoreRulesSheet(true);
              }}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              更多规则设置
            </button>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-gray-200 bg-white">
          {showBackButton && (
            <Button variant="outline" onClick={handleCloseAttempt} className="min-w-[88px] border-gray-300 text-gray-700 hover:bg-gray-50">
              <ChevronLeft className="w-4 h-4 mr-2" />
              返回
            </Button>
          )}
          <Button variant="outline" onClick={handleCloseAttempt} className="min-w-[88px] border-gray-300 text-gray-700 hover:bg-gray-50">
            取消
          </Button>
          <Button 
            onClick={() => {
              if (!ruleName.trim()) {
                toast.error('请输入规则名称');
                return;
              }
              toast.success('保存成功');
              onClose();
            }}
            className="min-w-[88px] bg-blue-600 hover:bg-blue-700 text-white"
          >
            确定
          </Button>
        </div>
      </div>

      {/* 考勤组选择器弹窗 */}
      <AttendanceGroupSelector
        isOpen={isAttendanceGroupSelectorOpen}
        onClose={() => setIsAttendanceGroupSelectorOpen(false)}
        onConfirm={(groups) => {
          setSelectedAttendanceGroups(groups);
          setIsAttendanceGroupSelectorOpen(false);
        }}
        title="请选择考勤组"
        initialSelected={selectedAttendanceGroups}
      />

      {/* 负责人选择器弹窗 */}
      <PersonSelectorModal
        isOpen={isPersonSelectorOpen}
        onClose={() => setIsPersonSelectorOpen(false)}
        onConfirm={(persons) => {
          setSelectedPerson(persons.length > 0 ? persons[0] : null);
          setIsPersonSelectorOpen(false);
        }}
        selectedPersons={selectedPerson ? [selectedPerson] : []}
        multiple={false}
      />
      
      {/* TimePickerPopover */}
      {activeTimePicker && timePickerAnchor && (
        <TimePickerPopover
          isOpen={!!activeTimePicker}
          onClose={() => setActiveTimePicker(null)}
          value={getCurrentTimeValue(activeTimePicker)}
          onChange={(newTime) => handleTimeChange(activeTimePicker, newTime)}
          anchorEl={timePickerAnchor}
        />
      )}
      
      {/* 假期类型确认弹窗 */}
      {showLeaveTypeDialog && createPortal(
        <div 
          className="fixed inset-0 bg-black/30 flex justify-center"
          style={{ zIndex: 10000, paddingTop: '20vh' }}
          onClick={() => setShowLeaveTypeDialog(false)}
        >
          <div 
            className="bg-white rounded-lg shadow-xl"
            style={{ width: '416px', height: '142px', padding: '20px 24px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-5">
              <div className="flex-shrink-0 mt-0.5">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="10" cy="10" r="9" stroke="#FF9500" strokeWidth="2" fill="none"/>
                  <path d="M10 6V11" stroke="#FF9500" strokeWidth="2" strokeLinecap="round"/>
                  <circle cx="10" cy="14" r="1" fill="#FF9500"/>
                </svg>
              </div>
              <div className="flex-1 text-sm text-gray-900">
                你是否已完成新建假期？
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowLeaveTypeDialog(false)}
                className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50"
                style={{ minWidth: '88px' }}
              >
                还未完成
              </button>
              <button
                onClick={() => {
                  setShowLeaveTypeDialog(false);
                  // 跳转到假期管理页面的逻辑可以在这里添加
                  toast.success('已跳转到假期管理页面');
                }}
                className="px-4 py-2 text-sm text-white rounded"
                style={{ minWidth: '88px', backgroundColor: '#0089FF' }}
              >
                我已完成
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
      
      {/* 更多规则设置次级侧边栏 */}
      <MoreRulesSheet 
        isOpen={showMoreRulesSheet} 
        onClose={() => setShowMoreRulesSheet(false)}
        onBack={() => setShowMoreRulesSheet(false)}
        showBackButton={true}
      />

      {/* 确认关闭弹窗 */}
      {showCloseConfirm && createPortal(
        <div 
          className="fixed inset-0 flex items-center justify-center"
          style={{ 
            zIndex: 10001,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            top: '65px',
            height: 'calc(100vh - 65px)'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowCloseConfirm(false);
            }
          }}
        >
          <div 
            className="bg-white rounded-lg shadow-xl"
            style={{ width: '400px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗标题 */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-base font-medium text-gray-900">提示</h3>
            </div>

            {/* 弹窗内容 */}
            <div className="px-6 py-6">
              <p className="text-sm text-gray-600">{CONFIRM_CLOSE_MESSAGE}</p>
            </div>

            {/* 弹窗按钮 */}
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowCloseConfirm(false)}
                className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50"
                style={{ minWidth: '70px' }}
              >
                取消
              </button>
              <button
                onClick={handleConfirmClose}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                style={{ minWidth: '70px' }}
              >
                确定
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );

  return createPortal(content, document.body);
}
