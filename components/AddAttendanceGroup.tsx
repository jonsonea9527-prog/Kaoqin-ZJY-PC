import { useState, useRef } from 'react';
import autoMatchExampleImg from 'figma:asset/a1df6c987151b31448d0ec366e7b2ec6b1103423.png';
import qrCodeImage from '/assets/quick-approval-overtime-qr.png';
import supplementCardQrCode from '/assets/quick-approval-overtime-qr.png';
import upgradeMarkImg from '/assets/upgrade-tip.png';
import upgradeIllustrationImg from '/assets/upgrade-tip.png';
import upgradeTeamImg from '/assets/upgrade-tip.png';
import { ChevronLeft, User, Search, Plus, ChevronDown, ChevronUp, ChevronRight, PlayCircle } from 'lucide-react';
import { HourMinuteCascader } from './schedule-enhanced/HourMinuteCascader';
import { TimePickerPopover } from './schedule-enhanced/TimePickerPopover';
import { Button } from './ui/button';
import { toast } from 'sonner@2.0.3';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetPortal,
  SheetOverlay,
} from './ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { HelpCircle, Clock, Info } from 'lucide-react';
import { Checkbox } from './ui/checkbox';
import { Switch } from './ui/switch';
import { InfoTooltip } from './ui/info-tooltip';
import { TooltipPortal } from './ui/tooltip-portal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from './ui/hover-card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';
import { AddOvertimeRuleSheet, OvertimeRuleEditData } from './attendance/groups/AddOvertimeRuleSheet';
import { AddSupplementCardRuleSheet, SupplementCardRuleData } from './attendance/groups/AddSupplementCardRuleSheet';
import { AddAttendanceMemberVideoExplanation } from './attendance/groups/AddAttendanceMemberVideoExplanation';
import { QuickApprovalEntry } from './attendance/shared/QuickApprovalEntry';
import { DepartmentPersonSelector, SelectedItem } from './schedule-enhanced/shared/DepartmentPersonSelector';
import { ConflictMembersDialog } from './attendance/groups/ConflictMembersDialog';
import { PersonSelectorModal } from './schedule-enhanced/PersonSelectorModal';
import { AutoMatchSettings } from './attendance/groups/AutoMatchSettings';
import { FlexibleAttendanceSettings } from './attendance/groups/FlexibleAttendanceSettings';
import { SelectShiftModal, Shift } from './attendance/groups/SelectShiftModal';
import { HolidayCalendarDialog } from './attendance/groups/HolidayCalendarDialog';
import { MustPunchDateDialog } from './attendance/groups/MustPunchDateDialog';
import { NoNeedPunchDateDialog } from './attendance/groups/NoNeedPunchDateDialog';
import { AddLocationDialog } from './attendance/groups/AddLocationDialog';
import { AddWifiDialog } from './attendance/groups/AddWifiDialog';
import { SyncDingTalkModal } from './attendance/groups/SyncDingTalkModal';
import { CloseConfirmDialog } from './shared/CloseConfirmDialog';

interface AddAttendanceGroupProps {
  onBack: () => void;
  onSave?: (newGroup: {
    name: string;
    count: string;
    type: string;
    schedule: string;
  }) => void;
  isEditMode?: boolean;
  initialData?: {
    name: string;
    count: string;
    type: string;
    schedule: string;
  };
}

export function AddAttendanceGroup({ onBack, onSave, isEditMode = false, initialData }: AddAttendanceGroupProps) {
  const [groupName, setGroupName] = useState(initialData?.name || '');
  const [showVideoPage, setShowVideoPage] = useState(false);
  const [showNoNeedPunchDialog, setShowNoNeedPunchDialog] = useState(false);
  const [showPersonnelSheet, setShowPersonnelSheet] = useState(false);
  const [showManagerSheet, setShowManagerSheet] = useState(false);
  const [showTimeSheet, setShowTimeSheet] = useState(false);
  const [showClockMethodSheet, setShowClockMethodSheet] = useState(false);
  const [showOvertimeSheet, setShowOvertimeSheet] = useState(false);
  const [showOutdoorSheet, setShowOutdoorSheet] = useState(false);
  
  // 验证弹窗状态
  const [showNameValidationDialog, setShowNameValidationDialog] = useState(false);
  const [showMemberValidationDialog, setShowMemberValidationDialog] = useState(false);
  
  const [participatingStaff, setParticipatingStaff] = useState<string[]>([]);
  const [exemptStaff, setExemptStaff] = useState<string[]>([]);
  const [selectedParticipating, setSelectedParticipating] = useState<SelectedItem[]>([]);
  const [selectedExempt, setSelectedExempt] = useState<SelectedItem[]>([]);
  // 临时状态，用于在侧边栏中编辑，点击确定后才应用到最终状态
  const [tempSelectedParticipating, setTempSelectedParticipating] = useState<SelectedItem[]>([]);
  const [tempSelectedExempt, setTempSelectedExempt] = useState<SelectedItem[]>([]);
  const [showParticipatingSelector, setShowParticipatingSelector] = useState(false);
  const [showExemptSelector, setShowExemptSelector] = useState(false);
  const [managerPermissions, setManagerPermissions] = useState({
    setParticipants: false,
    setAttendanceType: false,
    setAttendanceTime: false,
    employeeShift: true,
    setClockMethod: false,
    setOvertimeRule: false,
    photoFaceRecognition: false,
    setOutdoorClock: false,
    restDayClockRule: false,
    setSupplementRule: false,
  });
  const [attendanceType, setAttendanceType] = useState('fixed');
  const [workdays, setWorkdays] = useState({
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false,
  });
  const [clockMethods, setClockMethods] = useState({
    location: true,
    wifi: true,
  });
  const [pcPunchEnabled, setPcPunchEnabled] = useState(false);
  const [syncToDingTalk, setSyncToDingTalk] = useState(false);
  const [overtimeTab, setOvertimeTab] = useState('general');
  const [overtimeSearchQuery, setOvertimeSearchQuery] = useState('');
  const [selectedOvertimeRule, setSelectedOvertimeRule] = useState<string>('rule2'); // 默认选中规则2
  const [savedOvertimeRule, setSavedOvertimeRule] = useState<string>('rule2'); // 保存到主界面的规则
  const [allowOutdoorClock, setAllowOutdoorClock] = useState(true);
  const [outdoorClockRequireApproval, setOutdoorClockRequireApproval] = useState(false);
  const [outdoorClockRequireNote, setOutdoorClockRequireNote] = useState(false);
  const [outdoorClockRequirePhoto, setOutdoorClockRequirePhoto] = useState(false);
  const [allowEmployeeLimitAddress, setAllowEmployeeLimitAddress] = useState(true);
  const [onDutyUpdateRule, setOnDutyUpdateRule] = useState('indoor-to-outdoor');
  const [allowCheckinIndoorToOutdoor, setAllowCheckinIndoorToOutdoor] = useState(false);
  const [allowCheckoutOutdoorToIndoor, setAllowCheckoutOutdoorToIndoor] = useState(false);
  const [allowLocationAdjust, setAllowLocationAdjust] = useState(false);
  const [showRestDaySheet, setShowRestDaySheet] = useState(false);
  const [restDayStartTime, setRestDayStartTime] = useState('05:00');
  const [restDayStartBeforeDay, setRestDayStartBeforeDay] = useState(false);
  const [restDayClockMode, setRestDayClockMode] = useState('standard');
  const [restDayMinInterval, setRestDayMinInterval] = useState('unlimited');
  const [restDayOffInterval, setRestDayOffInterval] = useState('unlimited');
  
  // Time Pickers State
  const [showRestDayStartTimePicker, setShowRestDayStartTimePicker] = useState(false);
  const [restDayStartTimeAnchor, setRestDayStartTimeAnchor] = useState<HTMLElement | null>(null);
  
  const [showRestDayMinIntervalPicker, setShowRestDayMinIntervalPicker] = useState(false);
  const minIntervalButtonRef = useRef<HTMLButtonElement>(null);
  
  const [showRestDayOffIntervalPicker, setShowRestDayOffIntervalPicker] = useState(false);
  const offIntervalButtonRef = useRef<HTMLButtonElement>(null);

  const [showSupplementSheet, setShowSupplementSheet] = useState(false);
  const [supplementSearchQuery, setSupplementSearchQuery] = useState('');
  const [showApprovalSection, setShowApprovalSection] = useState(false);
  const [selectedSupplementRule, setSelectedSupplementRule] = useState<string>('default'); // 跟踪当前选中的补卡规则
  
  // 补卡规则详情状态
  const [supplementRuleDetails, setSupplementRuleDetails] = useState({
    ruleName: '默认补卡规则',
    allowSupplement: false,
    monthlyCount: '',
    timeLimit: '',
    cardTypes: [] as string[]
  });
  
  const [showPhotoSheet, setShowPhotoSheet] = useState(false);
  const [enablePhotoClock, setEnablePhotoClock] = useState(false);
  const [enableFaceRecognition, setEnableFaceRecognition] = useState(false);
  const [enableLivePersonVerification, setEnableLivePersonVerification] = useState(false);
  
  // 正式状态（用于主界面显示）
  const [photoClockEnabled, setPhotoClockEnabled] = useState(false);
  const [faceRecognitionEnabled, setFaceRecognitionEnabled] = useState(false);
  const [livePersonVerificationEnabled, setLivePersonVerificationEnabled] = useState(false);
  
  const [showAddOvertimeRuleSheet, setShowAddOvertimeRuleSheet] = useState(false);
  const [editingOvertimeRule, setEditingOvertimeRule] = useState<OvertimeRuleEditData | null>(null);
  const [showAddSupplementSheet, setShowAddSupplementSheet] = useState(false);
  const [editingSupplementRule, setEditingSupplementRule] = useState<SupplementCardRuleData | null>(null);
  const [departmentAutoJoin, setDepartmentAutoJoin] = useState<{[key: string]: boolean}>({});
  const [departmentPage, setDepartmentPage] = useState(1);
  const [showDepartmentMemberSheet, setShowDepartmentMemberSheet] = useState(false);
  const [selectedDepartmentName, setSelectedDepartmentName] = useState('');
  const [showConflictDialog, setShowConflictDialog] = useState(false);
  const [conflictMembers, setConflictMembers] = useState<{id: string; name: string; currentGroup: string}[]>([]);
  const [pendingParticipatingItems, setPendingParticipatingItems] = useState<SelectedItem[]>([]);
  const [showConflictWarning, setShowConflictWarning] = useState(false);
  const [conflictCount, setConflictCount] = useState(0);
  const [showNotInGroupDialog, setShowNotInGroupDialog] = useState(false);
  const [notInGroupMembers, setNotInGroupMembers] = useState<{id: string; name: string; currentGroup: string}[]>([]);
  const [currentDepartmentName, setCurrentDepartmentName] = useState('');
  const [dialogTitle, setDialogTitle] = useState('在此考勤组人员');
  const [showAddLocationDialog, setShowAddLocationDialog] = useState(false);
  const [locations, setLocations] = useState<Array<{ name: string; address: string; range: string }>>([]);
  const [showAddWifiDialog, setShowAddWifiDialog] = useState(false);
  const [wifis, setWifis] = useState<Array<{ name: string; bssid: string }>>([]);
  
  // 临时状态 - 用于考勤方式侧边栏
  const [tempClockMethods, setTempClockMethods] = useState({
    location: true,
    wifi: true,
  });
  const [tempLocations, setTempLocations] = useState<Array<{ name: string; address: string; range: string }>>([]);
  const [tempWifis, setTempWifis] = useState<Array<{ name: string; bssid: string }>>([]);
  const [tempPcPunchEnabled, setTempPcPunchEnabled] = useState(false);

  // 临时状态 - 用于外勤规则侧边栏
  const [tempAllowOutdoorClock, setTempAllowOutdoorClock] = useState(true);
  const [tempOutdoorClockRequireApproval, setTempOutdoorClockRequireApproval] = useState(false);
  const [tempOutdoorClockRequireNote, setTempOutdoorClockRequireNote] = useState(false);
  const [tempOutdoorClockRequirePhoto, setTempOutdoorClockRequirePhoto] = useState(false);
  const [tempAllowEmployeeLimitAddress, setTempAllowEmployeeLimitAddress] = useState(true);
  const [tempAllowCheckinIndoorToOutdoor, setTempAllowCheckinIndoorToOutdoor] = useState(false);
  const [tempAllowCheckoutOutdoorToIndoor, setTempAllowCheckoutOutdoorToIndoor] = useState(false);
  const [tempAllowLocationAdjust, setTempAllowLocationAdjust] = useState(false);

  const [showSyncDingTalkModal, setShowSyncDingTalkModal] = useState(false);
  const [showBatchImportDialog, setShowBatchImportDialog] = useState(false);
  const [batchImportInput, setBatchImportInput] = useState('');
  const [batchRecognitionStatus, setBatchRecognitionStatus] = useState<'input' | 'success' | 'failed'>('input');
  const [recognizedMembers, setRecognizedMembers] = useState<{id: string; name: string; employeeId: string; selected: boolean}[]>([]);
  const [failedIds, setFailedIds] = useState<string[]>([]);
  const [showFailedIdsDialog, setShowFailedIdsDialog] = useState(false);
  const [showFailedIdsPopover, setShowFailedIdsPopover] = useState(false);
  const [batchImportMode, setBatchImportMode] = useState<'employeeId' | 'phone'>('employeeId');

  // 侧边栏脏标记 & 关闭确认弹窗
  const [dirtySheets, setDirtySheets] = useState<Record<string, boolean>>({});
  const [closeConfirmTarget, setCloseConfirmTarget] = useState<string | null>(null);
  const markDirty = (sheetKey: string) => setDirtySheets(prev => ({ ...prev, [sheetKey]: true }));
  const clearDirty = (sheetKey: string) => setDirtySheets(prev => ({ ...prev, [sheetKey]: false }));
  const handleSheetClose = (sheetKey: string, closeFn: () => void) => {
    if (dirtySheets[sheetKey]) {
      setCloseConfirmTarget(sheetKey);
    } else {
      closeFn();
    }
  };
  // 每个侧边栏的关闭函数映射
  const sheetCloseFns: Record<string, () => void> = {
    personnel: () => setShowPersonnelSheet(false),
    manager: () => setShowManagerSheet(false),
    time: () => setShowTimeSheet(false),
    clockMethod: () => setShowClockMethodSheet(false),
    overtime: () => setShowOvertimeSheet(false),
    outdoor: () => setShowOutdoorSheet(false),
    restDay: () => setShowRestDaySheet(false),
    supplement: () => setShowSupplementSheet(false),
    photo: () => setShowPhotoSheet(false),
  };
  const confirmCloseSheet = () => {
    if (closeConfirmTarget && sheetCloseFns[closeConfirmTarget]) {
      sheetCloseFns[closeConfirmTarget]();
      clearDirty(closeConfirmTarget);
      setCloseConfirmTarget(null);
    }
  };

  // 加班规则数据定义
  const overtimeRulesData: Record<string, { name: string; workday: string; restday: string; holiday: string }> = {
    rule1: {
      name: '测试黄',
      workday: '加班必须审批，以打卡为准，但不能超过审批单时长',
      restday: '加班必须审批，加班时长以审批单为准',
      holiday: '加班必须审批，加班时长以审批单为准'
    },
    rule2: {
      name: '以审批及打卡',
      workday: '加班无须审批，根据打卡时间计算加班时长',
      restday: '加班必须审批，以打卡为准，但不能超过审批单时长',
      holiday: '加班必须审批，加班时长以审批单为准'
    },
    rule3: {
      name: '加班规则1',
      workday: '加班必须审批，加班时长以审批单为准',
      restday: '加班必须审批，加班时长以审批单为准',
      holiday: '加班必须审批，加班时长以审批单为准'
    },
    rule4: {
      name: '加班规则C',
      workday: '加班必须审批，加班时长以审批单为准',
      restday: '加班必须审批，加班时长以审批单为准',
      holiday: '加班必须审批，加班时长以审批单为准'
    }
  };

  // 将加班规则描述映射为计算方式
  const mapDescToCalcMethod = (desc: string): string => {
    if (desc.includes('无须审批') || desc.includes('无需审批')) return 'no-approval';
    if (desc.includes('以打卡为准，但不能超过审批单时长')) return 'min';
    if (desc.includes('根据打卡时间计算') || desc.includes('按打卡时长计算')) return 'clock';
    return 'approval'; // 默认：加班时长以审批单为准
  };

  // 打开编辑加班规则侧边栏
  const handleEditOvertimeRule = (ruleKey: string) => {
    const rule = overtimeRulesData[ruleKey];
    if (!rule) return;
    setEditingOvertimeRule({
      ruleKey,
      ruleName: rule.name,
      workdayCalcMethod: mapDescToCalcMethod(rule.workday),
      restdayCalcMethod: mapDescToCalcMethod(rule.restday),
      holidayCalcMethod: mapDescToCalcMethod(rule.holiday),
    });
    setShowAddOvertimeRuleSheet(true);
  };

  // 补卡规则数据定义
  const supplementRulesData: Record<string, SupplementCardRuleData> = {
    default: {
      name: '默认补卡规则',
      content: '不允许补卡',
      scope: '全公司（设置了其他补卡规则的除外）',
      allowSupplement: false,
      monthlyCount: '5',
      resetDay: '1日',
      dailyLimit: '不限制',
      timeLimit: '31',
      timeLimitType: '自然日',
      missingCard: true,
      late: true,
      earlyLeave: true,
      normal: true,
      selectedAttendanceGroups: [],
      selectedPersons: [{ id: '1', name: '赵佳宇', avatar: '赵', avatarColor: '#FFB800' }],
    },
    test0821: {
      name: '0821测试',
      content: '补卡次数：每个月可提交3次；每月的1日起算\n补卡时间：可申请最近3个自然日内的补卡\n补卡类型：缺卡、迟到、早退、正常',
      scope: '未使用',
      allowSupplement: true,
      monthlyCount: '3',
      resetDay: '1日',
      dailyLimit: '不限制',
      timeLimit: '3',
      timeLimitType: '自然日',
      missingCard: true,
      late: true,
      earlyLeave: true,
      normal: true,
      selectedAttendanceGroups: [],
      selectedPersons: [{ id: '1', name: '赵佳宇', avatar: '赵', avatarColor: '#FFB800' }],
    },
  };

  // 打开编辑补卡规则侧边栏
  const handleEditSupplementRule = (ruleKey: string) => {
    const rule = supplementRulesData[ruleKey];
    if (!rule) return;
    setEditingSupplementRule(rule);
    setShowAddSupplementSheet(true);
  };
  
  // 班次选择弹窗状态
  const [showSelectShiftModal, setShowSelectShiftModal] = useState(false);
  const [isMustPunchDateDialogOpen, setIsMustPunchDateDialogOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  
  // 每天独立的班次状��
  const [editingDay, setEditingDay] = useState<string | null>(null);
  const [mondayShift, setMondayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [tuesdayShift, setTuesdayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [wednesdayShift, setWednesdayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [thursdayShift, setThursdayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [fridayShift, setFridayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [saturdayShift, setSaturdayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [sundayShift, setSundayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });

  // 排班制下的状态
  const [shiftModeShifts, setShiftModeShifts] = useState<Shift[]>([]);
  const [shiftModeAllowChoose, setShiftModeAllowChoose] = useState(true);
  const [shiftModeAllowClockIn, setShiftModeAllowClockIn] = useState(true);
  
  const [showMainManagerSelector, setShowMainManagerSelector] = useState(false);
  const [selectedMainManager, setSelectedMainManager] = useState<{id: string; name: string; avatar: string; avatarColor?: string}[]>([{id: 'default-manager', name: '孙宛豪', avatar: '孙宛', avatarColor: '#1890FF'}]);
  
  // 节假日日历弹窗状态
  const [showHolidayCalendar, setShowHolidayCalendar] = useState(false);
  const [showSubManagerSelector, setShowSubManagerSelector] = useState(false);
  const [selectedSubManagers, setSelectedSubManagers] = useState<SelectedItem[]>([]);
  const [managementScope, setManagementScope] = useState<SelectedItem[]>([]);
  const [showManagementScopeSelector, setShowManagementScopeSelector] = useState(false);

  // 临时状态，用于在侧边栏中编辑，点击确定后才应用到最终状态
  const [tempSelectedMainManager, setTempSelectedMainManager] = useState<{id: string; name: string; avatar: string; avatarColor?: string}[]>([]);
  const [tempSelectedSubManagers, setTempSelectedSubManagers] = useState<SelectedItem[]>([]);
  const [tempManagementScope, setTempManagementScope] = useState<SelectedItem[]>([]);
  const [tempManagerPermissions, setTempManagerPermissions] = useState({...managerPermissions});
  const [mandatoryDates, setMandatoryDates] = useState<{date: string; time: string}[]>([]);
  const [optionalDates, setOptionalDates] = useState<{date: string; time: string}[]>([]);
  const [isRestDayRuleExpanded, setIsRestDayRuleExpanded] = useState(false);
  const [isAutoMatch, setIsAutoMatch] = useState(false);

  // 临时状态，用于在考勤时间侧边栏中编辑，点击确定后才应用到最终状态
  const [tempAttendanceType, setTempAttendanceType] = useState('fixed');
  const [tempWorkdays, setTempWorkdays] = useState({
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false,
  });
  const [tempSelectedShift, setTempSelectedShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [tempMondayShift, setTempMondayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [tempTuesdayShift, setTempTuesdayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [tempWednesdayShift, setTempWednesdayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [tempThursdayShift, setTempThursdayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [tempFridayShift, setTempFridayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [tempSaturdayShift, setTempSaturdayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [tempSundayShift, setTempSundayShift] = useState<Shift>({
    id: '0001',
    name: '0001',
    time: '12:05-23:57'
  });
  const [tempShiftModeShifts, setTempShiftModeShifts] = useState<Shift[]>([]);
  const [tempShiftModeAllowChoose, setTempShiftModeAllowChoose] = useState(true);
  const [tempShiftModeAllowClockIn, setTempShiftModeAllowClockIn] = useState(true);
  const [tempIsAutoMatch, setTempIsAutoMatch] = useState(false);

  const handleOpenManagerSheet = () => {
    setTempSelectedMainManager([...selectedMainManager]);
    setTempSelectedSubManagers([...selectedSubManagers]);
    setTempManagementScope([...managementScope]);
    setTempManagerPermissions({...managerPermissions});
    setShowManagerSheet(true);
  };

  const handleOpenTimeSheet = () => {
    // 初始化临时状态为当前最终状态
    setTempAttendanceType(attendanceType);
    setTempWorkdays({...workdays});
    setTempSelectedShift({...selectedShift});
    setTempMondayShift({...mondayShift});
    setTempTuesdayShift({...tuesdayShift});
    setTempWednesdayShift({...wednesdayShift});
    setTempThursdayShift({...thursdayShift});
    setTempFridayShift({...fridayShift});
    setTempSaturdayShift({...saturdayShift});
    setTempSundayShift({...sundayShift});
    setTempShiftModeShifts([...shiftModeShifts]);
    setTempShiftModeAllowChoose(shiftModeAllowChoose);
    setTempShiftModeAllowClockIn(shiftModeAllowClockIn);
    setTempIsAutoMatch(isAutoMatch);
    setShowTimeSheet(true);
  };

  // 模拟部门人员数据
  const getDepartmentPersonnel = (deptName: string) => {
    // 基于部门名称生成模拟人员列表
    const personnelData: {[key: string]: {id: string; name: string}[]} = {
      '财务管理中心': [
        { id: 'person-fm-1', name: '周巍巍' },
        { id: 'person-fm-2', name: '刘露露' },
        { id: 'person-fm-3', name: '王明' },
        { id: 'person-fm-4', name: '赵佳宇' },
        { id: 'person-fm-5', name: '陈晨' },
        { id: 'person-fm-6', name: '李梅' },
        { id: 'person-fm-7', name: '张伟' },
        { id: 'person-fm-8', name: '杨洋' },
        { id: 'person-fm-9', name: '刘强' },
        { id: 'person-fm-10', name: '周芳' },
        { id: 'person-fm-11', name: '吴军' },
        { id: 'person-fm-12', name: '英' },
        { id: 'person-fm-13', name: '潘姗姗' },
        { id: 'person-fm-14', name: '黄玲玲' },
        { id: 'person-fm-15', name: '郑成' },
      ],
      '人力资源中心': [
        { id: 'person-hr-1', name: '钱多多' },
        { id: 'person-hr-2', name: '周美玲' },
        { id: 'person-hr-3', name: '孙小美' },
        { id: 'person-hr-4', name: '李晓明' },
        { id: 'person-hr-5', name: '张招' },
        { id: 'person-hr-6', name: '王聘' },
        { id: 'person-hr-7', name: '陈面试' },
        { id: 'person-hr-8', name: '王培' },
        { id: 'person-hr-9', name: '赵老师' },
        { id: 'person-hr-10', name: '刘讲师' },
        { id: 'person-hr-11', name: '李导师' },
        { id: 'person-hr-12', name: '杨薪' },
        { id: 'person-hr-13', name: '郑酬' },
        { id: 'person-hr-14', name: '吴绩效' },
        { id: 'person-hr-15', name: '黄考核' },
        { id: 'person-hr-16', name: '徐奖金' },
      ],
      '信息技术中心': [
        { id: 'person-it-1', name: '李技术' },
        { id: 'person-it-2', name: '张架构' },
        { id: 'person-it-3', name: '刘开发' },
        { id: 'person-it-4', name: '王代码' },
        { id: 'person-it-5', name: '赵程序' },
        { id: 'person-it-6', name: '陈前端' },
        { id: 'person-it-7', name: '周后端' },
        { id: 'person-it-8', name: '吴全栈' },
        { id: 'person-it-9', name: '郑工程师' },
        { id: 'person-it-10', name: '孙测试' },
        { id: 'person-it-11', name: '马运维' },
        { id: 'person-it-12', name: '朱服务器' },
        { id: 'person-it-13', name: '许网络' },
        { id: 'person-it-14', name: '韩数据库' },
        { id: 'person-it-15', name: '何部署' },
        { id: 'person-it-16', name: '冯监控' },
        { id: 'person-it-17', name: '卢安全' },
        { id: 'person-it-18', name: '苏防护' },
      ],
      '销售中心': [
        { id: 'person-sales-1', name: '宋销售' },
        { id: 'person-sales-2', name: '邓业绩' },
        { id: 'person-sales-3', name: '唐客户' },
        { id: 'person-sales-4', name: '彭上海' },
        { id: 'person-sales-5', name: '范杭州' },
        { id: 'person-sales-6', name: '曹南京' },
        { id: 'person-sales-7', name: '任苏州' },
        { id: 'person-sales-8', name: '谢宁波' },
        { id: 'person-sales-9', name: '顾广州' },
        { id: 'person-sales-10', name: '邵深圳' },
        { id: 'person-sales-11', name: '汤珠海' },
        { id: 'person-sales-12', name: '方东莞' },
        { id: 'person-sales-13', name: '潘佛山' },
        { id: 'person-sales-14', name: '葛厦门' },
        { id: 'person-sales-15', name: '奚北京' },
        { id: 'person-sales-16', name: '滕天津' },
        { id: 'person-sales-17', name: '殷石家庄' },
        { id: 'person-sales-18', name: '罗济南' },
      ],
    };

    return personnelData[deptName] || [];
  };

  // 如果显示文档页面，渲染文档页面组件
  if (showVideoPage) {
    return <AddAttendanceMemberVideoExplanation onBack={() => setShowVideoPage(false)} />;
  }

  // 渲染工作日列表的辅助函数
  const renderWorkdays = () => {
    const daysMap = {
      monday: '周一',
      tuesday: '周二',
      wednesday: '周三',
      thursday: '周四',
      friday: '周五',
      saturday: '周六',
      sunday: '周日'
    };
    
    const workdaysList = (Object.keys(daysMap) as Array<keyof typeof daysMap>)
      .filter(key => workdays[key])
      .map(key => daysMap[key]);
    
    return workdaysList.length > 0 ? workdaysList.join(' ') : '未设置';
  };

  return (
    <div className="h-full flex flex-col -m-6">
      {/* Fixed Header */}
      <div className="flex-shrink-0 bg-white sticky top-0 z-10">
        <div className="flex items-center gap-3 px-6" style={{ height: '48px' }}>
          <button onClick={onBack} className="text-muted-foreground hover:text-foreground cursor-pointer -ml-[7px]">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 style={{ fontSize: '16px', fontWeight: 'bold', marginLeft: '-5px' }}>
            {isEditMode ? '修改考勤组' : '新增考勤组'}
          </h1>
        </div>
        <div className="h-px bg-border"></div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 bg-[rgb(255,255,255)] overflow-auto">
        {/* Form Content */}
        <div className="w-full p-6 pb-24">
          <div className="space-y-4">
            {/* 考勤组名称 - 无底框 */}
            <div className="-mt-[7px]">
              <div className="mb-2">
                <span className="text-sm text-foreground">
                  <span className="text-red-500 mr-1">*</span>考勤组名称
                </span>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="请输入考勤组名称"
                  maxLength={30}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-[6px] text-sm focus:outline-none focus:border-primary bg-white"
                />
                <span className="absolute right-3 top-2 text-xs text-muted-foreground">
                  {groupName.length}/30
                </span>
              </div>
            </div>

            {/* 考勤人员 */}
            <div 
              className="bg-[#F8F8FB] rounded-lg p-4 cursor-pointer hover:bg-[#F0F0F5] transition-colors"
              onClick={() => {
                // 打开侧边栏时，初始化临时状态为当前最终状态
                setTempSelectedParticipating(selectedParticipating);
                setTempSelectedExempt(selectedExempt);
                setShowPersonnelSheet(true);
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">
                  <span className="text-red-500 mr-1">*</span>考勤人员
                </span>
                <Button
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    // 打开侧边栏时，初始化临��状态为当前最终状态
                    setTempSelectedParticipating(selectedParticipating);
                    setTempSelectedExempt(selectedExempt);
                    setShowPersonnelSheet(true);
                  }}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">参与考勤人员：</span>
                  {selectedParticipating.length === 0 ? (
                    <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                  ) : (
                    <div className="flex flex-wrap">
                      {selectedParticipating.map((item, index) => {
                        // 真实人物头像数组
                        const avatarUrls = [
                          'https://images.unsplash.com/photo-1683815251677-8df20f826622?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1655249493799-9cee4fe983bb?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1719257751404-1dea075324bd?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1673100749940-d9a899cb3968?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1735424080768-8730f9c8a0e9?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1758518727592-706e80ebc354?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1549614614-dfc31601c389?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1745434159123-4908d0b9df94?w=80&h=80&fit=crop'
                        ];
                        // 基于ID选择一个稳定的头像
                        const avatarIndex = item.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % avatarUrls.length;
                        
                        return (
                          <div
                            key={item.id}
                            className="flex items-center gap-1 bg-white rounded"
                            style={{
                              height: '26px',
                              margin: '0 8px 8px 0',
                              padding: '4px'
                            }}
                          >
                            {item.type === 'department' ? (
                              <svg width="16" height="16" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                                <path d="M63.898 511.386a450.816 450.816 0 1 0 901.632 0 450.816 450.816 0 1 0-901.632 0z" fill="#E9F4FF"></path>
                                <path d="M798.618 607.693h-30.055v-72.397c0-29.44-23.961-53.402-53.401-53.402H547.43v-51.507h52.276c26.163 0 47.36-21.197 47.36-47.36v-142.08c0-26.163-21.197-47.36-47.36-47.36h-163.38c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 26.163 21.197 47.36 47.36 47.36h60.058v51.507H314.829c-29.44 0-53.402 23.962-53.402 53.402v72.397h-24.422a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66H349.44c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66h-36.966v-72.396c0-1.28 1.075-2.355 2.355-2.355h181.504v74.752h-34.56a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66h112.435c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66H547.43v-74.751h167.732c1.28 0 2.355 1.075 2.355 2.355v72.397h-31.283a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.384 36.66 36.66 36.66h112.435c20.224 0 36.659-16.385 36.659-36.66v-97.075c-0.102-20.224-16.486-36.66-36.71-36.66z" fill="#2595E8"></path>
                                <path d="M686.182 607.693a36.66 36.66 0 0 0-36.659 36.659v96.307c48.128-36.505 88.73-82.432 118.989-135.065v-70.247c0-29.44-23.962-53.401-53.402-53.401H547.38v-51.559h52.274c26.164 0 47.36-21.197 47.36-47.36v-142.08c0-26.163-21.196-47.36-47.36-47.36H436.326c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 26.163 21.197 47.36 47.36 47.36h60.058v51.507H314.829c-29.44 0-53.402 23.962-53.402 53.402v72.397h-24.422a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66H349.44c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66h-36.966v-72.396c0-1.28 1.075-2.355 2.355-2.355h181.504v74.752h-34.56a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66h112.435c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66H547.43v-74.751h167.732c1.28 0 2.355 1.075 2.355 2.355v72.397h-31.335z" fill="#3A9CED"></path>
                                <path d="M547.43 481.894v-51.507h52.276c26.163 0 47.36-21.197 47.36-47.36v-142.08c0-26.163-21.197-47.36-47.36-47.36h-163.38c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 26.163 21.197 47.36 47.36 47.36h60.058v51.507H314.829c-29.44 0-53.402 23.962-53.402 53.402v72.397h-24.422a36.66 36.66 0 0 0-36.66 36.659v24.371c17.613 2.1 35.533 3.226 53.76 3.226 45.927 0 90.215-6.861 131.943-19.661v-7.936c0-20.224-16.384-36.66-36.66-36.66h-36.966v-72.396c0-1.28 1.076-2.355 2.356-2.355h181.504v68.403a445.447 445.447 0 0 0 51.046-37.94V532.89h32.256c15.258-15.924 29.389-33.024 42.24-51.047H547.43z" fill="#59ADF8"></path>
                                <path d="M425.728 638.106c20.992-8.653 41.165-18.79 60.416-30.362h-24.32c-18.125-0.051-33.126 13.107-36.096 30.362z" fill="#72BCFB"></path>
                                <path d="M571.904 193.587H436.326c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 16.64 8.602 31.283 21.658 39.731 75.674-56.678 132.966-136.601 161.28-229.17z" fill="#6BC2FC"></path>
                              </svg>
                            ) : (
                              <img 
                                src={avatarUrls[avatarIndex]}
                                alt={item.name}
                                width="16"
                                height="16"
                                className="rounded-full object-cover"
                              />
                            )}
                            <span className="text-xs text-gray-700">{item.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">无需考勤人员：</span>
                  {selectedExempt.length === 0 ? (
                    <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                  ) : (
                    <div className="flex flex-wrap">
                      {selectedExempt.map((item, index) => {
                        // 真实人物头像数组
                        const avatarUrls = [
                          'https://images.unsplash.com/photo-1683815251677-8df20f826622?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1655249493799-9cee4fe983bb?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1719257751404-1dea075324bd?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1673100749940-d9a899cb3968?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1735424080768-8730f9c8a0e9?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1758518727592-706e80ebc354?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1549614614-dfc31601c389?w=80&h=80&fit=crop',
                          'https://images.unsplash.com/photo-1745434159123-4908d0b9df94?w=80&h=80&fit=crop'
                        ];
                        // 基于ID选择一个稳定的头像
                        const avatarIndex = item.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % avatarUrls.length;
                        
                        return (
                          <div
                            key={item.id}
                            className="flex items-center gap-1 bg-white rounded"
                            style={{
                              height: '26px',
                              margin: '0 8px 8px 0',
                              padding: '4px'
                            }}
                          >
                            {item.type === 'department' ? (
                              <svg width="16" height="16" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                                <path d="M63.898 511.386a450.816 450.816 0 1 0 901.632 0 450.816 450.816 0 1 0-901.632 0z" fill="#E9F4FF"></path>
                                <path d="M798.618 607.693h-30.055v-72.397c0-29.44-23.961-53.402-53.401-53.402H547.43v-51.507h52.276c26.163 0 47.36-21.197 47.36-47.36v-142.08c0-26.163-21.197-47.36-47.36-47.36h-163.38c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 26.163 21.197 47.36 47.36 47.36h60.058v51.507H314.829c-29.44 0-53.402 23.962-53.402 53.402v72.397h-24.422a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66H349.44c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66h-36.966v-72.396c0-1.28 1.075-2.355 2.355-2.355h181.504v74.752h-34.56a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66h112.435c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66H547.43v-74.751h167.732c1.28 0 2.355 1.075 2.355 2.355v72.397h-31.283a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.384 36.66 36.66 36.66h112.435c20.224 0 36.659-16.385 36.659-36.66v-97.075c-0.102-20.224-16.486-36.66-36.71-36.66z" fill="#2595E8"></path>
                                <path d="M686.182 607.693a36.66 36.66 0 0 0-36.659 36.659v96.307c48.128-36.505 88.73-82.432 118.989-135.065v-70.247c0-29.44-23.962-53.401-53.402-53.401H547.38v-51.559h52.274c26.164 0 47.36-21.197 47.36-47.36v-142.08c0-26.163-21.196-47.36-47.36-47.36H436.326c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 26.163 21.197 47.36 47.36 47.36h60.058v51.507H314.829c-29.44 0-53.402 23.962-53.402 53.402v72.397h-24.422a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66H349.44c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66h-36.966v-72.396c0-1.28 1.075-2.355 2.355-2.355h181.504v74.752h-34.56a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66h112.435c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66H547.43v-74.751h167.732c1.28 0 2.355 1.075 2.355 2.355v72.397h-31.335z" fill="#3A9CED"></path>
                                <path d="M547.43 481.894v-51.507h52.276c26.163 0 47.36-21.197 47.36-47.36v-142.08c0-26.163-21.197-47.36-47.36-47.36h-163.38c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 26.163 21.197 47.36 47.36 47.36h60.058v51.507H314.829c-29.44 0-53.402 23.962-53.402 53.402v72.397h-24.422a36.66 36.66 0 0 0-36.66 36.659v24.371c17.613 2.1 35.533 3.226 53.76 3.226 45.927 0 90.215-6.861 131.943-19.661v-7.936c0-20.224-16.384-36.66-36.66-36.66h-36.966v-72.396c0-1.28 1.076-2.355 2.356-2.355h181.504v68.403a445.447 445.447 0 0 0 51.046-37.94V532.89h32.256c15.258-15.924 29.389-33.024 42.24-51.047H547.43z" fill="#59ADF8"></path>
                                <path d="M425.728 638.106c20.992-8.653 41.165-18.79 60.416-30.362h-24.32c-18.125-0.051-33.126 13.107-36.096 30.362z" fill="#72BCFB"></path>
                                <path d="M571.904 193.587H436.326c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 16.64 8.602 31.283 21.658 39.731 75.674-56.678 132.966-136.601 161.28-229.17z" fill="#6BC2FC"></path>
                              </svg>
                            ) : (
                              <img 
                                src={avatarUrls[avatarIndex]}
                                alt={item.name}
                                width="16"
                                height="16"
                                className="rounded-full object-cover"
                              />
                            )}
                            <span className="text-xs text-gray-700">{item.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 考勤组负责人 */}
            <div 
              className="bg-[#F8F8FB] rounded-lg p-6 cursor-pointer hover:bg-[#F0F0F5] transition-colors"
              onClick={handleOpenManagerSheet}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">考勤组负责人</span>
                <Button
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenManagerSheet();
                  }}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">主负责人：</span>
                  {selectedMainManager.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {selectedMainManager.map((manager, index) => (
                        <div key={manager.id} className="flex items-center gap-1.5 bg-white text-gray-900 px-2 rounded" style={{ height: '26px' }}>
                          <img 
                            src={manager.avatar && manager.avatar.startsWith('http') ? manager.avatar : (index % 2 === 0 ? "https://images.unsplash.com/photo-1758600432264-b8d2a0fd7d83?w=64&h=64&fit=crop&crop=faces" : "https://images.unsplash.com/photo-1758600587839-56ba05596c69?w=64&h=64&fit=crop&crop=faces")}
                            alt={manager.name}
                            className="w-4 h-4 rounded-full object-cover flex-shrink-0"
                          />
                          <span>{manager.name}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400">未设置</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">子负责人：</span>
                  {selectedSubManagers.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {selectedSubManagers.map((manager, index) => (
                        <div key={manager.id} className="flex items-center gap-1.5 bg-white text-gray-900 px-2 rounded" style={{ height: '26px' }}>
                          <img 
                            src={(manager as any).avatar && (manager as any).avatar.startsWith('http') ? (manager as any).avatar : (index % 2 === 0 ? "https://images.unsplash.com/photo-1758600587839-56ba05596c69?w=64&h=64&fit=crop&crop=faces" : "https://images.unsplash.com/photo-1758600432264-b8d2a0fd7d83?w=64&h=64&fit=crop&crop=faces")}
                            alt={manager.name}
                            className="w-4 h-4 rounded-full object-cover flex-shrink-0"
                          />
                          <span>{manager.name}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                  )}
                </div>
                <div className="flex text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">子负责人权限：</span>
                  <div className="flex-1 min-w-0 text-gray-900 line-clamp-2">
                    {(() => {
                      const labels: {[key: string]: string} = {
                        setParticipants: '参与考勤人员',
                        setAttendanceType: '设置考勤类型',
                        setParticipants: '设置参与考勤人员',
                        setAttendanceTime: '设置考勤时间',
                        employeeShift: '员工排班',
                        setClockMethod: '设置打卡方式',
                        setOvertimeRule: '设置加班规则',
                        photoFaceRecognition: '拍照与人脸识别',
                        setOutdoorClock: '设置室外打卡',
                        restDayClockRule: '休息日打卡规则',
                        setSupplementRule: '补卡规则',
                      };
                      const selected = Object.entries(managerPermissions)
                        .filter(([key, value]) => value === true)
                        .map(([key]) => labels[key] || key);
                      
                      return selected.length > 0 ? selected.join('、') : '无权限';
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* 考勤时间 */}
            <div 
              className="bg-[#F8F8FB] rounded-lg p-6 cursor-pointer hover:bg-[#F0F0F5] transition-colors"
              onClick={handleOpenTimeSheet}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">考勤时间</span>
                <Button
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenTimeSheet();
                  }}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                {attendanceType === 'fixed' && (
                  <>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">考勤类型：</span>
                      <span className="text-foreground">固定班制（固定时间上下班）</span>
                    </div>
                    <div className="text-sm space-y-1">
                      <div className="text-muted-foreground">工作日设置：</div>
                      <div className="text-foreground">
                        {(() => {
                          const daysMap = {
                            monday: '周一',
                            tuesday: '周二',
                            wednesday: '周三',
                            thursday: '周四',
                            friday: '周五',
                            saturday: '周六',
                            sunday: '周日'
                          };
                          
                          const dayShifts = {
                            monday: workdays.monday ? `${mondayShift.name} ${mondayShift.time}` : '休息',
                            tuesday: workdays.tuesday ? `${tuesdayShift.name} ${tuesdayShift.time}` : '休��',
                            wednesday: workdays.wednesday ? `${wednesdayShift.name} ${wednesdayShift.time}` : '休息',
                            thursday: workdays.thursday ? `${thursdayShift.name} ${thursdayShift.time}` : '休息',
                            friday: workdays.friday ? `${fridayShift.name} ${fridayShift.time}` : '休息',
                            saturday: workdays.saturday ? `${saturdayShift.name} ${saturdayShift.time}` : '休息',
                            sunday: workdays.sunday ? `${sundayShift.name} ${sundayShift.time}` : '休息',
                          };

                          const groups: {[key: string]: string[]} = {};
                          (Object.keys(daysMap) as Array<keyof typeof daysMap>).forEach(key => {
                            const shiftStr = dayShifts[key];
                            if (!groups[shiftStr]) {
                              groups[shiftStr] = [];
                            }
                            groups[shiftStr].push(daysMap[key]);
                          });

                          return Object.entries(groups).map(([shiftStr, days]) => (
                            <div key={shiftStr} className="flex gap-1">
                              <span>{days.join('、')}：</span>
                              <span>{shiftStr}</span>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>
                  </>
                )}

                {attendanceType === 'shift' && (
                  <>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">考勤类型：</span>
                      <span className="text-foreground">排班制（按排班上下班）</span>
                    </div>
                    <div className="text-sm space-y-1">
                      <div className="text-muted-foreground">考勤班次：</div>
                      <div className="text-foreground space-y-1">
                        {shiftModeShifts.length > 0 ? (
                          shiftModeShifts.map(shift => (
                            <div key={shift.id}>{shift.name} {shift.time}</div>
                          ))
                        ) : (
                          <div className="text-muted-foreground text-xs">未设置</div>
                        )}
                        {shiftModeAllowChoose && (
                          <div className="text-muted-foreground pt-1">未排班时，员工可选择班次打卡</div>
                        )}
                        {shiftModeAllowClockIn && (
                          <div className="text-muted-foreground">未排班时，员工可打卡</div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {attendanceType === 'flexible' && (
                  <div className="text-sm space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">考勤类型：</span>
                      <span className="text-foreground">自由工时（不固定时间上下班）</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">工作日：</span>
                      <span className="text-foreground">{renderWorkdays()}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 打卡��式 */}
            <div 
              className="bg-[#F8F8FB] rounded-lg p-6 cursor-pointer hover:bg-[#F0F0F5] transition-colors"
              onClick={() => {
                setTempClockMethods({...clockMethods});
                setTempLocations([...locations]);
                setTempWifis([...wifis]);
                setTempPcPunchEnabled(pcPunchEnabled);
                setShowClockMethodSheet(true);
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">
                  <span className="text-red-500 mr-1">*</span>考勤方式
                </span>
                <Button
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTempClockMethods({...clockMethods});
                    setTempLocations([...locations]);
                    setTempWifis([...wifis]);
                    setTempPcPunchEnabled(pcPunchEnabled);
                    setShowClockMethodSheet(true);
                  }}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                {/* 地点打卡 */}
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">地点打卡：</span>
                  {clockMethods.location ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                  ) : (
                    <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                  )}
                </div>
                
                {clockMethods.location && (
                  locations.length > 0 ? (
                    <div className="mt-2 w-full border border-gray-100 rounded-sm overflow-hidden text-sm">
                      <div className="bg-gray-50 flex border-b border-gray-100">
                        <div className="flex-1 p-3 text-muted-foreground text-xs bg-[rgb(246,246,246)]">��勤地点</div>
                        <div className="w-24 p-3 text-muted-foreground text-right text-xs bg-[rgb(246,246,246)]">有效范围</div>
                      </div>
                      {locations.map((loc, idx) => (
                        <div key={idx} className="flex border-b border-gray-100 last:border-0">
                          <div className="flex-1 p-3 bg-[rgb(255,251,251)]">
                            <div className="font-medium text-foreground mb-1">{loc.name}</div>
                            <div className="text-xs text-muted-foreground">{loc.address}</div>
                          </div>
                          <div className="w-24 p-3 flex items-center justify-end text-foreground text-sm bg-[rgb(255,255,255)]">
                            {loc.range}米
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">打卡地点：</span>
                      <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未添加</span>
                    </div>
                  )
                )}

                {/* Wi-Fi 打卡 */}
                <div className="flex items-center gap-2 text-sm mt-3">
                  <span className="text-muted-foreground">Wi-Fi 打卡：</span>
                  {clockMethods.wifi ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                  ) : (
                    <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                  )}
                </div>

                {clockMethods.wifi && (
                  wifis.length > 0 ? (
                    <div className="mt-2 w-full border border-gray-100 rounded-sm overflow-hidden text-sm">
                      <div className="bg-gray-50 flex border-b border-gray-100">
                        <div className="flex-1 p-3 text-muted-foreground text-xs bg-[rgb(246,246,246)]">名称</div>
                        <div className="flex-1 p-3 text-muted-foreground text-xs bg-[rgb(246,246,246)]">BSSID地址</div>
                      </div>
                      {wifis.map((wifi, idx) => (
                        <div key={idx} className="flex border-b border-gray-100 last:border-0">
                          <div className="flex-1 p-3 text-foreground bg-[rgb(255,255,255)]">{wifi.name}</div>
                          <div className="flex-1 p-3 text-foreground bg-[rgb(255,255,255)]">{wifi.bssid}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Wi-Fi名称：</span>
                      <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                    </div>
                  )
                )}

                {/* 电脑端打卡 */}
                <div className="flex items-center gap-2 text-sm mt-3">
                  <span className="text-muted-foreground">电脑端打卡：</span>
                  {pcPunchEnabled ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                  ) : (
                    <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                  )}
                </div>

                {/* 考勤机打卡 */}
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">考勤机打卡：</span>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                </div>
              </div>
            </div>

            {/* 加班规则 */}
            <div 
              className="bg-[#F8F8FB] rounded-lg p-6 cursor-pointer hover:bg-[#F0F0F5] transition-colors"
              onClick={() => setShowOvertimeSheet(true)}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">加班规则</span>
                <Button
                  variant="ghost"
                  onClick={() => setShowOvertimeSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">通用加班规则：</span>
                  <span className="text-muted-foreground">{overtimeRulesData[savedOvertimeRule]?.name || '未设置'}</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">工作日：</span>
                  <span className="text-muted-foreground">{overtimeRulesData[savedOvertimeRule]?.workday || '未设置'}</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">休息日：</span>
                  <span className="text-muted-foreground">{overtimeRulesData[savedOvertimeRule]?.restday || '未设置'}</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">节假日：</span>
                  <span className="text-muted-foreground">{overtimeRulesData[savedOvertimeRule]?.holiday || '未设置'}</span>
                </div>
              </div>
            </div>

            {/* 外勤规则 */}
            <div 
              className="bg-[#F8F8FB] rounded-lg p-6 cursor-pointer hover:bg-[#F0F0F5] transition-colors"
              onClick={() => {
                // 打开侧边栏时，初始化临时状态为当前最终状态
                setTempAllowOutdoorClock(allowOutdoorClock);
                setTempOutdoorClockRequireApproval(outdoorClockRequireApproval);
                setTempOutdoorClockRequireNote(outdoorClockRequireNote);
                setTempOutdoorClockRequirePhoto(outdoorClockRequirePhoto);
                setTempAllowEmployeeLimitAddress(allowEmployeeLimitAddress);
                setTempAllowCheckinIndoorToOutdoor(allowCheckinIndoorToOutdoor);
                setTempAllowCheckoutOutdoorToIndoor(allowCheckoutOutdoorToIndoor);
                setTempAllowLocationAdjust(allowLocationAdjust);
                setShowOutdoorSheet(true);
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">外勤规则</span>
                <Button
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    // 打开侧边栏时，初始化临时状态为当前最终状态
                    setTempAllowOutdoorClock(allowOutdoorClock);
                    setTempOutdoorClockRequireApproval(outdoorClockRequireApproval);
                    setTempOutdoorClockRequireNote(outdoorClockRequireNote);
                    setTempOutdoorClockRequirePhoto(outdoorClockRequirePhoto);
                    setTempAllowEmployeeLimitAddress(allowEmployeeLimitAddress);
                    setTempAllowCheckinIndoorToOutdoor(allowCheckinIndoorToOutdoor);
                    setTempAllowCheckoutOutdoorToIndoor(allowCheckoutOutdoorToIndoor);
                    setTempAllowLocationAdjust(allowLocationAdjust);
                    setShowOutdoorSheet(true);
                  }}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">允许外勤打卡：</span>
                  {allowOutdoorClock ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                  ) : (
                    <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                  )}
                </div>
                {allowOutdoorClock && (
                  <>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">外勤打卡需审批：</span>
                      {outdoorClockRequireApproval ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                      ) : (
                        <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">外勤打卡需填写备注：</span>
                      {outdoorClockRequireNote ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                      ) : (
                        <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">外勤打卡需拍照：</span>
                      {outdoorClockRequirePhoto ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                      ) : (
                        <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">允许员工隐藏详细地址：</span>
                      {allowEmployeeLimitAddress ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                      ) : (
                        <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">上班允许内勤卡更新外勤卡：</span>
                      {allowCheckinIndoorToOutdoor ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                      ) : (
                        <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">下班允许外勤卡更新内勤卡：</span>
                      {allowCheckoutOutdoorToIndoor ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                      ) : (
                        <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">允许地点微调：</span>
                      {allowLocationAdjust ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                      ) : (
                        <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 补卡规则 */}
            <div 
              className="bg-[#F8F8FB] rounded-lg p-6 cursor-pointer hover:bg-[#F0F0F5] transition-colors"
              onClick={() => setShowSupplementSheet(true)}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">补卡规则</span>
                <Button
                  variant="ghost"
                  onClick={() => setShowSupplementSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">规则名称：</span>
                  <span className="text-muted-foreground">{supplementRuleDetails.ruleName}</span>
                </div>
                {supplementRuleDetails.monthlyCount && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">补卡次数：</span>
                    <span className="text-muted-foreground">{supplementRuleDetails.monthlyCount}</span>
                  </div>
                )}
                {supplementRuleDetails.timeLimit && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">补卡时限：</span>
                    <span className="text-muted-foreground">{supplementRuleDetails.timeLimit}</span>
                  </div>
                )}
                {supplementRuleDetails.cardTypes.length > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">补卡类型：</span>
                    <span className="text-muted-foreground">{supplementRuleDetails.cardTypes.join('、')}</span>
                  </div>
                )}
                {!supplementRuleDetails.monthlyCount && !supplementRuleDetails.timeLimit && supplementRuleDetails.cardTypes.length === 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">允许补卡：</span>
                    <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                  </div>
                )}
              </div>
            </div>

            {/* 拍照验证规则 */}
            <div 
              className="bg-[#F8F8FB] rounded-lg p-6 cursor-pointer hover:bg-[#F0F0F5] transition-colors"
              onClick={() => {
                setEnablePhotoClock(photoClockEnabled);
                setEnableFaceRecognition(faceRecognitionEnabled);
                setEnableLivePersonVerification(livePersonVerificationEnabled);
                setShowPhotoSheet(true);
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">拍照验证规则</span>
                <Button
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEnablePhotoClock(photoClockEnabled);
                    setEnableFaceRecognition(faceRecognitionEnabled);
                    setEnableLivePersonVerification(livePersonVerificationEnabled);
                    setShowPhotoSheet(true);
                  }}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">拍照打卡：</span>
                  {photoClockEnabled ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                  ) : (
                    <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {faceRecognitionEnabled && livePersonVerificationEnabled ? (
                    <>
                      <span className="text-muted-foreground">真人验证：</span>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                    </>
                  ) : faceRecognitionEnabled ? (
                    <>
                      <span className="text-muted-foreground">人脸识别：</span>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                    </>
                  ) : (
                    <>
                      <span className="text-muted-foreground">人脸识别：</span>
                      <span className="text-[10px] bg-[#E4E6EA] text-gray-600 px-2 py-0.5 rounded">未设置</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Action Buttons */}
      <div className="flex-shrink-0 bg-white border-t border-border h-16 pt-3 pb-5 px-6 relative -top-[30px]">
        <div className="max-w-4xl flex items-center gap-3">
          <Button
            onClick={() => {
              // 验证考勤组名称
              if (!groupName.trim()) {
                setShowNameValidationDialog(true);
                return;
              }
              
              // 验证考勤人员
              if (selectedParticipating.length === 0) {
                setShowMemberValidationDialog(true);
                return;
              }
              
              // 生成考勤组数据
              let typeLabel = '';
              let scheduleText = '';
              
              if (attendanceType === 'fixed') {
                typeLabel = '固定班制';
                const workdaysList = [];
                if (workdays.monday) workdaysList.push('周一');
                if (workdays.tuesday) workdaysList.push('周二');
                if (workdays.wednesday) workdaysList.push('周三');
                if (workdays.thursday) workdaysList.push('周四');
                if (workdays.friday) workdaysList.push('周五');
                if (workdays.saturday) workdaysList.push('周六');
                if (workdays.sunday) workdaysList.push('周日');
                
                const restDaysList = [];
                if (!workdays.monday) restDaysList.push('周一');
                if (!workdays.tuesday) restDaysList.push('周二');
                if (!workdays.wednesday) restDaysList.push('周三');
                if (!workdays.thursday) restDaysList.push('周四');
                if (!workdays.friday) restDaysList.push('周五');
                if (!workdays.saturday) restDaysList.push('周六');
                if (!workdays.sunday) restDaysList.push('周日');
                
                if (restDaysList.length > 0) {
                  scheduleText = `${restDaysList.join('、')} 休息\n${workdaysList.join('、')}  ${selectedShift.name}: ${selectedShift.time}`;
                } else {
                  scheduleText = `${workdaysList.join('、')}  ${selectedShift.name}: ${selectedShift.time}`;
                }
              } else if (attendanceType === 'shift') {
                typeLabel = '排班制';
                if (shiftModeShifts.length > 0) {
                  scheduleText = shiftModeShifts.map(shift => `${shift.name}: ${shift.startTime}~${shift.endTime}`).join('\n');
                } else {
                  scheduleText = '未设置班次';
                }
              } else if (attendanceType === 'flexible') {
                typeLabel = '自由工时';
                scheduleText = `无需打卡，每日工作${flexibleRequireHours}小时`;
              }
              
              const newGroup = {
                name: groupName,
                count: `${selectedParticipating.length}人`,
                type: typeLabel,
                schedule: scheduleText
              };
              
              // 调用 onSave 回调
              if (onSave) {
                onSave(newGroup);
              }
              
              // 验证通过，保存成功
              toast.success(isEditMode ? '修改考勤组成功' : '新增考勤组成功');
              setTimeout(() => {
                onBack();
              }, 1000);
            }}
            className="w-[88px] h-8 rounded-[5px] shadow-sm text-sm"
          >
            保存设置
          </Button>
          <Button
            variant="outline"
            onClick={onBack}
            className="w-[63px] h-8 rounded-[5px] shadow-sm text-sm"
          >
            取消
          </Button>
        </div>
      </div>

      {/* 人员设置 Sheet */}
      <Sheet open={showPersonnelSheet} onOpenChange={(open) => {
        if (!open) { handleSheetClose('personnel', () => setShowPersonnelSheet(false)); return; }
        clearDirty('personnel');
        setShowPersonnelSheet(true);
      }}>
        <SheetContent 
          side="right" 
          className="w-[600px] p-0 flex flex-col" 
          overlayClassName="bg-transparent" 
          style={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onInteractOutside={(e) => {
            // 如果选择器或冲突弹窗正在打开，阻止 Sheet 关闭
            if (showParticipatingSelector || showExemptSelector || showConflictDialog || showNotInGroupDialog || showBatchImportDialog || closeConfirmTarget) {
              e.preventDefault();
              return;
            }
            // 检查点击的元素是否在 DepartmentPersonSelector 内
            const target = e.target as HTMLElement;
            if (target.closest('[data-department-selector]')) {
              e.preventDefault();
              return;
            }
            if (dirtySheets['personnel']) {
              e.preventDefault();
              setCloseConfirmTarget('personnel');
            }
          }}
          onEscapeKeyDown={(e) => {
            if (dirtySheets['personnel']) {
              e.preventDefault();
              setCloseConfirmTarget('personnel');
            }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-border">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-base flex items-center gap-2">
                考勤人员
                <button 
                  onClick={() => setShowVideoPage(true)}
                  className="flex items-center gap-1 text-sm text-primary border border-primary/30 rounded px-2 py-1 hover:bg-primary/10"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span className="text-[11px]">视频说明</span>
                </button>
              </SheetTitle>
              <SheetDescription className="sr-only">设置考勤人员</SheetDescription>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-5 pt-0 pb-5" onChangeCapture={() => markDirty('personnel')} onClickCapture={(e) => { const t = e.target as HTMLElement; if (t.closest('button') || t.tagName === 'BUTTON') markDirty('personnel'); }}>
            <form className="space-y-6">
              {/* 参与考勤人员 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-foreground">
                    参与考勤人员({tempSelectedParticipating.length})
                  </label>
                  <button 
                    type="button"
                    className="text-sm text-[#1890FF] hover:text-[#0189FF]"
                    onClick={() => {
                      setShowBatchImportDialog(true);
                    }}
                  >
                    批量导入
                  </button>
                </div>
                <button
                  type="button"
                  className="rounded border border-gray-300 bg-white text-sm text-left flex items-center hover:border-[#1890FF] focus:outline-none focus:border-[#1890FF]"
                  style={{ width: '560px', height: '32px', padding: '2px' }}
                  onClick={() => setShowParticipatingSelector(true)}
                >
                  {tempSelectedParticipating.length > 0 ? (
                    <div className="flex flex-wrap items-center flex-1 overflow-hidden" style={{ width: '532px', height: '24px' }}>
                      {tempSelectedParticipating.slice(0, tempSelectedParticipating.length > 6 ? 6 : tempSelectedParticipating.length).map((item, index) => (
                        <div
                          key={item.id}
                          className="inline-flex items-center gap-1 px-2 rounded"
                          style={{ 
                            backgroundColor: '#EAECED',
                            marginRight: '3px',
                            height: '24px',
                            lineHeight: '24px'
                          }}
                        >
                          <svg className="flex-shrink-0" width="12" height="12" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                            <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#8A8A8A" />
                          </svg>
                          <span className="text-xs" style={{ color: '#000000' }}>{item.name}</span>
                        </div>
                      ))}
                      {tempSelectedParticipating.length > 6 && (
                        <div
                          className="inline-flex items-center px-2 rounded"
                          style={{ 
                            backgroundColor: '#EAECED',
                            marginRight: '3px',
                            height: '24px',
                            lineHeight: '24px'
                          }}
                        >
                          <span className="text-xs" style={{ color: '#000000' }}>
                            +{tempSelectedParticipating.length - 6}个员工
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground flex-1 px-2">请选择</span>
                  )}
                  <ChevronDown className="w-4 h-4 flex-shrink-0 mr-1" style={{ color: '#8A8A8A' }} />
                </button>
                
                {/* 冲突警告信息 */}
                {showConflictWarning && (
                  <div className="mt-2 text-sm" style={{ color: '#FAAD14' }}>
                    ��择人员中，有{conflictCount}人由于已加入其他考勤组，未添加成功；
                    <button
                      type="button"
                      className="ml-1 hover:underline"
                      style={{ color: '#1890FF' }}
                      onClick={() => {
                        setShowConflictDialog(true);
                        setShowConflictWarning(false);
                      }}
                    >
                      立即查看
                    </button>
                  </div>
                )}
              </div>

              {/* 无需考勤人员 */}
              <div>
                <label className="block text-sm text-foreground mb-2 flex items-center gap-1">
                  无需考勤人员({tempSelectedExempt.length})
                  <InfoTooltip content="无需考勤人员是指不在该考勤组考勤的人员，可在其他考勤组参与考勤" />
                </label>
                <button
                  type="button"
                  className="rounded border border-gray-300 bg-white text-sm text-left flex items-center hover:border-[#1890FF] focus:outline-none focus:border-[#1890FF]"
                  style={{ width: '560px', height: '32px', padding: '2px' }}
                  onClick={() => setShowExemptSelector(true)}
                >
                  {tempSelectedExempt.length > 0 ? (
                    <div className="flex flex-wrap items-center flex-1 overflow-hidden" style={{ width: '532px', height: '24px' }}>
                      {tempSelectedExempt.slice(0, tempSelectedExempt.length > 6 ? 6 : tempSelectedExempt.length).map((item) => (
                        <div
                          key={item.id}
                          className="inline-flex items-center gap-1 px-2 rounded"
                          style={{ 
                            backgroundColor: '#EAECED',
                            marginRight: '3px',
                            height: '24px',
                            lineHeight: '24px'
                          }}
                        >
                          <svg className="flex-shrink-0" width="12" height="12" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                            <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#8A8A8A" />
                          </svg>
                          <span className="text-xs" style={{ color: '#000000' }}>{item.name}</span>
                        </div>
                      ))}
                      {tempSelectedExempt.length > 6 && (
                        <div
                          className="inline-flex items-center px-2 rounded"
                          style={{ 
                            backgroundColor: '#EAECED',
                            marginRight: '3px',
                            height: '24px',
                            lineHeight: '24px'
                          }}
                        >
                          <span className="text-xs" style={{ color: '#000000' }}>
                            +{tempSelectedExempt.length - 6}个员工
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground flex-1 px-2">请选择</span>
                  )}
                  <ChevronDown className="w-4 h-4 flex-shrink-0 mr-1" style={{ color: '#8A8A8A' }} />
                </button>
              </div>

              {/* 部门表格 - 仅在选择了部门时显示 */}
              {tempSelectedParticipating.some(item => item.type === 'department') && (
                <div className="mt-4">
                  <label className="block text-sm text-foreground mb-2">
                    部门({tempSelectedParticipating.filter(item => item.type === 'department').length})
                  </label>
                  <div className="bg-white rounded">
                    <table className="w-full">
                      <thead>
                        <tr style={{ backgroundColor: '#FAFAFA' }}>
                          <th className="text-left py-3 px-4 text-sm text-gray-500">部门名称</th>
                          <th className="text-left py-3 px-4 text-sm text-gray-500">在此考勤组人数</th>
                          <th className="text-left py-3 px-4 text-sm text-gray-500">未在此考勤组人数</th>
                          <th className="text-left py-3 px-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <span>新成员自动加入</span>
                              <InfoTooltip 
                                content="��入职人员、员工调换部门，则自动加入部门所在的考勤组（员工以个人加入考勤组的不随着部门的变动而变动）" 
                                align="right"
                              />
                            </div>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {tempSelectedParticipating
                          .filter(item => item.type === 'department')
                          .slice((departmentPage - 1) * 6, departmentPage * 6)
                          .map((dept, index) => {
                            // 基于部门ID生成固定的总人数（模拟数据）
                            const hashCode = dept.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                            const totalCount = 15 + (hashCode % 10); // 总人数在15-24之间
                            const inGroupCount = 12 + (hashCode % 5); // 在组人数
                            const notInGroupCount = totalCount - inGroupCount; // 未在组人数 = 总人数 - 在组人数
                            
                            return (
                              <tr key={dept.id}>
                                <td className="py-3 px-4 text-sm" style={{ color: '#000000' }}>{dept.name}</td>
                                <td className="py-3 px-4 text-sm">
                                  <button 
                                    type="button"
                                    className="text-sm hover:underline"
                                    style={{ color: '#1890FF' }}
                                    onClick={() => {
                                      console.log('点击在此考勤组人数，部门名称：', dept.name);
                                      console.log('inGroupCount:', inGroupCount);
                                      
                                      // 获取该部门的所有人员
                                      const allDeptPersonnel = getDepartmentPersonnel(dept.name);
                                      console.log('从getDepartmentPersonnel获取的人员：', allDeptPersonnel);
                                      
                                      // 使用部门人员或默认模拟数据
                                      const baseMembers = allDeptPersonnel.length > 0 ? allDeptPersonnel : [
                                        { id: 'mock-1', name: '张三' },
                                        { id: 'mock-2', name: '李四' },
                                        { id: 'mock-3', name: '王五' },
                                        { id: 'mock-4', name: '赵六' },
                                        { id: 'mock-5', name: '孙七' },
                                        { id: 'mock-6', name: '周八' },
                                        { id: 'mock-7', name: '吴九' },
                                        { id: 'mock-8', name: '郑十' },
                                        { id: 'mock-9', name: '钱十一' },
                                        { id: 'mock-10', name: '陈十二' },
                                        { id: 'mock-11', name: '刘十三' },
                                        { id: 'mock-12', name: '杨十四' },
                                        { id: 'mock-13', name: '何十五' },
                                        { id: 'mock-14', name: '冯十六' },
                                        { id: 'mock-15', name: '卢十七' },
                                        { id: 'mock-16', name: '苏十八' },
                                      ];
                                      
                                      console.log('baseMembers:', baseMembers);
                                      
                                      // 创建在考勤组的人员列表
                                      const groupNames = [
                                        '默认考勤组',
                                        '销售部考勤组',
                                        '研发中心考勤组',
                                        '行政部考勤组',
                                        '财务部考勤组',
                                        '市场部考勤组',
                                        '人力资源考勤组',
                                        '技术支持组',
                                      ];
                                      
                                      const inGroup = baseMembers.slice(0, Math.min(inGroupCount, baseMembers.length)).map((person, index) => ({
                                        id: person.id,
                                        name: person.name,
                                        currentGroup: groupNames[index % groupNames.length]
                                      }));
                                      
                                      console.log('最终的inGroup数据：', inGroup);
                                      
                                      setCurrentDepartmentName(dept.name);
                                      setDialogTitle('在此考勤组人员');
                                      setNotInGroupMembers(inGroup);
                                      setShowNotInGroupDialog(true);
                                    }}
                                  >
                                    {inGroupCount}
                                  </button>
                                </td>
                                <td className="py-3 px-4 text-sm">
                                  <button 
                                    type="button"
                                    className="text-sm hover:underline"
                                    style={{ color: '#1890FF' }}
                                    onClick={() => {
                                      console.log('点击未在此考勤组人数，部门名称：', dept.name);
                                      console.log('notInGroupCount:', notInGroupCount);
                                      
                                      // 如果未在组人数为0，不显示弹窗
                                      if (notInGroupCount === 0) {
                                        return;
                                      }
                                      
                                      // 获取该部门的所有人员
                                      const allDeptPersonnel = getDepartmentPersonnel(dept.name);
                                      console.log('从getDepartmentPersonnel获取的人员：', allDeptPersonnel);
                                      
                                      // 使用部门人员或默认模拟数据
                                      const baseMembers = allDeptPersonnel.length > 0 ? allDeptPersonnel : [
                                        { id: 'not-in-mock-1', name: '孙明辉' },
                                        { id: 'not-in-mock-2', name: '马小丽' },
                                        { id: 'not-in-mock-3', name: '朱建国' },
                                        { id: 'not-in-mock-4', name: '许文静' },
                                        { id: 'not-in-mock-5', name: '韩梅梅' },
                                        { id: 'not-in-mock-6', name: '李雷' },
                                        { id: 'not-in-mock-7', name: '王芳芳' },
                                        { id: 'not-in-mock-8', name: '陈建华' },
                                        { id: 'not-in-mock-9', name: '刘洋洋' },
                                        { id: 'not-in-mock-10', name: '周静静' },
                                        { id: 'not-in-mock-11', name: '吴晓晓' },
                                        { id: 'not-in-mock-12', name: '郑文文' },
                                        { id: 'not-in-mock-13', name: '冯强强' },
                                        { id: 'not-in-mock-14', name: '卢萍萍' },
                                        { id: 'not-in-mock-15', name: '苏娟娟' },
                                      ];
                                      
                                      console.log('baseMembers:', baseMembers);
                                      
                                      // 创建未在考勤组的人员列表（从后面取 notInGroupCount 个人）
                                      // 如果 baseMembers 不足，从头开始补充
                                      const notInGroup = [];
                                      for (let i = 0; i < notInGroupCount; i++) {
                                        const member = baseMembers[i % baseMembers.length];
                                        notInGroup.push({
                                          id: `not-in-${member.id}-${i}`,
                                          name: member.name,
                                          currentGroup: '-' // 未在组的人员没有考勤组
                                        });
                                      }
                                      
                                      console.log('最终的notInGroup数据：', notInGroup);
                                      
                                      setCurrentDepartmentName(dept.name);
                                      setDialogTitle('未在此考勤组人员');
                                      setNotInGroupMembers(notInGroup);
                                      setShowNotInGroupDialog(true);
                                    }}
                                  >
                                    {notInGroupCount}
                                  </button>
                                </td>
                                <td className="py-3 px-4">
                                  <Checkbox
                                    checked={departmentAutoJoin[dept.id] || false}
                                    onCheckedChange={(checked) => {
                                      setDepartmentAutoJoin(prev => ({
                                        ...prev,
                                        [dept.id]: checked as boolean
                                      }));
                                    }}
                                  />
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                    
                    {/* 分页器 */}
                    <div className="flex justify-end items-center gap-2 p-4 border-t border-gray-200">

                        <button
                          type="button"
                          className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#1890FF] hover:text-[#1890FF]"
                          disabled={departmentPage === 1}
                          onClick={() => setDepartmentPage(prev => prev - 1)}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        {Array.from({ length: Math.ceil(tempSelectedParticipating.filter(item => item.type === 'department').length / 6) }).map((_, index) => (
                          <button
                            key={index}
                            type="button"
                            className={`w-8 h-8 flex items-center justify-center border rounded text-sm ${
                              departmentPage === index + 1 
                                ? 'border-[#1890FF] text-[#1890FF] bg-white' 
                                : 'border-gray-300 hover:border-[#1890FF] hover:text-[#1890FF]'
                            }`}
                            onClick={() => setDepartmentPage(index + 1)}
                          >
                            {index + 1}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#1890FF] hover:text-[#1890FF]"
                          disabled={departmentPage === Math.ceil(tempSelectedParticipating.filter(item => item.type === 'department').length / 6) || tempSelectedParticipating.filter(item => item.type === 'department').length === 0}
                          onClick={() => setDepartmentPage(prev => prev + 1)}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-border px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => handleSheetClose('personnel', () => setShowPersonnelSheet(false))}
                className="px-5 py-2"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  // 将临时状态应用到最终状态
                  setSelectedParticipating(tempSelectedParticipating);
                  setSelectedExempt(tempSelectedExempt);
                  clearDirty('personnel');
                  toast.success('保存成功');
                  setShowPersonnelSheet(false);
                }}
                className="px-5 py-2"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 考勤组负责人设置 Sheet */}
      <Sheet open={showManagerSheet} onOpenChange={(open) => {
        if (!open) { handleSheetClose('manager', () => setShowManagerSheet(false)); return; }
        clearDirty('manager');
        setShowManagerSheet(true);
      }}>
        <SheetContent side="right" className="w-[600px] p-0 flex flex-col" overlayClassName="bg-transparent" style={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onInteractOutside={(e) => {
            if (showMainManagerSelector || showSubManagerSelector || showManagementScopeSelector || closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['manager']) { e.preventDefault(); setCloseConfirmTarget('manager'); }
          }}
          onEscapeKeyDown={(e) => {
            if (dirtySheets['manager']) { e.preventDefault(); setCloseConfirmTarget('manager'); }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              考勤组负责人
            </SheetTitle>
            <SheetDescription className="sr-only">设置考勤组负��人</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-[20px] py-0" onChangeCapture={() => markDirty('manager')}>
            <div className="space-y-6">
              {/* 考勤组主负责人 */}
              <div>
                <label className="block text-sm text-gray-900 mb-2 flex items-center gap-1">
                  考勤组主负责人
                  <InfoTooltip content="考勤组主负责人默认为考勤组的创建者，有考勤组的全部设置权限和删除权限，以及考勤组相关统计报表权限；可添加子负责人来协助管理" />
                </label>
                <div 
                  className="border border-gray-300 rounded bg-white cursor-pointer hover:border-blue-500 flex items-center justify-between"
                  style={{ width: '120px', height: '32px', padding: '0 8px' }}
                  onClick={() => {
                    setShowMainManagerSelector(true);
                  }}
                >
                  <div className="inline-flex items-center gap-1.5" style={{ height: '24px', backgroundColor: '#7E868E29', borderRadius: '4px', padding: '0 4px', margin: '0 4px 0 0' }}>
                    <svg viewBox="0 0 1126 1024" className="w-3.5 h-3.5 flex-shrink-0" fill="#666666">
                      <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" />
                    </svg>
                    <span className="text-xs text-gray-700">{tempSelectedMainManager[0]?.name || '请选择'}</span>
                  </div>
                  <svg className="w-3 h-3 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* 考勤组子负责人 */}
              <div>
                <label className="block text-sm text-gray-900 mb-2">
                  考勤组子负责人
                </label>
                <div 
                  className="border border-gray-300 rounded bg-white cursor-pointer hover:border-blue-500 flex flex-wrap gap-2 items-center"
                  style={{ width: '560px', height: '32px', padding: '0 8px' }}
                  onClick={() => setShowSubManagerSelector(true)}
                >
                  {tempSelectedSubManagers.length === 0 ? (
                    <span className="text-gray-400 text-xs">请选择</span>
                  ) : (
                    <>
                      {tempSelectedSubManagers.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          className="inline-flex items-center gap-1.5"
                          style={{ height: '24px', backgroundColor: '#7E868E29', borderRadius: '4px', padding: '0 4px' }}
                        >
                          <svg viewBox="0 0 1126 1024" className="w-3.5 h-3.5 flex-shrink-0" fill="#666666">
                            <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" />
                          </svg>
                          <span className="text-xs text-gray-700">{item.name}</span>
                        </div>
                      ))}
                      {tempSelectedSubManagers.length > 4 && (
                        <div
                          className="inline-flex items-center gap-1.5"
                          style={{ height: '24px', backgroundColor: '#7E868E29', borderRadius: '4px', padding: '0 4px' }}
                        >
                          <span className="text-xs text-gray-700">+{tempSelectedSubManagers.length - 4}个员工</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* 子负责人权限 */}
              <div>
                <label className="block text-sm text-gray-900 mb-3 flex items-center gap-1">
                  子负责人权限
                  <InfoTooltip content="主负责人可设置子负责人的管理权限" />
                </label>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="perm-participants"
                        checked={tempManagerPermissions.setParticipants}
                        onCheckedChange={(checked) => 
                          setTempManagerPermissions({...tempManagerPermissions, setParticipants: checked as boolean})
                        }
                      />
                      <label htmlFor="perm-participants" className="text-sm text-gray-700 cursor-pointer">
                        设置参与考勤人员
                      </label>
                    </div>
                    
                    {/* 管理范围卡片 */}
                    {tempManagerPermissions.setParticipants && (
                      <div className="mt-3 p-3" style={{ backgroundColor: '#F1F2F3' }}>
                        <span className="text-sm" style={{ color: '#000000' }}>管理范围</span>
                        <button
                          type="button"
                          onClick={() => setShowManagementScopeSelector(true)}
                          className="mt-2 w-full flex items-center justify-between bg-white border border-gray-300 rounded hover:border-blue-500 transition-colors"
                          style={{ height: '32px', padding: '0 8px' }}
                        >
                          {tempManagementScope.length === 0 ? (
                            <span className="text-gray-400 text-xs">请选择</span>
                          ) : (
                            <div className="flex items-center gap-2 overflow-hidden">
                              {tempManagementScope.slice(0, 4).map((item) => (
                                <div
                                  key={item.id}
                                  className="inline-flex items-center gap-1.5"
                                  style={{ height: '24px', backgroundColor: '#7E868E29', borderRadius: '4px', padding: '0 4px' }}
                                >
                                  <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 flex-shrink-0">
                                    <path d="M63.898 511.386a450.816 450.816 0 1 0 901.632 0 450.816 450.816 0 1 0-901.632 0z" fill="#E9F4FF"></path>
                                    <path d="M798.618 607.693h-30.055v-72.397c0-29.44-23.961-53.402-53.401-53.402H547.43v-51.507h52.276c26.163 0 47.36-21.197 47.36-47.36v-142.08c0-26.163-21.197-47.36-47.36-47.36h-163.38c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 26.163 21.197 47.36 47.36 47.36h60.058v51.507H314.829c-29.44 0-53.402 23.962-53.402 53.402v72.397h-24.422a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66H349.44c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66h-36.966v-72.396c0-1.28 1.075-2.355 2.355-2.355h181.504v74.752h-34.56a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66h112.435c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66H547.43v-74.751h167.732c1.28 0 2.355 1.075 2.355 2.355v72.397h-31.283a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.384 36.66 36.66 36.66h112.435c20.224 0 36.659-16.385 36.659-36.66v-97.075c-0.102-20.224-16.486-36.66-36.71-36.66z" fill="#2595E8"></path>
                                    <path d="M686.182 607.693a36.66 36.66 0 0 0-36.659 36.659v96.307c48.128-36.505 88.73-82.432 118.989-135.065v-70.247c0-29.44-23.962-53.401-53.402-53.401H547.38v-51.559h52.274c26.164 0 47.36-21.197 47.36-47.36v-142.08c0-26.163-21.196-47.36-47.36-47.36H436.326c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 26.163 21.197 47.36 47.36 47.36h60.058v51.507H314.829c-29.44 0-53.402 23.962-53.402 53.402v72.397h-24.422a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66H349.44c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66h-36.966v-72.396c0-1.28 1.075-2.355 2.355-2.355h181.504v74.752h-34.56a36.66 36.66 0 0 0-36.66 36.659v97.075c0 20.224 16.385 36.66 36.66 36.66h112.435c20.224 0 36.66-16.385 36.66-36.66v-97.075c0-20.224-16.385-36.66-36.66-36.66H547.43v-74.751h167.732c1.28 0 2.355 1.075 2.355 2.355v72.397h-31.335z" fill="#3A9CED"></path>
                                    <path d="M547.43 481.894v-51.507h52.276c26.163 0 47.36-21.197 47.36-47.36v-142.08c0-26.163-21.197-47.36-47.36-47.36h-163.38c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 26.163 21.197 47.36 47.36 47.36h60.058v51.507H314.829c-29.44 0-53.402 23.962-53.402 53.402v72.397h-24.422a36.66 36.66 0 0 0-36.66 36.659v24.371c17.613 2.1 35.533 3.226 53.76 3.226 45.927 0 90.215-6.861 131.943-19.661v-7.936c0-20.224-16.384-36.66-36.66-36.66h-36.966v-72.396c0-1.28 1.076-2.355 2.356-2.355h181.504v68.403a445.447 445.447 0 0 0 51.046-37.94V532.89h32.256c15.258-15.924 29.389-33.024 42.24-51.047H547.43z" fill="#59ADF8"></path>
                                    <path d="M425.728 638.106c20.992-8.653 41.165-18.79 60.416-30.362h-24.32c-18.125-0.051-33.126 13.107-36.096 30.362z" fill="#72BCFB"></path>
                                    <path d="M571.904 193.587H436.326c-26.163 0-47.36 21.197-47.36 47.36v142.08c0 16.64 8.602 31.283 21.658 39.731 75.674-56.678 132.966-136.601 161.28-229.17z" fill="#6BC2FC"></path>
                                  </svg>
                                  <span className="text-xs text-gray-700 whitespace-nowrap">{item.name}</span>
                                </div>
                              ))}
                              {tempManagementScope.length > 4 && (
                                <div
                                  className="inline-flex items-center gap-1.5"
                                  style={{ height: '24px', backgroundColor: '#7E868E29', borderRadius: '4px', padding: '0 4px' }}
                                >
                                  <span className="text-xs text-gray-700">+{tempManagementScope.length - 4}个部门</span>
                                </div>
                              )}
                            </div>
                          )}
                          <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-type"
                      checked={tempManagerPermissions.setAttendanceType}
                      onCheckedChange={(checked) => 
                        setTempManagerPermissions({...tempManagerPermissions, setAttendanceType: checked as boolean})
                      }
                    />
                    <label htmlFor="perm-type" className="text-sm text-gray-700 cursor-pointer">
                      设置考勤类型
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-time"
                      checked={tempManagerPermissions.setAttendanceTime}
                      onCheckedChange={(checked) => 
                        setTempManagerPermissions({...tempManagerPermissions, setAttendanceTime: checked as boolean})
                      }
                    />
                    <label htmlFor="perm-time" className="text-sm text-gray-700 cursor-pointer">
                      设置考勤时间
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-shift"
                      checked={tempManagerPermissions.employeeShift}
                      onCheckedChange={(checked) => 
                        setTempManagerPermissions({...tempManagerPermissions, employeeShift: checked as boolean})
                      }
                    />
                    <label htmlFor="perm-shift" className="text-sm text-gray-700 cursor-pointer">
                      员工排班
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-method"
                      checked={tempManagerPermissions.setClockMethod}
                      onCheckedChange={(checked) => 
                        setTempManagerPermissions({...tempManagerPermissions, setClockMethod: checked as boolean})
                      }
                    />
                    <label htmlFor="perm-method" className="text-sm text-gray-700 cursor-pointer">
                      设置打卡方式
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-overtime"
                      checked={tempManagerPermissions.setOvertimeRule}
                      onCheckedChange={(checked) => 
                        setTempManagerPermissions({...tempManagerPermissions, setOvertimeRule: checked as boolean})
                      }
                    />
                    <label htmlFor="perm-overtime" className="text-sm text-gray-700 cursor-pointer">
                      设置加班规则
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-photo"
                      checked={tempManagerPermissions.photoFaceRecognition}
                      onCheckedChange={(checked) => 
                        setTempManagerPermissions({...tempManagerPermissions, photoFaceRecognition: checked as boolean})
                      }
                    />
                    <label htmlFor="perm-photo" className="text-sm text-gray-700 cursor-pointer">
                      拍照与人脸识别
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-outdoor"
                      checked={tempManagerPermissions.setOutdoorClock}
                      onCheckedChange={(checked) => 
                        setTempManagerPermissions({...tempManagerPermissions, setOutdoorClock: checked as boolean})
                      }
                    />
                    <label htmlFor="perm-outdoor" className="text-sm text-gray-700 cursor-pointer">
                      设置室外打卡
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-restday"
                      checked={tempManagerPermissions.restDayClockRule}
                      onCheckedChange={(checked) => 
                        setTempManagerPermissions({...tempManagerPermissions, restDayClockRule: checked as boolean})
                      }
                    />
                    <label htmlFor="perm-restday" className="text-sm text-gray-700 cursor-pointer">
                      休息日打卡规则
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-supplement"
                      checked={tempManagerPermissions.setSupplementRule}
                      onCheckedChange={(checked) => 
                        setTempManagerPermissions({...tempManagerPermissions, setSupplementRule: checked as boolean})
                      }
                    />
                    <label htmlFor="perm-supplement" className="text-sm text-gray-700 cursor-pointer">
                      设置补卡规则
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => handleSheetClose('manager', () => setShowManagerSheet(false))}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  setSelectedMainManager(tempSelectedMainManager);
                  setSelectedSubManagers(tempSelectedSubManagers);
                  setManagementScope(tempManagementScope);
                  setManagerPermissions(tempManagerPermissions);
                  clearDirty('manager');
                  toast.success('保存成功');
                  setShowManagerSheet(false);
                }}
                className="px-5 py-2"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 考勤时间设置 Sheet */}
      <Sheet open={showTimeSheet} onOpenChange={(open) => {
        if (!open) { handleSheetClose('time', () => setShowTimeSheet(false)); return; }
        clearDirty('time');
        setShowTimeSheet(true);
      }}>
        <SheetContent side="right" className="w-[600px] p-0 flex flex-col" overlayClassName="bg-transparent" style={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onInteractOutside={(e) => {
            if (showSelectShiftModal || showHolidayCalendar || isMustPunchDateDialogOpen || showNoNeedPunchDialog || closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['time']) { e.preventDefault(); setCloseConfirmTarget('time'); }
          }}
          onEscapeKeyDown={(e) => {
            if (dirtySheets['time']) { e.preventDefault(); setCloseConfirmTarget('time'); }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              考勤时间
            </SheetTitle>
            <SheetDescription className="sr-only">设置考勤时间</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 pt-[9px] pb-6" onChangeCapture={() => markDirty('time')} onClickCapture={(e) => { const t = e.target as HTMLElement; if (t.closest('button') || t.tagName === 'BUTTON') markDirty('time'); }}>
            <div className="space-y-6">
              {/* 考勤类型 */}
              <div>
                <label className="block text-sm text-gray-900 mb-3">
                  考勤类型
                </label>
                <div className="space-y-3">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="attendanceType"
                      value="fixed"
                      checked={tempAttendanceType === 'fixed'}
                      onChange={(e) => setTempAttendanceType(e.target.value)}
                      className="mt-0.5 w-4 h-4 text-blue-600 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="text-sm text-gray-900">固定班制（固定时间上下班）</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        所有人按固定的时间打卡，适用于办公室坐班、例假固定九点五
                      </div>
                    </div>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="attendanceType"
                      value="shift"
                      checked={tempAttendanceType === 'shift'}
                      onChange={(e) => setTempAttendanceType(e.target.value)}
                      className="mt-0.5 w-4 h-4 text-blue-600 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="text-sm text-gray-900">排班制（按排班表上下班）</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        不同人按各自的排班表打卡，适用于工厂、门店等，例班三班倒
                      </div>
                    </div>
                  </label>

                  {/* 排班��模式选择 - 仅在选择排班制时展示 */}
                  {tempAttendanceType === 'shift' && (
                    <div className="ml-6 p-4 bg-[rgb(246,246,246)] rounded border border-gray-100 space-y-3">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center justify-center">
                          <input
                            type="radio"
                            name="isAutoMatch"
                            checked={tempIsAutoMatch}
                            onChange={() => setTempIsAutoMatch(true)}
                            className="w-4 h-4 text-[#1890FF] border-gray-300 focus:ring-0 cursor-pointer"
                          />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm text-gray-900 font-normal">未排班时系统自动对班</span>
                          <HoverCard>
                            <HoverCardTrigger asChild>
                              <button className="flex items-center outline-none group/info">
                                <Info className="w-3.5 h-3.5 text-gray-400 group-hover/info:text-[#1890FF] transition-colors cursor-help" />
                              </button>
                            </HoverCardTrigger>
                            <HoverCardContent className="w-[460px] h-[360px] p-0 bg-white shadow-xl border border-gray-100 rounded-lg overflow-hidden z-50 flex flex-col" side="right" align="start">
                              <div className="p-4 space-y-3 flex-none">
                                <div className="font-medium text-gray-900">系统自动对班</div>
                                <div className="space-y-2 text-xs text-gray-500 leading-relaxed">
                                  <p>1、系统根据员工打卡时间自动匹配最接近的班次；</p>
                                  <p>2、实时匹配当天班次，管理员次日��灵活��对和修改；</p>
                                  <p>3、考勤组内新增、删除班次时，默认��与自动对班的班次将自动更新</p>
                                </div>
                              </div>
                              <div className="w-full flex-1 bg-gray-50 border-t border-gray-100 relative">
                                <img
                                  src={autoMatchExampleImg}
                                  alt="自动对班示意图"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </HoverCardContent>
                          </HoverCard>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center justify-center">
                          <input
                            type="radio"
                            name="isAutoMatch"
                            checked={!tempIsAutoMatch}
                            onChange={() => setTempIsAutoMatch(false)}
                            className="w-4 h-4 text-[#1890FF] border-gray-300 focus:ring-0 cursor-pointer"
                          />
                        </div>
                        <span className="text-sm text-gray-900 font-normal">仅支持管理员手动排班</span>
                      </label>
                    </div>
                  )}

                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="attendanceType"
                      value="flexible"
                      checked={tempAttendanceType === 'flexible'}
                      onChange={(e) => setTempAttendanceType(e.target.value)}
                      className="mt-0.5 w-4 h-4 text-blue-600 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="text-sm text-gray-900">自由工时（不固定时间上下班）</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        上下班时间不固定，可随时打卡，适用于销售、装修等时工
                      </div>
                    </div>
                  </label>
                </div>
                
                {tempAttendanceType === 'shift' && (
                  <div className="mt-4">
                    <AutoMatchSettings 
                      hideAutoMatchConfig={!tempIsAutoMatch} 
                      selectedShifts={tempShiftModeShifts}
                      onShiftsChange={setTempShiftModeShifts}
                      allowChooseShift={tempShiftModeAllowChoose}
                      onAllowChooseShiftChange={setTempShiftModeAllowChoose}
                      allowClockIn={tempShiftModeAllowClockIn}
                      onAllowClockInChange={setTempShiftModeAllowClockIn}
                    />
                  </div>
                )}

                {tempAttendanceType === 'flexible' && (
                  <div className="mt-4">
                    <FlexibleAttendanceSettings 
                      workdays={tempWorkdays}
                      onWorkdaysChange={setTempWorkdays}
                    />
                  </div>
                )}
              </div>

              {tempAttendanceType === 'fixed' && (
                <>
                  {/* 工作日设置 */}
                  <div>
                <label className="block text-sm text-gray-900 mb-3">
                  工作日设置
                </label>
                <div className="space-y-3">
                  {/* 快速设置 */}
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-[rgb(0,0,0)]">快速设置班次：</span>
                    <span className="text-gray-900">班次 {tempSelectedShift.name}：{tempSelectedShift.time}</span>
                    <button 
                      className="text-blue-600 hover:text-blue-700 text-[14px] cursor-pointer"
                      onClick={() => {
                        setEditingDay('quick');
                        setShowSelectShiftModal(true);
                      }}
                    >
                      更改班次
                    </button>
                  </div>

                  {/* 工作日表格 */}
                  <div className="border border-gray-300 rounded bg-white">
                    {/* 表头 */}
                    <div className="grid grid-cols-[60px_100px_1fr_100px] border-b border-gray-300 bg-gray-50">
                      <div className="px-4 py-2 flex items-center justify-center">
                        <Checkbox 
                          id="select-all-workdays"
                          checked={
                            tempWorkdays.monday && 
                            tempWorkdays.tuesday && 
                            tempWorkdays.wednesday && 
                            tempWorkdays.thursday && 
                            tempWorkdays.friday && 
                            tempWorkdays.saturday && 
                            tempWorkdays.sunday
                          }
                          onCheckedChange={(checked) => {
                            const newValue = checked as boolean;
                            setTempWorkdays({
                              monday: newValue,
                              tuesday: newValue,
                              wednesday: newValue,
                              thursday: newValue,
                              friday: newValue,
                              saturday: newValue,
                              sunday: newValue,
                            });
                          }}
                        />
                      </div>
                      <div className="px-4 py-2 text-sm text-gray-900 border-l border-gray-300">工作日</div>
                      <div className="px-4 py-2 text-sm text-gray-900 border-l border-gray-300">班次时间段</div>
                      <div className="px-4 py-2 text-sm text-gray-900 border-l border-gray-300">操作</div>
                    </div>

                    {/* 周一 */}
                    <div className="grid grid-cols-[60px_100px_1fr_100px] border-b border-gray-300">
                      <div className="px-4 py-3 flex items-center justify-center">
                        <Checkbox 
                          id="workday-monday"
                          checked={tempWorkdays.monday}
                          onCheckedChange={(checked) => 
                            setTempWorkdays({...tempWorkdays, monday: checked as boolean})
                          }
                        />
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <label htmlFor="workday-monday" className="text-sm text-gray-900 cursor-pointer">
                          周一
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300">
                        {tempWorkdays.monday ? `班次${tempMondayShift.name}: ${tempMondayShift.time}` : '休息'}
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button 
                          className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                          onClick={() => {
                            setEditingDay('monday');
                            setShowSelectShiftModal(true);
                          }}
                        >
                          更改班次
                        </button>
                      </div>
                    </div>

                    {/* 周二 */}
                    <div className="grid grid-cols-[60px_100px_1fr_100px] border-b border-gray-300">
                      <div className="px-4 py-3 flex items-center justify-center">
                        <Checkbox 
                          id="workday-tuesday"
                          checked={tempWorkdays.tuesday}
                          onCheckedChange={(checked) => 
                            setTempWorkdays({...tempWorkdays, tuesday: checked as boolean})
                          }
                        />
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <label htmlFor="workday-tuesday" className="text-sm text-gray-900 cursor-pointer">
                          周二
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300">
                        {tempWorkdays.tuesday ? `班次${tempTuesdayShift.name}: ${tempTuesdayShift.time}` : '休息'}
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button 
                          className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                          onClick={() => {
                            setEditingDay('tuesday');
                            setShowSelectShiftModal(true);
                          }}
                        >
                          更改班次
                        </button>
                      </div>
                    </div>

                    {/* 周三 */}
                    <div className="grid grid-cols-[60px_100px_1fr_100px] border-b border-gray-300">
                      <div className="px-4 py-3 flex items-center justify-center">
                        <Checkbox 
                          id="workday-wednesday"
                          checked={tempWorkdays.wednesday}
                          onCheckedChange={(checked) => 
                            setTempWorkdays({...tempWorkdays, wednesday: checked as boolean})
                          }
                        />
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <label htmlFor="workday-wednesday" className="text-sm text-gray-900 cursor-pointer">
                          周三
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300">
                        {tempWorkdays.wednesday ? `班次${tempWednesdayShift.name}: ${tempWednesdayShift.time}` : '休息'}
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button 
                          className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                          onClick={() => {
                            setEditingDay('wednesday');
                            setShowSelectShiftModal(true);
                          }}
                        >
                          更改班次
                        </button>
                      </div>
                    </div>

                    {/* 周四 */}
                    <div className="grid grid-cols-[60px_100px_1fr_100px] border-b border-gray-300">
                      <div className="px-4 py-3 flex items-center justify-center">
                        <Checkbox 
                          id="workday-thursday"
                          checked={tempWorkdays.thursday}
                          onCheckedChange={(checked) => 
                            setTempWorkdays({...tempWorkdays, thursday: checked as boolean})
                          }
                        />
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <label htmlFor="workday-thursday" className="text-sm text-gray-900 cursor-pointer">
                          周四
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300">
                        {tempWorkdays.thursday ? `班次${tempThursdayShift.name}: ${tempThursdayShift.time}` : '休息'}
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button 
                          className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                          onClick={() => {
                            setEditingDay('thursday');
                            setShowSelectShiftModal(true);
                          }}
                        >
                          更改班次
                        </button>
                      </div>
                    </div>

                    {/* 周五 */}
                    <div className="grid grid-cols-[60px_100px_1fr_100px] border-b border-gray-300">
                      <div className="px-4 py-3 flex items-center justify-center">
                        <Checkbox 
                          id="workday-friday"
                          checked={tempWorkdays.friday}
                          onCheckedChange={(checked) => 
                            setTempWorkdays({...tempWorkdays, friday: checked as boolean})
                          }
                        />
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <label htmlFor="workday-friday" className="text-sm text-gray-900 cursor-pointer">
                          周五
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300">
                        {tempWorkdays.friday ? `班次${tempFridayShift.name}: ${tempFridayShift.time}` : '休息'}
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button 
                          className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                          onClick={() => {
                            setEditingDay('friday');
                            setShowSelectShiftModal(true);
                          }}
                        >
                          更改班次
                        </button>
                      </div>
                    </div>

                    {/* 周六 */}
                    <div className="grid grid-cols-[60px_100px_1fr_100px] border-b border-gray-300">
                      <div className="px-4 py-3 flex items-center justify-center">
                        <Checkbox 
                          id="workday-saturday"
                          checked={tempWorkdays.saturday}
                          onCheckedChange={(checked) => 
                            setTempWorkdays({...tempWorkdays, saturday: checked as boolean})
                          }
                        />
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <label htmlFor="workday-saturday" className="text-sm text-gray-900 cursor-pointer">
                          周六
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-[rgb(0,0,0)] border-l border-gray-300">
                        {tempWorkdays.saturday ? `班次${tempSaturdayShift.name}: ${tempSaturdayShift.time}` : '休息'}
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button 
                          className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                          onClick={() => {
                            setEditingDay('saturday');
                            setShowSelectShiftModal(true);
                          }}
                        >
                          更改班次
                        </button>
                      </div>
                    </div>

                    {/* 周日 */}
                    <div className="grid grid-cols-[60px_100px_1fr_100px]">
                      <div className="px-4 py-3 flex items-center justify-center">
                        <Checkbox 
                          id="workday-sunday"
                          checked={tempWorkdays.sunday}
                          onCheckedChange={(checked) => 
                            setTempWorkdays({...tempWorkdays, sunday: checked as boolean})
                          }
                        />
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <label htmlFor="workday-sunday" className="text-sm text-gray-900 cursor-pointer">
                          周日
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-[rgb(0,0,0)] border-l border-gray-300">
                        {tempWorkdays.sunday ? `班次${tempSundayShift.name}: ${tempSundayShift.time}` : '休息'}
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button 
                          className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                          onClick={() => {
                            setEditingDay('sunday');
                            setShowSelectShiftModal(true);
                          }}
                        >
                          更改班次
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 节假日自��排休 */}
                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="holiday-auto-rest" 
                        defaultChecked={true}
                      />
                      <label 
                        htmlFor="holiday-auto-rest" 
                        className="text-sm text-gray-900 cursor-pointer whitespace-nowrap"
                      >
                        节假日自动排休
                      </label>
                    </div>
                    <Select defaultValue="mainland-china">
                      <SelectTrigger className="w-[300px] h-8 text-sm border-gray-300 bg-white">
                        <SelectValue placeholder="请选择" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mainland-china">中国大陆法定节假日</SelectItem>
                      </SelectContent>
                    </Select>
                    <button 
                      className="text-sm text-blue-600 hover:text-blue-700 whitespace-nowrap cursor-pointer"
                      onClick={() => setShowHolidayCalendar(true)}
                    >
                      查看节假日日历
                    </button>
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
                      className="w-full md:w-[220px] h-9 text-sm border-gray-300 rounded-[4px] bg-white hover:bg-gray-50 flex items-center justify-start px-3 gap-2 mb-2 cursor-pointer"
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
                      className="w-full md:w-[220px] h-9 text-sm border-gray-300 rounded-[4px] bg-white hover:bg-gray-50 flex items-center justify-start px-3 gap-2 mb-2 cursor-pointer"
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

                </>
              )}

              {/* 休息日打卡规则 */}
              {(attendanceType === 'fixed' || attendanceType === 'shift') && (
                <div className="border-t border-gray-100 pt-4">
                <button 
                  className="flex items-center gap-1 text-sm text-gray-900 font-normal hover:text-blue-600 transition-colors"
                  onClick={() => setIsRestDayRuleExpanded(!isRestDayRuleExpanded)}
                >
                  <span>休息日打卡规则</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isRestDayRuleExpanded ? 'rotate-180' : ''}`} />
                </button>
                
                {isRestDayRuleExpanded && (
                  <div className="mt-4 p-5 bg-[rgb(241,242,243)] rounded-sm space-y-6">
                    {/* 休息日打卡开始时间 */}
                    <div>
                      <div className="text-sm text-gray-900 mb-3 font-normal">休息日打卡开始时间</div>
                      <div className="flex items-center gap-2 text-sm text-gray-900">
                        <span>每天</span>
                        <div 
                          className="relative"
                        >
                          <input
                            type="text"
                            readOnly
                            value={restDayStartTime}
                            onClick={(e) => {
                              setRestDayStartTimeAnchor(e.currentTarget);
                              setShowRestDayStartTimePicker(true);
                            }}
                            className="w-[120px] h-8 border border-gray-300 rounded px-2 pr-8 text-sm outline-none focus:border-[#1890FF] bg-white cursor-pointer"
                          />
                          <Clock 
                            className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" 
                          />
                        </div>
                        <TimePickerPopover 
                          isOpen={showRestDayStartTimePicker}
                          onClose={() => setShowRestDayStartTimePicker(false)}
                          value={restDayStartTime}
                          onChange={setRestDayStartTime}
                          anchorEl={restDayStartTimeAnchor}
                        />
                        <span className="text-[rgb(0,0,0)] ml-1">开始新一天的考勤打卡</span>
                      </div>
                    </div>

                    {/* ��息日打卡方式 */}
                    <div>
                      <div className="text-sm text-gray-900 mb-3 font-normal">休息日打卡方式</div>
                      <div className="space-y-4">
                        <label className="flex items-start gap-2 cursor-pointer group">
                          <input 
                            type="radio" 
                            name="restDayClockMode"
                            checked={restDayClockMode === 'standard'}
                            onChange={() => setRestDayClockMode('standard')}
                            className="mt-1 w-4 h-4 text-blue-600"
                          />
                          <div>
                            <div className="text-sm text-gray-900 font-normal">标准打卡模式</div>
                            <div className="text-xs text-gray-400 mt-0.5 font-normal">第1次打卡是上班，第2次打卡是下班，后续更新下班打卡</div>
                          </div>
                        </label>
                        <label className="flex items-start gap-2 cursor-pointer group">
                          <input 
                            type="radio" 
                            name="restDayClockMode"
                            checked={restDayClockMode === 'strict'}
                            onChange={() => setRestDayClockMode('strict')}
                            className="mt-1 w-4 h-4 text-blue-600"
                          />
                          <div>
                            <div className="text-sm text-gray-900 font-normal">严格打卡模式</div>
                            <div className="text-xs text-gray-400 mt-0.5 font-normal">第1次打卡是上班，第2次打卡是下班，第3次打卡是上班，依次交替</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* 最小打卡间隔 */}
                    <div>
                      <div className="text-sm text-gray-900 mb-3 font-normal">最小打卡间隔</div>
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm text-gray-900">
                          <span>上班打卡</span>
                          <button
                            ref={minIntervalButtonRef}
                            className="w-[120px] h-8 border border-gray-300 rounded px-2 text-sm bg-white flex items-center justify-between hover:border-[#1890FF] transition-colors"
                            onClick={() => setShowRestDayMinIntervalPicker(true)}
                          >
                            <span>{restDayMinInterval === 'unlimited' ? '不限' : restDayMinInterval}</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                          {showRestDayMinIntervalPicker && (
                            <HourMinuteCascader
                              value={restDayMinInterval === 'unlimited' ? '关闭' : restDayMinInterval}
                              onChange={(val) => setRestDayMinInterval(val === '关闭' ? 'unlimited' : val)}
                              onClose={() => setShowRestDayMinIntervalPicker(false)}
                              position={{ top: 0, left: 0 }}
                              buttonRef={minIntervalButtonRef}
                            />
                          )}
                          <span className="text-[rgb(0,0,0)] ml-1">后可再次打卡</span>
                        </div>

                        {restDayClockMode === 'strict' && (
                          <div className="flex items-center gap-2 text-sm text-gray-900">
                            <span>下班打卡</span>
                            <button
                              ref={offIntervalButtonRef}
                              className="w-[120px] h-8 border border-gray-300 rounded px-2 text-sm bg-white flex items-center justify-between hover:border-[#1890FF] transition-colors"
                              onClick={() => setShowRestDayOffIntervalPicker(true)}
                            >
                              <span>{restDayOffInterval === 'unlimited' ? '不限' : restDayOffInterval}</span>
                              <ChevronDown className="w-4 h-4 text-gray-400" />
                            </button>
                            {showRestDayOffIntervalPicker && (
                              <HourMinuteCascader
                                value={restDayOffInterval === 'unlimited' ? '关闭' : restDayOffInterval}
                                onChange={(val) => setRestDayOffInterval(val === '关闭' ? 'unlimited' : val)}
                                onClose={() => setShowRestDayOffIntervalPicker(false)}
                                position={{ top: 0, left: 0 }}
                                buttonRef={offIntervalButtonRef}
                              />
                            )}
                            <span className="text-[rgb(0,0,0)] ml-1">后可再次打卡</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 审批开关 */}
                    <div className="flex items-center gap-2">
                      <Checkbox id="rest-day-approval" />
                      <label htmlFor="rest-day-approval" className="text-sm text-gray-900 cursor-pointer flex items-center gap-1 font-normal">
                        休息日打卡需审批
                        <InfoTooltip content="员工休息日打卡需要提交【加班】、【外出】或【出差】申请，申请通过后才能打卡" />
                      </label>
                    </div>
                  </div>
                )}
              </div>
          )}
        </div>
      </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => handleSheetClose('time', () => setShowTimeSheet(false))}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  // 将所有临时状态同步到最终状态
                  setAttendanceType(tempAttendanceType);
                  setWorkdays({...tempWorkdays});
                  setSelectedShift({...tempSelectedShift});
                  setMondayShift({...tempMondayShift});
                  setTuesdayShift({...tempTuesdayShift});
                  setWednesdayShift({...tempWednesdayShift});
                  setThursdayShift({...tempThursdayShift});
                  setFridayShift({...tempFridayShift});
                  setSaturdayShift({...tempSaturdayShift});
                  setSundayShift({...tempSundayShift});
                  setShiftModeShifts([...tempShiftModeShifts]);
                  setShiftModeAllowChoose(tempShiftModeAllowChoose);
                  setShiftModeAllowClockIn(tempShiftModeAllowClockIn);
                  setIsAutoMatch(tempIsAutoMatch);
                  clearDirty('time');
                  toast.success('保存成功');
                  setShowTimeSheet(false);
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 打卡方式设置 Sheet */}
      <Sheet open={showClockMethodSheet} onOpenChange={(open) => {
        if (!open) { handleSheetClose('clockMethod', () => setShowClockMethodSheet(false)); return; }
        clearDirty('clockMethod');
        setShowClockMethodSheet(true);
      }}>
        <SheetContent side="right" className="w-[600px] p-0 flex flex-col" overlayClassName="bg-transparent" style={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onInteractOutside={(e) => {
            if (showAddLocationDialog || showAddWifiDialog || closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['clockMethod']) { e.preventDefault(); setCloseConfirmTarget('clockMethod'); }
          }}
          onEscapeKeyDown={(e) => {
            if (dirtySheets['clockMethod']) { e.preventDefault(); setCloseConfirmTarget('clockMethod'); }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              考勤方式
            </SheetTitle>
            <SheetDescription className="sr-only">设置考勤方式</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-5 pt-0 pb-5" onChangeCapture={() => markDirty('clockMethod')} onClickCapture={(e) => { const t = e.target as HTMLElement; if (t.closest('button') || t.tagName === 'BUTTON') markDirty('clockMethod'); }}>
            <div className="space-y-6">
              {/* 考勤方式 */}
              <div>
                <label className="block text-sm text-gray-900 mb-3">
                  考勤方式
                </label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="method-location"
                      checked={tempClockMethods.location}
                      onCheckedChange={(checked) => 
                        setTempClockMethods({...tempClockMethods, location: checked as boolean})
                      }
                    />
                    <label htmlFor="method-location" className="text-sm text-gray-900 cursor-pointer">
                      地点打卡
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="method-wifi"
                      checked={tempClockMethods.wifi}
                      onCheckedChange={(checked) => 
                        setTempClockMethods({...tempClockMethods, wifi: checked as boolean})
                      }
                    />
                    <label htmlFor="method-wifi" className="text-sm text-gray-900 cursor-pointer">
                      Wi-Fi打卡
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="method-device"
                      checked={true}
                      disabled={true}
                      className="data-[state=checked]:bg-gray-200 data-[state=checked]:text-gray-500 data-[state=checked]:border-gray-300 disabled:opacity-100"
                    />
                    <label htmlFor="method-device" className="text-sm text-gray-400 cursor-not-allowed">
                      考勤机打卡
                    </label>
                  </div>
                </div>
                <div className="mt-2 text-xs text-[rgb(0,3,9)]">
                  以上方式满足一项，考勤组成员即可完成考勤
                </div>
              </div>

              {/* 地点 - 仅在勾选地点打卡��显示 */}
              {/* 地点 - 仅在勾选地点打卡时显示 */}
              {tempClockMethods.location && (
                <div>
                  <label className="block text-sm text-gray-900 mb-3">
                    地点
                  </label>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button 
                        className="px-4 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 bg-white"
                        onClick={() => setShowAddLocationDialog(true)}
                      >
                        添加
                      </button>
                      <span className="text-sm text-[rgb(0,0,0)]">
                        可添加多个办公地点
                      </span>
                      <a href="https://lbs.amap.com/tools/picker" target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:text-blue-700">
                        查看经纬度
                      </a>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="搜索考勤地点"
                        className="w-[200px] h-8 pl-3 pr-8 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                      />
                      <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                  </div>

                  {/* 考勤地点列表表格 */}
                  {tempLocations.length > 0 && (
                    <div className="mt-4 border-t border-b border-gray-200 overflow-hidden">
                      <table className="w-full text-left border-collapse table-auto">
                        <colgroup>
                          <col />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '80px' }} />
                        </colgroup>
                        <thead className="bg-[#fafafa] border-b border-gray-200">
                          <tr>
                            <th className="px-4 py-3 text-sm font-normal text-gray-500">考勤地点</th>
                            <th className="px-4 py-3 text-sm font-normal text-gray-500">有效范围</th>
                            <th className="px-4 py-3 text-sm font-normal text-gray-500">操作</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {tempLocations.map((loc, index) => (
                            <tr key={index} className="hover:bg-[#fafafa]">
                              <td className="px-4 py-3">
                                <div>
                                  <div className="text-sm font-bold text-gray-900 mb-1">{loc.name}</div>
                                  <div className="text-xs text-gray-500">{loc.address.split('(')[0].trim()}</div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <Select 
                                  value={loc.range} 
                                  onValueChange={(val) => {
                                    const newLocations = [...tempLocations];
                                    newLocations[index].range = val;
                                    setTempLocations(newLocations);
                                  }}
                                >
                                  <SelectTrigger className="w-[100px] h-8 bg-white border border-gray-300 rounded-[5px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="max-h-[300px]">
                                    {[100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000, 
                                      1500, 2000, 2500, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000].map((val) => (
                                      <SelectItem key={val} value={val.toString()}>{val}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </td>
                              <td className="px-4 py-3">
                                <button 
                                  onClick={() => {
                                    const newLocations = [...tempLocations];
                                    newLocations.splice(index, 1);
                                    setTempLocations(newLocations);
                                  }}
                                  className="text-blue-600 hover:text-blue-800 text-sm"
                                >
                                  删除
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Wi-Fi - 仅在勾选Wi-Fi打卡时显示 */}
              {/* Wi-Fi - 仅在勾选Wi-Fi打卡时显示 */}
              {tempClockMethods.wifi && (
                <div>
                  <label className="block text-sm text-gray-900 mb-3">
                    Wi-Fi
                  </label>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <button 
                        className="px-4 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 bg-white"
                        onClick={() => setShowAddWifiDialog(true)}
                      >
                        添加
                      </button>
                      <span className="text-sm text-[rgb(0,0,0)]">
                        可添加多个办公Wi-Fi
                      </span>
                    </div>

                    {/* WiFi列表表格 */}
                    {tempWifis.length > 0 && (
                      <div className="mt-2 border-t border-b border-gray-200 overflow-hidden">
                        <table className="w-full text-left border-collapse table-auto">
                          <colgroup>
                            <col />
                            <col />
                            <col style={{ width: '80px' }} />
                          </colgroup>
                          <thead className="bg-[#fafafa] border-b border-gray-200">
                            <tr>
                              <th className="px-4 py-3 text-sm font-normal text-gray-500">名称</th>
                              <th className="px-4 py-3 text-sm font-normal text-gray-500">BSSID地址</th>
                              <th className="px-4 py-3 text-sm font-normal text-gray-500">操作</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 bg-white">
                            {tempWifis.map((wifi, index) => (
                              <tr key={index} className="hover:bg-[#fafafa]">
                                <td className="px-4 py-3 text-sm text-gray-900">{wifi.name}</td>
                                <td className="px-4 py-3 text-sm text-gray-500">{wifi.bssid}</td>
                                <td className="px-4 py-3">
                                  <button 
                                    onClick={() => {
                                      const newWifis = [...tempWifis];
                                      newWifis.splice(index, 1);
                                      setTempWifis(newWifis);
                                    }}
                                    className="text-blue-600 hover:text-blue-800 text-sm"
                                  >
                                    删除
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      {tempWifis.length === 0 ? (
                        <TooltipPortal content="未添加 Wi-Fi 打卡地址，无法开启电脑端打卡" maxWidth={240}>
                          <div className="flex items-center gap-2 cursor-not-allowed">
                            <Checkbox 
                              id="pc-punch"
                              checked={tempPcPunchEnabled}
                              onCheckedChange={(checked) => setTempPcPunchEnabled(checked as boolean)}
                              disabled
                            />
                            <label 
                              htmlFor="pc-punch" 
                              className="text-sm text-gray-900 cursor-not-allowed"
                            >
                              电脑端打卡
                            </label>
                          </div>
                        </TooltipPortal>
                      ) : (
                        <>
                          <Checkbox 
                            id="pc-punch"
                            checked={tempPcPunchEnabled}
                            onCheckedChange={(checked) => setTempPcPunchEnabled(checked as boolean)}
                          />
                          <label 
                            htmlFor="pc-punch" 
                            className="text-sm text-gray-900 cursor-pointer"
                          >
                            电脑端打卡
                          </label>
                        </>
                      )}
                      <span className="text-sm text-gray-500">
                        开启后，员工电脑连接上指定 Wi-Fi 后即可打卡；
                      </span>
                      <a 
                        href="https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L73RmQnW9ajkDE2GaP?dontjump=true" 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:text-blue-700"
                      >
                        了解更多
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* 考勤机打卡 - 始终显示，作为提示信息 */}
              <div>
                <label className="block text-sm text-gray-900 mb-3">
                  考勤机打卡
                </label>
                <div className="text-sm text-[rgb(0,0,0)]">
                  组织内已购买考勤机，无需添加此类Wi-Fi
                </div>
              </div>

              {/* 数据同步 */}
              <div>
                <label className="block text-sm text-gray-900 mb-3">
                  数据同步
                </label>
                <div 
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowSyncDingTalkModal(true);
                  }}
                >
                  <label htmlFor="sync-dingtalk" className="text-sm text-gray-700 cursor-pointer pointer-events-none">
                    同步钉钉签到数据
                  </label>
                  <Switch 
                    id="sync-dingtalk"
                    checked={syncToDingTalk}
                    onCheckedChange={(checked) => {
                      setShowSyncDingTalkModal(true);
                      // setSyncToDingTalk(checked); // 暂时不切换，因为是付费功能
                    }}
                    className="pointer-events-none" // 让点击事件穿透到父容器或直接被拦截
                  />
                  <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="16" height="16" className="text-gray-500">
                    <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" fill="currentColor"></path>
                  </svg>
                  <span className="text-xs text-[#1677ff] border border-[#1677ff] px-1 rounded-[2px] leading-tight">付费</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => handleSheetClose('clockMethod', () => setShowClockMethodSheet(false))}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  setClockMethods({...tempClockMethods});
                  setLocations([...tempLocations]);
                  setWifis([...tempWifis]);
                  setPcPunchEnabled(tempPcPunchEnabled);
                  clearDirty('clockMethod');
                  toast.success('保存成功');
                  setShowClockMethodSheet(false);
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 加班规则设置 Sheet */}
      <Sheet modal={false} open={showOvertimeSheet} onOpenChange={(open) => {
        if (!open) { handleSheetClose('overtime', () => setShowOvertimeSheet(false)); return; }
        clearDirty('overtime');
        setShowOvertimeSheet(true);
      }}>
        <SheetContent side="right" className="w-[600px] p-0 flex flex-col" overlayClassName="bg-transparent" style={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onInteractOutside={(e) => {
            if (showAddOvertimeRuleSheet || closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['overtime']) { e.preventDefault(); setCloseConfirmTarget('overtime'); }
          }}
          onEscapeKeyDown={(e) => {
            if (dirtySheets['overtime']) { e.preventDefault(); setCloseConfirmTarget('overtime'); }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="sr-only">加班规则设置</SheetTitle>
            <SheetDescription className="sr-only">设置加班规则</SheetDescription>
            <div className="flex items-center gap-6">
              <button
                onClick={() => setOvertimeTab('general')}
                className={`pb-2 text-base font-bold border-b-2 transition-colors ${
                  overtimeTab === 'general'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                通用加班规则
              </button>
              <button
                onClick={() => setOvertimeTab('shift')}
                className={`pb-2 text-base font-bold border-b-2 transition-colors ${
                  overtimeTab === 'shift'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                班次加班规则
              </button>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-5 pt-0 pb-0" onChangeCapture={() => markDirty('overtime')} onClickCapture={(e) => { const t = e.target as HTMLElement; if (t.closest('button') || t.tagName === 'BUTTON') markDirty('overtime'); }}>
            {overtimeTab === 'general' ? (
            <div className="space-y-4 max-w-[555px]">
              {/* 新增按钮和搜索 */}
              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  onClick={() => { setEditingOvertimeRule(null); setShowAddOvertimeRuleSheet(true); }}
                  className="text-white rounded flex items-center gap-1 h-8 transition-colors"
                  style={{ width: '138px', backgroundColor: '#0089FF' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#29A2FF'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                >
                  <Plus className="w-4 h-4" />
                  新增加班规则
                </Button>
                <div className="relative" style={{ width: '250px' }}>
                  <input
                    type="text"
                    placeholder="请输入规则名称"
                    value={overtimeSearchQuery}
                    onChange={(e) => setOvertimeSearchQuery(e.target.value)}
                    className="w-full h-8 pl-4 pr-9 border border-gray-300 rounded text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#29A2FF] focus:border-[#29A2FF]"
                  />
                  <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* 表格 */}
              <div className="border-t border-b border-gray-300 bg-white">
                {/* 表头 */}
                <div className="grid grid-cols-[48px_109px_256px_132px]" style={{ backgroundColor: '#F1F2F3' }}>
                  <div className="px-3 py-2 text-sm text-gray-500"></div>
                  <div className="px-3 py-2 text-sm text-gray-500">规则名称</div>
                  <div className="px-3 py-2 text-sm text-gray-500">规则内容</div>
                  <div className="px-3 py-2 text-sm text-gray-500">操作</div>
                </div>

                {/* 规则1 */}
                <div className="grid grid-cols-[48px_109px_256px_132px] border-b border-gray-300 hover:bg-[#EAEBED] cursor-pointer">
                  <div className="px-3 py-2 flex items-start">
                    <input
                      type="radio"
                      name="overtime-rule"
                      checked={selectedOvertimeRule === 'rule1'}
                      onChange={() => setSelectedOvertimeRule('rule1')}
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0 mt-0.5"
                    />
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <span className="text-sm text-gray-900 line-clamp-2 break-all" title="测试黄">测试黄</span>
                  </div>
                  <div className="px-3 py-2 text-sm text-gray-700 space-y-1">
                    <div className="break-words" title="工作日：加班必须审批，以打卡为准，但不能超过审批单时长">工作日：<span className="text-gray-600">加班必须审批，以打卡为准，但不能超过审批单时长</span></div>
                    <div className="break-words" title="休息日：加班必须审批，加班时长以审批单为准">休息日：<span className="text-gray-600">加班必须审批，加班时长以审批单为准</span></div>
                    <div className="break-words" title="节假日：加班必须审批，加班时长以审批单为准">节假日：<span className="text-gray-600">加班必须审批，加班时长以审批单为准</span></div>
                  </div>
                  <div className="px-3 py-2 flex items-center justify-center">
                    <button 
                      className={`text-xs ${selectedOvertimeRule === 'rule1' ? 'text-blue-600 hover:text-blue-700 cursor-pointer' : 'text-gray-400 cursor-not-allowed'}`}
                      disabled={selectedOvertimeRule !== 'rule1'}
                      onClick={(e) => { e.stopPropagation(); handleEditOvertimeRule('rule1'); }}
                    >
                      编辑
                    </button>
                  </div>
                </div>

                {/* 规则2 - 选中状态 */}
                <div className="grid grid-cols-[48px_109px_256px_132px] border-b border-gray-300 hover:bg-[#EAEBED] cursor-pointer">
                  <div className="px-3 py-2 flex items-start">
                    <input
                      type="radio"
                      name="overtime-rule"
                      checked={selectedOvertimeRule === 'rule2'}
                      onChange={() => setSelectedOvertimeRule('rule2')}
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0 mt-0.5"
                    />
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <span className="text-sm text-gray-900 line-clamp-2 break-all" title="以审批及打卡">以审批及打卡</span>
                  </div>
                  <div className="px-3 py-2 text-sm text-gray-700 space-y-1">
                    <div className="break-words" title="工作日：加班无须审批，根据打卡时间计算加班时长">工作日：<span className="text-gray-600">加班无须审批，根据打卡时间计算加班时长</span></div>
                    <div className="break-words" title="休息日：加班必须审批，以打卡为准，但不能超过审批单时长">休息日：<span className="text-gray-600">加班必须审批，以打卡为准，但不能超过审批单时长</span></div>
                    <div className="break-words" title="节假日：加班必须审批，加班时长以审批单为准">节假日：<span className="text-gray-600">加班必须审批，加班时长以审批单为准</span></div>
                  </div>
                  <div className="px-3 py-2 flex items-center justify-center">
                    <button 
                      className={`text-xs ${selectedOvertimeRule === 'rule2' ? 'text-blue-600 hover:text-blue-700 cursor-pointer' : 'text-gray-400 cursor-not-allowed'}`}
                      disabled={selectedOvertimeRule !== 'rule2'}
                      onClick={(e) => { e.stopPropagation(); handleEditOvertimeRule('rule2'); }}
                    >
                      编辑
                    </button>
                  </div>
                </div>

                {/* 规则3 */}
                <div className="grid grid-cols-[48px_109px_256px_132px] border-b border-gray-300 hover:bg-[#EAEBED] cursor-pointer">
                  <div className="px-3 py-2 flex items-start">
                    <input
                      type="radio"
                      name="overtime-rule"
                      checked={selectedOvertimeRule === 'rule3'}
                      onChange={() => setSelectedOvertimeRule('rule3')}
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0 mt-0.5"
                    />
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <span className="text-sm text-gray-900 line-clamp-2 break-all" title="加班规则1">加班规则1</span>
                  </div>
                  <div className="px-3 py-2 text-sm text-gray-700 space-y-1">
                    <div className="break-words" title="工作日：加班必须审批，加班时长以审批单为准">工作日：<span className="text-gray-600">加班必须审批，加班时长以审批单为准</span></div>
                    <div className="break-words" title="休息日：加班必须审批，加班时长以审批单为准">休息日：<span className="text-gray-600">加班必须审批，加班时长以审批单为准</span></div>
                    <div className="break-words" title="节假日：加班必须审批，加班时长以审批单为准">节假日：<span className="text-gray-600">加班必须审批，加班时长以审批单为准</span></div>
                  </div>
                  <div className="px-3 py-2 flex items-center justify-center">
                    <button 
                      className={`text-xs ${selectedOvertimeRule === 'rule3' ? 'text-blue-600 hover:text-blue-700 cursor-pointer' : 'text-gray-400 cursor-not-allowed'}`}
                      disabled={selectedOvertimeRule !== 'rule3'}
                      onClick={(e) => { e.stopPropagation(); handleEditOvertimeRule('rule3'); }}
                    >
                      编辑
                    </button>
                  </div>
                </div>

                {/* 规则4 */}
                <div className="grid grid-cols-[48px_109px_256px_132px] hover:bg-[#EAEBED] cursor-pointer">
                  <div className="px-3 py-2 flex items-start">
                    <input
                      type="radio"
                      name="overtime-rule"
                      checked={selectedOvertimeRule === 'rule4'}
                      onChange={() => setSelectedOvertimeRule('rule4')}
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0 mt-0.5"
                    />
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <span className="text-sm text-gray-900 line-clamp-2 break-all" title="加班规则C">加班规则C</span>
                  </div>
                  <div className="px-3 py-2 text-sm text-gray-700 space-y-1">
                    <div className="break-words" title="工作日：加班必须审批，加班时长以审批单为准">工作日：<span className="text-gray-600">加班必须审批，加班时长以审批单为准</span></div>
                    <div className="break-words" title="休息日：加班必须审批，加班时长以审批单为准">休息日：<span className="text-gray-600">加班必须审批，加班时长以审批单为准</span></div>
                    <div className="break-words" title="节假日：加班必须审批，加班时长以审批单为准">节假日：<span className="text-gray-600">加班必须审批，加班时长以审批单为准</span></div>
                  </div>
                  <div className="px-3 py-2 flex items-center justify-center">
                    <button 
                      className={`text-xs ${selectedOvertimeRule === 'rule4' ? 'text-blue-600 hover:text-blue-700 cursor-pointer' : 'text-gray-400 cursor-not-allowed'}`}
                      disabled={selectedOvertimeRule !== 'rule4'}
                      onClick={(e) => { e.stopPropagation(); handleEditOvertimeRule('rule4'); }}
                    >
                      编辑
                    </button>
                  </div>
                </div>
              </div>

              {/* 分页 */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">共4项</span>
                <div className="flex items-center gap-1">
                  <button className="w-7 h-7 flex items-center justify-center border border-gray-300 rounded bg-gray-50 text-gray-400 cursor-not-allowed" disabled>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button className="w-7 h-7 flex items-center justify-center border border-blue-600 rounded bg-blue-600 text-white">
                    1
                  </button>
                  <button className="w-7 h-7 flex items-center justify-center border border-gray-300 rounded bg-gray-50 text-gray-400 cursor-not-allowed" disabled>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 审批单流程区域 */}
              <div style={{ marginLeft: '-20px', marginRight: '-20px' }}>
                <QuickApprovalEntry />
              </div>
            </div>
            ) : (
              /* 班次加班规则 */
              <div className="pt-5 px-5">
                {/* 升级提示卡片 */}
                <div className="bg-gradient-to-b from-[#FFE7BA] to-white rounded-lg p-5 mb-5">
                  <div className="flex items-start justify-between">
                    {/* 左侧内容 */}
                    <div className="flex-1">
                      <h3 className="text-base font-medium text-gray-900 mb-2">升级版本即可使用</h3>
                      <p className="text-sm text-gray-600 mb-4">按班次设置独立的加班规则</p>
                      
                      {/* 专家电话服务 */}
                      <div className="mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <span>专家电话服务</span>
                          <Select defaultValue="worktime">
                            <SelectTrigger className="w-[200px] h-8 text-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="worktime">工作时间（9点-18点）联系</SelectItem>
                              <SelectItem value="anytime">随时联系</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* 按钮组 */}
                      <div className="flex items-center gap-3">
                        <button className="px-4 py-1.5 bg-[#FFD591] hover:bg-[#FFC870] text-gray-900 rounded text-sm font-medium transition-colors">
                          免费咨询
                        </button>
                        <button className="px-4 py-1.5 bg-white hover:bg-gray-50 border border-gray-300 text-gray-900 rounded text-sm font-medium transition-colors">
                          立即升级
                        </button>
                      </div>
                    </div>

                    {/* 右侧图片 */}
                    <div className="ml-4">
                      <img 
                        src={upgradeTeamImg} 
                        alt="升级提示" 
                        className="w-[144px] h-[94px]"
                      />
                    </div>
                  </div>
                </div>

                {/* 底部示例图片 */}
                <div className="flex justify-center">
                  <img 
                    src="https://img.alicdn.com/imgextra/i4/O1CN01FEF1Im1I7W74ppmNm_!!6000000000846-2-tps-1704-1479.png" 
                    alt="功能演示" 
                    className="max-w-full h-auto"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => handleSheetClose('overtime', () => setShowOvertimeSheet(false))}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  setSavedOvertimeRule(selectedOvertimeRule);
                  clearDirty('overtime');
                  toast.success('保存成功');
                  setShowOvertimeSheet(false);
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 外勤规则设置 Sheet */}
      <Sheet open={showOutdoorSheet} onOpenChange={(open) => {
        if (!open) { handleSheetClose('outdoor', () => setShowOutdoorSheet(false)); return; }
        clearDirty('outdoor');
        setShowOutdoorSheet(true);
      }}>
        <SheetContent side="right" className="w-[600px] p-0 flex flex-col" overlayClassName="bg-transparent" style={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onInteractOutside={(e) => {
            if (closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['outdoor']) { e.preventDefault(); setCloseConfirmTarget('outdoor'); }
          }}
          onEscapeKeyDown={(e) => {
            if (closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['outdoor']) { e.preventDefault(); setCloseConfirmTarget('outdoor'); }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              编辑外勤规则
            </SheetTitle>
            <SheetDescription className="sr-only">设置外勤规则</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6" onChangeCapture={() => markDirty('outdoor')} onClickCapture={(e) => { const t = e.target as HTMLElement; if (t.closest('button') || t.tagName === 'BUTTON') markDirty('outdoor'); }}>
            <TooltipProvider>
              <div className="space-y-[10px]">
                {/* 允许外勤打卡 */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">允许外勤打卡</span>
                  <Switch 
                    checked={tempAllowOutdoorClock}
                    onCheckedChange={setTempAllowOutdoorClock}
                  />
                  <a 
                    href="https://alidocs.dingtalk.com/i/p/Y7kmbokZp3pgGLq2/docs/B6L5QAmawMPJMyaeD4RqJq1z09lnK3kb?spm=66168379.21cbbe8.0.0.2d384ce3nEbBnh&dontjump=true" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    了解详情
                  </a>
                </div>

                {/* 外勤打卡需审批 */}
                <div className="space-y-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox 
                      id="outdoor-require-approval"
                      checked={tempOutdoorClockRequireApproval}
                      onCheckedChange={(checked) => 
                        setTempOutdoorClockRequireApproval(checked as boolean)
                      }
                      className="bg-white"
                    />
                    <span className="text-sm text-gray-900">外勤打卡需审批</span>
                  </label>

                  {/* 审批配置区域 - 仅在勾选时显示 */}
                  {tempOutdoorClockRequireApproval && (
                    <div className="rounded-lg p-4 space-y-6" style={{ backgroundColor: '#F6F6F6' }}>
                      {/* 审批范围 */}
                      <div>
                        <label className="block text-sm text-gray-900 mb-3">审批范围</label>
                        <div className="space-y-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="approval-scope"
                              value="both"
                              defaultChecked
                              className="w-4 h-4 text-blue-600 cursor-pointer"
                            />
                            <span className="text-sm text-gray-900">上下班外勤打卡均需审批</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="approval-scope"
                              value="checkin"
                              className="w-4 h-4 text-blue-600 cursor-pointer"
                            />
                            <span className="text-sm text-gray-900">仅上班外勤打卡需审批</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="approval-scope"
                              value="checkout"
                              className="w-4 h-4 text-blue-600 cursor-pointer"
                            />
                            <span className="text-sm text-gray-900">仅下班外勤打卡需审批</span>
                          </label>
                        </div>
                      </div>

                      {/* 审批方式 */}
                      <div>
                        <label className="block text-sm text-gray-900 mb-3">审批方式</label>
                        <div className="space-y-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="approval-method"
                              value="before"
                              className="w-4 h-4 text-blue-600 cursor-pointer"
                            />
                            <span className="text-sm text-gray-900 flex items-center gap-1">
                              先审批，后打卡（审批通过后，当日都可以外勤打卡）
                              <InfoTooltip content="员工需要提交【外出】或者【出差】申请，审批通过后才能外勤打卡" maxWidth={300} />
                            </span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="approval-method"
                              value="after"
                              defaultChecked
                              className="w-4 h-4 text-blue-600 cursor-pointer"
                            />
                            <span className="text-sm text-gray-900 flex items-center gap-1">
                              先打卡，后审批（审批通过后，当日外勤打卡都会生效）
                              <InfoTooltip content="员工提交【外出】或者【出差】申请后即可外勤打卡，打卡待生效，审批通过后才生效" maxWidth={300} />
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 外勤打卡需填写备注 */}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox 
                      id="outdoor-require-note"
                      checked={tempOutdoorClockRequireNote}
                      onCheckedChange={(checked) => 
                        setTempOutdoorClockRequireNote(checked as boolean)
                      }
                      className="bg-white"
                    />
                    <span className="text-sm text-gray-900">外勤打卡需填写备注</span>
                  </label>
                </div>

                {/* 外勤打卡需拍照 */}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox 
                      id="outdoor-require-photo"
                      checked={tempOutdoorClockRequirePhoto}
                      onCheckedChange={(checked) => 
                        setTempOutdoorClockRequirePhoto(checked as boolean)
                      }
                      className="bg-white"
                    />
                    <span className="text-sm text-gray-900">外勤打卡需拍照</span>
                  </label>
                </div>

                {/* 允许员工隐藏详细地址 */}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox 
                      id="allow-employee-limit-address"
                      checked={tempAllowEmployeeLimitAddress}
                      onCheckedChange={(checked) => 
                        setTempAllowEmployeeLimitAddress(checked as boolean)
                      }
                      className="bg-white"
                    />
                    <span className="text-sm text-gray-900 flex items-center gap-1">
                      允许员工隐藏详细地址
                      <InfoTooltip content="在家办公，隐藏地址，保护员工隐私" />
                    </span>
                  </label>
                </div>

                {/* 上班允许内勤卡更新外勤卡 */}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox 
                      id="checkin-indoor-to-outdoor"
                      checked={tempAllowCheckinIndoorToOutdoor}
                      onCheckedChange={(checked) => 
                        setTempAllowCheckinIndoorToOutdoor(checked as boolean)
                      }
                      className="bg-white"
                    />
                    <span className="text-sm text-gray-900 flex items-center gap-1">
                      上班允许内勤卡更新外勤卡
                      <InfoTooltip content="在上班打卡时间范围内同时存在内勤卡和外勤卡，以内勤卡中更早的作为上班卡。适用于要求内勤上班的企业/团队；若存在上班时先外出工作后、再返回公司的情况，建议关闭" />
                    </span>
                  </label>
                </div>

                {/* 下班允许外勤卡更新内勤卡 */}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox 
                      id="checkout-outdoor-to-indoor"
                      checked={tempAllowCheckoutOutdoorToIndoor}
                      onCheckedChange={(checked) => 
                        setTempAllowCheckoutOutdoorToIndoor(checked as boolean)
                      }
                      className="bg-white"
                    />
                    <span className="text-sm text-gray-900 flex items-center gap-1">
                      下班允许外勤卡更新内勤卡
                      <InfoTooltip content="在下班打卡时间范围内同时存在内勤卡和外勤卡，以外勤卡中更晚的作为下班卡。适用于下班后外出加班，需更新下班时间的企业/团队" />
                    </span>
                  </label>
                </div>

                {/* 允许地点微调 */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900 flex items-center gap-1">
                      允许地点微调
                      <InfoTooltip content="外出出差拜访客户，员工在设定的范围内，可选择指定的地点" />
                    </span>
                    <Switch 
                      checked={tempAllowLocationAdjust}
                      onCheckedChange={setTempAllowLocationAdjust}
                    />
                  </div>

                  {/* 微调范围 - 仅在开启时显示 */}
                  {tempAllowLocationAdjust && (
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-900">微调范围</span>
                      <Select defaultValue="50">
                        <SelectTrigger className="w-[120px] h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="50">50米</SelectItem>
                          <SelectItem value="100">100米</SelectItem>
                          <SelectItem value="500">500米</SelectItem>
                          <SelectItem value="1000">1000米</SelectItem>
                          <SelectItem value="1500">1500米</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </TooltipProvider>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => handleSheetClose('outdoor', () => setShowOutdoorSheet(false))}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  // 将所有临时状态同步到最终状态
                  setAllowOutdoorClock(tempAllowOutdoorClock);
                  setOutdoorClockRequireApproval(tempOutdoorClockRequireApproval);
                  setOutdoorClockRequireNote(tempOutdoorClockRequireNote);
                  setOutdoorClockRequirePhoto(tempOutdoorClockRequirePhoto);
                  setAllowEmployeeLimitAddress(tempAllowEmployeeLimitAddress);
                  setAllowCheckinIndoorToOutdoor(tempAllowCheckinIndoorToOutdoor);
                  setAllowCheckoutOutdoorToIndoor(tempAllowCheckoutOutdoorToIndoor);
                  setAllowLocationAdjust(tempAllowLocationAdjust);
                  clearDirty('outdoor');
                  toast.success('保存成功');
                  setShowOutdoorSheet(false);
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded"
              >
                保存
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 休息日打卡规则设置 Sheet */}
      <Sheet open={showRestDaySheet} onOpenChange={(open) => {
        if (!open) { handleSheetClose('restDay', () => setShowRestDaySheet(false)); return; }
        clearDirty('restDay');
        setShowRestDaySheet(true);
      }}>
        <SheetContent side="right" className="w-[540px] p-0 flex flex-col" overlayClassName="bg-transparent" style={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onInteractOutside={(e) => {
            if (closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['restDay']) { e.preventDefault(); setCloseConfirmTarget('restDay'); }
          }}
          onEscapeKeyDown={(e) => {
            if (closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['restDay']) { e.preventDefault(); setCloseConfirmTarget('restDay'); }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              休息日打卡规则
            </SheetTitle>
            <SheetDescription className="sr-only">设置休息日打卡规则</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6" onChangeCapture={() => markDirty('restDay')} onClickCapture={(e) => { const t = e.target as HTMLElement; if (t.closest('button') || t.tagName === 'BUTTON') markDirty('restDay'); }}>
            <div className="space-y-6">
              {/* 休息日打卡开启时间 */}
              <div className="space-y-3">
                <label className="text-sm text-gray-900">休息日打卡开启时间</label>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-700">每天</span>
                  <div className="relative">
                    <input
                      type="time"
                      value={restDayStartTime}
                      onChange={(e) => setRestDayStartTime(e.target.value)}
                      className="w-24 px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="rest-day-start"
                      checked={!restDayStartBeforeDay}
                      onChange={() => setRestDayStartBeforeDay(false)}
                      className="w-4 h-4 text-blue-600 cursor-pointer"
                    />
                    <span className="text-sm text-gray-700">开始前一天��考勤打卡</span>
                  </label>
                </div>
              </div>

              {/* 休息日打卡方式 */}
              <div className="space-y-3">
                <label className="text-sm text-gray-900">休息日打卡方式</label>
                
                {/* 标准打卡模式 */}
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="rest-day-clock-mode"
                    value="standard"
                    checked={restDayClockMode === 'standard'}
                    onChange={(e) => setRestDayClockMode(e.target.value)}
                    className="w-4 h-4 text-blue-600 cursor-pointer mt-0.5"
                  />
                  <div className="flex-1">
                    <div className="text-sm text-gray-900 mb-1">标准打卡模式</div>
                    <div className="text-xs text-gray-500">
                      第1次打卡是上班，第2次打卡是下班下班，依次更新下班打卡
                    </div>
                  </div>
                </label>

                {/* 严格打卡模式 */}
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="rest-day-clock-mode"
                    value="strict"
                    checked={restDayClockMode === 'strict'}
                    onChange={(e) => setRestDayClockMode(e.target.value)}
                    className="w-4 h-4 text-blue-600 cursor-pointer mt-0.5"
                  />
                  <div className="flex-1">
                    <div className="text-sm text-gray-900 mb-1">严格打卡模式</div>
                    <div className="text-xs text-gray-500">
                      第1次打卡是上班，第2次打卡是下班下班，第3次打卡是上班，依次交替
                    </div>
                  </div>
                </label>
              </div>

              {/* 最小打卡间隔 */}
              <div className="space-y-3">
                <label className="text-sm text-gray-900">最小打卡间隔</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">上班打卡</span>
                  <Select value={restDayMinInterval} onValueChange={setRestDayMinInterval}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unlimited">不限</SelectItem>
                      <SelectItem value="30">30分钟</SelectItem>
                      <SelectItem value="60">1小时</SelectItem>
                      <SelectItem value="120">2小时</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-gray-700">后可再次打卡</span>
                </div>
              </div>

              {/* 休息日打卡需审批 */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-900 flex items-center gap-1">
                  休息日打卡需审批
                  <InfoTooltip content="开启后，员工在休息日打卡需要经过管理员审批才能计入考勤记录" />
                </span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => handleSheetClose('restDay', () => setShowRestDaySheet(false))}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  clearDirty('restDay');
                  toast.success('保存成功');
                  setShowRestDaySheet(false);
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded"
              >
                保存
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 补卡规则设置 Sheet */}
      <Sheet modal={false} open={showSupplementSheet} onOpenChange={(open) => {
        if (!open) { handleSheetClose('supplement', () => setShowSupplementSheet(false)); return; }
        clearDirty('supplement');
        setShowSupplementSheet(true);
      }}>
        <SheetContent side="right" className="w-[600px] p-0 flex flex-col" overlayClassName="bg-transparent" style={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onInteractOutside={(e) => {
            if (showAddSupplementSheet || closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['supplement']) { e.preventDefault(); setCloseConfirmTarget('supplement'); }
          }}
          onEscapeKeyDown={(e) => {
            if (dirtySheets['supplement']) { e.preventDefault(); setCloseConfirmTarget('supplement'); }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              设置补卡规则
            </SheetTitle>
            <SheetDescription className="sr-only">设置补卡规则</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-5 pt-0 pb-0" onChangeCapture={() => markDirty('supplement')} onClickCapture={(e) => { const t = e.target as HTMLElement; if (t.closest('button') || t.tagName === 'BUTTON') markDirty('supplement'); }}>
            <div className="space-y-4 max-w-[555px]">
              {/* 新增按钮和搜索 */}
              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  onClick={() => { setEditingSupplementRule(null); setShowAddSupplementSheet(true); }}
                  className="text-white rounded flex items-center gap-1 h-8 transition-colors"
                  style={{ width: '138px', backgroundColor: '#0089FF' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#29A2FF'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                >
                  <Plus className="w-4 h-4" />
                  新增补卡规则
                </Button>
                <div className="relative" style={{ width: '250px' }}>
                  <input
                    type="text"
                    placeholder="请输入规则名称"
                    value={supplementSearchQuery}
                    onChange={(e) => setSupplementSearchQuery(e.target.value)}
                    className="w-full h-8 pl-4 pr-9 border border-gray-300 rounded text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#29A2FF] focus:border-[#29A2FF]"
                  />
                  <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* 表格 */}
              <div className="border-b border-gray-200 bg-white">
                {/* 表头 */}
                <div className="grid grid-cols-[48px_109px_147px_109px_132px]" style={{ backgroundColor: '#F1F2F3' }}>
                  <div className="px-3 py-2 text-sm text-gray-500"></div>
                  <div className="px-3 py-2 text-sm text-gray-500">规则名称</div>
                  <div className="px-3 py-2 text-sm text-gray-500">规则内容</div>
                  <div className="px-3 py-2 text-sm text-gray-500">应用范围</div>
                  <div className="px-3 py-2 text-sm text-gray-500">操作</div>
                </div>

                {/* 第一行：默认补卡规则 */}
                <div className="grid grid-cols-[48px_109px_147px_109px_132px] border-b border-gray-200 hover:bg-[#EAEBED] cursor-pointer">
                  <div className="px-3 py-2 flex items-start">
                    <input
                      type="radio"
                      name="supplement-rule"
                      checked={selectedSupplementRule === 'default'}
                      onChange={() => setSelectedSupplementRule('default')}
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0 mt-0.5"
                    />
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <span className="text-sm text-gray-900 line-clamp-2 break-all" title="默认补卡规则">默认补卡规则</span>
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <span className="text-sm text-gray-900 break-words">不允许补卡</span>
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <span className="text-sm text-gray-900 break-words">全公司（设置了其他补卡规则的除外）</span>
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <button 
                      disabled={selectedSupplementRule !== 'default'}
                      className={`text-xs ${selectedSupplementRule === 'default' ? 'text-blue-600 hover:text-blue-700 cursor-pointer' : 'text-gray-400 cursor-not-allowed'}`}
                      onClick={(e) => { e.stopPropagation(); handleEditSupplementRule('default'); }}
                    >
                      编辑
                    </button>
                  </div>
                </div>

                {/* 第二行：0821测试 */}
                <div className="grid grid-cols-[48px_109px_147px_109px_132px] border-b border-gray-200 hover:bg-[#EAEBED] cursor-pointer">
                  <div className="px-3 py-2 flex items-start">
                    <input
                      type="radio"
                      name="supplement-rule"
                      checked={selectedSupplementRule === 'test0821'}
                      onChange={() => setSelectedSupplementRule('test0821')}
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0 mt-0.5"
                    />
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <span className="text-sm text-gray-900 line-clamp-2 break-all" title="0821测试">0821测试</span>
                  </div>
                  <div className="px-3 py-2 text-sm text-gray-900 space-y-1">
                    <div className="break-words" title="补卡次数：每个月可提交3次；每月的1日起算">补卡次数：<span className="text-gray-900">每个月可提交3次；每月的1日起算</span></div>
                    <div className="break-words" title="补卡时间：可申请最近3个自然日内的补卡">补卡时间：<span className="text-gray-900">可申请最近3个自然日内的补卡</span></div>
                    <div className="break-words" title="补卡类型：缺卡、迟到、早退、正常">补卡类型：<span className="text-gray-900">缺卡、迟到、早退、正常</span></div>
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <span className="text-sm text-gray-900 break-words">未使用</span>
                  </div>
                  <div className="px-3 py-2 flex items-start">
                    <button 
                      disabled={selectedSupplementRule !== 'test0821'}
                      className={`text-xs ${selectedSupplementRule === 'test0821' ? 'text-blue-600 hover:text-blue-700 cursor-pointer' : 'text-gray-400 cursor-not-allowed'}`}
                      onClick={(e) => { e.stopPropagation(); handleEditSupplementRule('test0821'); }}
                    >
                      编辑
                    </button>
                  </div>
                </div>
              </div>

              {/* 分页 */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-gray-500">共2项</span>
                <div className="flex items-center gap-1">
                  <button className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50" disabled>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button className="w-6 h-6 flex items-center justify-center border border-blue-500 bg-blue-50 text-blue-600 rounded text-sm">
                    1
                  </button>
                  <button className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50" disabled>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 可折叠的审批说明 */}
              <div className="overflow-hidden">
                <div className="w-full px-4 py-3 bg-[rgb(241,242,243)]">
                  <div className="mb-3 text-sm text-gray-700">
                    员工可以通过以下审批单提交补卡申请
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex items-center gap-2 px-3 py-1.5 w-[86px] h-[32px] bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                        >
                          <img 
                            src="https://gw.alicdn.com/imgextra/i4/O1CN01USI2BA1Vu94o1ImBb_!!6000000002712-2-tps-32-32.png" 
                            alt="补卡"
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-900">补卡</span>
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" align="start" className="bg-white text-white border border-gray-200 shadow-lg w-48 h-[206px] px-4 py-3">
                        <div className="flex flex-col items-center gap-2">
                          <img 
                            src={supplementCardQrCode}
                            alt="补卡二维码"
                            className="w-40 h-40 object-contain"
                          />
                          <p className="text-xs text-gray-700 text-center">手机端可用钉钉扫码申请</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                {showApprovalSection && (
                  <div className="px-4 py-3 bg-white border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      补卡申请相关说明内容...
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => handleSheetClose('supplement', () => setShowSupplementSheet(false))}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  // 根据选中的规则更新详情
                  if (selectedSupplementRule === 'default') {
                    setSupplementRuleDetails({
                      ruleName: '默认补卡规则',
                      allowSupplement: false,
                      monthlyCount: '',
                      timeLimit: '',
                      cardTypes: []
                    });
                  } else if (selectedSupplementRule === 'test0821') {
                    setSupplementRuleDetails({
                      ruleName: '0821测试',
                      allowSupplement: true,
                      monthlyCount: '每个月可提交3次；每月的1日起算',
                      timeLimit: '可申请最近3个��然日内的补卡',
                      cardTypes: ['缺卡', '迟到', '早退', '正常']
                    });
                  }
                  
                  clearDirty('supplement');
                  toast.success('保存成功');
                  setShowSupplementSheet(false);
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 拍照与人脸识别设置 Sheet */}
      <Sheet open={showPhotoSheet} onOpenChange={(open) => {
        if (!open) { handleSheetClose('photo', () => setShowPhotoSheet(false)); return; }
        clearDirty('photo');
        setShowPhotoSheet(true);
      }}>
        <SheetContent side="right" className="w-[600px] p-0 flex flex-col" overlayClassName="bg-transparent" style={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onInteractOutside={(e) => {
            if (closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['photo']) { e.preventDefault(); setCloseConfirmTarget('photo'); }
          }}
          onEscapeKeyDown={(e) => {
            if (closeConfirmTarget) { e.preventDefault(); return; }
            if (dirtySheets['photo']) { e.preventDefault(); setCloseConfirmTarget('photo'); }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              拍照与人脸识别
            </SheetTitle>
            <SheetDescription className="sr-only">设置拍照与人脸识别</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto" style={{ padding: '20px', marginTop: '-15px' }} onChangeCapture={() => markDirty('photo')} onClickCapture={(e) => { const t = e.target as HTMLElement; if (t.closest('button') || t.tagName === 'BUTTON') markDirty('photo'); }}>
            <div className="space-y-6">
              {/* 拍照打卡 */}
              <div className="space-y-[10px]">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-900">拍照打卡</span>
                  <Switch
                    checked={enablePhotoClock}
                    onCheckedChange={setEnablePhotoClock}
                  />
                </div>
                <p className="text-sm text-gray-500">
                  员工打卡时需拍照，照片会存档
                </p>
              </div>

              {/* 人脸识别 */}
              <div className="space-y-[10px]">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-900">人脸识别</span>
                  <Switch
                    checked={enableFaceRecognition}
                    onCheckedChange={setEnableFaceRecognition}
                  />
                </div>
                <p className="text-sm text-gray-500">
                  员工打卡时自动验证人脸，照片不存档
                </p>

                {/* 人脸识别开启后显示的内容 */}
                {enableFaceRecognition && (
                  <div className="mt-[10px] space-y-[10px] pl-0">
                    {/* 真人验证标题 */}
                    <div className="text-sm font-semibold text-gray-900">真人验证</div>
                    
                    {/* 开启真人验证勾选框 */}
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="livePersonVerification"
                        checked={enableLivePersonVerification}
                        onCheckedChange={(checked) => setEnableLivePersonVerification(checked as boolean)}
                      />
                      <label
                        htmlFor="livePersonVerification"
                        className="text-sm text-gray-900 cursor-pointer"
                      >
                        开启真人验证
                      </label>
                    </div>

                    {/* 人脸录入管理 */}
                    <div className="space-y-[10px]">
                      <div className="text-sm font-semibold text-gray-900">人脸录入管理</div>
                      <div className="flex items-center gap-1 text-sm">
                        <span className="text-gray-500">仅支持手机端管理</span>
                        <HoverCard>
                          <HoverCardTrigger asChild>
                            <button className="text-[#0089FF] hover:text-[#29A2FF] transition-colors cursor-pointer text-[14px]">
                              扫码管理人脸
                            </button>
                          </HoverCardTrigger>
                          <HoverCardContent className="w-[280px] p-4" align="start">
                            <div className="space-y-3">
                              <p className="text-sm text-gray-700">
                                请用手机端钉钉扫码后选择考勤组查看
                              </p>
                              <div className="flex justify-center">
                                <img 
                                  src={qrCodeImage} 
                                  alt="扫码管理人脸" 
                                  className="w-[160px] h-[160px]"
                                />
                              </div>
                            </div>
                          </HoverCardContent>
                        </HoverCard>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => handleSheetClose('photo', () => setShowPhotoSheet(false))}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  setPhotoClockEnabled(enablePhotoClock);
                  setFaceRecognitionEnabled(enableFaceRecognition);
                  setLivePersonVerificationEnabled(enableLivePersonVerification);
                  clearDirty('photo');
                  toast.success('保存成功');
                  setShowPhotoSheet(false);
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 新增加班规则弹窗 */}
      <AddOvertimeRuleSheet 
        isOpen={showAddOvertimeRuleSheet} 
        onClose={() => { setShowAddOvertimeRuleSheet(false); setEditingOvertimeRule(null); }}
        onBack={() => {
          setShowAddOvertimeRuleSheet(false);
          setEditingOvertimeRule(null);
          setShowOvertimeSheet(true);
        }}
        showBackButton={true}
        editData={editingOvertimeRule}
      />

      {/* 新增补卡规则弹窗 */}
      <AddSupplementCardRuleSheet 
        open={showAddSupplementSheet} 
        onOpenChange={(open) => { setShowAddSupplementSheet(open); if (!open) setEditingSupplementRule(null); }}
        onBack={() => {
          setShowAddSupplementSheet(false);
          setEditingSupplementRule(null);
          setShowSupplementSheet(true);
        }}
        showBackButton={true}
        editData={editingSupplementRule}
        isEditMode={!!editingSupplementRule}
      />

      {/* 参与考勤人员选择器 */}
      <DepartmentPersonSelector
        isOpen={showParticipatingSelector}
        onClose={() => setShowParticipatingSelector(false)}
        onConfirm={(items) => {
          // 检查是否选择了审计部的人员
          const auditDeptPersons = items.filter(item => 
            item.type === 'person' && 
            ['audit-p1', 'audit-p2', 'audit-p3', 'audit-p4', 'audit-p5', 'audit-p6'].includes(item.id)
          );

          if (auditDeptPersons.length > 0) {
            // 模拟这些人员已加入其他考勤组
            const conflicts = auditDeptPersons.map(person => ({
              id: person.id,
              name: person.name,
              currentGroup: person.name // 使用姓名作为考勤组名称，模拟数据
            }));
            
            setConflictMembers(conflicts);
            setPendingParticipatingItems(items);
            setShowConflictDialog(true);
            setShowParticipatingSelector(false);
          } else {
            // 没有冲突，更新临时状态
            setTempSelectedParticipating(items);
            markDirty('personnel');
            setShowParticipatingSelector(false);
          }
        }}
        title="选择参与考勤人员"
        initialSelectedItems={tempSelectedParticipating}
      />

      {/* 无需考勤人员选择器 */}
      <DepartmentPersonSelector
        isOpen={showExemptSelector}
        onClose={() => setShowExemptSelector(false)}
        onConfirm={(items) => {
          setTempSelectedExempt(items);
          markDirty('personnel');
          setShowExemptSelector(false);
        }}
        title="选择无需考勤人员"
        showOnlyPersons={true}
        initialSelectedItems={tempSelectedExempt}
      />

      {/* 主负责人选择器 */}
      <PersonSelectorModal
        isOpen={showMainManagerSelector}
        onClose={() => setShowMainManagerSelector(false)}
        selectedPersons={tempSelectedMainManager}
        onConfirm={(persons) => {
          if (persons.length > 0) {
            setTempSelectedMainManager([persons[0]]);
          }
          markDirty('manager');
        }}
        multiple={false}
      />

      {/* 子负责人选择器 */}
      <DepartmentPersonSelector
        isOpen={showSubManagerSelector}
        onClose={() => setShowSubManagerSelector(false)}
        initialSelectedItems={tempSelectedSubManagers}
        onConfirm={(items) => {
          setTempSelectedSubManagers(items);
          markDirty('manager');
          setShowSubManagerSelector(false);
        }}
      />

      {/* 在此考勤组人员弹窗 */}
      <Sheet open={showDepartmentMemberSheet} onOpenChange={setShowDepartmentMemberSheet}>
        <SheetContent 
          side="right" 
          className="w-[600px] p-0 flex flex-col"
          overlayClassName="bg-black/10"
        >
            {/* Header */}
            <SheetHeader className="flex-shrink-0 px-6 border-b border-border" style={{ height: '48px', minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row' }}>
              <SheetTitle className="text-xl">在此考勤组人员</SheetTitle>
              <SheetDescription className="hidden">查看{selectedDepartmentName}在此考勤组的人员</SheetDescription>
            </SheetHeader>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="text-sm text-gray-600 mb-4">
                {selectedDepartmentName} - 未在此考勤组人员
              </div>
              <div className="text-sm text-gray-500">
                此功能内容稍后设计
              </div>
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 border-t border-border px-6 py-4 bg-white">
              <div className="flex items-center justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowDepartmentMemberSheet(false)}
                  className="px-5 py-2"
                >
                  关闭
                </Button>
              </div>
            </div>
          </SheetContent>
      </Sheet>

      {/* 冲突人员弹窗 */}
      <ConflictMembersDialog
        isOpen={showConflictDialog}
        onClose={() => {
          // 点击取消：显示警告信息，但不添加冲突成员
          const filteredItems = pendingParticipatingItems.filter(item => 
            item.type === 'department' || // 保留所有部门
            !conflictMembers.some(conflict => conflict.id === item.id) // 过滤掉冲突成员
          );
          
          setTempSelectedParticipating(filteredItems);
          markDirty('personnel');
          setShowConflictDialog(false);
          setShowConflictWarning(true);
          setConflictCount(conflictMembers.length);
          // 不清空 conflictMembers 和 pendingParticipatingItems，以便"立即查看"时重新打开
        }}
        onConfirm={(selectedIds) => {
          // 点击确定��只保留用户选中的冲突成员
          const filteredItems = pendingParticipatingItems.filter(item => 
            item.type === 'department' || // 保留所有部门
            !conflictMembers.some(conflict => conflict.id === item.id) || // 不是冲突成员
            selectedIds.includes(item.id) // 或者是用户选择要添加的冲突成员
          );
          
          setTempSelectedParticipating(filteredItems);
          markDirty('personnel');
          setShowConflictDialog(false);
          
          // 检查是否全选了所有冲突成员
          const unselectedCount = conflictMembers.length - selectedIds.length;
          if (unselectedCount > 0) {
            // 未全选，显示警告信息
            setShowConflictWarning(true);
            setConflictCount(unselectedCount);
            // 更新 conflictMembers，只保留未选中的人员，以便"立即查看"时仅展示这些
            const unselectedMembers = conflictMembers.filter(
              member => !selectedIds.includes(member.id)
            );
            setConflictMembers(unselectedMembers);
            // 不清空 conflictMembers 和 pendingParticipatingItems，以便"立即查看"时重新打开
          } else {
            // 全选了，不显示警告，清空临时数据
            setShowConflictWarning(false);
            setConflictMembers([]);
            setPendingParticipatingItems([]);
          }
        }}
        members={conflictMembers}
      />

      {/* 未加入考勤组人员弹窗 */}
      <ConflictMembersDialog
        isOpen={showNotInGroupDialog}
        onClose={() => {
          setShowNotInGroupDialog(false);
        }}
        onConfirm={() => {
          // 这个弹窗只是查看，点击确定直接关闭
          setShowNotInGroupDialog(false);
        }}
        members={notInGroupMembers}
        title={dialogTitle}
        showCheckboxes={false}
      />

      {/* 批量导入弹窗 */}
      <Dialog open={showBatchImportDialog} onOpenChange={setShowBatchImportDialog}>
        <DialogContent 
          className="p-0 flex flex-col"
          overlayClassName="bg-black/10"
          style={{
            width: '720px',
            height: '570px',
            maxWidth: '720px',
            borderRadius: '12px',
            overflow: 'hidden'
          }}
        >
          {/* Header */}
          <DialogHeader className="flex-shrink-0 px-6" style={{ height: '48px', minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row' }}>
            <DialogTitle className="text-xl">选择部门/人员</DialogTitle>
            <DialogDescription className="sr-only">批量导入员工</DialogDescription>
          </DialogHeader>

          <div className="flex flex-1 overflow-hidden">
            {/* 左侧内容区 */}
            <div className="flex-1 flex flex-col border-r border-gray-200">
              {/* Content */}
              <div className="flex-1 overflow-y-auto px-6">
                {batchRecognitionStatus === 'input' ? (
                  <>
                    {/* 搜索框 */}
                    <div className="mb-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="搜索"
                          className="w-full h-8 border border-gray-300 rounded pl-9 pr-3 text-sm focus:outline-none focus:border-[#1890FF]"
                        />
                      </div>
                    </div>

                    <div className="batch-phone-add-wrapper">
                      {/* 标题区 */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm" style={{ color: '#000000' }}>当前组织：得尔夫集团</span>
                        <button 
                          type="button"
                          className="text-sm text-[#1890FF] hover:text-[#0189FF]"
                          onClick={() => {
                            setBatchImportMode(prev => prev === 'employeeId' ? 'phone' : 'employeeId');
                          }}
                        >
                          {batchImportMode === 'employeeId' ? '切换手机号码' : '切换工号'}
                        </button>
                      </div>

                      {/* 文本输入框 */}
                      <div>
                        <textarea
                          placeholder={batchImportMode === 'employeeId' 
                            ? "请输入员工工号，每行一个，换行分隔，一次最多输入1000个"
                            : "请输入手机号码，每行一个，换行分隔，一次最多输入300个"
                          }
                          className="border border-gray-300 rounded p-3 text-sm resize-none focus:outline-none focus:border-[#1890FF]"
                          style={{ width: '335px', height: '335px' }}
                          value={batchImportInput}
                          onChange={(e) => {
                            const lines = e.target.value.split('\n');
                            const maxLines = batchImportMode === 'employeeId' ? 1000 : 300;
                            if (lines.length <= maxLines) {
                              setBatchImportInput(e.target.value);
                            } else {
                              toast.error(`最多只能输入${maxLines}个${batchImportMode === 'employeeId' ? '工号' : '手机号码'}`);
                            }
                          }}
                        />
                      </div>
                    </div>
                  </>
                ) : batchRecognitionStatus === 'success' ? (
                  <>
                    {/* 识别成功状态 */}
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm" style={{ color: '#000000' }}>
                        成功识别到 {recognizedMembers.length} 人
                      </span>
                      <button
                        type="button"
                        className="text-sm text-[#1890FF] hover:text-[#0189FF]"
                        onClick={() => {
                          setBatchRecognitionStatus('input');
                          setRecognizedMembers([]);
                          setFailedIds([]);
                        }}
                      >
                        重新输入
                      </button>
                    </div>

                    {/* 全选 */}
                    <div className="mb-3 flex items-center gap-2">
                      <Checkbox
                        id="batch-select-all"
                        checked={recognizedMembers.every(m => m.selected)}
                        onCheckedChange={(checked) => {
                          setRecognizedMembers(prev => prev.map(m => ({ ...m, selected: checked === true })));
                        }}
                        className="border-[#1890FF] data-[state=checked]:bg-[#1890FF] data-[state=checked]:border-[#1890FF]"
                      />
                      <label htmlFor="batch-select-all" className="text-sm cursor-pointer" style={{ color: '#000000' }}>
                        全选
                      </label>
                    </div>

                    {/* 成员列表 */}
                    <div className="space-y-2">
                      {recognizedMembers.map((member) => (
                        <div key={member.id} className="flex items-center gap-2 py-1">
                          <Checkbox
                            id={`batch-member-${member.id}`}
                            checked={member.selected}
                            onCheckedChange={(checked) => {
                              setRecognizedMembers(prev => 
                                prev.map(m => m.id === member.id ? { ...m, selected: checked === true } : m)
                              );
                            }}
                            className="border-[#1890FF] data-[state=checked]:bg-[#1890FF] data-[state=checked]:border-[#1890FF]"
                          />
                          {/* 头像 */}
                          <div className="flex-shrink-0 w-6 h-6 rounded overflow-hidden bg-gray-200 flex items-center justify-center">
                            <svg width="16" height="16" viewBox="0 0 1126 1024" fill="#8A8A8A">
                              <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" />
                            </svg>
                          </div>
                          {/* 姓名 */}
                          <label htmlFor={`batch-member-${member.id}`} className="flex-1 text-sm cursor-pointer" style={{ color: '#000000' }}>
                            {member.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    {/* 识别失败状态 */}
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm" style={{ color: '#000000' }}>
                        未识别到相关成员
                      </span>
                      <button
                        type="button"
                        className="text-sm text-[#1890FF] hover:text-[#0189FF]"
                        onClick={() => {
                          setBatchRecognitionStatus('input');
                          setRecognizedMembers([]);
                          setFailedIds([]);
                        }}
                      >
                        重新输入
                      </button>
                    </div>

                    {/* 失败提示 */}
                    <div className="mb-4">
                      <Popover open={showFailedIdsPopover} onOpenChange={setShowFailedIdsPopover}>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className="text-sm text-[#FF3B30] hover:underline inline-flex items-center gap-1"
                          >
                            {failedIds.length}人识别失败，点击查看原因
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent 
                          className="bg-white rounded-lg shadow-lg border border-gray-200"
                          align="start"
                          sideOffset={5}
                          style={{ width: '260px', height: '210px', padding: '20px' }}
                        >
                          <div className="flex flex-col h-full">
                            {/* 标题��复制按钮 */}
                            <div className="flex items-center justify-between mb-3 flex-shrink-0">
                              <span className="text-sm" style={{ color: '#000000' }}>失败原因:员工信息不存在</span>
                              <button
                                type="button"
                                className="text-sm text-[#1890FF] hover:text-[#0189FF]"
                                onClick={() => {
                                  try {
                                    const text = failedIds.join('\n');
                                    const input = document.createElement('input');
                                    input.setAttribute('value', text);
                                    input.style.position = 'fixed';
                                    input.style.left = '0';
                                    input.style.top = '0';
                                    input.style.opacity = '0';
                                    document.body.appendChild(input);
                                    input.focus();
                                    input.select();
                                    input.setSelectionRange(0, text.length);
                                    document.execCommand('copy');
                                    document.body.removeChild(input);
                                    toast.success('已复制到剪贴板');
                                  } catch (error) {
                                    toast.error('复制失败');
                                  }
                                }}
                              >
                                复制
                              </button>
                            </div>
                            
                            {/* 失败工号列表 */}
                            <div className="flex-1 overflow-y-auto space-y-2">
                              {failedIds.map((id, index) => (
                                <div key={index} className="text-sm text-gray-700 border border-gray-300 rounded px-2 py-1 w-fit">
                                  {id}
                                </div>
                              ))}
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>

                    {/* 空状态 */}
                    <div className="flex flex-col items-center justify-center py-16">
                      <div className="text-gray-400 text-sm mb-2">未识别出相关成员</div>
                      <div className="text-gray-400 text-sm">请检查填写格式</div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 右侧已选择列表 */}
            <div className="w-[360px] flex flex-col bg-white">
              {/* 已选择标题 */}
              <div className="flex-shrink-0 px-4 py-3">
                <span className="text-sm" style={{ color: '#000000' }}>
                  {batchRecognitionStatus === 'success' ? (
                    <>已选择（{recognizedMembers.filter(m => m.selected).length}<span className="text-gray-400">/{recognizedMembers.length}</span>）</>
                  ) : (
                    <>已选择（{tempSelectedParticipating.length}<span className="text-gray-400">/1000000</span>）</>
                  )}
                </span>
              </div>

              {/* 已选择列表 */}
              <div className="flex-1 overflow-y-auto px-4 py-2">
                <div className="space-y-2">
                  {(batchRecognitionStatus === 'success' 
                    ? recognizedMembers.filter(m => m.selected).map(m => ({id: m.id, name: m.name, type: 'person' as const}))
                    : tempSelectedParticipating
                  ).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 py-1 group"
                    >
                      {/* 头像 */}
                      <div className="flex-shrink-0 w-6 h-6 rounded overflow-hidden bg-gray-200 flex items-center justify-center">
                        {item.type === 'department' ? (
                          <svg width="16" height="16" viewBox="0 0 1024 1024" fill="#1890FF">
                            <path d="M362.666667 298.666667c0 130.133333 104.533333 234.666667 234.666666 234.666666s234.666667-104.533333 234.666667-234.666666S727.466667 64 597.333333 64 362.666667 168.533333 362.666667 298.666667z m85.333333 0c0-83.2 66.133333-149.333333 149.333333-149.333334s149.333333 66.133333 149.333334 149.333334-66.133333 149.333333-149.333334 149.333333-149.333333-66.133333-149.333333-149.333333z m61.866667 367.146666a42.666667 42.666667 0 0 0 0-85.333333v-0.064l-0.682667 0.064a42.837333 42.837333 0 0 0-8.32 0.96c-63.573333 7.616-119.04 23.36-163.797333 47.893333-68.266667 36.266667-123.733333 98.133333-123.733334 181.333334 0 25.6 6.4 64 36.266667 93.866666 29.866667 29.866667 68.266667 34.133333 91.733333 34.133334h168.533334a42.666667 42.666667 0 0 0 0-85.333334H341.333333c-27.733333 0-42.666667-12.8-42.666666-42.666666 0-69.546667 74.56-127.189333 211.2-144.213334v-0.64zM618.666667 693.333333a42.666667 42.666667 0 1 0 0 85.333334h106.666666V896a42.666667 42.666667 0 1 0 85.333334 0v-117.333333h106.666666a42.666667 42.666667 0 1 0 0-85.333334h-106.666666V597.333333a42.666667 42.666667 0 1 0-85.333334 0v96h-106.666666z" />
                          </svg>
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 1126 1024" fill="#8A8A8A">
                            <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" />
                          </svg>
                        )}
                      </div>

                      {/* 名称 */}
                      <span className="flex-1 text-sm truncate" style={{ color: '#000000' }}>
                        {item.name}
                      </span>

                      {/* 删除按钮 */}
                      <button
                        type="button"
                        className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => {
                          setTempSelectedParticipating(prev => prev.filter(i => i.id !== item.id));
                        }}
                      >
                        <svg width="16" height="16" fill="none" viewBox="0 0 48 48">
                          <path fill="#999999" d="M3 24C3 12.402 12.402 3 24 3s21 9.402 21 21-9.402 21-21 21S3 35.598 3 24m12.586-5.586L21.172 24l-5.586 5.586a2 2 0 1 0 2.828 2.828L24 26.828l5.586 5.586a2 2 0 1 0 2.828-2.829L26.83 24l5.585-5.586a2 2 0 1 0-2.828-2.829L24 21.172l-5.586-5.586a2 2 0 1 0-2.828 2.829"></path>
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 底部按钮区 */}
          <div className="flex-shrink-0 py-3 flex items-center">
            {/* 左侧区域：开始识别按钮（居中显示） */}
            <div className="flex-1 flex items-center justify-center px-6">
              {batchRecognitionStatus === 'input' && (
                <Button
                  disabled={!batchImportInput.trim()}
                  onClick={() => {
                  const lines = batchImportInput.split('\n').filter(line => line.trim());
                  if (lines.length === 0) {
                    toast.error(`请输入${batchImportMode === 'employeeId' ? '员工工号' : '手机号码'}`);
                    return;
                  }

                  // 识别逻辑：工号模式为6位数字，手机号模式为11位数字
                  const allNames = [
                    '周巍巍', '刘露露', '王明', '赵佳宇', '陈晨', '李梅', '张伟', '杨洋',
                    '刘强', '周芳', '吴军', '英', '潘姗姗', '黄玲玲', '孙成',
                    '钱多多', '周美玲', '孙小美', '李晓明', '张招', '王聘',
                    '李技术', '张架构', '刘开发', '王代码', '赵程序', '陈前端',
                    '宋销售', '邓业绩', '唐客户', '彭上海', '范杭州', '曹南京'
                  ];

                  const recognized: {id: string; name: string; employeeId: string; selected: boolean}[] = [];
                  const failed: string[] = [];

                  lines.forEach((line, index) => {
                    const trimmedLine = line.trim();
                    let isValid = false;
                    
                    if (batchImportMode === 'employeeId') {
                      // 检查是否是6位数字
                      isValid = /^\d{6}$/.test(trimmedLine);
                    } else {
                      // 检查是否是11位数字
                      isValid = /^\d{11}$/.test(trimmedLine);
                    }
                    
                    if (isValid) {
                      // 识别成功
                      recognized.push({
                        id: `emp-${Date.now()}-${index}`,
                        name: allNames[recognized.length % allNames.length], // 循环使用名字
                        employeeId: trimmedLine,
                        selected: true // 默认自动选中
                      });
                    } else {
                      // 识别失��
                      failed.push(trimmedLine);
                    }
                  });

                  if (recognized.length === 0) {
                    // 全部识别失败
                    setBatchRecognitionStatus('failed');
                    setFailedIds(failed);
                    setRecognizedMembers([]);
                  } else {
                    // 有成功识别的成员
                    setBatchRecognitionStatus('success');
                    setRecognizedMembers(recognized);
                    setFailedIds(failed);
                  }
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2 rounded disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                开始识别 ({batchImportInput.split('\n').filter(line => line.trim()).length}/{batchImportMode === 'employeeId' ? 1000 : 300})
              </Button>
              )}
            </div>

            {/* 右侧区域：取消和确定按钮 - 宽度与右侧已选择区域一致 */}
            <div className="flex items-center gap-3 px-6" style={{ width: '360px', justifyContent: 'flex-end' }}>
              <Button
                variant="outline"
                onClick={() => {
                  setBatchImportInput('');
                  setBatchRecognitionStatus('input');
                  setRecognizedMembers([]);
                  setFailedIds([]);
                  setShowBatchImportDialog(false);
                }}
                className="rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 px-6"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  if (batchRecognitionStatus === 'success') {
                    const selectedMembers = recognizedMembers.filter(m => m.selected);
                    if (selectedMembers.length === 0) {
                      toast.error('请至少选择一个成员');
                      return;
                    }
                    
                    // 将选中的成员添加到临时选择列表
                    const newItems: SelectedItem[] = selectedMembers.map(m => ({
                      id: m.id,
                      name: m.name,
                      type: 'person' as const
                    }));
                    
                    setTempSelectedParticipating(prev => {
                      const existingIds = new Set(prev.map(item => item.id));
                      const toAdd = newItems.filter(item => !existingIds.has(item.id));
                      return [...prev, ...toAdd];
                    });
                    
                    markDirty('personnel');
                    toast.success(`已添加 ${selectedMembers.length} 个成员`);
                  }
                  
                  // 重置状态并关闭弹窗
                  setBatchRecognitionStatus('input');
                  setRecognizedMembers([]);
                  setFailedIds([]);
                  setBatchImportInput('');
                  setShowBatchImportDialog(false);
                }}
                className="bg-[#1890FF] hover:bg-[#0189FF] text-white rounded px-6"
              >
                确定
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 识别失败原因弹窗 */}
      <Dialog open={showFailedIdsDialog} onOpenChange={setShowFailedIdsDialog}>
        <DialogContent 
          className="p-0 flex flex-col"
          overlayClassName="bg-black/10"
          style={{
            width: '480px',
            maxWidth: '480px',
            borderRadius: '12px',
            overflow: 'hidden'
          }}
        >
          {/* Header */}
          <DialogHeader className="flex-shrink-0 px-6" style={{ height: '48px', minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row' }}>
            <DialogTitle className="text-xl">识别失败原因</DialogTitle>
            <DialogDescription className="sr-only">识别失败的员工工号列表</DialogDescription>
          </DialogHeader>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <div className="space-y-3">
              {failedIds.map((id, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="text-sm text-gray-600 flex-shrink-0">{index + 1}.</span>
                  <div className="flex-1">
                    <div className="text-sm" style={{ color: '#000000' }}>{id}</div>
                    <div className="text-sm text-gray-500 mt-1">未找到匹配的员工信息</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 px-6 py-3 flex justify-end">
            <Button
              onClick={() => setShowFailedIdsDialog(false)}
              className="bg-[#1890FF] hover:bg-[#0189FF] text-white rounded px-6"
            >
              知道了
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 管理范围选择器 */}
      <DepartmentPersonSelector
        isOpen={showManagementScopeSelector}
        onClose={() => setShowManagementScopeSelector(false)}
        onConfirm={(items) => { setTempManagementScope(items); markDirty('manager'); }}
        initialSelectedItems={tempManagementScope}
        showOnlyDepartments={true}
        title="选择管理范围"
      />

      {/* 选择班次弹窗 */}
      <SelectShiftModal
        open={showSelectShiftModal}
        onOpenChange={setShowSelectShiftModal}
        singleSelection={true}
        selectedShiftIds={(() => {
          if (editingDay === 'quick') return [tempSelectedShift.id];
          if (editingDay === 'monday') return [tempMondayShift.id];
          if (editingDay === 'tuesday') return [tempTuesdayShift.id];
          if (editingDay === 'wednesday') return [tempWednesdayShift.id];
          if (editingDay === 'thursday') return [tempThursdayShift.id];
          if (editingDay === 'friday') return [tempFridayShift.id];
          if (editingDay === 'saturday') return [tempSaturdayShift.id];
          if (editingDay === 'sunday') return [tempSundayShift.id];
          return [];
        })()}
        onSelectShift={(shifts) => {
          const shift = Array.isArray(shifts) ? shifts[0] : shifts;
          if (!shift) return;

          // 根据 editingDay 更新对应天的临时班次状态
          if (editingDay === 'quick') {
            // 快速设置班次，更新临时全局班次
            setTempSelectedShift(shift);
            // 同时更新所有临时工作日班次
            setTempMondayShift(shift);
            setTempTuesdayShift(shift);
            setTempWednesdayShift(shift);
            setTempThursdayShift(shift);
            setTempFridayShift(shift);
            setTempSaturdayShift(shift);
            setTempSundayShift(shift);
          } else if (editingDay === 'monday') {
            setTempMondayShift(shift);
          } else if (editingDay === 'tuesday') {
            setTempTuesdayShift(shift);
          } else if (editingDay === 'wednesday') {
            setTempWednesdayShift(shift);
          } else if (editingDay === 'thursday') {
            setTempThursdayShift(shift);
          } else if (editingDay === 'friday') {
            setTempFridayShift(shift);
          } else if (editingDay === 'saturday') {
            setTempSaturdayShift(shift);
          } else if (editingDay === 'sunday') {
            setTempSundayShift(shift);
          }
          setEditingDay(null);
        }}
      />

      {/* 节假日日历弹窗 */}
      <HolidayCalendarDialog
        open={showHolidayCalendar}
        onOpenChange={setShowHolidayCalendar}
      />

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

      {/* 添加考勤地点弹窗 */}
      <AddLocationDialog
        open={showAddLocationDialog}
        onOpenChange={setShowAddLocationDialog}
        onConfirm={(location) => {
          setTempLocations([...tempLocations, location]);
          toast.success('考勤地点添加成功');
        }}
      />

      {/* SyncDingTalk Modal */}
      <SyncDingTalkModal
        isOpen={showSyncDingTalkModal}
        onClose={() => setShowSyncDingTalkModal(false)}
      />

      {/* 考勤组名称验证弹窗 */}
      <Dialog open={showNameValidationDialog} onOpenChange={setShowNameValidationDialog}>
        <DialogContent className="w-[460px] h-[133px] p-0 gap-0">
          <div className="absolute">
            <DialogTitle className="sr-only">验证提示</DialogTitle>
            <DialogDescription className="sr-only">
              考勤组名称不能为空
            </DialogDescription>
          </div>
          <div className="flex flex-col justify-between" style={{ width: '460px', height: '133px', padding: '24px' }}>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                <path d="M512 1024A512 512 0 1 1 512 0a512 512 0 0 1 0 1024zM305.956571 370.395429L447.488 512 305.956571 653.604571a45.568 45.568 0 1 0 64.438858 64.438858L512 576.512l141.604571 141.531429a45.568 45.568 0 0 0 64.438858-64.438858L576.512 512l141.531429-141.604571a45.568 45.568 0 1 0-64.438858-64.438858L512 447.488 370.395429 305.956571a45.568 45.568 0 0 0-64.438858 64.438858z" fill="#FF2525" />
              </svg>
              <span style={{ fontSize: '18px', color: '#171A1D' }}>考勤组名称不能为空</span>
            </div>
            <div className="flex justify-end">
              <Button
                onClick={() => setShowNameValidationDialog(false)}
                className="text-white rounded"
                style={{ width: '76px', height: '32px', padding: '4px 16px', fontSize: '14px', backgroundColor: '#007FFF' }}
              >
                知道了
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 考勤人员验证弹窗 */}
      <Dialog open={showMemberValidationDialog} onOpenChange={setShowMemberValidationDialog}>
        <DialogContent className="w-[460px] h-[133px] p-0 gap-0">
          <div className="absolute">
            <DialogTitle className="sr-only">验证提示</DialogTitle>
            <DialogDescription className="sr-only">
              请选择参与部门人员
            </DialogDescription>
          </div>
          <div className="flex flex-col justify-between" style={{ width: '460px', height: '133px', padding: '24px' }}>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                <path d="M512 1024A512 512 0 1 1 512 0a512 512 0 0 1 0 1024zM305.956571 370.395429L447.488 512 305.956571 653.604571a45.568 45.568 0 1 0 64.438858 64.438858L512 576.512l141.604571 141.531429a45.568 45.568 0 0 0 64.438858-64.438858L576.512 512l141.531429-141.604571a45.568 45.568 0 1 0-64.438858-64.438858L512 447.488 370.395429 305.956571a45.568 45.568 0 0 0-64.438858 64.438858z" fill="#FF2525" />
              </svg>
              <span style={{ fontSize: '18px', color: '#171A1D' }}>请选择参与部门人员</span>
            </div>
            <div className="flex justify-end">
              <Button
                onClick={() => setShowMemberValidationDialog(false)}
                className="text-white rounded"
                style={{ width: '76px', height: '32px', padding: '4px 16px', fontSize: '14px', backgroundColor: '#007FFF' }}
              >
                知道了
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 添加WiFi弹窗 */}
      <AddWifiDialog
        open={showAddWifiDialog}
        onOpenChange={setShowAddWifiDialog}
        onConfirm={(wifi) => {
          setTempWifis([...tempWifis, wifi]);
          toast.success('Wi-Fi添加成功');
        }}
      />

      {/* 侧边栏关闭确认弹窗 */}
      <CloseConfirmDialog
        open={closeConfirmTarget !== null}
        onOpenChange={(open) => { if (!open) setCloseConfirmTarget(null); }}
        onConfirm={confirmCloseSheet}
      />

    </div>
  );
}