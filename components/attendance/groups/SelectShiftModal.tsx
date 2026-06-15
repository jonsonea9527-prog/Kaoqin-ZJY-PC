import { useState, useRef } from 'react';
import { Search, X, ChevronDown, Plus, Minus, Clock, XCircle, Info } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../../ui/dialog';
import { Button } from '../../ui/button';
import { Checkbox } from '../../ui/checkbox';
import { Input } from '../../ui/input';
import { DrawerSidebar } from '../../schedule-enhanced/shared/DrawerSidebar';
import { PersonSelectorModal } from '../../schedule-enhanced/PersonSelectorModal';
import { ConfirmDialog } from '../../schedule-enhanced/shared/ConfirmDialog';
import { PunchTimeSettingModal } from '../../schedule-enhanced/PunchTimeSettingModal';
import { TimePickerPopover } from '../../schedule-enhanced/TimePickerPopover';
import { PunchTimeRangeModal } from '../../schedule-enhanced/PunchTimeRangeModal';
import { FlexiblePunchConflictDialog } from '../../schedule-enhanced/FlexiblePunchConflictDialog';
import { HourMinuteCascader } from '../../schedule-enhanced/HourMinuteCascader';

// 班次数据类型
export interface Shift {
  id: string;
  name: string;
  time: string;
}

interface SelectShiftModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectShift?: (shifts: Shift[]) => void;
  selectedShiftIds?: string[];
  singleSelection?: boolean;
  title?: string; // 可选的自定义标题
}

// 模拟班次数据（基于截图中的班次列表）
const MOCK_SHIFTS: Shift[] = [
  { id: '1425786005', name: '0904', time: '08:00-17:00' },
  { id: '1425566073', name: '0905', time: '20:00-次日08:00' },
  { id: '1388540746', name: '11111', time: '13:40-18:00' },
  { id: '1338740636', name: '789', time: '14:40-14:50' },
  { id: '594805660', name: 'A10', time: '08:00-16:50 17:00-23:00' },
  { id: '264410185', name: 'A11B', time: '08:00-16:00' },
  { id: '558440214', name: 'A1D', time: '06:00-20:00' },
  { id: '632045185', name: 'A2D', time: '12:00-次日06:00' },
  { id: '196225617', name: 'A2T', time: '08:00-17:00' },
  { id: '196765592', name: 'A3', time: '08:00-16:30' },
  { id: '636275223', name: 'A3D', time: '17:00-次日06:30' },
  { id: '199950543', name: 'A5', time: '08:00-20:00' },
  { id: '234845028', name: 'A6', time: '08:00-17:00' },
  { id: '625755095', name: 'A6T', time: '06:00-18:00' },
  { id: '103980251', name: 'A7', time: '08:30-17:30' },
  { id: '281170164', name: 'A7T', time: '09:00-18:00' },
  { id: '118060551', name: 'A8', time: '08:30-20:30' },
  { id: '509835012', name: 'A8T', time: '09:00-21:00' },
  { id: '424850225', name: 'A9', time: '08:30-18:30' },
  { id: '642330120', name: 'AAA1', time: '14:00-次日06:00' },
  { id: '118100588', name: 'B1', time: '09:00-18:00' },
  { id: '1148821012', name: 'B10', time: '08:00-20:00' },
  { id: '200475595', name: 'B2', time: '09:00-17:30' },
  { id: '463905161', name: 'B3', time: '09:00-19:00' },
  { id: '594625642', name: 'B4', time: '09:00-21:00' },
  { id: '1235470854', name: 'B8', time: '08:00-17:00' },
  { id: '600290584', name: 'C1', time: '10:00-22:00' },
  { id: '395820068', name: 'D1', time: '11:30-次日01:30' },
  { id: '196505553', name: 'D2', time: '11:30-次日00:00' },
  { id: '294085390', name: 'D4', time: '11:30-次日01:00' },
  { id: '461565288', name: 'D5', time: '11:30-21:30' },
  { id: '379820049', name: 'D6', time: '11:30-次日06:00' },
  { id: '237035077', name: 'D8', time: '11:00-20:00' },
  { id: '516160828', name: 'E1', time: '12:00-次日00:00' },
  { id: '596981265', name: 'E2', time: '13:00-次日01:00' },
  { id: '706715379', name: 'E3', time: '14:00-次日02:00' },
  { id: '491115011', name: 'J', time: '03:00-16:30' },
  { id: '199770554', name: 'J1', time: '17:00-次日01:00' },
  { id: '196605543', name: 'J3', time: '17:00-次日06:00' },
  { id: '378280080', name: 'K12', time: '12:00-次日01:00' },
  { id: '479690249', name: 'K2', time: '12:00-次日00:30' },
  { id: '483215043', name: 'K3', time: '12:00-次日00:00' },
  { id: '241460092', name: 'K9', time: '09:00-19:00' },
  { id: '537235619', name: 'L10', time: '09:00-16:00' },
  { id: '455700580', name: 'L15', time: '09:00-20:00' },
  { id: '370080138', name: 'L5', time: '19:00-次日07:00' },
  { id: '598340321', name: 'L6', time: '19:00-次日07:00' },
  { id: '204535108', name: 'M1', time: '20:00-次日05:00' },
  { id: '118420539', name: 'M2', time: '20:00-次日08:00' },
  { id: '479470069', name: 'M4', time: '23:50-次日10:50' },
  { id: '759185054', name: 'N3', time: '21:00-次日09:00' },
  { id: '499810077', name: 'N6', time: '00:30-13:30' },
  { id: '200755598', name: 'P1', time: '23:50-次日10:50' },
  { id: '460495209', name: 'P2', time: '23:50-次日12:50' },
  { id: '288150020', name: 'P3', time: '23:00-次日12:00' },
  { id: '459435234', name: 'P4', time: '23:30-次日08:30' },
  { id: '316170069', name: 'P5', time: '23:50-次日15:30' },
  { id: '422655005', name: 'P6', time: '23:30-次日13:00' },
  { id: '460245731', name: 'P7', time: '23:00-次日11:30' },
  { id: '1440315337', name: 'pss测试', time: '09:00-11:05' },
  { id: '385321126', name: 'Q1', time: '23:30-次日12:30' },
  { id: '386200264', name: 'Q2', time: '23:50-次日08:20' },
  { id: '126160038', name: 'Q3', time: '23:30-次日06:30' },
  { id: '1412496087', name: 'Ss001', time: '17:00-21:00' },
  { id: '1408266397', name: 'Ss002', time: '10:00-14:00' },
  { id: '686745316', name: 'SW1', time: '06:50-15:50' },
  { id: '402000027', name: 'V2', time: '00:30-12:30' },
  { id: '424660321', name: 'W1', time: '09:00-次日00:00' },
  { id: '578385438', name: 'w10', time: '23:30-次日08:30' },
  { id: '610630208', name: 'w12', time: '12:00-20:30' },
  { id: '438920147', name: 'W3', time: '04:00-12:30' },
  { id: '524510002', name: 'W4', time: '00:00-13:30' },
  { id: '523930175', name: 'W5', time: '00:00-11:30' },
  { id: '352335033', name: 'W9', time: '09:00-21:00' },
  { id: '529120893', name: 'wy1', time: '16:30-次日00:00' },
  { id: '604620215', name: 'WY10', time: '17:00-次日11:30' },
  { id: '604840331', name: 'WY11', time: '17:00-次日11:30' },
  { id: '604180373', name: 'WY12', time: '17:00-次日15:00' },
  { id: '610190916', name: 'wy2', time: '16:30-次日08:30' },
  { id: '528900893', name: 'wy3', time: '00:00-13:30' },
  { id: '678325191', name: 'WY4', time: '17:30-次日07:00' },
  { id: '604660187', name: 'WY5', time: '17:30-次日06:00' },
  { id: '684195195', name: 'WY6', time: '18:00-次日08:00' },
  { id: '604360223', name: 'WY7', time: '10:30-22:30' },
  { id: '604820227', name: 'WY8', time: '06:00-20:00' },
  { id: '678085209', name: 'WY9', time: '18:00-次日10:00' },
  { id: '381085138', name: 'X1', time: '07:00-16:00' },
  { id: '340000185', name: 'X10', time: '18:30-次日06:30' },
  { id: '459835253', name: 'X11', time: '06:30-15:30' },
  { id: '479810071', name: 'X12', time: '06:30-16:30' },
  { id: '504785010', name: 'X13', time: '18:00-次日06:00' },
  { id: '528030041', name: 'X14', time: '17:30-次日02:30' },
  { id: '608530001', name: 'X15', time: '07:30-19:30' },
  { id: '677050267', name: 'X16', time: '06:00-15:00' },
  { id: '890615503', name: 'X18', time: '06:00-23:00' },
  { id: '122600128', name: 'X2', time: '07:00-19:00' },
  { id: '389425012', name: 'X3', time: '08:00-19:00' },
  { id: '319920020', name: 'X4', time: '04:00-16:00' },
  { id: '465535222', name: 'X5', time: '06:00-18:00' },
  { id: '482905083', name: 'X6', time: '05:00-14:00' },
  { id: '322160047', name: 'X7', time: '04:00-13:00' },
  { id: '321540056', name: 'X8', time: '16:00-次日04:00' },
  { id: '410405225', name: 'X9', time: '06:30-18:30' },
  { id: '526485016', name: 'Y1', time: '12:00-23:30' },
  { id: '491070074', name: 'Y2', time: '00:30-09:00' },
  { id: '535275462', name: 'Z1', time: '01:00-14:00' },
  { id: '569045057', name: 'Z10', time: '01:30-10:00' },
  { id: '643850243', name: 'Z11', time: '08:00-18:30' },
  { id: '568105058', name: 'Z12', time: '10:00-21:00' },
  { id: '574305630', name: 'Z13', time: '00:00-14:00' },
  { id: '496220723', name: 'Z14', time: '12:00-15:30' },
  { id: '643970217', name: 'Z15', time: '08:00-19:00' },
  { id: '688750002', name: 'Z16', time: '11:00-19:30' },
  { id: '530525311', name: 'Z2', time: '00:00-11:30' },
  { id: '529606795', name: 'Z3', time: '14:00-次日01:00' },
  { id: '454741676', name: 'Z4', time: '17:00-次日05:00' },
  { id: '460260615', name: 'Z5', time: '11:00-23:00' },
  { id: '571655256', name: 'Z6', time: '00:00-12:00' },
  { id: '568445061', name: 'Z7', time: '06:30-15:30' },
  { id: '492280066', name: 'Z8', time: '08:00-20:00' },
  { id: '571635271', name: 'Z9', time: '12:00-17:00' },
  { id: '1377401696', name: '上午911', time: '09:00-11:00' },
  { id: '1458256661', name: '下午1418', time: '14:00-18:00' },
  { id: '997125172', name: '两班倒夜班', time: '20:00-次日08:00' },
  { id: '1005150175', name: '两班倒白班', time: '08:00-20:00' },
  { id: '1458356657', name: '中午1214', time: '12:00-14:00' },
  { id: '1183398014', name: '二段', time: '09:00-17:00 18:00-19:00' },
  { id: '1041900201', name: '人事测试', time: '08:30-17:30' },
  { id: '1479355535', name: '佳宇测试加班', time: '14:42-14:45' },
  { id: '1121190180', name: '侯龙龙2', time: '12:00-13:00' },
  { id: '1112115190', name: '侯龙龙3', time: '15:00-16:00' },
  { id: '1457836629', name: '前期', time: '09:00-18:00' },
  { id: '900945386', name: '办公室班次', time: '09:00-18:00' },
  { id: '1162481101', name: '加班打卡', time: '18:00-19:00' },
  { id: '1370450762', name: '友达夜班', time: '20:00-次日08:00' },
  { id: '1364255739', name: '友达白班', time: '08:00-20:00' },
  { id: '1141921331', name: '多次上次班', time: '09:35-11:35 12:38-15:35' },
  { id: '1075922389', name: '��班', time: '12:00-20:00' },
  { id: '1366049806', name: '小组织班次1', time: '09:00-18:00' },
  { id: '1374134726', name: '小组织班次2', time: '09:00-18:00' },
  { id: '1312930549', name: '批量加班测试', time: '09:00-18:00' },
  { id: '1340376416', name: '排班15点30到20', time: '15:30-20:00' },
  { id: '1370371086', name: '早', time: '09:00-13:00' },
  { id: '1370471103', name: '晚', time: '13:00-14:00' },
  { id: '1461751708', name: '晚上2022', time: '20:00-22:00' },
  { id: '1195648422', name: '晚走晚到', time: '09:00-18:00' },
  { id: '1461751699', name: '正常班次', time: '09:00-18:00' },
  { id: '1013515268', name: '测试', time: '10:00-14:00' },
  { id: '1408870549', name: '测试测试', time: '09:00-21:00' },
  { id: '1462315393', name: '测试班次', time: '13:40-13:45' },
  { id: '1271265104', name: '测试班次000010sc', time: '12:00-12:30' },
  { id: '1100550156', name: '测试班次SC001', time: '10:00-18:00' },
  { id: '1350062551', name: '测试班次SC0012', time: '21:00-次日16:00' },
  { id: '1433672393', name: '测试班次SC0013', time: '16:00-23:00' },
  { id: '1101210001', name: '测试班次SC002', time: '11:30-15:30' },
  { id: '1016340038', name: '测试班次SC003', time: '09:00-18:00' },
  { id: '1091275228', name: '测试班次SC004', time: '13:20-13:35' },
  { id: '1100150148', name: '测试班次SC005', time: '17:30-22:00' },
  { id: '1096205247', name: '测试班次SC006', time: '13:30-16:00' },
  { id: '1097165294', name: '测试班次SC008', time: '20:00-次日08:00' },
  { id: '1026760055', name: '测试班次SC009999', time: '01:00-04:00' },
  { id: '1153735738', name: '测试班次SC010', time: '08:00-20:00' },
  { id: '1408760737', name: '测试董', time: '09:00-18:00' },
  { id: '1457791331', name: '班次1', time: '16:00-17:00' },
  { id: '1422497186', name: '班次A', time: '06:00-09:00' },
  { id: '1332960989', name: '班次a18201900', time: '12:25-23:00' },
  { id: '1408206002', name: '班次b', time: '20:00-次日10:12' },
  { id: '1422597219', name: '班次Bb', time: '11:00-14:00' },
  { id: '1418447309', name: '班次C', time: '16:00-19:00' },
  { id: '1224846567', name: '班次范围短', time: '09:00-18:00' },
  { id: '1155447485', name: '白', time: '05:00-12:00' },
  { id: '1103870189', name: '董2', time: '13:00-14:00' },
  { id: '1109335192', name: '董3', time: '15:00-16:00' },
  { id: '1408365858', name: '跨夜班', time: '21:00-次日09:00' },
  { id: '1408455799', name: '跨天', time: '20:00-次日08:00' },
  { id: '1148345958', name: '长白班', time: '09:00-18:00' },
  { id: '822000259', name: '门店班次', time: '08:30-18:00' },
  { id: '1333560953', name: '黄', time: '07:00-18:00' },
  { id: '1479375246', name: '黄黄黄', time: '03:00-10:00' },
  { id: '1156750459', name: '默认', time: '09:00-18:00' },
];

export function SelectShiftModal({ 
  open, 
  onOpenChange, 
  onSelectShift,
  selectedShiftIds,
  singleSelection = false,
  title = '选择班次'
}: SelectShiftModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(selectedShiftIds || []);
  
  // 侧边栏状态
  const [showAddShiftDrawer, setShowAddShiftDrawer] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingShiftId, setEditingShiftId] = useState<string | null>(null);
  const [showMoreSettings, setShowMoreSettings] = useState(false);
  
  // 确认更新弹窗状态
  const [showUpdateConfirmDialog, setShowUpdateConfirmDialog] = useState(false);
  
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
  const [enableRestTime, setEnableRestTime] = useState(true);
  const [flexiblePunch, setFlexiblePunch] = useState(true);
  const [selectedPersons, setSelectedPersons] = useState([
    { id: '6', name: '赵佳宇', avatar: '赵', avatarColor: '#FF6B4A' }
  ]);
  const [allowLateEarlyLeave, setAllowLateEarlyLeave] = useState(false);
  const [lateEarlyMinutes, setLateEarlyMinutes] = useState(false);
  const [overtimeNextDayLate, setOvertimeNextDayLate] = useState(false);
  const [seriousLateEnabled, setSeriousLateEnabled] = useState(false);
  const [seriousLateMinutes, setSeriousLateMinutes] = useState(30);
  const [absentLateEnabled, setAbsentLateEnabled] = useState(false);
  const [absentLateMinutes, setAbsentLateMinutes] = useState(30);
  const [lateEarlyMaxLateMinutes, setLateEarlyMaxLateMinutes] = useState('1小时');
  const [lateEarlyMaxEarlyMinutes, setLateEarlyMaxEarlyMinutes] = useState('1小时');
  const [allowLateEarlyMaxLateMinutes, setAllowLateEarlyMaxLateMinutes] = useState('1小时');
  const [allowLateEarlyMaxEarlyMinutes, setAllowLateEarlyMaxEarlyMinutes] = useState('1小时');
  const [overtimeCalcRule, setOvertimeCalcRule] = useState<'onlyIndoor' | 'both'>('onlyIndoor');
  const [overtimeApplyRule, setOvertimeApplyRule] = useState<'firstLast' | 'all'>('firstLast');
  const [overtimeRules, setOvertimeRules] = useState([
    { lateWorkHours: 3.0, lateArriveHours: 1.0 }
  ]);
  
  // 弹窗和选择器状态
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
  const [restTimePickerAnchor, setRestTimePickerAnchor] = useState<HTMLElement | null>(null);
  const [showRestTimePicker, setShowRestTimePicker] = useState(false);
  const [currentRestTimeType, setCurrentRestTimeType] = useState<'start' | 'end'>('start');
  const [currentRestTimeIndex, setCurrentRestTimeIndex] = useState(0);
  const [showFlexibleConflictDialog, setShowFlexibleConflictDialog] = useState(false);
  const [conflictSource, setConflictSource] = useState<'first' | 'second'>('second');
  const [showLateEarlyTooltip, setShowLateEarlyTooltip] = useState(false);
  
  // 级联选择器状态
  const [showLateEarlyLateTimeCascader, setShowLateEarlyLateTimeCascader] = useState(false);
  const [showLateEarlyEarlyTimeCascader, setShowLateEarlyEarlyTimeCascader] = useState(false);
  const [lateEarlyLateCascaderPosition, setLateEarlyLateCascaderPosition] = useState({ top: 0, left: 0 });
  const [lateEarlyEarlyCascaderPosition, setLateEarlyEarlyCascaderPosition] = useState({ top: 0, left: 0 });
  const lateEarlyLateButtonRef = useRef<HTMLButtonElement>(null);
  const lateEarlyEarlyButtonRef = useRef<HTMLButtonElement>(null);
  const [showAllowLateEarlyLateTimeCascader, setShowAllowLateEarlyLateTimeCascader] = useState(false);
  const [showAllowLateEarlyEarlyTimeCascader, setShowAllowLateEarlyEarlyTimeCascader] = useState(false);
  const [allowLateEarlyLateCascaderPosition, setAllowLateEarlyLateCascaderPosition] = useState({ top: 0, left: 0 });
  const [allowLateEarlyEarlyCascaderPosition, setAllowLateEarlyEarlyCascaderPosition] = useState({ top: 0, left: 0 });
  const allowLateEarlyLateButtonRef = useRef<HTMLButtonElement>(null);
  const allowLateEarlyEarlyButtonRef = useRef<HTMLButtonElement>(null);

  // 计算打卡次数
  const punchCount = workTimes.length * 2;
  const isMultiplePunch = workTimes.length > 1;

  // 过滤班次列表
  const filteredShifts = MOCK_SHIFTS.filter(shift => 
    shift.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConfirm = () => {
    // 显示确认对话框
    setShowUpdateConfirmDialog(true);
  };

  // 确认更新操作
  const handleConfirmUpdate = () => {
    const selectedShifts = MOCK_SHIFTS.filter(s => selectedIds.includes(s.id));
    if (onSelectShift) {
      onSelectShift(selectedShifts);
    }
    setShowUpdateConfirmDialog(false);
    onOpenChange(false);
  };

  const handleCancel = () => {
    setSelectedIds(selectedShiftIds || []);
    onOpenChange(false);
  };

  // 打开新增班次侧边栏
  const handleAddShift = () => {
    setIsEditMode(false);
    setEditingShiftId(null);
    // 重置表单为默认值
    setShiftName('');
    setWorkTimes([{
      startTime: '',
      endTime: '',
      startPunch: true,
      endPunch: true,
      punchRange: {
        start: { beforeMinutes: 30, afterMinutes: 30 },
        end: { beforeMinutes: 30, afterMinutes: 30 }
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

  // 打开编辑班次侧边栏
  const handleEditShift = (shiftId: string) => {
    const shift = MOCK_SHIFTS.find(s => s.id === shiftId);
    if (!shift) return;

    setIsEditMode(true);
    setEditingShiftId(shiftId);
    setShiftName(shift.name);
    // 这里应该从完整的班次数据中加载，暂时使用默认值
    setWorkTimes([{
      startTime: '',
      endTime: '',
      startPunch: true,
      endPunch: true,
      punchRange: {
        start: { beforeMinutes: 30, afterMinutes: 30 },
        end: { beforeMinutes: 30, afterMinutes: 30 }
      }
    }]);
    setRestTimes([{ startTime: '12:00', endTime: '13:00' }]);
    setEnableRestTime(true);
    setFlexiblePunch(true);
    setSelectedPersons([{ id: '6', name: '赵佳宇', avatar: '赵', avatarColor: '#FF6B4A' }]);
    setAllowLateEarlyLeave(false);
    setOvertimeNextDayLate(false);
    setSeriousLateEnabled(false);
    setSeriousLateMinutes(30);
    setAbsentLateEnabled(false);
    setAbsentLateMinutes(30);
    setShowMoreSettings(false);
    setShowAddShiftDrawer(true);
  };

  // 保存班次
  const handleSaveShift = () => {
    // 这里应该保存班次数据
    console.log('保存班次:', { shiftName, workTimes, restTimes });
    setShowAddShiftDrawer(false);
  };

  // 添加上下班时间
  const handleAddWorkTime = () => {
    if (workTimes.length >= 10) return;
    setWorkTimes([...workTimes, {
      startTime: '',
      endTime: '',
      startPunch: true,
      endPunch: true,
      punchRange: {
        start: { beforeMinutes: 30, afterMinutes: 30 },
        end: { beforeMinutes: 30, afterMinutes: 30 }
      }
    }]);
  };

  // 删除上下班时间
  const handleDeleteWorkTime = (index: number) => {
    if (workTimes.length === 1) return;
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
    if (checked && lateEarlyMinutes) {
      setConflictSource('first');
      setShowFlexibleConflictDialog(true);
    } else {
      setAllowLateEarlyLeave(checked);
    }
  };

  // 处理晚到早走几分钟不记为异�����的勾选
  const handleLateEarlyMinutesChange = (checked: boolean) => {
    if (checked && allowLateEarlyLeave) {
      setConflictSource('second');
      setShowFlexibleConflictDialog(true);
    } else {
      setLateEarlyMinutes(checked);
    }
  };

  // 确认开启弹性打卡规则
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

  // 打开晚到时间级联选择器
  const handleOpenLateEarlyLateCascader = () => {
    if (lateEarlyLateButtonRef.current) {
      const rect = lateEarlyLateButtonRef.current.getBoundingClientRect();
      setLateEarlyLateCascaderPosition({
        top: rect.bottom + 4,
        left: rect.left,
      });
      setShowLateEarlyLateTimeCascader(true);
    }
  };

  // 打开早走时间级联选择器
  const handleOpenLateEarlyEarlyCascader = () => {
    if (lateEarlyEarlyButtonRef.current) {
      const rect = lateEarlyEarlyButtonRef.current.getBoundingClientRect();
      setLateEarlyEarlyCascaderPosition({
        top: rect.bottom + 4,
        left: rect.left,
      });
      setShowLateEarlyEarlyTimeCascader(true);
    }
  };

  // 打开"允许晚到晚走、早到早走"部分的晚到时间级联选择器
  const handleOpenAllowLateEarlyLateCascader = () => {
    if (allowLateEarlyLateButtonRef.current) {
      const rect = allowLateEarlyLateButtonRef.current.getBoundingClientRect();
      setAllowLateEarlyLateCascaderPosition({
        top: rect.bottom + 4,
        left: rect.left,
      });
      setShowAllowLateEarlyLateTimeCascader(true);
    }
  };

  // 打开"允许晚到晚走、早到早走"部分的早走时间级联选择器
  const handleOpenAllowLateEarlyEarlyCascader = () => {
    if (allowLateEarlyEarlyButtonRef.current) {
      const rect = allowLateEarlyEarlyButtonRef.current.getBoundingClientRect();
      setAllowLateEarlyEarlyCascaderPosition({
        top: rect.bottom + 4,
        left: rect.left,
      });
      setShowAllowLateEarlyEarlyTimeCascader(true);
    }
  };

  // 打开打卡时段设置弹窗
  const handleOpenPunchTimeSetting = (index: number, type: 'start' | 'end') => {
    setPunchTimeModalIndex(index);
    setPunchTimeModalType(type);
    setShowPunchTimeSettingModal(true);
  };

  // 打开统一打卡时段范围设置
  const handleOpenUnifiedPunchTimeSetting = () => {
    setPunchTimeModalIndex(-1);
    setPunchTimeModalType('start');
    setShowPunchTimeRangeModal(true);
  };

  // 确认打卡时段设置
  const handleConfirmPunchTimeRange = (range: { beforeMinutes: number; afterMinutes: number }) => {
    const newWorkTimes = [...workTimes];
    
    if (punchTimeModalIndex === -1) {
      newWorkTimes.forEach(workTime => {
        workTime.punchRange.start = range;
        workTime.punchRange.end = range;
      });
    } else {
      if (punchTimeModalType === 'start') {
        newWorkTimes[punchTimeModalIndex].punchRange.start = range;
      } else {
        newWorkTimes[punchTimeModalIndex].punchRange.end = range;
      }
    }
    
    setWorkTimes(newWorkTimes);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent 
          className="max-w-[520px] p-0 gap-0"
          overlayClassName="top-[65px]"
          style={{
            width: '520px',
          }}
        >
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription className="sr-only">
            选择考勤组的班次时间
          </DialogDescription>
          
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-base">{title}</h3>
          </div>

          <div className="px-6 pt-[25px] pb-6">
            {/* 操作栏 */}
            <div className="flex items-center justify-between mb-2 -mt-[5px]">
              <div className="relative w-[200px]">
                <Input
                  placeholder="请输入班次名称"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 pr-20 text-sm bg-white rounded-[5px] border border-gray-300"
                />
                <div className="absolute right-0 top-0 h-8 flex items-center">
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="px-2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button className="h-full px-3 border-l border-gray-300 hover:bg-gray-50">
                    <Search className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                className="h-8 text-sm rounded-[5px]"
                onClick={handleAddShift}
              >
                新增班次
              </Button>
            </div>

            {/* 表格 */}
            <div className="rounded overflow-hidden">
              {/* 表头 */}
              <div className="grid grid-cols-[32px_144px_1fr] bg-[#F1F2F3] border-b border-gray-200">
                <div className="h-10 flex items-center justify-center">
                  {!singleSelection && (
                    <Checkbox 
                      checked={filteredShifts.length > 0 && filteredShifts.every(s => selectedIds.includes(s.id))}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          const newIds = Array.from(new Set([...selectedIds, ...filteredShifts.map(s => s.id)]));
                          setSelectedIds(newIds);
                        } else {
                          const filteredIds = new Set(filteredShifts.map(s => s.id));
                          setSelectedIds(selectedIds.filter(id => !filteredIds.has(id)));
                        }
                      }}
                      className="w-4 h-4 border-gray-400 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                    />
                  )}
                </div>
                <div className="h-10 flex items-center px-3 text-sm text-gray-500">
                  班次名称
                </div>
                <div className="h-10 flex items-center px-3 text-sm text-gray-500">
                  考勤时间
                </div>
              </div>

              {/* 表体 */}
              <div className="max-h-[260px] overflow-y-auto">
                {filteredShifts.map((shift) => (
                  <div
                    key={shift.id}
                    className={`grid grid-cols-[32px_144px_1fr] border-b border-gray-200 last:border-b-0 hover:bg-gray-50 ${
                      selectedIds.includes(shift.id) ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="h-12 flex items-center justify-center">
                      <Checkbox
                        checked={selectedIds.includes(shift.id)}
                        onCheckedChange={(checked) => {
                          if (singleSelection) {
                            if (checked) {
                              setSelectedIds([shift.id]);
                            } else {
                              setSelectedIds([]);
                            }
                          } else {
                            if (checked) {
                              setSelectedIds([...selectedIds, shift.id]);
                            } else {
                              setSelectedIds(selectedIds.filter(id => id !== shift.id));
                            }
                          }
                        }}
                        className={`w-4 h-4 border-gray-400 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 ${singleSelection ? 'rounded-full' : ''}`}
                      />
                    </div>
                    <div className="h-12 flex items-center px-3">
                      <span 
                        className="text-sm text-blue-600 hover:underline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditShift(shift.id);
                        }}
                      >
                        {shift.name}
                      </span>
                    </div>
                    <div className="h-12 flex items-center px-3 text-sm text-gray-900">
                      {shift.time}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="flex items-center justify-end gap-2 px-6 border-t border-gray-200 bg-white" style={{ height: '54px' }}>
            <Button
              variant="outline"
              onClick={handleCancel}
              className="h-8"
            >
              取 消
            </Button>
            <Button
              onClick={handleConfirm}
              className="h-8 bg-blue-600 hover:bg-blue-700"
            >
              确 定
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 新增/编辑班次抽屉 */}
      <DrawerSidebar
        title={isEditMode ? "编辑班次" : "新增班次"}
        isOpen={showAddShiftDrawer}
        onClose={() => setShowAddShiftDrawer(false)}
        width="600px"
        topOffset="65px"
        footer={
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setShowAddShiftDrawer(false)}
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
                        style={{
                          backgroundColor: '#F5F5F5',
                          fontSize: '14px',
                          color: '#262626'
                        }}
                      >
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
                          <button
                            className="hover:opacity-80 transition-opacity"
                            onClick={() => handleDeleteWorkTime(index)}
                          >
                            <XCircle className="w-5 h-5" style={{ color: '#FF5219' }} />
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
                      style={{ gap: '24px' }}
                    >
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

                  {/* 展开��子选项 */}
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
                        <span style={{ fontSize: '14px', color: '#8C8C8C' }}>上班晚到几分钟，下班须晚走几分钟</span>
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
                              <span style={{ fontSize: '14px', color: '#262626' }}>每次上下班都��效</span>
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
                        <span style={{ fontSize: '14px', color: '#8C8C8C' }}>晚到{lateEarlyMaxLateMinutes}内不算迟���</span>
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

                    {/* 晚走规则列表 */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {overtimeRules.map((rule, index) => (
                        <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {/* 晚走规则标题 */}
                          <div style={{ fontSize: '14px', color: '#8C8C8C' }}>晚走规则{index + 1}</div>
                          
                          {/* 规则配置行 */}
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

                    {/* 新增晚走晚到按钮 */}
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
                  padding: '8px 12px',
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
              <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
                    <span style={{ fontSize: '14px', color: '#262626' }}>���到</span>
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
      </DrawerSidebar>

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

      {/* 确认更新字段弹窗 */}
      <Dialog open={showUpdateConfirmDialog} onOpenChange={setShowUpdateConfirmDialog}>
        <DialogContent 
          className="p-0 gap-0 border-none shadow-[0_4px_12px_rgba(0,0,0,0.15)] [&>button]:hidden"
          style={{ 
            width: '416px', 
            maxWidth: '416px',
            borderRadius: '10px'
          }}
          overlayClassName="bg-[rgba(140,140,140,0.7)]"
        >
          <DialogTitle className="sr-only">是否更新字段</DialogTitle>
          <DialogDescription className="sr-only">
            该字段被多个报表引用，确认是否更新
          </DialogDescription>

          <div className="flex flex-col justify-between pt-8 px-8 pb-6">
            <div className="flex items-start gap-3 mb-6">
              <span className="shrink-0 text-[#FAAD14]" style={{ width: '22px', height: '22px', display: 'flex', alignItems: 'center' }}>
                <svg viewBox="64 64 896 896" focusable="false" data-icon="exclamation-circle" width="22" height="22" fill="currentColor" aria-hidden="true">
                  <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"></path>
                  <path d="M464 688a48 48 0 1096 0 48 48 0 10-96 0zm24-112h48c4.4 0 8-3.6 8-8V296c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8z"></path>
                </svg>
              </span>
              <div>
                <div style={{ fontSize: '16px', color: '#171A1D', lineHeight: '22px', fontWeight: 600, marginBottom: '8px' }}>
                  是否更新字段
                </div>
                <div style={{ fontSize: '14px', color: '#8C8C8C', lineHeight: '20px' }}>
                  该字段被『加班报表』等46个报表引用,是否确认更新？
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button 
                onClick={() => setShowUpdateConfirmDialog(false)}
                className="flex items-center justify-center transition-colors hover:bg-gray-100"
                style={{ 
                  width: '63px', 
                  height: '32px', 
                  borderRadius: '4px',
                  border: '1px solid #D9D9D9',
                  backgroundColor: '#FFFFFF',
                  fontSize: '14px',
                  color: '#171A1D',
                  cursor: 'pointer'
                }}
              >
                取消
              </button>
              <button 
                onClick={handleConfirmUpdate}
                className="flex items-center justify-center transition-colors hover:opacity-90"
                style={{ 
                  width: '63px', 
                  height: '32px', 
                  borderRadius: '4px',
                  backgroundColor: '#29A2FF',
                  fontSize: '14px',
                  color: '#FFFFFF',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                确定
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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

      {/* 早走时间级联选择器 */}
      {showLateEarlyEarlyTimeCascader && (
        <HourMinuteCascader
          value={lateEarlyMaxEarlyMinutes}
          onChange={(value) => setLateEarlyMaxEarlyMinutes(value)}
          onClose={() => setShowLateEarlyEarlyTimeCascader(false)}
          position={lateEarlyEarlyCascaderPosition}
          buttonRef={lateEarlyEarlyButtonRef}
        />
      )}

      {/* "允许晚到晚走、早到早走"部分的晚到时间级联选择器 */}
      {showAllowLateEarlyLateTimeCascader && (
        <HourMinuteCascader
          value={allowLateEarlyMaxLateMinutes}
          onChange={(value) => setAllowLateEarlyMaxLateMinutes(value)}
          onClose={() => setShowAllowLateEarlyLateTimeCascader(false)}
          position={allowLateEarlyLateCascaderPosition}
          buttonRef={allowLateEarlyLateButtonRef}
        />
      )}

      {/* "允许晚到晚走、早到早走"部分的早走时间级联选择器 */}
      {showAllowLateEarlyEarlyTimeCascader && (
        <HourMinuteCascader
          value={allowLateEarlyMaxEarlyMinutes}
          onChange={(value) => setAllowLateEarlyMaxEarlyMinutes(value)}
          onClose={() => setShowAllowLateEarlyEarlyTimeCascader(false)}
          position={allowLateEarlyEarlyCascaderPosition}
          buttonRef={allowLateEarlyEarlyButtonRef}
        />
      )}
    </>
  );
}
