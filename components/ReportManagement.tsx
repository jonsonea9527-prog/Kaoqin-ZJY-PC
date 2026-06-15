import { ChevronRight, X, Upload, Search, ChevronLeft, HelpCircle, Calendar as CalendarIcon, CheckCircle2, Download, FileText, PlayCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner@2.0.3';
import { DailyStatisticsSettings } from './DailyStatisticsSettings';
import { MonthlySummarySettings, type ColumnData } from './MonthlySummarySettings';
import { AnnualSummarySettings } from './AnnualSummarySettings';
import { OvertimeReportSettings } from './OvertimeReportSettings';
import { LeaveBusinessTripReportSettings } from './LeaveBusinessTripReportSettings';
import { AbnormalReportSettings } from './AbnormalReportSettings';
import { ReportView } from './ReportView';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Checkbox } from './ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Calendar as CalendarComponent } from './ui/calendar';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import batchExportTip from 'figma:asset/3c95f921411119030b0b21b9b1cd890bcd0bf782.png';
import successCheckIcon from 'figma:asset/112810eac93988d933f916e937468490db831cfa.png';
import emptyStateIcon from 'figma:asset/143cd85869200f91dc547febac0bdb91013cf27c.png';
import guideIcon from 'figma:asset/b7f4953a4cbe807ddcd8542a774581658d02cd91.png';
import { ProductTour } from './shared/ProductTour';
import { InfoTooltip } from './ui/info-tooltip';
import { PersonRoleSelector, SelectedItem } from './schedule-enhanced/shared/PersonRoleSelector';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from './schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal } from './schedule-enhanced/PersonSelectorModal';
import { DateRangePicker } from './schedule-enhanced/DateRangePicker';
import { LoadingSpinner } from './ui/loading-spinner';

// 报表数据类型定义
interface Report {
  id: number;
  name: string;
  reportType: string; // 报表描述
  createTime: string;
  status: string; // 报表类型标签（如"每日统计"、"月度汇总"等）
  type: 'daily' | 'monthly' | 'annual' | 'overtime' | 'leaveBusinessTrip' | 'abnormal'; // 实际报表类型
  columns: ColumnData[]; // 报表列配置
  creator?: string; // 创建人姓名
}

// 批量导出的报表选择项类型定义
interface BatchExportReportItem {
  id: string;
  name: string;
  category: 'basic' | 'monthly' | 'daily'; // 基础报表、月度汇总、每日统计
}

interface ReportManagementProps {
  showBatchExportDialog?: boolean;
}

export function ReportManagement({ showBatchExportDialog = false }: ReportManagementProps) {
  const [showBanner, setShowBanner] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'dailySettings' | 'monthlySettings' | 'annualSettings' | 'overtimeSettings' | 'leaveBusinessTripSettings' | 'abnormalSettings' | 'reportView'>('list');
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showExportRecordDialog, setShowExportRecordDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<Report | null>(null);
  const [includeResignedEmployees, setIncludeResignedEmployees] = useState(true);
  const [companySelectType, setCompanySelectType] = useState<'company' | 'attendanceGroup' | 'department' | 'resigned'>('company');
  const [selectedDepartmentPersons, setSelectedDepartmentPersons] = useState<SelectedItem[]>([]);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [selectedResignedPersons, setSelectedResignedPersons] = useState<any[]>([]);
  const [showPersonRoleSelector, setShowPersonRoleSelector] = useState(false);
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  const [showResignedPersonSelector, setShowResignedPersonSelector] = useState(false);
  const [startDate, setStartDate] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  });
  const [endDate, setEndDate] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const [showTooltip, setShowTooltip] = useState(false);
  const [reportColumns, setReportColumns] = useState<ColumnData[]>([]);
  const [selectedReports, setSelectedReports] = useState<BatchExportReportItem[]>([]); // 已选择的报表
  const [dailyReportColumns, setDailyReportColumns] = useState<ColumnData[]>([]);
  const [monthlyReportColumns, setMonthlyReportColumns] = useState<ColumnData[]>([]);
  const [annualReportColumns, setAnnualReportColumns] = useState<ColumnData[]>([]);
  const [overtimeReportColumns, setOvertimeReportColumns] = useState<ColumnData[]>([]);
  const [leaveBusinessTripReportColumns, setLeaveBusinessTripReportColumns] = useState<ColumnData[]>([]);
  const [abnormalReportColumns, setAbnormalReportColumns] = useState<ColumnData[]>([]);
  const [currentReportType, setCurrentReportType] = useState<'daily' | 'monthly' | 'annual' | 'overtime' | 'leaveBusinessTrip' | 'abnormal'>('daily'); // 记录当前报表类型
  const [currentReportId, setCurrentReportId] = useState<number | null>(null); // 当前查看/编辑的报表ID
  const [currentReportName, setCurrentReportName] = useState<string>(''); // 当前编辑的报表名称
  const menuRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 10;

  // 产品引导相关
  const [showTour, setShowTour] = useState(false);
  const TOUR_STORAGE_KEY = 'report-management-tour-completed';

  // 检查是否需要显示引导
  useEffect(() => {
    const tourCompleted = localStorage.getItem(TOUR_STORAGE_KEY);
    if (!tourCompleted && currentView === 'list') {
      // 延迟显示，确保DOM已渲染
      setTimeout(() => {
        setShowTour(true);
      }, 500);
    }
  }, [currentView]);

  // 自动打开批量导出弹窗
  useEffect(() => {
    if (showBatchExportDialog) {
      // 设置时间范围为当月1号到今天
      const now = new Date();
      const firstDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      setStartDate(firstDay);
      setEndDate(today);
      // 自动选中"打卡时间"和"月度汇总"
      setSelectedReports([
        { id: 'basic-1', name: '打卡时间', category: 'basic' },
        { id: 'monthly-5', name: '月度汇总', category: 'monthly' },
      ]);
      setShowExportDialog(true);
    }
  }, [showBatchExportDialog]);

  // 引导步骤配置
  const tourSteps = [
    {
      target: '[data-tour="view-button"]',
      title: '查看和导出报表',
      content: '点击这里在线查看和导出报表',
      highlightWidth: 44,
      placement: 'bottom' as const,
    },
    {
      target: '[data-tour="edit-button"]',
      title: '编辑报表',
      content: '点这里灵活编辑报表展示列、精准设置报表可见范围',
      highlightWidth: 44,
      placement: 'bottom' as const,
    },
    {
      target: '[data-tour="new-report"]',
      title: '新增报表',
      content: '点这里新增报表，一键生成所需报表',
      highlightWidth: 80,
      placement: 'bottom' as const,
    },
    {
      target: '[data-tour="report-settings"]',
      title: '报表设置',
      content: '点这里编辑报表字段，计算规则更贴近实际业务场景',
      highlightWidth: 136,
      placement: 'right' as const,
    },
    {
      target: '[data-tour="new-guide"]',
      title: '新版引导',
      content: '点这里可查看新版报表使用引导',
      highlightWidth: 80,
      placement: 'bottom' as const,
      buttonText: '我知道了',
      buttonWidth: 208,
    },
  ];

  // 字段管理数据 - 与 FieldManagement 组件同步
  const fieldManagementData = [
    { id: '0', name: '加班总时长', category: '加班统计' },
    { id: '1', name: '工作日（转加班费）', category: '加班统计' },
    { id: '2', name: '休息日（转加班费）', category: '加班统计' },
    { id: '3', name: '节假日（转加班费）', category: '加班统计' },
    { id: '4', name: '工作日（转调休）', category: '加班统计' },
    { id: '5', name: '休息日（转调休）', category: '加班统计' },
    { id: '6', name: '节假日（转调休）', category: '出勤统计' },
    { id: '7', name: '应出勤天数', category: '出勤统计' },
    { id: '8', name: '补卡次数', category: '出勤统计' },
    { id: '9', name: '出勤班次', category: '出勤统计' },
    { id: '10', name: '迟到次数', category: '假勤统计' },
    { id: '11', name: '早退次数', category: '假勤统计' },
    { id: '12', name: '旷工天数', category: '假勤统计' },
    { id: '13', name: '请假天数', category: '假勤统计' },
    { id: '14', name: '病假天数', category: '假勤统计' },
    { id: '15', name: '事假天数', category: '假勤统计' },
    { id: '16', name: '年假天数', category: '假勤统计' },
    { id: '17', name: '调休天数', category: '假勤统计' },
    { id: '18', name: '婚假天数', category: '假勤统计' },
    { id: '19', name: '产假天数', category: '假勤统计' },
    { id: '20', name: '陪产假天数', category: '假勤统计' },
    { id: '21', name: '丧假天数', category: '假勤统计' },
    { id: '22', name: '工伤假天数', category: '假勤统计' },
    { id: '23', name: '探亲假天数', category: '假勤统计' },
    { id: '24', name: '哺乳假天数', category: '假勤统计' },
    { id: '25', name: '产检假天数', category: '假勤统计' },
    { id: '26', name: '其他假期天数', category: '假勤统计' },
    { id: '27', name: '外出次数', category: '外勤统计' },
    { id: '28', name: '出差天数', category: '外勤统计' },
    { id: '29', name: '外出时长', category: '外勤统计' },
    { id: '30', name: '迟到时长', category: '假勤统计' },
    { id: '31', name: '早退时长', category: '假勤统计' },
    { id: '32', name: '旷工时长', category: '假勤统计' },
    { id: '33', name: '实际出勤天数', category: '出勤统计' },
    { id: '34', name: '正常出勤天数', category: '出勤统计' },
    { id: '35', name: '异常天数', category: '出勤统计' },
    { id: '36', name: '缺卡天数', category: '出勤统计' },
    { id: '37', name: '打卡次数', category: '打卡统计' },
    { id: '38', name: '缺卡次数', category: '打卡统计' },
    { id: '39', name: '正常打卡次数', category: '打卡统计' },
    { id: '40', name: '迟到打卡次数', category: '打���统计' },
    { id: '41', name: '早退打卡次数', category: '打卡统计' },
    { id: '42', name: '外勤打卡次数', category: '打卡统计' },
    { id: '43', name: '实际工作时长', category: '时长统计' },
    { id: '44', name: '标准工作时长', category: '时长统计' },
    { id: '45', name: '工作时长差异', category: '时长统计' },
    { id: '46', name: '休息时长', category: '时长统计' },
    { id: '47', name: '加班申请次数', category: '加班统计' },
    { id: '48', name: '补卡申请次数', category: '出勤统计' },
    { id: '49', name: '请假申请次数', category: '假勤统计' },
  ];

  // 批量导出的报表列表
  const batchExportReports: BatchExportReportItem[] = [
    // 基础报表
    { id: 'basic-1', name: '打卡时间', category: 'basic' },
    { id: 'basic-2', name: '原始记录', category: 'basic' },
    
    // 月度汇总
    { id: 'monthly-1', name: '加班报表', category: 'monthly' },
    { id: 'monthly-2', name: '加班报表', category: 'monthly' },
    { id: 'monthly-3', name: '请假出差报表', category: 'monthly' },
    { id: 'monthly-4', name: '加班报表', category: 'monthly' },
    { id: 'monthly-5', name: '月度汇总', category: 'monthly' },
    { id: 'monthly-6', name: '异常报表', category: 'monthly' },
    { id: 'monthly-7', name: '月度汇总', category: 'monthly' },
    { id: 'monthly-8', name: '每日统-20250710测试（成本勿删）', category: 'monthly' },
    { id: 'monthly-9', name: '月度汇总-人事', category: 'monthly' },
    { id: 'monthly-10', name: '加班报表', category: 'monthly' },
    { id: 'monthly-11', name: '请假出差报表', category: 'monthly' },
    { id: 'monthly-12', name: '加班报表', category: 'monthly' },
    { id: 'monthly-13', name: '月度汇总', category: 'monthly' },
    { id: 'monthly-14', name: '月度汇总', category: 'monthly' },
    { id: 'monthly-15', name: '月度汇总', category: 'monthly' },
    { id: 'monthly-16', name: '月度汇总111', category: 'monthly' },
    { id: 'monthly-17', name: '异常报表', category: 'monthly' },
    { id: 'monthly-18', name: '请假出差报表', category: 'monthly' },
    { id: 'monthly-19', name: '月度汇总顾敏婕', category: 'monthly' },
    { id: 'monthly-20', name: '异常报表', category: 'monthly' },
    { id: 'monthly-21', name: '加班报表1009', category: 'monthly' },
    { id: 'monthly-22', name: '月度汇总', category: 'monthly' },
    { id: 'monthly-23', name: '异常报表', category: 'monthly' },
    { id: 'monthly-24', name: '请假出差报表', category: 'monthly' },
    { id: 'monthly-25', name: '加班报表', category: 'monthly' },
    
    // 每日统计
    { id: 'daily-1', name: '每日统计', category: 'daily' },
    { id: 'daily-2', name: '每日统计', category: 'daily' },
    { id: 'daily-3', name: '每日统计', category: 'daily' },
    { id: 'daily-4', name: '日统计', category: 'daily' },
    { id: 'daily-5', name: '每日统计', category: 'daily' },
    { id: 'daily-6', name: '每日统计', category: 'daily' },
    { id: 'daily-7', name: '每日统计', category: 'daily' },
    { id: 'daily-8', name: '每日统计', category: 'daily' },
    { id: 'daily-9', name: '每日统计', category: 'daily' },
    { id: 'daily-10', name: '每日统计CPX', category: 'daily' },
    { id: 'daily-11', name: '每日统计测试用', category: 'daily' },
    { id: 'daily-12', name: '每日统计', category: 'daily' },
    { id: 'daily-13', name: '每日统计', category: 'daily' },
    { id: 'daily-14', name: '每日���计', category: 'daily' },
    { id: 'daily-15', name: '每日统计', category: 'daily' },
    { id: 'daily-16', name: '每日统计', category: 'daily' },
    { id: 'daily-17', name: '每日统计', category: 'daily' },
    { id: 'daily-18', name: '每日统计', category: 'daily' },
  ];

  // 处理报表选择
  const handleReportToggle = (report: BatchExportReportItem) => {
    const isSelected = selectedReports.some(r => r.id === report.id);
    
    if (isSelected) {
      // 取消选择
      setSelectedReports(prev => prev.filter(r => r.id !== report.id));
    } else {
      // 选择报表
      if (report.category === 'basic') {
        // 基础报表：可以多选
        setSelectedReports(prev => [...prev, report]);
      } else if (report.category === 'monthly' || report.category === 'daily') {
        // 月度汇总和每日统计：单选，替换同类型的已选项
        setSelectedReports(prev => [
          ...prev.filter(r => r.category !== report.category),
          report
        ]);
      }
    }
  };

  // 判断报表是否被选中
  const isReportSelected = (reportId: string) => {
    return selectedReports.some(r => r.id === reportId);
  };

  // 判断报表是否应该被禁用
  const isReportDisabled = (report: BatchExportReportItem) => {
    if (report.category === 'basic') {
      return false; // 基础报表永不禁用
    }
    
    // 月度汇总和每日统计：如果已选中同类型的其他报表，则禁用
    const hasSameCategorySelected = selectedReports.some(
      r => r.category === report.category && r.id !== report.id
    );
    
    return hasSameCategorySelected;
  };

  // 移除已选报表
  const handleRemoveReport = (reportId: string) => {
    setSelectedReports(prev => prev.filter(r => r.id !== reportId));
  };

  // 处理批量导出验证
  const handleBatchExport = () => {
    // 如果不是选择"全公司"，需要检查是否选择了考勤组、部门/人员或已离职人员
    if (companySelectType !== 'company') {
      const hasSelectedEmployees = 
        selectedAttendanceGroups.length > 0 || 
        selectedDepartmentPersons.length > 0 || 
        selectedResignedPersons.length > 0;
      
      if (!hasSelectedEmployees) {
        toast.error('请选择考勤组或者员工');
        return;
      }
    }
    
    // 检查是否选择了报表
    if (selectedReports.length === 0) {
      toast.error('请选择至少一张报表');
      return;
    }
    
    // 验证通过，执行导出操作
    setShowExportDialog(false);
    
    // 生成报表名称
    const reportNames = selectedReports.map(r => r.name).join('、');
    const tableName = selectedReports.length > 1 
      ? `${selectedReports[0].name}等${selectedReports.length}张报表`
      : selectedReports[0].name;
    
    // 生成人员范围文本
    let personnelText = '全公司';
    if (companySelectType === 'attendanceGroup' && selectedAttendanceGroups.length > 0) {
      personnelText = selectedAttendanceGroups.map(g => g.name).join('、');
    } else if (companySelectType === 'department' && selectedDepartmentPersons.length > 0) {
      personnelText = selectedDepartmentPersons.map(p => p.name).join('、');
    } else if (companySelectType === 'resigned' && selectedResignedPersons.length > 0) {
      personnelText = selectedResignedPersons.map(p => p.name).join('、');
    }
    
    // 生成当前时间字符串
    const now = new Date();
    const createTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    // 创建新的导出记录（导出中状态）
    const newRecord = {
      id: Math.max(...exportRecords.map(r => r.id), 0) + 1,
      tableName,
      createTime,
      dateRange: `${startDate}-${endDate}`,
      personnel: personnelText,
      exportStatus: 'exporting' as const,
      estimatedTime: 3, // 预计3分钟
      supportDingTalk: selectedReports.some(r => ['daily', 'monthly', 'overtime', 'abnormal'].includes(r.category))
    };
    
    // 添加新记录到列表顶部
    setExportRecords(prev => [newRecord, ...prev]);
    
    // 打开导出记录侧边栏
    setShowExportRecordDialog(true);
    
    // 3秒后自动更新状态为导出成功并触发下载
    setTimeout(() => {
      setExportRecords(prev => prev.map(record => 
        record.id === newRecord.id 
          ? { ...record, exportStatus: 'success' as const, estimatedTime: undefined }
          : record
      ));
      
      // 触发文件下载
      const csvContent = [
        ['报表名称', '日期范围', '人员范围', '导出时间', '状态'],
        [tableName, `${startDate}-${endDate}`, personnelText, createTime, '导出成功']
      ].map(row => row.join(',')).join('\n');
      
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
      
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${tableName}_${createTime.replace(/[:：\s]/g, '_')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('导出成功');
    }, 3000);
  };

  // 导出记录数据 - 改为状态
  const [exportRecords, setExportRecords] = useState<Array<{
    id: number;
    tableName: string;
    createTime: string;
    dateRange: string;
    personnel: string;
    exportStatus: 'exporting' | 'success';
    estimatedTime?: number;
    supportDingTalk: boolean;
  }>>([
    {
      id: 1,
      tableName: '年度汇总',
      createTime: '2025-11-28',
      dateRange: '2024-11-28-2025-11-27',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: false
    },
    {
      id: 2,
      tableName: '年度汇总',
      createTime: '2025-11-28',
      dateRange: '2024-11-28-2025-11-27',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: false
    },
    {
      id: 3,
      tableName: '加班报表',
      createTime: '2025-11-27',
      dateRange: '2025-11-01-2025-11-27',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: true
    },
    {
      id: 4,
      tableName: '年度汇总',
      createTime: '2025-11-27',
      dateRange: '2025-11-01-2025-11-26',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: false
    },
    {
      id: 5,
      tableName: '年度汇总',
      createTime: '2025-11-26',
      dateRange: '2025-11-01-2025-11-26',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: false
    },
    {
      id: 6,
      tableName: '每日统计',
      createTime: '2025-09-15',
      dateRange: '2024-12-01-2024-12-31',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: true
    },
    {
      id: 7,
      tableName: '每日统计',
      createTime: '2025-08-21',
      dateRange: '2025-08-01-2025-08-21',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: true
    },
    {
      id: 8,
      tableName: '每日统计',
      createTime: '2025-07-28',
      dateRange: '2020-07-01-2020-07-31',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: true
    },
    {
      id: 9,
      tableName: '异常报表',
      createTime: '2024-11-28',
      dateRange: '2024-11-01-2024-11-28',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: true
    },
    {
      id: 10,
      tableName: '每日统计10004等4张报表',
      createTime: '2024-11-28',
      dateRange: '2024-11-01-2024-11-28',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: true
    },
    {
      id: 11,
      tableName: '年度汇总1008',
      createTime: '2024-08-13',
      dateRange: '2023-08-13-2024-08-12',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: false
    },
    {
      id: 12,
      tableName: '王喜萱的考勤证明',
      createTime: '2024-08-13',
      dateRange: '2024-08-01-2024-08-13',
      personnel: '王喜萱',
      exportStatus: 'success',
      supportDingTalk: false
    }
  ]);

  // 辅助函数：根据status推断报表类型
  const inferReportType = (status: string): 'daily' | 'monthly' | 'annual' | 'overtime' | 'leaveBusinessTrip' | 'abnormal' => {
    if (status.includes('每日统计') || status.includes('打卡时间') || status.includes('原始记录') || status.includes('外勤')) return 'daily';
    if (status.includes('月度汇总')) return 'monthly';
    if (status.includes('年度汇总')) return 'annual';
    if (status.includes('加班报表')) return 'overtime';
    if (status.includes('请假出差报表')) return 'leaveBusinessTrip';
    if (status.includes('异常报表')) return 'abnormal';
    return 'daily'; // 默认
  };

  // 默认列配置
  const defaultColumns: ColumnData[] = [
    {
      type: 'title' as const,
      name: '基础信息',
      children: ['姓名', '工号', '部门', '考勤组']
    },
    '应出勤天数',
    '实际出勤天数',
    '迟到次数',
    '早退次数',
    '缺卡次数',
    '请假天数',
    '加班时长'
  ];

  // 默认报表数据
  const defaultReports: Report[] = [
    { id: 1, name: '每日统计', reportType: '统计员工每日考勤数据', createTime: '2025-12-03 14:23:15', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '张三' },
    { id: 2, name: '月度汇总', reportType: '统计员工月度考勤数据', createTime: '2025-12-03 09:15:42', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '李四' },
    { id: 3, name: '年度汇总2024', reportType: '统计员工年度考勤数据', createTime: '2025-12-02 16:30:21', status: '年度汇总', type: 'annual', columns: defaultColumns, creator: '王五' },
    { id: 4, name: '加班报表', reportType: '统计员工加班数据', createTime: '2025-12-02 11:45:33', status: '加班报表', type: 'overtime', columns: defaultColumns, creator: '赵六' },
    { id: 5, name: '请假出差报表', reportType: '统计员工请假出差数据', createTime: '2025-12-01 10:12:56', status: '请假出差报表', type: 'leaveBusinessTrip', columns: defaultColumns, creator: '陈明' },
    { id: 6, name: '异常报表', reportType: '统计员工考勤异常数据', createTime: '2025-12-01 15:28:44', status: '异常报表', type: 'abnormal', columns: defaultColumns, creator: '刘洋' },
    { id: 7, name: '打卡时间报表', reportType: '统计员工打卡时间', createTime: '2025-11-30 13:56:18', status: '打卡时间', type: 'daily', columns: defaultColumns, creator: '周杰' },
    { id: 8, name: '原始记录', reportType: '原始考勤打卡记录', createTime: '2025-11-30 17:22:39', status: '原始记录', type: 'daily', columns: defaultColumns, creator: '吴磊' },
    { id: 9, name: '外勤统计', reportType: '统计员工外勤数据', createTime: '2025-11-29 09:41:27', status: '外勤', type: 'daily', columns: defaultColumns, creator: '郑强' },
    { id: 10, name: '部门月度汇总', reportType: '按部门统计月度考勤', createTime: '2025-11-29 14:18:52', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '孙娜' },
    
    { id: 11, name: '每日统计-人事部', reportType: '人事部门每日考勤数据', createTime: '2025-11-28 08:30:12', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '林芳' },
    { id: 12, name: '技术部月度汇总', reportType: '技术部门月度考勤统计', createTime: '2025-11-28 16:45:23', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '黄涛' },
    { id: 13, name: '迟到早退报表', reportType: '统计迟到早退异常', createTime: '2025-11-27 10:20:45', status: '异常报表', type: 'abnormal', columns: defaultColumns, creator: '马超' },
    { id: 14, name: '周末加班统计', reportType: '周末及节假日加班统计', createTime: '2025-11-27 14:55:31', status: '加班报表', type: 'overtime', columns: defaultColumns, creator: '朱丽' },
    { id: 15, name: '年假统计报表', reportType: '员工年假使用情况统计', createTime: '2025-11-26 09:12:18', status: '请假出差报表', type: 'leaveBusinessTrip', columns: defaultColumns, creator: '徐静' },
    { id: 16, name: '销售部考勤汇总', reportType: '销售部门考勤数据汇总', createTime: '2025-11-26 11:38:56', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '张三' },
    { id: 17, name: '外出打卡记录', reportType: '员工外出打卡详细记录', createTime: '2025-11-25 15:22:47', status: '外勤', type: 'daily', columns: defaultColumns, creator: '李四' },
    { id: 18, name: '补卡申请统计', reportType: '补卡申请数据统计', createTime: '2025-11-25 13:47:29', status: '异常报表', type: 'abnormal', columns: defaultColumns, creator: '王五' },
    { id: 19, name: '财务部每日统计', reportType: '财务部门每日考勤', createTime: '2025-11-24 10:15:33', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '赵���' },
    { id: 20, name: '11月考勤汇总', reportType: '11月整体考勤数据汇总', createTime: '2025-11-24 16:28:41', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '陈明' },
    
    { id: 21, name: '工时统计报表', reportType: '员工工时详细统计', createTime: '2025-11-23 09:35:22', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '刘洋' },
    { id: 22, name: '夜班考勤统计', reportType: '夜班员工考勤统计', createTime: '2025-11-23 14:18:56', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '周杰' },
    { id: 23, name: '病假���计', reportType: '员工病假数据统计', createTime: '2025-11-22 11:42:13', status: '请假出差报表', type: 'leaveBusinessTrip', columns: defaultColumns, creator: '吴磊' },
    { id: 24, name: '市场部考勤报表', reportType: '市场部门考勤数据', createTime: '2025-11-22 15:27:38', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '郑强' },
    { id: 25, name: '打卡异常汇总', reportType: '所有打卡异常汇总统计', createTime: '2025-11-21 10:55:19', status: '异常报表', type: 'abnormal', columns: defaultColumns, creator: '孙娜' },
    { id: 26, name: '调休统计报表', reportType: '员工调休使用统计', createTime: '2025-11-21 13:33:45', status: '请假出差报表', type: 'leaveBusinessTrip', columns: defaultColumns, creator: '林芳' },
    { id: 27, name: '研发部每日统计', reportType: '研发部门每日考勤', createTime: '2025-11-20 09:18:27', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '黄涛' },
    { id: 28, name: '差旅统计', reportType: '员工出差数据统计', createTime: '2025-11-20 16:42:51', status: '请假出差报表', type: 'leaveBusinessTrip', columns: defaultColumns, creator: '马超' },
    { id: 29, name: '平均工时分析', reportType: '员工平均工时分析报表', createTime: '2025-11-19 10:28:34', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '朱丽' },
    { id: 30, name: '10月考勤汇总', reportType: '10月整体考勤数据汇总', createTime: '2025-11-19 14:56:12', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '徐静' },
    
    { id: 31, name: '加班时长排行', reportType: '员工加班时长排行榜', createTime: '2025-11-18 11:23:48', status: '加班报表', type: 'overtime', columns: defaultColumns, creator: '张三' },
    { id: 32, name: '产品部考勤统计', reportType: '产品部门考勤统计', createTime: '2025-11-18 15:37:22', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '李四' },
    { id: 33, name: '缺卡统计报表', reportType: '缺卡异常统计', createTime: '2025-11-17 09:45:15', status: '异常报表', type: 'abnormal', columns: defaultColumns, creator: '王五' },
    { id: 34, name: '事假统计', reportType: '员工事假数据统计', createTime: '2025-11-17 13:52:39', status: '请假出差报表', type: 'leaveBusinessTrip', columns: defaultColumns, creator: '赵六' },
    { id: 35, name: '运营部每日统计', reportType: '运营部门每日考勤', createTime: '2025-11-16 10:31:47', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '陈明' },
    { id: 36, name: '周报-第46周', reportType: '第46��考勤周报', createTime: '2025-11-16 16:18:23', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '刘洋' },
    { id: 37, name: '全勤统计', reportType: '全勤员工统计报表', createTime: '2025-11-15 11:25:56', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '周杰' },
    { id: 38, name: '客服部考勤报表', reportType: '客服部门考勤数据', createTime: '2025-11-15 14:42:31', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '吴磊' },
    { id: 39, name: '法定节假日加班', reportType: '法定节假日加班统计', createTime: '2025-11-14 09:38:44', status: '加班报表', type: 'overtime', columns: defaultColumns, creator: '郑强' },
    { id: 40, name: '打卡地点分析', reportType: '打卡地点分布分析', createTime: '2025-11-14 15:27:18', status: '外勤', type: 'daily', columns: defaultColumns, creator: '孙娜' },
    
    { id: 41, name: '行政部每日统计', reportType: '行政部门每日考勤', createTime: '2025-11-13 10:15:32', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '林芳' },
    { id: 42, name: '迟到次数统计', reportType: '员工迟到次数统计', createTime: '2025-11-13 14:52:47', status: '异常报表', type: 'abnormal', columns: defaultColumns, creator: '黄涛' },
    { id: 43, name: '年度汇总2023', reportType: '2023年度考勤汇总', createTime: '2025-11-12 11:33:29', status: '年度汇总', type: 'annual', columns: defaultColumns, creator: '马超' },
    { id: 44, name: '设计部月度汇总', reportType: '设计部门月度考勤', createTime: '2025-11-12 16:28:15', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '朱丽' },
    { id: 45, name: '婚假产假统计', reportType: '婚假产假数据统计', createTime: '2025-11-11 09:47:22', status: '请假出差报表', type: 'leaveBusinessTrip', columns: defaultColumns, creator: '徐静' },
    { id: 46, name: '早退统计报表', reportType: '员工早退统计', createTime: '2025-11-11 13:35:58', status: '异常报表', type: 'abnormal', columns: defaultColumns, creator: '张三' },
    { id: 47, name: '测试部每日统计', reportType: '测试部门每日考勤', createTime: '2025-11-10 10:22:41', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '李四' },
    { id: 48, name: '9月考勤汇总', reportType: '9月整体考勤数据汇总', createTime: '2025-11-10 15:18:36', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '王五' },
    { id: 49, name: '平日加班统计', reportType: '工作日加班统计', createTime: '2025-11-09 11:45:27', status: '加班报表', type: 'overtime', columns: defaultColumns, creator: '赵六' },
    { id: 50, name: '培训部考勤报表', reportType: '培训部门考勤数据', createTime: '2025-11-09 14:33:52', status: '月��汇总', type: 'monthly', columns: defaultColumns, creator: '陈明' },
    
    { id: 51, name: '请假类型分析', reportType: '各类请假类型分析', createTime: '2025-11-08 09:28:15', status: '请假出差报表', type: 'leaveBusinessTrip', columns: defaultColumns, creator: '刘洋' },
    { id: 52, name: '周报-第45周', reportType: '第45周考勤周报', createTime: '2025-11-08 16:42:38', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '周杰' },
    { id: 53, name: '生产部考勤统计', reportType: '生产���门考勤统计', createTime: '2025-11-07 10:37:24', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '吴磊' },
    { id: 54, name: '忘记打卡统计', reportType: '忘记打卡异常统计', createTime: '2025-11-07 14:25:49', status: '异常报表', type: 'abnormal', columns: defaultColumns, creator: '郑强' },
    { id: 55, name: '加班餐补统计', reportType: '加班餐补发放统计', createTime: '2025-11-06 11:18:33', status: '加班报表', type: 'overtime', columns: defaultColumns, creator: '孙娜' },
    { id: 56, name: '仓储部每日统计', reportType: '仓储部门每日考勤', createTime: '2025-11-06 15:52:17', status: '每日统计', type: 'daily', columns: defaultColumns, creator: '林芳' },
    { id: 57, name: '出差天数统计', reportType: '员工出差天数统计', createTime: '2025-11-05 09:43:28', status: '请假出差报表', type: 'leaveBusinessTrip', columns: defaultColumns, creator: '黄涛' },
    { id: 58, name: '8月考勤汇总', reportType: '8月整体考勤数据汇总', createTime: '2025-11-05 13:38:45', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '马超' },
    { id: 59, name: '采购部考勤报表', reportType: '采购部门考勤数据', createTime: '2025-11-04 10:27:56', status: '月度汇总', type: 'monthly', columns: defaultColumns, creator: '朱丽' },
    { id: 60, name: '考勤综合分���', reportType: '全公司考勤综合分析', createTime: '2025-11-04 16:15:42', status: '年度汇总', type: 'annual', columns: defaultColumns, creator: '徐静' }
  ];

  // 初始报表列表数据（包含列配置）- 从 localStorage 加载或使用默认值
  const [reports, setReports] = useState<Report[]>(() => {
    try {
      const saved = localStorage.getItem('attendance_reports');
      if (saved) {
        const parsed = JSON.parse(saved);
        console.log('Loaded reports from localStorage:', parsed.length);
        
        // 数据迁移：为空的columns填充默认值
        const migratedReports = parsed.map((report: Report) => {
          if (!report.columns || report.columns.length === 0) {
            console.log(`Migrating report ${report.id}: ${report.name} - adding default columns`);
            return { ...report, columns: defaultColumns };
          }
          return report;
        });
        
        // 如果有迁移，立即保存
        const hasEmptyColumns = parsed.some((r: Report) => !r.columns || r.columns.length === 0);
        if (hasEmptyColumns) {
          console.log('Migrated reports with empty columns, saving to localStorage');
          localStorage.setItem('attendance_reports', JSON.stringify(migratedReports));
        }
        
        return migratedReports;
      }
    } catch (error) {
      console.error('Failed to load reports from localStorage:', error);
    }
    console.log('Using default reports');
    return defaultReports;
  });

  // 保存 reports 到 localStorage
  useEffect(() => {
    try {
      localStorage.setItem('attendance_reports', JSON.stringify(reports));
      console.log('Saved reports to localStorage:', reports.length);
    } catch (error) {
      console.error('Failed to save reports to localStorage:', error);
    }
  }, [reports]);

  // 根据搜索关键字过滤报表
  const filteredReports = reports.filter(report =>
    report.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalItems = filteredReports.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // 获取当前页的数据
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPageReports = filteredReports.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // 报表类型配置 - 统一管理所有报表类型的元数据
  const reportTypeConfig = {
    daily: {
      reportType: '统计员工每日考勤数据',
      status: '每日统计',
      setColumns: setDailyReportColumns
    },
    monthly: {
      reportType: '统计员工月度考勤数据',
      status: '月度汇总',
      setColumns: setMonthlyReportColumns
    },
    annual: {
      reportType: '统计员工年度考勤数据',
      status: '年度汇总',
      setColumns: setAnnualReportColumns
    },
    overtime: {
      reportType: '统计员工加班数据',
      status: '加班报表',
      setColumns: setOvertimeReportColumns
    },
    leaveBusinessTrip: {
      reportType: '统计员工请假出差数据',
      status: '请假出差报表',
      setColumns: setLeaveBusinessTripReportColumns
    },
    abnormal: {
      reportType: '统计员工考勤异常数据',
      status: '异常报表',
      setColumns: setAbnormalReportColumns
    }
  } as const;

  // 统一的报表创建处理函数 - 避免代码重复，统一处理所有报表类型的创建逻辑
  // 所有报表类型（每日统计、月度汇总、年度汇总、加班报表、请假出差报表、异常报表）都通过此函数处理
  const handleReportCreate = (
    reportName: string,
    columns: ColumnData[],
    type: keyof typeof reportTypeConfig
  ) => {
    const config = reportTypeConfig[type];
    
    // 更新对应类型的列配置
    config.setColumns(columns);
    setReportColumns(columns);
    setCurrentReportType(type);
    
    // 创建或更新报表（编辑模式 vs 创建模式）
    if (currentReportId) {
      updateReport(currentReportId, columns, reportName);
    } else {
      const reportId = addReport(reportName, config.reportType, type, columns, config.status);
      setCurrentReportId(reportId);
      
      // 如果是年度报表，显示toast提示
      if (type === 'annual') {
        toast.info('年度报表不支持预览', {
          duration: 3000,
        });
      }
    }
    
    // 切换到报表查看页面
    setCurrentView('reportView');
  };

  // 添加新报表到列表
  const addReport = (name: string, reportType: string, type: 'daily' | 'monthly' | 'annual' | 'overtime' | 'leaveBusinessTrip' | 'abnormal', columns: ColumnData[], status: string) => {
    const now = new Date();
    const createTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    
    let newReportId: number;
    
    console.log('Creating new report...');
    setReports(prevReports => {
      // 在函数式更新内部计算ID，确保使用最新的reports
      newReportId = Math.max(...prevReports.map(r => r.id), 0) + 1;
      
      const newReport: Report = {
        id: newReportId,
        name,
        reportType,
        createTime,
        status,
        type,
        columns
      };
      
      console.log('Creating new report:', newReport);
      const updatedReports = [newReport, ...prevReports];
      console.log('Updated reports count:', updatedReports.length);
      console.log('First 3 reports:', updatedReports.slice(0, 3).map(r => ({ id: r.id, name: r.name })));
      return updatedReports;
    }); // 使用函数式更新确保获取最新的reports
    
    return newReportId!;
  };

  // 更新现有报表
  const updateReport = (id: number, columns: ColumnData[], reportName?: string) => {
    const now = new Date();
    const updateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    
    console.log('Updating report:', id, 'with name:', reportName);
    setReports(prevReports => prevReports.map(report => 
      report.id === id 
        ? { ...report, columns, createTime: updateTime, ...(reportName && { name: reportName }) } 
        : report
    ));
  };

  useEffect(() => {
    const currentRef = menuRef.current;
    const handleClickOutside = (event: MouseEvent) => {
      if (currentRef && !currentRef.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenu]);

  // 当切换回列表视图时，确保菜单状态重置
  useEffect(() => {
    if (currentView === 'list') {
      setShowMenu(false);
      setHoveredItem(null);
    }
  }, [currentView]);

  // 跟踪 reports 变化
  useEffect(() => {
    console.log('Reports updated, total count:', reports.length);
    console.log('First 3 reports:', reports.slice(0, 3).map(r => ({ id: r.id, name: r.name })));
  }, [reports]);

  // 渲染考勤组标签
  const renderAttendanceGroupTags = () => {
    const totalCount = selectedAttendanceGroups.length;
    
    // 大于4个标签时，只显示前4个 + 一个"+N个..."标签
    if (totalCount > 4) {
      const displayGroups = selectedAttendanceGroups.slice(0, 4);
      const remainingCount = totalCount - 4;
      
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayGroups.map(group => (
            <div 
              key={group.id} 
              className="flex items-center rounded"
              style={{ 
                backgroundColor: '#EEEFF0',
                padding: '2px',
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
          ))}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: '24px',
              padding: '0 8px',
              backgroundColor: '#EEEFF0',
              borderRadius: '2px',
              fontSize: '14px',
              color: '#333333',
              flexShrink: 0
            }}
          >
            +{remainingCount}个...
          </div>
        </div>
      );
    }
    
    // ≤4个标签时，显示全部标签
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedAttendanceGroups.map(group => (
          <div 
            key={group.id} 
            className="flex items-center rounded"
            style={{ 
              backgroundColor: '#EEEFF0',
              padding: '2px',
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
        ))}
      </div>
    );
  };

  // 渲染部门/人员标签
  const renderDepartmentPersonTags = () => {
    const totalCount = selectedDepartmentPersons.length;
    
    // 大于4个人员时的显示逻辑
    if (totalCount > 4) {
      const displayPersons = selectedDepartmentPersons.slice(0, 4);
      const remainingCount = totalCount - 4;
      
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayPersons.map(person => (
            <div 
              key={person.id}
              className="flex items-center rounded"
              style={{ 
                backgroundColor: '#EEEFF0', 
                padding: '2px 8px',
                fontSize: '14px',
                height: '24px',
                lineHeight: '24px',
                gap: '4px',
                flexShrink: 1,
                minWidth: 0
              }}
            >
              {person.type === 'department' ? (
                <svg t="1769742971761" className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                  <path d="M882.377 667.32h-59.739V512c0-19.775-16.067-35.843-35.842-35.843h-250.9V356.681h59.737c19.776 0 35.843-16.068 35.843-35.843V153.57c0-19.775-16.067-35.843-35.843-35.843H428.367c-19.776 0-35.843 16.068-35.843 35.843v167.267c0 19.775 16.067 35.843 35.843 35.843h59.738v119.476h-250.9c-19.776 0-35.843 16.068-35.843 35.843v155.32h-59.739c-19.775 0-35.842 16.067-35.842 35.842V870.43c0 19.775 16.067 35.843 35.842 35.843H308.89c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371h-59.738c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.266c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371H715.11c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.267c19.775 0 35.842-16.068 35.842-35.843V703.162c0-19.775-16.067-35.843-35.842-35.843zM440.314 165.518h143.372V308.89H440.314V165.52z m-143.371 549.59v143.372H153.57V715.11h143.372z m286.743 143.372H440.314V715.11h143.372V858.48z m286.743 0H727.057V715.11H870.43V858.48z" fill="#333333"></path>
                </svg>
              ) : (
                <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                  <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
                </svg>
              )}
              <span 
                style={{ 
                  color: '#333333',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0
                }}
              >
                {person.name}
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: '24px',
              padding: '0 8px',
              backgroundColor: '#EEEFF0',
              borderRadius: '2px',
              fontSize: '14px',
              color: '#333333',
              flexShrink: 0
            }}
          >
            +{remainingCount}个...
          </div>
        </div>
      );
    }
    
    // ≤4个人员时的显示逻辑
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedDepartmentPersons.map(person => (
          <div 
            key={person.id}
            className="flex items-center rounded"
            style={{ 
              backgroundColor: '#EEEFF0', 
              padding: '2px 8px',
              fontSize: '14px',
              height: '24px',
              lineHeight: '24px',
              gap: '4px',
              flexShrink: 1,
              minWidth: 0
            }}
          >
            {person.type === 'department' ? (
              <svg t="1769742971761" className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M882.377 667.32h-59.739V512c0-19.775-16.067-35.843-35.842-35.843h-250.9V356.681h59.737c19.776 0 35.843-16.068 35.843-35.843V153.57c0-19.775-16.067-35.843-35.843-35.843H428.367c-19.776 0-35.843 16.068-35.843 35.843v167.267c0 19.775 16.067 35.843 35.843 35.843h59.738v119.476h-250.9c-19.776 0-35.843 16.068-35.843 35.843v155.32h-59.739c-19.775 0-35.842 16.067-35.842 35.842V870.43c0 19.775 16.067 35.843 35.842 35.843H308.89c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371h-59.738c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.266c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371H715.11c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.267c19.775 0 35.842-16.068 35.842-35.843V703.162c0-19.775-16.067-35.843-35.842-35.843zM440.314 165.518h143.372V308.89H440.314V165.52z m-143.371 549.59v143.372H153.57V715.11h143.372z m286.743 143.372H440.314V715.11h143.372V858.48z m286.743 0H727.057V715.11H870.43V858.48z" fill="#333333"></path>
              </svg>
            ) : (
              <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
              </svg>
            )}
            <span 
              style={{ 
                color: '#333333',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                minWidth: 0
              }}
            >
              {person.name}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // 渲染已离职人员标签
  const renderResignedPersonTags = () => {
    const totalCount = selectedResignedPersons.length;
    
    // 大于4个人员时的显示逻辑
    if (totalCount > 4) {
      const displayPersons = selectedResignedPersons.slice(0, 4);
      const remainingCount = totalCount - 4;
      
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayPersons.map(person => (
            <div 
              key={person.id}
              className="flex items-center rounded"
              style={{ 
                backgroundColor: '#EEEFF0', 
                padding: '2px 8px',
                fontSize: '14px',
                height: '24px',
                lineHeight: '24px',
                gap: '4px',
                flexShrink: 1,
                minWidth: 0
              }}
            >
              <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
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
                {person.name}
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: '24px',
              padding: '0 8px',
              backgroundColor: '#EEEFF0',
              borderRadius: '2px',
              fontSize: '14px',
              color: '#333333',
              flexShrink: 0
            }}
          >
            +{remainingCount}个人员
          </div>
        </div>
      );
    }
    
    // ≤4个人员时的显示逻辑
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedResignedPersons.map(person => (
          <div 
            key={person.id}
            className="flex items-center rounded"
            style={{ 
              backgroundColor: '#EEEFF0', 
              padding: '2px 8px',
              fontSize: '14px',
              height: '24px',
              lineHeight: '24px',
              gap: '4px',
              flexShrink: 1,
              minWidth: 0
            }}
          >
            <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
              <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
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
              {person.name}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // 如果是每日统计设置页，显示设置页面
  if (currentView === 'dailySettings') {
    return (
      <DailyStatisticsSettings 
        onBack={() => {
          setCurrentView('list');
          setCurrentReportId(null);
          setCurrentReportName('');
        }} 
        onCreate={(reportName, columns) => handleReportCreate(reportName, columns, 'daily')}
        isEditMode={!!currentReportId}
        initialReportName={currentReportName}
        fieldManagementData={fieldManagementData}
      />
    );
  }

  // 如果是月度汇总设置页，显示设置页面
  if (currentView === 'monthlySettings') {
    return (
      <MonthlySummarySettings 
        onBack={() => {
          setCurrentView('list');
          setCurrentReportId(null);
          setCurrentReportName('');
        }} 
        onCreate={(reportName, columns) => handleReportCreate(reportName, columns, 'monthly')}
        isEditMode={!!currentReportId}
        initialReportName={currentReportName}
        fieldManagementData={fieldManagementData}
      />
    );
  }

  // 如果是年度汇总设置页，显示设置页面
  if (currentView === 'annualSettings') {
    return (
      <AnnualSummarySettings 
        onBack={() => {
          setCurrentView('list');
          setCurrentReportId(null);
          setCurrentReportName('');
        }} 
        onCreate={(reportName, columns) => handleReportCreate(reportName, columns, 'annual')}
        isEditMode={!!currentReportId}
        initialReportName={currentReportName}
        fieldManagementData={fieldManagementData}
      />
    );
  }

  // 如果是加班报表设置页，显示设置页面
  if (currentView === 'overtimeSettings') {
    return (
      <OvertimeReportSettings 
        onBack={() => {
          setCurrentView('list');
          setCurrentReportId(null);
          setCurrentReportName('');
        }} 
        onCreate={(reportName, columns) => handleReportCreate(reportName, columns, 'overtime')}
        isEditMode={!!currentReportId}
        initialReportName={currentReportName}
        fieldManagementData={fieldManagementData}
      />
    );
  }

  // 如果是请假出差报表设置页，显示设置页面
  if (currentView === 'leaveBusinessTripSettings') {
    return (
      <LeaveBusinessTripReportSettings 
        onBack={() => {
          setCurrentView('list');
          setCurrentReportId(null);
          setCurrentReportName('');
        }} 
        onCreate={(reportName, columns) => handleReportCreate(reportName, columns, 'leaveBusinessTrip')}
        isEditMode={!!currentReportId}
        initialReportName={currentReportName}
        fieldManagementData={fieldManagementData}
      />
    );
  }

  // 如果是异常报表设置页，显示设置页面
  if (currentView === 'abnormalSettings') {
    return (
      <AbnormalReportSettings 
        onBack={() => {
          setCurrentView('list');
          setCurrentReportId(null);
          setCurrentReportName('');
        }} 
        onCreate={(reportName, columns) => handleReportCreate(reportName, columns, 'abnormal')}
        isEditMode={!!currentReportId}
        initialReportName={currentReportName}
        fieldManagementData={fieldManagementData}
      />
    );
  }

  // 如果是报表看页，显示报表查看页面
  if (currentView === 'reportView') {
    return (
      <div className="h-full w-full">
        <ReportView 
          onBack={() => {
            console.log('=== Returning to list view ===');
            console.log('Current reports count:', reports.length);
            console.log('First 5 reports:', reports.slice(0, 5).map(r => ({ id: r.id, name: r.name, createTime: r.createTime })));
            setCurrentView('list');
            setCurrentReportId(null); // 重置报表ID
          }}
          onEdit={() => {
            // 根据当前报表类型切换到相应的编辑页面
            const viewMap = {
              'daily': 'dailySettings',
              'monthly': 'monthlySettings',
              'annual': 'annualSettings',
              'overtime': 'overtimeSettings',
              'leaveBusinessTrip': 'leaveBusinessTripSettings',
              'abnormal': 'abnormalSettings'
            } as const;
            setCurrentView(viewMap[currentReportType] || 'monthlySettings');
          }}
          columns={reportColumns}
          reportType={currentReportType}
        />
      </div>
    );
  }

  // 列表页面渲染日志
  console.log('=== Rendering list view ===');
  console.log('Total reports:', reports.length);
  console.log('Filtered reports:', filteredReports.length);
  console.log('Current page reports:', currentPageReports.length);
  console.log('First 3 current page reports:', currentPageReports.slice(0, 3).map(r => ({ id: r.id, name: r.name })));

  return (
    <div className="bg-[rgb(255,255,255)] h-full flex flex-col">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>报表管理</h1>
        <button
          data-tour="new-guide"
          className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-[6px] flex items-center justify-center gap-1"
          style={{ width: '114px', height: '34px', padding: '5px 16px', fontSize: '12px' }}
          onClick={() => {
            localStorage.removeItem(TOUR_STORAGE_KEY);
            setShowTour(false);
            setTimeout(() => {
              setShowTour(true);
            }, 50);
          }}
        >
          <img src={guideIcon} alt="" className="w-5 h-5" />
          新版引导
        </button>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 升级提示横幅 */}
        {showBanner && (
          <div className="mx-6 mt-6 mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-blue-700">
              <span>💡</span>
              <span>正在使用旧版本报，建议升级到新版报表获得更好的数据统计体验</span>
            </div>
            <div className="flex items-center gap-3">
              <button className="text-sm text-blue-600 hover:underline">查看升级指引</button>
              <button 
                className="text-gray-400 hover:text-gray-600"
                onClick={() => setShowBanner(false)}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      {/* 操作栏 - 页面标准一规范：距标题栏20px，高度32px */}
      <div className="px-6 flex items-center" style={{ marginTop: showBanner ? '0px' : '20px', marginBottom: '13px', height: '32px', gap: '8px' }}>
        {/* 批量导出按钮 - 蓝色背景 */}
        <button 
          data-tour="batch-export"
          className="text-white flex items-center gap-2 hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#1890FF', height: '32px', width: '110px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', borderRadius: '5px' }}
          onClick={() => setShowExportDialog(true)}
        >
          <Upload className="w-4 h-4" />
          批量导出
        </button>
        
        {/* 导出记录按钮 - 白色背景 */}
        <button 
          data-tour="export-record"
          className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 flex items-center justify-center"
          style={{ height: '32px', width: '88px', fontSize: '12px', borderRadius: '5px' }}
          onClick={() => setShowExportRecordDialog(true)}
        >
          导出记录
        </button>
        
        {/* 新增报表按钮 - 白色背景 */}
        <div className="relative" ref={menuRef}>
          <button 
            data-tour="new-report"
            className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 flex items-center justify-center"
            style={{ height: '32px', width: '88px', fontSize: '12px', borderRadius: '5px' }}
            onClick={() => setShowMenu(!showMenu)}
          >
            新增报表
          </button>
          
          {/* 下拉菜单 */}
          {showMenu && (
            <div className="absolute top-full mt-1 left-0 bg-white rounded-lg shadow-lg border border-gray-200 z-50 min-w-[140px]">
              <button
                className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left rounded-t-lg"
                onClick={() => {
                  setShowMenu(false);
                  setCurrentReportId(null); // 重置报表ID，进入创建模式
                  setCurrentReportName('每日统计'); // 设置默认报表名称
                  setCurrentView('dailySettings');
                }}
              >
                每日统计
              </button>
              
              <button
                className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left border-t border-gray-100"
                onClick={() => {
                  setShowMenu(false);
                  setCurrentReportId(null); // 重置报表ID，进入创建模式
                  setCurrentReportName('月度汇总'); // 设置默认报表名称
                  setCurrentView('monthlySettings');
                }}
              >
                月度汇总
              </button>
              
              <button
                className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left border-t border-gray-100"
                onClick={() => {
                  setShowMenu(false);
                  setCurrentReportId(null); // 重置报表ID，进入创建模式
                  setCurrentReportName('年度汇总'); // 设置默认报表名称
                  setCurrentView('annualSettings');
                }}
              >
                年度汇总
              </button>
              
              <div 
                className="relative border-t border-gray-100"
                onMouseEnter={() => {
                  console.log('鼠标移入专题报表');
                  setHoveredItem('special');
                }}
                onMouseLeave={() => {
                  console.log('鼠标移出专题报表');
                  setHoveredItem(null);
                }}
              >
                <button
                  className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left flex items-center justify-between rounded-b-lg"
                >
                  <span>专题报表</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                
                {/* 子菜单 - 显示在右侧 */}
                {hoveredItem === 'special' && (
                  <div 
                    className="absolute left-full top-0 ml-1 bg-white rounded-lg shadow-lg border border-gray-200 min-w-[160px] z-[60]"
                    style={{ marginTop: '0px' }}
                  >
                    <button
                      className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left rounded-t-lg"
                      onClick={() => {
                        setShowMenu(false);
                        setHoveredItem(null);
                        setCurrentReportId(null); // 重置报表ID，进入创建模式
                        setCurrentReportName('加班报表'); // 设置默认报表名称
                        setCurrentView('overtimeSettings');
                      }}
                    >
                      加班报表
                    </button>
                    
                    <button
                      className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left border-t border-gray-100"
                      onClick={() => {
                        setShowMenu(false);
                        setHoveredItem(null);
                        setCurrentReportId(null); // 重置报表ID，进入创建模式
                        setCurrentReportName('请假出差报表'); // 设置默认报表名称
                        setCurrentView('leaveBusinessTripSettings');
                      }}
                    >
                      请假出差报表
                    </button>
                    
                    <button
                      className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left border-t border-gray-100 rounded-b-lg"
                      onClick={() => {
                        setShowMenu(false);
                        setHoveredItem(null);
                        setCurrentReportId(null); // 重置报表ID，进入创建模式
                        setCurrentReportName('异常报表'); // 设置默认报表名称
                        setCurrentView('abnormalSettings');
                      }}
                    >
                      异常报表
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        {/* 搜索框 - 带边框和分隔线 */}
        <div className="relative flex items-center border border-gray-300 bg-white" style={{ height: '32px', borderRadius: '5px', width: '200px' }}>
          <input
            type="text"
            placeholder="请输入搜索名称"
            className="pl-3 pr-2 bg-transparent border-0 focus:outline-none flex-1"
            style={{ fontSize: '12px', height: '32px', borderRadius: '5px' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="h-4 w-px bg-gray-300"></div>
          <div className="px-3">
            <Search className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* 报表表格 */}
      <div className="bg-white px-6">
        <table className="w-full table-fixed">
          <colgroup>
            <col style={{ width: '231px' }} />
            <col style={{ width: 'auto' }} />
            <col style={{ width: '231px' }} />
            <col style={{ width: '150px' }} />
          </colgroup>
          <thead style={{ backgroundColor: '#F1F2F3' }}>
            <tr className="border-b border-gray-200">
              <th className="px-4 py-3 text-left text-sm font-normal text-gray-500">名称</th>
              <th className="px-4 py-3 text-left text-sm font-normal text-gray-500">报表描述</th>
              <th className="px-4 py-3 text-left text-sm font-normal text-gray-500">最后更新</th>
              <th className="px-4 py-3 text-left text-sm font-normal text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {currentPageReports.length > 0 ? (
              currentPageReports.map((report) => (
                <tr key={report.id} className="hover:bg-[#EAEBED] transition-colors">
                  <td className="px-4 py-4">
                    <span 
                      className="text-sm hover:underline cursor-pointer"
                      style={{ color: '#1890FF' }}
                      onClick={() => {
                        // 点击报表名称也可以���看报表详情
                        setReportColumns(report.columns);
                        setCurrentReportType(report.type);
                        setCurrentReportId(report.id);
                        setCurrentReportName(report.name); // 设置报表名称，以便编辑时使用
                        setCurrentView('reportView');
                      }}
                    >
                      {report.name}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">{report.reportType}</td>
                  <td className="px-4 py-4">
                    <div className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>{report.creator || '系统管理员'}</div>
                    <div className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>{report.createTime}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center whitespace-nowrap" style={{ gap: '15px' }}>
                      <button 
                        data-tour="view-button"
                        className="text-[#1890FF] hover:underline" 
                        style={{ fontSize: '14px' }}
                        onClick={() => {
                          // 加载报表的列配置并显示报表详情
                          setReportColumns(report.columns);
                          setCurrentReportType(report.type);
                          setCurrentReportId(report.id);
                          setCurrentReportName(report.name); // 设置报表名称，以便编辑时使用
                          setCurrentView('reportView');
                        }}
                      >
                        查看
                      </button>
                      <button 
                        data-tour="edit-button"
                        className="text-[#1890FF] hover:underline" 
                        style={{ fontSize: '14px' }}
                        onClick={() => {
                          // 加载报表配置并进入编辑页面
                          setCurrentReportId(report.id);
                          setCurrentReportName(report.name);
                          setReportColumns(report.columns);
                          setCurrentReportType(report.type);
                          // 根据报表类型跳转到对应的设置页
                          if (report.type === 'daily') {
                            setDailyReportColumns(report.columns);
                            setCurrentView('dailySettings');
                          } else if (report.type === 'monthly') {
                            setMonthlyReportColumns(report.columns);
                            setCurrentView('monthlySettings');
                          } else if (report.type === 'annual') {
                            setAnnualReportColumns(report.columns);
                            setCurrentView('annualSettings');
                          } else if (report.type === 'overtime') {
                            setOvertimeReportColumns(report.columns);
                            setCurrentView('overtimeSettings');
                          } else if (report.type === 'leaveBusinessTrip') {
                            setLeaveBusinessTripReportColumns(report.columns);
                            setCurrentView('leaveBusinessTripSettings');
                          } else if (report.type === 'abnormal') {
                            setAbnormalReportColumns(report.columns);
                            setCurrentView('abnormalSettings');
                          }
                        }}
                      >
                        编辑
                      </button>
                      <button 
                        className="text-[#1890FF] hover:underline" 
                        style={{ fontSize: '14px' }}
                        onClick={() => {
                          setReportToDelete(report);
                          setShowDeleteDialog(true);
                        }}
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <img src={emptyStateIcon} alt="暂无内容" className="w-32 h-32" />
                    <p className="text-sm text-[rgb(6,16,34)]">暂无内容</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 分页器 - 只在有搜索结果时显示 */}
        {filteredReports.length > 0 && (
          <div className="p-4 border-t border-gray-200 flex items-center justify-between bg-white">
            {/* 左侧：总数 */}
            <div className="text-sm text-gray-600">共 {totalItems} 项</div>
            
            {/* 右侧：分页控制 */}
            <div className="flex items-center gap-2">
              {/* 上一页按钮 */}
              <button
                className={`p-1.5 rounded border transition-colors flex-shrink-0 ${
                  currentPage === 1
                    ? 'text-gray-300 cursor-not-allowed border-gray-200 bg-white'
                    : 'hover:bg-gray-50 text-gray-600 border-gray-300 bg-white'
                }`}
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              {/* 页码按钮 */}
              {totalPages <= 6 ? (
                // 如果总页数小于等于6，直接显示所有页码
                Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`min-w-[32px] h-[32px] px-2 rounded border text-sm transition-colors flex-shrink-0 ${
                      currentPage === page
                        ? 'border-blue-600 text-blue-600 bg-blue-50'
                        : 'border-gray-300 hover:bg-gray-50 text-gray-700 bg-white'
                    }`}
                    onClick={() => goToPage(page)}
                  >
                    {page}
                  </button>
                ))
              ) : (
                // 如果总页数大于6，显示省略号模式
                <>
                  {[1, 2, 3, 4, 5].map((page) => (
                    <button
                      key={page}
                      className={`min-w-[32px] h-[32px] px-2 rounded border text-sm transition-colors flex-shrink-0 ${
                        currentPage === page
                          ? 'border-blue-600 text-blue-600 bg-blue-50'
                          : 'border-gray-300 hover:bg-gray-50 text-gray-700 bg-white'
                      }`}
                      onClick={() => goToPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  
                  <span className="px-1 text-gray-400 flex-shrink-0">...</span>
                  
                  {/* 最后一页按钮 */}
                  <button
                    className={`min-w-[32px] h-[32px] px-2 rounded border text-sm transition-colors flex-shrink-0 ${
                      currentPage === totalPages
                        ? 'border-blue-600 text-blue-600 bg-blue-50'
                        : 'border-gray-300 hover:bg-gray-50 text-gray-700 bg-white'
                    }`}
                    onClick={() => goToPage(totalPages)}
                  >
                    {totalPages}
                  </button>
                </>
              )}
              
              {/* 下一页按钮 */}
              <button
                className={`p-1.5 rounded border transition-colors flex-shrink-0 ${
                  currentPage === totalPages
                    ? 'text-gray-300 cursor-not-allowed border-gray-200 bg-white'
                    : 'hover:bg-gray-50 text-gray-600 border-gray-300 bg-white'
                }`}
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              
              {/* 跳转输入框 */}
              <div className="flex items-center gap-1.5 ml-1 flex-shrink-0">
                <span className="text-sm text-gray-600">跳至</span>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  placeholder=""
                  className="w-16 px-2 py-1.5 border border-gray-300 rounded text-sm text-center focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const value = parseInt((e.target as HTMLInputElement).value);
                      if (value >= 1 && value <= totalPages) {
                        goToPage(value);
                      }
                    }
                  }}
                />
                <span className="text-sm text-gray-600">页</span>
              </div>
            </div>
          </div>
        )}

        {/* 底部空白区域 - 页面标准一规范 */}
        <div style={{ height: '100px' }} />
      </div>

      {/* 批量导出弹窗 */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent 
          className="sm:max-w-[760px] pb-0 p-0" 
          style={{ maxWidth: '760px', width: '760px', height: '561px', display: 'flex', flexDirection: 'column' }}
          overlayClassName="bg-black/50"
          overlayTopOffset={65}
          aria-describedby="export-dialog-description"
        >
          <DialogHeader className="border-b border-gray-200" style={{ height: '56px', display: 'flex', flexDirection: 'row', alignItems: 'center', margin: 0, padding: '0 24px', boxSizing: 'border-box', flexShrink: 0 }}>
            <DialogTitle className="flex items-center gap-1.5" style={{ fontSize: '16px', fontWeight: 'bold', color: '#000', margin: 0 }}>
              批量导出报表
              <InfoTooltip content="报表仅支持导出近3个月内的考勤数据" />
            </DialogTitle>
            <DialogDescription className="sr-only" id="export-dialog-description">
              选择需要导出的考勤报表类型和时间范围
            </DialogDescription>
          </DialogHeader>
          
          <div className="select-content flex-1" style={{ paddingLeft: '24px', paddingRight: '24px', paddingBottom: '24px', display: 'flex', flexDirection: 'column', gap: '24px', margin: 0 }}>
            {/* 日期范围选择和公司选择 */}
            <div className="select-inline" style={{ marginTop: '4px' }}>
              {/* 日期范围选择器 - 使用DateRangePicker */}
              <div className="flex items-center gap-2 mb-3">
                <DateRangePicker
                  startDate={startDate}
                  endDate={endDate}
                  onStartDateChange={setStartDate}
                  onEndDateChange={setEndDate}
                  width="300px"
                  height="32px"
                />
              </div>

              {/* 公司选择和复选框 */}
              <div className="flex items-center gap-2">
                <Select value={companySelectType} onValueChange={(value: any) => setCompanySelectType(value)}>
                  <SelectTrigger className="bg-transparent border-gray-300" style={{ width: '120px', height: '32px' }}>
                    <SelectValue placeholder="选择范围" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="company">全公司</SelectItem>
                    <SelectItem value="attendanceGroup">考勤组</SelectItem>
                    <SelectItem value="department">部门/人员</SelectItem>
                    <SelectItem value="resigned">已离职人员</SelectItem>
                  </SelectContent>
                </Select>
                
                {/* 全公司：显示包含90天内离职人员多选框 */}
                {companySelectType === 'company' && (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="include-resigned"
                      checked={includeResignedEmployees}
                      onCheckedChange={(checked) => setIncludeResignedEmployees(checked as boolean)}
                      className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF]"
                    />
                    <label
                      htmlFor="include-resigned"
                      className="text-sm cursor-pointer"
                    >
                      包含90天内离职人员
                    </label>
                  </div>
                )}
                
                {/* 考勤组：显示选择框 */}
                {companySelectType === 'attendanceGroup' && (
                  <button 
                    className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm" 
                    style={{ width: '332px', height: '32px' }}
                    onClick={() => setShowAttendanceGroupSelector(true)}
                  >
                    {selectedAttendanceGroups.length > 0 ? (
                      renderAttendanceGroupTags()
                    ) : (
                      <span className="text-gray-400">请选择</span>
                    )}
                  </button>
                )}
                
                {/* 已离职人员：显示选择框 */}
                {companySelectType === 'resigned' && (
                  <button 
                    className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm" 
                    style={{ width: '332px', height: '32px' }}
                    onClick={() => setShowResignedPersonSelector(true)}
                  >
                    {selectedResignedPersons.length > 0 ? (
                      renderResignedPersonTags()
                    ) : (
                      <span className="text-gray-400">请选择</span>
                    )}
                  </button>
                )}
                
                {/* 部门/人员：显示选择框 + 多选框 */}
                {companySelectType === 'department' && (
                  <>
                    <button 
                      className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm" 
                      style={{ width: '332px', height: '32px' }}
                      onClick={() => setShowPersonRoleSelector(true)}
                    >
                      {selectedDepartmentPersons.length > 0 ? (
                        renderDepartmentPersonTags()
                      ) : (
                        <span className="text-gray-400">请选择</span>
                      )}
                    </button>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="include-resigned-dept"
                        checked={includeResignedEmployees}
                        onCheckedChange={(checked) => setIncludeResignedEmployees(checked as boolean)}
                        className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF]"
                      />
                      <label
                        htmlFor="include-resigned-dept"
                        className="text-sm cursor-pointer"
                      >
                        包含90天内离职人员
                      </label>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 选择报表 */}
            <div className="select-table-content" style={{ width: '712px', height: '278px', display: 'flex', flexDirection: 'column' }}>
              <div className="text-sm mb-3 font-semibold">选择报表</div>
              
              {/* 已选报表标签展示区域 */}
              {selectedReports.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {selectedReports.map(report => (
                    <div
                      key={report.id}
                      className="flex items-center gap-2"
                      style={{
                        height: '26px',
                        backgroundColor: '#EAECED',
                        borderRadius: '5px',
                        padding: '0 8px',
                        fontSize: '14px',
                        color: '#333333'
                      }}
                    >
                      <span>{report.name}</span>
                      <X
                        className="w-3 h-3 cursor-pointer hover:opacity-70"
                        onClick={() => handleRemoveReport(report.id)}
                      />
                    </div>
                  ))}
                </div>
              )}
              
              <div 
                className="border border-gray-200 rounded-lg p-4 overflow-y-auto flex-1"
                style={{
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#D1D5DB transparent'
                }}
              >
                {/* 基础报表 */}
                <div className="table-type-item mb-4">
                  <div className="text-sm mb-3 font-semibold">基础报表</div>
                  <div className="grid grid-cols-3 gap-x-4 gap-y-3">
                    {batchExportReports.filter(r => r.category === 'basic').map(report => (
                      <label 
                        key={report.id}
                        className="flex items-start gap-2 cursor-pointer font-normal"
                        onClick={(e) => {
                          e.preventDefault();
                          handleReportToggle(report);
                        }}
                      >
                        <Checkbox 
                          checked={isReportSelected(report.id)}
                          className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF] mt-0.5 flex-shrink-0 pointer-events-none" 
                        />
                        <span className="text-sm cursor-pointer">{report.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 月度汇总 */}
                <div className="table-type-item mb-4">
                  <div className="text-sm mb-3 font-semibold">月度汇总</div>
                  <div className="grid grid-cols-3 gap-x-4 gap-y-3">
                    {batchExportReports.filter(r => r.category === 'monthly').map(report => {
                      const disabled = isReportDisabled(report);
                      return (
                        <label 
                          key={report.id}
                          className={`flex items-start gap-2 font-normal ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                          onClick={(e) => {
                            e.preventDefault();
                            if (!disabled) {
                              handleReportToggle(report);
                            }
                          }}
                        >
                          <Checkbox 
                            checked={isReportSelected(report.id)}
                            disabled={disabled}
                            className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF] mt-0.5 flex-shrink-0 pointer-events-none" 
                          />
                          <span 
                            className={`text-sm truncate ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                            style={{
                              color: disabled ? 'rgba(23, 26, 29, 0.24)' : '#333333'
                            }}
                          >
                            {report.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* 每日统计 */}
                <div className="table-type-item">
                  <div className="text-sm mb-3 font-semibold">每日统计</div>
                  <div className="grid grid-cols-3 gap-x-4 gap-y-3">
                    {batchExportReports.filter(r => r.category === 'daily').map(report => {
                      const disabled = isReportDisabled(report);
                      return (
                        <label 
                          key={report.id}
                          className={`flex items-start gap-2 font-normal ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                          onClick={(e) => {
                            e.preventDefault();
                            if (!disabled) {
                              handleReportToggle(report);
                            }
                          }}
                        >
                          <Checkbox 
                            checked={isReportSelected(report.id)}
                            disabled={disabled}
                            className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF] mt-0.5 flex-shrink-0 pointer-events-none" 
                          />
                          <span 
                            className={`text-sm ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                            style={{
                              color: disabled ? 'rgba(23, 26, 29, 0.24)' : '#333333'
                            }}
                          >
                            {report.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 底部分隔线 */}
          <div className="border-t border-gray-200"></div>

          {/* 底部按钮区域 */}
          <div className="flex justify-end gap-3 px-6" style={{ paddingTop: '0px', paddingBottom: '12px', marginTop: '-8px' }}>
            <Button
              variant="outline"
              onClick={() => setShowExportDialog(false)}
              className="px-4 py-[5px] h-8 text-sm font-normal"
            >
              取消
            </Button>
            <Button
              style={{ backgroundColor: '#0189FF' }}
              className="hover:opacity-90 text-white px-4 py-[5px] h-8 text-sm"
              onClick={handleBatchExport}
            >
              批量导出
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 人员角色选择器 - 用于选择部门/人员 */}
      <PersonRoleSelector
        isOpen={showPersonRoleSelector}
        onClose={() => setShowPersonRoleSelector(false)}
        onConfirm={(selected) => {
          setSelectedDepartmentPersons(selected);
          setShowPersonRoleSelector(false);
        }}
        title="选择部门/人员"
        showTabs={true}
        allowSelectDepartment={true}
        defaultTab="org"
        initialSelected={selectedDepartmentPersons}
      />

      {/* 考勤组选择器 */}
      <AttendanceGroupSelector
        isOpen={showAttendanceGroupSelector}
        onClose={() => setShowAttendanceGroupSelector(false)}
        onConfirm={(selected) => {
          setSelectedAttendanceGroups(selected);
          setShowAttendanceGroupSelector(false);
        }}
        title="选择考勤组"
        initialSelected={selectedAttendanceGroups}
      />

      {/* 已离职人员选择器 */}
      <PersonSelectorModal
        isOpen={showResignedPersonSelector}
        onClose={() => setShowResignedPersonSelector(false)}
        selectedPersons={selectedResignedPersons}
        onConfirm={(selected) => {
          setSelectedResignedPersons(selected);
          setShowResignedPersonSelector(false);
        }}
        multiple={true}
      />

      {/* 删除报表弹窗 - 标准弹窗样式 */}
      {showDeleteDialog && (
        <div 
          className="fixed inset-0 z-50 flex items-start justify-center"
          style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)' }}
          onClick={() => setShowDeleteDialog(false)}
        >
          <div 
            className="bg-white rounded-lg shadow-lg w-[420px]"
            style={{ marginTop: '150px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 内容 */}
            <div className="px-6 py-6 flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#FFF7E6] flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M8 1C4.13 1 1 4.13 1 8s3.13 7 7 7 7-3.13 7-7-3.13-7-7-7zm0 13c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z" fill="#FAAD14"/>
                  <path d="M7.5 4h1v5h-1V4zM8 11.5c-.41 0-.75-.34-.75-.75S7.59 10 8 10s.75.34.75.75-.34.75-.75.75z" fill="#FAAD14"/>
                </svg>
              </div>
              <p className="text-sm text-gray-900 flex-1" style={{ fontSize: '14px' }}>
                确定删除该报表吗
              </p>
            </div>
            
            {/* 按钮 */}
            <div className="px-6 pb-6 flex justify-end gap-3">
              <button
                className="px-4 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
                style={{ fontSize: '14px' }}
                onClick={() => setShowDeleteDialog(false)}
              >
                取消
              </button>
              <button
                className="px-4 py-1.5 text-sm text-white rounded hover:opacity-90"
                style={{ backgroundColor: '#1890FF', fontSize: '14px' }}
                onClick={() => {
                  if (reportToDelete) {
                    console.log('Deleting report:', reportToDelete.id);
                    setReports(prevReports => prevReports.filter(r => r.id !== reportToDelete.id));
                  }
                  setShowDeleteDialog(false);
                  setReportToDelete(null);
                }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 导出记录弹窗 - 右侧固定弹窗 */}
      {showExportRecordDialog && (
        <>
          {/* 透明遮罩层 */}
          <div 
            className="fixed inset-0 bg-transparent z-40"
            onClick={() => setShowExportRecordDialog(false)}
          />
          
          {/* 侧边栏内容 - 标准侧边栏样式 */}
          <div 
            className="fixed right-0 top-[65px] bottom-0 bg-white z-50 flex flex-col"
            style={{ 
              width: '600px',
              boxShadow: '-2px 0 8px 0 rgba(0, 0, 0, 0.15)'
            }}
          >
            {/* 标题栏 - 高度56px，左右padding 24px */}
            <div 
              className="flex items-center justify-between"
              style={{ 
                height: '56px',
                paddingLeft: '24px',
                paddingRight: '24px',
                borderBottom: '1px solid #E5E6EB'
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1D2129', lineHeight: '24px' }}>导出记录</h3>
              <button
                onClick={() => setShowExportRecordDialog(false)}
                className="transition-colors"
                style={{ color: '#86909C' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#4E5969'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#86909C'}
              >
                <X style={{ width: '16px', height: '16px' }} />
              </button>
            </div>

          {/* 内容区��� - 导出记录列表 */}
          <div 
            className="flex-1 overflow-y-auto"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#C9CDD4 #F7F8FA',
              backgroundColor: '#FFFFFF'
            }}
          >
            {exportRecords.map((record, index) => (
              <div 
                key={record.id} 
                style={{ 
                  paddingLeft: '24px',
                  paddingRight: '24px',
                  paddingTop: '20px',
                  paddingBottom: '20px',
                  borderBottom: index < exportRecords.length - 1 ? '1px solid #E5E6EB' : 'none'
                }}
              >
                {/* 标题行 */}
                <div className="flex items-center justify-between" style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '16px', fontWeight: 'normal', color: '#1D2129', lineHeight: '24px' }}>
                    {record.tableName}
                  </div>
                  <div style={{ fontSize: '14px', color: '#C9CDD4', lineHeight: '22px' }}>
                    {record.createTime}
                  </div>
                </div>
                
                {/* 日期范围 */}
                <div style={{ fontSize: '14px', color: '#86909C', lineHeight: '22px', marginBottom: '6px' }}>
                  日期范围：{record.dateRange}
                </div>
                
                {/* 人员范围 */}
                <div style={{ fontSize: '14px', color: '#86909C', lineHeight: '22px', marginBottom: '16px' }}>
                  人员范围：{record.personnel}
                </div>
                
                {/* 底部区域 */}
                <div className="flex items-center justify-between">
                  {/* 状态 */}
                  <div className="flex items-center" style={{ gap: '6px' }}>
                    {record.exportStatus === 'exporting' ? (
                      <>
                        <LoadingSpinner size={16} />
                        <span style={{ fontSize: '14px', color: '#0089FF', lineHeight: '22px' }}>
                          导出中，预计{record.estimatedTime}分钟完成
                        </span>
                      </>
                    ) : (
                      <>
                        <img src={successCheckIcon} alt="成功" style={{ width: '16px', height: '16px' }} />
                        <span style={{ fontSize: '14px', color: '#00B42A', lineHeight: '22px' }}>导出成功</span>
                      </>
                    )}
                  </div>
                  
                  {/* 下载按钮组 */}
                  <div className="flex items-center" style={{ gap: '16px' }}>
                    {/* 在钉钉表格中打开按钮 */}
                    <div className="relative group">
                      <button
                        className="flex items-center transition-colors"
                        style={{
                          gap: '4px',
                          fontSize: '14px',
                          lineHeight: '22px',
                          color: record.supportDingTalk ? '#0089FF' : '#007FFF7A',
                          cursor: record.supportDingTalk ? 'pointer' : 'not-allowed'
                        }}
                        disabled={!record.supportDingTalk}
                        onClick={() => {
                          if (record.supportDingTalk) {
                            window.open('https://alidocs.dingtalk.com/i/nodes/r1R7q3QmWeNaEy0DCzEnMwNxVxkXOEP2?utm_scene=person_space&iframeQuery=sheet_range%3Ds1_0_0_1_49', '_blank');
                          }
                        }}
                      >
                        <FileText style={{ width: '14px', height: '14px' }} />
                        <span>在钉钉表格中打开</span>
                      </button>
                      {!record.supportDingTalk && (
                        <div 
                          className="absolute bottom-full left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"
                          style={{
                            marginBottom: '8px',
                            paddingLeft: '8px',
                            paddingRight: '8px',
                            paddingTop: '4px',
                            paddingBottom: '4px',
                            backgroundColor: '#1D2129',
                            color: '#FFFFFF',
                            fontSize: '12px',
                            borderRadius: '4px',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          暂不支持在钉钉表格打开
                        </div>
                      )}
                    </div>
                    
                    {/* 下载按钮 */}
                    <div className="relative group">
                      <button 
                        className="flex items-center transition-colors hover:opacity-80"
                        style={{
                          gap: '4px',
                          fontSize: '14px',
                          lineHeight: '22px',
                          color: '#0189FF'
                        }}
                        onClick={() => {
                          // 创建Excel内容（使用CSV格式，Excel可以打开）
                          const csvContent = [
                            ['报表名称', '日期范围', '人员范围', '导出时间', '状态'],
                            [record.tableName, record.dateRange, record.personnel, record.createTime, '导出成功']
                          ].map(row => row.join(',')).join('\n');
                          
                          // 添加BOM以支持中文
                          const BOM = '\uFEFF';
                          const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
                          
                          // 创建下载链接
                          const link = document.createElement('a');
                          const url = URL.createObjectURL(blob);
                          link.setAttribute('href', url);
                          link.setAttribute('download', `${record.tableName}_${record.createTime.replace(/[:：\s]/g, '_')}.csv`);
                          link.style.visibility = 'hidden';
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                          URL.revokeObjectURL(url);
                          
                          toast.success('文件下载成功');
                        }}
                      >
                        <Download style={{ width: '14px', height: '14px' }} />
                        <span>下载</span>
                      </button>
                      <div 
                        className="absolute bottom-full left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"
                        style={{
                          marginBottom: '8px',
                          paddingLeft: '8px',
                          paddingRight: '8px',
                          paddingTop: '4px',
                          paddingBottom: '4px',
                          backgroundColor: '#1D2129',
                          color: '#FFFFFF',
                          fontSize: '12px',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        将报表下载至本地
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        </>
      )}
      </div>

      {/* 产品引导 */}
      <ProductTour
        steps={tourSteps}
        isOpen={showTour}
        onClose={() => setShowTour(false)}
        storageKey={TOUR_STORAGE_KEY}
      />
    </div>
  );
}