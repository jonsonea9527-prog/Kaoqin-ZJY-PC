import { Search, ChevronDown, PlayCircle, Plus, Minus, Clock, XCircle, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Pagination } from './shared/Pagination';
import { StandardDrawer } from '../shared/StandardDrawer';
import { PersonSelectorModal } from './PersonSelectorModal';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { PunchTimeSettingModal } from './PunchTimeSettingModal';
import { TimePickerPopover } from './TimePickerPopover';
import { PunchTimeRangeModal } from './PunchTimeRangeModal';
import { FlexiblePunchConflictDialog } from './FlexiblePunchConflictDialog';
import { HourMinuteCascader } from './HourMinuteCascader';
import { VersionUpgradeModal } from './VersionUpgradeModal';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import videoButtonImg from "/assets/video-help-badge.png";
import { useState, useRef, useEffect } from 'react';

interface ShiftManagementProps {
  autoShowAddShift?: boolean;
}

export function ShiftManagement({ autoShowAddShift = false }: ShiftManagementProps) {
  const [filterType, setFilterType] = useState('全部班次');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showAddShiftDrawer, setShowAddShiftDrawer] = useState(false);
  const [showMoreSettings, setShowMoreSettings] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingShiftId, setEditingShiftId] = useState<number | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingShiftId, setDeletingShiftId] = useState<number | null>(null);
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
  const [focusedTimeInput, setFocusedTimeInput] = useState<string | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [currentTimePickerIndex, setCurrentTimePickerIndex] = useState(0);
  const [currentTimePickerType, setCurrentTimePickerType] = useState<'start' | 'end'>('start');
  const [timePickerAnchor, setTimePickerAnchor] = useState<HTMLElement | null>(null);
  const [showVersionUpgradeModal, setShowVersionUpgradeModal] = useState(false);

  // 表单状态
  const [shiftName, setShiftName] = useState('');
  const [workTimes, setWorkTimes] = useState([
    {
      startTime: '09:00',
      endTime: '18:00',
      startPunch: true,
      endPunch: true,
      punchRange: {
        start: { beforeMinutes: 0, afterMinutes: 0 },
        end: { beforeMinutes: 0, afterMinutes: 0 }
      }
    }
  ]);
  const [restTimes, setRestTimes] = useState([
    { startTime: '12:00', endTime: '13:00' }
  ]);
  const [flexiblePunch, setFlexiblePunch] = useState(true);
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
  const [conflictSource, setConflictSource] = useState<'first' | 'second'>('second'); // 追踪是哪个选项触发了冲突
  const [lateEarlyMaxLateMinutes, setLateEarlyMaxLateMinutes] = useState('1小时');
  const [lateEarlyMaxEarlyMinutes, setLateEarlyMaxEarlyMinutes] = useState('1小时');
  
  // 级联选择器状态
  const [showLateEarlyLateTimeCascader, setShowLateEarlyLateTimeCascader] = useState(false);
  const [showLateEarlyEarlyTimeCascader, setShowLateEarlyEarlyTimeCascader] = useState(false);
  const [lateEarlyLateCascaderPosition, setLateEarlyLateCascaderPosition] = useState({ top: 0, left: 0 });
  const [lateEarlyEarlyCascaderPosition, setLateEarlyEarlyCascaderPosition] = useState({ top: 0, left: 0 });
  const lateEarlyLateButtonRef = useRef<HTMLButtonElement>(null);
  const lateEarlyEarlyButtonRef = useRef<HTMLButtonElement>(null);

  // "允许晚到晚走、早到早走"部分���时间值和级联选择器状态
  const [allowLateEarlyMaxLateMinutes, setAllowLateEarlyMaxLateMinutes] = useState('1小时');
  const [allowLateEarlyMaxEarlyMinutes, setAllowLateEarlyMaxEarlyMinutes] = useState('1小时');
  const [showAllowLateEarlyLateTimeCascader, setShowAllowLateEarlyLateTimeCascader] = useState(false);
  const [showAllowLateEarlyEarlyTimeCascader, setShowAllowLateEarlyEarlyTimeCascader] = useState(false);
  const [allowLateEarlyLateCascaderPosition, setAllowLateEarlyLateCascaderPosition] = useState({ top: 0, left: 0 });
  const [allowLateEarlyEarlyCascaderPosition, setAllowLateEarlyEarlyCascaderPosition] = useState({ top: 0, left: 0 });
  const allowLateEarlyLateButtonRef = useRef<HTMLButtonElement>(null);
  const allowLateEarlyEarlyButtonRef = useRef<HTMLButtonElement>(null);
  const [showLateEarlyTooltip, setShowLateEarlyTooltip] = useState(false);

  // 加班晚走规则的级联选择器状态
  const [activeOvertimeCascader, setActiveOvertimeCascader] = useState<string | null>(null);
  const overtimeButtonRefs = useRef<{ [key: string]: React.RefObject<HTMLButtonElement> }>({});

  // 错误提示弹窗状态
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // 自动打开新增班次侧边栏
  useEffect(() => {
    if (autoShowAddShift) {
      setShowAddShiftDrawer(true);
    }
  }, [autoShowAddShift]);

  // 计算打卡次数
  const punchCount = workTimes.length * 2;
  const isMultiplePunch = workTimes.length > 1;

  // 下班晚走第二天晚到规则
  const [overtimeCalcRule, setOvertimeCalcRule] = useState<'onlyIndoor' | 'both'>('onlyIndoor');
  const [overtimeApplyRule, setOvertimeApplyRule] = useState<'firstLast' | 'all'>('firstLast'); // 生效范围：仅第一次上班最后一次下班 或 每次上下班
  const [overtimeRules, setOvertimeRules] = useState([
    { lateWorkHours: 3.0, lateArriveHours: 1.0 }
  ]);

  // 添加上下班时间
  const handleAddWorkTime = () => {
    if (workTimes.length >= 10) return;
    setWorkTimes([...workTimes, {
      startTime: '',
      endTime: '',
      startPunch: true,
      endPunch: true,
      punchRange: {
        start: { beforeMinutes: 0, afterMinutes: 0 },
        end: { beforeMinutes: 0, afterMinutes: 0 }
      }
    }]);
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

  // 删除上下班时间
  const handleDeleteWorkTime = (index: number) => {
    if (workTimes.length === 1) return; // 至少保留一条
    setWorkTimes(workTimes.filter((_, i) => i !== index));
  };

  // 更新上下班时间
  const handleUpdateWorkTime = (index: number, field: string, value: any) => {
    const newWorkTimes = [...workTimes];
    if (field === 'startTime' || field === 'endTime') {
      newWorkTimes[index][field] = value;
    } else if (field === 'startPunch' || field === 'endPunch') {
      newWorkTimes[index][field] = value;
    }
    setWorkTimes(newWorkTimes);
  };

  // 尝试关闭打卡
  const handleTryClosePunch = (index: number, type: 'start' | 'end') => {
    setConfirmDialogAction(() => () => {
      handleUpdateWorkTime(index, type === 'start' ? 'startPunch' : 'endPunch', false);
      setShowConfirmDialog(false);
    });
    setShowConfirmDialog(true);
  };

  // 处理允许晚到晚走、早到早走的勾选
  const handleAllowLateEarlyLeaveChange = (checked: boolean) => {
    // 如果要勾选，并且已经勾选了"晚到、早走��分钟不记为���常"，则弹出确认对话框
    if (checked && lateEarlyMinutes) {
      setConflictSource('first'); // 标记是第一个选项触发的冲突
      setShowFlexibleConflictDialog(true);
    } else {
      setAllowLateEarlyLeave(checked);
    }
  };

  // 处理晚到早走几分钟不记为异常的勾选
  const handleLateEarlyMinutesChange = (checked: boolean) => {
    // 如果要勾选，并且已经勾选了"允许晚到晚走、早到早走"，则弹出确认对话框
    if (checked && allowLateEarlyLeave) {
      setConflictSource('second'); // ���记是第二个选项触发的冲突
      setShowFlexibleConflictDialog(true);
    } else {
      setLateEarlyMinutes(checked);
    }
  };

  // 确认开启弹性打卡规则（处理互斥冲突）
  const handleConfirmFlexibleConflict = () => {
    if (conflictSource === 'first') {
      // 如果是第一个选项触发的冲突，取消第二个选项，开启第一个选项
      setLateEarlyMinutes(false); // 取消"晚到、早走几分钟不记为异常"
      setAllowLateEarlyLeave(true); // 开启"允许晚到晚走、早到早走"
    } else {
      // 如果是第二个选项触发的冲突，取消第一个选项，开启第二个选项
      setAllowLateEarlyLeave(false); // 取消"允许晚到晚走、早到��走"
      setLateEarlyMinutes(true); // 开启"晚到、早走几分钟���记为异常"
    }
    setShowFlexibleConflictDialog(false);
  };

  // 获取或创建加班规则按钮的 ref
  const getOvertimeButtonRef = (key: string) => {
    if (!overtimeButtonRefs.current[key]) {
      overtimeButtonRefs.current[key] = { current: null } as React.RefObject<HTMLButtonElement>;
    }
    return overtimeButtonRefs.current[key];
  };

  // 将小时数转换为级联选择器格式
  const hoursToOvertimeCascaderValue = (hours: number): string => {
    if (hours === 0) return '不限';
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    if (minutes === 0) {
      return `${wholeHours}小时`;
    }
    return `${wholeHours}小时${minutes}分钟`;
  };

  // 将级联选择器格式转换为小时数
  const overtimeCascaderValueToHours = (value: string): number => {
    if (value === '不限') return 0;
    
    const hourMatch = value.match(/(\d+)小时/);
    const minuteMatch = value.match(/(\d+)分钟/);
    
    const hours = hourMatch ? parseInt(hourMatch[1]) : 0;
    const minutes = minuteMatch ? parseInt(minuteMatch[1]) : 0;
    
    return hours + minutes / 60;
  };

  // 计算时间加上小时数后的时间字符串
  const addHoursToTime = (timeStr: string, hours: number): string => {
    if (!timeStr || timeStr === '') return '--:--';
    
    const [hourStr, minuteStr] = timeStr.split(':');
    const totalMinutes = parseInt(hourStr) * 60 + parseInt(minuteStr) + Math.round(hours * 60);
    
    // 处理跨天情况
    const finalMinutes = totalMinutes % (24 * 60);
    const finalHours = Math.floor(finalMinutes / 60);
    const finalMins = finalMinutes % 60;
    
    return `${String(finalHours).padStart(2, '0')}:${String(finalMins).padStart(2, '0')}`;
  };

  // 打开晚到时间级联选择器
  const handleOpenLateEarlyLateCascader = () => {
    if (lateEarlyLateButtonRef.current) {
      const rect = lateEarlyLateButtonRef.current.getBoundingClientRect();
      console.log('LateEarly Late Button rect:', rect);
      const pos = {
        top: rect.bottom + 4,
        left: rect.left,
      };
      console.log('LateEarly Late Cascader position:', pos);
      setLateEarlyLateCascaderPosition(pos);
      setShowLateEarlyLateTimeCascader(true);
    }
  };

  // 打开早走时间级联选择器
  const handleOpenLateEarlyEarlyCascader = () => {
    if (lateEarlyEarlyButtonRef.current) {
      const rect = lateEarlyEarlyButtonRef.current.getBoundingClientRect();
      console.log('LateEarly Early Button rect:', rect);
      const pos = {
        top: rect.bottom + 4,
        left: rect.left,
      };
      console.log('LateEarly Early Cascader position:', pos);
      setLateEarlyEarlyCascaderPosition(pos);
      setShowLateEarlyEarlyTimeCascader(true);
    }
  };

  // 打开"允许晚到晚走、早到早走"部分的晚到时间级联选择器
  const handleOpenAllowLateEarlyLateCascader = () => {
    if (allowLateEarlyLateButtonRef.current) {
      const rect = allowLateEarlyLateButtonRef.current.getBoundingClientRect();
      console.log('Button rect:', rect);
      const pos = {
        top: rect.bottom + 4,
        left: rect.left,
      };
      console.log('Cascader position:', pos);
      setAllowLateEarlyLateCascaderPosition(pos);
      setShowAllowLateEarlyLateTimeCascader(true);
    }
  };

  // 打开"允许晚到晚走、早到早走"部分的早走时间级联选择器
  const handleOpenAllowLateEarlyEarlyCascader = () => {
    if (allowLateEarlyEarlyButtonRef.current) {
      const rect = allowLateEarlyEarlyButtonRef.current.getBoundingClientRect();
      console.log('AllowLateEarly Early Button rect:', rect);
      const pos = {
        top: rect.bottom + 4,
        left: rect.left,
      };
      console.log('AllowLateEarly Early Cascader position:', pos);
      setAllowLateEarlyEarlyCascaderPosition(pos);
      setShowAllowLateEarlyEarlyTimeCascader(true);
    }
  };

  // 打开打卡时段设置弹窗
  const handleOpenPunchTimeSetting = (index: number, type: 'start' | 'end') => {
    setPunchTimeModalIndex(index);
    setPunchTimeModalType(type);
    setShowPunchTimeSettingModal(true);
  };

  // 打开统一打卡时范围设置
  const handleOpenUnifiedPunchTimeSetting = () => {
    setPunchTimeModalIndex(-1); // 使用-1表示统一设置
    setPunchTimeModalType('start');
    setShowPunchTimeRangeModal(true);
  };

  // 认打卡时段设置
  const handleConfirmPunchTimeRange = (range: { beforeMinutes: number; afterMinutes: number }) => {
    const newWorkTimes = [...workTimes];
    
    if (punchTimeModalIndex === -1) {
      // 统一设置所有班次的上下班打卡时段
      newWorkTimes.forEach(workTime => {
        workTime.punchRange.start = range;
        workTime.punchRange.end = range;
      });
    } else {
      // 设置单个班次的指定打卡时段
      if (punchTimeModalType === 'start') {
        newWorkTimes[punchTimeModalIndex].punchRange.start = range;
      } else {
        newWorkTimes[punchTimeModalIndex].punchRange.end = range;
      }
    }
    
    setWorkTimes(newWorkTimes);
  };

  // 扩展班次数据用于测试分页
  const [allShifts, setAllShifts] = useState([
    { 
      id: 1, 
      name: '0001', 
      time: '12:05-23:57',
      shiftName: '0001',
      workTimes: [{ startTime: '12:05', endTime: '23:57', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }],
      restTimes: [{ startTime: '12:00', endTime: '13:00' }],
      enableRestTime: true,
      flexiblePunch: true,
      selectedPersons: [{ id: '6', name: '赵佳宇', avatar: '赵', avatarColor: '#FF6B4A' }],
      allowLateEarlyLeave: false,
      overtimeNextDayLate: false,
      seriousLateEnabled: false,
      seriousLateMinutes: 30,
      absentLateEnabled: false,
      absentLateMinutes: 30
    },
    { 
      id: 2, 
      name: '0904', 
      time: '08:00-17:00',
      shiftName: '0904',
      workTimes: [{ startTime: '08:00', endTime: '17:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }],
      restTimes: [{ startTime: '12:00', endTime: '13:00' }],
      enableRestTime: true,
      flexiblePunch: true,
      selectedPersons: [],
      allowLateEarlyLeave: false,
      overtimeNextDayLate: false,
      seriousLateEnabled: false,
      seriousLateMinutes: 30,
      absentLateEnabled: false,
      absentLateMinutes: 30
    },
    { 
      id: 3, 
      name: '0905', 
      time: '20:00-次日08:00',
      shiftName: '0905',
      workTimes: [{ startTime: '20:00', endTime: '08:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }],
      restTimes: [],
      enableRestTime: false,
      flexiblePunch: false,
      selectedPersons: [],
      allowLateEarlyLeave: false,
      overtimeNextDayLate: false,
      seriousLateEnabled: false,
      seriousLateMinutes: 30,
      absentLateEnabled: false,
      absentLateMinutes: 30
    },
    { id: 4, name: '789', time: '14:40-14:50', shiftName: '789', workTimes: [{ startTime: '14:40', endTime: '14:50', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 5, name: 'A1C', time: '08:00-13:00 16:00-23:00', shiftName: 'A1C', workTimes: [{ startTime: '08:00', endTime: '13:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }, { startTime: '16:00', endTime: '23:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 6, name: 'A1甲', time: '08:00-16:00', shiftName: 'A1甲', workTimes: [{ startTime: '08:00', endTime: '16:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [{ startTime: '12:00', endTime: '13:00' }], enableRestTime: true, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 7, name: 'A1D', time: '06:00-20:00', shiftName: 'A1D', workTimes: [{ startTime: '06:00', endTime: '20:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 8, name: 'A2D', time: '12:00-次日06:00', shiftName: 'A2D', workTimes: [{ startTime: '12:00', endTime: '06:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 9, name: 'A2T', time: '08:00-17:00', shiftName: 'A2T', workTimes: [{ startTime: '08:00', endTime: '17:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 10, name: 'A3', time: '08:00-16:30', shiftName: 'A3', workTimes: [{ startTime: '08:00', endTime: '16:30', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 11, name: 'B1', time: '09:00-18:00', shiftName: 'B1', workTimes: [{ startTime: '09:00', endTime: '18:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 12, name: 'B2', time: '10:00-19:00', shiftName: 'B2', workTimes: [{ startTime: '10:00', endTime: '19:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 13, name: 'B3', time: '11:00-20:00', shiftName: 'B3', workTimes: [{ startTime: '11:00', endTime: '20:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 14, name: 'C1', time: '07:00-15:00', shiftName: 'C1', workTimes: [{ startTime: '07:00', endTime: '15:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 15, name: 'C2', time: '15:00-23:00', shiftName: 'C2', workTimes: [{ startTime: '15:00', endTime: '23:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 16, name: 'C3', time: '23:00-次日07:00', shiftName: 'C3', workTimes: [{ startTime: '23:00', endTime: '07:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 17, name: 'D1', time: '08:30-17:30', shiftName: 'D1', workTimes: [{ startTime: '08:30', endTime: '17:30', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 18, name: 'D2', time: '09:30-18:30', shiftName: 'D2', workTimes: [{ startTime: '09:30', endTime: '18:30', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 19, name: 'E1', time: '06:00-14:00', shiftName: 'E1', workTimes: [{ startTime: '06:00', endTime: '14:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 20, name: 'E2', time: '14:00-22:00', shiftName: 'E2', workTimes: [{ startTime: '14:00', endTime: '22:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 21, name: 'E3', time: '22:00-次日06:00', shiftName: 'E3', workTimes: [{ startTime: '22:00', endTime: '06:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 22, name: 'F1', time: '08:00-12:00 14:00-18:00', shiftName: 'F1', workTimes: [{ startTime: '08:00', endTime: '12:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }, { startTime: '14:00', endTime: '18:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 23, name: 'F2', time: '09:00-13:00 15:00-19:00', shiftName: 'F2', workTimes: [{ startTime: '09:00', endTime: '13:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }, { startTime: '15:00', endTime: '19:00', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 24, name: 'G1', time: '07:30-16:30', shiftName: 'G1', workTimes: [{ startTime: '07:30', endTime: '16:30', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
    { id: 25, name: 'G2', time: '16:30-次日01:30', shiftName: 'G2', workTimes: [{ startTime: '16:30', endTime: '01:30', startPunch: true, endPunch: true, punchRange: { start: { beforeMinutes: 0, afterMinutes: 0 }, end: { beforeMinutes: 0, afterMinutes: 0 } } }], restTimes: [], enableRestTime: false, flexiblePunch: true, selectedPersons: [], allowLateEarlyLeave: false, overtimeNextDayLate: false, seriousLateEnabled: false, seriousLateMinutes: 30, absentLateEnabled: false, absentLateMinutes: 30 },
  ]);

  // 根据筛选条件过滤数据
  const filteredShifts = allShifts.filter(shift => {
    // 根据班次类型筛选
    const typeMatch = filterType === '全部班次' || 
      (filterType === '我管理的班次' && shift.selectedPersons.length > 0);
    
    // 根据搜索关键词筛选
    const keywordMatch = searchKeyword === '' || 
      shift.name.toLowerCase().includes(searchKeyword.toLowerCase());
    
    return typeMatch && keywordMatch;
  });

  // 根据当前页码和每页条数计算要显示的数据
  const totalRecords = filteredShifts.length;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const displayedShifts = filteredShifts.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1); // 重置到第一页
  };

  // 打开新增班次侧边栏
  const handleAddShift = () => {
    setIsEditMode(false);
    setEditingShiftId(null);
    // 重置表单为默认值
    setShiftName('');
    setWorkTimes([{
      startTime: '09:00',
      endTime: '18:00',
      startPunch: true,
      endPunch: true,
      punchRange: {
        start: { beforeMinutes: 0, afterMinutes: 0 },
        end: { beforeMinutes: 0, afterMinutes: 0 }
      }
    }]);
    setRestTimes([{ startTime: '12:00', endTime: '13:00' }]);
    setFlexiblePunch(true);
    setSelectedPersons([{ id: '6', name: '赵佳宇', avatar: '赵', avatarColor: '#FF6B4A' }]);
    setEnableRestTime(true);
    setAllowLateEarlyLeave(false);
    setOvertimeNextDayLate(false);
    setSeriousLateEnabled(false);
    setSeriousLateMinutes(30);
    setAbsentLateEnabled(false);
    setAbsentLateMinutes(30);
    setShowMoreSettings(false);
    setShowAddShiftDrawer(true);
  };

  // 加载班次数据到表单（编辑模式）
  const loadShiftData = (shiftId: number) => {
    const shift = allShifts.find(s => s.id === shiftId);
    if (!shift) return;

    setIsEditMode(true);
    setEditingShiftId(shiftId);
    setShiftName(shift.shiftName);
    setWorkTimes(JSON.parse(JSON.stringify(shift.workTimes))); // 深拷贝
    setRestTimes(JSON.parse(JSON.stringify(shift.restTimes)));
    setEnableRestTime(shift.enableRestTime);
    setFlexiblePunch(shift.flexiblePunch);
    setSelectedPersons(JSON.parse(JSON.stringify(shift.selectedPersons)));
    setAllowLateEarlyLeave(shift.allowLateEarlyLeave);
    setOvertimeNextDayLate(shift.overtimeNextDayLate);
    setSeriousLateEnabled(shift.seriousLateEnabled);
    setSeriousLateMinutes(shift.seriousLateMinutes);
    setAbsentLateEnabled(shift.absentLateEnabled);
    setAbsentLateMinutes(shift.absentLateMinutes);
    setShowMoreSettings(false);
    setShowAddShiftDrawer(true);
  };

  // 保存班次（新增或编辑）
  const handleSaveShift = () => {
    // 验证必填项
    if (!shiftName || shiftName.trim() === '') {
      setErrorMessage('班次名称不能为空');
      setShowErrorDialog(true);
      return;
    }

    // 生成显示用的时间字符串
    const timeStr = workTimes.map(wt => {
      if (!wt.startTime || !wt.endTime) return '';
      // 判断是否跨天
      const [startHour] = wt.startTime.split(':').map(Number);
      const [endHour] = wt.endTime.split(':').map(Number);
      const isCrossDay = endHour < startHour;
      return `${wt.startTime}-${isCrossDay ? '次日' : ''}${wt.endTime}`;
    }).filter(Boolean).join(' ');

    const shiftData = {
      name: shiftName,
      time: timeStr,
      shiftName: shiftName,
      workTimes: JSON.parse(JSON.stringify(workTimes)),
      restTimes: JSON.parse(JSON.stringify(restTimes)),
      enableRestTime,
      flexiblePunch,
      selectedPersons: JSON.parse(JSON.stringify(selectedPersons)),
      allowLateEarlyLeave,
      overtimeNextDayLate,
      seriousLateEnabled,
      seriousLateMinutes,
      absentLateEnabled,
      absentLateMinutes
    };

    if (isEditMode && editingShiftId !== null) {
      // 编辑模式：更新现有班次
      setAllShifts(allShifts.map(shift => 
        shift.id === editingShiftId 
          ? { ...shift, ...shiftData }
          : shift
      ));
    } else {
      // 新增模式：添加新班次到列表最上方
      const newId = Math.max(...allShifts.map(s => s.id)) + 1;
      setAllShifts([{ id: newId, ...shiftData }, ...allShifts]);
    }

    setShowAddShiftDrawer(false);
  };

  // 打开删除确��弹窗
  const handleDeleteClick = (shiftId: number) => {
    setDeletingShiftId(shiftId);
    setShowDeleteDialog(true);
  };

  // 确认删除班次
  const handleConfirmDelete = () => {
    if (deletingShiftId !== null) {
      setAllShifts(allShifts.filter(shift => shift.id !== deletingShiftId));
      setDeletingShiftId(null);
    }
    setShowDeleteDialog(false);
  };

  return (
    <div className="bg-[rgb(255,255,255)] h-full flex flex-col">
      {/* 固定标题栏 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-[4px] flex-shrink-0 h-[48px]">
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>班次管理</h1>
        <img 
          src={videoButtonImg}
          alt="视频说明"
          className="cursor-pointer"
          style={{ width: '58px', height: '16px', objectFit: 'cover' }}
          onClick={() => window.open('https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L7e3RmQMLxWAEZ0maP', '_blank')}
        />
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto p-[20px]">
        <div className="mb-[60px]">
          <div className="mb-[13px] flex items-center justify-between gap-3">
            <div className="flex gap-3">
              <Button 
                className="bg-[rgb(0,137,255)] hover:bg-[#29A2FF] rounded text-[14px]" 
                style={{ width: '110px', height: '32px' }}
                onClick={handleAddShift}
              >
                + 新增班次
              </Button>
              <Button 
                variant="outline" 
                className="text-gray-900 border-gray-300 rounded text-[14px]"
                style={{ width: '122px', height: '32px' }}
                onClick={() => setShowVersionUpgradeModal(true)}
              >
                导出班次 <span className="ml-1 text-xs text-blue-600 border border-blue-600 px-1.5 py-0.5 rounded leading-none">付费</span>
              </Button>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative" style={{ width: '130px', height: '32px' }}>
                <button
                  className="w-full h-full flex items-center justify-between px-3 border border-gray-200 rounded text-[14px] hover:border-gray-300 bg-white"
                  onClick={() => setShowFilterMenu(!showFilterMenu)}
                >
                  {filterType}
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>
                {showFilterMenu && (
                  <div className="absolute top-full mt-1 w-full bg-white border border-gray-200 rounded shadow-lg z-10">
                    <button
                      className="block w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100"
                      onClick={() => {
                        setFilterType('全部班次');
                        setShowFilterMenu(false);
                        setCurrentPage(1); // 切换筛选时重置到第一页
                      }}
                    >
                      全部班次
                    </button>
                    <button
                      className="block w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100"
                      onClick={() => {
                        setFilterType('我管理的班次');
                        setShowFilterMenu(false);
                        setCurrentPage(1); // 切换筛选时重置到第一页
                      }}
                    >
                      我管理的班次
                    </button>
                  </div>
                )}
              </div>
              <div className="relative" style={{ width: '212px', height: '32px' }}>
                <input
                  type="text"
                  placeholder="请输入班次名称"
                  value={searchKeyword}
                  onChange={(e) => {
                    setSearchKeyword(e.target.value);
                    setCurrentPage(1); // 搜索时重置到第一页
                  }}
                  className="w-full h-full pl-3 pr-10 border border-gray-200 rounded text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>

          <div style={{ position: 'relative', overflow: 'visible' }}>
            <Card className="rounded-[0px] border-0" style={{ overflow: 'visible' }}>
              <div style={{ overflowX: 'auto', overflowY: 'visible' }}>
                <table className="w-full" style={{ overflow: 'visible' }}>
                  <thead className="bg-[#F1F2F3] border-b border-[#E8E8E8]" style={{ overflow: 'visible', position: 'relative', zIndex: 2 }}>
                    <tr className="h-[45px]" style={{ overflow: 'visible' }}>
                  <th className="px-4 text-left text-[14px] font-medium text-[#171A1D99]" style={{ width: '20%' }}>班次名称</th>
                  <th className="px-4 text-left text-[14px] font-medium text-[#171A1D99]" style={{ width: '60%' }}>考勤时间</th>
                  <th className="px-4 text-left text-[14px] font-medium text-[#171A1D99]" style={{ width: '20%', position: 'relative', overflow: 'visible' }}>
                    <div className="flex items-center gap-1">
                      操作
                      <TooltipProvider>
                        <Tooltip delayDuration={0}>
                          <TooltipTrigger asChild>
                            <div className="inline-block">
                              <svg className="w-[14px] h-[14px] cursor-pointer hover:opacity-80" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                                <path d="M512 64a448 448 0 1 1 0 896A448 448 0 0 1 512 64z m0 71.972571a375.954286 375.954286 0 1 0 0 752.054858A375.954286 375.954286 0 0 0 512 135.972571z m35.181714 266.020572c12.361143 0 21.796571 2.486857 28.672 8.045714 7.314286 5.997714 11.044571 14.043429 11.044572 23.917714 0 10.971429-11.190857 52.589714-33.060572 123.172572l-4.096 13.677714C517.778286 676.498286 512.731429 698.514286 512.731429 720.384c0 3.510857 0.731429 6.070857 2.194285 7.68 1.462857 1.755429 2.340571 2.340571 2.706286 2.340571 8.265143 0 35.766857-20.333714 78.262857-59.245714l8.777143 0.146286 19.456 18.944-0.146286 9.289143-2.779428 2.56c-45.568 41.691429-77.677714 67.584-98.889143 79.213714l-1.682286 0.877714c-21.357714 11.702857-39.058286 17.773714-53.248 17.773715a44.324571 44.324571 0 0 1-32.914286-12.726858 49.371429 49.371429 0 0 1-11.922285-34.596571c0-42.130286 13.531429-97.645714 64.219428-257.243429a57.197714 57.197714 0 0 0 3.291429-17.92V476.891429c0-2.56-0.438857-2.706286-2.852572-2.706286a41.179429 41.179429 0 0 0-19.748571 6.802286l-0.512 0.219428c-7.972571 4.900571-25.380571 20.260571-55.808 49.005714l-8.265143 0.438858-22.089143-16.822858-0.731428-9.508571 2.048-2.194286c33.572571-35.84 63.634286-61.001143 91.209143-76.288 28.525714-15.872 53.174857-23.844571 73.874285-23.844571z m51.565715-157.988572c11.776 0 22.162286 4.169143 30.134857 12.141715 8.045714 7.972571 12.141714 18.285714 12.141714 30.866285a64.658286 64.658286 0 0 1-17.554286 41.910858 51.2 51.2 0 0 1-39.131428 18.505142 40.448 40.448 0 0 1-29.622857-12.141714 43.373714 43.373714 0 0 1-12.141715-31.670857c0-16.676571 5.339429-30.427429 16.603429-42.276571a53.101714 53.101714 0 0 1 39.497143-17.334858z" fill="#999B9E" />
                              </svg>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent 
                            side="top" 
                            align="center"
                            className="bg-black text-white text-[14px] leading-[22px] px-4 py-3 rounded-lg border-0 shadow-lg relative"
                            style={{ maxWidth: '310px' }}
                          >
                            <p>班次负责人默认为班次的创建人，有班次的全部设置权限和删除权限，可以添加其他的管理员协同管理</p>
                            <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-black mt-[-1px]" />
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {displayedShifts.map((shift) => (
                  <tr key={shift.id} className="hover:bg-gray-50" style={{ position: 'relative', zIndex: 1 }}>
                    <td className="px-4 py-4 text-[14px]">
                      <span 
                        className="text-sm text-blue-600 hover:underline cursor-pointer"
                        onClick={() => loadShiftData(shift.id)}
                      >
                        {shift.name}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">{shift.time}</td>
                    <td className="px-4 py-4 text-[14px]">
                      <div className="flex gap-2 text-sm">
                        <button 
                          className="text-blue-600 cursor-pointer text-[14px]"
                          onClick={() => loadShiftData(shift.id)}
                        >
                          编辑
                        </button>
                        <button 
                          className="text-blue-600 cursor-pointer"
                          onClick={() => handleDeleteClick(shift.id)}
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

              <Pagination
                totalRecords={totalRecords}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </Card>
          </div>
        </div>
      </div>

      {/* 新增班次抽屉 */}
      <StandardDrawer
        title={isEditMode ? "编辑班次" : "新增班次"}
        open={showAddShiftDrawer}
        onOpenChange={(open) => { if (!open) setShowAddShiftDrawer(false); }}
        onConfirm={handleSaveShift}
        onCancel={() => setShowAddShiftDrawer(false)}
        shouldConfirmClose={true}
        closeConfirmText="你修改的设置尚未保存，确定要离开吗？"
        onInteractOutside={(e) => {
          if (showPersonSelector || showPunchTimeSettingModal || showPunchTimeRangeModal || showConfirmDialog || showTimePicker || showFlexibleConflictDialog || showRestTimePicker || showErrorDialog) {
            e.preventDefault();
          }
        }}
      >
        <div style={{ padding: '16px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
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
                className="focus:outline-none focus:border-[#40A9FF] transition-colors"
                style={{
                  width: '312px',
                  height: '32px',
                  padding: '0 12px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* 2. 班次责 */}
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
                  {/* 悬浮提示 */}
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
                      班次责默为班次的创建人��有班次的全部设置权限和删除权限，可以添加其他的管理员协同管理。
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
                onClick={() => {
                  // 打开人员选择弹窗的逻辑
                  setShowPersonSelector(true);
                }}
              >
                {/* 左侧：标签容器 */}
                <div 
                  className="flex items-center gap-2 flex-wrap"
                  style={{ flex: 1, minWidth: 0 }}
                >
                  {selectedPersons.length === 0 ? (
                    <span style={{ color: '#BFBFBF', fontSize: '14px' }}>请选择管理员</span>
                  ) : (
                    selectedPersons.map(person => (
                      <div 
                        key={person.id}
                        className="flex items-center gap-1.5 pl-2 pr-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: '#F5F5F5',
                          fontSize: '14px',
                          color: '#262626'
                        }}
                      >
                        {/* 左侧小图标 */}
                        <svg 
                          viewBox="0 0 1126 1024" 
                          xmlns="http://www.w3.org/2000/svg"
                          style={{
                            width: '14px',
                            height: '14px',
                            display: 'inline-block',
                            flexShrink: 0
                          }}
                        >
                          <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#8a8a8a"/>
                        </svg>
                        <span>{person.name}</span>
                        <div
                          className="hidden hover:bg-gray-300 rounded-full p-0.5 transition-colors cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            // 删除人员的逻辑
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

                {/* 右侧：下拉图标 */}
                <ChevronDown 
                  className="flex-shrink-0"
                  style={{
                    width: '14px',
                    height: '14px',
                    color: '#00000073',
                    marginLeft: '8px'
                  }}
                />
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
                  {/* 悬浮提示 */}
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
                      打卡时间范外打卡不���入考勤
                    </div>
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* 上下班卡片列表 */}
                {workTimes.map((workTime, index) => (
                  <div
                    key={index}
                    style={{
                      border: '1px solid #E8E8E8',
                      borderRadius: '4px',
                      padding: '12px',
                      backgroundColor: '#F5F6F6',
                      marginTop: '20px'
                    }}
                  >
                    {/* 卡片标题 - 只在有多个班次时显示 */}
                    {workTimes.length > 1 && (
                      <div className="flex items-center justify-between mb-3">
                        <span style={{ fontSize: '14px', color: '#262626', fontWeight: 600 }}>
                          第{index + 1}次上下班
                        </span>
                        {index > 0 && (
                          <button
                            className="hover:opacity-80 transition-opacity text-[14px]"
                            onClick={() => handleDeleteWorkTime(index)}
                          >
                            <XCircle className="w-[14px] h-[14px]" style={{ color: '#FF5219' }} />
                          </button>
                        )}
                      </div>
                    )}

                    {/* 上班时间行 */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#717375', width: '80px' }}>
                          上班时间
                        </span>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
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
                      </div>
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <label className="flex items-center cursor-pointer" style={{ gap: '4px' }}>
                          <input
                            type="checkbox"
                            checked={workTime.startPunch}
                            onChange={(e) => {
                              if (!e.target.checked) {
                                // 打开关闭确认对话框
                                handleTryClosePunch(index, 'start');
                              } else {
                                handleUpdateWorkTime(index, 'startPunch', e.target.checked);
                              }
                            }}
                            disabled={workTimes.length === 1}
                            className="w-4 h-4 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                            style={{ accentColor: '#1890FF' }}
                          />
                          <span style={{ 
                            fontSize: '14px', 
                            color: workTimes.length === 1 ? '#BFBFBF' : (workTime.startPunch ? '#262626' : '#8C8C8C')
                          }}>
                            打卡
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* 下班时间行 */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#717375', width: '80px' }}>
                          下班时间
                        </span>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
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
                        </div>
                        {/* 跨天标签 - 在输入框右侧 */}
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
                                // 打开关闭确认对话框
                                handleTryClosePunch(index, 'end');
                              } else {
                                handleUpdateWorkTime(index, 'endPunch', e.target.checked);
                              }
                            }}
                            className="w-4 h-4 cursor-pointer"
                            style={{ accentColor: '#1890FF' }}
                          />
                          <span style={{ 
                            fontSize: '14px', 
                            color: workTime.endPunch ? '#262626' : '#8C8C8C' 
                          }}>
                            打卡
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. 休息时间 - 只在有1个上下班时间时显示 */}
            {workTimes.length === 1 && (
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
                    style={{ 
                      fontSize: '14px', 
                      color: restTimes.length >= 3 ? '#BFBFBF' : '#1890FF', 
                      fontWeight: 700 
                    }}
                  >
                    添加
                  </button>
                )}
              </div>
              
              {enableRestTime && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {restTimes.map((restTime, index) => (
                    <div
                      key={index}
                      className="flex items-center"
                      style={{
                        gap: '24px'
                      }}
                    >
                      {/* 休息开始 */}
                      <div className="flex items-center" style={{ gap: '1px' }}>
                        <span style={{ fontSize: '14px', color: '#717375', width: '80px' }}>
                          休息开始：
                        </span>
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

                      {/* 休息结束 */}
                      <div className="flex items-center" style={{ gap: '1px' }}>
                        <span style={{ fontSize: '14px', color: '#717375', width: '80px' }}>
                          休息结束：
                        </span>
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

                      {/* 删除按钮 - 只在有多条休息时间时显示 */}
                      {restTimes.length > 1 && (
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
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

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

                  {/* 展开的子选项 */}
                  {allowLateEarlyLeave && (
                    <div style={{ paddingLeft: '22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {/* 上班最多可晚到 */}
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#262626', minWidth: '120px' }}>上班最多可晚到：</span>
                        <div className="relative" style={{ width: '120px' }}>
                          <button
                            ref={allowLateEarlyLateButtonRef}
                            className="w-full flex items-center justify-between px-3 py-1.5 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                            style={{
                              fontSize: '14px',
                              color: '#262626',
                              height: '32px'
                            }}
                            onClick={handleOpenAllowLateEarlyLateCascader}
                          >
                            <span>{allowLateEarlyMaxLateMinutes}</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        <span style={{ fontSize: '14px', color: '#262626' }}>上班晚到几分钟，下班须晚走几分钟</span>
                      </div>

                      {/* 下班最多可早走 */}
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#262626', minWidth: '120px' }}>下班最多可早走：</span>
                        <div className="relative" style={{ width: '120px' }}>
                          <button
                            ref={allowLateEarlyEarlyButtonRef}
                            className="w-full flex items-center justify-between px-3 py-1.5 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                            style={{
                              fontSize: '14px',
                              color: '#262626',
                              height: '32px'
                            }}
                            onClick={handleOpenAllowLateEarlyEarlyCascader}
                          >
                            <span>{allowLateEarlyMaxEarlyMinutes}</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        <span style={{ fontSize: '14px', color: '#262626' }}>上班早到几分钟，下班可早走几分钟</span>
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

                  {/* 展开的子选项 */}
                  {lateEarlyMinutes && (
                    <div style={{ paddingLeft: '22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {/* 计算规则 - 仅在多班次时显示 */}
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

                      {/* 上班最多可晚到 */}
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#262626', minWidth: '120px' }}>上班最多可晚到：</span>
                        <div className="relative" style={{ width: '120px' }}>
                          <button
                            ref={lateEarlyLateButtonRef}
                            className="w-full flex items-center justify-between px-3 py-1.5 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                            style={{
                              fontSize: '14px',
                              color: '#262626',
                              height: '32px'
                            }}
                            onClick={handleOpenLateEarlyLateCascader}
                          >
                            <span>{lateEarlyMaxLateMinutes}</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        <span style={{ fontSize: '14px', color: '#262626' }}>晚到{lateEarlyMaxLateMinutes}内不算迟到</span>
                      </div>

                      {/* 下班最多可早走 */}
                      <div className="flex items-center" style={{ gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: '#262626', minWidth: '120px' }}>下班最多可早走：</span>
                        <div className="relative" style={{ width: '120px' }}>
                          <button
                            ref={lateEarlyEarlyButtonRef}
                            className="w-full flex items-center justify-between px-3 py-1.5 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                            style={{
                              fontSize: '14px',
                              color: '#262626',
                              height: '32px'
                            }}
                            onClick={handleOpenLateEarlyEarlyCascader}
                          >
                            <span>{lateEarlyMaxEarlyMinutes}</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        <span style={{ fontSize: '14px', color: '#262626' }}>早走{lateEarlyMaxEarlyMinutes}内不算早退</span>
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
                    {/* 悬浮提示 */}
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

                {/* 下班晚走第二天晚到展开内容 */}
                {overtimeNextDayLate && (
                  <div style={{ marginTop: '16px' }}>
                    {/* 计算规则 */}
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

                    {/* 晚���规则列表 */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {overtimeRules.map((rule, index) => (
                        <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {/* 晚走规则标题 */}
                          <div style={{ fontSize: '14px', color: '#8C8C8C', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span>晚走规则{index + 1}</span>
                            {index > 0 && (
                              <span
                                onClick={() => {
                                  const newRules = overtimeRules.filter((_, i) => i !== index);
                                  setOvertimeRules(newRules);
                                }}
                                style={{
                                  fontSize: '14px',
                                  color: '#1890FF',
                                  cursor: 'pointer'
                                }}
                              >
                                删除
                              </span>
                            )}
                          </div>
                          
                          {/* 规则配置行 */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {/* 第一行：文本 + 输入框 + 文本 */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '14px', color: '#262626' }}>第一天下班后晚走</span>
                              {/* 晚走时间选择器 */}
                              <div style={{ position: 'relative', width: '140px' }}>
                                <button
                                  ref={getOvertimeButtonRef(`lateWork-${index}`) as React.RefObject<HTMLButtonElement>}
                                  className="w-full flex items-center justify-between px-3 py-2 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                                  style={{
                                    fontSize: '14px',
                                    color: '#262626',
                                    height: '32px'
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const key = `lateWork-${index}`;
                                    setActiveOvertimeCascader(activeOvertimeCascader === key ? null : key);
                                  }}
                                >
                                  <span>{hoursToOvertimeCascaderValue(rule.lateWorkHours)}</span>
                                  <svg viewBox="0 0 1024 1024" width="16" height="16" fill="#8C8C8C">
                                    <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                                  </svg>
                                </button>
                                {activeOvertimeCascader === `lateWork-${index}` && (
                                  <HourMinuteCascader
                                    value={hoursToOvertimeCascaderValue(rule.lateWorkHours)}
                                    onChange={(value) => {
                                      const newRules = [...overtimeRules];
                                      newRules[index].lateWorkHours = overtimeCascaderValueToHours(value);
                                      setOvertimeRules(newRules);
                                    }}
                                    onClose={() => setActiveOvertimeCascader(null)}
                                    position={{ top: 0, left: 0 }}
                                    buttonRef={getOvertimeButtonRef(`lateWork-${index}`)}
                                    zIndex={10003}
                                    hideNotSet={false}
                                  />
                                )}
                              </div>
                              <span style={{ fontSize: '14px', color: '#262626' }}>第二天上班可以晚到</span>
                            </div>
                            
                            {/* 第二行：晚到时间输入框 */}
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                              <div style={{ position: 'relative', width: '140px' }}>
                                <button
                                  ref={getOvertimeButtonRef(`lateArrive-${index}`) as React.RefObject<HTMLButtonElement>}
                                  className="w-full flex items-center justify-between px-3 py-2 border border-[#D9D9D9] rounded bg-white hover:border-[#40A9FF] transition-colors"
                                  style={{
                                    fontSize: '14px',
                                    color: '#262626',
                                    height: '32px'
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const key = `lateArrive-${index}`;
                                    setActiveOvertimeCascader(activeOvertimeCascader === key ? null : key);
                                  }}
                                >
                                  <span>{hoursToOvertimeCascaderValue(rule.lateArriveHours)}</span>
                                  <svg viewBox="0 0 1024 1024" width="16" height="16" fill="#8C8C8C">
                                    <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                                  </svg>
                                </button>
                                {activeOvertimeCascader === `lateArrive-${index}` && (
                                  <HourMinuteCascader
                                    value={hoursToOvertimeCascaderValue(rule.lateArriveHours)}
                                    onChange={(value) => {
                                      const newRules = [...overtimeRules];
                                      newRules[index].lateArriveHours = overtimeCascaderValueToHours(value);
                                      setOvertimeRules(newRules);
                                    }}
                                    onClose={() => setActiveOvertimeCascader(null)}
                                    position={{ top: 0, left: 0 }}
                                    buttonRef={getOvertimeButtonRef(`lateArrive-${index}`)}
                                    zIndex={10003}
                                    hideNotSet={false}
                                  />
                                )}
                              </div>
                            </div>

                            {/* 提示文本 */}
                            <div style={{ fontSize: '14px', color: '#8C8C8C', marginTop: '4px' }}>
                              第一天{addHoursToTime(workTimes[0]?.endTime || '', rule.lateWorkHours)}下班，第二天{addHoursToTime(workTimes[0]?.startTime || '', rule.lateArriveHours)}上班不算迟到
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 新增晚走晚��按钮 */}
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
              <div
                style={{
                  padding: '8px 12px 8px 0',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#262626'
                }}
              >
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
              <div style={{ marginTop: '-16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {/* 严重迟到 */}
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

                {/* 旷工迟到 */}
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
        </div>
      </StandardDrawer>

      {/* 人员选择弹窗 */}
      <PersonSelectorModal
        isOpen={showPersonSelector}
        onClose={() => setShowPersonSelector(false)}
        selectedPersons={selectedPersons}
        onConfirm={(persons) => {
          setSelectedPersons(persons);
        }}
      />

      {/* 打卡时段设置弹窗 */}
      <PunchTimeSettingModal
        isOpen={showPunchTimeSettingModal}
        onClose={() => setShowPunchTimeSettingModal(false)}
        workTimeIndex={punchTimeModalIndex}
        punchType={punchTimeModalType}
        initialRange={workTimes[punchTimeModalIndex]?.punchRange[punchTimeModalType] || { beforeMinutes: 30, afterMinutes: 30 }}
        onConfirm={handleConfirmPunchTimeRange}
      />

      {/* 关闭打卡确认对话框 */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        message="关闭后,该时间点员工无需打卡,系统会自动打卡"
        confirmText="知道了"
        showIcon={true}
        singleButton={true}
        onConfirm={confirmDialogAction}
        onCancel={() => setShowConfirmDialog(false)}
      />

      {/* 删除班次确认对话框 */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        message="您是否确认要删除该班次"
        confirmText="确认"
        cancelText="取消"
        showWarningIcon={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />

      {/* 移动端时间选择器 */}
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
        value={currentRestTimeType === 'start' ? restTimes[currentRestTimeIndex]?.startTime : restTimes[currentRestTimeIndex]?.endTime}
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

      {/* 打卡时段范围设置弹窗 */}
      <PunchTimeRangeModal
        isOpen={showPunchTimeRangeModal}
        onClose={() => setShowPunchTimeRangeModal(false)}
        workTimes={workTimes}
        onConfirm={(updatedWorkTimes) => {
          setWorkTimes(updatedWorkTimes);
          setShowPunchTimeRangeModal(false);
        }}
      />

      {/* 弹性打卡冲突确认弹窗 */}
      <FlexiblePunchConflictDialog
        isOpen={showFlexibleConflictDialog}
        onConfirm={handleConfirmFlexibleConflict}
        onCancel={() => setShowFlexibleConflictDialog(false)}
      />

      {/* 晚到时间级联选择器 */}
      {showLateEarlyLateTimeCascader && (
        <HourMinuteCascader
          value={lateEarlyMaxLateMinutes}
          onChange={(value) => setLateEarlyMaxLateMinutes(value)}
          onClose={() => setShowLateEarlyLateTimeCascader(false)}
          position={lateEarlyLateCascaderPosition}
          buttonRef={lateEarlyLateButtonRef}
        />
      )}

      {/* 早走时��级联选择器 */}
      {showLateEarlyEarlyTimeCascader && (
        <HourMinuteCascader
          value={lateEarlyMaxEarlyMinutes}
          onChange={(value) => setLateEarlyMaxEarlyMinutes(value)}
          onClose={() => setShowLateEarlyEarlyTimeCascader(false)}
          position={lateEarlyEarlyCascaderPosition}
          buttonRef={lateEarlyEarlyButtonRef}
        />
      )}

      {/* "���许晚到晚走、早到早走"部分的晚到时间级联选择器 */}
      {showAllowLateEarlyLateTimeCascader && (
        <HourMinuteCascader
          value={allowLateEarlyMaxLateMinutes}
          onChange={(value) => setAllowLateEarlyMaxLateMinutes(value)}
          onClose={() => setShowAllowLateEarlyLateTimeCascader(false)}
          position={allowLateEarlyLateCascaderPosition}
          buttonRef={allowLateEarlyLateButtonRef}
        />
      )}

      {/* "允许晚到晚走、早到早走"部分的���走时间级联选择器 */}
      {showAllowLateEarlyEarlyTimeCascader && (
        <HourMinuteCascader
          value={allowLateEarlyMaxEarlyMinutes}
          onChange={(value) => setAllowLateEarlyMaxEarlyMinutes(value)}
          onClose={() => setShowAllowLateEarlyEarlyTimeCascader(false)}
          position={allowLateEarlyEarlyCascaderPosition}
          buttonRef={allowLateEarlyEarlyButtonRef}
        />
      )}

      {/* 版本升级弹窗 */}
      <VersionUpgradeModal
        isOpen={showVersionUpgradeModal}
        onClose={() => setShowVersionUpgradeModal(false)}
      />

      {/* 错误提示弹窗 */}
      {showErrorDialog && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            zIndex: 10002
          }}
          onClick={() => setShowErrorDialog(false)}
        >
          <div 
            style={{
              position: 'absolute',
              top: '165px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: '#FFFFFF',
              borderRadius: '10px',
              width: '416px',
              height: '142px',
              padding: '32px 32px 24px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon和文本 */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px'
            }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: '2px' }}>
                <circle cx="10" cy="10" r="9" stroke="#FF4D4F" strokeWidth="2" fill="none"/>
                <path d="M6 6L14 14M14 6L6 14" stroke="#FF4D4F" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span style={{ fontSize: '16px', color: '#262626', flex: 1 }}>
                {errorMessage}
              </span>
            </div>

            {/* 知道了按钮 */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => setShowErrorDialog(false)}
                style={{
                  height: '32px',
                  padding: '0 15px',
                  backgroundColor: '#1890FF',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '2px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
              >
                知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}