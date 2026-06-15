import { ChevronDown, Clock, XCircle, Info } from 'lucide-react';
import { useState, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { DrawerSidebar } from './shared/DrawerSidebar';
import { PersonSelectorModal } from './PersonSelectorModal';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { PunchTimeSettingModal } from './PunchTimeSettingModal';
import { TimePickerPopover } from './TimePickerPopover';
import { PunchTimeRangeModal } from './PunchTimeRangeModal';
import { FlexiblePunchConflictDialog } from './FlexiblePunchConflictDialog';
import { HourMinuteCascader } from './HourMinuteCascader';

interface AddShiftSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (shiftData: any) => void;
  isEditMode?: boolean;
  editingShiftData?: any;
}

export function AddShiftSidebar({ 
  isOpen, 
  onClose, 
  onSave,
  isEditMode = false,
  editingShiftData 
}: AddShiftSidebarProps) {
  const [showMoreSettings, setShowMoreSettings] = useState(false);
  const [seriousLateEnabled, setSeriousLateEnabled] = useState(false);
  const [seriousLateMinutes, setSeriousLateMinutes] = useState(30);
  const [absentLateEnabled, setAbsentLateEnabled] = useState(false);
  const [absentLateMinutes, setAbsentLateMinutes] = useState(30);
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [showPunchTimeSettingModal, setShowPunchTimeSettingModal] = useState(false);
  const [showPunchTimeRangeModal, setShowPunchTimeRangeModal] = useState(false);
  const [punchTimeModalIndex, setPunchTimeModalIndex] = useState(0);
  const [punchTimeModalType, setPunchTimeModalType] = useState<'start' | 'end'>('start');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmDialogAction, setConfirmDialogAction] = useState<() => void>(() => {});
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [currentTimePickerIndex, setCurrentTimePickerIndex] = useState(0);
  const [currentTimePickerType, setCurrentTimePickerType] = useState<'start' | 'end'>('start');
  const [timePickerAnchor, setTimePickerAnchor] = useState<HTMLElement | null>(null);

  // 表单状态
  const [shiftName, setShiftName] = useState('');
  const [workTimes, setWorkTimes] = useState([
    {
      startTime: '',
      endTime: '',
      startPunch: true,
      endPunch: true,
      punchRange: {
        start: { beforeMinutes: 30, afterMinutes: 30 },
        end: { beforeMinutes: 30, afterMinutes: 30 }
      }
    }
  ]);
  const [restTimes, setRestTimes] = useState([
    { startTime: '12:00', endTime: '13:00' }
  ]);
  const [selectedPersons, setSelectedPersons] = useState([
    { id: '6', name: '赵佳宇', avatar: '赵', avatarColor: '#FF6B4A' }
  ]);
  const [enableRestTime, setEnableRestTime] = useState(true);
  const [restTimePickerAnchor, setRestTimePickerAnchor] = useState<HTMLElement | null>(null);
  const [showRestTimePicker, setShowRestTimePicker] = useState(false);
  const [currentRestTimeType, setCurrentRestTimeType] = useState<'start' | 'end'>('start');
  const [currentRestTimeIndex, setCurrentRestTimeIndex] = useState(0);
  const [allowLateEarlyLeave, setAllowLateEarlyLeave] = useState(false);
  const [lateEarlyMinutes, setLateEarlyMinutes] = useState(false);
  const [overtimeNextDayLate, setOvertimeNextDayLate] = useState(false);
  const [showFlexibleConflictDialog, setShowFlexibleConflictDialog] = useState(false);
  const [conflictSource, setConflictSource] = useState<'first' | 'second'>('second');
  const [lateEarlyMaxLateMinutes, setLateEarlyMaxLateMinutes] = useState('1小时');
  const [lateEarlyMaxEarlyMinutes, setLateEarlyMaxEarlyMinutes] = useState('1小时');
  
  // 级联选择器状态
  const [showLateEarlyLateTimeCascader, setShowLateEarlyLateTimeCascader] = useState(false);
  const [showLateEarlyEarlyTimeCascader, setShowLateEarlyEarlyTimeCascader] = useState(false);
  const [lateEarlyLateCascaderPosition, setLateEarlyLateCascaderPosition] = useState({ top: 0, left: 0 });
  const [lateEarlyEarlyCascaderPosition, setLateEarlyEarlyCascaderPosition] = useState({ top: 0, left: 0 });
  const lateEarlyLateButtonRef = useRef<HTMLButtonElement>(null);
  const lateEarlyEarlyButtonRef = useRef<HTMLButtonElement>(null);

  // "允许晚到晚走、早到早走"部分的时间值和级联选择器状态
  const [allowLateEarlyMaxLateMinutes, setAllowLateEarlyMaxLateMinutes] = useState('1小时');
  const [allowLateEarlyMaxEarlyMinutes, setAllowLateEarlyMaxEarlyMinutes] = useState('1小时');
  const [showAllowLateEarlyLateTimeCascader, setShowAllowLateEarlyLateTimeCascader] = useState(false);
  const [showAllowLateEarlyEarlyTimeCascader, setShowAllowLateEarlyEarlyTimeCascader] = useState(false);
  const [allowLateEarlyLateCascaderPosition, setAllowLateEarlyLateCascaderPosition] = useState({ top: 0, left: 0 });
  const [allowLateEarlyEarlyCascaderPosition, setAllowLateEarlyEarlyCascaderPosition] = useState({ top: 0, left: 0 });
  const allowLateEarlyLateButtonRef = useRef<HTMLButtonElement>(null);
  const allowLateEarlyEarlyButtonRef = useRef<HTMLButtonElement>(null);
  const [showLateEarlyTooltip, setShowLateEarlyTooltip] = useState(false);

  // 下班晚走第二天晚到规则
  const [overtimeCalcRule, setOvertimeCalcRule] = useState<'onlyIndoor' | 'both'>('onlyIndoor');
  const [overtimeApplyRule, setOvertimeApplyRule] = useState<'firstLast' | 'all'>('firstLast');
  const [overtimeRules, setOvertimeRules] = useState([
    { lateWorkHours: 3.0, lateArriveHours: 1.0 }
  ]);

  // 关闭确认弹窗状态
  const [showCloseConfirmDialog, setShowCloseConfirmDialog] = useState(false);

  // Dirty tracking: 检测表单是否被修改过
  const isDirty = useMemo(() => {
    if (shiftName.trim() !== '') return true;
    if (workTimes.some(wt => wt.startTime !== '' || wt.endTime !== '')) return true;
    if (workTimes.length > 1) return true;
    if (restTimes.length !== 1 || restTimes[0]?.startTime !== '12:00' || restTimes[0]?.endTime !== '13:00') return true;
    if (selectedPersons.length !== 1) return true;
    if (allowLateEarlyLeave || lateEarlyMinutes || overtimeNextDayLate) return true;
    if (seriousLateEnabled || absentLateEnabled) return true;
    return false;
  }, [shiftName, workTimes, restTimes, selectedPersons, allowLateEarlyLeave, lateEarlyMinutes, overtimeNextDayLate, seriousLateEnabled, absentLateEnabled]);

  // 请求关闭：如果有修改则弹出确认，否则直接关闭
  const handleRequestClose = () => {
    if (isDirty) {
      setShowCloseConfirmDialog(true);
    } else {
      onClose();
    }
  };

  // 确认关闭
  const handleConfirmCloseDialog = () => {
    setShowCloseConfirmDialog(false);
    onClose();
  };

  // 取消关闭
  const handleCancelCloseDialog = () => {
    setShowCloseConfirmDialog(false);
  };

  // 计算打卡次数
  const punchCount = workTimes.length * 2;
  const isMultiplePunch = workTimes.length > 1;

  // 处理添加上下班时间
  const handleAddWorkTime = () => {
    if (workTimes.length >= 10) return;
    setWorkTimes([
      ...workTimes,
      {
        startTime: '',
        endTime: '',
        startPunch: true,
        endPunch: true,
        punchRange: {
          start: { beforeMinutes: 30, afterMinutes: 30 },
          end: { beforeMinutes: 30, afterMinutes: 30 }
        }
      }
    ]);
  };

  // 处理删除上下班时间
  const handleDeleteWorkTime = (index: number) => {
    if (index === 0) return;
    const newWorkTimes = workTimes.filter((_, i) => i !== index);
    setWorkTimes(newWorkTimes);
  };

  // 更新工作时间
  const handleUpdateWorkTime = (index: number, field: string, value: any) => {
    const newWorkTimes = [...workTimes];
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      (newWorkTimes[index] as any)[parent][child] = value;
    } else {
      (newWorkTimes[index] as any)[field] = value;
    }
    setWorkTimes(newWorkTimes);
  };

  // 添加休息时间
  const handleAddRestTime = () => {
    if (restTimes.length >= 3) return;
    setRestTimes([...restTimes, { startTime: '', endTime: '' }]);
  };

  // 删除休息时间
  const handleRemoveRestTime = (index: number) => {
    const newRestTimes = restTimes.filter((_, i) => i !== index);
    setRestTimes(newRestTimes);
  };

  // 处理尝试关闭打卡
  const handleTryClosePunch = (index: number, type: 'start' | 'end') => {
    setConfirmDialogAction(() => () => {
      handleUpdateWorkTime(index, type === 'start' ? 'startPunch' : 'endPunch', false);
      setShowConfirmDialog(false);
    });
    setShowConfirmDialog(true);
  };

  // 打开统一打卡时间设置
  const handleOpenUnifiedPunchTimeSetting = () => {
    setShowPunchTimeRangeModal(true);
  };

  // 处理允许晚到晚走、早到早走的勾选
  const handleAllowLateEarlyLeaveChange = (checked: boolean) => {
    if (checked && lateEarlyMinutes) {
      setConflictSource('first');
      setShowFlexibleConflictDialog(true);
    } else {
      setAllowLateEarlyLeave(checked);
    }
  };

  // 处理晚到早走几分钟不记为异常的勾选
  const handleLateEarlyMinutesChange = (checked: boolean) => {
    if (checked && allowLateEarlyLeave) {
      setConflictSource('second');
      setShowFlexibleConflictDialog(true);
    } else {
      setLateEarlyMinutes(checked);
    }
  };

  // 确认开启弹性打卡规则（处理互斥冲突）
  const handleConfirmFlexibleConflict = () => {
    if (conflictSource === 'first') {
      setLateEarlyMinutes(false);
      setAllowLateEarlyLeave(true);
    } else {
      setAllowLateEarlyLeave(false);
      setLateEarlyMinutes(true);
    }
    setShowFlexibleConflictDialog(false);
  };

  // 打开级联选择器
  const handleOpenLateEarlyLateCascader = () => {
    if (lateEarlyLateButtonRef.current) {
      const rect = lateEarlyLateButtonRef.current.getBoundingClientRect();
      setLateEarlyLateCascaderPosition({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX });
      setShowLateEarlyLateTimeCascader(true);
    }
  };

  const handleOpenLateEarlyEarlyCascader = () => {
    if (lateEarlyEarlyButtonRef.current) {
      const rect = lateEarlyEarlyButtonRef.current.getBoundingClientRect();
      setLateEarlyEarlyCascaderPosition({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX });
      setShowLateEarlyEarlyTimeCascader(true);
    }
  };

  const handleOpenAllowLateEarlyLateCascader = () => {
    if (allowLateEarlyLateButtonRef.current) {
      const rect = allowLateEarlyLateButtonRef.current.getBoundingClientRect();
      setAllowLateEarlyLateCascaderPosition({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX });
      setShowAllowLateEarlyLateTimeCascader(true);
    }
  };

  const handleOpenAllowLateEarlyEarlyCascader = () => {
    if (allowLateEarlyEarlyButtonRef.current) {
      const rect = allowLateEarlyEarlyButtonRef.current.getBoundingClientRect();
      setAllowLateEarlyEarlyCascaderPosition({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX });
      setShowAllowLateEarlyEarlyTimeCascader(true);
    }
  };

  // 保存班次
  const handleSaveShift = () => {
    if (!shiftName.trim()) {
      alert('请输入班次名称');
      return;
    }

    const shiftData = {
      shiftName,
      workTimes,
      restTimes,
      enableRestTime,
      selectedPersons,
      allowLateEarlyLeave,
      lateEarlyMinutes,
      overtimeNextDayLate,
      seriousLateEnabled,
      seriousLateMinutes,
      absentLateEnabled,
      absentLateMinutes,
      lateEarlyMaxLateMinutes,
      lateEarlyMaxEarlyMinutes,
      allowLateEarlyMaxLateMinutes,
      allowLateEarlyMaxEarlyMinutes,
      overtimeCalcRule,
      overtimeApplyRule,
      overtimeRules
    };

    if (onSave) {
      onSave(shiftData);
    }
    
    onClose();
  };

  return (
    <>
      <DrawerSidebar
        title={isEditMode ? "编辑班次" : "新增班次"}
        isOpen={isOpen}
        onClose={handleRequestClose}
        topOffset="65px"
        footer={
          <div className="flex gap-2 justify-end">
            <button
              onClick={handleRequestClose}
              className="h-8 px-4 border border-[#D9D9D9] rounded bg-transparent hover:bg-[#FAFAFA] transition-colors"
              style={{ fontSize: '14px', color: '#262626' }}
            >
              取消
            </button>
            <button
              onClick={handleSaveShift}
              className="h-8 px-4 rounded text-white transition-colors"
              style={{ fontSize: '14px', backgroundColor: '#1890FF' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
            >
              确定
            </button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '24px' }}>
          {/* 1. 班次名称 */}
            <div>
              <label className="block mb-2" style={{ fontSize: '14px', color: '#262626' }}>
                <span style={{ color: '#FF4D4F' }}>*</span> 班次名称
              </label>
              <input
                type="text"
                value={shiftName}
                onChange={(e) => setShiftName(e.target.value)}
                placeholder="请输入班次名称"
                className="w-full focus:outline-none focus:border-[#40A9FF] transition-colors"
                style={{
                  height: '32px',
                  padding: '0 12px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* 2. 班次负责人 */}
            <div>
              <div className="flex items-center gap-1 mb-2">
                <label style={{ fontSize: '14px', color: '#262626' }}>
                  <span style={{ color: '#FF4D4F' }}>*</span> 班次负责人
                </label>
                <div className="relative group">
                  <svg 
                    className="w-[14px] h-[14px] cursor-pointer" 
                    viewBox="0 0 1024 1024" 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M512 64a448 448 0 1 1 0 896A448 448 0 0 1 512 64z m0 71.972571a375.954286 375.954286 0 1 0 0 752.054858A375.954286 375.954286 0 0 0 512 135.972571z m35.181714 266.020572c12.361143 0 21.796571 2.486857 28.672 8.045714 7.314286 5.997714 11.044571 14.043429 11.044572 23.917714 0 10.971429-11.190857 52.589714-33.060572 123.172572l-4.096 13.677714C517.778286 676.498286 512.731429 698.514286 512.731429 720.384c0 3.510857 0.731429 6.070857 2.194285 7.68 1.462857 1.755429 2.340571 2.340571 2.706286 2.340571 8.265143 0 35.766857-20.333714 78.262857-59.245714l8.777143 0.146286 19.456 18.944-0.146286 9.289143-2.779428 2.56c-45.568 41.691429-77.677714 67.584-98.889143 79.213714l-1.682286 0.877714c-21.357714 11.702857-39.058286 17.773714-53.248 17.773715a44.324571 44.324571 0 0 1-32.914286-12.726858 49.371429 49.371429 0 0 1-11.922285-34.596571c0-42.130286 13.531429-97.645714 64.219428-257.243429a57.197714 57.197714 0 0 0 3.291429-17.92V476.891429c0-2.56-0.438857-2.706286-2.852572-2.706286a41.179429 41.179429 0 0 0-19.748571 6.802286l-0.512 0.219428c-7.972571 4.900571-25.380571 20.260571-55.808 49.005714l-8.265143 0.438858-22.089143-16.822858-0.731428-9.508571 2.048-2.194286c33.572571-35.84 63.634286-61.001143 91.209143-76.288 28.525714-15.872 53.174857-23.844571 73.874285-23.844571z m51.565715-157.988572c11.776 0 22.162286 4.169143 30.134857 12.141715 8.045714 7.972571 12.141714 18.285714 12.141714 30.866285a64.658286 64.658286 0 0 1-17.554286 41.910858 51.2 51.2 0 0 1-39.131428 18.505142 40.448 40.448 0 0 1-29.622857-12.141714 43.373714 43.373714 0 0 1-12.141715-31.670857c0-16.676571 5.339429-30.427429 16.603429-42.276571a53.101714 53.101714 0 0 1 39.497143-17.334858z" fill="#999B9E" />
                  </svg>
                  <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 w-[280px]">
                    <div 
                      className="px-3 py-2 rounded shadow-lg"
                      style={{ 
                        backgroundColor: '#000000',
                        color: '#FFFFFF',
                        fontSize: '12px',
                        lineHeight: '1.5'
                      }}
                    >
                      班次负责人默认为班次的创建人，有班次的全部设置权限和删除权限，可以添加其他的管理员协同管理。
                    </div>
                  </div>
                </div>
              </div>
              
              <button
                type="button"
                className="cursor-pointer hover:border-[#40A9FF] transition-colors"
                style={{
                  width: '100%',
                  minHeight: '32px',
                  padding: '4px 12px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
                onClick={() => setShowPersonSelector(true)}
              >
                <div className="flex items-center gap-2 flex-wrap" style={{ flex: 1, minWidth: 0 }}>
                  {selectedPersons.length === 0 ? (
                    <span style={{ color: '#BFBFBF', fontSize: '14px' }}>请选择管理员</span>
                  ) : (
                    selectedPersons.map(person => (
                      <div 
                        key={person.id}
                        className="flex items-center gap-1.5 pl-2 pr-1.5 py-0.5 rounded"
                        style={{ backgroundColor: '#F5F5F5', fontSize: '14px', color: '#262626' }}
                      >
                        <svg 
                          viewBox="0 0 1126 1024" 
                          xmlns="http://www.w3.org/2000/svg"
                          style={{ width: '14px', height: '14px', display: 'inline-block', flexShrink: 0 }}
                        >
                          <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#8a8a8a"/>
                        </svg>
                        <span>{person.name}</span>
                        <div
                          className="hidden hover:bg-gray-300 rounded-full p-0.5 transition-colors cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPersons(selectedPersons.filter(p => p.id !== person.id));
                          }}
                        >
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M9 3L3 9M3 3L9 9" stroke="#8C8C8C" strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <ChevronDown className="flex-shrink-0" style={{ width: '14px', height: '14px', color: '#00000073', marginLeft: '8px' }} />
              </button>
            </div>

            {/* 3. 上下班时间 */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <label style={{ fontSize: '14px', color: '#262626' }}>
                  <span style={{ color: '#FF4D4F' }}>*</span> 上下班时间
                </label>
                <button
                  className="hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ fontSize: '14px', color: '#1890FF' }}
                  onClick={handleAddWorkTime}
                  disabled={workTimes.length >= 10}
                >
                  添加
                </button>
                <span style={{ fontSize: '14px', color: '#D9D9D9' }}>丨</span>
                <button
                  className="hover:underline"
                  style={{ fontSize: '14px', color: '#1890FF' }}
                  onClick={handleOpenUnifiedPunchTimeSetting}
                >
                  设置打卡时间范围
                </button>
                <div className="relative group">
                  <svg 
                    className="w-[14px] h-[14px] cursor-pointer" 
                    viewBox="0 0 1024 1024" 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M512 64a448 448 0 1 1 0 896A448 448 0 0 1 512 64z m0 71.972571a375.954286 375.954286 0 1 0 0 752.054858A375.954286 375.954286 0 0 0 512 135.972571z m35.181714 266.020572c12.361143 0 21.796571 2.486857 28.672 8.045714 7.314286 5.997714 11.044571 14.043429 11.044572 23.917714 0 10.971429-11.190857 52.589714-33.060572 123.172572l-4.096 13.677714C517.778286 676.498286 512.731429 698.514286 512.731429 720.384c0 3.510857 0.731429 6.070857 2.194285 7.68 1.462857 1.755429 2.340571 2.340571 2.706286 2.340571 8.265143 0 35.766857-20.333714 78.262857-59.245714l8.777143 0.146286 19.456 18.944-0.146286 9.289143-2.779428 2.56c-45.568 41.691429-77.677714 67.584-98.889143 79.213714l-1.682286 0.877714c-21.357714 11.702857-39.058286 17.773714-53.248 17.773715a44.324571 44.324571 0 0 1-32.914286-12.726858 49.371429 49.371429 0 0 1-11.922285-34.596571c0-42.130286 13.531429-97.645714 64.219428-257.243429a57.197714 57.197714 0 0 0 3.291429-17.92V476.891429c0-2.56-0.438857-2.706286-2.852572-2.706286a41.179429 41.179429 0 0 0-19.748571 6.802286l-0.512 0.219428c-7.972571 4.900571-25.380571 20.260571-55.808 49.005714l-8.265143 0.438858-22.089143-16.822858-0.731428-9.508571 2.048-2.194286c33.572571-35.84 63.634286-61.001143 91.209143-76.288 28.525714-15.872 53.174857-23.844571 73.874285-23.844571z m51.565715-157.988572c11.776 0 22.162286 4.169143 30.134857 12.141715 8.045714 7.972571 12.141714 18.285714 12.141714 30.866285a64.658286 64.658286 0 0 1-17.554286 41.910858 51.2 51.2 0 0 1-39.131428 18.505142 40.448 40.448 0 0 1-29.622857-12.141714 43.373714 43.373714 0 0 1-12.141715-31.670857c0-16.676571 5.339429-30.427429 16.603429-42.276571a53.101714 53.101714 0 0 1 39.497143-17.334858z" fill="#999B9E" />
                  </svg>
                  <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 whitespace-nowrap">
                    <div 
                      className="px-3 py-2 rounded shadow-lg"
                      style={{ 
                        backgroundColor: '#000000',
                        color: '#FFFFFF',
                        fontSize: '12px',
                        lineHeight: '1.5'
                      }}
                    >
                      打卡时间范围外打卡不计入考勤
                    </div>
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {workTimes.map((workTime, index) => (
                  <div
                    key={index}
                    style={{
                      border: '1px solid #E8E8E8',
                      borderRadius: '4px',
                      padding: '12px',
                      backgroundColor: '#F5F6F6'
                    }}
                  >
                    {workTimes.length > 1 && (
                      <div className="flex items-center justify-between mb-3">
                        <span style={{ fontSize: '14px', color: '#262626', fontWeight: 600 }}>
                          第{index + 1}次上下班
                        </span>
                        {index > 0 && (
                          <button className="hover:opacity-80 transition-opacity" onClick={() => handleDeleteWorkTime(index)}>
                            <XCircle className="w-5 h-5" style={{ color: '#FF5219' }} />
                          </button>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#717375', width: '80px' }}>上班时间</span>
                        <div
                          onClick={(e) => {
                            setCurrentTimePickerIndex(index);
                            setCurrentTimePickerType('start');
                            setTimePickerAnchor(e.currentTarget);
                            setShowTimePicker(true);
                          }}
                          className="focus:outline-none focus:border-[#40A9FF] transition-colors cursor-pointer"
                          style={{
                            height: '32px',
                            padding: '0 12px',
                            border: '1px solid #D9D9D9',
                            borderRadius: '4px',
                            fontSize: '14px',
                            backgroundColor: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            minWidth: '120px',
                            color: workTime.startTime ? '#262626' : '#BFBFBF'
                          }}
                        >
                          <span>{workTime.startTime || '请选择时间'}</span>
                          <Clock style={{ width: '14px', height: '14px', color: '#BFBFBF' }} />
                        </div>
                      </div>
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <label className="flex items-center cursor-pointer" style={{ gap: '4px' }}>
                          <input
                            type="checkbox"
                            checked={workTime.startPunch}
                            onChange={(e) => {
                              if (!e.target.checked) {
                                handleTryClosePunch(index, 'start');
                              } else {
                                handleUpdateWorkTime(index, 'startPunch', e.target.checked);
                              }
                            }}
                            disabled={workTimes.length === 1}
                            className="w-4 h-4 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                            style={{ accentColor: '#1890FF' }}
                          />
                          <span style={{ fontSize: '14px', color: workTimes.length === 1 ? '#BFBFBF' : (workTime.startPunch ? '#262626' : '#8C8C8C') }}>
                            打卡
                          </span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#717375', width: '80px' }}>下班时间</span>
                        <div
                          onClick={(e) => {
                            setCurrentTimePickerIndex(index);
                            setCurrentTimePickerType('end');
                            setTimePickerAnchor(e.currentTarget);
                            setShowTimePicker(true);
                          }}
                          className="focus:outline-none focus:border-[#40A9FF] transition-colors cursor-pointer"
                          style={{
                            height: '32px',
                            padding: '0 12px',
                            border: '1px solid #D9D9D9',
                            borderRadius: '4px',
                            fontSize: '14px',
                            backgroundColor: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            minWidth: '120px',
                            color: workTime.endTime ? '#262626' : '#BFBFBF'
                          }}
                        >
                          <span>{workTime.endTime || '请选择时间'}</span>
                          <Clock style={{ width: '14px', height: '14px', color: '#BFBFBF' }} />
                        </div>
                        {workTime.startTime && workTime.endTime && workTime.endTime < workTime.startTime && (
                          <span 
                            style={{ 
                              fontSize: '12px', 
                              color: '#F53F48',
                              backgroundColor: '#FFF1F0',
                              padding: '2px 6px',
                              borderRadius: '5px',
                              border: '1px solid #FFA39E'
                            }}
                          >
                            次日
                          </span>
                        )}
                      </div>
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <label className="flex items-center cursor-pointer" style={{ gap: '4px' }}>
                          <input
                            type="checkbox"
                            checked={workTime.endPunch}
                            onChange={(e) => {
                              if (!e.target.checked) {
                                handleTryClosePunch(index, 'end');
                              } else {
                                handleUpdateWorkTime(index, 'endPunch', e.target.checked);
                              }
                            }}
                            className="w-4 h-4 cursor-pointer"
                            style={{ accentColor: '#1890FF' }}
                          />
                          <span style={{ fontSize: '14px', color: workTime.endPunch ? '#262626' : '#8C8C8C' }}>打卡</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. 休息时间 */}
            <div>
              <div className="flex items-center mb-2" style={{ gap: '8px' }}>
                <label className="flex items-center cursor-pointer" style={{ gap: '6px' }}>
                  <input
                    type="checkbox"
                    checked={enableRestTime}
                    onChange={(e) => setEnableRestTime(e.target.checked)}
                    className="w-4 h-4 cursor-pointer"
                    style={{ accentColor: '#1890FF' }}
                  />
                  <span style={{ fontSize: '14px', color: '#262626' }}>休息时间</span>
                </label>
                {enableRestTime && (
                  <button
                    onClick={handleAddRestTime}
                    disabled={restTimes.length >= 3}
                    className="hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ fontSize: '14px', color: restTimes.length >= 3 ? '#BFBFBF' : '#1890FF', fontWeight: 700 }}
                  >
                    添加
                  </button>
                )}
              </div>
              
              {enableRestTime && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {restTimes.map((restTime, index) => (
                    <div key={index} className="flex items-center" style={{ gap: '24px' }}>
                      <div className="flex items-center" style={{ gap: '1px' }}>
                        <span style={{ fontSize: '14px', color: '#717375', width: '80px' }}>休息开始：</span>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                          <div
                            onClick={(e) => {
                              setCurrentRestTimeIndex(index);
                              setCurrentRestTimeType('start');
                              setRestTimePickerAnchor(e.currentTarget);
                              setShowRestTimePicker(true);
                            }}
                            className="focus:outline-none focus:border-[#40A9FF] transition-colors cursor-pointer hover:border-[#40A9FF]"
                            style={{
                              height: '32px',
                              padding: '0 12px',
                              border: '1px solid #D9D9D9',
                              borderRadius: '4px',
                              fontSize: '14px',
                              backgroundColor: '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              minWidth: '120px',
                              color: restTime.startTime ? '#262626' : '#BFBFBF'
                            }}
                          >
                            <span>{restTime.startTime || '请选择时间'}</span>
                            <Clock style={{ width: '14px', height: '14px', color: '#BFBFBF' }} />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center" style={{ gap: '1px' }}>
                        <span style={{ fontSize: '14px', color: '#717375', width: '80px' }}>休息结束：</span>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                          <div
                            onClick={(e) => {
                              setCurrentRestTimeIndex(index);
                              setCurrentRestTimeType('end');
                              setRestTimePickerAnchor(e.currentTarget);
                              setShowRestTimePicker(true);
                            }}
                            className="focus:outline-none focus:border-[#40A9FF] transition-colors cursor-pointer hover:border-[#40A9FF]"
                            style={{
                              height: '32px',
                              padding: '0 12px',
                              border: '1px solid #D9D9D9',
                              borderRadius: '4px',
                              fontSize: '14px',
                              backgroundColor: '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              minWidth: '120px',
                              color: restTime.endTime ? '#262626' : '#BFBFBF'
                            }}
                          >
                            <span>{restTime.endTime || '请选择时间'}</span>
                            <Clock style={{ width: '14px', height: '14px', color: '#BFBFBF' }} />
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveRestTime(index)}
                        className="hover:opacity-70 transition-opacity"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '0',
                          marginLeft: '8px'
                        }}
                      >
                        <XCircle style={{ width: '20px', height: '20px', color: '#8C8C8C' }} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 5. 弹性打卡 */}
            <div>
              <div style={{ fontSize: '14px', color: '#262626', marginBottom: '12px', fontWeight: 'bold' }}>
                弹性打卡
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* 允许晚到晚走、早到早走 */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="flex items-center" style={{ gap: '8px' }}>
                    <label className="flex items-center" style={{ gap: '6px', cursor: isMultiplePunch ? 'not-allowed' : 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={allowLateEarlyLeave}
                        onChange={(e) => handleAllowLateEarlyLeaveChange(e.target.checked)}
                        disabled={isMultiplePunch}
                        className="w-4 h-4"
                        style={{ 
                          accentColor: '#1890FF',
                          cursor: isMultiplePunch ? 'not-allowed' : 'pointer'
                        }}
                      />
                      <span style={{ fontSize: '14px', color: isMultiplePunch ? '#BFBFBF' : '#262626' }}>允许晚到晚走、早到早走</span>
                    </label>
                    {isMultiplePunch && (
                      <div 
                        style={{ position: 'relative', display: 'inline-block' }}
                        onMouseEnter={() => setShowLateEarlyTooltip(true)}
                        onMouseLeave={() => setShowLateEarlyTooltip(false)}
                      >
                        <Info style={{ width: '14px', height: '14px', color: '#BFBFBF', cursor: 'pointer' }} />
                        {showLateEarlyTooltip && (
                          <div
                            style={{
                              position: 'absolute',
                              bottom: '100%',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              marginBottom: '8px',
                              padding: '8px 12px',
                              backgroundColor: '#262626',
                              color: '#FFFFFF',
                              fontSize: '12px',
                              borderRadius: '4px',
                              whiteSpace: 'nowrap',
                              zIndex: 1000,
                              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
                            }}
                          >
                            每天打{punchCount}次卡暂不支持此功能
                            <div
                              style={{
                                position: 'absolute',
                                top: '100%',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: 0,
                                height: 0,
                                borderLeft: '4px solid transparent',
                                borderRight: '4px solid transparent',
                                borderTop: '4px solid #262626'
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {allowLateEarlyLeave && (
                    <div style={{ paddingLeft: '22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#262626', minWidth: '120px' }}>上班最多可晚到：</span>
                        <div className="relative" style={{ width: '120px' }}>
                          <button
                            ref={allowLateEarlyLateButtonRef}
                            className="w-full flex items-center justify-between px-3 py-1.5 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                            style={{ fontSize: '14px', color: '#262626', height: '32px' }}
                            onClick={handleOpenAllowLateEarlyLateCascader}
                          >
                            <span>{allowLateEarlyMaxLateMinutes}</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        <span style={{ fontSize: '14px', color: '#8C8C8C' }}>上班晚到几分钟，下班须晚走几分钟</span>
                      </div>

                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#262626', minWidth: '120px' }}>下班最多可早走：</span>
                        <div className="relative" style={{ width: '120px' }}>
                          <button
                            ref={allowLateEarlyEarlyButtonRef}
                            className="w-full flex items-center justify-between px-3 py-1.5 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                            style={{ fontSize: '14px', color: '#262626', height: '32px' }}
                            onClick={handleOpenAllowLateEarlyEarlyCascader}
                          >
                            <span>{allowLateEarlyMaxEarlyMinutes}</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        <span style={{ fontSize: '14px', color: '#8C8C8C' }}>上班早到几分钟，下班可早走几分钟</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 晚到、早走几分钟不记为异常 */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="flex items-center" style={{ gap: '8px' }}>
                    <label className="flex items-center cursor-pointer" style={{ gap: '6px' }}>
                      <input
                        type="checkbox"
                        checked={lateEarlyMinutes}
                        onChange={(e) => handleLateEarlyMinutesChange(e.target.checked)}
                        className="w-4 h-4 cursor-pointer"
                        style={{ accentColor: '#1890FF' }}
                      />
                      <span style={{ fontSize: '14px', color: '#262626' }}>晚到、早走几分钟不记为异常</span>
                    </label>
                  </div>

                  {lateEarlyMinutes && (
                    <div style={{ paddingLeft: '22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {isMultiplePunch && (
                        <div style={{ marginBottom: '4px' }}>
                          <div style={{ fontSize: '14px', color: '#262626', marginBottom: '8px' }}>计算规则：</div>
                          <div className="flex items-center" style={{ gap: '16px' }}>
                            <label className="flex items-center cursor-pointer" style={{ gap: '6px' }}>
                              <input
                                type="radio"
                                checked={overtimeApplyRule === 'firstLast'}
                                onChange={() => setOvertimeApplyRule('firstLast')}
                                className="w-4 h-4 cursor-pointer"
                                style={{ accentColor: '#1890FF' }}
                              />
                              <span style={{ fontSize: '14px', color: '#262626' }}>仅第一次上班，最后一次下班生效</span>
                            </label>
                            <label className="flex items-center cursor-pointer" style={{ gap: '6px' }}>
                              <input
                                type="radio"
                                checked={overtimeApplyRule === 'all'}
                                onChange={() => setOvertimeApplyRule('all')}
                                className="w-4 h-4 cursor-pointer"
                                style={{ accentColor: '#1890FF' }}
                              />
                              <span style={{ fontSize: '14px', color: '#262626' }}>每次上下班都生效</span>
                            </label>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#262626', minWidth: '120px' }}>上班最多可晚到：</span>
                        <div className="relative" style={{ width: '120px' }}>
                          <button
                            ref={lateEarlyLateButtonRef}
                            className="w-full flex items-center justify-between px-3 py-1.5 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                            style={{ fontSize: '14px', color: '#262626', height: '32px' }}
                            onClick={handleOpenLateEarlyLateCascader}
                          >
                            <span>{lateEarlyMaxLateMinutes}</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        <span style={{ fontSize: '14px', color: '#8C8C8C' }}>晚到{lateEarlyMaxLateMinutes}内不算迟到</span>
                      </div>

                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#262626', minWidth: '120px' }}>下班最多可早走：</span>
                        <div className="relative" style={{ width: '120px' }}>
                          <button
                            ref={lateEarlyEarlyButtonRef}
                            className="w-full flex items-center justify-between px-3 py-1.5 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                            style={{ fontSize: '14px', color: '#262626', height: '32px' }}
                            onClick={handleOpenLateEarlyEarlyCascader}
                          >
                            <span>{lateEarlyMaxEarlyMinutes}</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        <span style={{ fontSize: '14px', color: '#8C8C8C' }}>早走{lateEarlyMaxEarlyMinutes}内不算早退</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 下班晚走，第二天可晚到 */}
                <div className="flex items-center" style={{ gap: '8px' }}>
                  <label className="flex items-center cursor-pointer" style={{ gap: '6px' }}>
                    <input
                      type="checkbox"
                      checked={overtimeNextDayLate}
                      onChange={(e) => setOvertimeNextDayLate(e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                      style={{ accentColor: '#1890FF' }}
                    />
                    <span style={{ fontSize: '14px', color: '#262626' }}>下班晚走，第二天可晚到</span>
                  </label>
                  <div className="relative group">
                    <svg 
                      className="w-[14px] h-[14px] cursor-pointer" 
                      viewBox="0 0 1024 1024" 
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M512 64a448 448 0 1 1 0 896A448 448 0 0 1 512 64z m0 71.972571a375.954286 375.954286 0 1 0 0 752.054858A375.954286 375.954286 0 0 0 512 135.972571z m35.181714 266.020572c12.361143 0 21.796571 2.486857 28.672 8.045714 7.314286 5.997714 11.044571 14.043429 11.044572 23.917714 0 10.971429-11.190857 52.589714-33.060572 123.172572l-4.096 13.677714C517.778286 676.498286 512.731429 698.514286 512.731429 720.384c0 3.510857 0.731429 6.070857 2.194285 7.68 1.462857 1.755429 2.340571 2.340571 2.706286 2.340571 8.265143 0 35.766857-20.333714 78.262857-59.245714l8.777143 0.146286 19.456 18.944-0.146286 9.289143-2.779428 2.56c-45.568 41.691429-77.677714 67.584-98.889143 79.213714l-1.682286 0.877714c-21.357714 11.702857-39.058286 17.773714-53.248 17.773715a44.324571 44.324571 0 0 1-32.914286-12.726858 49.371429 49.371429 0 0 1-11.922285-34.596571c0-42.130286 13.531429-97.645714 64.219428-257.243429a57.197714 57.197714 0 0 0 3.291429-17.92V476.891429c0-2.56-0.438857-2.706286-2.852572-2.706286a41.179429 41.179429 0 0 0-19.748571 6.802286l-0.512 0.219428c-7.972571 4.900571-25.380571 20.260571-55.808 49.005714l-8.265143 0.438858-22.089143-16.822858-0.731428-9.508571 2.048-2.194286c33.572571-35.84 63.634286-61.001143 91.209143-76.288 28.525714-15.872 53.174857-23.844571 73.874285-23.844571z m51.565715-157.988572c11.776 0 22.162286 4.169143 30.134857 12.141715 8.045714 7.972571 12.141714 18.285714 12.141714 30.866285a64.658286 64.658286 0 0 1-17.554286 41.910858 51.2 51.2 0 0 1-39.131428 18.505142 40.448 40.448 0 0 1-29.622857-12.141714 43.373714 43.373714 0 0 1-12.141715-31.670857c0-16.676571 5.339429-30.427429 16.603429-42.276571a53.101714 53.101714 0 0 1 39.497143-17.334858z" fill="#999B9E" />
                    </svg>
                    <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 whitespace-nowrap">
                      <div 
                        className="px-3 py-2 rounded shadow-lg"
                        style={{ 
                          backgroundColor: '#000000',
                          color: '#FFFFFF',
                          fontSize: '12px',
                          lineHeight: '1.5'
                        }}
                      >
                        开启后可配置加班补偿规则
                      </div>
                    </div>
                  </div>
                </div>

                {overtimeNextDayLate && (
                  <div style={{ marginTop: '16px' }}>
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '14px', color: '#262626', marginBottom: '8px' }}>计算规则：</div>
                      <div className="flex items-center" style={{ gap: '16px' }}>
                        <label className="flex items-center cursor-pointer" style={{ gap: '6px' }}>
                          <input
                            type="radio"
                            checked={overtimeCalcRule === 'onlyIndoor'}
                            onChange={() => setOvertimeCalcRule('onlyIndoor')}
                            className="w-4 h-4 cursor-pointer"
                            style={{ accentColor: '#1890FF' }}
                          />
                          <span style={{ fontSize: '14px', color: '#262626' }}>仅下班的内勤打卡计算为晚走</span>
                        </label>
                        <label className="flex items-center cursor-pointer" style={{ gap: '6px' }}>
                          <input
                            type="radio"
                            checked={overtimeCalcRule === 'both'}
                            onChange={() => setOvertimeCalcRule('both')}
                            className="w-4 h-4 cursor-pointer"
                            style={{ accentColor: '#1890FF' }}
                          />
                          <span style={{ fontSize: '14px', color: '#262626' }}>下班的内勤，外勤打卡均计算为晚走</span>
                        </label>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {overtimeRules.map((rule, index) => (
                        <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ fontSize: '14px', color: '#8C8C8C' }}>晚走规则{index + 1}</div>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '14px', color: '#262626' }}>第一天下班后晚走</span>
                            <select
                              value={rule.lateWorkHours}
                              onChange={(e) => {
                                const newRules = [...overtimeRules];
                                newRules[index].lateWorkHours = parseFloat(e.target.value);
                                setOvertimeRules(newRules);
                              }}
                              style={{
                                width: '72px',
                                height: '32px',
                                padding: '0 8px',
                                border: '1px solid #D9D9D9',
                                borderRadius: '4px',
                                fontSize: '14px',
                                color: '#262626',
                                backgroundColor: '#FFFFFF',
                                cursor: 'pointer'
                              }}
                            >
                              {[0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0].map(hour => (
                                <option key={hour} value={hour}>{hour.toFixed(1)}</option>
                              ))}
                            </select>
                            <span style={{ fontSize: '14px', color: '#262626' }}>小时，第二天上班可以晚到</span>
                            <select
                              value={rule.lateArriveHours}
                              onChange={(e) => {
                                const newRules = [...overtimeRules];
                                newRules[index].lateArriveHours = parseFloat(e.target.value);
                                setOvertimeRules(newRules);
                              }}
                              style={{
                                width: '72px',
                                height: '32px',
                                padding: '0 8px',
                                border: '1px solid #D9D9D9',
                                borderRadius: '4px',
                                fontSize: '14px',
                                color: '#262626',
                                backgroundColor: '#FFFFFF',
                                cursor: 'pointer'
                              }}
                            >
                              {[0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0].map(hour => (
                                <option key={hour} value={hour}>{hour.toFixed(1)}</option>
                              ))}
                            </select>
                            <span style={{ fontSize: '14px', color: '#262626' }}>小时</span>
                            {overtimeRules.length > 1 && (
                              <button
                                onClick={() => {
                                  const newRules = overtimeRules.filter((_, i) => i !== index);
                                  setOvertimeRules(newRules);
                                }}
                                style={{
                                  marginLeft: '8px',
                                  padding: '4px',
                                  border: 'none',
                                  background: 'transparent',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                              >
                                <XCircle style={{ width: '16px', height: '16px', color: '#FF5219' }} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {overtimeRules.length < 10 && (
                      <div
                        onClick={() => {
                          if (overtimeRules.length < 10) {
                            setOvertimeRules([...overtimeRules, { lateWorkHours: 3.0, lateArriveHours: 1.0 }]);
                          }
                        }}
                        style={{
                          marginTop: '12px',
                          fontSize: '14px',
                          color: '#1890FF',
                          cursor: 'pointer',
                          display: 'inline-block'
                        }}
                      >
                        新增晚走晚到
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 6. 班次工时 */}
            <div>
              <label className="block mb-2" style={{ fontSize: '14px', color: '#262626' }}>
                <span style={{ color: '#FF4D4F' }}>*</span> 班次工时
                <span style={{ fontSize: '12px', color: '#8C8C8C', marginLeft: '4px' }}>
                  (工作时长统计、请假出差外出统计，会以此时间为准)
                </span>
              </label>
              <div style={{ padding: '8px 12px', borderRadius: '4px', fontSize: '14px', color: '#262626' }}>
                合计工作时长8小时0分钟，计为<input
                  type="number"
                  min="0.01"
                  max="100"
                  step="0.01"
                  defaultValue="1"
                  className="mx-1 text-center focus:outline-none focus:border-[#40A9FF]"
                  style={{
                    width: '60px',
                    height: '24px',
                    padding: '0 4px',
                    border: '1px solid #D9D9D9',
                    borderRadius: '2px',
                    fontSize: '14px'
                  }}
                />天出勤
              </div>
            </div>

            {/* 分隔线 */}
            <div style={{ borderTop: '1px solid #E4E4E4', marginTop: '10px', marginBottom: '10px' }}></div>

            {/* 7. 更多设置 */}
            <div className="flex items-center cursor-pointer" onClick={() => setShowMoreSettings(!showMoreSettings)}>
              <span style={{ fontSize: '14px', color: '#262626', fontWeight: 'bold' }}>更多设置</span>
              <ChevronDown 
                className="w-4 h-4 ml-1 transition-transform" 
                style={{ 
                  color: '#262626',
                  transform: showMoreSettings ? 'rotate(180deg)' : 'rotate(0deg)'
                }} 
              />
            </div>

            {/* 更多设置展开内容 */}
            {showMoreSettings && (
              <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="flex items-center" style={{ gap: '8px' }}>
                  <label className="flex items-center cursor-pointer" style={{ gap: '6px' }}>
                    <input
                      type="checkbox"
                      checked={seriousLateEnabled}
                      onChange={(e) => setSeriousLateEnabled(e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                      style={{ accentColor: '#1890FF' }}
                    />
                    <span style={{ fontSize: '14px', color: '#262626' }}>晚到</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="999"
                    value={seriousLateMinutes}
                    onChange={(e) => setSeriousLateMinutes(Math.max(1, Math.min(999, parseInt(e.target.value) || 1)))}
                    className="text-center focus:outline-none focus:border-[#40A9FF]"
                    style={{
                      width: '60px',
                      height: '32px',
                      padding: '0 8px',
                      border: '1px solid #D9D9D9',
                      borderRadius: '2px',
                      fontSize: '14px',
                      backgroundColor: '#FFFFFF',
                      color: '#262626'
                    }}
                  />
                  <span style={{ fontSize: '14px', color: '#262626' }}>分钟为严重迟到</span>
                </div>

                <div className="flex items-center" style={{ gap: '8px' }}>
                  <label className="flex items-center cursor-pointer" style={{ gap: '6px' }}>
                    <input
                      type="checkbox"
                      checked={absentLateEnabled}
                      onChange={(e) => setAbsentLateEnabled(e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                      style={{ accentColor: '#1890FF' }}
                    />
                    <span style={{ fontSize: '14px', color: '#262626' }}>晚到</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="999"
                    value={absentLateMinutes}
                    onChange={(e) => setAbsentLateMinutes(Math.max(1, Math.min(999, parseInt(e.target.value) || 1)))}
                    className="text-center focus:outline-none focus:border-[#40A9FF]"
                    style={{
                      width: '60px',
                      height: '32px',
                      padding: '0 8px',
                      border: '1px solid #D9D9D9',
                      borderRadius: '2px',
                      fontSize: '14px',
                      backgroundColor: '#FFFFFF',
                      color: '#262626'
                    }}
                  />
                  <span style={{ fontSize: '14px', color: '#262626' }}>分钟为旷工迟到</span>
                </div>
              </div>
            )}
        </div>
      </DrawerSidebar>

      {/* 人员选择弹窗 */}
      <PersonSelectorModal
        isOpen={showPersonSelector}
        onClose={() => setShowPersonSelector(false)}
        selectedPersons={selectedPersons}
        onConfirm={(persons) => {
          setSelectedPersons(persons);
          setShowPersonSelector(false);
        }}
      />

      {/* 时间选择器 */}
      <TimePickerPopover
        isOpen={showTimePicker}
        onClose={() => setShowTimePicker(false)}
        value={
          currentTimePickerType === 'start'
            ? workTimes[currentTimePickerIndex]?.startTime || ''
            : workTimes[currentTimePickerIndex]?.endTime || ''
        }
        onChange={(time) => {
          handleUpdateWorkTime(
            currentTimePickerIndex,
            currentTimePickerType === 'start' ? 'startTime' : 'endTime',
            time
          );
          setShowTimePicker(false);
        }}
        anchorEl={timePickerAnchor}
      />

      {/* 休息时间选择器 */}
      <TimePickerPopover
        isOpen={showRestTimePicker}
        onClose={() => setShowRestTimePicker(false)}
        value={
          currentRestTimeType === 'start'
            ? restTimes[currentRestTimeIndex]?.startTime || ''
            : restTimes[currentRestTimeIndex]?.endTime || ''
        }
        onChange={(time) => {
          const newRestTimes = [...restTimes];
          if (currentRestTimeType === 'start') {
            newRestTimes[currentRestTimeIndex].startTime = time;
          } else {
            newRestTimes[currentRestTimeIndex].endTime = time;
          }
          setRestTimes(newRestTimes);
          setShowRestTimePicker(false);
        }}
        anchorEl={restTimePickerAnchor}
      />

      {/* 确认对话框 */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        message="关闭后,该时间点员工无需打卡,系统会自动打卡"
        confirmText="知道了"
        showIcon={true}
        singleButton={true}
        onConfirm={confirmDialogAction}
        onCancel={() => setShowConfirmDialog(false)}
      />

      {/* 打卡时间范围设置弹窗 */}
      <PunchTimeRangeModal
        isOpen={showPunchTimeRangeModal}
        onClose={() => setShowPunchTimeRangeModal(false)}
        workTimes={workTimes}
        onConfirm={(updatedWorkTimes) => {
          setWorkTimes(updatedWorkTimes);
          setShowPunchTimeRangeModal(false);
        }}
      />

      {/* 弹性打卡冲突对话框 */}
      <FlexiblePunchConflictDialog
        isOpen={showFlexibleConflictDialog}
        onConfirm={handleConfirmFlexibleConflict}
        onCancel={() => setShowFlexibleConflictDialog(false)}
      />

      {/* 级联选择器 */}
      {showLateEarlyLateTimeCascader && (
        <HourMinuteCascader
          value={lateEarlyMaxLateMinutes}
          onChange={(value) => setLateEarlyMaxLateMinutes(value)}
          onClose={() => setShowLateEarlyLateTimeCascader(false)}
          position={lateEarlyLateCascaderPosition}
          buttonRef={lateEarlyLateButtonRef}
        />
      )}

      {showLateEarlyEarlyTimeCascader && (
        <HourMinuteCascader
          value={lateEarlyMaxEarlyMinutes}
          onChange={(value) => setLateEarlyMaxEarlyMinutes(value)}
          onClose={() => setShowLateEarlyEarlyTimeCascader(false)}
          position={lateEarlyEarlyCascaderPosition}
          buttonRef={lateEarlyEarlyButtonRef}
        />
      )}

      {showAllowLateEarlyLateTimeCascader && (
        <HourMinuteCascader
          value={allowLateEarlyMaxLateMinutes}
          onChange={(value) => setAllowLateEarlyMaxLateMinutes(value)}
          onClose={() => setShowAllowLateEarlyLateTimeCascader(false)}
          position={allowLateEarlyLateCascaderPosition}
          buttonRef={allowLateEarlyLateButtonRef}
        />
      )}

      {showAllowLateEarlyEarlyTimeCascader && (
        <HourMinuteCascader
          value={allowLateEarlyMaxEarlyMinutes}
          onChange={(value) => setAllowLateEarlyMaxEarlyMinutes(value)}
          onClose={() => setShowAllowLateEarlyEarlyTimeCascader(false)}
          position={allowLateEarlyEarlyCascaderPosition}
          buttonRef={allowLateEarlyEarlyButtonRef}
        />
      )}

      {/* 关闭确认弹窗 - 通过 Portal 渲染，z-index 高于 DrawerSidebar */}
      {showCloseConfirmDialog && createPortal(
        <div
          className="fixed inset-0 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', top: '65px', zIndex: 10002, pointerEvents: 'auto' }}
          onClick={handleCancelCloseDialog}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div
            className="bg-white shadow-xl"
            style={{ width: '416px', height: '142px', borderRadius: '10px', pointerEvents: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 内容 */}
            <div style={{ padding: '32px 32px 24px' }}>
              <div className="flex items-start gap-2" style={{ fontSize: '16px', color: '#262626', lineHeight: '1.5' }}>
                <svg
                  className="flex-shrink-0"
                  width="22"
                  height="22"
                  viewBox="0 0 1024 1024"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M475.428571 877.714286C256 877.714286 73.142857 694.857143 73.142857 475.428571S256 73.142857 475.428571 73.142857 877.714286 256 877.714286 475.428571 694.857143 877.714286 475.428571 877.714286m0-877.714286C212.114286 0 0 212.114286 0 475.428571S212.114286 950.857143 475.428571 950.857143 950.857143 738.742857 950.857143 475.428571 738.742857 0 475.428571 0m0 219.428571c-21.942857 0-36.571429 14.628571-36.571428 36.571429v292.571429c0 21.942857 14.628571 36.571429 36.571428 36.571428s36.571429-14.628571 36.571429-36.571428v-292.571429c0-21.942857-14.628571-36.571429-36.571429-36.571429m0 438.857143c-21.942857 0-36.571429 14.628571-36.571428 36.571429s14.628571 36.571429 36.571428 36.571428 36.571429-14.628571 36.571429-36.571428-14.628571-36.571429-36.571429-36.571429" fill="#FAAD14" />
                </svg>
                <span className="flex-1" style={{ wordBreak: 'break-all', whiteSpace: 'normal' }}>你修改的设置尚未保存，确定要离开吗？</span>
              </div>
            </div>

            {/* 底部按钮 */}
            <div
              className="flex items-center justify-end gap-2 border-t"
              style={{ padding: '12px 16px', borderTopColor: '#F0F0F0' }}
            >
              <button
                onClick={handleCancelCloseDialog}
                className="hover:bg-[#FAFAFA] transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#262626',
                  backgroundColor: 'transparent'
                }}
              >
                取消
              </button>
              <button
                onClick={handleConfirmCloseDialog}
                className="transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#FFFFFF',
                  backgroundColor: '#1890FF'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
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
}
