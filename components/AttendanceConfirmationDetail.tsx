import { ArrowLeft, Search, Download, Send, Settings, X } from 'lucide-react';
import { useState } from 'react';
import { DepartmentSelector, SelectedDepartment } from './schedule-enhanced/shared/DepartmentSelector';
import { toast } from 'sonner@2.0.3';
import qrcodeImage from 'figma:asset/58b9f42cfe1fe5bfcd72076c3e6873bc1804d519.png';
import { AttendanceConfirmationSettings } from './AttendanceConfirmationSettings';
import { AttendanceExportRecordsSidebar, AttendanceExportRecord } from './AttendanceExportRecordsSidebar';
import { AttendanceConfirmationDetailSidebar } from './AttendanceConfirmationDetailSidebar';
import { CustomCheckbox } from './CustomCheckbox';

interface AttendanceConfirmationDetailProps {
  selectedMonth: string;
  onBack?: () => void;
}

interface EmployeeData {
  id: string;
  name: string;
  department: string;
  avatar: string;
  sendStatus: '已发送' | '未发送' | '已撤回';
  viewStatus: '已查看' | '未查看' | '-';
  confirmStatus: '已确认' | '未确认' | '-';
  workDays: number;
  actualDays: number;
  lateTimes: number;
  earlyTimes: number;
  absentDays: number;
  overtimeHours: number;
  status: '已确认' | '已查看' | '未查看' | '未确认';
  restDays: number;
  punchSupplementTimes: number;
  seriousLateTimes: number;
  clockInMissTimes: number;
  clockOutMissTimes: number;
  absentLateDays: number;
  attendanceShifts: number;
  workHours: number;
  attendanceResult: number;
  businessTripHours: number;
  restDayOvertimeFee: number;
  workDayOvertimeFee: number;
  holidayOvertimeFee: number;
  lateDuration: number;
  lateHours: number;
  earlyDuration: number;
  outingHours: number;
  overtimeByApproval: number;
  totalOvertimeHours: number;
  restDayOvertime: number;
  workDayOvertime: number;
  holidayOvertime: number;
  restDayCompensatory: number;
  workDayCompensatory: number;
  holidayCompensatory: number;
  seriousLateDuration: number;
  gameLeave: number;
  nursingLeave: number;
  mobileTestLeave: number;
  compensatoryLeave: number;
  annualLeave: number;
  maternityLeave: number;
  testLeave: number;
  personalLeave: number;
  holidayExpiryReminder123: number;
  anniversaryLeave: number;
  holidayExpiryReminder: number;
  test21111: number;
  cityQuota: number;
  parentingLeaveTest: number;
  compensatoryTestLeave: number;
  testHoliday: number;
}

export function AttendanceConfirmationDetail({ selectedMonth, onBack }: AttendanceConfirmationDetailProps) {
  const [searchValue, setSearchValue] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'全部' | '未查看' | '已查看' | '已确认'>('全部');
  const [sendStatus, setSendStatus] = useState('全部');
  const [showSendStatusDropdown, setShowSendStatusDropdown] = useState(false);
  const [viewStatus, setViewStatus] = useState('全部');
  const [showViewStatusDropdown, setShowViewStatusDropdown] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState('全部');
  const [showConfirmStatusDropdown, setShowConfirmStatusDropdown] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showMoreDropdown, setShowMoreDropdown] = useState(false);
  const [showDepartmentSelector, setShowDepartmentSelector] = useState(false);
  const [selectedDepartments, setSelectedDepartments] = useState<SelectedDepartment[]>([]);
  const [showSendModal, setShowSendModal] = useState(false);
  const [currentSendEmployee, setCurrentSendEmployee] = useState<EmployeeData | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showRecallModal, setShowRecallModal] = useState(false);
  const [currentRecallEmployee, setCurrentRecallEmployee] = useState<EmployeeData | null>(null);
  const [showExportSidebar, setShowExportSidebar] = useState(false);
  const [showDetailSidebar, setShowDetailSidebar] = useState(false);
  const [selectedDetailEmployee, setSelectedDetailEmployee] = useState<EmployeeData | null>(null);
  const pageSize = 10;

  // 添加编辑抽屉相关状态
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeData | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    jobNumber: '',
    phone: '',
    shouldAttendDays: '',
    actualAttendDays: '',
    businessTripDays: '',
    personalLeave: '',
    sickLeave: '',
    bereavementLeave: '',
    compensatoryLeave: '',
    annualLeave: '',
    maternityLeave: '',
    overtimeDays: '',
    lateTimes: '',
    earlyTimes: '',
    clockInMissTimes: '',
    clockOutMissTimes: '',
    absentDays: ''
  });

  // 添加催一下弹窗状态
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showUnconfirmedReminderModal, setShowUnconfirmedReminderModal] = useState(false);
  const [isBatchSend, setIsBatchSend] = useState(false); // 新增：标记是否为全部发送

  // 导出记录数据
  const [exportRecords] = useState<AttendanceExportRecord[]>([
    {
      id: 'mock-1',
      fileName: `${selectedMonth}考勤确认单明细.xlsx`,
      fileType: 'xlsx',
      operator: '赵佳宇',
      exportTime: '2026-02-10 18:16:23',
      status: 'success',
    },
    {
      id: 'mock-2',
      fileName: `${selectedMonth}考勤确认单明细.xlsx`,
      fileType: 'xlsx',
      operator: '赵佳宇',
      exportTime: '2026-02-10 18:10:34',
      status: 'success',
    },
    {
      id: 'mock-3',
      fileName: '员工-2025年10月-2025年10月示例考勤确认单...',
      fileType: 'xlsx',
      operator: '赵佳宇',
      exportTime: '2026-02-10 18:09:16',
      status: 'success',
    },
    {
      id: 'mock-4',
      fileName: '2025年11月测测测.xlsx',
      fileType: 'xlsx',
      operator: '赵佳宇',
      exportTime: '2025-12-19 17:29:00',
      status: 'success',
    },
    {
      id: 'mock-5',
      fileName: '2025年11月考勤确认单.xlsx',
      fileType: 'xlsx',
      operator: '张三',
      exportTime: '2025-12-19 17:13:39',
      status: 'success',
    },
  ]);
  
  // 添加设置页面状态
  const [showSettings, setShowSettings] = useState(false);

  // 模拟员工考勤数据
  const [employeeData, setEmployeeData] = useState<EmployeeData[]>([
    { id: '1', name: '潘珊珊', department: '产品部', avatar: 'https://images.unsplash.com/photo-1581065178026-390bc4e78dad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhc2lhbiUyMHdvbWFuJTIwcHJvZmVzc2lvbmFsfGVufDF8fHx8MTc2NDk1NjM2OHww&ixlib=rb-4.1.0&q=80&w=1080', sendStatus: '已发送', viewStatus: '已查看', confirmStatus: '已确认', workDays: 22, actualDays: 22, lateTimes: 0, earlyTimes: 0, absentDays: 0, overtimeHours: 8, status: '已确认', restDays: 1, punchSupplementTimes: 0, seriousLateTimes: 0, clockInMissTimes: 0, clockOutMissTimes: 0, absentLateDays: 0, attendanceShifts: 0, workHours: 176, attendanceResult: 0, businessTripHours: 0, restDayOvertimeFee: 0, workDayOvertimeFee: 0, holidayOvertimeFee: 0, lateDuration: 0, lateHours: 0, earlyDuration: 0, outingHours: 0, overtimeByApproval: 0, totalOvertimeHours: 8, restDayOvertime: 0, workDayOvertime: 8, holidayOvertime: 0, restDayCompensatory: 0, workDayCompensatory: 0, holidayCompensatory: 0, seriousLateDuration: 0, gameLeave: 0, nursingLeave: 0, mobileTestLeave: 0, compensatoryLeave: 0, annualLeave: 0, maternityLeave: 0, testLeave: 0, personalLeave: 0, holidayExpiryReminder123: 0, anniversaryLeave: 0, holidayExpiryReminder: 0, test21111: 0, cityQuota: 0, parentingLeaveTest: 0, compensatoryTestLeave: 0, testHoliday: 0 },
    { id: '2', name: '黄玲玲', department: '技术部', avatar: 'https://images.unsplash.com/photo-1507611268508-bf74edce9029?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhc2lhbiUyMHdvbWFuJTIwYnVzaW5lc3N8ZW58MXx8fHwxNzY1MDI0OTQyfDA&ixlib=rb-4.1.0&q=80&w=1080', sendStatus: '已发送', viewStatus: '已查看', confirmStatus: '未确认', workDays: 22, actualDays: 21, lateTimes: 1, earlyTimes: 0, absentDays: 1, overtimeHours: 5, status: '已查看', restDays: 1, punchSupplementTimes: 0, seriousLateTimes: 0, clockInMissTimes: 0, clockOutMissTimes: 1, absentLateDays: 0, attendanceShifts: 0, workHours: 168, attendanceResult: 0, businessTripHours: 0, restDayOvertimeFee: 0, workDayOvertimeFee: 0, holidayOvertimeFee: 0, lateDuration: 15, lateHours: 0.25, earlyDuration: 0, outingHours: 0, overtimeByApproval: 0, totalOvertimeHours: 5, restDayOvertime: 0, workDayOvertime: 5, holidayOvertime: 0, restDayCompensatory: 0, workDayCompensatory: 0, holidayCompensatory: 0, seriousLateDuration: 0, gameLeave: 0, nursingLeave: 0, mobileTestLeave: 0, compensatoryLeave: 0, annualLeave: 0, maternityLeave: 0, testLeave: 0, personalLeave: 1, holidayExpiryReminder123: 0, anniversaryLeave: 0, holidayExpiryReminder: 0, test21111: 0, cityQuota: 0, parentingLeaveTest: 0, compensatoryTestLeave: 0, testHoliday: 0 },
    { id: '3', name: '孙苑馨', department: '产品部', avatar: 'https://images.unsplash.com/photo-1701980889802-55ff39e2e973?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhc2lhbiUyMG1hbiUyMHByb2Zlc3Npb25hbHxlbnwxfHx8fDE3NjUwMjQ5NDJ8MA&ixlib=rb-4.1.0&q=80&w=1080', sendStatus: '已发送', viewStatus: '未查看', confirmStatus: '-', workDays: 40, actualDays: 68, lateTimes: 0, earlyTimes: 1, absentDays: 6, overtimeHours: 0, status: '未查看', restDays: 1, punchSupplementTimes: 0, seriousLateTimes: 0, clockInMissTimes: 0, clockOutMissTimes: 1, absentLateDays: 0, attendanceShifts: 0, workHours: 0.03, attendanceResult: 0, businessTripHours: 0, restDayOvertimeFee: 0, workDayOvertimeFee: 0, holidayOvertimeFee: 0, lateDuration: 0, lateHours: 0, earlyDuration: 264, outingHours: 0, overtimeByApproval: 0, totalOvertimeHours: 0, restDayOvertime: 0, workDayOvertime: 0, holidayOvertime: 0, restDayCompensatory: 0, workDayCompensatory: 0, holidayCompensatory: 0, seriousLateDuration: 0, gameLeave: 0, nursingLeave: 0, mobileTestLeave: 0, compensatoryLeave: 0, annualLeave: 0, maternityLeave: 0, testLeave: 0, personalLeave: 0, holidayExpiryReminder123: 0, anniversaryLeave: 0, holidayExpiryReminder: 0, test21111: 0, cityQuota: 0, parentingLeaveTest: 0, compensatoryTestLeave: 0, testHoliday: 0 },
    { id: '4', name: '李四', department: '测试部', avatar: 'https://images.unsplash.com/photo-1598825597667-2f8d9fee83f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhc2lhbiUyMG1hbiUyMGJ1c2luZXNzfGVufDF8fHx8MTc2NTAyNDk0Mnww&ixlib=rb-4.1.0&q=80&w=1080', sendStatus: '未发送', viewStatus: '-', confirmStatus: '-', workDays: 22, actualDays: 22, lateTimes: 0, earlyTimes: 0, absentDays: 0, overtimeHours: 12, status: '未确认', restDays: 1, punchSupplementTimes: 0, seriousLateTimes: 0, clockInMissTimes: 0, clockOutMissTimes: 0, absentLateDays: 0, attendanceShifts: 0, workHours: 176, attendanceResult: 0, businessTripHours: 0, restDayOvertimeFee: 0, workDayOvertimeFee: 0, holidayOvertimeFee: 0, lateDuration: 0, lateHours: 0, earlyDuration: 0, outingHours: 0, overtimeByApproval: 0, totalOvertimeHours: 12, restDayOvertime: 8, workDayOvertime: 4, holidayOvertime: 0, restDayCompensatory: 0, workDayCompensatory: 0, holidayCompensatory: 0, seriousLateDuration: 0, gameLeave: 0, nursingLeave: 0, mobileTestLeave: 0, compensatoryLeave: 0, annualLeave: 0, maternityLeave: 0, testLeave: 0, personalLeave: 0, holidayExpiryReminder123: 0, anniversaryLeave: 0, holidayExpiryReminder: 0, test21111: 0, cityQuota: 0, parentingLeaveTest: 0, compensatoryTestLeave: 0, testHoliday: 0 },
    { id: '5', name: '王二', department: '运营部', avatar: 'https://images.unsplash.com/photo-1700041571208-0677be9687dc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGluZXNlJTIwd29tYW4lMjBvZmZpY2V8ZW58MXx8fHwxNzY1MDI0OTQzfDA&ixlib=rb-4.1.0&q=80&w=1080', sendStatus: '已发送', viewStatus: '已查看', confirmStatus: '已确认', workDays: 22, actualDays: 21, lateTimes: 0, earlyTimes: 1, absentDays: 1, overtimeHours: 3, status: '已确认', restDays: 1, punchSupplementTimes: 0, seriousLateTimes: 0, clockInMissTimes: 0, clockOutMissTimes: 0, absentLateDays: 0, attendanceShifts: 0, workHours: 168, attendanceResult: 0, businessTripHours: 0, restDayOvertimeFee: 0, workDayOvertimeFee: 0, holidayOvertimeFee: 0, lateDuration: 0, lateHours: 0, earlyDuration: 30, outingHours: 0, overtimeByApproval: 0, totalOvertimeHours: 3, restDayOvertime: 0, workDayOvertime: 3, holidayOvertime: 0, restDayCompensatory: 0, workDayCompensatory: 0, holidayCompensatory: 0, seriousLateDuration: 0, gameLeave: 0, nursingLeave: 0, mobileTestLeave: 0, compensatoryLeave: 0, annualLeave: 1, maternityLeave: 0, testLeave: 0, personalLeave: 0, holidayExpiryReminder123: 0, anniversaryLeave: 0, holidayExpiryReminder: 0, test21111: 0, cityQuota: 0, parentingLeaveTest: 0, compensatoryTestLeave: 0, testHoliday: 0 },
  ]);

  const filteredData = employeeData.filter(emp => {
    const matchSearch = emp.name.includes(searchValue) || emp.department.includes(searchValue);
    const matchSendStatus = sendStatus === '全部' || emp.sendStatus === sendStatus;
    const matchViewStatus = viewStatus === '全部' || emp.viewStatus === viewStatus;
    const matchConfirmStatus = confirmStatus === '全部' || emp.confirmStatus === confirmStatus;
    return matchSearch && matchSendStatus && matchViewStatus && matchConfirmStatus;
  });

  const handleSelectAll = () => {
    if (selectedEmployees.length === filteredData.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(filteredData.map(emp => emp.id));
    }
  };

  const handleSelectEmployee = (id: string) => {
    if (selectedEmployees.includes(id)) {
      setSelectedEmployees(selectedEmployees.filter(empId => empId !== id));
    } else {
      setSelectedEmployees([...selectedEmployees, id]);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case '已确认': return '#52c41a';
      case '已查看': return '#0089FF';
      case '未查看': return '#999';
      default: return '#999';
    }
  };

  const stats = {
    total: employeeData.length,
    confirmed: employeeData.filter(e => e.confirmStatus === '已确认').length,
    viewed: employeeData.filter(e => e.viewStatus === '已查看').length,
    unviewed: employeeData.filter(e => e.viewStatus === '未查看').length,
    sent: employeeData.filter(e => e.sendStatus !== '未发送').length,
  };

  // 如果显示设置页面，则渲染设置组件
  if (showSettings) {
    return (
      <AttendanceConfirmationSettings
        selectedMonth={selectedMonth}
        onBack={() => setShowSettings(false)}
      />
    );
  }

  return (
    <>
    <div className="h-full flex flex-col" style={{ backgroundColor: '#ffffff' }}>
      {/* 页面标题栏 - 固定不滚动 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center justify-between" style={{ height: '56px', flexShrink: 0 }}>
        <div className="flex items-center gap-3">
          <h1 style={{ fontSize: '16px', color: '#333', fontWeight: 500 }}>
            考勤确认
          </h1>
        </div>
      </div>

      {/* 次级标题栏（面包屑） */}
      <style>{`
        .breadcrumb-link { color: #8c8c8c; cursor: pointer; transition: color 0.3s; }
        .breadcrumb-link:hover { color: #0089FF; }
        .dropdown-item { padding: 8px 16px; cursor: pointer; font-size: 14px; transition: background-color 0.2s; }
        .dropdown-item:hover { background-color: #f5f5f5; }
        .dropdown-item-active { background-color: #f0f7ff !important; }
        .action-link-blue { font-size: 14px; background: none; border: none; cursor: pointer; padding: 0; color: #0089FF; }
        .action-link-blue:hover { opacity: 0.8; }
        .action-link-red { font-size: 14px; background: none; border: none; cursor: pointer; padding: 0; color: #ff4d4f; }
        .action-link-red:hover { opacity: 0.8; }
        .filter-btn { padding: 0 12px; height: 32px; font-size: 14px; border: 1px solid #d9d9d9; border-radius: 5px; background-color: white; color: #333; cursor: pointer; white-space: nowrap; display: flex; align-items: center; gap: 4px; transition: border-color 0.2s; }
        .filter-btn:hover { border-color: #0089FF; color: #0089FF; }
        .search-input-detail { width: 100%; padding-left: 12px; padding-right: 45px; height: 32px; border: 1px solid #d9d9d9; border-radius: 5px; font-size: 14px; outline: none; box-sizing: border-box; transition: border-color 0.2s; }
        .search-input-detail:focus { border-color: #0089FF; }
        .search-input-detail:hover { border-color: #0089FF; }
        .recall-modal-cancel-btn { transition: background-color 0.2s; }
        .recall-modal-cancel-btn:hover { background-color: #FAFAFA !important; }
        .recall-modal-confirm-btn { transition: background-color 0.2s; }
        .recall-modal-confirm-btn:hover { background-color: #40a9ff !important; }
        .edit-drawer-input { width: 240px; padding: 4px 11px; border: 1px solid #d9d9d9; border-radius: 5px; font-size: 14px; outline: none; height: 32px; box-sizing: border-box; transition: border-color 0.2s; }
        .edit-drawer-input:focus { border-color: #0089FF; }
        .edit-drawer-input:hover { border-color: #0089FF; }
        .edit-drawer-cancel-btn { padding: 0 16px; height: 32px; border: 1px solid #d9d9d9; border-radius: 5px; background-color: #fff; color: #333; font-size: 14px; cursor: pointer; transition: border-color 0.2s, color 0.2s; }
        .edit-drawer-cancel-btn:hover { border-color: #0089FF; color: #0089FF; }
        .edit-drawer-save-btn { padding: 0 16px; height: 32px; border: none; border-radius: 5px; background-color: #0089FF; color: #fff; font-size: 14px; cursor: pointer; transition: background-color 0.2s; }
        .edit-drawer-save-btn:hover { background-color: #40a9ff; }
        @keyframes editSlideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
      <div className="bg-white border-b border-gray-200 px-6 flex items-center" style={{ height: '48px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#8c8c8c' }}>
          <span 
            onClick={onBack}
            className="breadcrumb-link"
          >
            考勤确认
          </span>
          <span>&gt;</span>
          <span>{selectedMonth}考勤确认单</span>
        </div>
      </div>

      {/* 可滚动内容区域 - 包含信息栏、筛选栏、表格和分页器 */}
      <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
        {/* 信息栏 */}
        <div style={{ 
          backgroundColor: '#F5FAFE', 
          height: '90px',
          margin: '20px',
          display: 'flex',
          alignItems: 'center'
        }}>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ fontSize: '16px', color: '#595959' }}>
              已发送：<span style={{ fontWeight: 600 }}>{stats.sent}/{stats.total}</span>
            </div>
          </div>
          <div style={{ width: '1px', height: '40px', backgroundColor: '#d9d9d9' }}></div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ fontSize: '16px', color: '#595959', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>未查看：<span style={{ fontWeight: 600 }}>{stats.unviewed}</span></span>
              {stats.unviewed > 0 && (
                <button
                  onClick={() => setShowReminderModal(true)}
                  className="action-link-blue"
                >
                  催一下
                </button>
              )}
            </div>
          </div>
          <div style={{ width: '1px', height: '40px', backgroundColor: '#d9d9d9' }}></div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ fontSize: '16px', color: '#595959', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>未确认：<span style={{ fontWeight: 600 }}>{stats.total - stats.confirmed}</span></span>
              {(stats.total - stats.confirmed) > 0 && (
                <button
                  onClick={() => setShowUnconfirmedReminderModal(true)}
                  className="action-link-blue"
                >
                  催一下
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ��选和搜索栏 */}
        <div className="bg-white px-6" style={{ paddingTop: '16px', paddingBottom: '0' }}>
          <div className="flex items-center gap-3">
            {/* 搜索框 - 220*32 */}
            <div className="relative" style={{ width: '220px' }}>
              <input
                type="text"
                placeholder="搜索姓名"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="search-input-detail"
              />
              {/* 竖线分隔 */}
              <div style={{
                position: 'absolute',
                right: '32px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '1px',
                height: '16px',
                backgroundColor: '#d9d9d9'
              }}></div>
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#bfbfbf' }} />
            </div>

            {/* 选择部门 - 88*32 */}
            <button
              className="filter-btn"
              style={{ width: '88px' }}
              onClick={() => setShowDepartmentSelector(true)}
            >
              选择部门
            </button>

            {/* 发送状态 - 110*32 */}
            <div style={{ position: 'relative' }}>
              <button
                className="filter-btn"
                style={{ width: '110px' }}
                onClick={() => setShowSendStatusDropdown(!showSendStatusDropdown)}
              >
                发送状态
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 5L6 8L9 5" stroke="#999" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {showSendStatusDropdown && (
                <>
                  <div
                    style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      zIndex: 9
                    }}
                    onClick={() => setShowSendStatusDropdown(false)}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '36px',
                      left: '0',
                      minWidth: '120px',
                      backgroundColor: 'white',
                      border: '1px solid #d9d9d9',
                      borderRadius: '5px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                      zIndex: 10
                    }}
                  >
                    {['全部', '已发送', '未发送', '已撤回'].map((option) => (
                      <div
                        key={option}
                        className={`dropdown-item ${sendStatus === option ? 'dropdown-item-active' : ''}`}
                        style={{
                          color: sendStatus === option ? '#0089FF' : '#333',
                        }}
                        onClick={() => {
                          setSendStatus(option);
                          setShowSendStatusDropdown(false);
                        }}
                      >
                        {option}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* 查看状态 - 110*32 */}
            <div style={{ position: 'relative' }}>
              <button
                className="filter-btn"
                style={{ width: '110px' }}
                onClick={() => setShowViewStatusDropdown(!showViewStatusDropdown)}
              >
                查看状态
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 5L6 8L9 5" stroke="#999" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {showViewStatusDropdown && (
                <>
                  <div
                    style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      zIndex: 9
                    }}
                    onClick={() => setShowViewStatusDropdown(false)}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '36px',
                      left: '0',
                      minWidth: '120px',
                      backgroundColor: 'white',
                      border: '1px solid #d9d9d9',
                      borderRadius: '5px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                      zIndex: 10
                    }}
                  >
                    {['全部', '已查看', '未查看'].map((option) => (
                      <div
                        key={option}
                        className={`dropdown-item ${viewStatus === option ? 'dropdown-item-active' : ''}`}
                        style={{
                          color: viewStatus === option ? '#0089FF' : '#333',
                        }}
                        onClick={() => {
                          setViewStatus(option);
                          setShowViewStatusDropdown(false);
                        }}
                      >
                        {option}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* 确认状态 - 110*32 */}
            <div style={{ position: 'relative' }}>
              <button
                className="filter-btn"
                style={{ width: '110px' }}
                onClick={() => setShowConfirmStatusDropdown(!showConfirmStatusDropdown)}
              >
                确认状态
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 5L6 8L9 5" stroke="#999" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {showConfirmStatusDropdown && (
                <>
                  <div
                    style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      zIndex: 9
                    }}
                    onClick={() => setShowConfirmStatusDropdown(false)}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '36px',
                      left: '0',
                      minWidth: '120px',
                      backgroundColor: 'white',
                      border: '1px solid #d9d9d9',
                      borderRadius: '5px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                      zIndex: 10
                    }}
                  >
                    {['全部', '已确认', '未确认'].map((option) => (
                      <div
                        key={option}
                        className={`dropdown-item ${confirmStatus === option ? 'dropdown-item-active' : ''}`}
                        style={{
                          color: confirmStatus === option ? '#0089FF' : '#333',
                        }}
                        onClick={() => {
                          setConfirmStatus(option);
                          setShowConfirmStatusDropdown(false);
                        }}
                      >
                        {option}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* 右侧按钮组 */}
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* 全部发送按钮 */}
              <button
                onClick={() => {
                  setIsBatchSend(true);
                  setCurrentSendEmployee(null);
                  setShowSendModal(true);
                }}
                style={{
                  padding: '0 16px',
                  height: '32px',
                  fontSize: '14px',
                  border: 'none',
                  borderRadius: '5px',
                  backgroundColor: '#0089FF',
                  color: 'white',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                全部发送
              </button>

              {/* 更多按钮 */}
              <div style={{ position: 'relative' }}>
                <button
                  className="filter-btn"
                  onClick={() => setShowMoreDropdown(!showMoreDropdown)}
                >
                  更多
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M3 5L6 8L9 5" stroke="#999" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                {showMoreDropdown && (
                  <>
                    <div
                      style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 9
                      }}
                      onClick={() => setShowMoreDropdown(false)}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: '36px',
                        right: '0',
                        minWidth: '150px',
                        backgroundColor: 'white',
                        border: '1px solid #d9d9d9',
                        borderRadius: '5px',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                        zIndex: 10
                      }}
                    >
                      <div
                        className="dropdown-item"
                        style={{ whiteSpace: 'nowrap', color: '#333' }}
                        onClick={() => {
                          setShowMoreDropdown(false);
                          setShowSettings(true);
                        }}
                      >
                        设置考勤确认单
                      </div>
                      <div
                        style={{
                          padding: '8px 16px',
                          cursor: 'not-allowed',
                          fontSize: '14px',
                          color: '#bfbfbf',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        全部撤回
                      </div>
                      <div
                        className="dropdown-item"
                        style={{ whiteSpace: 'nowrap', color: '#333' }}
                        onClick={() => {
                          setShowMoreDropdown(false);
                          setShowExportSidebar(true);
                        }}
                      >
                        导出明细
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 员工考勤表格 */}
        <div style={{ backgroundColor: '#ffffff', paddingBottom: '120px' }}>
          <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '12px', paddingBottom: '16px' }}>
            {/* 筛选结果展示 - 复用考勤存证样式 */}
            {(selectedDepartments.length > 0 || sendStatus !== '全部' || viewStatus !== '全部' || confirmStatus !== '全部' || searchValue) && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '12px',
                fontSize: '12px',
                color: '#595959',
                flexWrap: 'wrap'
              }}>
                <span>
                  共筛选出<span style={{ color: '#0089FF' }}>{filteredData.length}</span>人
                </span>
                {selectedDepartments.map((dept) => (
                  <div
                    key={dept.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      backgroundColor: '#F5F5F5',
                      borderRadius: '4px',
                      fontSize: '12px',
                      color: '#595959'
                    }}
                  >
                    <span>部门</span>
                    <span>{dept.name}</span>
                    <span
                      style={{
                        cursor: 'pointer',
                        color: '#999',
                        marginLeft: '4px'
                      }}
                      onClick={() => {
                        setSelectedDepartments(selectedDepartments.filter(d => d.id !== dept.id));
                      }}
                    >
                      ×
                    </span>
                  </div>
                ))}
                {sendStatus !== '全部' && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      backgroundColor: '#F5F5F5',
                      borderRadius: '4px',
                      fontSize: '12px',
                      color: '#595959'
                    }}
                  >
                    <span>发送状态</span>
                    <span>{sendStatus}</span>
                    <span
                      style={{
                        cursor: 'pointer',
                        color: '#999',
                        marginLeft: '4px'
                      }}
                      onClick={() => setSendStatus('全部')}
                    >
                      ×
                    </span>
                  </div>
                )}
                {viewStatus !== '全部' && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      backgroundColor: '#F5F5F5',
                      borderRadius: '4px',
                      fontSize: '12px',
                      color: '#595959'
                    }}
                  >
                    <span>查看状态</span>
                    <span>{viewStatus}</span>
                    <span
                      style={{
                        cursor: 'pointer',
                        color: '#999',
                        marginLeft: '4px'
                      }}
                      onClick={() => setViewStatus('全部')}
                    >
                      ×
                    </span>
                  </div>
                )}
                {confirmStatus !== '全部' && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      backgroundColor: '#F5F5F5',
                      borderRadius: '4px',
                      fontSize: '12px',
                      color: '#595959'
                    }}
                  >
                    <span>确认状态</span>
                    <span>{confirmStatus}</span>
                    <span
                      style={{
                        cursor: 'pointer',
                        color: '#999',
                        marginLeft: '4px'
                      }}
                      onClick={() => setConfirmStatus('全部')}
                    >
                      ×
                    </span>
                  </div>
                )}
                <span
                  className="hover:opacity-80"
                  style={{
                    color: '#0089FF',
                    cursor: 'pointer',
                    transition: 'opacity 0.2s'
                  }}
                  onClick={() => {
                    setSelectedDepartments([]);
                    setSendStatus('全部');
                    setViewStatus('全部');
                    setConfirmStatus('全部');
                    setSearchValue('');
                  }}
                >
                  重置
                </span>
              </div>
            )}
            
            <div className="bg-white rounded overflow-hidden" style={{ border: '1px solid #f0f0f0' }}>
              <table className="w-full">
                <thead style={{ backgroundColor: '#F8F8F9' }}>
                  <tr>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', color: '#333', fontWeight: 500, borderBottom: '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0', width: '48px' }}>
                      <CustomCheckbox
                        checked={selectedEmployees.length === filteredData.length && filteredData.length > 0}
                        indeterminate={selectedEmployees.length > 0 && selectedEmployees.length < filteredData.length}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', color: '#333', fontWeight: 500, borderBottom: '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>姓名</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', color: '#333', fontWeight: 500, borderBottom: '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>部门</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '14px', color: '#333', fontWeight: 500, borderBottom: '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>发送状态</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '14px', color: '#333', fontWeight: 500, borderBottom: '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>查看状态</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '14px', color: '#333', fontWeight: 500, borderBottom: '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>确认状态</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '14px', color: '#333', fontWeight: 500, borderBottom: '1px solid #f0f0f0' }}>操作</th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((emp, index) => (
                    <tr 
                      key={emp.id} 
                      className="hover:bg-gray-50 transition-colors"
                      style={{ cursor: 'pointer' }}
                      onClick={(e) => {
                        // 如果点击的是按钮或复选框，不触发行点击
                        const target = e.target as HTMLElement;
                        if (
                          target.tagName === 'BUTTON' || 
                          target.tagName === 'INPUT' ||
                          target.closest('button') ||
                          target.closest('input[type="checkbox"]')
                        ) {
                          return;
                        }
                        setSelectedDetailEmployee(emp);
                        setShowDetailSidebar(true);
                      }}
                    >
                      <td style={{ padding: '12px 16px', fontSize: '14px', color: '#333', borderBottom: index === filteredData.length - 1 ? 'none' : '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <CustomCheckbox
                          checked={selectedEmployees.includes(emp.id)}
                          onChange={() => handleSelectEmployee(emp.id)}
                        />
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '14px', color: '#333', borderBottom: index === filteredData.length - 1 ? 'none' : '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <img 
                            src={emp.avatar} 
                            alt={emp.name}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '4px',
                              objectFit: 'cover'
                            }}
                          />
                          <span>{emp.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '14px', color: '#333', borderBottom: index === filteredData.length - 1 ? 'none' : '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>{emp.department}</td>
                      <td style={{ padding: '12px 16px', fontSize: '14px', color: '#8c8c8c', textAlign: 'center', borderBottom: index === filteredData.length - 1 ? 'none' : '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>{emp.sendStatus}</td>
                      <td style={{ padding: '12px 16px', fontSize: '14px', color: '#8c8c8c', textAlign: 'center', borderBottom: index === filteredData.length - 1 ? 'none' : '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>{emp.viewStatus}</td>
                      <td style={{ padding: '12px 16px', fontSize: '14px', color: '#8c8c8c', textAlign: 'center', borderBottom: index === filteredData.length - 1 ? 'none' : '1px solid #f0f0f0', borderRight: '1px solid #f0f0f0' }}>{emp.confirmStatus}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'left', borderBottom: index === filteredData.length - 1 ? 'none' : '1px solid #f0f0f0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '16px' }}>
                          {emp.sendStatus === '已发送' ? (
                            <>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCurrentRecallEmployee(emp);
                                  setShowRecallModal(true);
                                }}
                                className="action-link-red"
                              >
                                撤回
                              </button>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEmployee(emp);
                                  setEditFormData({
                                    name: emp.name,
                                    jobNumber: '',
                                    phone: '',
                                    shouldAttendDays: emp.workDays.toString(),
                                    actualAttendDays: emp.actualDays.toString(),
                                    businessTripDays: '',
                                    personalLeave: '',
                                    sickLeave: '',
                                    bereavementLeave: '',
                                    compensatoryLeave: '',
                                    annualLeave: '',
                                    maternityLeave: '',
                                    overtimeDays: '',
                                    lateTimes: emp.lateTimes.toString(),
                                    earlyTimes: emp.earlyTimes.toString(),
                                    clockInMissTimes: '',
                                    clockOutMissTimes: '',
                                    absentDays: emp.absentDays.toString()
                                  });
                                  setShowEditDrawer(true);
                                }}
                                className="action-link-blue"
                              >
                                编辑
                              </button>
                            </>
                          ) : emp.sendStatus === '已撤回' ? (
                            <>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCurrentSendEmployee(emp);
                                  setIsBatchSend(false);
                                  setShowSendModal(true);
                                }}
                                className="action-link-blue"
                              >
                                重新发送
                              </button>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEmployee(emp);
                                  setEditFormData({
                                    name: emp.name,
                                    jobNumber: '',
                                    phone: '',
                                    shouldAttendDays: emp.workDays.toString(),
                                    actualAttendDays: emp.actualDays.toString(),
                                    businessTripDays: '',
                                    personalLeave: '',
                                    sickLeave: '',
                                    bereavementLeave: '',
                                    compensatoryLeave: '',
                                    annualLeave: '',
                                    maternityLeave: '',
                                    overtimeDays: '',
                                    lateTimes: emp.lateTimes.toString(),
                                    earlyTimes: emp.earlyTimes.toString(),
                                    clockInMissTimes: '',
                                    clockOutMissTimes: '',
                                    absentDays: emp.absentDays.toString()
                                  });
                                  setShowEditDrawer(true);
                                }}
                                className="action-link-blue"
                              >
                                编辑
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCurrentSendEmployee(emp);
                                  setIsBatchSend(false);
                                  setShowSendModal(true);
                                }}
                                className="action-link-blue"
                              >
                                发送
                              </button>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEmployee(emp);
                                  setEditFormData({
                                    name: emp.name,
                                    jobNumber: '',
                                    phone: '',
                                    shouldAttendDays: emp.workDays.toString(),
                                    actualAttendDays: emp.actualDays.toString(),
                                    businessTripDays: '',
                                    personalLeave: '',
                                    sickLeave: '',
                                    bereavementLeave: '',
                                    compensatoryLeave: '',
                                    annualLeave: '',
                                    maternityLeave: '',
                                    overtimeDays: '',
                                    lateTimes: emp.lateTimes.toString(),
                                    earlyTimes: emp.earlyTimes.toString(),
                                    clockInMissTimes: '',
                                    clockOutMissTimes: '',
                                    absentDays: emp.absentDays.toString()
                                  });
                                  setShowEditDrawer(true);
                                }}
                                className="action-link-blue"
                              >
                                编辑
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* 分页器 - 紧跟表格 */}
            {filteredData.length > 0 && (
              <div style={{ 
                marginTop: '16px',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'flex-end',
                gap: '8px'
              }}>
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '4px 8px',
                    minWidth: '32px',
                    height: '32px',
                    border: 'none',
                    borderRadius: '5px',
                    backgroundColor: 'transparent',
                    color: currentPage === 1 ? '#d9d9d9' : '#333',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontSize: '14px'
                  }}
                >
                  &lt;
                </button>
                
                {Array.from({ length: Math.ceil(filteredData.length / pageSize) }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={{
                      padding: '4px 8px',
                      minWidth: '32px',
                      height: '32px',
                      border: currentPage === page ? '1px solid #0089FF' : '1px solid #d9d9d9',
                      borderRadius: '5px',
                      backgroundColor: 'white',
                      color: currentPage === page ? '#0089FF' : '#333',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    {page}
                  </button>
                ))}
                
                <button
                  onClick={() => setCurrentPage(Math.min(Math.ceil(filteredData.length / pageSize), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(filteredData.length / pageSize)}
                  style={{
                    padding: '4px 8px',
                    minWidth: '32px',
                    height: '32px',
                    border: 'none',
                    borderRadius: '5px',
                    backgroundColor: 'transparent',
                    color: currentPage >= Math.ceil(filteredData.length / pageSize) ? '#d9d9d9' : '#333',
                    cursor: currentPage >= Math.ceil(filteredData.length / pageSize) ? 'not-allowed' : 'pointer',
                    fontSize: '14px'
                  }}
                >
                  &gt;
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    {/* 部��选择弹窗 */}
    {showDepartmentSelector && (
      <DepartmentSelector
        isOpen={showDepartmentSelector}
        onClose={() => setShowDepartmentSelector(false)}
        onConfirm={(departments) => {
          setSelectedDepartments(departments);
          setShowDepartmentSelector(false);
        }}
      />
    )}
    
    {/* 发送确认弹窗 */}
    {showSendModal && (
      <>
        {/* 遮罩层 */}
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            zIndex: 1000
          }}
          onClick={() => {
            setShowSendModal(false);
            setCurrentSendEmployee(null);
            setCurrentImageIndex(0);
            setIsBatchSend(false);
          }}
        />
        
        {/* 弹窗内容 */}
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '520px',
            height: '480px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            zIndex: 1001,
            display: 'flex',
            flexDirection: 'column'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* 标题 */}
          <div
            style={{
              padding: '16px 24px',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '16px',
              fontWeight: 500,
              color: '#333'
            }}
          >
            {isBatchSend ? '全部发送' : `确定送「${currentSendEmployee?.name}的考勤确认单」`}
          </div>
          
          {/* 内容 */}
          <div style={{ padding: '24px' }}>
            <div style={{ marginBottom: '6px', fontSize: '14px', color: '#333' }}>
              考勤确认单将由「考勤确认助手」通过会话窗口发送给员工
            </div>
            <div style={{ marginBottom: '20px', fontSize: '12px', color: '#999' }}>
              如果员工当天没有查看考勤，则在钉钉的待办中添加查看考勤确认单的任务
            </div>
            
            {/* 轮播图 */}
            <div style={{ position: 'relative', width: '100%' }}>
              <div style={{ overflow: 'hidden', borderRadius: '4px' }}>
                <img
                  src={currentImageIndex === 0 
                    ? 'https://img.renlijia.com/202207/RLJNzt661J4AI94978zNntjs7y-444-520.png'
                    : 'https://img.renlijia.com/202206/RLJLJhH6OSAD1L154j65ORTdax-444-520.png'
                  }
                  alt="示例"
                  style={{
                    width: '200px',
                    height: '230px',
                    display: 'block',
                    objectFit: 'cover',
                    margin: '0 auto'
                  }}
                />
              </div>
              
              {/* 轮播指示器 */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '8px',
                  marginTop: '12px'
                }}
              >
                {[0, 1].map((index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      border: 'none',
                      backgroundColor: currentImageIndex === index ? '#0089FF' : '#d9d9d9',
                      cursor: 'pointer',
                      padding: 0
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          
          {/* 按钮 */}
          <div
            style={{
              padding: '12px 24px',
              borderTop: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '8px'
            }}
          >
            <button
              onClick={() => {
                setShowSendModal(false);
                setCurrentSendEmployee(null);
                setCurrentImageIndex(0);
                setIsBatchSend(false);
              }}
              style={{
                padding: '5px 16px',
                height: '32px',
                border: '1px solid #d9d9d9',
                borderRadius: '5px',
                backgroundColor: '#fff',
                color: '#333',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              取消
            </button>
            <button
              onClick={() => {
                if (isBatchSend) {
                  // 全部发送
                  setEmployeeData(prev => prev.map(e => 
                    ({ ...e, sendStatus: '已发送' })
                  ));
                  toast.success('考勤确认单已全部发送成功');
                } else if (currentSendEmployee) {
                  // 单个发送
                  setEmployeeData(prev => prev.map(e => 
                    e.id === currentSendEmployee.id 
                      ? { ...e, sendStatus: '已发送' }
                      : e
                  ));
                  toast.success('考勤确认单已发送成功');
                }
                setShowSendModal(false);
                setCurrentSendEmployee(null);
                setCurrentImageIndex(0);
                setIsBatchSend(false);
              }}
              style={{
                padding: '5px 16px',
                height: '32px',
                border: 'none',
                borderRadius: '5px',
                backgroundColor: '#0089FF',
                color: '#fff',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              确定
            </button>
          </div>
        </div>
      </>
    )}
    
    {/* 撤回确认弹窗 - 标准弹窗样式 416×134 */}
    {showRecallModal && currentRecallEmployee && (
      <div
        className="fixed inset-0 z-[1020] flex justify-center"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', paddingTop: '150px' }}
        onClick={() => {
          setShowRecallModal(false);
          setCurrentRecallEmployee(null);
        }}
      >
        <div
          className="bg-white shadow-xl flex flex-col justify-between"
          style={{
            width: '416px',
            height: '134px',
            borderRadius: '8px',
            padding: '32px 32px 24px',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* 提示icon + 文本 */}
          <div className="flex items-start gap-2">
            <svg
              className="flex-shrink-0"
              width="22"
              height="22"
              viewBox="0 0 1024 1024"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z" fill="#FAAD14" />
              <path d="M464 688a48 48 0 1 0 96 0 48 48 0 1 0-96 0z" fill="#FAAD14" />
              <path d="M488 576h48c4.4 0 8-3.6 8-8V296c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8z" fill="#FAAD14" />
            </svg>
            <span style={{ fontSize: '16px', color: '#262626', lineHeight: '22px' }}>
              确定撤回{currentRecallEmployee.name}当月考勤确认单吗？
            </span>
          </div>

          {/* 取消 / 确认 按钮 */}
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => {
                setShowRecallModal(false);
                setCurrentRecallEmployee(null);
              }}
              className="recall-modal-cancel-btn"
              style={{
                height: '32px',
                padding: '0 15px',
                border: '1px solid #D9D9D9',
                borderRadius: '5px',
                fontSize: '14px',
                color: '#262626',
                backgroundColor: '#fff',
                cursor: 'pointer',
              }}
            >
              取消
            </button>
            <button
              onClick={() => {
                setEmployeeData(prev => prev.map(e =>
                  e.id === currentRecallEmployee.id
                    ? { ...e, sendStatus: '已撤回' as const, viewStatus: '-' as const, confirmStatus: '-' as const }
                    : e
                ));
                toast.success('考勤确认单已撤回');
                setShowRecallModal(false);
                setCurrentRecallEmployee(null);
              }}
              className="recall-modal-confirm-btn"
              style={{
                height: '32px',
                padding: '0 15px',
                border: 'none',
                borderRadius: '5px',
                fontSize: '14px',
                color: '#fff',
                backgroundColor: '#0089FF',
                cursor: 'pointer',
              }}
            >
              确认
            </button>
          </div>
        </div>
      </div>
    )}
    
    {/* 编辑抽屉 - 标准侧边栏样式 */}
    {showEditDrawer && selectedEmployee && (
      <>
        {/* 遮罩层 - top:113px，#8C8C8C 50%透明度 */}
        <div
          className="fixed inset-0 z-[1999]"
          style={{ top: '113px', backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
          onClick={() => setShowEditDrawer(false)}
        />
        
        {/* 侧边栏面板 - 标准632px宽度，slideInRight动画 */}
        <div
          className="fixed right-0 z-[2000] bg-white flex flex-col"
          style={{
            top: '113px',
            bottom: 0,
            width: '632px',
            boxShadow: '-2px 0 8px rgba(0, 0, 0, 0.15)',
            animation: 'editSlideInRight 0.3s ease-out',
          }}
        >
          {/* 标题栏 - 标准样式：padding 24 24 16，标题20px加粗 */}
          <div
            className="flex items-center justify-between flex-shrink-0"
            style={{ padding: '24px 24px 16px' }}
          >
            <span style={{ fontSize: '20px', color: '#000', fontWeight: 'bold' }}>
              编辑考勤确认单
            </span>
            <button
              onClick={() => setShowEditDrawer(false)}
              className="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer text-[#999] hover:text-[#666] transition-colors p-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 可滚动内容区域 */}
          <div className="flex-1 overflow-y-auto" style={{ padding: '0 24px 24px' }}>
            {/* 用户信息头部 */}
            <div
              className="flex items-center"
              style={{
                gap: '16px',
                paddingBottom: '20px',
                borderBottom: '1px solid #f0f0f0',
              }}
            >
              {/* 头像 */}
              <img
                src={selectedEmployee.avatar}
                alt={selectedEmployee.name}
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '4px',
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />

              {/* 姓名 + 部门 */}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '16px', color: '#333', fontWeight: 500, marginBottom: '8px' }}>
                  {selectedEmployee.name}
                </div>
                <div style={{ fontSize: '14px', color: '#8C8C8C' }}>
                  {selectedEmployee.department}
                </div>
              </div>
            </div>

            {/* 表单区域标题 */}
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#333', margin: '20px 0', paddingLeft: '0' }}>
              考勤确认单
            </div>

            {/* 表单字段 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { label: '姓名', key: 'name' },
                { label: '工号', key: 'jobNumber' },
                { label: '手机号码', key: 'phone' },
                { label: '应到出勤天数', key: 'shouldAttendDays' },
                { label: '实际出勤天数', key: 'actualAttendDays' },
                { label: '出差天数', key: 'businessTripDays' },
                { label: '事假', key: 'personalLeave' },
                { label: '病假', key: 'sickLeave' },
                { label: '丧假', key: 'bereavementLeave' },
                { label: '调休', key: 'compensatoryLeave' },
                { label: '年假', key: 'annualLeave' },
                { label: '产假', key: 'maternityLeave' },
                { label: '加班天数', key: 'overtimeDays' },
                { label: '迟到次数', key: 'lateTimes' },
                { label: '早退次数', key: 'earlyTimes' },
                { label: '上班缺卡次数', key: 'clockInMissTimes' },
                { label: '下班缺卡次数', key: 'clockOutMissTimes' },
                { label: '旷工天数', key: 'absentDays' }
              ].map(field => (
                <div key={field.key} style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ 
                    width: '120px', 
                    fontSize: '14px', 
                    color: '#333', 
                    flexShrink: 0,
                    textAlign: 'right',
                    marginRight: '12px'
                  }}>
                    <span>{field.label}</span>
                    <span>：</span>
                  </div>
                  <input
                    type="text"
                    placeholder={field.key === 'name' ? selectedEmployee.name : ''}
                    value={editFormData[field.key as keyof typeof editFormData]}
                    onChange={(e) => setEditFormData(prev => ({
                      ...prev,
                      [field.key]: e.target.value
                    }))}
                    className="edit-drawer-input"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 底部操作栏 - 标准样式：右对齐，padding 16px 24px */}
          <div
            className="flex-shrink-0"
            style={{
              padding: '16px 24px',
              borderTop: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
            }}
          >
            <button
              onClick={() => setShowEditDrawer(false)}
              className="edit-drawer-cancel-btn"
            >
              取消
            </button>
            <button
              onClick={() => {
                toast.success('保存成功');
                setShowEditDrawer(false);
              }}
              className="edit-drawer-save-btn"
            >
              保存
            </button>
          </div>
        </div>
      </>
    )}

    {/* 催一下弹窗 */}
    {showReminderModal && (
      <>
        {/* 遮罩层 */}
        <div
          onClick={() => setShowReminderModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(140, 140, 140, 0.3)',
            zIndex: 1000
          }}
        />
        
        {/* 弹窗内容 */}
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '520px',
            height: '420px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            zIndex: 1001,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* 标题栏 */}
          <div style={{
            padding: '16px 24px',
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 14C8 14 2 11 2 6V2L8 0L14 2V6C14 11 8 14 8 14Z" fill="#FF9900"/>
                <path d="M8 4V9M8 11H8.01" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <span style={{ fontSize: '16px', fontWeight: 500, color: '#333' }}>
                提醒员工查看考勤
              </span>
            </div>
            <button
              onClick={() => setShowReminderModal(false)}
              style={{
                padding: '0',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                color: '#8c8c8c',
                fontSize: '18px',
                lineHeight: 1
              }}
            >
              ×
            </button>
          </div>

          {/* 内容区域 */}
          <div style={{ 
            flex: 1,
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto'
          }}>
            <div style={{ fontSize: '14px', color: '#595959', marginBottom: '20px', lineHeight: '22px', textAlign: 'center' }}>
              还有 <span style={{ color: '#FF9900', fontWeight: 600 }}>{stats.unviewed}</span> 人未查看考勤确认单，<span style={{ color: '#FF9900', fontWeight: 600 }}>DING</span> 一下提醒TA。
            </div>

            {/* 二维码区域 */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}>
              <img 
                src={qrcodeImage} 
                alt="二维码" 
                style={{ width: '200px', height: '200px', objectFit: 'contain', marginBottom: '12px' }}
              />
              <div style={{ fontSize: '14px', color: '#8c8c8c' }}>
                扫码发送DING消息
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div style={{
            padding: '12px 24px',
            borderTop: '1px solid #f0f0f0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            flexShrink: 0
          }}>
            <button
              onClick={() => setShowReminderModal(false)}
              style={{
                width: '60px',
                height: '30px',
                border: '1px solid #d9d9d9',
                borderRadius: '5px',
                backgroundColor: '#fff',
                color: '#333',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              取消
            </button>
            <button
              onClick={() => {
                toast.success('提醒消息已发送');
                setShowReminderModal(false);
              }}
              style={{
                width: '60px',
                height: '30px',
                border: 'none',
                borderRadius: '5px',
                backgroundColor: '#0089FF',
                color: '#fff',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              确定
            </button>
          </div>
        </div>
      </>
    )}

    {/* 未确认催一下弹窗 */}
    {showUnconfirmedReminderModal && (
      <>
        {/* 遮罩层 */}
        <div
          onClick={() => setShowUnconfirmedReminderModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(140, 140, 140, 0.3)',
            zIndex: 1000
          }}
        />

        {/* 弹窗内容 */}
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '520px',
            height: '420px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            zIndex: 1001,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* 标题栏 */}
          <div style={{
            padding: '16px 24px',
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 14C8 14 2 11 2 6V2L8 0L14 2V6C14 11 8 14 8 14Z" fill="#FF9900"/>
                <path d="M8 4V9M8 11H8.01" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <span style={{ fontSize: '16px', fontWeight: 500, color: '#333' }}>
                提醒员工确认考勤
              </span>
            </div>
            <button
              onClick={() => setShowUnconfirmedReminderModal(false)}
              style={{
                padding: '0',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                color: '#8c8c8c',
                fontSize: '18px',
                lineHeight: 1
              }}
            >
              ×
            </button>
          </div>

          {/* 内容区域 */}
          <div style={{ 
            flex: 1,
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto'
          }}>
            <div style={{ fontSize: '14px', color: '#595959', marginBottom: '20px', lineHeight: '22px', textAlign: 'center' }}>
              还有 <span style={{ color: '#FF9900', fontWeight: 600 }}>{stats.total - stats.confirmed}</span> 人未确认考勤，<span style={{ color: '#FF9900', fontWeight: 600 }}>DING</span> 一下提醒TA。
            </div>

            {/* 二维码区域 */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}>
              <img 
                src={qrcodeImage} 
                alt="二维码" 
                style={{ width: '200px', height: '200px', objectFit: 'contain', marginBottom: '12px' }}
              />
              <div style={{ fontSize: '14px', color: '#8c8c8c' }}>
                扫码发送DING消息
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div style={{
            padding: '12px 24px',
            borderTop: '1px solid #f0f0f0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            flexShrink: 0
          }}>
            <button
              onClick={() => setShowUnconfirmedReminderModal(false)}
              style={{
                width: '60px',
                height: '30px',
                border: '1px solid #d9d9d9',
                borderRadius: '5px',
                backgroundColor: '#fff',
                color: '#333',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              取消
            </button>
            <button
              onClick={() => {
                toast.success('提醒消息已发送');
                setShowUnconfirmedReminderModal(false);
              }}
              style={{
                width: '60px',
                height: '30px',
                border: 'none',
                borderRadius: '5px',
                backgroundColor: '#0089FF',
                color: '#fff',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              确定
            </button>
          </div>
        </div>
      </>
    )}

    {/* 导出记录侧边栏 - 复用员工考勤确认存证页面的导出记录侧边栏 */}
    <AttendanceExportRecordsSidebar 
      isOpen={showExportSidebar}
      onClose={() => setShowExportSidebar(false)}
      records={exportRecords}
    />

    {/* 考勤确认单详情侧边栏 */}
    <AttendanceConfirmationDetailSidebar 
      isOpen={showDetailSidebar}
      onClose={() => setShowDetailSidebar(false)}
      employee={selectedDetailEmployee}
      selectedMonth={selectedMonth}
      onEdit={() => {
        if (selectedDetailEmployee) {
          setSelectedEmployee(selectedDetailEmployee);
          setEditFormData({
            name: selectedDetailEmployee.name,
            jobNumber: '',
            phone: '',
            shouldAttendDays: selectedDetailEmployee.workDays.toString(),
            actualAttendDays: selectedDetailEmployee.actualDays.toString(),
            businessTripDays: '',
            personalLeave: '',
            sickLeave: '',
            bereavementLeave: '',
            compensatoryLeave: '',
            annualLeave: '',
            maternityLeave: '',
            overtimeDays: '',
            lateTimes: selectedDetailEmployee.lateTimes.toString(),
            earlyTimes: selectedDetailEmployee.earlyTimes.toString(),
            clockInMissTimes: '',
            clockOutMissTimes: '',
            absentDays: selectedDetailEmployee.absentDays.toString()
          });
          setShowDetailSidebar(false);
          setShowEditDrawer(true);
        }
      }}
    />
    </>
  );
}