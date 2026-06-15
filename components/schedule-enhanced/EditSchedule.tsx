import { useState, useRef, useEffect, Fragment } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Calendar, Search, AlertCircle, HelpCircle, Expand, Shrink, CheckCircle, Info, Upload, Download, X } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import * as XLSX from 'xlsx';
import { createPortal } from 'react-dom';
import { DailyScheduleModal } from './DailyScheduleModal';
import { StatsDetailModal } from './StatsDetailModal';
import { EditShiftModal } from './EditShiftModal';
import { ScheduleTrendModal } from './ScheduleTrendModal';
import { MonthPicker } from './shared/MonthPicker';
import { WeekPicker } from './shared/WeekPicker';
import { DatePicker } from './shared/DatePicker';
import { DepartmentPersonSelector, SelectedItem } from './shared/DepartmentPersonSelector';

interface EditScheduleProps {
  onBack?: () => void;
  schedule?: {
    id: number;
    name: string;
    creator: string;
    department: string;
    submitTime: string;
    people: number;
    status: '已发布' | '保存';
    needApproval: string;
    currentApprover: string;
    groupId?: number;
    scheduleData?: Record<string, Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string }>>;
  } | null;
}

export function EditSchedule({ onBack, schedule }: EditScheduleProps = {}) {
  const [selectedGroup, setSelectedGroup] = useState(schedule?.groupId?.toString() || '');
  const [viewType, setViewType] = useState<'day' | 'week' | 'month'>('month');
  const [scheduleType, setScheduleType] = useState<'person' | 'group' | 'shift'>('person');
  const [showUnscheduled, setShowUnscheduled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copyPasteMode] = useState(true); // 默认开启
  const [batchTempScheduleMode, setBatchTempScheduleMode] = useState(false); // 批量临时排班模式
  const [selectedBatchShift, setSelectedBatchShift] = useState<{ name: string; time: string; restTime: string; color: string; backgroundColor: string } | null>(null); // 选中的批量排班班次
  const [showRulesTooltip, setShowRulesTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const helpButtonRef = useRef<HTMLButtonElement>(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ staffId: number | string; date: number; month?: number } | null>(null);
  const [triggerElement, setTriggerElement] = useState<HTMLElement | null>(null);
  // 存储排班数据：{ staffId-date: [{ shiftId, shiftName, color, backgroundColor }] }
  const [scheduleData, setScheduleData] = useState<Record<string, Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string; time?: string; restTime?: string }>>>(schedule?.scheduleData || {});
  // 存储已保存的排班数据（用于对比是否有变化）
  const [savedScheduleData, setSavedScheduleData] = useState<Record<string, Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string; time?: string; restTime?: string }>>>(schedule?.scheduleData || {});
  // 未保存更改的单元格集合
  const [unsavedCells, setUnsavedCells] = useState<Set<string>>(new Set());
  
  // SaveType: 0-未编辑状态, 1-已编辑未保存, 2-已保存未发布, 3-已保存已发布
  const [saveType, setSaveType] = useState(0);
  
  // 存储已保存的日维度排班数据（用于对比是否有变化）
  const [savedHourRanges, setSavedHourRanges] = useState<Array<{staffId: number; startDay: number; startHour: number; startHalf: number; endDay: number; endHour: number; endHalf: number}>>([]);
  
  // 按班次排班数据：{ shiftName-date: { staffIds: number[], count: number } }
  const [shiftScheduleData, setShiftScheduleData] = useState<Record<string, { staffIds: number[]; count: number }>>({
    // 测试数据：测试班次SC010在12月2日有3人
    '测试班次SC010-12-2': { staffIds: [1, 2, 3], count: 3 },
    '测试班次SC010-12-3': { staffIds: [1], count: 1 },
  });
  // 统计详情弹窗状态
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [statsModalData, setStatsModalData] = useState<{ type: 'rest' | 'unscheduled' | 'scheduled'; date: number; hour?: number; half?: number } | null>(null);
  const [statsTriggerElement, setStatsTriggerElement] = useState<HTMLElement | null>(null);
  // 编辑班次弹窗状态
  const [showEditShiftModal, setShowEditShiftModal] = useState(false);
  // 趋势图弹窗状态
  const [showTrendModal, setShowTrendModal] = useState(false);
  const [editShiftData, setEditShiftData] = useState<{ startDay: number; startHour: number; startHalf: number; endDay: number; endHour: number; endHalf: number; rangeIndex: number } | null>(null);
  // 班次说明侧边栏状态
  const [showShiftSidebar, setShowShiftSidebar] = useState(false);
  // 当前选中的月份
  const [selectedDate, setSelectedDate] = useState('2025-12-01');
  // 班组展开状态（按班组时使用）
  const [expandedTeams, setExpandedTeams] = useState<Set<number>>(new Set());
  // 搜索关键字
  const [searchKeyword, setSearchKeyword] = useState('');
  
  // 复制粘贴相关状态
  const [copiedScheduleData, setCopiedScheduleData] = useState<Array<Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string; time?: string; restTime?: string }>> | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ staffId: number | string; date: number; month?: number } | null>(null);
  
  // 多单元格选择状态（用于拖拽粘贴）
  const [selectedCells, setSelectedCells] = useState<Array<{ staffId: number | string; date: number; month?: number }>>([]);
  const [isDraggingFillHandle, setIsDraggingFillHandle] = useState(false);
  const [fillHandleStart, setFillHandleStart] = useState<{ staffId: number | string; date: number; month?: number } | null>(null);

  // 日维度半小时拖动选择相关状态（支持跨���：今天+明天，精度：半小时）
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ day: number; hour: number; half: number } | null>(null);
  const [dragEnd, setDragEnd] = useState<{ day: number; hour: number; half: number } | null>(null);
  const [dragStaffId, setDragStaffId] = useState<number | null>(null);
  const [selectedHourRanges, setSelectedHourRanges] = useState<Array<{staffId: number; startDay: number; startHour: number; startHalf: number; endDay: number; endHour: number; endHalf: number}>>([]);

  // 右键菜单状态
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    rangeIndex: number;
  } | null>(null);

  // 重叠确认弹窗状态
  const [overlapConfirmDialog, setOverlapConfirmDialog] = useState<{
    visible: boolean;
    overlappedRangeIndex: number;
    newRange: {staffId: number; startDay: number; startHour: number; startHalf: number; endDay: number; endHour: number; endHalf: number};
  } | null>(null);

  // 班次tooltip状态
  const [shiftTooltip, setShiftTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    shiftName: string;
    time: string;
    restTime: string;
  } | null>(null);

  // 选择部门与人员弹窗状态
  const [showDeptPersonSelector, setShowDeptPersonSelector] = useState(false);
  const [selectedDeptPersons, setSelectedDeptPersons] = useState<SelectedItem[]>([]);

  // 初始化模拟数据
  // 初始化默认选中考勤组4
  useEffect(() => {
    if (!schedule?.groupId && !selectedGroup) {
      setSelectedGroup('4');
    }
  }, []);

  // 监听scheduleData变化，更新SaveType和unsavedCells
  useEffect(() => {
    // 比较scheduleData和savedScheduleData，找出变化的单元格
    const changedCells = new Set<string>();
    
    // 检查新增或修改的单元格
    Object.keys(scheduleData).forEach(key => {
      const currentData = JSON.stringify(scheduleData[key]);
      const savedData = JSON.stringify(savedScheduleData[key] || []);
      if (currentData !== savedData) {
        changedCells.add(key);
      }
    });
    
    // 检查删除的单元格
    Object.keys(savedScheduleData).forEach(key => {
      if (!scheduleData[key] || scheduleData[key].length === 0) {
        if (savedScheduleData[key] && savedScheduleData[key].length > 0) {
          changedCells.add(key);
        }
      }
    });
    
    setUnsavedCells(changedCells);
    
    // 如果有未保存的更改，设置SaveType为1
    if (changedCells.size > 0 && saveType === 0) {
      setSaveType(1);
    }
  }, [scheduleData, savedScheduleData, saveType]);

  // 监听selectedHourRanges变化（日维度排班），更新SaveType
  useEffect(() => {
    // 比较selectedHourRanges和savedHourRanges
    const currentRanges = JSON.stringify(selectedHourRanges);
    const savedRanges = JSON.stringify(savedHourRanges);
    
    if (currentRanges !== savedRanges && selectedHourRanges.length > 0) {
      // 有未保存的日维度排班更改
      if (saveType === 0) {
        setSaveType(1);
      }
    }
  }, [selectedHourRanges, savedHourRanges, saveType]);

  // 处理视图类型切换
  const handleViewTypeChange = (newViewType: 'day' | 'week' | 'month') => {
    setViewType(newViewType);
    
    // 根据新的视图类型更新日期格式
    if (newViewType === 'day') {
      // 日维度：2025-12-15
      setSelectedDate('2025-12-15');
    } else if (newViewType === 'week') {
      // 周维度：2025-50 (年-周数)
      setSelectedDate('2025-50');
    } else {
      // 月维度：2025-12-01
      setSelectedDate('2025-12-01');
    }
  };

  // 更新 tooltip 位置
  useEffect(() => {
    if (showRulesTooltip && helpButtonRef.current) {
      const rect = helpButtonRef.current.getBoundingClientRect();
      setTooltipPosition({
        top: rect.bottom + window.scrollY + 8,
        left: rect.left + window.scrollX
      });
    }
  }, [showRulesTooltip]);

  // 监听键盘事件，实现复制粘贴功能
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 只在月维度和周维度，且按人员或班组模式下生效
      if (viewType === 'day' || (scheduleType !== 'person' && scheduleType !== 'group')) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const isCtrlOrCmd = isMac ? e.metaKey : e.ctrlKey;

      // 复制功能 (Cmd+C / Ctrl+C)
      if (isCtrlOrCmd && e.key === 'c') {
        e.preventDefault();
        
        // 如果有选中的多个单元格，复制所有选中单元格的数据；否则复制hoveredCell
        const sourceCells = selectedCells.length > 0 ? selectedCells : (hoveredCell ? [hoveredCell] : []);
        
        if (sourceCells.length === 0) return;
        
        // 按顺序收集所有源单元格的数据
        const copiedData: Array<Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string; time?: string; restTime?: string }>> = [];
        
        sourceCells.forEach(cell => {
          const cellKey = cell.month 
            ? `${cell.staffId}-${cell.month}-${cell.date}`
            : `${cell.staffId}-${cell.date}`;
          const cellData = scheduleData[cellKey];
          
          // 即使没有数据也要push空数组，保持顺序（空格也作为一个有效内容）
          copiedData.push(cellData && cellData.length > 0 ? cellData : []);
        });
        
        // 空格（未排班）也被认为是一个内容，所以不再过滤空数组
        if (copiedData.length > 0) {
          setCopiedScheduleData(copiedData);
          toast('排班已复制', {
            icon: (
              <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: '#52C41A' }}>
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            ),
            style: {
              height: '42px',
              minHeight: '42px',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              width: 'fit-content',
            }
          });
        }
      }

      // 粘贴功能 (Cmd+V / Ctrl+V)
      if (isCtrlOrCmd && e.key === 'v' && copiedScheduleData) {
        e.preventDefault();
        
        // 如果有多个选中的单元格，批量粘贴；否则粘贴到hoveredCell
        const targetCells = selectedCells.length > 0 ? selectedCells : (hoveredCell ? [hoveredCell] : []);
        
        if (targetCells.length === 0) return;
        
        const sourceLength = copiedScheduleData.length;
        const targetLength = targetCells.length;
        
        // 获取当前月份的最大天数（用于目标=1时的边界检查）
        const currentDate = new Date(selectedDate);
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        // 批量粘贴排班数据（支持循环粘贴和连续粘贴）
        setScheduleData(prev => {
          const newData = { ...prev };
          
          if (targetLength === 1) {
            // 目标只有1个单元格：从该单元格开始往后连续粘贴所有复制的班次
            const startCell = targetCells[0];
            
            copiedScheduleData.forEach((shiftData, index) => {
              const targetDate = startCell.date + index;
              
              // 检查是否超出月份范围，超出则截断
              if (targetDate <= daysInMonth) {
                const cellKey = startCell.month 
                  ? `${startCell.staffId}-${startCell.month}-${targetDate}`
                  : `${startCell.staffId}-${targetDate}`;
                newData[cellKey] = shiftData;
              }
            });
          } else if (targetLength < sourceLength) {
            // 1 < 目标 < 源：从开头粘贴，截断结尾
            // 例如：复制a、b、c，粘贴到2个单元格 → 第1个粘贴a，第2个粘贴b
            targetCells.forEach((cell, index) => {
              const cellKey = cell.month 
                ? `${cell.staffId}-${cell.month}-${cell.date}`
                : `${cell.staffId}-${cell.date}`;
              newData[cellKey] = copiedScheduleData[index];
            });
          } else {
            // 目标 >= 源：循环粘贴
            // 例如：源有3个，目标有7个，则粘贴顺序为 0,1,2,0,1,2,0
            targetCells.forEach((cell, index) => {
              const cellKey = cell.month 
                ? `${cell.staffId}-${cell.month}-${cell.date}`
                : `${cell.staffId}-${cell.date}`;
              
              const sourceIndex = index % sourceLength;
              newData[cellKey] = copiedScheduleData[sourceIndex];
            });
          }
          
          return newData;
        });
        
        toast('排班粘贴成功', {
          icon: (
            <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: '#52C41A' }}>
              <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          ),
          style: {
            height: '42px',
            minHeight: '42px',
            padding: '0 12px',
            display: 'flex',
            alignItems: 'center',
            width: 'fit-content',
          }
        });
        
        // 清空选中的单元格
        setSelectedCells([]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewType, scheduleType, hoveredCell, copiedScheduleData, scheduleData, selectedCells]);

  // 考勤组数据（与考勤组管理保持一致）
  const attendanceGroups = [
    {
      id: 1,
      name: '办公室打卡门考勤组',
      count: '0人',
      type: '排班制',
    },
    {
      id: 2,
      name: '假期工作组的测试',
      count: '1人',
      type: '固定班',
    },
    {
      id: 3,
      name: '人事',
      count: '2人',
      type: '排班制',
    },
    {
      id: 4,
      name: '运营测试',
      count: '5人',
      type: '排班制',
    },
    {
      id: 5,
      name: 'pass考勤组',
      count: '0人',
      type: '固定班制',
    },
    {
      id: 6,
      name: '刘骏霖',
      count: '1人',
      type: '排班制',
    },
    {
      id: 7,
      name: '789',
      count: '0人',
      type: '固定班制',
    },
    {
      id: 8,
      name: '排班组-本排班一卡',
      count: '0人',
      type: '排班制',
    },
  ];

  // 班次数据（根据考勤组关联）
  const shiftsData: Record<number, Array<{
    name: string;
    time: string;
    restTime: string;
    color: string;
    backgroundColor: string;
  }>> = {
    // 办公室打卡门考勤组的班次
    1: [
      { name: '测试班次SC009[工]', time: '01:00-03:00', restTime: '', color: 'rgb(0, 104, 251)', backgroundColor: 'rgba(0, 104, 251, 0.12)' },
      { name: '黄[休]', time: '07:00-18:00', restTime: '', color: 'rgb(0, 184, 83)', backgroundColor: 'rgba(0, 184, 83, 0.12)' },
      { name: '测试班次SC010[通]', time: '08:00-20:00', restTime: '12:00-13:00', color: 'rgb(253, 137, 44)', backgroundColor: 'rgba(253, 137, 44, 0.12)' },
      { name: '测试班次SC003[工]', time: '09:00-18:00', restTime: '12:00-13:00', color: 'rgb(182, 55, 255)', backgroundColor: 'rgba(182, 55, 255, 0.12)' },
      { name: '测试班次SC001[休]', time: '10:00-18:00', restTime: '', color: 'rgb(253, 190, 44)', backgroundColor: 'rgba(253, 190, 44, 0.12)' },
      { name: '测试班次SC002[通]', time: '11:30-15:30', restTime: '', color: 'rgb(78, 78, 236)', backgroundColor: 'rgba(78, 78, 236, 0.12)' },
      { name: '测试班次000010sc[工]', time: '12:00-12:30', restTime: '', color: 'rgb(255, 101, 101)', backgroundColor: 'rgba(255, 101, 101, 0.12)' },
      { name: '班次a18201900[休]', time: '12:25-23:00', restTime: '', color: 'rgb(30, 171, 200)', backgroundColor: 'rgba(30, 171, 200, 0.12)' },
      { name: '测试班次SC004[通]', time: '13:20-13:35', restTime: '', color: 'rgb(255, 71, 212)', backgroundColor: 'rgba(255, 71, 212, 0.12)' },
      { name: '测试班次SC006[工]', time: '13:30-16:00', restTime: '', color: 'rgb(0, 104, 251)', backgroundColor: 'rgba(0, 104, 251, 0.12)' },
      { name: '测试班次[休]', time: '13:40-13:45', restTime: '', color: 'rgb(0, 184, 83)', backgroundColor: 'rgba(0, 184, 83, 0.12)' },
      { name: '11111[通]', time: '13:40-18:00', restTime: '', color: 'rgb(253, 137, 44)', backgroundColor: 'rgba(253, 137, 44, 0.12)' },
      { name: '测试班次SC0013[工]', time: '16:00-23:00', restTime: '', color: 'rgb(182, 55, 255)', backgroundColor: 'rgba(182, 55, 255, 0.12)' },
      { name: '测试班次SC005[休]', time: '17:30-22:00', restTime: '', color: 'rgb(253, 190, 44)', backgroundColor: 'rgba(253, 190, 44, 0.12)' },
      { name: '测试班次SC008[通]', time: '20:00-次日08:00', restTime: '', color: 'rgb(78, 78, 236)', backgroundColor: 'rgba(78, 78, 236, 0.12)' },
      { name: '班次b[工]', time: '20:00-次日10:12', restTime: '', color: 'rgb(255, 101, 101)', backgroundColor: 'rgba(255, 101, 101, 0.12)' },
      { name: '测试班次SC0012[休]', time: '21:00-次日16:00', restTime: '', color: 'rgb(30, 171, 200)', backgroundColor: 'rgba(30, 171, 200, 0.12)' },
      { name: '休息[通]', time: '', restTime: '', color: 'rgba(23, 26, 29, 0.6)', backgroundColor: 'rgb(233, 235, 237)' },
      { name: '休息[工]', time: '', restTime: '', color: 'rgba(23, 26, 29, 0.6)', backgroundColor: 'rgb(233, 235, 237)' },
      { name: '休息[休]', time: '', restTime: '', color: 'rgba(23, 26, 29, 0.6)', backgroundColor: 'rgb(233, 235, 237)' },
    ],
    // 其他考勤组可以置不同的班次
    3: [
      { name: '早班', time: '08:00-16:00', restTime: '12:00-13:00', color: 'rgb(0, 104, 251)', backgroundColor: 'rgba(0, 104, 251, 0.12)' },
      { name: '晚班', time: '16:00-24:00', restTime: '20:00-21:00', color: 'rgb(0, 184, 83)', backgroundColor: 'rgba(0, 184, 83, 0.12)' },
      { name: '休息', time: '', restTime: '', color: 'rgba(23, 26, 29, 0.6)', backgroundColor: 'rgb(233, 235, 237)' },
    ],
    4: [
      { name: '白班', time: '09:00-18:00', restTime: '12:00-13:00', color: 'rgb(0, 104, 251)', backgroundColor: 'rgba(0, 104, 251, 0.12)' },
      { name: '中班', time: '13:00-22:00', restTime: '17:00-18:00', color: 'rgb(253, 137, 44)', backgroundColor: 'rgba(253, 137, 44, 0.12)' },
      { name: '夜班', time: '22:00-次日06:00', restTime: '', color: 'rgb(182, 55, 255)', backgroundColor: 'rgba(182, 55, 255, 0.12)' },
      { name: '休息', time: '', restTime: '', color: 'rgba(23, 26, 29, 0.6)', backgroundColor: 'rgb(233, 235, 237)' },
    ],
  };

  // 获取当前选中考勤组的班次列表
  const getCurrentShifts = () => {
    if (!selectedGroup) return [];
    const groupId = parseInt(selectedGroup);
    const shifts = shiftsData[groupId] || [];
    
    // 将3个休息班次置于最前面（用于排班弹窗）
    const restShifts = shifts.filter(s => s.name.startsWith('休息'));
    const otherShifts = shifts.filter(s => !s.name.startsWith('休息'));
    
    return [...restShifts, ...otherShifts];
  };

  // 获取班次列表用于班次说明侧边栏（保持原有顺序，休息班次在后面）
  const getShiftsForSidebar = () => {
    if (!selectedGroup) return [];
    const groupId = parseInt(selectedGroup);
    return shiftsData[groupId] || [];
  };

  // 根据班次名称获取完整的班次信息
  const getShiftFullInfo = (shiftName: string) => {
    if (!selectedGroup) return null;
    const groupId = parseInt(selectedGroup);
    const shifts = shiftsData[groupId] || [];
    return shifts.find(s => s.name === shiftName);
  };

  // 生成班次tooltip内容（班次名称、班次时间、休息时间）
  const getShiftTooltip = (shiftName: string) => {
    if (shiftName === 'rest' || shiftName.startsWith('休息')) return shiftName;
    const shiftInfo = getShiftFullInfo(shiftName);
    if (!shiftInfo) return shiftName;
    
    const parts = [shiftInfo.name];
    if (shiftInfo.time) {
      parts.push(`班次时间：${shiftInfo.time}`);
    }
    if (shiftInfo.restTime) {
      parts.push(`休息时间：${shiftInfo.restTime}`);
    }
    return parts.join('\n');
  };

  // 计算字符串的显示宽度（汉字算2，英文数字算1）
  const getDisplayWidth = (str: string) => {
    let width = 0;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      // 判断是否为汉字（简单判断：Unicode范围）
      if (code >= 0x4E00 && code <= 0x9FFF) {
        width += 2;
      } else {
        width += 1;
      }
    }
    return width;
  };

  // 截断字符串到指定显示宽度
  const truncateByWidth = (str: string, maxWidth: number) => {
    let width = 0;
    let result = '';
    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      const code = str.charCodeAt(i);
      const charWidth = (code >= 0x4E00 && code <= 0x9FFF) ? 2 : 1;
      if (width + charWidth <= maxWidth) {
        result += char;
        width += charWidth;
      } else {
        break;
      }
    }
    return result;
  };

  // 渲染月维度的班次名称（单个班次：最多4个汉字/8个英文数字，最多2行）
  const renderMonthShiftName = (shiftName: string) => {
    const totalWidth = getDisplayWidth(shiftName);
    
    if (totalWidth <= 4) {
      // 一行显示
      return <div className="leading-tight text-[11px]">{shiftName}</div>;
    } else {
      // 分两行显示，每行最多宽度4
      const line1 = truncateByWidth(shiftName, 4);
      const remaining = shiftName.slice(line1.length);
      const line2 = truncateByWidth(remaining, 4);
      return (
        <div className="leading-tight text-[11px]">
          {line1}
          <br />
          {line2}
        </div>
      );
    }
  };

  // 渲染多个班次时的班次名称（最多2个汉字/4个英文数字，1行）
  const renderMultipleShiftName = (shiftName: string) => {
    return truncateByWidth(shiftName, 4);
  };

  // 渲染周维度的班次名称（自适应单元格宽度，超出省略）
  const renderWeekShiftName = (shiftName: string) => {
    return (
      <div className="leading-tight text-xs truncate w-full px-1">
        {shiftName}
      </div>
    );
  };

  // 显示班次tooltip
  const showShiftTooltip = (e: React.MouseEvent<HTMLDivElement>, shiftName: string, time?: string, restTime?: string) => {
    e.stopPropagation(); // 阻止事件冒泡
    
    if (shiftName === 'rest' || shiftName.startsWith('休息')) {
      setShiftTooltip({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        shiftName: shiftName,
        time: '',
        restTime: '',
      });
      return;
    }
    
    // 优先使用传入的时间信息
    if (time !== undefined && restTime !== undefined) {
      setShiftTooltip({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        shiftName: shiftName,
        time: time,
        restTime: restTime,
      });
      return;
    }
    
    // 否则从shiftsData中查找
    const shiftInfo = getShiftFullInfo(shiftName);
    if (shiftInfo) {
      setShiftTooltip({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        shiftName: shiftInfo.name,
        time: shiftInfo.time,
        restTime: shiftInfo.restTime,
      });
    } else {
      // 如果找不到班次信息，也显示基本信息
      setShiftTooltip({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        shiftName: shiftName,
        time: '',
        restTime: '',
      });
    }
  };

  // 隐藏班次tooltip
  const hideShiftTooltip = () => {
    setShiftTooltip(null);
  };

  // 显示请假tooltip（只显示请假信息，不显示班次时间）
  const showLeaveTooltip = (e: React.MouseEvent<HTMLDivElement>, leaveInfo: string) => {
    e.stopPropagation();
    setShiftTooltip({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      shiftName: leaveInfo,
      time: '--',
      restTime: '--',
    });
  };

  // 从cellData显示班次tooltip（包含完整信息）
  const showCellShiftTooltip = (e: React.MouseEvent<HTMLDivElement>, shift: { shiftId: string; shiftName: string; time?: string; restTime?: string }) => {
    if (shift.shiftId === 'rest') {
      showShiftTooltip(e, '休息');
    } else {
      showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime);
    }
  };

  // 月份切换功能
  const handlePreviousMonth = () => {
    const date = new Date(selectedDate);
    date.setMonth(date.getMonth() - 1);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const handleNextMonth = () => {
    const date = new Date(selectedDate);
    date.setMonth(date.getMonth() + 1);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  // 获取年月显示文本
  const getYearMonthText = () => {
    const date = new Date(selectedDate);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
  };

  // 获取月份显示（用于表头第一天显示月份）
  const getMonthDisplay = () => {
    const date = new Date(selectedDate);
    return `${date.getMonth() + 1}月`;
  };

  // 复制上月排班
  const handleCopyLastMonthSchedule = () => {
    if (!selectedGroup) return;
    
    // 获取当前选中的考勤组
    const groupId = parseInt(selectedGroup);
    
    // 获取当前月份的天数
    const date = new Date(selectedDate);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const daysInMonth = new Date(year, month, 0).getDate();
    
    // 根据排班类型生成不同的数据
    if (scheduleType === 'shift') {
      // 按班次排班：为每个班次的每一天随机分配人数
      const newShiftScheduleData: Record<string, { staffIds: number[]; count: number }> = {};
      
      // 获取当前选中考勤组的班次
      const currentShifts = shiftsData[groupId] || [];
      // 过滤掉"休息"班次
      const activeShifts = currentShifts.filter(shift => !shift.name.startsWith('休息'));
      
      if (activeShifts.length === 0) return;
      
      activeShifts.forEach(shift => {
        for (let day = 1; day <= daysInMonth; day++) {
          const key = `${shift.name}-${month}-${day}`;
          // 随机生成0-5人
          const count = Math.floor(Math.random() * 6);
          const staffIds = count > 0 ? Array.from({ length: count }, (_, i) => i + 1) : [];
          newShiftScheduleData[key] = { staffIds, count };
        }
      });
      
      setShiftScheduleData(newShiftScheduleData);
      setSaveType(1); // 标记为已编辑未保存
    } else {
      // 按人员或按班组排班：为每个人员的每一天随机分配班次
      const newScheduleData: Record<string, Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string }>> = {};
      
      // 获取当前选中考勤组的班次
      const currentShifts = shiftsData[groupId] || [];
      // 过滤掉"休息"班次
      const activeShifts = currentShifts.filter(shift => !shift.name.startsWith('休息'));
      
      if (activeShifts.length === 0) return;
      
      // 这个函数将在后面定义 staffSchedules 之后调用，所以我们需要从后面获取数据
      // 临时方案：使用一个简单的员工列表生成逻辑
      const tempStaffList = staffSchedules.filter(staff => staff.groupId === groupId);
      
      tempStaffList.forEach(staff => {
        for (let day = 1; day <= daysInMonth; day++) {
          const key = `${staff.id}-${day}`;
          // 70%的概率分配班次，30%的概率不分配（休息）
          if (Math.random() > 0.3) {
            // 随机选择一个班次
            const randomShift = activeShifts[Math.floor(Math.random() * activeShifts.length)];
            newScheduleData[key] = [{
              shiftId: randomShift.name,
              shiftName: randomShift.name,
              color: randomShift.color,
              backgroundColor: randomShift.backgroundColor
            }];
          }
        }
      });
      
      setScheduleData(newScheduleData);
      setSaveType(1); // 标记为已编辑未保存
    }
  };

  // 人员排班数据（每个人员关联到考勤组）
  const staffSchedules = [
    // 办公室打卡门考勤组 (6人)
    {
      id: 1,
      name: '张明',
      groupId: 1,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 2,
      name: '李娜',
      groupId: 1,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 3,
      name: '王磊',
      groupId: 1,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 4,
      name: '陈雪',
      groupId: 1,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 5,
      name: '杨帆',
      groupId: 1,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 6,
      name: '赵琳',
      groupId: 1,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    
    // 假期工作组的测试 (2人)
    {
      id: 7,
      name: '李强',
      groupId: 2,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 8,
      name: '王静',
      groupId: 2,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    
    // 人事 (3人)
    {
      id: 9,
      name: '刘洋',
      groupId: 3,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 10,
      name: '张敏',
      groupId: 3,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 11,
      name: '陈浩',
      groupId: 3,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    
    // 运营测试 (7人)
    {
      id: 12,
      name: '刘芳',
      groupId: 4,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 13,
      name: '赵军',
      groupId: 4,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 14,
      name: '杨婷',
      groupId: 4,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 15,
      name: '周伟',
      groupId: 4,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 16,
      name: '周雨',
      groupId: 4,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 17,
      name: '吴',
      groupId: 4,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 18,
      name: '吴倩',
      groupId: 4,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    
    // pass考勤组 (4人)
    {
      id: 19,
      name: '郑超',
      groupId: 5,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 20,
      name: '郑悦',
      groupId: 5,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 21,
      name: '孙���',
      groupId: 5,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 22,
      name: '孙梅',
      groupId: 5,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    
    // 刘骏霖 (2人)
    {
      id: 23,
      name: '钱峰',
      groupId: 6,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 24,
      name: '��莉',
      groupId: 6,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    
    // 789 (3人)
    {
      id: 25,
      name: '冯杰',
      groupId: 7,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 26,
      name: '冯莹',
      groupId: 7,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 27,
      name: '韩东',
      groupId: 7,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    
    // 组-本排班一卡 (3人)
    {
      id: 28,
      name: '韩悦',
      groupId: 8,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 29,
      name: '朱亮',
      groupId: 8,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
    {
      id: 30,
      name: '朱琳',
      groupId: 8,
      comprehensiveWorkingHours: '否',
      scheduledHours: 0,
      maxHours: 0,
    },
  ];

  // 班组数据（用于按班组排班）
  const teamData = [
    {
      id: 1,
      name: '测试排班报表',
      groupId: 1,
      members: [1, 2] // 成员id列表
    },
    {
      id: 2,
      name: '运营班组',
      groupId: 4,
      members: [1, 2, 3, 4, 5] // 包含所有考勤组4的成员
    },
  ];

  // 根据选择的考勤组筛选人员
  const filteredStaff = selectedGroup
    ? staffSchedules.filter(staff => staff.groupId === parseInt(selectedGroup))
    : [];

  // 根据搜索关键字进一步筛选人员（第一步筛选）
  const searchFilteredStaff = searchKeyword
    ? filteredStaff.filter(staff => staff.name.includes(searchKeyword))
    : filteredStaff;

  // 根据选择的考勤组筛选班组
  const filteredTeams = selectedGroup
    ? teamData.filter(team => team.groupId === parseInt(selectedGroup))
    : [];

  // 切换班组展开/收起状态
  const toggleTeamExpand = (teamId: number) => {
    setExpandedTeams(prev => {
      const newSet = new Set(prev);
      if (newSet.has(teamId)) {
        newSet.delete(teamId);
      } else {
        newSet.add(teamId);
      }
      return newSet;
    });
  };

  // 生成12月份的日期
  const generateDates = () => {
    const dates = [];
    const date = new Date(selectedDate);
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekday = ['一', '二', '三', '四', '五', '六', '日'];
    
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month, day);
      const dayOfWeek = weekday[currentDate.getDay() === 0 ? 6 : currentDate.getDay() - 1];
      const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
      dates.push({ day, dayOfWeek, isWeekend });
    }
    return dates;
  };

  // 生成半小时列表（用于日维度）：今天0-23点，明天0-23点，每小时拆分为2个半小时
  const generateHalfHours = () => {
    const halfHours = [];
    // 今天：0-23点，每小时2个半小时格子 (day=0)
    for (let hour = 0; hour <= 23; hour++) {
      halfHours.push({ day: 0, hour, half: 0, label: `${hour}:00` });
      halfHours.push({ day: 0, hour, half: 1, label: `${hour}:30` });
    }
    // 明天：0-23点，每小时2个半小时格子 (day=1)
    for (let hour = 0; hour <= 23; hour++) {
      halfHours.push({ day: 1, hour, half: 0, label: `${hour}:00` });
      halfHours.push({ day: 1, hour, half: 1, label: `${hour}:30` });
    }
    return halfHours;
  };

  // 生成一周的日期列表（用于周维度）
  const generateWeekDates = () => {
    const weekDates = [];
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    
    if (viewType === 'week' && selectedDate.includes('-')) {
      // 格式: '2025-50' (年-周数)
      const [yearStr, weekStr] = selectedDate.split('-');
      const year = parseInt(yearStr);
      const week = parseInt(weekStr);
      
      // 计算该周的第一天（周一）
      const firstDayOfYear = new Date(year, 0, 1);
      const daysToMonday = (firstDayOfYear.getDay() === 0 ? -6 : 1) - firstDayOfYear.getDay();
      const firstMonday = new Date(year, 0, 1 + daysToMonday);
      const targetMonday = new Date(firstMonday.getTime() + (week - 1) * 7 * 24 * 60 * 60 * 1000);
      
      // 生成周一到周日的7天
      for (let i = 0; i < 7; i++) {
        const currentDate = new Date(targetMonday.getTime() + i * 24 * 60 * 60 * 1000);
        const month = currentDate.getMonth() + 1;
        const day = currentDate.getDate();
        const dayOfWeek = weekdays[currentDate.getDay()];
        const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
        
        weekDates.push({
          date: currentDate,
          month,
          day,
          dayOfWeek,
          isWeekend,
          displayText: `${dayOfWeek} ${month}/${day.toString().padStart(2, '0')}`
        });
      }
    } else {
      // 如果格式不对，默认使用当前周
      const today = new Date();
      const dayOfWeek = today.getDay();
      const monday = new Date(today);
      monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
      
      for (let i = 0; i < 7; i++) {
        const currentDate = new Date(monday.getTime() + i * 24 * 60 * 60 * 1000);
        const month = currentDate.getMonth() + 1;
        const day = currentDate.getDate();
        const dayOfWeekName = weekdays[currentDate.getDay()];
        const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
        
        weekDates.push({
          date: currentDate,
          month,
          day,
          dayOfWeek: dayOfWeekName,
          isWeekend,
          displayText: `${dayOfWeekName} ${month}/${day.toString().padStart(2, '0')}`
        });
      }
    }
    
    return weekDates;
  };

  const dates = generateDates();
  const halfHours = generateHalfHours();
  const weekDates = generateWeekDates();
  
  // 判断员工是否未排班（在当前维度下没有任何班次数据）
  const isStaffUnscheduled = (staffId: number) => {
    if (viewType === 'day') {
      // 日维度：检查该员工是否有任何selectedHourRanges数据
      return !selectedHourRanges.some(range => range.staffId === staffId);
    } else if (viewType === 'week') {
      // 周维度：检查该员工在本周所有日期是否有班次数据
      return weekDates.every(dateItem => {
        const cellKey = `${staffId}-${dateItem.month}-${dateItem.day}`;
        const cellData = scheduleData[cellKey];
        return !cellData || cellData.length === 0;
      });
    } else {
      // 月维度：检查该员工在本月所有日期是否有班次数据
      return dates.every(dateObj => {
        const cellKey = `${staffId}-${dateObj.day}`;
        const cellData = scheduleData[cellKey];
        return !cellData || cellData.length === 0;
      });
    }
  };

  // 根据"查看未排班人员"复选框筛选（第二步筛选）
  const displayedStaff = showUnscheduled
    ? searchFilteredStaff.filter(staff => isStaffUnscheduled(staff.id))
    : searchFilteredStaff;
  
  // 生成整小时列表（用于下方统计表）：今天0-23点，明天0-23点
  const generateFullHours = () => {
    const hours = [];
    // 今天：0-23点 (day=0)
    for (let hour = 0; hour <= 23; hour++) {
      hours.push({ day: 0, hour, label: `${hour}点` });
    }
    // 明天：0-23点 (day=1)
    for (let hour = 0; hour <= 23; hour++) {
      hours.push({ day: 1, hour, label: `${hour}点` });
    }
    return hours;
  };
  const fullHours = generateFullHours();

  // 将day+hour+half转换为总半小时数（用于范围比较）
  const getAbsoluteHalfHour = (day: number, hour: number, half: number) => {
    return day * 48 + hour * 2 + half;
  };

  // 处理半小时拖动开始
  const handleMouseDown = (e: React.MouseEvent, staffId: number, day: number, hour: number, half: number) => {
    // 只响应左键（button === 0），忽略右键和中键
    if (e.button !== 0 || viewType !== 'day') return;
    setIsDragging(true);
    setDragStart({ day, hour, half });
    setDragEnd({ day, hour, half });
    setDragStaffId(staffId);
    // 不再清空已选范围，允许多个选择
  };

  // 处理半小时拖动中
  const handleMouseEnter = (staffId: number, day: number, hour: number, half: number) => {
    if (!isDragging || viewType !== 'day' || staffId !== dragStaffId) return;
    setDragEnd({ day, hour, half });
  };

  // 处理半小时拖动结束
  const handleMouseUp = () => {
    if (!isDragging || viewType !== 'day') return;
    
    if (dragStart !== null && dragEnd !== null && dragStaffId !== null) {
      const startAbs = getAbsoluteHalfHour(dragStart.day, dragStart.hour, dragStart.half);
      const endAbs = getAbsoluteHalfHour(dragEnd.day, dragEnd.hour, dragEnd.half);
      
      const newRange = startAbs <= endAbs ? {
        staffId: dragStaffId, 
        startDay: dragStart.day, 
        startHour: dragStart.hour,
        startHalf: dragStart.half,
        endDay: dragEnd.day,
        endHour: dragEnd.hour,
        endHalf: dragEnd.half
      } : {
        staffId: dragStaffId, 
        startDay: dragEnd.day, 
        startHour: dragEnd.hour,
        startHalf: dragEnd.half,
        endDay: dragStart.day,
        endHour: dragStart.hour,
        endHalf: dragStart.half
      };
      
      // ���测是否与已选区域重叠
      // 批量临时排班模式：应用到所有显示的人员
      if (dragStaffId === -1 && batchTempScheduleMode && selectedBatchShift) {
        const affectedStaff = scheduleType === 'group' 
          ? filteredTeams.flatMap(team => team.members).filter(member => 
              member.name.includes(searchKeyword)
            )
          : filteredStaff.filter(staff => staff.name.includes(searchKeyword));
        
        affectedStaff.forEach(staff => {
          const staffRange = {
            staffId: staff.id,
            startDay: newRange.startDay,
            startHour: newRange.startHour,
            startHalf: newRange.startHalf,
            endDay: newRange.endDay,
            endHour: newRange.endHour,
            endHalf: newRange.endHalf
          };
          setSelectedHourRanges(prev => [...prev, staffRange]);
        });
        
        toast.success(`已为 ${affectedStaff.length} 人批量排班：${selectedBatchShift.name}`);
        
        setIsDragging(false);
        setDragStart(null);
        setDragEnd(null);
        setDragStaffId(null);
        return;
      }
      
      const newStartAbs = getAbsoluteHalfHour(newRange.startDay, newRange.startHour, newRange.startHalf);
      const newEndAbs = getAbsoluteHalfHour(newRange.endDay, newRange.endHour, newRange.endHalf);
      
      const overlappedRangeIndex = selectedHourRanges.findIndex(range => {
        if (range.staffId !== newRange.staffId) return false;
        const existingStartAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
        const existingEndAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
        // 检测是否有重叠：新区域的开始在已有区域内 或 新区域的结束在已有区域内 或 新区域完全包含已有区域
        return (newStartAbs >= existingStartAbs && newStartAbs <= existingEndAbs) ||
               (newEndAbs >= existingStartAbs && newEndAbs <= existingEndAbs) ||
               (newStartAbs <= existingStartAbs && newEndAbs >= existingEndAbs);
      });
      
      if (overlappedRangeIndex !== -1) {
        // 有重叠，显示确认弹窗
        setOverlapConfirmDialog({
          visible: true,
          overlappedRangeIndex,
          newRange
        });
      } else {
        // 没有重叠，直接添加
        setSelectedHourRanges(prev => [...prev, newRange]);
      }
    }
    
    setIsDragging(false);
    setDragStart(null);
    setDragEnd(null);
    setDragStaffId(null);
  };

  // 监听全局 mouseup 事件
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart, dragEnd, dragStaffId]);

  // 监听全局点击事件以关闭右键菜单
  useEffect(() => {
    const handleClick = () => {
      if (contextMenu?.visible) {
        setContextMenu(null);
      }
    };
    
    if (contextMenu?.visible) {
      document.addEventListener('click', handleClick);
      return () => {
        document.removeEventListener('click', handleClick);
      };
    }
  }, [contextMenu]);

  // 删除选中的时间范围
  const handleDeleteRange = (rangeIndex: number) => {
    setSelectedHourRanges(prev => prev.filter((_, index) => index !== rangeIndex));
    setContextMenu(null);
  };

  // 确认替换重叠区域
  const handleConfirmOverlap = () => {
    if (overlapConfirmDialog) {
      setSelectedHourRanges(prev => {
        const newRanges = [...prev];
        newRanges[overlapConfirmDialog.overlappedRangeIndex] = overlapConfirmDialog.newRange;
        return newRanges;
      });
      setOverlapConfirmDialog(null);
    }
  };

  // 取消替换重叠区域
  const handleCancelOverlap = () => {
    setOverlapConfirmDialog(null);
  };

  // 修改班次
  const handleModifyShift = (rangeIndex: number) => {
    const range = selectedHourRanges[rangeIndex];
    if (range) {
      setEditShiftData({
        startDay: range.startDay,
        startHour: range.startHour,
        startHalf: range.startHalf,
        endDay: range.endDay,
        endHour: range.endHour,
        endHalf: range.endHalf,
        rangeIndex,
      });
      setShowEditShiftModal(true);
    }
    setContextMenu(null);
  };

  // 处理编辑班次确认
  const handleEditShiftConfirm = (shiftData: any) => {
    if (!editShiftData) return;

    // 解析开始和结束时间
    const [startH, startM] = shiftData.startTime.split(':').map(Number);
    const [endH, endM] = shiftData.endTime.split(':').map(Number);

    // 计算 half 值（0 表示整点或前30分钟，1 表示后30分钟）
    const startHalf = startM >= 30 ? 1 : 0;
    const endHalf = endM > 30 ? 1 : (endM > 0 ? 1 : 0);

    // 根据 isNextDay 计算结束天数
    const endDay = shiftData.isNextDay ? editShiftData.startDay + 1 : editShiftData.startDay;

    // 更���对应范围的数据
    setSelectedHourRanges(prev => {
      const newRanges = [...prev];
      if (editShiftData.rangeIndex >= 0 && editShiftData.rangeIndex < newRanges.length) {
        newRanges[editShiftData.rangeIndex] = {
          ...newRanges[editShiftData.rangeIndex],
          startDay: editShiftData.startDay,
          startHour: startH,
          startHalf: startHalf,
          endDay: endDay,
          endHour: endH,
          endHalf: endHalf,
        };
      }
      return newRanges;
    });

    console.log('更新班次数据:', shiftData);
    
    setShowEditShiftModal(false);
    setEditShiftData(null);
  };

  // 判断某个半小时单元格是否在拖动选中范围内
  const isHalfHourInDragRange = (staffId: number, day: number, hour: number, half: number) => {
    if (!isDragging || staffId !== dragStaffId || dragStart === null || dragEnd === null) {
      return false;
    }
    const currentAbs = getAbsoluteHalfHour(day, hour, half);
    const startAbs = getAbsoluteHalfHour(dragStart.day, dragStart.hour, dragStart.half);
    const endAbs = getAbsoluteHalfHour(dragEnd.day, dragEnd.hour, dragEnd.half);
    const min = Math.min(startAbs, endAbs);
    const max = Math.max(startAbs, endAbs);
    return currentAbs >= min && currentAbs <= max;
  };

  // 判断某个半小时单元格是否在已选中范围内（检查所有范围）
  const isHalfHourInSelectedRange = (staffId: number, day: number, hour: number, half: number) => {
    if (selectedHourRanges.length === 0) {
      return false;
    }
    const currentAbs = getAbsoluteHalfHour(day, hour, half);
    
    return selectedHourRanges.some(range => {
      if (staffId !== range.staffId) return false;
      const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
      const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
      return currentAbs >= startAbs && currentAbs <= endAbs;
    });
  };

  // 格式化时间显示（HH:MM格式）
  const formatTime = (day: number, hour: number, half: number) => {
    const h = hour.toString().padStart(2, '0');
    const m = half === 0 ? '00' : '30';
    return `${h}:${m}`;
  };

  // 格式化结束时间（HH:MM格式）- 显示格子的结束时间
  const formatEndTime = (day: number, hour: number, half: number) => {
    // 如果是half=0（00分），结束时间是30分
    if (half === 0) {
      const h = hour.toString().padStart(2, '0');
      return `${h}:30`;
    }
    // 如果是half=1（30分），结束时间是下一个小时的00分
    else {
      const nextHour = (hour + 1) % 24;
      const h = nextHour.toString().padStart(2, '0');
      return `${h}:00`;
    }
  };

  // 计算小时数差（支持小数，如5.5小时）
  const calculateHoursDiff = (startDay: number, startHour: number, startHalf: number, endDay: number, endHour: number, endHalf: number) => {
    const startAbs = getAbsoluteHalfHour(startDay, startHour, startHalf);
    const endAbs = getAbsoluteHalfHour(endDay, endHour, endHalf);
    const halfHourCount = endAbs - startAbs + 1; // 包含结束的半小时
    return halfHourCount * 0.5;
  };

  // 判���是否是拖动范围的起始单元格
  const isDragRangeStart = (staffId: number, day: number, hour: number, half: number) => {
    if (!isDragging || staffId !== dragStaffId || dragStart === null || dragEnd === null) {
      return false;
    }
    const currentAbs = getAbsoluteHalfHour(day, hour, half);
    const startAbs = getAbsoluteHalfHour(dragStart.day, dragStart.hour, dragStart.half);
    const endAbs = getAbsoluteHalfHour(dragEnd.day, dragEnd.hour, dragEnd.half);
    const min = Math.min(startAbs, endAbs);
    return currentAbs === min;
  };

  // 判断是否是拖动范围的结���单元���
  const isDragRangeEnd = (staffId: number, day: number, hour: number, half: number) => {
    if (!isDragging || staffId !== dragStaffId || dragStart === null || dragEnd === null) {
      return false;
    }
    const currentAbs = getAbsoluteHalfHour(day, hour, half);
    const startAbs = getAbsoluteHalfHour(dragStart.day, dragStart.hour, dragStart.half);
    const endAbs = getAbsoluteHalfHour(dragEnd.day, dragEnd.hour, dragEnd.half);
    const max = Math.max(startAbs, endAbs);
    return currentAbs === max;
  };

  // 判断是否是已选中范围的起始单元格（检查所有范围）
  const isSelectedRangeStart = (staffId: number, day: number, hour: number, half: number) => {
    if (selectedHourRanges.length === 0) {
      return false;
    }
    const currentAbs = getAbsoluteHalfHour(day, hour, half);
    
    return selectedHourRanges.some(range => {
      if (staffId !== range.staffId) return false;
      const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
      return currentAbs === startAbs;
    });
  };

  // 判断是否是已选中范围的结束单元格（检查所有范围）
  const isSelectedRangeEnd = (staffId: number, day: number, hour: number, half: number) => {
    if (selectedHourRanges.length === 0) {
      return false;
    }
    const currentAbs = getAbsoluteHalfHour(day, hour, half);
    
    return selectedHourRanges.some(range => {
      if (staffId !== range.staffId) return false;
      const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
      return currentAbs === endAbs;
    });
  };

  // 计算每天的统计数据
  const calculateDailyStats = (day: number) => {
    if (!selectedGroup || displayedStaff.length === 0) {
      return { rest: 0, unscheduled: 0, scheduled: 0 };
    }

    let restCount = 0;
    let unscheduledCount = 0;
    let scheduledCount = 0;

    displayedStaff.forEach((staff) => {
      const cellKey = `${staff.id}-${day}`;
      const cellData = scheduleData[cellKey];
      
      if (!cellData || cellData.length === 0) {
        // 没有安排任何班次
        unscheduledCount++;
      } else {
        // 检查是否安排了休息
        const hasRest = cellData.some(shift => shift.shiftId === 'rest');
        if (hasRest) {
          restCount++;
        } else {
          // 安排了其他班次
          scheduledCount++;
        }
      }
    });

    return { rest: restCount, unscheduled: unscheduledCount, scheduled: scheduledCount };
  };

  // 计算日维度每个半小时格子的统计数据（基于已选择的时间范围）
  const calculateHalfHourStats = (day: number, hour: number, half: number) => {
    if (!selectedGroup || displayedStaff.length === 0 || selectedHourRanges.length === 0) {
      return { rest: 0, unscheduled: 0, scheduled: 0 };
    }

    let restCount = 0;
    let unscheduledCount = 0;
    let scheduledCount = 0;

    // 检查每个员工在这个时间点的状态
    displayedStaff.forEach((staff) => {
      // 查找该员工在这个时间点是否有选中的时间范围
      const currentAbs = getAbsoluteHalfHour(day, hour, half);
      const hasRange = selectedHourRanges.some(range => {
        if (range.staffId !== staff.id) return false;
        const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
        const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
        return currentAbs >= startAbs && currentAbs <= endAbs;
      });

      if (hasRange) {
        // 有时间范围，视为已排
        scheduledCount++;
      } else {
        // 没有时间范围，视为未排
        unscheduledCount++;
      }
    });

    return { rest: restCount, unscheduled: unscheduledCount, scheduled: scheduledCount };
  };

  // 计算日维度每个整小时的���计数据（基于已选择的时间范围）- 用于下方统计表
  const calculateFullHourStats = (day: number, hour: number) => {
    if (!selectedGroup || displayedStaff.length === 0 || selectedHourRanges.length === 0) {
      return { rest: 0, unscheduled: 0, scheduled: 0 };
    }

    let restCount = 0;
    let unscheduledCount = 0;
    let scheduledCount = 0;

    // 检查每个员工在这个整小时内（包含两个半小时）是否有选中的时间范围
    displayedStaff.forEach((staff) => {
      // 检查该员工在这个整小时���两个半小时是否有任意一个被选中
      const firstHalfAbs = getAbsoluteHalfHour(day, hour, 0);
      const secondHalfAbs = getAbsoluteHalfHour(day, hour, 1);
      
      const hasRange = selectedHourRanges.some(range => {
        if (range.staffId !== staff.id) return false;
        const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
        const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
        // 只要��小时内的任一半��时被选中，就算作已排
        return (firstHalfAbs >= startAbs && firstHalfAbs <= endAbs) || 
               (secondHalfAbs >= startAbs && secondHalfAbs <= endAbs);
      });

      if (hasRange) {
        // 有时间范围，视为已排
        scheduledCount++;
      } else {
        // 没有时间范围，视为未排
        unscheduledCount++;
      }
    });

    return { rest: restCount, unscheduled: unscheduledCount, scheduled: scheduledCount };
  };

  // 检查某天的统计数据是否有变化（用于显示未保存指示器）
  const hasSummaryChanged = (day: number, type: 'rest' | 'unscheduled' | 'scheduled') => {
    if (!selectedGroup || filteredStaff.length === 0) {
      return false;
    }

    // 检查该天是否有任何员工的排班发生了变化
    return filteredStaff.some((staff) => {
      const cellKey = `${staff.id}-${day}`;
      return unsavedCells.has(cellKey);
    });
  };

  // 获取某天某类型的人员列表（用于��计详情弹窗）
  const getStaffListForStats = (day: number, type: 'rest' | 'unscheduled' | 'scheduled', hour?: number, half?: number) => {
    if (!selectedGroup || displayedStaff.length === 0) {
      return [];
    }

    const staffList: Array<{ id: number; name: string; employeeId: string }> = [];

    // 如果提供了 hour 但没有 half，说明是日视图的整小时统计（基于 selectedHourRanges）
    if (hour !== undefined && half === undefined) {
      const firstHalfAbs = getAbsoluteHalfHour(day, hour, 0);
      const secondHalfAbs = getAbsoluteHalfHour(day, hour, 1);
      
      displayedStaff.forEach((staff) => {
        // 查找该员工在这个整��时内是否有选中的时间范围
        const hasRange = selectedHourRanges.some(range => {
          if (range.staffId !== staff.id) return false;
          const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
          const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
          // 只要整小时内的任一半小时被选中，就算作已排
          return (firstHalfAbs >= startAbs && firstHalfAbs <= endAbs) || 
                 (secondHalfAbs >= startAbs && secondHalfAbs <= endAbs);
        });

        if (type === 'scheduled') {
          // 已排：有选中的时间范围
          if (hasRange) {
            staffList.push({
              id: staff.id,
              name: staff.name,
              employeeId: `EMP${staff.id.toString().padStart(5, '0')}`,
            });
          }
        } else if (type === 'unscheduled') {
          // 未排：没有选中的时间范围
          if (!hasRange) {
            staffList.push({
              id: staff.id,
              name: staff.name,
              employeeId: `EMP${staff.id.toString().padStart(5, '0')}`,
            });
          }
        }
        // 日视图暂不支持 rest 类型（因为 rest 只在保存后的 scheduleData 中）
      });
      
      return staffList;
    }
    // 如果提供了 hour 和 half，说���是日视图的半小时统计（基于 selectedHourRanges）
    else if (hour !== undefined && half !== undefined) {
      const currentAbs = getAbsoluteHalfHour(day, hour, half);
      
      displayedStaff.forEach((staff) => {
        // 查找该员工在这个时间点是否有选中的时间范围
        const hasRange = selectedHourRanges.some(range => {
          if (range.staffId !== staff.id) return false;
          const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
          const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
          return currentAbs >= startAbs && currentAbs <= endAbs;
        });

        if (type === 'scheduled') {
          // 已排：有选中的时间范围
          if (hasRange) {
            staffList.push({
              id: staff.id,
              name: staff.name,
              employeeId: `EMP${staff.id.toString().padStart(5, '0')}`,
            });
          }
        } else if (type === 'unscheduled') {
          // 未排：没有选中的时间范围
          if (!hasRange) {
            staffList.push({
              id: staff.id,
              name: staff.name,
              employeeId: `EMP${staff.id.toString().padStart(5, '0')}`,
            });
          }
        }
        // 日视图暂不支持 rest 类型（因为 rest ���在保存后的 scheduleData 中）
      });
      
      return staffList;
    }

    // 周视图和月视图：基于 scheduleData
    displayedStaff.forEach((staff) => {
      const cellKey = `${staff.id}-${day}`;
      const cellData = scheduleData[cellKey];
      
      if (type === 'unscheduled') {
        // 未排：没有任何班次
        if (!cellData || cellData.length === 0) {
          staffList.push({
            id: staff.id,
            name: staff.name,
            employeeId: `EMP${staff.id.toString().padStart(5, '0')}`, // 生成工号
          });
        }
      } else if (type === 'rest') {
        // 休息：安排了休息班次
        if (cellData && cellData.some(shift => shift.shiftId === 'rest')) {
          staffList.push({
            id: staff.id,
            name: staff.name,
            employeeId: `EMP${staff.id.toString().padStart(5, '0')}`,
          });
        }
      } else if (type === 'scheduled') {
        // 已排：安排了工作班次
        if (cellData && cellData.length > 0 && !cellData.some(shift => shift.shiftId === 'rest')) {
          staffList.push({
            id: staff.id,
            name: staff.name,
            employeeId: `EMP${staff.id.toString().padStart(5, '0')}`,
          });
        }
      }
    });

    return staffList;
  };

  // 填充柄相关函数
  const handleFillHandleMouseDown = (e: React.MouseEvent, cell: { staffId: number | string; date: number; month?: number }) => {
    e.stopPropagation();
    setIsDraggingFillHandle(true);
    setFillHandleStart(cell);
    setSelectedCells([cell]);
  };

  const handleCellMouseEnterForFill = (cell: { staffId: number | string; date: number; month?: number }) => {
    if (!isDraggingFillHandle || !fillHandleStart) return;

    // 构建���择范围
    const cells: Array<{ staffId: number | string; date: number; month?: number }> = [];
    
    // 只支持同一行（同一staffId）的拖拽
    if (fillHandleStart.staffId === cell.staffId) {
      const startDate = fillHandleStart.date;
      const endDate = cell.date;
      const minDate = Math.min(startDate, endDate);
      const maxDate = Math.max(startDate, endDate);
      
      for (let d = minDate; d <= maxDate; d++) {
        cells.push({
          staffId: cell.staffId,
          date: d,
          month: cell.month
        });
      }
    }
    
    setSelectedCells(cells);
  };

  useEffect(() => {
    const handleMouseUp = () => {
      if (isDraggingFillHandle) {
        setIsDraggingFillHandle(false);
      }
    };

    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, [isDraggingFillHandle]);

  // 检查单元格是否被选中
  const isCellSelected = (staffId: number | string, date: number, month?: number) => {
    return selectedCells.some(cell => 
      cell.staffId === staffId && 
      cell.date === date && 
      cell.month === month
    );
  };

  // 检���是否是选中区域的最后一个单元格（用于显示填充柄）
  const isLastSelectedCell = (staffId: number | string, date: number, month?: number) => {
    if (selectedCells.length === 0) return false;
    const lastCell = selectedCells[selectedCells.length - 1];
    return lastCell.staffId === staffId && lastCell.date === date && lastCell.month === month;
  };

  // 处理统计表格点击事件
  const handleStatsClick = (e: React.MouseEvent<HTMLButtonElement>, count: number, type: string, date?: number, hour?: number) => {
    if (count === 0) {
      // 显示带icon的toast提示
      toast.custom((t) => (
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-lg shadow-lg">
          <svg viewBox="0 0 1024 1024" className="w-5 h-5 flex-shrink-0">
            <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z m0 170.666667a42.666667 42.666667 0 0 0-42.666667 42.666667v341.333333a42.666667 42.666667 0 0 0 85.333334 0V298.666667a42.666667 42.666667 0 0 0-42.666667-42.666667z m0 554.666667a42.666667 42.666667 0 1 0 0-85.333334 42.666667 42.666667 0 0 0 0 85.333334z" fill="#FAAD14" />
          </svg>
          <span className="text-sm text-gray-700">没有可查看人员</span>
        </div>
      ));
      return;
    }
    // 打开弹窗
    setStatsTriggerElement(e.currentTarget);
    setStatsModalData({ type, date, hour });
    setShowStatsModal(true);
  };

  // 获取日期属性（dailyss）：1-工作日, 2-休息日, 3-节假日
  const getDailyss = (year: number, month: number, day: number): number => {
    // 特殊节假日：12月11日
    if (month === 12 && day === 11) {
      return 3; // 节假日
    }
    
    // 计算星期几
    const date = new Date(year, month - 1, day);
    const dayOfWeek = date.getDay(); // 0-周日, 1-周一, ..., 6-周六
    
    // 周六(6)或周日(0)为休息日
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return 2; // 休息日
    }
    
    // 周一至周五为工作日
    return 1; // 工作日
  };

  // 生成角标组件
  const renderCornerIndicator = (cellKey: string, month?: number, day?: number) => {
    // 获取单元格数据，检查是否有数据
    // 日维度（cellKey以staff-开头）：使用selectedHourRanges
    // 按班次排班使用 shiftScheduleData，按人/按组排班使用 scheduleData
    let hasData = false;
    if (cellKey.startsWith('staff-')) {
      // 日维度：检查该员工是否有排班数据
      const staffId = parseInt(cellKey.replace('staff-', ''));
      hasData = selectedHourRanges.some(range => range.staffId === staffId);
    } else if (scheduleType === 'shift') {
      const shiftCellData = shiftScheduleData[cellKey];
      hasData = shiftCellData && shiftCellData.count > 0;
    } else {
      const cellData = scheduleData[cellKey];
      hasData = cellData && cellData.length > 0;
    }
    
    // 获取日期属性（dailyss）
    let dailyss = 1; // 默认工作日
    if (month !== undefined && day !== undefined) {
      dailyss = getDailyss(2025, month, day);
    } else if (day !== undefined) {
      // 从selectedDate解析月份
      const [year, monthStr] = selectedDate.split('-');
      const monthNum = parseInt(monthStr);
      dailyss = getDailyss(parseInt(year), monthNum, day);
    }

    // SaveType为1且有未保存更改：红色三角
    // 日维度：检查selectedHourRanges是否与savedHourRanges不同
    // 周/月维度：检查unsavedCells
    let hasUnsavedChanges = false;
    if (cellKey.startsWith('staff-')) {
      // 日维度：比较该员工的排班是否有变化
      const staffId = parseInt(cellKey.replace('staff-', ''));
      const currentStaffRanges = JSON.stringify(selectedHourRanges.filter(r => r.staffId === staffId));
      const savedStaffRanges = JSON.stringify(savedHourRanges.filter(r => r.staffId === staffId));
      hasUnsavedChanges = currentStaffRanges !== savedStaffRanges;
    } else {
      hasUnsavedChanges = unsavedCells.has(cellKey);
    }
    
    if (saveType === 1 && hasUnsavedChanges) {
      return (
        <div className="absolute top-0 right-0 z-10" title="未保存的更改">
          <svg viewBox="0 0 1024 1024" className="w-3 h-3">
            <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
          </svg>
        </div>
      );
    }
    
    // SaveType为2且有数据：灰色三角
    if (saveType === 2 && hasData) {
      return (
        <div className="absolute top-0 right-0 z-10" title="已保存">
          <svg viewBox="0 0 1024 1024" className="w-3 h-3">
            <path d="M952.325 62l9.675 900-890.325-900z" fill="#8C8C8C"></path>
          </svg>
        </div>
      );
    }
    
    // SaveType为3且当日为节假日（dailyss=3）且有数据：灰色方形
    if (saveType === 3 && dailyss === 3 && hasData) {
      return (
        <div className="absolute top-0 right-0 z-10 w-3 h-3" title="已保存并发布（节假日）" style={{ backgroundColor: '#8C8C8C' }}></div>
      );
    }

    return null;
  };

  // 生成左上角的日期类型角标（假/休/班）
  const renderDateTypeIndicator = (month: number, day: number) => {
    const dailyss = getDailyss(2025, month, day);
    
    // dailyss为3：节假日，显示"假"字，底色#FD892C
    if (dailyss === 3) {
      return (
        <div 
          className="absolute top-0 left-0 z-10 w-4 h-4 flex items-center justify-center text-white text-[10px] font-bold rounded-[1px]"
          style={{ backgroundColor: '#FD892C' }}
          title="节假日"
        >
          假
        </div>
      );
    }
    
    // 特殊日期：2日显示"休"字，底色#87CF68
    if (day === 2) {
      return (
        <div 
          className="absolute top-0 left-0 z-10 w-4 h-4 flex items-center justify-center text-white text-[10px] font-bold rounded-[1px]"
          style={{ backgroundColor: '#87CF68' }}
          title="休息日"
        >
          休
        </div>
      );
    }
    
    // 特殊日期：3日显示"班"字，底色红色
    if (day === 3) {
      return (
        <div 
          className="absolute top-0 left-0 z-10 w-4 h-4 flex items-center justify-center text-white text-[10px] font-bold rounded-[1px]"
          style={{ backgroundColor: '#FF0000' }}
          title="上班日"
        >
          班
        </div>
      );
    }
    
    return null;
  };

  const handleBack = () => {
    // 返回到排班列表页面
    if (onBack) {
      onBack();
    } else {
      window.history.back();
    }
  };

  // 导出排班数据为Excel
  const handleExportSchedule = () => {
    if (!selectedGroup) {
      toast.error('请先选择考勤组');
      return;
    }

    try {
      // 准备导出数据
      const exportData: any[] = [];
      
      // 获取当前月份的所有日期
      const currentDate = new Date(selectedDate);
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      
      // 表头：姓名、部门、日期1、日期2...
      const headers = ['姓名', '部门'];
      for (let day = 1; day <= daysInMonth; day++) {
        headers.push(`${month + 1}月${day}日`);
      }
      exportData.push(headers);

      // 获取员工数据
      const staffData = scheduleType === 'person' ? filteredStaff : 
                       scheduleType === 'group' ? filteredTeams.flatMap(team => 
                         team.members.map(m => ({ ...m, teamName: team.name }))
                       ) : [];

      // 填充每个员工的排班数据
      staffData.forEach(staff => {
        const row: any[] = [staff.name, '产品部'];
        
        for (let day = 1; day <= daysInMonth; day++) {
          const key = `${staff.id}-${day}`;
          const shifts = scheduleData[key];
          
          if (shifts && shifts.length > 0) {
            // 如果有多个班次，用逗号分隔
            row.push(shifts.map(s => s.shiftName).join(','));
          } else {
            row.push('');
          }
        }
        
        exportData.push(row);
      });

      // 创建工作簿
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(exportData);

      // 设置列宽
      const colWidths = [{ wch: 12 }, { wch: 12 }];
      for (let i = 0; i < daysInMonth; i++) {
        colWidths.push({ wch: 15 });
      }
      ws['!cols'] = colWidths;

      // 添加工作表
      XLSX.utils.book_append_sheet(wb, ws, '排班表');

      // 生成文件名
      const fileName = `排班表_${year}年${month + 1}月_${new Date().getTime()}.xlsx`;

      // 导出文件
      XLSX.writeFile(wb, fileName);
      
      toast.success('导出成功');
    } catch (error) {
      console.error('导出失败:', error);
      toast.error('导出失败，请重试');
    }
  };

  // 导入排班数据
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleImportSchedule = () => {
    if (!selectedGroup) {
      toast.error('请先选择考勤组');
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          
          // 读取第一个工作表
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as any[][];
          
          if (jsonData.length < 2) {
            toast.error('Excel文件格式不正确');
            return;
          }

          // 解析表头，获取日期列
          const headers = jsonData[0];
          const dateColumns: number[] = [];
          const dateMappings: { [key: number]: number } = {}; // 列索引 -> 日期
          
          headers.forEach((header, index) => {
            if (index > 1) { // 跳过姓名和部门列
              const match = String(header).match(/(\d+)月(\d+)日/);
              if (match) {
                dateColumns.push(index);
                dateMappings[index] = parseInt(match[2]);
              }
            }
          });

          // 解析数据行
          const newScheduleData: Record<string, Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string }>> = {};
          
          for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i];
            const staffName = row[0];
            
            // 查找对应的员工ID
            const staff = filteredStaff.find(s => s.name === staffName);
            if (!staff) continue;

            dateColumns.forEach(colIndex => {
              const shiftName = row[colIndex];
              if (shiftName && typeof shiftName === 'string' && shiftName.trim()) {
                const day = dateMappings[colIndex];
                const key = `${staff.id}-${day}`;
                
                // 处理多个班次（逗号分隔）
                const shiftNames = shiftName.split(',').map(s => s.trim());
                
                newScheduleData[key] = shiftNames.map(name => {
                  // 查找对应的班次
                  const shift = mockShifts.find(s => s.name === name);
                  return {
                    shiftId: shift?.id || 'unknown',
                    shiftName: name,
                    color: shift?.color || '#333333',
                    backgroundColor: shift?.backgroundColor || '#E8F4FF'
                  };
                });
              }
            });
          }

          // 更新排班数据
          setScheduleData({ ...scheduleData, ...newScheduleData });
          
          // 标记为未保存
          const newUnsavedCells = new Set(unsavedCells);
          Object.keys(newScheduleData).forEach(key => newUnsavedCells.add(key));
          setUnsavedCells(newUnsavedCells);
          setSaveType(1);
          
          toast.success(`成功导入 ${Object.keys(newScheduleData).length} 条排班数据`);
          
          // 清空文件输入
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        } catch (error) {
          console.error('解析Excel失败:', error);
          toast.error('Excel文件解析失败，请检查文件格式');
        }
      };
      
      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error('读取文件失败:', error);
      toast.error('文件读取失败，请重试');
    }
  };

  return (
    <div className="bg-[rgb(255,255,255)] h-full flex flex-col relative" style={{ width: '100%', maxWidth: '100%', minWidth: 0, overflow: 'hidden' }}>
      {/* 固定标题栏 */}
      {!isFullscreen && (
        <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-[4px] flex-shrink-0 h-[48px]">
          <button onClick={handleBack} className="p-1 rounded cursor-pointer">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>编辑排班</h1>
        </div>
      )}

      {/* 可滚动内容区域 */}
      <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
        <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
        <div className="space-y-4" style={{ paddingTop: isFullscreen ? '12px' : '24px', paddingBottom: isFullscreen ? '10px' : '100px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
            {/* 第一行筛选条件 */}
            {!isFullscreen && (
            <div style={{ marginLeft: '24px', marginRight: '24px' }}>
              <div className="flex flex-col gap-3">
                {/* 第一行：右侧操作按钮 */}
                <div className="flex items-center justify-end gap-3">
                  <button 
                    className="px-4 py-1.5 text-sm border border-gray-300 text-gray-600 rounded hover:bg-gray-50"
                    onClick={() => setShowShiftSidebar(true)}
                  >
                    班次说明
                  </button>
                  <button 
                    className="px-4 py-1.5 text-sm border border-gray-300 text-gray-600 rounded hover:bg-gray-50" 
                    disabled={!selectedGroup}
                    onClick={handleCopyLastMonthSchedule}
                  >
                    复制上月排班
                  </button>
                  <button 
                    className="px-4 py-1.5 text-sm border border-gray-300 text-gray-600 rounded hover:bg-gray-50 flex items-center gap-1.5"
                    disabled={!selectedGroup}
                    onClick={handleExportSchedule}
                  >
                    <Download className="w-4 h-4" />
                    导出排班
                  </button>
                  <button 
                    className="px-4 py-1.5 text-sm border border-gray-300 text-gray-600 rounded hover:bg-gray-50 flex items-center gap-1.5"
                    disabled={!selectedGroup}
                    onClick={handleImportSchedule}
                  >
                    <Upload className="w-4 h-4" />
                    导入排班
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                  <button 
                    className="px-4 py-1.5 text-sm border border-gray-300 text-gray-600 rounded hover:bg-gray-50"
                    onClick={() => setShowTrendModal(true)}
                  >
                    统计分析
                  </button>
                  <button 
                    disabled={!selectedGroup}
                    onClick={() => {
                      // 保存排班数据
                      console.log('保存排班数据:', scheduleData, selectedHourRanges);
                      // 清除未保存更改标记
                      setUnsavedCells(new Set());
                      // 更新已保存的排班数据
                      setSavedScheduleData(scheduleData);
                      // 更新已保存的日维度排班数据
                      setSavedHourRanges([...selectedHourRanges]);
                      // 设置SaveType为2（已保存未发布）
                      setSaveType(2);
                    }}
                    className="px-4 py-1.5 text-sm text-white rounded min-w-[90px]"
                    style={{ backgroundColor: '#0189FF' }}
                  >
                    保 存
                  </button>
                  <button 
                    disabled={!selectedGroup}
                    onClick={() => {
                      // 保存并发布排班数据
                      console.log('保存并发布排班数据:', scheduleData, selectedHourRanges);
                      // 清除未保存更改标记
                      setUnsavedCells(new Set());
                      // 更新已保存的排班数据
                      setSavedScheduleData(scheduleData);
                      // 更新已保存的日维度排班数据
                      setSavedHourRanges([...selectedHourRanges]);
                      // 设置SaveType为3（已保存已发布）
                      setSaveType(3);
                    }}
                    className="px-4 py-1.5 text-sm text-white rounded min-w-[90px]"
                    style={{ backgroundColor: '#0189FF' }}
                  >
                    保存并发布
                  </button>
                </div>

                {/* 第二行：左侧考勤组选择和警告 */}
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-700">请选考勤组</span>
                  <select
                    value={selectedGroup}
                    onChange={(e) => setSelectedGroup(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 min-w-[200px]"
                  >
                    <option value="">请选择</option>
                    {attendanceGroups.map((group) => (
                      <option key={group.id} value={group.id.toString()}>
                        {group.name}
                      </option>
                    ))}
                  </select>
                  
                  {/* 选择考勤组后显示规则提示 */}
                  {selectedGroup && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-700">
                        当前排班规则：{attendanceGroups.find(g => g.id.toString() === selectedGroup)?.name}
                      </span>
                      <button
                        ref={helpButtonRef}
                        onMouseEnter={() => setShowRulesTooltip(true)}
                        onMouseLeave={() => setShowRulesTooltip(false)}
                        className="flex items-center"
                      >
                        <HelpCircle className="w-4 h-4" style={{ color: '#0189FF' }} />
                      </button>
                      
                      {/* Tooltip */}
                      {showRulesTooltip && (
                        <div 
                          className="fixed z-[9999] w-[400px] bg-white border border-gray-300 rounded-lg shadow-2xl text-xs"
                          style={{ top: `${tooltipPosition.top}px`, left: `${tooltipPosition.left}px` }}
                          onMouseEnter={() => setShowRulesTooltip(true)}
                          onMouseLeave={() => setShowRulesTooltip(false)}
                        >
                            <div className="p-4">
                              <div className="space-y-3 text-gray-600">
                                <div className="flex gap-1">
                                  <span className="font-medium text-gray-700 flex-shrink-0">排班合规性：</span>
                                  <span>工作日可排班，排班累计超过60小时，不允许再排班；休息日可排班，排班累计超过60小时，不允许再排班；节假日不可排班</span>
                                </div>
                                
                                <div className="flex gap-1">
                                  <span className="font-medium text-gray-700 flex-shrink-0">排班修改规则：</span>
                                  <span>可修改6个月内已打过卡、逾时未排班的排班</span>
                                </div>
                                
                                <div className="flex gap-1">
                                  <span className="font-medium text-gray-700 flex-shrink-0">打卡限制：</span>
                                  <span>未排班时，员工可以选择班次打卡或直接打卡</span>
                                </div>
                                
                                <div className="flex gap-1">
                                  <span className="font-medium text-gray-700 flex-shrink-0">发布规则：</span>
                                  <span>保存即自动发布</span>
                                </div>
                                
                                <div className="flex gap-1">
                                  <span className="font-medium text-gray-700 flex-shrink-0">一天多班次：</span>
                                  <span>关闭</span>
                                </div>
                                
                                <div className="flex gap-1">
                                  <span className="font-medium text-gray-700 flex-shrink-0">临时排班：</span>
                                  <span>开启（班次名称：系统默认班次名称）</span>
                                </div>
                                
                                <div className="flex gap-1">
                                  <span className="font-medium text-gray-700 flex-shrink-0">排休不可修改：</span>
                                  <span>关闭</span>
                                </div>
                                
                                <div className="flex gap-1">
                                  <span className="font-medium text-gray-700 flex-shrink-0">未排班提醒：</span>
                                  <span>关闭</span>
                                </div>
                                
                                <div className="flex gap-1">
                                  <span className="font-medium text-gray-700 flex-shrink-0">排班周期：</span>
                                  <span>每月1日至当月月底</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* 下次不再提示勾选框 - 右下角 */}
                            <div className="px-4 pb-3 flex justify-end">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={dontShowAgain}
                                  onChange={(e) => setDontShowAgain(e.target.checked)}
                                  className="w-4 h-4 rounded cursor-pointer"
                                  style={{
                                    accentColor: '#0189FF',
                                    border: 'none'
                                  }}
                                />
                                <span className="text-xs text-gray-600">下次不再提示</span>
                              </label>
                            </div>
                          </div>
                        )}
                    </div>
                  )}
                  
                  {!selectedGroup && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded text-sm" style={{ backgroundColor: '#FFFBE6', color: '#000000' }}>
                      <div className="w-4 h-4 rounded-full flex items-center justify-center text-white text-xs" style={{ backgroundColor: '#FAAD14' }}>
                        i
                      </div>
                      <span>如需进行排班请��选择考勤组</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            )}

            {/* 第��行筛选条件 */}
            {!isFullscreen && (
            <div style={{ marginLeft: '24px', marginRight: '24px' }}>
              <div className="flex items-center justify-between flex-wrap gap-3">
                {/* 左侧控件 */}
                <div className="flex items-center gap-3 flex-wrap">
                  {/* 排班类型 */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700">排班类型</span>
                    <select
                      value={scheduleType}
                      onChange={(e) => {
                        const newType = e.target.value as 'person' | 'group' | 'shift';
                        setScheduleType(newType);
                        // 如果切换到按班次模式且当前是日维度，自动切换到周维度
                        if (newType === 'shift' && viewType === 'day') {
                          handleViewTypeChange('week');
                        }
                      }}
                      className="px-3 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 w-[100px]"
                      style={{ height: '32px' }}
                    >
                      <option value="person">按人员</option>
                      <option value="group">按班组</option>
                      <option value="shift">按班次</option>
                    </select>
                  </div>

                  {/* 日期选择器 - 根据viewType动态切换 */}
                  {viewType === 'day' ? (
                    <DatePicker
                      value={selectedDate}
                      onChange={setSelectedDate}
                      width="170px"
                    />
                  ) : viewType === 'week' ? (
                    <WeekPicker
                      value={selectedDate}
                      onChange={setSelectedDate}
                      width="170px"
                    />
                  ) : (
                    <MonthPicker
                      value={selectedDate}
                      onChange={setSelectedDate}
                      width="170px"
                    />
                  )}

                  {/* 日/周/月切换 */}
                  <div className="inline-flex rounded overflow-hidden border border-gray-300" style={{ height: '32px' }}>
                    <button
                      className={`px-4 text-sm ${scheduleType === 'shift' ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : viewType === 'day' ? 'text-white' : 'bg-white text-gray-700'}`}
                      style={viewType === 'day' && scheduleType !== 'shift' ? { backgroundColor: '#0189FF' } : {}}
                      onClick={() => scheduleType !== 'shift' && handleViewTypeChange('day')}
                      disabled={scheduleType === 'shift'}
                    >
                      日
                    </button>
                    <div className="w-px bg-gray-300"></div>
                    <button
                      className={`px-4 text-sm ${viewType === 'week' ? 'text-white' : 'bg-white text-gray-700'}`}
                      style={viewType === 'week' ? { backgroundColor: '#0189FF' } : {}}
                      onClick={() => handleViewTypeChange('week')}
                    >
                      周
                    </button>
                    <div className="w-px bg-gray-300"></div>
                    <button
                      className={`px-4 text-sm ${viewType === 'month' ? 'text-white' : 'bg-white text-gray-700'}`}
                      style={viewType === 'month' ? { backgroundColor: '#0189FF' } : {}}
                      onClick={() => handleViewTypeChange('month')}
                    >
                      月
                    </button>
                  </div>

                  {/* 复选框 */}
                  <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showUnscheduled}
                      onChange={(e) => setShowUnscheduled(e.target.checked)}
                      className="w-4 h-4 border border-gray-400 rounded accent-[#0189FF]"
                    />
                    <span>查看未排班人员</span>
                  </label>

                  <label className="flex items-center gap-2 text-sm text-gray-400">
                    <input
                      type="checkbox"
                      checked={copyPasteMode}
                      disabled
                      className="w-4 h-4"
                    />
                    <span>开启复制粘贴排班模式</span>
                    <HelpCircle className="w-4 h-4 text-blue-400" />
                  </label>

                  {viewType === 'day' && copyPasteMode && (
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={batchTempScheduleMode}
                        onChange={(e) => {
                          setBatchTempScheduleMode(e.target.checked);
                          if (!e.target.checked) {
                            setSelectedBatchShift(null);
                          }
                        }}
                        className="w-4 h-4 border border-gray-400 rounded accent-[#0189FF]"
                      />
                      <span>批量临时排班</span>
                    </label>
                  )}
                </div>

                {/* 右侧:搜索和部门人员选择 */}
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="请输入关键字"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      className="pl-3 pr-10 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 w-[180px]"
                    />
                    <button className="absolute right-0 top-0 bottom-0 px-3 border border-gray-300 rounded-r">
                      <Search className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => setShowDeptPersonSelector(true)}
                    className="px-4 py-2 border border-gray-300 text-gray-600 rounded text-sm hover:bg-gray-50 w-[160px] text-left overflow-hidden"
                  >
                    <span className="block truncate">
                      {selectedDeptPersons.length > 0
                        ? selectedDeptPersons.map(item => item.name).join('、')
                        : '部门/人员'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
            )}

            {/* 警告横幅和全屏按钮 */}
            <div className="flex items-center gap-3" style={{ marginLeft: '24px', marginRight: '24px' }}>
              <div className="border rounded px-4 py-3 flex items-center gap-2" style={{ flex: '0 1 auto', backgroundColor: '#FFFBE7', borderColor: '#FFE58F' }}>
                <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <div className="text-sm" style={{ whiteSpace: 'nowrap', position: 'relative', color: '#000000' }}>
                  <span className="inline-flex items-center mr-2" style={{ visibility: viewType === 'day' ? 'hidden' : 'visible' }}>
                    "<svg viewBox="0 0 1024 1024" className="w-3 h-3 inline-block" style={{ verticalAlign: 'middle' }}><path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path></svg>"
                  </span>
                  <span style={{ visibility: viewType === 'day' ? 'hidden' : 'visible' }}>表示排班信息还未成功保存；</span>
                  <span className="inline-flex items-center mx-2" style={{ visibility: viewType === 'day' ? 'hidden' : 'visible' }}>
                    "<svg viewBox="0 0 1024 1024" className="w-3 h-3 inline-block" style={{ verticalAlign: 'middle' }}><path d="M952.325 62l9.675 900-890.325-900z" fill="#606060"></path></svg>"
                  </span>
                  <span style={{ visibility: viewType === 'day' ? 'hidden' : 'visible' }}>表示排班信息还未成功发布，请注意及时发布排班，以免影响考勤；</span>
                  <span className="inline-flex items-center mx-2" style={{ visibility: viewType === 'day' ? 'hidden' : 'visible' }}>
                    "<svg viewBox="0 0 1024 1024" className="w-3 h-3 inline-block" style={{ verticalAlign: 'middle' }}><path d="M64 64h896v896H64z" fill="#2c2c2c"></path></svg>"
                  </span>
                  <span style={{ visibility: viewType === 'day' ? 'hidden' : 'visible' }}>表示当日排班为加班班次。</span>
                  {viewType === 'day' && (
                    <span style={{ position: 'absolute', left: 0, top: 0 }}>
                      点击【空白格子】后左右拖动可进行划线排班
                      {batchTempScheduleMode && '  点击【班次说明】可选择班次进行批量临时排班'}
                    </span>
                  )}
                </div>
              </div>
              <button 
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 bg-white hover:bg-gray-100 text-gray-600 flex-shrink-0"
                style={{ marginLeft: 'auto' }}
                title={isFullscreen ? '退出全屏' : '全屏显示'}
              >
                {isFullscreen ? <Shrink className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
              </button>
            </div>

            {/* 按人员/按班组排班表格 */}
            {(scheduleType === 'person' || scheduleType === 'group') && (
              <>
              <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                <div className="border border-gray-200 rounded relative overflow-x-auto overflow-y-auto" style={{ maxHeight: isFullscreen ? 'calc(100vh - 180px)' : 'calc(100vh - 480px)', width: '100%', boxSizing: 'border-box' }}>
                  <table className="border-collapse" style={{ width: viewType === 'week' ? '100%' : 'max-content', minWidth: viewType === 'week' ? '100%' : 'auto', tableLayout: viewType === 'week' ? 'fixed' : 'auto' }}>
                    <colgroup>
                      {/* 固定列 */}
                      <col style={{ width: '100px' }} />
                      <col style={{ width: '55px' }} />
                      <col style={{ width: '50px' }} />
                      {/* 非固定列 */}
                      {viewType === 'day' && halfHours.map((_, idx) => (
                        <col key={`col-day-${idx}`} style={{ width: '40px' }} />
                      ))}
                      {viewType === 'week' && weekDates.map((_, idx) => (
                        <col key={`col-week-${idx}`} />
                      ))}
                      {viewType === 'month' && dates.map((_, idx) => (
                        <col key={`col-month-${idx}`} style={{ width: '50px' }} />
                      ))}
                    </colgroup>
                    <thead style={{ backgroundColor: '#F8F8F9' }}>
                      <tr>
                        {/* 固定列1: 姓名/班组 */}
                        <th className="px-4 py-2 text-sm border-r border-b border-gray-200 text-left sticky left-0 z-20 font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', color: '#717375', backgroundColor: '#F8F8F9' }}>
                          {scheduleType === 'group' ? '班组' : '姓名'}
                        </th>
                        {/* 固定列2: 部门 */}
                        <th className="px-2 py-2 text-xs border-r border-b border-gray-200 text-center sticky left-[100px] z-20 font-normal" style={{ width: '55px', minWidth: '55px', maxWidth: '55px', color: '#717375', backgroundColor: '#F8F8F9' }}>
                          <div className="leading-tight">部门</div>
                        </th>
                        {/* 固定列3: 已排工时 */}
                        <th className="px-2 py-2 text-xs border-r border-b border-gray-200 text-center sticky left-[155px] z-20 font-normal" style={{ width: '50px', minWidth: '50px', maxWidth: '50px', color: '#717375', backgroundColor: '#F8F8F9' }}>
                          <div className="leading-tight">已排工时</div>
                        </th>
                        
                        {/* 日维度：96个半小时格子（0-23点，今天+明天） */}
                        {viewType === 'day' && (
                          <>
                            {halfHours.map((halfHourItem, index) => {
                              // 判断是否是整点（显示小时标签）
                              const isFullHour = halfHourItem.half === 0;
                              // 隐藏第一个0点标签
                              const shouldShowLabel = isFullHour && !(halfHourItem.day === 0 && halfHourItem.hour === 0);
                              
                              return (
                                <th
                                  key={`${halfHourItem.day}-${halfHourItem.hour}-${halfHourItem.half}-${index}`}
                                  className="px-1 py-2 text-xs text-center w-[40px] font-normal"
                                  style={{ borderRight: 'none', borderBottom: '1px dashed #e5e7eb', position: 'relative', color: '#717375' }}
                                >
                                  {shouldShowLabel && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10">
                                      <span className="text-xs whitespace-nowrap" style={{ color: '#999' }}>
                                        {halfHourItem.hour}点
                                      </span>
                                    </div>
                                  )}
                                </th>
                              );
                            })}
                          </>
                        )}
                        
                        {/* 周维度：显示一周日期 */}
                        {viewType === 'week' && weekDates.map((dateItem, index) => (
                          <th
                            key={index}
                            className="px-0 py-2 text-xs text-center border-r border-b border-gray-200 relative font-normal"
                            style={{ color: dateItem.isWeekend ? 'rgb(0, 104, 251)' : '#717375' }}
                          >
                            {/* 日��类型角标（左上角） */}
                            {renderDateTypeIndicator(dateItem.month, dateItem.day)}
                            <div className="leading-tight">{dateItem.dayOfWeek}</div>
                            <div className="leading-tight">{dateItem.month}/{dateItem.day.toString().padStart(2, '0')}</div>
                          </th>
                        ))}
                        
                        {/* 月维度：显示日期 */}
                        {viewType === 'month' && dates.map((date) => {
                          const [year, monthStr] = selectedDate.split('-');
                          const monthNum = parseInt(monthStr);
                          return (
                          <th
                            key={date.day}
                            className="px-0 py-2 text-xs text-center border-r border-b border-gray-200 relative font-normal"
                            style={{ color: date.isWeekend ? 'rgb(0, 104, 251)' : '#717375', width: '50px', minWidth: '50px', maxWidth: '50px' }}
                          >
                            {/* 日期类型角标（左上角） */}
                            {renderDateTypeIndicator(monthNum, date.day)}
                            <div className="leading-tight">{date.day === 1 ? getMonthDisplay() : date.day}</div>
                            <div className="leading-tight">{date.dayOfWeek}</div>
                          </th>
                          );
                        })}
                      </tr>
                      
                      {/* 批量临时排班模式：班次行 */}
                      {viewType === 'day' && batchTempScheduleMode && selectedBatchShift && (
                        <tr className="bg-gray-50">
                          {/* 固定列：班次信息 */}
                          <td 
                            colSpan={3} 
                            className="px-4 py-2 text-sm border-r border-b border-gray-200 sticky left-0 bg-gray-50 z-20"
                            style={{
                              color: selectedBatchShift.color,
                              backgroundColor: selectedBatchShift.backgroundColor,
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <span className="whitespace-nowrap">{selectedBatchShift.name}</span>
                              <span className="text-xs opacity-80">
                                {selectedBatchShift.time}
                                {selectedBatchShift.restTime && `(${selectedBatchShift.restTime})`}
                              </span>
                            </div>
                          </td>
                          
                          {/* 96个半小时格子 */}
                          {halfHours.map((halfHourItem, index) => {
                            const cellKey = `batch-${halfHourItem.day}-${halfHourItem.hour}-${halfHourItem.half}`;
                            const isSelected = selectedHourRanges.some(range => {
                              // 检查这个半小时是否在某个选中范围内
                              const currentIndex = halfHourItem.day * 48 + halfHourItem.hour * 2 + halfHourItem.half;
                              const startIndex = range.startDay * 48 + range.startHour * 2 + range.startHalf;
                              const endIndex = range.endDay * 48 + range.endHour * 2 + range.endHalf;
                              return currentIndex >= startIndex && currentIndex <= endIndex && range.staffId === -1;
                            });
                            
                            return (
                              <td
                                key={cellKey}
                                className={`border-b border-gray-200 ${isSelected ? 'bg-blue-100' : 'hover:bg-blue-50'} cursor-pointer`}
                                style={{ 
                                  width: '40px',
                                  height: '40px',
                                  borderRight: 'none',
                                }}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setIsDragging(true);
                                  setDragStart({ day: halfHourItem.day, hour: halfHourItem.hour, half: halfHourItem.half });
                                  setDragEnd({ day: halfHourItem.day, hour: halfHourItem.hour, half: halfHourItem.half });
                                  setDragStaffId(-1); // 使用-1表示批量排班行
                                }}
                                onMouseEnter={() => {
                                  if (isDragging && dragStaffId === -1) {
                                    setDragEnd({ day: halfHourItem.day, hour: halfHourItem.hour, half: halfHourItem.half });
                                  }
                                }}
                              />
                            );
                          })}
                        </tr>
                      )}
                    </thead>
                    <tbody>
                      {/* 未选择考勤组的提示 */}
                      {!selectedGroup && (
                        <tr>
                          <td colSpan={3 + (viewType === 'day' ? halfHours.length + 1 : viewType === 'week' ? weekDates.length : dates.length)} className="px-4 py-8 text-center text-gray-500 text-sm">
                            请先选考勤组
                          </td>
                        </tr>
                      )}

                      {/* 按班组模式：显示班组和成员 */}
                      {scheduleType === 'group' && selectedGroup && filteredTeams.map((team) => (
                        <Fragment key={`team-${team.id}`}>
                          {/* 班组行 */}
                          <tr className="hover:bg-gray-50">
                            <td className="px-4 py-1 text-sm text-gray-700 border-r border-b border-gray-200 sticky left-0 bg-white z-10" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>
                              <div className="flex items-center gap-2 cursor-pointer" onClick={() => toggleTeamExpand(team.id)}>
                                <svg
                                  viewBox="64 64 896 896"
                                  width="1em"
                                  height="1em"
                                  fill="rgb(0, 137, 255)"
                                  className="w-4 h-4"
                                >
                                  {expandedTeams.has(team.id) ? (
                                    // Minus square icon (expanded)
                                    <>
                                      <path d="M328 544h368c4.4 0 8-3.6 8-8v-48c0-4.4-3.6-8-8-8H328c-4.4 0-8 3.6-8 8v48c0 4.4 3.6 8 8 8z"></path>
                                      <path d="M880 112H144c-17.7 0-32 14.3-32 32v736c0 17.7 14.3 32 32 32h736c17.7 0 32-14.3 32-32V144c0-17.7-14.3-32-32-32zm-40 728H184V184h656v656z"></path>
                                    </>
                                  ) : (
                                    // Plus square icon (collapsed)
                                    <>
                                      <path d="M328 544h152v152c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V544h152c4.4 0 8-3.6 8-8v-48c0-4.4-3.6-8-8-8H544V328c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v152H328c-4.4 0-8 3.6-8 8v48c0 4.4 3.6 8 8 8z"></path>
                                      <path d="M880 112H144c-17.7 0-32 14.3-32 32v736c0 17.7 14.3 32 32 32h736c17.7 0 32-14.3 32-32V144c0-17.7-14.3-32-32-32zm-40 728H184V184h656v656z"></path>
                                    </>
                                  )}
                                </svg>
                                <span>{team.name}({team.members.length})</span>
                              </div>
                            </td>
                            <td className="px-2 py-1 text-xs text-gray-700 border-r border-b border-gray-200 text-center sticky left-[100px] bg-white z-10" style={{ width: '55px', minWidth: '55px', maxWidth: '55px' }}>
                              　
                            </td>
                            <td className="px-2 py-1 text-xs text-gray-700 border-r border-b border-gray-200 text-center sticky left-[155px] bg-white z-10" style={{ width: '50px', minWidth: '50px', maxWidth: '50px' }}>
                              　
                            </td>
                            
                            {/* 日维度：班组行的96个半小时单元格（支持拖动选择） */}
                            {viewType === 'day' && (
                              <>
                                {halfHours.map((halfHourItem, index) => {
                                  const teamStaffId = `team-${team.id}`;
                                  const isInDragRange = isHalfHourInDragRange(teamStaffId, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                  const isInSelectedRange = isHalfHourInSelectedRange(teamStaffId, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                  const isFullHour = halfHourItem.half === 0;
                                  
                                  const showBorder = !(isInDragRange || isInSelectedRange);
                                  const borderStyle = showBorder ? (isFullHour ? '1px dashed #e5e7eb' : '1px dashed #f0f0f0') : 'none';
                                  
                                  const isDragRangeStartPos = isDragRangeStart(teamStaffId, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                  const isDragRangeEndPos = isDragRangeEnd(teamStaffId, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                  const isSelectedRangeStartPos = isSelectedRangeStart(teamStaffId, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                  const isSelectedRangeEndPos = isSelectedRangeEnd(teamStaffId, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                  
                                  let backgroundColor = 'transparent';
                                  if (isInDragRange && isDragging) {
                                    backgroundColor = '#7FC4FF';
                                  } else if (isInSelectedRange) {
                                    backgroundColor = '#E0F9E0';
                                  }
                                  
                                  let dragTimeRangeText = '';
                                  let dragHoursText = '';
                                  let dragRangeWidth = 0;
                                  let selectedTimeRangeText = '';
                                  let selectedHoursText = '';
                                  let selectedRangeWidth = 0;
                                  
                                  if ((isDragRangeStartPos || isDragRangeEndPos) && isInDragRange && isDragging && dragStart && dragEnd && dragStaffId === teamStaffId) {
                                    const startAbs = getAbsoluteHalfHour(dragStart.day, dragStart.hour, dragStart.half);
                                    const endAbs = getAbsoluteHalfHour(dragEnd.day, dragEnd.hour, dragEnd.half);
                                    const min = Math.min(startAbs, endAbs);
                                    const max = Math.max(startAbs, endAbs);
                                    const minData = min === startAbs ? dragStart : dragEnd;
                                    const maxData = max === endAbs ? dragEnd : dragStart;
                                    dragTimeRangeText = `${formatTime(minData.day, minData.hour, minData.half)}-${formatEndTime(maxData.day, maxData.hour, maxData.half)}`;
                                    dragHoursText = calculateHoursDiff(minData.day, minData.hour, minData.half, maxData.day, maxData.hour, maxData.half).toString();
                                    dragRangeWidth = (max - min + 1) * 40;
                                  }
                                  
                                  if ((isSelectedRangeStartPos || isSelectedRangeEndPos) && isInSelectedRange) {
                                    const currentAbs = getAbsoluteHalfHour(halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                    const matchedRangeIndex = selectedHourRanges.findIndex(range => {
                                      if (range.staffId !== teamStaffId) return false;
                                      const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
                                      const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
                                      return currentAbs >= startAbs && currentAbs <= endAbs;
                                    });
                                    
                                    if (matchedRangeIndex !== -1) {
                                      const matchedRange = selectedHourRanges[matchedRangeIndex];
                                      const timeRange = `${formatTime(matchedRange.startDay, matchedRange.startHour, matchedRange.startHalf)}-${formatEndTime(matchedRange.endDay, matchedRange.endHour, matchedRange.endHalf)}`;
                                      const hours = calculateHoursDiff(matchedRange.startDay, matchedRange.startHour, matchedRange.startHalf, matchedRange.endDay, matchedRange.endHour, matchedRange.endHalf);
                                      selectedTimeRangeText = `临时班次：${timeRange}  工时：${hours.toFixed(2)}`;
                                      selectedHoursText = hours.toFixed(2);
                                      const startAbs = getAbsoluteHalfHour(matchedRange.startDay, matchedRange.startHour, matchedRange.startHalf);
                                      const endAbs = getAbsoluteHalfHour(matchedRange.endDay, matchedRange.endHour, matchedRange.endHalf);
                                      selectedRangeWidth = (endAbs - startAbs + 1) * 40;
                                    }
                                  }
                                  
                                  return (
                                    <td 
                                      key={`${halfHourItem.day}-${halfHourItem.hour}-${halfHourItem.half}-${index}`}
                                      className="p-0 text-xs text-center w-[40px] select-none"
                                      style={{
                                        borderRight: borderStyle,
                                        borderBottom: '1px dashed #e5e7eb',
                                        backgroundColor: backgroundColor,
                                        minHeight: '50px',
                                        height: '50px',
                                        cursor: 'pointer',
                                        overflow: 'visible',
                                      }}
                                      onMouseDown={(e) => handleMouseDown(e, teamStaffId, halfHourItem.day, halfHourItem.hour, halfHourItem.half)}
                                      onMouseEnter={() => handleMouseEnter(teamStaffId, halfHourItem.day, halfHourItem.hour, halfHourItem.half)}
                                      onContextMenu={(e) => {
                                        if (isInSelectedRange && !isDragging) {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          const currentAbs = getAbsoluteHalfHour(halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                          const matchedRangeIndex = selectedHourRanges.findIndex(range => {
                                            if (range.staffId !== teamStaffId) return false;
                                            const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
                                            const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
                                            return currentAbs >= startAbs && currentAbs <= endAbs;
                                          });
                                          if (matchedRangeIndex !== -1) {
                                            setContextMenu({ visible: true, x: e.clientX, y: e.clientY, rangeIndex: matchedRangeIndex });
                                          }
                                        }
                                      }}
                                    >
                                      <div className="w-full h-full flex items-center justify-center relative" style={{ minHeight: '50px', overflow: 'visible' }}>
                                        {isDragRangeStartPos && dragTimeRangeText && dragRangeWidth > 0 && isDragging && (
                                          <div style={{ position: 'absolute', left: '0', top: '50%', transform: 'translateY(-50%)', width: `${dragRangeWidth}px`, color: '#fff', fontSize: '11px', fontWeight: 500, pointerEvents: 'none', zIndex: 10, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', textAlign: 'center', paddingLeft: '4px', paddingRight: '4px', wordBreak: 'break-all' }} title={dragTimeRangeText}>{dragTimeRangeText}</div>
                                        )}
                                        {isSelectedRangeStartPos && selectedTimeRangeText && selectedRangeWidth > 0 && !isInDragRange && (
                                          <div style={{ position: 'absolute', left: '0', top: '50%', transform: 'translateY(-50%)', width: `${selectedRangeWidth}px`, color: '#333', fontSize: '11px', fontWeight: 500, pointerEvents: 'none', zIndex: 10, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', textAlign: 'center', paddingLeft: '4px', paddingRight: '4px', wordBreak: 'break-all' }} title={selectedTimeRangeText}>{selectedTimeRangeText}</div>
                                        )}
                                        {isDragRangeEndPos && dragHoursText && isDragging && (
                                          <span style={{ position: 'absolute', right: '-8px', top: '-8px', width: '20px', height: '20px', backgroundColor: '#FF5555', color: '#fff', fontSize: '10px', fontWeight: 600, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 11, lineHeight: '1', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>{dragHoursText}</span>
                                        )}
                                        {isSelectedRangeEndPos && selectedHoursText && !isInDragRange && (
                                          <div style={{ position: 'absolute', right: '0', top: '0', width: '0', height: '0', borderStyle: 'solid', borderWidth: '0 20px 20px 0', borderColor: 'transparent #FF5555 transparent transparent', pointerEvents: 'none', zIndex: 11 }} />
                                        )}
                                      </div>
                                    </td>
                                  );
                                })}
                              </>
                            )}
                            
                            {/* 周维度：班组行的7个日期单元格（支持点击编辑） */}
                            {viewType === 'week' && weekDates.map((dateItem, index) => {
                              const teamStaffId = `team-${team.id}`;
                              const cellKey = `${teamStaffId}-${dateItem.month}-${dateItem.day}`;
                              const cellData = scheduleData[cellKey];
                              const hasMultipleShifts = cellData && cellData.length > 1;
                              const isSelected = selectedCell?.staffId === teamStaffId && selectedCell?.date === dateItem.day;
                              
                              // 检查是否在多选区域内
                              const isInSelectedRange = isCellSelected(teamStaffId, dateItem.day, dateItem.month);
                              const showFillHandle = isLastSelectedCell(teamStaffId, dateItem.day, dateItem.month);
                              
                              return (
                                <td 
                                  key={index} 
                                  className="p-0 text-xs text-center border-r border-b border-gray-200"
                                  style={{
                                    backgroundColor: isInSelectedRange ? '#D4E7FF' : (isSelected ? '#CCE7FF' : 'transparent'),
                                    borderColor: isInSelectedRange ? '#0068FB' : (isSelected ? '#4E4EEC' : '#E5E7EB'),
                                    borderWidth: isInSelectedRange ? '2px' : (isSelected ? '2px' : '1px'),
                                    minHeight: '50px',
                                    height: hasMultipleShifts ? 'auto' : '50px',
                                  }}
                                >
                                  <button
                                    className="w-full h-full flex items-center justify-center hover:bg-gray-100 p-1 relative"
                                    style={{
                                      minHeight: '50px',
                                      backgroundColor: !cellData || cellData.length === 0 ? 'transparent' : undefined,
                                    }}
                                    onMouseEnter={() => {
                                      setHoveredCell({ staffId: teamStaffId, date: dateItem.day, month: dateItem.month });
                                      handleCellMouseEnterForFill({ staffId: teamStaffId, date: dateItem.day, month: dateItem.month });
                                    }}
                                    onClick={(e) => {
                                      if (!isDraggingFillHandle) {
                                        setTriggerElement(e.currentTarget);
                                        setSelectedCell({ staffId: teamStaffId, date: dateItem.day, month: dateItem.month });
                                        setShowScheduleModal(true);
                                        // 初始化选中单元格，以便显示填充柄
                                        setSelectedCells([{ staffId: teamStaffId, date: dateItem.day, month: dateItem.month }]);
                                      }
                                    }}
                                  >
                                    {unsavedCells.has(cellKey) && (
                                      <div className="absolute top-0 right-0 z-10" title="未保存的更改">
                                        <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                          <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                        </svg>
                                      </div>
                                    )}
                                    {cellData && cellData.length > 0 ? (
                                      hasMultipleShifts ? (
                                        <div className="flex flex-col gap-1 items-center justify-center w-full">
                                          {cellData.map((shift, shiftIndex) => (
                                            <div
                                              key={shiftIndex}
                                              className="text-xs px-1.5 py-0.5 rounded flex items-center justify-center truncate w-full"
                                              style={{
                                                backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor,
                                                color: shift.shiftId === 'rest' ? '#F5222D' : shift.color,
                                                minWidth: '30px',
                                              }}
                                              onMouseEnter={(e) => {
                                                if (shift.shiftId === 'rest') {
                                                  showShiftTooltip(e, '休息');
                                                } else {
                                                  showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime);
                                                }
                                              }}
                                              onMouseLeave={hideShiftTooltip}
                                            >
                                              {shift.shiftId === 'rest' ? '休' : shift.shiftName}
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <div 
                                          className="w-full h-full flex items-center justify-center px-1"
                                          style={{
                                            backgroundColor: cellData[0].backgroundColor,
                                            color: cellData[0].color,
                                          }}
                                          onMouseEnter={(e) => {
                                            if (cellData[0].shiftId === 'rest') {
                                              showShiftTooltip(e, '休息');
                                            } else {
                                              showShiftTooltip(e, cellData[0].shiftName, cellData[0].time, cellData[0].restTime);
                                            }
                                          }}
                                          onMouseLeave={hideShiftTooltip}
                                        >
                                          {cellData[0].shiftId === 'rest' ? (
                                            <span style={{ color: '#F5222D' }}>休</span>
                                          ) : (
                                            <div className="text-xs truncate w-full text-center">{cellData[0].shiftName}</div>
                                          )}
                                        </div>
                                      )
                                    ) : null}
                                    
                                    {/* 填充柄 - 在选中区域的最后一个单元格右下角显示 */}
                                    {showFillHandle && (
                                      <div
                                        className="absolute bottom-0 right-0 cursor-crosshair z-20"
                                        style={{ width: '8px', height: '8px', backgroundColor: '#0068FB', transform: 'translate(50%, 50%)' }}
                                        onMouseDown={(e) => handleFillHandleMouseDown(e, { staffId: teamStaffId, date: dateItem.day, month: dateItem.month })}
                                      />
                                    )}
                                  </button>
                                </td>
                              );
                            })}
                            
                            {/* 月维度：班组行的整月日期单元格（支持点击编辑） */}
                            {viewType === 'month' && dates.map((date) => {
                              const teamStaffId = `team-${team.id}`;
                              const isSelected = selectedCell?.staffId === teamStaffId && selectedCell?.date === date.day;
                              const cellKey = `${teamStaffId}-${date.day}`;
                              const cellData = scheduleData[cellKey];
                              const hasMultipleShifts = cellData && cellData.length > 1;
                              
                              // 检查是否在多选区域内
                              const isInSelectedRange = isCellSelected(teamStaffId, date.day, undefined);
                              const showFillHandle = isLastSelectedCell(teamStaffId, date.day, undefined);
                              
                              return (
                                <td 
                                  key={date.day} 
                                  className="p-0 text-xs text-center border-r border-b border-gray-200"
                                  style={{
                                    backgroundColor: isInSelectedRange ? '#D4E7FF' : (isSelected ? '#CCE7FF' : 'transparent'),
                                    borderColor: isInSelectedRange ? '#0068FB' : (isSelected ? '#4E4EEC' : '#E5E7EB'),
                                    borderWidth: isInSelectedRange ? '2px' : (isSelected ? '2px' : '1px'),
                                    minHeight: '50px',
                                    height: hasMultipleShifts ? 'auto' : '50px',
                                    width: '50px',
                                    minWidth: '50px',
                                    maxWidth: '50px',
                                  }}
                                >
                                  <button
                                    className="w-full h-full flex items-center justify-center hover:bg-gray-100 p-1 relative"
                                    style={{
                                      minHeight: '50px',
                                      backgroundColor: !cellData || cellData.length === 0 ? 'transparent' : undefined,
                                    }}
                                    onMouseEnter={() => {
                                      setHoveredCell({ staffId: teamStaffId, date: date.day });
                                      handleCellMouseEnterForFill({ staffId: teamStaffId, date: date.day, month: undefined });
                                    }}
                                    onClick={(e) => {
                                      if (!isDraggingFillHandle) {
                                        setTriggerElement(e.currentTarget);
                                        setSelectedCell({ staffId: teamStaffId, date: date.day });
                                        setShowScheduleModal(true);
                                        // 初始化选中单元格，以便显示填充柄
                                        setSelectedCells([{ staffId: teamStaffId, date: date.day, month: undefined }]);
                                      }
                                    }}
                                  >
                                    {unsavedCells.has(cellKey) && (
                                      <div className="absolute top-0 right-0 z-10" title="未保存的更改">
                                        <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                          <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                        </svg>
                                      </div>
                                    )}
                                    {cellData && cellData.length > 0 ? (
                                      hasMultipleShifts ? (
                                        <div className="flex flex-col gap-1 items-center justify-center w-full">
                                          {cellData.map((shift, shiftIndex) => (
                                            <div
                                              key={shiftIndex}
                                              className="text-[11px] px-1.5 py-0.5 rounded flex items-center justify-center"
                                              style={{
                                                backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor,
                                                color: shift.shiftId === 'rest' ? '#F5222D' : shift.color,
                                                minWidth: '30px',
                                              }}
                                              onMouseEnter={(e) => {
                                                if (shift.shiftId === 'rest') {
                                                  showShiftTooltip(e, '休息');
                                                } else {
                                                  showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime);
                                                }
                                              }}
                                              onMouseLeave={hideShiftTooltip}
                                            >
                                              {shift.shiftId === 'rest' ? '休' : renderMultipleShiftName(shift.shiftName)}
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <div 
                                          className="w-full h-full flex items-center justify-center"
                                          style={{
                                            backgroundColor: cellData[0].backgroundColor,
                                            color: cellData[0].color,
                                          }}
                                          onMouseEnter={(e) => {
                                            if (cellData[0].shiftId === 'rest') {
                                              showShiftTooltip(e, '休息');
                                            } else {
                                              showShiftTooltip(e, cellData[0].shiftName, cellData[0].time, cellData[0].restTime);
                                            }
                                          }}
                                          onMouseLeave={hideShiftTooltip}
                                        >
                                          {cellData[0].shiftId === 'rest' ? (
                                            <span style={{ color: '#F5222D' }}>休</span>
                                          ) : (
                                            renderMonthShiftName(cellData[0].shiftName)
                                          )}
                                        </div>
                                      )
                                    ) : null}
                                    
                                    {/* 填充柄 - 在选中区域的最后一个单元格右下角显示 */}
                                    {showFillHandle && (
                                      <div
                                        className="absolute bottom-0 right-0 cursor-crosshair z-20"
                                        style={{ width: '8px', height: '8px', backgroundColor: '#0068FB', transform: 'translate(50%, 50%)' }}
                                        onMouseDown={(e) => handleFillHandleMouseDown(e, { staffId: teamStaffId, date: date.day, month: undefined })}
                                      />
                                    )}
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                          
                          {/* 展开后的成员行 */}
                          {expandedTeams.has(team.id) && team.members.map((memberId) => {
                            const staff = staffSchedules.find(s => s.id === memberId);
                            if (!staff) return null;
                            
                            return (
                              <tr key={`member-${staff.id}`} className="hover:bg-gray-50">
                                <td className="px-4 py-1 text-sm text-gray-700 border-r border-b border-gray-200 sticky left-0 bg-white z-10 pl-10" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>
                                  {staff.name}
                                </td>
                                <td className="px-2 py-1 text-xs text-gray-700 border-r border-b border-gray-200 text-center sticky left-[100px] bg-white z-10" style={{ width: '55px', minWidth: '55px', maxWidth: '55px' }}>
                                  产品部
                                </td>
                                <td className="px-2 py-1 text-xs text-gray-700 border-r border-b border-gray-200 text-center sticky left-[155px] bg-white z-10" style={{ width: '50px', minWidth: '50px', maxWidth: '50px' }}>
                                  {staff.scheduledHours}
                                </td>
                                
                                {/* 日维度：96个半小时单元格（与按人员模式相同的完整交互） */}
                                {viewType === 'day' && (
                                  <>
                                    {halfHours.map((halfHourItem, index) => {
                                      const isInDragRange = isHalfHourInDragRange(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                      const isInSelectedRange = isHalfHourInSelectedRange(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                      const isFullHour = halfHourItem.half === 0;
                                      
                                      const showBorder = !(isInDragRange || isInSelectedRange);
                                      const borderStyle = showBorder ? (isFullHour ? '1px dashed #e5e7eb' : '1px dashed #f0f0f0') : 'none';
                                      
                                      const isDragRangeStartPos = isDragRangeStart(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                      const isDragRangeEndPos = isDragRangeEnd(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                      const isSelectedRangeStartPos = isSelectedRangeStart(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                      const isSelectedRangeEndPos = isSelectedRangeEnd(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                      
                                      let backgroundColor = 'transparent';
                                      if (isInDragRange && isDragging) {
                                        backgroundColor = '#7FC4FF';
                                      } else if (isInSelectedRange) {
                                        backgroundColor = '#E0F9E0';
                                      }
                                      
                                      let dragTimeRangeText = '';
                                      let dragHoursText = '';
                                      let dragRangeWidth = 0;
                                      let selectedTimeRangeText = '';
                                      let selectedHoursText = '';
                                      let selectedRangeWidth = 0;
                                      
                                      if ((isDragRangeStartPos || isDragRangeEndPos) && isInDragRange && isDragging && dragStart && dragEnd && dragStaffId === staff.id) {
                                        const startAbs = getAbsoluteHalfHour(dragStart.day, dragStart.hour, dragStart.half);
                                        const endAbs = getAbsoluteHalfHour(dragEnd.day, dragEnd.hour, dragEnd.half);
                                        const min = Math.min(startAbs, endAbs);
                                        const max = Math.max(startAbs, endAbs);
                                        const minData = min === startAbs ? dragStart : dragEnd;
                                        const maxData = max === endAbs ? dragEnd : dragStart;
                                        dragTimeRangeText = `${formatTime(minData.day, minData.hour, minData.half)}-${formatEndTime(maxData.day, maxData.hour, maxData.half)}`;
                                        dragHoursText = calculateHoursDiff(minData.day, minData.hour, minData.half, maxData.day, maxData.hour, maxData.half).toString();
                                        dragRangeWidth = (max - min + 1) * 40;
                                      }
                                      
                                      if ((isSelectedRangeStartPos || isSelectedRangeEndPos) && isInSelectedRange) {
                                        const currentAbs = getAbsoluteHalfHour(halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                        const matchedRangeIndex = selectedHourRanges.findIndex(range => {
                                          if (range.staffId !== staff.id) return false;
                                          const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
                                          const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
                                          return currentAbs >= startAbs && currentAbs <= endAbs;
                                        });
                                        
                                        if (matchedRangeIndex !== -1) {
                                          const matchedRange = selectedHourRanges[matchedRangeIndex];
                                          const timeRange = `${formatTime(matchedRange.startDay, matchedRange.startHour, matchedRange.startHalf)}-${formatEndTime(matchedRange.endDay, matchedRange.endHour, matchedRange.endHalf)}`;
                                          const hours = calculateHoursDiff(matchedRange.startDay, matchedRange.startHour, matchedRange.startHalf, matchedRange.endDay, matchedRange.endHour, matchedRange.endHalf);
                                          selectedTimeRangeText = `临时班次：${timeRange}  工时：${hours.toFixed(2)}`;
                                          selectedHoursText = hours.toFixed(2);
                                          const startAbs = getAbsoluteHalfHour(matchedRange.startDay, matchedRange.startHour, matchedRange.startHalf);
                                          const endAbs = getAbsoluteHalfHour(matchedRange.endDay, matchedRange.endHour, matchedRange.endHalf);
                                          selectedRangeWidth = (endAbs - startAbs + 1) * 40;
                                        }
                                      }
                                      
                                      return (
                                        <td 
                                          key={`${halfHourItem.day}-${halfHourItem.hour}-${halfHourItem.half}-${index}`}
                                          className="p-0 text-xs text-center w-[40px] select-none"
                                          style={{
                                            borderRight: borderStyle,
                                            borderBottom: '1px dashed #e5e7eb',
                                            backgroundColor: backgroundColor,
                                            minHeight: '50px',
                                            height: '50px',
                                            cursor: 'pointer',
                                            overflow: 'visible',
                                          }}
                                          onMouseDown={(e) => handleMouseDown(e, staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half)}
                                          onMouseEnter={() => handleMouseEnter(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half)}
                                          onContextMenu={(e) => {
                                            if (isInSelectedRange && !isDragging) {
                                              e.preventDefault();
                                              e.stopPropagation();
                                              const currentAbs = getAbsoluteHalfHour(halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                              const matchedRangeIndex = selectedHourRanges.findIndex(range => {
                                                if (range.staffId !== staff.id) return false;
                                                const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
                                                const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
                                                return currentAbs >= startAbs && currentAbs <= endAbs;
                                              });
                                              if (matchedRangeIndex !== -1) {
                                                setContextMenu({ visible: true, x: e.clientX, y: e.clientY, rangeIndex: matchedRangeIndex });
                                              }
                                            }
                                          }}
                                        >
                                          <div className="w-full h-full flex items-center justify-center relative" style={{ minHeight: '50px', overflow: 'visible' }}>
                                            {isDragRangeStartPos && dragTimeRangeText && dragRangeWidth > 0 && isDragging && (
                                              <div style={{ position: 'absolute', left: '0', top: '50%', transform: 'translateY(-50%)', width: `${dragRangeWidth}px`, color: '#fff', fontSize: '11px', fontWeight: 500, pointerEvents: 'none', zIndex: 10, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', textAlign: 'center', paddingLeft: '4px', paddingRight: '4px', wordBreak: 'break-all' }} title={dragTimeRangeText}>{dragTimeRangeText}</div>
                                            )}
                                            {isSelectedRangeStartPos && selectedTimeRangeText && selectedRangeWidth > 0 && !isInDragRange && (
                                              <div style={{ position: 'absolute', left: '0', top: '50%', transform: 'translateY(-50%)', width: `${selectedRangeWidth}px`, color: '#333', fontSize: '11px', fontWeight: 500, pointerEvents: 'none', zIndex: 10, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', textAlign: 'center', paddingLeft: '4px', paddingRight: '4px', wordBreak: 'break-all' }} title={selectedTimeRangeText}>{selectedTimeRangeText}</div>
                                            )}
                                            {isDragRangeEndPos && dragHoursText && isDragging && (
                                              <span style={{ position: 'absolute', right: '-8px', top: '-8px', width: '20px', height: '20px', backgroundColor: '#FF5555', color: '#fff', fontSize: '10px', fontWeight: 600, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 11, lineHeight: '1', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>{dragHoursText}</span>
                                            )}
                                            {isSelectedRangeEndPos && selectedHoursText && !isInDragRange && (
                                              <div style={{ position: 'absolute', right: '0', top: '0', width: '0', height: '0', borderStyle: 'solid', borderWidth: '0 20px 20px 0', borderColor: 'transparent #FF5555 transparent transparent', pointerEvents: 'none', zIndex: 11 }} />
                                            )}
                                          </div>
                                        </td>
                                      );
                                    })}
                                  </>
                                )}
                                
                                {/* 周维度 */}
                                {viewType === 'week' && weekDates.map((dateItem, index) => {
                                  const cellKey = `${staff.id}-${dateItem.month}-${dateItem.day}`;
                                  const cellData = scheduleData[cellKey];
                                  const hasMultipleShifts = cellData && cellData.length > 1;
                                  const isSelected = selectedCell?.staffId === staff.id && selectedCell?.date === dateItem.day;
                                  // 特殊处理：陈雪(id=4)在12月4日显示请假标签
                                  const hasLeaveTag = staff.id === 4 && dateItem.day === 4 && dateItem.month === 12;
                                  const hasMultipleItems = hasMultipleShifts || (hasLeaveTag && cellData && cellData.length > 0);
                                  const isInSelectedRange = isCellSelected(staff.id, dateItem.day, dateItem.month);
                                  const showFillHandle = isLastSelectedCell(staff.id, dateItem.day, dateItem.month);
                                  
                                  return (
                                    <td key={index} className="p-0 text-xs text-center border-r border-b border-gray-200" style={{ backgroundColor: isInSelectedRange ? '#D4E7FF' : (isSelected ? '#CCE7FF' : 'transparent'), borderColor: isInSelectedRange ? '#0068FB' : (isSelected ? '#4E4EEC' : '#E5E7EB'), borderWidth: isInSelectedRange ? '2px' : (isSelected ? '2px' : '1px'), minHeight: '50px', height: hasMultipleItems ? 'auto' : '50px' }}>
                                      <button className="w-full h-full flex items-center justify-center hover:bg-gray-100 p-1 relative" style={{ minHeight: '50px', backgroundColor: !cellData || cellData.length === 0 ? 'transparent' : undefined }} onMouseEnter={() => { setHoveredCell({ staffId: staff.id, date: dateItem.day, month: dateItem.month }); handleCellMouseEnterForFill({ staffId: staff.id, date: dateItem.day, month: dateItem.month }); }} onClick={(e) => { if (!isDraggingFillHandle) { setTriggerElement(e.currentTarget); setSelectedCell({ staffId: staff.id, date: dateItem.day, month: dateItem.month }); setShowScheduleModal(true); setSelectedCells([{ staffId: staff.id, date: dateItem.day, month: dateItem.month }]); } }}>
                                        {unsavedCells.has(cellKey) && (<div className="absolute top-0 right-0 z-10" title="未保存的更改"><svg viewBox="0 0 1024 1024" className="w-3 h-3"><path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path></svg></div>)}
                                        {hasLeaveTag ? (
                                          cellData && cellData.length > 0 ? (
                                            <div className="flex flex-col gap-1 items-center justify-center w-full">
                                              {cellData.map((shift, shiftIndex) => (
                                                <div key={shiftIndex} className="text-xs px-1.5 py-0.5 rounded flex items-center justify-center truncate w-full" style={{ backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor, color: shift.shiftId === 'rest' ? '#F5222D' : shift.color, minWidth: '30px' }} onMouseEnter={(e) => { if (shift.shiftId === 'rest') { showShiftTooltip(e, '休息'); } else { showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime); } }} onMouseLeave={hideShiftTooltip}>
                                                  {shift.shiftId === 'rest' ? '休' : shift.shiftName}
                                                </div>
                                              ))}
                                              <div 
                                                className="text-xs px-1.5 py-0.5 rounded w-full" 
                                                style={{ backgroundColor: '#E9EBED', color: '#4b5563', minWidth: '30px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', pointerEvents: 'auto', cursor: 'pointer' }}
                                                onMouseEnter={(e) => showLeaveTooltip(e, '请假【产假（2025-12-04 09:00至2025-12-04 18:00）】')}
                                                onMouseLeave={hideShiftTooltip}
                                              >
                                                请假【产假（2025-12-04 09:00至2025-12-04 18:00）】
                                              </div>
                                            </div>
                                          ) : (
                                            <div 
                                              className="text-xs px-1.5 py-0.5 rounded flex items-center justify-center w-full" 
                                              style={{ backgroundColor: '#E9EBED', color: '#4b5563', minWidth: '30px', pointerEvents: 'auto', cursor: 'pointer' }}
                                              onMouseEnter={(e) => showLeaveTooltip(e, '请假【产假（2025-12-04 09:00至2025-12-04 18:00）】')}
                                              onMouseLeave={hideShiftTooltip}
                                            >
                                              请假【产假（2025-12-04 09:00至2025-12-04 18:00）】
                                            </div>
                                          )
                                        ) : (
                                          cellData && cellData.length > 0 ? (hasMultipleShifts ? (<div className="flex flex-col gap-1 items-center justify-center w-full">{cellData.map((shift, shiftIndex) => (<div key={shiftIndex} className="text-xs px-1.5 py-0.5 rounded flex items-center justify-center truncate w-full" style={{ backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor, color: shift.shiftId === 'rest' ? '#F5222D' : shift.color, minWidth: '30px' }} onMouseEnter={(e) => { if (shift.shiftId === 'rest') { showShiftTooltip(e, '休息'); } else { showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime); } }} onMouseLeave={hideShiftTooltip}>{shift.shiftId === 'rest' ? '休' : shift.shiftName}</div>))}</div>) : (<div className="w-full h-full flex items-center justify-center px-1" style={{ backgroundColor: cellData[0].backgroundColor, color: cellData[0].color }} onMouseEnter={(e) => { if (cellData[0].shiftId === 'rest') { showShiftTooltip(e, '休息'); } else { showShiftTooltip(e, cellData[0].shiftName, cellData[0].time, cellData[0].restTime); } }} onMouseLeave={hideShiftTooltip}>{cellData[0].shiftId === 'rest' ? (<span style={{ color: '#F5222D' }}>休</span>) : (<div className="text-xs truncate w-full text-center">{cellData[0].shiftName}</div>)}</div>)) : null
                                        )}
                                        {showFillHandle && (<div className="absolute bottom-0 right-0 cursor-crosshair z-20" style={{ width: '8px', height: '8px', backgroundColor: '#0068FB', transform: 'translate(50%, 50%)' }} onMouseDown={(e) => handleFillHandleMouseDown(e, { staffId: staff.id, date: dateItem.day, month: dateItem.month })} />)}
                                      </button>
                                    </td>
                                  );
                                })}
                                
                                {/* 月维度 */}
                                {viewType === 'month' && dates.map((date) => {
                                  const isSelected = selectedCell?.staffId === staff.id && selectedCell?.date === date.day;
                                  const cellKey = `${staff.id}-${date.day}`;
                                  const cellData = scheduleData[cellKey];
                                  const hasMultipleShifts = cellData && cellData.length > 1;
                                  // 特殊处理：陈雪(id=4)在12月4日显示"请假"标签
                                  const hasLeaveTag = staff.id === 4 && date.day === 4;
                                  const hasMultipleItems = hasMultipleShifts || (hasLeaveTag && cellData && cellData.length > 0);
                                  const isInSelectedRange = isCellSelected(staff.id, date.day, undefined);
                                  const showFillHandle = isLastSelectedCell(staff.id, date.day, undefined);
                                  
                                  return (
                                    <td key={date.day} className="p-0 text-xs text-center border-r border-b border-gray-200" style={{ backgroundColor: isInSelectedRange ? '#D4E7FF' : (isSelected ? '#CCE7FF' : 'transparent'), borderColor: isInSelectedRange ? '#0068FB' : (isSelected ? '#4E4EEC' : '#E5E7EB'), borderWidth: isInSelectedRange ? '2px' : (isSelected ? '2px' : '1px'), minHeight: '50px', height: hasMultipleItems ? 'auto' : '50px', width: '50px', minWidth: '50px', maxWidth: '50px' }}>
                                      <button className="w-full h-full flex items-center justify-center hover:bg-gray-100 p-1 relative" style={{ minHeight: '50px', backgroundColor: !cellData || cellData.length === 0 ? 'transparent' : undefined }} onMouseEnter={() => { setHoveredCell({ staffId: staff.id, date: date.day }); handleCellMouseEnterForFill({ staffId: staff.id, date: date.day, month: undefined }); }} onClick={(e) => { if (!isDraggingFillHandle) { setTriggerElement(e.currentTarget); setSelectedCell({ staffId: staff.id, date: date.day }); setShowScheduleModal(true); setSelectedCells([{ staffId: staff.id, date: date.day, month: undefined }]); } }}>
                                        {unsavedCells.has(cellKey) && (<div className="absolute top-0 right-0 z-10" title="未保存的更改"><svg viewBox="0 0 1024 1024" className="w-3 h-3"><path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path></svg></div>)}
                                        {hasLeaveTag ? (
                                          cellData && cellData.length > 0 ? (
                                            <div className="flex flex-col gap-1 items-center justify-center w-full">
                                              {cellData.map((shift, shiftIndex) => (
                                                <div key={shiftIndex} className="text-[11px] px-1.5 py-0.5 rounded flex items-center justify-center" style={{ backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor, color: shift.shiftId === 'rest' ? '#F5222D' : shift.color, minWidth: '30px' }} onMouseEnter={(e) => { if (shift.shiftId === 'rest') { showShiftTooltip(e, '休息'); } else { showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime); } }} onMouseLeave={hideShiftTooltip}>
                                                  {shift.shiftId === 'rest' ? '休' : renderMultipleShiftName(shift.shiftName)}
                                                </div>
                                              ))}
                                              <div className="text-[11px] px-1.5 py-0.5 rounded flex items-center justify-center" style={{ backgroundColor: '#E9EBED', color: '#4b5563', minWidth: '30px', pointerEvents: 'auto', cursor: 'pointer' }} onMouseEnter={(e) => showLeaveTooltip(e, '请假【产假（2025-12-04 09:00至2025-12-04 18:00）】')} onMouseLeave={hideShiftTooltip}>
                                                请假
                                              </div>
                                            </div>
                                          ) : (
                                            <div className="text-[11px] px-1.5 py-0.5 rounded flex items-center justify-center" style={{ backgroundColor: '#E9EBED', color: '#4b5563', minWidth: '30px', pointerEvents: 'auto', cursor: 'pointer' }} onMouseEnter={(e) => showLeaveTooltip(e, '请假【产假（2025-12-04 09:00至2025-12-04 18:00）】')} onMouseLeave={hideShiftTooltip}>
                                              请假【产
                                            </div>
                                          )
                                        ) : (
                                          cellData && cellData.length > 0 ? (hasMultipleShifts ? (<div className="flex flex-col gap-1 items-center justify-center w-full">{cellData.map((shift, shiftIndex) => (<div key={shiftIndex} className="text-[11px] px-1.5 py-0.5 rounded flex items-center justify-center" style={{ backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor, color: shift.shiftId === 'rest' ? '#F5222D' : shift.color, minWidth: '30px' }} onMouseEnter={(e) => { if (shift.shiftId === 'rest') { showShiftTooltip(e, '休息'); } else { showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime); } }} onMouseLeave={hideShiftTooltip}>{shift.shiftId === 'rest' ? '休' : renderMultipleShiftName(shift.shiftName)}</div>))}</div>) : (<div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: cellData[0].backgroundColor, color: cellData[0].color }} onMouseEnter={(e) => { if (cellData[0].shiftId === 'rest') { showShiftTooltip(e, '休息'); } else { showShiftTooltip(e, cellData[0].shiftName, cellData[0].time, cellData[0].restTime); } }} onMouseLeave={hideShiftTooltip}>{cellData[0].shiftId === 'rest' ? (<span style={{ color: '#F5222D' }}>休</span>) : renderMonthShiftName(cellData[0].shiftName)}</div>)) : null
                                        )}
                                        {showFillHandle && (<div className="absolute bottom-0 right-0 cursor-crosshair z-20" style={{ width: '8px', height: '8px', backgroundColor: '#0068FB', transform: 'translate(50%, 50%)' }} onMouseDown={(e) => handleFillHandleMouseDown(e, { staffId: staff.id, date: date.day, month: undefined })} />)}
                                      </button>
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </Fragment>
                      ))}
                      
                      {/* 按人员模式：选择了考勤组但没有人员的情况 */}
                      {scheduleType === 'person' && selectedGroup && displayedStaff.length === 0 && (
                        <tr>
                          <td colSpan={3 + (viewType === 'day' ? halfHours.length + 1 : viewType === 'week' ? weekDates.length : dates.length)} className="px-4 py-8 text-center text-gray-500 text-sm">
                            {filteredStaff.length === 0 ? '该考勤组暂无人员' : '未找到匹配的人员'}
                          </td>
                        </tr>
                      )}
                      
                      {/* 按人员模式：显示人员排班数据 */}
                      {scheduleType === 'person' && selectedGroup && displayedStaff.map((staff) => {
                        // 在日维度下，检查该员工是否有排班数据（selectedHourRanges）
                        const hasStaffRanges = viewType === 'day' && selectedHourRanges.some(range => range.staffId === staff.id);
                        // 生成角标��的cellKey（日维度使用staff.id作为key）
                        const staffCellKey = `staff-${staff.id}`;
                        
                        return (
                        <tr key={staff.id} className="hover:bg-gray-50">
                          <td className="px-4 py-1 text-sm text-gray-700 border-r border-b border-gray-200 sticky left-0 bg-white z-10 relative" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>
                            {staff.name}
                            {/* 日维度SaveType角标：显示在姓名列右上角 */}
                            {viewType === 'day' && hasStaffRanges && renderCornerIndicator(staffCellKey)}
                          </td>
                          <td className="px-2 py-1 text-xs text-gray-700 border-r border-b border-gray-200 text-center sticky left-[100px] bg-white z-10" style={{ width: '55px', minWidth: '55px', maxWidth: '55px' }}>
                            产品部
                          </td>
                          <td className="px-2 py-1 text-xs text-gray-700 border-r border-b border-gray-200 text-center sticky left-[155px] bg-white z-10" style={{ width: '50px', minWidth: '50px', maxWidth: '50px' }}>
                            {staff.scheduledHours}
                          </td>
                          
                          {/* 日维度：96个半小时单元格（0-23点，今天+明天） */}
                          {viewType === 'day' && (
                            <>
                              {halfHours.map((halfHourItem, index) => {
                                const isInDragRange = isHalfHourInDragRange(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                const isInSelectedRange = isHalfHourInSelectedRange(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                const isFullHour = halfHourItem.half === 0;
                                
                                // 判断是否在选中区域内，如果是则隐藏内部边框
                                const showBorder = !(isInDragRange || isInSelectedRange);
                                const borderStyle = showBorder ? (isFullHour ? '1px dashed #e5e7eb' : '1px dashed #f0f0f0') : 'none';
                                
                                // 分开判断拖动区域和已选区域的起始/结束位置
                                const isDragRangeStartPos = isDragRangeStart(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                const isDragRangeEndPos = isDragRangeEnd(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                const isSelectedRangeStartPos = isSelectedRangeStart(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                const isSelectedRangeEndPos = isSelectedRangeEnd(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                
                                // 判断背景颜色：正在拖动显示蓝色，已完成显示绿色
                                let backgroundColor = 'transparent';
                                if (isInDragRange && isDragging) {
                                  // 正在拖动中 - 蓝色
                                  backgroundColor = '#7FC4FF';
                                } else if (isInSelectedRange) {
                                  // 已选择完成 - 绿色
                                  backgroundColor = '#E0F9E0';
                                }
                                
                                // 分别计算拖动区域和已选区域的文本（避免相互干扰）
                                let dragTimeRangeText = '';
                                let dragHoursText = '';
                                let dragRangeWidth = 0;
                                
                                let selectedTimeRangeText = '';
                                let selectedHoursText = '';
                                let selectedRangeWidth = 0;
                                
                                // 计算正在拖动的区域文本
                                if ((isDragRangeStartPos || isDragRangeEndPos) && isInDragRange && isDragging && dragStart && dragEnd && dragStaffId === staff.id) {
                                  const startAbs = getAbsoluteHalfHour(dragStart.day, dragStart.hour, dragStart.half);
                                  const endAbs = getAbsoluteHalfHour(dragEnd.day, dragEnd.hour, dragEnd.half);
                                  const min = Math.min(startAbs, endAbs);
                                  const max = Math.max(startAbs, endAbs);
                                  const minData = min === startAbs ? dragStart : dragEnd;
                                  const maxData = max === endAbs ? dragEnd : dragStart;
                                  // 使用 formatTime 显示开始时间，formatEndTime 显示结束时间
                                  dragTimeRangeText = `${formatTime(minData.day, minData.hour, minData.half)}-${formatEndTime(maxData.day, maxData.hour, maxData.half)}`;
                                  dragHoursText = calculateHoursDiff(minData.day, minData.hour, minData.half, maxData.day, maxData.hour, maxData.half).toString();
                                  dragRangeWidth = (max - min + 1) * 40; // 每个格子40px
                                }
                                
                                // 计算已选择的区域文本（独立计算，不受拖动影响）
                                if ((isSelectedRangeStartPos || isSelectedRangeEndPos) && isInSelectedRange) {
                                  // 查找当前单元格所属的已选范围
                                  const currentAbs = getAbsoluteHalfHour(halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                  const matchedRangeIndex = selectedHourRanges.findIndex(range => {
                                    if (range.staffId !== staff.id) return false;
                                    const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
                                    const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
                                    return currentAbs >= startAbs && currentAbs <= endAbs;
                                  });
                                  
                                  if (matchedRangeIndex !== -1) {
                                    const matchedRange = selectedHourRanges[matchedRangeIndex];
                                    // 使用 formatTime 显示开始时间，formatEndTime 显示结束时间
                                    const timeRange = `${formatTime(matchedRange.startDay, matchedRange.startHour, matchedRange.startHalf)}-${formatEndTime(matchedRange.endDay, matchedRange.endHour, matchedRange.endHalf)}`;
                                    const hours = calculateHoursDiff(matchedRange.startDay, matchedRange.startHour, matchedRange.startHalf, matchedRange.endDay, matchedRange.endHour, matchedRange.endHalf);
                                    selectedTimeRangeText = `临时班次：${timeRange}  工时：${hours.toFixed(2)}`;
                                    selectedHoursText = hours.toFixed(2);
                                    const startAbs = getAbsoluteHalfHour(matchedRange.startDay, matchedRange.startHour, matchedRange.startHalf);
                                    const endAbs = getAbsoluteHalfHour(matchedRange.endDay, matchedRange.endHour, matchedRange.endHalf);
                                    selectedRangeWidth = (endAbs - startAbs + 1) * 40;
                                  }
                                }
                                
                                return (
                                  <td 
                                    key={`${halfHourItem.day}-${halfHourItem.hour}-${halfHourItem.half}-${index}`}
                                    className="p-0 text-xs text-center w-[40px] select-none"
                                    style={{
                                      borderRight: borderStyle,
                                      borderBottom: '1px dashed #e5e7eb',
                                      backgroundColor: backgroundColor,
                                      minHeight: '50px',
                                      height: '50px',
                                      cursor: 'pointer',
                                      overflow: 'visible',
                                    }}
                                    onMouseDown={(e) => handleMouseDown(e, staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half)}
                                    onMouseEnter={() => handleMouseEnter(staff.id, halfHourItem.day, halfHourItem.hour, halfHourItem.half)}
                                    onContextMenu={(e) => {
                                      // 右键点击已选区域时显示菜单
                                      if (isInSelectedRange && !isDragging) {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        const currentAbs = getAbsoluteHalfHour(halfHourItem.day, halfHourItem.hour, halfHourItem.half);
                                        const matchedRangeIndex = selectedHourRanges.findIndex(range => {
                                          if (range.staffId !== staff.id) return false;
                                          const startAbs = getAbsoluteHalfHour(range.startDay, range.startHour, range.startHalf);
                                          const endAbs = getAbsoluteHalfHour(range.endDay, range.endHour, range.endHalf);
                                          return currentAbs >= startAbs && currentAbs <= endAbs;
                                        });
                                        if (matchedRangeIndex !== -1) {
                                          setContextMenu({
                                            visible: true,
                                            x: e.clientX,
                                            y: e.clientY,
                                            rangeIndex: matchedRangeIndex
                                          });
                                        }
                                      }
                                    }}
                                  >
                                    <div
                                      className="w-full h-full flex items-center justify-center relative"
                                      style={{
                                        minHeight: '50px',
                                        overflow: 'visible',
                                      }}
                                    >
                                      {/* 显示拖动区域的时间段文本 */}
                                      {isDragRangeStartPos && dragTimeRangeText && dragRangeWidth > 0 && isDragging && (
                                        <div 
                                          style={{ 
                                            position: 'absolute',
                                            left: '0',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            width: `${dragRangeWidth}px`,
                                            color: '#fff',
                                            fontSize: '11px',
                                            fontWeight: 500,
                                            pointerEvents: 'none',
                                            zIndex: 10,
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                            textAlign: 'center',
                                            paddingLeft: '4px',
                                            paddingRight: '4px',
                                            wordBreak: 'break-all'
                                          }}
                                          title={dragTimeRangeText}
                                        >
                                          {dragTimeRangeText}
                                        </div>
                                      )}
                                      
                                      {/* 显示已选区域的时间段文本（不在拖动范围内时显示） */}
                                      {isSelectedRangeStartPos && selectedTimeRangeText && selectedRangeWidth > 0 && !isInDragRange && (
                                        <div 
                                          style={{ 
                                            position: 'absolute',
                                            left: '0',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            width: `${selectedRangeWidth}px`,
                                            color: '#333',
                                            fontSize: '11px',
                                            fontWeight: 500,
                                            pointerEvents: 'none',
                                            zIndex: 10,
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                            textAlign: 'center',
                                            paddingLeft: '4px',
                                            paddingRight: '4px',
                                            wordBreak: 'break-all'
                                          }}
                                          title={selectedTimeRangeText}
                                        >
                                          {selectedTimeRangeText}
                                        </div>
                                      )}
                                      
                                      {/* 显示拖动区域的小时数徽章 */}
                                      {isDragRangeEndPos && dragHoursText && isDragging && (
                                        <span style={{ 
                                            position: 'absolute',
                                            right: '-8px',
                                            top: '-8px',
                                            width: '20px',
                                            height: '20px',
                                            backgroundColor: '#FF5555',
                                            color: '#fff',
                                            fontSize: '10px',
                                            fontWeight: 600,
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            pointerEvents: 'none',
                                            zIndex: 11,
                                            lineHeight: '1',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                          }}>
                                            {dragHoursText}
                                          </span>
                                      )}
                                      
                                      {/* 显示已选区域的三角形标记（不在拖动范围内时显示） */}
                                      {isSelectedRangeEndPos && selectedHoursText && !isInDragRange && (
                                        <div style={{ 
                                          position: 'absolute',
                                          right: '0',
                                          top: '0',
                                          width: '0',
                                          height: '0',
                                          borderStyle: 'solid',
                                          borderWidth: '0 20px 20px 0',
                                          borderColor: 'transparent #FF5555 transparent transparent',
                                          pointerEvents: 'none',
                                          zIndex: 11
                                        }} />
                                      )}
                                    </div>
                                  </td>
                                );
                              })}
                            </>
                          )}
                          
                          {/* 周维度：显示一周日期单元格 */}
                          {viewType === 'week' && weekDates.map((dateItem, index) => {
                            const cellKey = `${staff.id}-${dateItem.month}-${dateItem.day}`;
                            const cellData = scheduleData[cellKey];
                            const hasMultipleShifts = cellData && cellData.length > 1;
                            const isSelected = selectedCell?.staffId === staff.id && selectedCell?.date === dateItem.day;
                            // 特殊处理：陈雪(id=4)在12月4日显示请假标签
                            const hasLeaveTag = staff.id === 4 && dateItem.day === 4 && dateItem.month === 12;
                            const hasMultipleItems = hasMultipleShifts || (hasLeaveTag && cellData && cellData.length > 0);
                            
                            // 检查是否在多选区域内
                            const isInSelectedRange = isCellSelected(staff.id, dateItem.day, dateItem.month);
                            const showFillHandle = isLastSelectedCell(staff.id, dateItem.day, dateItem.month);
                            
                            return (
                              <td 
                                key={index} 
                                className="p-0 text-xs text-center border-r border-b border-gray-200"
                                style={{
                                  backgroundColor: isInSelectedRange ? '#D4E7FF' : (isSelected ? '#CCE7FF' : 'transparent'),
                                  borderColor: isInSelectedRange ? '#0068FB' : (isSelected ? '#4E4EEC' : '#E5E7EB'),
                                  borderWidth: isInSelectedRange ? '2px' : (isSelected ? '2px' : '1px'),
                                  height: hasMultipleItems ? 'auto' : '50px',
                                  minHeight: '50px',
                                }}
                              >
                                {/* 排班单元格，可点击编辑 */}
                                <button
                                  className="w-full h-full flex items-center justify-center hover:bg-gray-100 p-1 relative"
                                  style={{
                                    minHeight: '50px',
                                    backgroundColor: !cellData || cellData.length === 0 ? 'transparent' : undefined,
                                  }}
                                  onMouseEnter={() => {
                                    setHoveredCell({ staffId: staff.id, date: dateItem.day, month: dateItem.month });
                                    handleCellMouseEnterForFill({ staffId: staff.id, date: dateItem.day, month: dateItem.month });
                                  }}
                                  onClick={(e) => {
                                    if (!isDraggingFillHandle) {
                                      setTriggerElement(e.currentTarget);
                                      setSelectedCell({ staffId: staff.id, date: dateItem.day, month: dateItem.month });
                                      setShowScheduleModal(true);
                                      // 初始化选中单元格，以便显示填充柄
                                      setSelectedCells([{ staffId: staff.id, date: dateItem.day, month: dateItem.month }]);
                                    }
                                  }}
                                >
                                  {/* 角标指示器 */}
                                  {renderCornerIndicator(cellKey, dateItem.month, dateItem.day)}
                                  
                                  {/* 填充柄 - 在选中区域的最后一个单元格右下角显示 */}
                                  {showFillHandle && (
                                    <div
                                      className="absolute bottom-0 right-0 cursor-crosshair z-20"
                                      style={{ width: '8px', height: '8px', backgroundColor: '#0068FB', transform: 'translate(50%, 50%)' }}
                                      onMouseDown={(e) => handleFillHandleMouseDown(e, { staffId: staff.id, date: dateItem.day, month: dateItem.month })}
                                    />
                                  )}
                                  {hasLeaveTag ? (
                                    cellData && cellData.length > 0 ? (
                                      <div className="flex flex-col gap-1 items-center justify-center w-full">
                                        {cellData.map((shift, shiftIndex) => (
                                          <div
                                            key={shiftIndex}
                                            className="text-xs px-1.5 py-0.5 rounded flex items-center justify-center truncate w-full"
                                            style={{
                                              backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor,
                                              color: shift.shiftId === 'rest' ? '#F5222D' : shift.color,
                                              minWidth: '30px',
                                            }}
                                            onMouseEnter={(e) => {
                                              if (shift.shiftId === 'rest') {
                                                showShiftTooltip(e, '休息');
                                              } else {
                                                showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime);
                                              }
                                            }}
                                            onMouseLeave={hideShiftTooltip}
                                          >
                                            {shift.shiftId === 'rest' ? '休' : shift.shiftName}
                                          </div>
                                        ))}
                                        <div 
                                          className="text-xs px-1.5 py-0.5 rounded w-full" 
                                          style={{ backgroundColor: '#E9EBED', color: '#4b5563', minWidth: '30px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', pointerEvents: 'auto', cursor: 'pointer' }}
                                          onMouseEnter={(e) => showLeaveTooltip(e, '请假【产假（2025-12-04 09:00至2025-12-04 18:00）】')}
                                          onMouseLeave={hideShiftTooltip}
                                        >
                                          请假【产假（2025-12-04 09:00至2025-12-04 18:00）】
                                        </div>
                                      </div>
                                    ) : (
                                      <div 
                                        className="text-xs px-1.5 py-0.5 rounded flex items-center justify-center w-full" 
                                        style={{ backgroundColor: '#E9EBED', color: '#4b5563', minWidth: '30px' }}
                                        onMouseEnter={(e) => showLeaveTooltip(e, '请假【产假（2025-12-04 09:00至2025-12-04 18:00）】')}
                                        onMouseLeave={hideShiftTooltip}
                                      >
                                        请假【产假（2025-12-04 09:00至2025-12-04 18:00）】
                                      </div>
                                    )
                                  ) : (
                                    cellData && cellData.length > 0 ? (
                                      hasMultipleShifts ? (
                                        // 多个班次：纵向排列
                                        <div className="flex flex-col gap-1 items-center justify-center w-full">
                                          {cellData.map((shift, shiftIndex) => (
                                            <div
                                              key={shiftIndex}
                                              className="text-xs px-1.5 py-0.5 rounded flex items-center justify-center truncate w-full"
                                              style={{
                                                backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor,
                                                color: shift.shiftId === 'rest' ? '#F5222D' : shift.color,
                                                minWidth: '30px',
                                              }}
                                              onMouseEnter={(e) => {
                                                if (shift.shiftId === 'rest') {
                                                  showShiftTooltip(e, '休息');
                                                } else {
                                                  showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime);
                                                }
                                              }}
                                              onMouseLeave={hideShiftTooltip}
                                            >
                                              {shift.shiftId === 'rest' ? '休' : shift.shiftName}
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        // 单个班次：一行显示
                                        <div 
                                          className="w-full h-full flex items-center justify-center px-1"
                                          style={{
                                            backgroundColor: cellData[0].backgroundColor,
                                            color: cellData[0].color,
                                          }}
                                          onMouseEnter={(e) => {
                                            if (cellData[0].shiftId === 'rest') {
                                              showShiftTooltip(e, '休息');
                                            } else {
                                            showShiftTooltip(e, cellData[0].shiftName);
                                          }
                                        }}
                                        onMouseLeave={hideShiftTooltip}
                                      >
                                        {cellData[0].shiftId === 'rest' ? (
                                          <span style={{ color: '#F5222D' }}>休</span>
                                        ) : (
                                          <div className="text-xs truncate w-full text-center">
                                            {cellData[0].shiftName}
                                          </div>
                                        )}
                                      </div>
                                    )
                                  ) : null
                                )}
                                </button>
                              </td>
                            );
                          })}
                          
                          {/* 月维度：显示日期单元格 */}
                          {viewType === 'month' && dates.map((date) => {
                            const isSelected = selectedCell?.staffId === staff.id && selectedCell?.date === date.day;
                            const cellKey = `${staff.id}-${date.day}`;
                            const cellData = scheduleData[cellKey];
                            const hasMultipleShifts = cellData && cellData.length > 1;
                            // 特殊处理：陈雪(id=4)在12月4日显示"请假"标签
                            const hasLeaveTag = staff.id === 4 && date.day === 4;
                            const hasMultipleItems = hasMultipleShifts || (hasLeaveTag && cellData && cellData.length > 0);
                            
                            // 检查是否在多选区域内
                            const isInSelectedRange = isCellSelected(staff.id, date.day, undefined);
                            const showFillHandle = isLastSelectedCell(staff.id, date.day, undefined);
                            
                            return (
                              <td 
                                key={date.day} 
                                className="p-0 text-xs text-center border-r border-b border-gray-200"
                                style={{
                                  backgroundColor: isInSelectedRange ? '#D4E7FF' : (isSelected ? '#CCE7FF' : 'transparent'),
                                  borderColor: isInSelectedRange ? '#0068FB' : (isSelected ? '#4E4EEC' : '#E5E7EB'),
                                  borderWidth: isInSelectedRange ? '2px' : (isSelected ? '2px' : '1px'),
                                  minHeight: '50px',
                                  width: '50px',
                                  minWidth: '50px',
                                  maxWidth: '50px',
                                  height: hasMultipleItems ? 'auto' : '50px',
                                }}
                              >
                                {/* ���班单元格，可点击编辑 */}
                                <button
                                  className="w-full h-full flex items-center justify-center hover:bg-gray-100 p-1 relative"
                                  style={{
                                    minHeight: '50px',
                                    backgroundColor: !cellData || cellData.length === 0 ? 'transparent' : undefined,
                                  }}
                                  onMouseEnter={() => {
                                    setHoveredCell({ staffId: staff.id, date: date.day });
                                    handleCellMouseEnterForFill({ staffId: staff.id, date: date.day, month: undefined });
                                  }}
                                  onClick={(e) => {
                                    if (!isDraggingFillHandle) {
                                      setTriggerElement(e.currentTarget);
                                      setSelectedCell({ staffId: staff.id, date: date.day });
                                      setShowScheduleModal(true);
                                      // 初始化选中单元格，以便显示填充柄
                                      setSelectedCells([{ staffId: staff.id, date: date.day, month: undefined }]);
                                    }
                                  }}
                                >
                                  {/* 未保存更改指示器 - 单元格内部右上角红色三角形 */}
                                  {/* 角标指示器 */}
                                  {renderCornerIndicator(cellKey, undefined, date.day)}
                                  
                                  {/* 填充柄 - 在选中区域的最后一个单元格右下角显示 */}
                                  {showFillHandle && (
                                    <div
                                      className="absolute bottom-0 right-0 cursor-crosshair z-20"
                                      style={{ width: '8px', height: '8px', backgroundColor: '#0068FB', transform: 'translate(50%, 50%)' }}
                                      onMouseDown={(e) => handleFillHandleMouseDown(e, { staffId: staff.id, date: date.day, month: undefined })}
                                    />
                                  )}
                                  {hasLeaveTag ? (
                                    cellData && cellData.length > 0 ? (
                                      <div className="flex flex-col gap-1 items-center justify-center w-full">
                                        {cellData.map((shift, index) => (
                                          <div
                                            key={index}
                                            className="text-[11px] px-1.5 py-0.5 rounded flex items-center justify-center"
                                            style={{
                                              backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor,
                                              color: shift.shiftId === 'rest' ? '#F5222D' : shift.color,
                                              minWidth: '30px',
                                            }}
                                            onMouseEnter={(e) => {
                                              if (shift.shiftId === 'rest') {
                                                showShiftTooltip(e, '休息');
                                              } else {
                                                showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime);
                                              }
                                            }}
                                            onMouseLeave={hideShiftTooltip}
                                          >
                                            {shift.shiftId === 'rest' ? '休' : renderMultipleShiftName(shift.shiftName)}
                                          </div>
                                        ))}
                                        <div className="text-[11px] px-1.5 py-0.5 rounded flex items-center justify-center" style={{ backgroundColor: '#E9EBED', color: '#4b5563', minWidth: '30px', pointerEvents: 'auto', cursor: 'pointer' }} onMouseEnter={(e) => showLeaveTooltip(e, '请假【产假（2025-12-04 09:00至2025-12-04 18:00）】')} onMouseLeave={hideShiftTooltip}>
                                          请假
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="text-[11px] px-1.5 py-0.5 rounded flex items-center justify-center" style={{ backgroundColor: '#E9EBED', color: '#4b5563', minWidth: '30px', pointerEvents: 'auto', cursor: 'pointer' }} onMouseEnter={(e) => showLeaveTooltip(e, '请假【产假（2025-12-04 09:00至2025-12-04 18:00）】')} onMouseLeave={hideShiftTooltip}>
                                        请假【产
                                      </div>
                                    )
                                  ) : (
                                    cellData && cellData.length > 0 ? (
                                      hasMultipleShifts ? (
                                        // 多个班次：纵向排列
                                        <div className="flex flex-col gap-1 items-center justify-center w-full">
                                          {cellData.map((shift, index) => (
                                            <div
                                              key={index}
                                              className="text-[11px] px-1.5 py-0.5 rounded flex items-center justify-center"
                                              style={{
                                                backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor,
                                                color: shift.shiftId === 'rest' ? '#F5222D' : shift.color,
                                                minWidth: '30px',
                                              }}
                                              onMouseEnter={(e) => {
                                                if (shift.shiftId === 'rest') {
                                                  showShiftTooltip(e, '休息');
                                                } else {
                                                  showShiftTooltip(e, shift.shiftName, shift.time, shift.restTime);
                                                }
                                              }}
                                              onMouseLeave={hideShiftTooltip}
                                            >
                                              {shift.shiftId === 'rest' ? '休' : renderMultipleShiftName(shift.shiftName)}
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        // 单个班次：最多4个汉字/8个英文数字，分两行
                                        <div 
                                          className="w-full h-full flex items-center justify-center"
                                          style={{
                                            backgroundColor: cellData[0].backgroundColor,
                                            color: cellData[0].color,
                                          }}
                                          onMouseEnter={(e) => {
                                            if (cellData[0].shiftId === 'rest') {
                                              showShiftTooltip(e, '休息');
                                            } else {
                                              showShiftTooltip(e, cellData[0].shiftName);
                                            }
                                          }}
                                          onMouseLeave={hideShiftTooltip}
                                        >
                                          {cellData[0].shiftId === 'rest' ? (
                                            <span style={{ color: '#F5222D' }}>休</span>
                                          ) : (
                                            renderMonthShiftName(cellData[0].shiftName)
                                          )}
                                        </div>
                                      )
                                    ) : null
                                  )}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* 分页器 */}
              <div className="py-3 flex items-center justify-end gap-4 bg-white" style={{ 
                paddingLeft: '24px', 
                paddingRight: '24px'
              }}>
                <div className="text-sm text-gray-600">
                  共 {scheduleType === 'group' ? filteredTeams.reduce((sum, team) => sum + team.members.length, 0) : filteredStaff.length} 条记录
                </div>
                <div className="flex items-center gap-2">
                  <select className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-[#0189FF]">
                    <option>10条/页</option>
                    <option>15条/页</option>
                    <option>20条/页</option>
                    <option>50条/页</option>
                    <option>100条/页</option>
                  </select>
                  <button className="w-8 h-8 flex items-center justify-center text-sm border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed" disabled>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button className="w-8 h-8 flex items-center justify-center text-sm bg-[#0189FF] text-white rounded">1</button>
                  <button className="w-8 h-8 flex items-center justify-center text-sm border border-gray-300 rounded hover:bg-gray-100">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              </>
            )}

            {/* 按班次排班表格 */}
            {scheduleType === 'shift' && selectedGroup && (viewType === 'week' || viewType === 'month') && (
              <>
              <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                <div className="border border-gray-200 rounded relative overflow-x-auto overflow-y-auto" style={{ maxHeight: isFullscreen ? 'calc(100vh - 180px)' : 'calc(100vh - 480px)', width: '100%', boxSizing: 'border-box' }}>
                  <table className="border-collapse" style={{ width: viewType === 'week' ? '100%' : 'max-content', minWidth: viewType === 'week' ? '100%' : 'auto', tableLayout: viewType === 'week' ? 'fixed' : 'auto' }}>
                    <colgroup>
                      {/* 固定列 */}
                      <col style={{ width: '100px' }} />
                      <col style={{ width: '55px' }} />
                      <col style={{ width: '55px' }} />
                      {/* 非固定列 */}
                      {viewType === 'week' && weekDates.map((_, idx) => (
                        <col key={`col-shift-week-${idx}`} />
                      ))}
                      {viewType === 'month' && dates.map((_, idx) => (
                        <col key={`col-shift-month-${idx}`} style={{ width: '50px' }} />
                      ))}
                    </colgroup>
                    <thead style={{ backgroundColor: '#F8F8F9' }}>
                      <tr>
                        {/* 固定列1: 班次 */}
                        <th className="px-4 py-2 text-sm border-r border-b border-gray-200 text-left sticky left-0 z-20 font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', color: '#717375', backgroundColor: '#F8F8F9' }}>
                          班次
                        </th>
                        {/* 固定列2: 已发生工时 */}
                        <th className="px-2 py-2 text-xs border-r border-b border-gray-200 text-center sticky left-[100px] z-20 font-normal" style={{ width: '55px', minWidth: '55px', maxWidth: '55px', color: '#717375', backgroundColor: '#F8F8F9' }}>
                          <div className="leading-tight break-words">
                            已发生工时
                          </div>
                        </th>
                        {/* 固定列3: 已排工时 */}
                        <th className="px-2 py-2 text-xs border-r border-b border-gray-200 text-center sticky left-[155px] z-20 font-normal" style={{ width: '55px', minWidth: '55px', maxWidth: '55px', color: '#717375', backgroundColor: '#F8F8F9' }}>
                          <div className="leading-tight flex items-center justify-center gap-1">
                            <span>已排工时</span>
            <HelpCircle className="w-3 h-3 text-blue-400" />
                          </div>
                        </th>

                        {/* 周维度：显示一周日期 */}
                        {viewType === 'week' && weekDates.map((dateItem, index) => (
                          <th
                            key={index}
                            className="px-2 py-3 text-xs text-center border-r border-b border-gray-200 min-w-[50px] relative font-normal"
                            style={{ color: dateItem.isWeekend ? 'rgb(0, 104, 251)' : '#717375' }}
                          >
                            {/* 日期类型角标（左上角） */}
                            {renderDateTypeIndicator(dateItem.month, dateItem.day)}
                            <div className="leading-tight">{dateItem.day}</div>
                            <div className="leading-tight">{['一', '二', '三', '四', '五', '六', '日'][dateItem.date.getDay() === 0 ? 6 : dateItem.date.getDay() - 1]}</div>
                          </th>
                        ))}

                        {/* 月维度：显示日期列 */}
                        {viewType === 'month' && dates.map((date) => {
                          const [year, monthStr] = selectedDate.split('-');
                          const monthNum = parseInt(monthStr);
                          return (
                          <th
                            key={date.day}
                            className="px-2 py-3 text-xs text-center border-r border-b border-gray-200 relative font-normal"
                            style={{ color: date.isWeekend ? 'rgb(0, 104, 251)' : '#717375', width: '50px', minWidth: '50px', maxWidth: '50px' }}
                          >
                            {/* 日期类型角标（左上角） */}
                            {renderDateTypeIndicator(monthNum, date.day)}
                            <div className="leading-tight">{date.day}</div>
                            <div className="leading-tight">{date.dayOfWeek}</div>
                          </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {getCurrentShifts().map((shift, shiftIndex) => {
                        // 排除"休息"班次
                        if (shift.name.startsWith('休息')) return null;
                        
                        return (
                          <tr key={shiftIndex} className="hover:bg-gray-50">
                            {/* 班次名称 */}
                            <td className="px-4 py-1 text-sm text-gray-700 border-r border-b border-gray-200 sticky left-0 bg-white z-10" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>
                              <div className="flex items-center gap-2">
                                <span>{shift.name}</span>
                              </div>
                            </td>
                            {/* 已发生工时 */}
                            <td className="px-2 py-1 text-xs text-center border-r border-b border-gray-200 sticky left-[100px] bg-white z-10" style={{ width: '55px', minWidth: '55px', maxWidth: '55px' }}>
                              <div>- -</div>
                            </td>
                            {/* 已排工时 */}
                            <td className="px-2 py-1 text-xs text-center border-r border-b border-gray-200 sticky left-[155px] bg-white z-10" style={{ width: '55px', minWidth: '55px', maxWidth: '55px' }}>
                              <div>0</div>
                            </td>

                            {/* 周维度：显示每天的排班人数 */}
                            {viewType === 'week' && weekDates.map((dateItem, index) => {
                              const cellKey = `${shift.name}-${dateItem.month}-${dateItem.day}`;
                              const cellData = shiftScheduleData[cellKey];
                              const count = cellData?.count || 0;
                              
                              return (
                                <td
                                  key={index}
                                  className="p-0 text-xs text-center border-r border-b border-gray-200 min-w-[50px]"
                                  style={{ minHeight: '40px' }}
                                >
                                  <button
                                    className="w-full h-full flex items-center justify-center hover:bg-gray-100 p-1 min-h-[40px] relative"
                                    onClick={() => {
                                      // TODO: 打开选择人员弹窗
                                      console.log('Click shift cell:', shift.name, dateItem);
                                    }}
                                  >
                                    {/* 角标指示器（右上角） */}
                                    {renderCornerIndicator(cellKey, dateItem.month, dateItem.day)}
                                    <span className="text-blue-600 underline">{count}人</span>
                                  </button>
                                </td>
                              );
                            })}

                            {/* 月维度：显示每天的排班人数 */}
                            {viewType === 'month' && dates.map((date) => {
                              const cellKey = `${shift.name}-${new Date(selectedDate).getMonth() + 1}-${date.day}`;
                              const cellData = shiftScheduleData[cellKey];
                              const count = cellData?.count || 0;
                              
                              return (
                                <td
                                  key={date.day}
                                  className="p-0 text-xs text-center border-r border-b border-gray-200"
                                  style={{ minHeight: '40px', width: '50px', minWidth: '50px', maxWidth: '50px' }}
                                >
                                  <button
                                    className="w-full h-full flex items-center justify-center hover:bg-gray-100 p-1 min-h-[40px] relative"
                                    onClick={() => {
                                      // TODO: ���开选择人员弹窗
                                      console.log('Click shift cell:', shift.name, date);
                                    }}
                                  >
                                    {/* 角标指示器（右上角） */}
                                    {(() => {
                                      const [year, monthStr] = selectedDate.split('-');
                                      const monthNum = parseInt(monthStr);
                                      return renderCornerIndicator(cellKey, monthNum, date.day);
                                    })()}
                                    <span className="text-blue-600 underline whitespace-nowrap">{count}人</span>
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* 分页器 */}
              <div className="px-4 py-3 flex items-center justify-end" style={{
                backgroundColor: isFullscreen ? '#ffffff' : '#f9fafb'
              }}>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-600">
                    共 {getCurrentShifts().filter(s => !s.name.startsWith('休息')).length} 条数据
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed" disabled>
                      上一页
                    </button>
                    <div className="flex items-center gap-1">
                      <button className="px-3 py-1 text-sm bg-[#0189FF] text-white rounded">1</button>
                      <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100">2</button>
                      <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100">3</button>
                    </div>
                    <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100">
                      下一页
                    </button>
                    <select className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-[#0189FF]">
                      <option>10条/页</option>
                      <option>20条/页</option>
                      <option>50条/页</option>
                    </select>
                  </div>
                </div>
              </div>
              </>
            )}

            {/* 排班统计表 - 按班组模式和按班次模式下不显示，全屏模式下也不显示 */}
            {!isFullscreen && scheduleType !== 'group' && scheduleType !== 'shift' && (
            <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              <div className="border border-gray-200 rounded relative overflow-x-auto overflow-y-auto" style={{ maxHeight: isFullscreen ? 'calc(100vh - 220px)' : 'calc(100vh - 480px)', width: '100%', boxSizing: 'border-box' }}>
                <table className="border-collapse" style={{ width: viewType === 'week' ? '100%' : 'max-content', minWidth: viewType === 'week' ? '100%' : 'auto', tableLayout: viewType === 'week' ? 'fixed' : 'auto' }}>
                  <colgroup>
                    {/* 固定列 */}
                    <col style={{ width: '216px' }} />
                    {/* 非固定列 */}
                    {viewType === 'day' && fullHours.map((_, idx) => (
                      <col key={`col-stats-day-${idx}`} style={{ width: '80px' }} />
                    ))}
                    {viewType === 'week' && weekDates.map((_, idx) => (
                      <col key={`col-stats-week-${idx}`} />
                    ))}
                    {viewType === 'month' && dates.map((_, idx) => (
                      <col key={`col-stats-month-${idx}`} style={{ width: '50px' }} />
                    ))}
                  </colgroup>
                  <thead style={{ backgroundColor: '#F8F8F9' }}>
                    <tr>
                      {/* 固定: 合计 */}
                      <th className="px-4 py-3 text-sm border-r border-gray-200 text-center sticky left-0 z-20 font-normal" style={{ width: '216px', minWidth: '216px', maxWidth: '216px', color: '#717375', backgroundColor: '#F8F8F9' }}>
                        合计
                      </th>
                      
                      {/* 日维度：48个整小时格子（0-23点，今天+明天），每2个半小时格子合并为1个整小时格子 */}
                      {viewType === 'day' && fullHours.map((hourItem, index) => {
                        // 隐藏第一个0点标签
                        const shouldShowLabel = !(hourItem.day === 0 && hourItem.hour === 0);
                        return (
                          <th
                            key={`${hourItem.day}-${hourItem.hour}-${index}`}
                            className="px-2 py-2 text-xs text-center min-w-[80px] font-normal"
                            style={{ borderRight: 'none', borderBottom: '1px dashed #e5e7eb', position: 'relative', color: '#717375' }}
                          >
                            {shouldShowLabel && (
                              <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10">
                                <span className="text-xs whitespace-nowrap" style={{ color: '#999' }}>
                                  {hourItem.hour}点
                                </span>
                              </div>
                            )}
                          </th>
                        );
                      })}
                      
                      {/* 周���度：显示一周日期 */}
                      {viewType === 'week' && weekDates.map((dateItem, index) => (
                        <th
                          key={index}
                          className="px-2 py-3 text-xs text-center border-r border-gray-200 relative font-normal"
                          style={{ color: dateItem.isWeekend ? 'rgb(0, 104, 251)' : '#717375' }}
                        >
                          {renderDateTypeIndicator(dateItem.month, dateItem.day)}
                          <div className="leading-tight">{dateItem.dayOfWeek}</div>
                          <div className="leading-tight">{dateItem.month}/{dateItem.day.toString().padStart(2, '0')}</div>
                        </th>
                      ))}
                      
                      {/* 月维度：显示日期列 */}
                      {viewType === 'month' && dates.map((date) => {
                        const [year, monthStr] = selectedDate.split('-');
                        const monthNum = parseInt(monthStr);
                        return (
                        <th
                          key={date.day}
                          className="px-2 py-3 text-xs text-center border-r border-gray-200 relative font-normal"
                          style={{ color: date.isWeekend ? 'rgb(0, 104, 251)' : '#717375', width: '50px', minWidth: '50px', maxWidth: '50px' }}
                        >
                          {renderDateTypeIndicator(monthNum, date.day)}
                          <div className="leading-tight">{date.day === 1 ? getMonthDisplay() : date.day}</div>
                          <div className="leading-tight">{date.dayOfWeek}</div>
                        </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {/* 休息行 */}
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-700 border-r border-gray-200 text-center sticky left-0 bg-white z-10">
                        休息
                      </td>
                      
                      {/* 日维度：48个整小时格子（0-23点，今天+明天） */}
                      {viewType === 'day' && fullHours.map((hourItem, index) => {
                        const stats = calculateFullHourStats(hourItem.day, hourItem.hour);
                        const hasChanged = selectedHourRanges.length > 0; // 有选择就显示为有变化
                        return (
                          <td 
                            key={`rest-${hourItem.day}-${hourItem.hour}-${index}`}
                            className="px-2 py-3 text-xs text-center relative border-r border-gray-200"
                          >
                            {/* 未保存指示器 */}
                            {hasChanged && stats.rest > 0 && (
                              <div className="absolute top-0 right-0 z-10" title="未保存的更改">
                                <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                  <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                </svg>
                              </div>
                            )}
                            <button 
                              className="text-sm hover:underline whitespace-nowrap" 
                              style={{ color: '#0189FF' }}
                              onClick={(e) => handleStatsClick(e, stats.rest, 'rest', hourItem.day, hourItem.hour)}
                            >
                              {stats.rest}人
                            </button>
                          </td>
                        );
                      })}
                      
                      {/* 周维度 */}
                      {viewType === 'week' && weekDates.map((dateItem, index) => {
                        const stats = calculateDailyStats(dateItem.day);
                        const hasChanged = hasSummaryChanged(dateItem.day, 'rest');
                        return (
                          <td key={index} className="px-2 py-3 text-xs text-center border-r border-gray-200 relative">
                            {/* 未保存指示器 */}
                            {hasChanged && (
                              <div className="absolute top-0 right-0 z-10" title="���保存的更改">
                                <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                  <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                </svg>
                              </div>
                            )}
                            <button className="text-sm hover:underline" style={{ color: '#0189FF' }} onClick={(e) => handleStatsClick(e, stats.rest, 'rest', dateItem.day)}>{stats.rest}人</button>
                          </td>
                        );
                      })}
                      
                      {/* 月维度 */}
                      {viewType === 'month' && dates.map((date) => {
                        const stats = calculateDailyStats(date.day);
                        const hasChanged = hasSummaryChanged(date.day, 'rest');
                        return (
                          <td key={date.day} className="px-2 py-3 text-xs text-center border-r border-gray-200 relative" style={{ width: '50px', minWidth: '50px', maxWidth: '50px' }}>
                            {/* 未保存指示器 */}
                            {hasChanged && (
                              <div className="absolute top-0 right-0 z-10" title="未保存���更改">
                                <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                  <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                </svg>
                              </div>
                            )}
                            <button className="text-sm hover:underline" style={{ color: '#0189FF' }} onClick={(e) => handleStatsClick(e, stats.rest, 'rest', date.day)}>{stats.rest}人</button>
                          </td>
                        );
                      })}
                    </tr>
                    {/* 未排行 */}
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-700 border-r border-gray-200 text-center sticky left-0 bg-white z-10">
                        未排
                      </td>
                      
                      {/* 日维度：48个整小时格子（0-23点，今天+明天） */}
                      {viewType === 'day' && fullHours.map((hourItem, index) => {
                        const stats = calculateFullHourStats(hourItem.day, hourItem.hour);
                        const hasChanged = selectedHourRanges.length > 0;
                        return (
                          <td 
                            key={`unscheduled-${hourItem.day}-${hourItem.hour}-${index}`}
                            className="px-2 py-3 text-xs text-center relative border-r border-gray-200"
                          >
                            {/* 未保存指示器 */}
                            {hasChanged && stats.unscheduled > 0 && (
                              <div className="absolute top-0 right-0 z-10" title="未保存的更改">
                                <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                  <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                </svg>
                              </div>
                            )}
                            <button 
                              className="text-sm hover:underline whitespace-nowrap" 
                              style={{ color: '#0189FF' }}
                              onClick={(e) => handleStatsClick(e, stats.unscheduled, 'unscheduled', hourItem.day, hourItem.hour)}
                            >
                              {stats.unscheduled}人
                            </button>
                          </td>
                        );
                      })}
                      
                      {/* 周维度 */}
                      {viewType === 'week' && weekDates.map((dateItem, index) => {
                        const stats = calculateDailyStats(dateItem.day);
                        const hasChanged = hasSummaryChanged(dateItem.day, 'unscheduled');
                        return (
                          <td key={index} className="px-2 py-3 text-xs text-center border-r border-gray-200 relative">
                            {/* 未保存指示器 */}
                            {hasChanged && (
                              <div className="absolute top-0 right-0 z-10" title="未保存的更改">
                                <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                  <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                </svg>
                              </div>
                            )}
                            <button className="text-sm hover:underline" style={{ color: '#0189FF' }} onClick={(e) => handleStatsClick(e, stats.unscheduled, 'unscheduled', dateItem.day)}>{stats.unscheduled}人</button>
                          </td>
                        );
                      })}
                      
                      {/* 月维度 */}
                      {viewType === 'month' && dates.map((date) => {
                        const stats = calculateDailyStats(date.day);
                        const hasChanged = hasSummaryChanged(date.day, 'unscheduled');
                        return (
                          <td key={date.day} className="px-2 py-3 text-xs text-center border-r border-gray-200 relative" style={{ width: '50px', minWidth: '50px', maxWidth: '50px' }}>
                            {/* 未保存指示器 */}
                            {hasChanged && (
                              <div className="absolute top-0 right-0 z-10" title="未保存的更改">
                                <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                  <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                </svg>
                              </div>
                            )}
                            <button className="text-sm hover:underline" style={{ color: '#0189FF' }} onClick={(e) => handleStatsClick(e, stats.unscheduled, 'unscheduled', date.day)}>{stats.unscheduled}人</button>
                          </td>
                        );
                      })}
                    </tr>
                    {/* 已排行 */}
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-700 border-r border-gray-200 text-center sticky left-0 bg-white z-10">
                        已排
                      </td>
                      
                      {/* 日维度：48个整小时格子（0-23点，今天+明天） */}
                      {viewType === 'day' && fullHours.map((hourItem, index) => {
                        const stats = calculateFullHourStats(hourItem.day, hourItem.hour);
                        const hasChanged = selectedHourRanges.length > 0;
                        return (
                          <td 
                            key={`scheduled-${hourItem.day}-${hourItem.hour}-${index}`}
                            className="px-2 py-3 text-xs text-center relative border-r border-gray-200"
                          >
                            {/* 未保存指示器 */}
                            {hasChanged && stats.scheduled > 0 && (
                              <div className="absolute top-0 right-0 z-10" title="未保存的更改">
                                <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                  <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                </svg>
                              </div>
                            )}
                            <button 
                              className="text-sm hover:underline whitespace-nowrap" 
                              style={{ color: '#0189FF' }}
                              onClick={(e) => handleStatsClick(e, stats.scheduled, 'scheduled', hourItem.day, hourItem.hour)}
                            >
                              {stats.scheduled}人
                            </button>
                          </td>
                        );
                      })}
                      
                      {/* 周维度 */}
                      {viewType === 'week' && weekDates.map((dateItem, index) => {
                        const stats = calculateDailyStats(dateItem.day);
                        const hasChanged = hasSummaryChanged(dateItem.day, 'scheduled');
                        return (
                          <td key={index} className="px-2 py-3 text-xs text-center border-r border-gray-200 relative">
                            {/* 未���存���示器 */}
                            {hasChanged && (
                              <div className="absolute top-0 right-0 z-10" title="未保存的更改">
                                <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                  <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                </svg>
                              </div>
                            )}
                            <button className="text-sm hover:underline" style={{ color: '#0189FF' }} onClick={(e) => handleStatsClick(e, stats.scheduled, 'scheduled', dateItem.day)}>{stats.scheduled}人</button>
                          </td>
                        );
                      })}
                      
                      {/* 月维度 */}
                      {viewType === 'month' && dates.map((date) => {
                        const stats = calculateDailyStats(date.day);
                        const hasChanged = hasSummaryChanged(date.day, 'scheduled');
                        return (
                          <td key={date.day} className="px-2 py-3 text-xs text-center border-r border-gray-200 relative" style={{ width: '50px', minWidth: '50px', maxWidth: '50px' }}>
                            {/* 未保存指示器 */}
                            {hasChanged && (
                              <div className="absolute top-0 right-0 z-10" title="未保存的更改">
                                <svg viewBox="0 0 1024 1024" className="w-3 h-3">
                                  <path d="M952.325 62l9.675 900-890.325-900z" fill="#F5222D"></path>
                                </svg>
                              </div>
                            )}
                            <button className="text-sm hover:underline" style={{ color: '#0189FF' }} onClick={(e) => handleStatsClick(e, stats.scheduled, 'scheduled', date.day)}>{stats.scheduled}人</button>
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            )}
        </div>
        </div>
      </div>

      {/* 日程安排模态框 */}
      {showScheduleModal && selectedCell && (() => {
        // 获取当前单元格的排班数据
        const cellKey = selectedCell.month !== undefined 
          ? `${selectedCell.staffId}-${selectedCell.month}-${selectedCell.date}`
          : `${selectedCell.staffId}-${selectedCell.date}`;
        const currentCellShifts = scheduleData[cellKey] || [];
        
        return (
          <DailyScheduleModal
            staffId={selectedCell.staffId}
            date={selectedCell.date}
            triggerElement={triggerElement}
            availableShifts={getCurrentShifts()}
            currentShifts={currentCellShifts}
            onClose={() => {
              setShowScheduleModal(false);
              setTriggerElement(null);
            }}
            onConfirm={(shifts) => {
              // 更新排班数据
              // 根据是否有 month 字段来决定 cellKey 格式
              // 周维度：staffId-month-day
              // 月维度/日维度：staffId-date
              const cellKey = selectedCell.month !== undefined 
                ? `${selectedCell.staffId}-${selectedCell.month}-${selectedCell.date}`
                : `${selectedCell.staffId}-${selectedCell.date}`;
              if (shifts.length > 0) {
                // 支持多个班次
                const shiftData = shifts.map(shift => ({
                  shiftId: shift.shiftId,
                  shiftName: shift.shiftName,
                  color: shift.color,
                  backgroundColor: shift.shiftId === 'rest' ? '#E9EBED' : shift.backgroundColor,
                  time: shift.time || '',
                  restTime: shift.restTime || '',
                }));
                setScheduleData(prev => ({
                  ...prev,
                  [cellKey]: shiftData,
                }));
                // 标记为有未保存更改
                setUnsavedCells(prev => prev.add(cellKey));
              } else {
                // 清空该单元格
                setScheduleData(prev => ({
                  ...prev,
                  [cellKey]: [],
                }));
                // 标记为有未保存更改
                setUnsavedCells(prev => prev.add(cellKey));
              }
            }}
            onCycleConfirm={(cyclePattern, cycleName) => {
              // 按周期循环填充：从当前格子开始，到本行最后一格
              const currentDate = new Date(selectedDate);
              const year = currentDate.getFullYear();
              const month = currentDate.getMonth();
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const startDay = selectedCell.date;
              const cycleLength = cyclePattern.length;
              
              setScheduleData(prev => {
                const newData = { ...prev };
                const newUnsaved = new Set(unsavedCells);
                
                for (let day = startDay; day <= daysInMonth; day++) {
                  const cycleIndex = (day - startDay) % cycleLength;
                  const dayShifts = cyclePattern[cycleIndex];
                  const cellKey = selectedCell.month !== undefined
                    ? `${selectedCell.staffId}-${selectedCell.month}-${day}`
                    : `${selectedCell.staffId}-${day}`;
                  
                  const shiftData = dayShifts.map(shift => ({
                    shiftId: shift.shiftId,
                    shiftName: shift.shiftName,
                    color: shift.color,
                    backgroundColor: shift.shiftId.startsWith('rest') ? '#E9EBED' : shift.backgroundColor,
                    time: shift.time || '',
                    restTime: shift.restTime || '',
                  }));
                  
                  newData[cellKey] = shiftData;
                  newUnsaved.add(cellKey);
                }
                
                setUnsavedCells(newUnsaved);
                return newData;
              });
            }}
          />
        );
      })()}

      {/* 统计详情模态框 */}
      {showStatsModal && statsModalData && (
        <StatsDetailModal
          type={statsModalData.type}
          date={statsModalData.date}
          triggerElement={statsTriggerElement}
          onClose={() => {
            setShowStatsModal(false);
            setStatsTriggerElement(null);
          }}
          staffList={getStaffListForStats(statsModalData.date, statsModalData.type, statsModalData.hour, statsModalData.half)}
        />
      )}

      {/* 编辑班次模态框 */}
      <EditShiftModal
        isOpen={showEditShiftModal}
        onClose={() => {
          setShowEditShiftModal(false);
          setEditShiftData(null);
        }}
        onConfirm={handleEditShiftConfirm}
        initialData={editShiftData ? {
          startDay: editShiftData.startDay,
          startHour: editShiftData.startHour,
          startHalf: editShiftData.startHalf,
          endDay: editShiftData.endDay,
          endHour: editShiftData.endHour,
          endHalf: editShiftData.endHalf,
        } : undefined}
      />

      {/* 趋势图弹窗 */}
      <ScheduleTrendModal
        isOpen={showTrendModal}
        onClose={() => setShowTrendModal(false)}
      />

      {/* 右键菜单 */}
      {contextMenu?.visible && (
        <div
          style={{
            position: 'fixed',
            left: `${contextMenu.x}px`,
            top: `${contextMenu.y}px`,
            zIndex: 9999,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            style={{
              backgroundColor: '#fff',
              borderRadius: '8px',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
              padding: '12px',
              minWidth: '200px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <button
              onClick={() => handleModifyShift(contextMenu.rangeIndex)}
              style={{
                width: '100%',
                padding: '10px 16px',
                textAlign: 'center',
                backgroundColor: '#E5EFFF',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                color: '#0189FF',
                fontWeight: 500,
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              修改班次
            </button>
            <button
              onClick={() => handleDeleteRange(contextMenu.rangeIndex)}
              style={{
                width: '100%',
                padding: '10px 16px',
                textAlign: 'center',
                backgroundColor: '#E5EFFF',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                color: '#0189FF',
                fontWeight: 500,
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              删除
            </button>
          </div>
        </div>
      )}

      {/* 重叠确认弹窗 */}
      {overlapConfirmDialog?.visible && (
        <>
          {/* 遮罩层 */}
          <div 
            className="fixed inset-0 z-[200] flex justify-center"
            style={{ paddingTop: '100px', backgroundColor: 'rgba(140, 140, 140, 0.45)' }}
            onClick={handleCancelOverlap}
          >
            {/* 弹窗内容 */}
            <div 
              className="bg-white rounded-lg shadow-xl"
              style={{ width: '420px', padding: '24px', height: 'fit-content' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 标题行 */}
              <div className="flex items-center gap-3 mb-4">
                <div 
                  className="flex items-center justify-center"
                  style={{ 
                    width: '24px', 
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: '#FFF7E6',
                    flexShrink: 0
                  }}
                >
                  <AlertCircle 
                    style={{ 
                      width: '16px', 
                      height: '16px',
                      color: '#FAAD14'
                    }} 
                  />
                </div>
                <h3 style={{ fontSize: '16px', color: '#333', fontWeight: 500, margin: 0 }}>
                  提示
                </h3>
              </div>

              {/* 提示文字 */}
              <div style={{ 
                fontSize: '14px', 
                color: '#666', 
                lineHeight: '1.6',
                marginBottom: '24px',
                marginLeft: '36px'
              }}>
                当前临时排班与原有排班存在冲突中，是否覆盖？
              </div>

              {/* 按钮组 */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={handleCancelOverlap}
                  style={{
                    padding: '8px 24px',
                    fontSize: '14px',
                    color: '#666',
                    backgroundColor: '#fff',
                    border: '1px solid #D9D9D9',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#0189FF';
                    e.currentTarget.style.color = '#0189FF';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#D9D9D9';
                    e.currentTarget.style.color = '#666';
                  }}
                >
                  取消
                </button>
                <button
                  onClick={handleConfirmOverlap}
                  style={{
                    padding: '8px 24px',
                    fontSize: '14px',
                    color: '#fff',
                    backgroundColor: '#0189FF',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    transition: 'opacity 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.85';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1';
                  }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 班次说明侧边栏 - 标准右侧抽屉式 */}
      {showShiftSidebar && createPortal(
        <>
          {/* 背景遮罩 - 透明遮罩层，覆盖整个屏幕 */}
          <div 
            className="fixed inset-0 bg-transparent z-[150]"
            style={{ pointerEvents: 'auto' }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowShiftSidebar(false);
            }}
            onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onMouseUp={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onPointerUp={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onTouchStart={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); }}
          />
          
          {/* 侧边抽屉 */}
          <div 
            className="fixed right-0 w-[600px] bg-white shadow-2xl z-[151] flex flex-col"
            style={{ top: '65px', height: 'calc(100vh - 65px)', pointerEvents: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 标题栏 - 高度56px */}
            <div 
              className="flex items-center justify-between h-14 border-b border-gray-200 bg-white flex-shrink-0"
              style={{ padding: '16px 20px 16px 10px' }}
            >
              <div className="flex items-center gap-[10px]">
                <h2 className="text-[16px] font-bold text-gray-900">班次说明</h2>
                <div className="group relative">
                  <Info className="w-4 h-4 text-gray-400 cursor-default" />
                  <div className="absolute left-0 top-6 w-[320px] bg-gray-800 text-white text-xs rounded p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 leading-relaxed">
                    <div className="mb-2">排班会影响日期对应属性</div>
                    <div>排班时：如果使用了带有日期属性的班次，将会修改对应员工的对应日期的属性：排了标识为工作日的班次会修改为工作日，排了标识为休息日的班次会修改为休息日，节假日的日期不受影响</div>
                    <div className="absolute left-4 -top-1 w-2 h-2 bg-gray-800 transform rotate-45"></div>
                  </div>
                </div>
              </div>
              <button 
                className="hover:bg-gray-100 rounded-md transition-colors"
                onClick={() => setShowShiftSidebar(false)}
              >
                <X style={{ width: '16px', height: '22px' }} className="text-gray-400" />
              </button>
            </div>

            {/* 内容区域 - 左右内边距20px、上下内边距20px */}
            <div className="flex-1 overflow-y-auto overflow-x-visible px-5 py-5" style={{ overflowX: 'visible' }}>
              {selectedGroup ? (
                getShiftsForSidebar().length > 0 ? (
                  <div className="space-y-3">
                    {getShiftsForSidebar().map((shift, index) => {
                      const isRestShift = shift.name.startsWith('休息');
                      const isClickable = !isRestShift && viewType === 'day' && batchTempScheduleMode;
                      const isSelected = selectedBatchShift && selectedBatchShift.name === shift.name;
                      
                      return (
                        <div
                          key={index}
                          className={`px-4 py-3 rounded w-full transition-all ${isClickable ? 'cursor-pointer hover:opacity-80' : ''} ${isSelected ? 'ring-2 ring-[#0189FF] ring-offset-2' : ''}`}
                          style={{
                            backgroundColor: shift.backgroundColor,
                            color: shift.color,
                          }}
                          onClick={() => {
                            if (isClickable) {
                              if (isSelected) {
                                setSelectedBatchShift(null);
                              } else {
                                setSelectedBatchShift(shift);
                              }
                            }
                          }}
                        >
                          <div className="text-sm">
                            <span className="whitespace-nowrap">班次名称：</span>
                            <span>{shift.name}</span>
                          </div>
                          <div className="text-sm mt-1">
                            <span className="whitespace-nowrap">班次时间：</span>
                            <span>{shift.time}</span>
                          </div>
                          <div className="text-sm mt-1">
                            <span className="whitespace-nowrap">休息时间：</span>
                            <span>{shift.restTime}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    该考勤组暂无班次配置
                  </div>
                )
              ) : (
                <div className="text-center text-gray-500 py-8">
                  请选择考勤组
                </div>
              )}
            </div>
          </div>
        </>,
        document.body
      )}

      {/* 班次信息tooltip */}
      {shiftTooltip && shiftTooltip.visible && (
        <div
          style={{
            position: 'fixed',
            left: `${shiftTooltip.x + 10}px`,
            top: `${shiftTooltip.y + 10}px`,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            color: '#ffffff',
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '12px',
            lineHeight: '1.6',
            zIndex: 10000,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
          }}
        >
          {shiftTooltip.time === '--' && shiftTooltip.restTime === '--' ? (
            <div>{shiftTooltip.shiftName}</div>
          ) : (
            <>
              <div>班次名称：{shiftTooltip.shiftName}</div>
              <div>班次时间：{shiftTooltip.time || '--'}</div>
              <div>休息时间：{shiftTooltip.restTime || '--'}</div>
            </>
          )}
        </div>
      )}

      {/* 选择部门与人员弹窗 */}
      <DepartmentPersonSelector
        isOpen={showDeptPersonSelector}
        onClose={() => setShowDeptPersonSelector(false)}
        onConfirm={(items) => {
          setSelectedDeptPersons(items);
          setShowDeptPersonSelector(false);
        }}
        title="选择部门与人员"
      />
    </div>
  );
}