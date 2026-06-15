import { ArrowLeft, Search, Calendar, Download, ChevronDown, Check, Minus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner@2.0.3';
// 标准分页器组件
import { Pagination } from './shared/Pagination';
import { DateRangePicker } from './DateRangePicker';
import { EarlyRecallModal } from './EarlyRecallModal';
import { SyncAttendanceModal } from './SyncAttendanceModal';
import { SyncRecordDrawer } from './SyncRecordDrawer';
import { AttendanceEditDrawer } from './AttendanceEditDrawer';
import { DepartmentPersonSelector, SelectedItem } from './shared/DepartmentPersonSelector';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from './shared/AttendanceGroupSelector';
import * as XLSX from 'xlsx';

// 自定义Checkbox组件
interface CustomCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
}

function CustomCheckbox({ checked, indeterminate = false, onChange }: CustomCheckboxProps) {
  return (
    <div 
      onClick={() => onChange(!checked)}
      className="cursor-pointer inline-flex items-center justify-center"
      style={{ 
        width: '16px', 
        height: '16px', 
        border: `1px solid ${checked || indeterminate ? '#0089FF' : '#D9D9D9'}`,
        borderRadius: '2px',
        backgroundColor: checked || indeterminate ? '#0089FF' : '#FFFFFF',
        transition: 'all 0.2s'
      }}
    >
      {indeterminate ? (
        <Minus className="w-3 h-3 text-white" strokeWidth={3} />
      ) : checked ? (
        <Check className="w-3 h-3 text-white" strokeWidth={3} />
      ) : null}
    </div>
  );
}

interface DispatchRecordQueryProps {
  onBack: () => void;
}

// 模拟数据类型
interface DispatchRecord {
  id: number;
  name: string;
  employeeId: string;
  dispatchType: string;
  fromDept: string;
  fromAttendanceGroup: string;
  toDept: string;
  toAttendanceGroup: string;
  startTime: string;
  endTime: string;
  actualEndTime: string;
  approvalStatus: string;
  approvalResult: string;
  dispatchResult: string;
  // 小时支援专用字段
  supportResult?: string;
  belongAttendanceGroup?: string;
  supportAttendanceGroup?: string;
  supportStartTime?: string;
  supportEndTime?: string;
}

// 支援成本明细数据类型
interface SupportCostRecord {
  id: number;
  name: string;
  employeeId: string;
  belongAttendanceGroup: string;
  supportAttendanceGroup: string;
  supportStartTime: string;
  supportEndTime: string;
  supportShift: string;
  supportDuration: number;
}

// 调度考勤汇总表数据类型
interface AttendanceSummaryRecord {
  id: number;
  userId: string;
  name: string;
  department: string;
  employeeId: string;
  position: string;
  attendanceGroup: string;
  historyAttendanceGroup: string;
  shouldAttendDays: number;
  attendDays: number;
  attendHours: number;
  lateDuration: number;
  earlyDuration: number;
  overtimeDuration: number;
  lateCount: number;
  earlyCount: number;
  absentDays: number;
}

// 调度考勤明细表数据类型
interface AttendanceDetailRecord {
  id: number;
  userId: string;
  name: string;
  department: string;
  employeeId: string;
  position: string;
  attendanceDate: string;
  attendanceGroup: string;
  historyAttendanceGroup: string;
  shouldAttendDays: number;
  attendDays: number;
  attendHours: number;
  lateDuration: number;
  earlyDuration: number;
  overtimeDuration: number;
  lateCount: number;
  earlyCount: number;
  absentDays: number;
  attendanceResult: string;
  isModified: boolean;
}

export function DispatchRecordQuery({ onBack }: DispatchRecordQueryProps) {
  const [activeTab, setActiveTab] = useState<'dispatch' | 'support' | 'summary' | 'detail'>('dispatch');
  const [dispatchType, setDispatchType] = useState('daily');
  const [searchName, setSearchName] = useState('');
  const [dateRangeStart, setDateRangeStart] = useState('');
  const [dateRangeEnd, setDateRangeEnd] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [selectedRecordData, setSelectedRecordData] = useState<{ name: string; startTime: string; endTime: string } | null>(null);
  const [isEarlyRecallModalOpen, setIsEarlyRecallModalOpen] = useState(false);
  const [isSyncAttendanceModalOpen, setIsSyncAttendanceModalOpen] = useState(false);
  const [isSyncRecordDrawerOpen, setIsSyncRecordDrawerOpen] = useState(false);
  const [isAttendanceEditDrawerOpen, setIsAttendanceEditDrawerOpen] = useState(false);
  const [selectedAttendanceRecord, setSelectedAttendanceRecord] = useState<{ name: string; date: string } | null>(null);

  // 支援成本明细状态
  const [supportDateRangeStart, setSupportDateRangeStart] = useState('');
  const [supportDateRangeEnd, setSupportDateRangeEnd] = useState('');
  const [supportKeyword, setSupportKeyword] = useState('');
  const [supportCurrentPage, setSupportCurrentPage] = useState(1);
  const [supportPageSize, setSupportPageSize] = useState(20);

  // 调度考勤汇总表状态
  const [summaryDateRangeStart, setSummaryDateRangeStart] = useState('');
  const [summaryDateRangeEnd, setSummaryDateRangeEnd] = useState('');
  const [summaryKeyword, setSummaryKeyword] = useState('');
  const [summaryCurrentPage, setSummaryCurrentPage] = useState(1);
  const [summaryPageSize, setSummaryPageSize] = useState(20);
  const [summaryQueryRange, setSummaryQueryRange] = useState<SelectedItem[]>([]);
  const [isSummaryQueryRangeSelectorOpen, setIsSummaryQueryRangeSelectorOpen] = useState(false);
  const [summaryAttendanceGroups, setSummaryAttendanceGroups] = useState<SelectedAttendanceGroup[]>([
    { id: '1', name: '办公室打卡考勤' },
    { id: '2', name: '睡觉工作��考勤' },
    { id: '3', name: '第三个考勤组名称' },
  ]);
  const [isSummaryAttendanceGroupSelectorOpen, setIsSummaryAttendanceGroupSelectorOpen] = useState(false);

  // 调度考勤明细表状态
  const [detailDateRangeStart, setDetailDateRangeStart] = useState('');
  const [detailDateRangeEnd, setDetailDateRangeEnd] = useState('');
  const [detailKeyword, setDetailKeyword] = useState('');
  const [detailCurrentPage, setDetailCurrentPage] = useState(1);
  const [detailPageSize, setDetailPageSize] = useState(20);
  const [detailQueryRange, setDetailQueryRange] = useState<SelectedItem[]>([]);
  const [isDetailQueryRangeSelectorOpen, setIsDetailQueryRangeSelectorOpen] = useState(false);
  const [detailAttendanceGroups, setDetailAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [isDetailAttendanceGroupSelectorOpen, setIsDetailAttendanceGroupSelectorOpen] = useState(false);

  // 模拟数据
  const mockData: DispatchRecord[] = [
    {
      id: 99320,
      name: '卞国蓉',
      employeeId: '',
      dispatchType: '调动考勤组及部门',
      fromDept: '员工关系部',
      fromAttendanceGroup: '调度测试考勤组',
      toDept: '薪酬绩效部',
      toAttendanceGroup: '调度测试考勤组',
      startTime: '2024-12-07 00:00:00',
      endTime: '2024-12-07 23:59:59',
      actualEndTime: '2024-12-07 23:59:59',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      dispatchResult: '已调回',
    },
    {
      id: 99319,
      name: '卞国蓉',
      employeeId: '',
      dispatchType: '仅调动考勤组',
      fromDept: '员工关系部',
      fromAttendanceGroup: '调度测试考勤组',
      toDept: '薪酬绩效部',
      toAttendanceGroup: '考勤组字段测试',
      startTime: '2024-12-05 00:00:00',
      endTime: '2024-12-06 23:59:59',
      actualEndTime: '2024-12-06 23:59:59',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      dispatchResult: '已调回',
    },
    {
      id: 84091,
      name: '卞国蓉',
      employeeId: '',
      dispatchType: '调动考勤组及部门',
      fromDept: '员工关系部',
      fromAttendanceGroup: '人事测试',
      toDept: '运营事业部',
      toAttendanceGroup: '成本测试',
      startTime: '2024-09-01 00:00:00',
      endTime: '2024-09-30 23:59:59',
      actualEndTime: '2024-09-30 23:59:59',
      approvalStatus: '已�����销',
      approvalResult: '',
      dispatchResult: '',
    },
    {
      id: 84097,
      name: '卞国蓉',
      employeeId: '',
      dispatchType: '调动考勤组及部门',
      fromDept: '员工关系部',
      fromAttendanceGroup: '人事测试2',
      toDept: '人力资源中心',
      toAttendanceGroup: '人事测试',
      startTime: '2024-08-22 00:00:00',
      endTime: '2024-08-23 23:59:59',
      actualEndTime: '2024-08-23 23:59:59',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      dispatchResult: '已调回',
    },
    // 小时支援类型数据
    {
      id: 100001,
      name: '张三',
      employeeId: 'EMP001',
      dispatchType: '小时支援',
      fromDept: '',
      fromAttendanceGroup: '',
      toDept: '',
      toAttendanceGroup: '',
      startTime: '',
      endTime: '',
      actualEndTime: '',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      dispatchResult: '',
      supportResult: '支援成功',
      belongAttendanceGroup: '办公室it部门考勤组',
      supportAttendanceGroup: 'TEST-排班制',
      supportStartTime: '2025-01-10 09:00:00',
      supportEndTime: '2025-01-10 17:00:00',
    },
    {
      id: 100002,
      name: '李四',
      employeeId: 'EMP002',
      dispatchType: '小时支援',
      fromDept: '',
      fromAttendanceGroup: '',
      toDept: '',
      toAttendanceGroup: '',
      startTime: '',
      endTime: '',
      actualEndTime: '',
      approvalStatus: '审核中',
      approvalResult: '待审批',
      dispatchResult: '',
      supportResult: '支援中',
      belongAttendanceGroup: '销售部考勤组',
      supportAttendanceGroup: '客服部考勤组',
      supportStartTime: '2025-01-11 14:00:00',
      supportEndTime: '2025-01-11 18:00:00',
    },
    // 永久调度类型数据
    {
      id: 100003,
      name: '王五',
      employeeId: 'EMP003',
      dispatchType: '永久调度',
      fromDept: '技术部',
      fromAttendanceGroup: '技术部考勤组',
      toDept: '产品部',
      toAttendanceGroup: '产品部考勤组',
      startTime: '2025-01-15 00:00:00',
      endTime: '',
      actualEndTime: '',
      approvalStatus: '审核完成',
      approvalResult: '已同��',
      dispatchResult: '已生效',
    },
    {
      id: 100004,
      name: '赵六',
      employeeId: 'EMP004',
      dispatchType: '永久调度',
      fromDept: '市场部',
      fromAttendanceGroup: '市场部考勤组',
      toDept: '运营部',
      toAttendanceGroup: '运营部考勤组',
      startTime: '2025-01-20 00:00:00',
      endTime: '',
      actualEndTime: '',
      approvalStatus: '审核中',
      approvalResult: '待审批',
      dispatchResult: '未生效',
    },
  ];

  // 支援成本明细模拟数据
  const supportCostData: SupportCostRecord[] = [
    {
      id: 128171,
      name: '陈佩星',
      employeeId: '',
      belongAttendanceGroup: '办公室it部门考勤组',
      supportAttendanceGroup: 'TEST-排班制',
      supportStartTime: '2025-05-16 00:00:00',
      supportEndTime: '2025-05-16 15:00:00',
      supportShift: '支援-TEST-排班制：00:00-15:00',
      supportDuration: 15,
    },
    {
      id: 128175,
      name: '陈佩星',
      employeeId: '',
      belongAttendanceGroup: '办公室it部门考勤组',
      supportAttendanceGroup: 'TEST-排班���',
      supportStartTime: '2025-05-14 17:00:00',
      supportEndTime: '2025-05-14 19:00:00',
      supportShift: '支��-TEST-排班制：17:00-19:00',
      supportDuration: 2,
    },
  ];

  // 调度考勤汇总表模拟数据
  const attendanceSummaryData: AttendanceSummaryRecord[] = [
    { id: 1, userId: '16040455665749685', name: '王艳君', department: '行政管理部', employeeId: '2183', position: '行政经理', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0 },
    { id: 2, userId: '0846642518875519', name: '樊蓉', department: '运营管理部', employeeId: '', position: '', attendanceGroup: '运营测试', historyAttendanceGroup: '运营测试', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0 },
    { id: 3, userId: '022443391221434968', name: '刘露露', department: '人力资源中心、总裁办、行政管理中心', employeeId: 'YX0032', position: '', attendanceGroup: '刘露露', historyAttendanceGroup: '刘露露', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0 },
    { id: 4, userId: '01434212474665', name: '梁康', department: '董事长', employeeId: 'YXM005', position: '董事长', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0 },
    { id: 5, userId: '195954333328128312', name: '潘姗姗', department: '测试部', employeeId: '', position: '', attendanceGroup: '办公室it部门考勤组', historyAttendanceGroup: '办公室it部门���勤组', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0 },
    { id: 6, userId: '194953423340006660', name: '黄玲玲', department: '测试部', employeeId: '', position: '', attendanceGroup: '测试', historyAttendanceGroup: '测试', shouldAttendDays: 0, attendDays: 2.00, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 1.00 },
    { id: 7, userId: '0551064207750039', name: '孙成', department: '产品部、产品技术部', employeeId: '', position: '', attendanceGroup: '办公室it部门考勤组', historyAttendanceGroup: '办公室it部门考勤组', shouldAttendDays: 0, attendDays: 1.00, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 1.00 },
  ];

  // 调度考勤明细表模拟数据（每个员工有多天记录）
  const attendanceDetailData: AttendanceDetailRecord[] = [
    // 王艳君 5天记录
    { id: 1, userId: '16040455665749685', name: '王艳君', department: '行政管理部', employeeId: '2183', position: '行政经理', attendanceDate: '2025-12-01', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    { id: 2, userId: '16040455665749685', name: '王艳君', department: '行政管理部', employeeId: '2183', position: '行政经理', attendanceDate: '2025-12-02', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    { id: 3, userId: '16040455665749685', name: '王艳君', department: '行政管理部', employeeId: '2183', position: '行政经理', attendanceDate: '2025-12-03', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    { id: 4, userId: '16040455665749685', name: '王艳��', department: '行政管理部', employeeId: '2183', position: '行政经理', attendanceDate: '2025-12-04', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    { id: 5, userId: '16040455665749685', name: '王艳君', department: '行政管理部', employeeId: '2183', position: '行政经理', attendanceDate: '2025-12-05', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    // 樊蓉 5天记录
    { id: 6, userId: '0846642518875519', name: '樊蓉', department: '运营管理部', employeeId: '', position: '', attendanceDate: '2025-12-01', attendanceGroup: '运营测试', historyAttendanceGroup: '运营测试', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '未排班', isModified: false },
    { id: 7, userId: '0846642518875519', name: '樊蓉', department: '运营管理部', employeeId: '', position: '', attendanceDate: '2025-12-02', attendanceGroup: '运营测试', historyAttendanceGroup: '运营测试', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '未排班', isModified: false },
    { id: 8, userId: '0846642518875519', name: '樊蓉', department: '运营管理部', employeeId: '', position: '', attendanceDate: '2025-12-03', attendanceGroup: '运营测试', historyAttendanceGroup: '运营测试', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '未排班', isModified: false },
    { id: 9, userId: '0846642518875519', name: '樊蓉', department: '运营管理部', employeeId: '', position: '', attendanceDate: '2025-12-04', attendanceGroup: '运营测试', historyAttendanceGroup: '运营测试', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '未排班', isModified: false },
    { id: 10, userId: '0846642518875519', name: '樊蓉', department: '运营管理部', employeeId: '', position: '', attendanceDate: '2025-12-05', attendanceGroup: '运营测试', historyAttendanceGroup: '运营测试', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    // 刘露露 5天记录
    { id: 11, userId: '022443391221434968', name: '刘露露', department: '人力资源中心、总裁办、行政管理中心', employeeId: 'YX0032', position: '', attendanceDate: '2025-12-01', attendanceGroup: '刘露露', historyAttendanceGroup: '刘露露', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '未排班', isModified: false },
    { id: 12, userId: '022443391221434968', name: '刘露露', department: '人力资源中心、总裁办、行政管理中心', employeeId: 'YX0032', position: '', attendanceDate: '2025-12-02', attendanceGroup: '刘露露', historyAttendanceGroup: '刘露露', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '未排班', isModified: false },
    { id: 13, userId: '022443391221434968', name: '刘露露', department: '人力资源中心、总裁办、行政管理中心', employeeId: 'YX0032', position: '', attendanceDate: '2025-12-03', attendanceGroup: '刘露露', historyAttendanceGroup: '刘露露', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '未排班', isModified: false },
    { id: 14, userId: '022443391221434968', name: '刘露露', department: '人力资源中心、总裁办、行政管理中心', employeeId: 'YX0032', position: '', attendanceDate: '2025-12-04', attendanceGroup: '刘露露', historyAttendanceGroup: '刘露露', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '未排班', isModified: false },
    { id: 15, userId: '022443391221434968', name: '刘露露', department: '人力资源中心、总裁办、行政管理中心', employeeId: 'YX0032', position: '', attendanceDate: '2025-12-05', attendanceGroup: '刘露露', historyAttendanceGroup: '刘露露', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    // 梁康 5天记录
    { id: 16, userId: '01434212474665', name: '梁康', department: '董事长', employeeId: 'YXM005', position: '董事长', attendanceDate: '2025-12-01', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    { id: 17, userId: '01434212474665', name: '梁康', department: '董事长', employeeId: 'YXM005', position: '董事长', attendanceDate: '2025-12-02', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    { id: 18, userId: '01434212474665', name: '梁康', department: '董事长', employeeId: 'YXM005', position: '董事长', attendanceDate: '2025-12-03', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    { id: 19, userId: '01434212474665', name: '梁康', department: '董事长', employeeId: 'YXM005', position: '董事长', attendanceDate: '2025-12-04', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
    { id: 20, userId: '01434212474665', name: '梁康', department: '董事长', employeeId: 'YXM005', position: '董事长', attendanceDate: '2025-12-05', attendanceGroup: '', historyAttendanceGroup: '', shouldAttendDays: 0, attendDays: 0, attendHours: 0, lateDuration: 0, earlyDuration: 0, overtimeDuration: 0, lateCount: 0, earlyCount: 0, absentDays: 0, attendanceResult: '', isModified: false },
  ];

  const totalRecords = mockData.length;
  const totalSupportRecords = supportCostData.length;
  const totalSummaryRecords = attendanceSummaryData.length;
  const totalDetailRecords = attendanceDetailData.length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(mockData.map((item) => item.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedRows([...selectedRows, id]);
    } else {
      setSelectedRows(selectedRows.filter((rowId) => rowId !== id));
    }
  };

  const isAllSelected = selectedRows.length === mockData.length && mockData.length > 0;
  const isIndeterminate = selectedRows.length > 0 && selectedRows.length < mockData.length;

  const exportToExcel = (data: any[], fileName: string) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    XLSX.writeFile(workbook, fileName);
  };

  // 处理提前撤回确认
  const handleEarlyRecallConfirm = (endDate: string) => {
    console.log('提前撤回到日期:', endDate);
    // TODO: 这里添加实际的提前撤回逻辑
    // 例如：调用API更新调度记录的结束日期
    alert(`已设置提前撤回，结束日期为: ${endDate}`);
    setIsEarlyRecallModalOpen(false);
  };

  // 处理同步考勤数据确认
  const handleSyncAttendanceConfirm = (startDate: string, endDate: string, selectedItems: SelectedItem[]) => {
    console.log('同步考勤数据:', { startDate, endDate, selectedItems });
    // TODO: 这里添加实际的同步考勤数���逻辑
    // 例如：调用API��步指定时间范围和人员的考勤数据
    const departments = selectedItems.filter(item => item.type === 'department').map(item => item.name);
    const persons = selectedItems.filter(item => item.type === 'person').map(item => item.name);
    alert(`同步考勤数据\n时间范围: ${startDate} ~ ${endDate}\n部门数量: ${departments.length}\n人员数量: ${persons.length}`);
    setIsSyncAttendanceModalOpen(false);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 自定义滚动条样式 */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E5E5E5;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d0d0d0;
        }
      `}</style>
      
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 h-[48px] flex items-center gap-[4px]">
        <button onClick={onBack} className="p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-base text-[#333333]">调度记录查询</h1>
      </div>

      {/* 标签页导航 */}
      <div className="border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex pr-6 h-[49px] items-center">
          <button
            onClick={() => setActiveTab('dispatch')}
            className={`px-4 h-full text-sm relative flex items-center ${
              activeTab === 'dispatch'
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            调度记录查询
            {activeTab === 'dispatch' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('support')}
            className={`px-4 h-full text-sm relative flex items-center ${
              activeTab === 'support'
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            支援成本明细
            {activeTab === 'support' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`px-4 h-full text-sm relative flex items-center ${
              activeTab === 'summary'
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            调度考勤汇总表
            {activeTab === 'summary' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('detail')}
            className={`px-4 h-full text-sm relative flex items-center ${
              activeTab === 'detail'
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            调度考勤明细表
            {activeTab === 'detail' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
        </div>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 h-0 bg-white" style={{ marginRight: '10px', display: 'flex', flexDirection: 'column' }}>
          {/* 调度记录查询标签页 */}
          {activeTab === 'dispatch' && (
            <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
              <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
                <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                  
                  {/* 【模块C】筛选条件和操作按钮 */}
                  <div style={{ marginLeft: '24px', marginRight: '24px' }}>
                    <div className="flex items-center justify-between">
                      {/* 左侧：主操作按钮 */}
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => exportToExcel(
                            mockData.map(record => ({
                              '姓名': record.name,
                              '工号': record.employeeId || '-',
                              '调度类型': record.dispatchType,
                              '调出部门': record.fromDept,
                              '调出考勤组': record.fromAttendanceGroup,
                              '调入部门': record.toDept,
                              '调入考勤组': record.toAttendanceGroup,
                              '调度开始时间': record.startTime,
                              '调度结束时间': record.endTime,
                              '实际结束时间': record.actualEndTime,
                              '审批状态': record.approvalStatus,
                              '审批结果': record.approvalResult || '-',
                              '调度结果': record.dispatchResult || '-',
                            })),
                            '调度记录查询.xlsx'
                          )}
                          className="px-4 py-1.5 text-white text-sm rounded" 
                          style={{ borderRadius: '5px', backgroundColor: '#0089FF' }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                        >
                          <span>Excel导出</span>
                        </button>
                        <button 
                          className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm hover:bg-gray-50 rounded" 
                          style={{ borderRadius: '5px' }}
                          onClick={() => {
                            if (selectedRows.length === 0) {
                              toast('未选择调回人员', {
                                icon: (
                                  <svg width="16" height="16" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z m0 170.666667a42.666667 42.666667 0 0 0-42.666667 42.666667v341.333333a42.666667 42.666667 0 0 0 85.333334 0V298.666667a42.666667 42.666667 0 0 0-42.666667-42.666667z m0 554.666667a42.666667 42.666667 0 1 0 0-85.333334 42.666667 42.666667 0 0 0 0 85.333334z" fill="#FAAD14" />
                                  </svg>
                                ),
                                style: {
                                  width: '154px',
                                  height: '41px',
                                  padding: '10px 16px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  fontSize: '14px',
                                  minWidth: '154px',
                                  maxWidth: '154px',
                                  minHeight: '41px',
                                  maxHeight: '41px',
                                  boxSizing: 'border-box',
                                  zIndex: 9999
                                }
                              });
                              return;
                            }
                            // 获取第一个选中行的数据
                            const selectedId = selectedRows[0];
                            const selectedRecord = mockData.find(record => record.id === selectedId);
                            if (selectedRecord) {
                              setSelectedRecordData({
                                name: selectedRecord.name,
                                startTime: selectedRecord.startTime,
                                endTime: selectedRecord.endTime
                              });
                            }
                            setIsEarlyRecallModalOpen(true);
                          }}
                        >
                          <span>提前撤回</span>
                        </button>
                      </div>

                      {/* 右侧筛选条件 */}
                      <div className="flex items-center gap-3">
                    {/* 调度类型 */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">调度类型：</span>
                      <select
                        value={dispatchType}
                        onChange={(e) => setDispatchType(e.target.value)}
                        className="border border-gray-300 text-sm focus:outline-none focus:border-blue-500"
                        style={{ height: '32px', padding: '0 12px', borderRadius: '5px', width: '120px' }}
                      >
                        <option value="permanent">永久调度</option>
                        <option value="daily">按天调度</option>
                        <option value="hourly">小时支援</option>
                      </select>
                    </div>

                    {/* 调店开始日期 */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">调店开始日期：</span>
                      <DateRangePicker
                        startDate={dateRangeStart}
                        endDate={dateRangeEnd}
                        onStartDateChange={setDateRangeStart}
                        onEndDateChange={setDateRangeEnd}
                        width="230px"
                      />
                    </div>

                    {/* 姓名搜索 */}
                    <div className="flex items-center border border-gray-300 rounded" style={{ borderRadius: '5px', width: '260px', height: '32px' }}>
                      <input
                        type="text"
                        placeholder="请输入姓名"
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
                        className="flex-1 px-3 text-sm outline-none"
                        style={{ fontSize: '12px' }}
                      />
                      <button 
                        type="button"
                        className="flex items-center justify-center hover:bg-gray-50 transition-colors"
                        style={{ width: '46px', height: '100%', borderLeft: '1px solid #D9D9D9' }}
                      >
                        <Search className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 【模块D】表格 */}
              <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                <div className="border rounded relative overflow-x-auto overflow-y-auto" style={{ width: '100%', boxSizing: 'border-box', borderColor: 'transparent' }}>
                  <table className="border-collapse" style={{ width: 'max-content', minWidth: 'auto', tableLayout: 'auto' }}>
                    {/* 列宽定义 */}
                    <colgroup>
                      {dispatchType === 'daily' && <col style={{ width: '50px' }} />}
                      <col style={{ width: '150px' }} />
                      <col style={{ width: '150px' }} />
                      {dispatchType === 'hourly' ? (
                        <>
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                        </>
                      ) : dispatchType === 'permanent' ? (
                        <>
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                        </>
                      ) : (
                        <>
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                        </>
                      )}
                    </colgroup>
                    
                    <thead style={{ backgroundColor: '#F6F6F6' }}>
                      <tr className="border-b border-gray-200">
                        {dispatchType === 'daily' && (
                          <th className="px-4 text-center text-sm sticky left-0 z-10 whitespace-nowrap font-normal" style={{ width: '50px', minWidth: '50px', maxWidth: '50px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>
                            <CustomCheckbox
                              checked={isAllSelected}
                              indeterminate={isIndeterminate}
                              onChange={handleSelectAll}
                            />
                          </th>
                        )}
                        <th className="px-4 text-center text-sm sticky z-10 whitespace-nowrap font-normal" style={{ left: dispatchType === 'daily' ? '50px' : 0, width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>姓名</th>
                        <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>工号</th>
                        {dispatchType === 'hourly' ? (
                          <>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>审批结果</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>支援结果</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>所属考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>支援考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>支援开始时间</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>支援结束时间</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>审批状态</th>
                          </>
                        ) : dispatchType === 'permanent' ? (
                          <>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调出部门</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调出考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调入部门</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调入考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调度生效时间</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>审批状态</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>审批结果</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调度结果</th>
                          </>
                        ) : (
                          <>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调度类型</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调出部门</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调出考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调入部门</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调入考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调度开始时间</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调度结束时间</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>实际结束时间</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>审批状态</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>审批结果</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>调度结果</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {mockData.filter(record => {
                        if (dispatchType === 'hourly') return record.dispatchType === '小时支援';
                        if (dispatchType === 'permanent') return record.dispatchType === '永久调度';
                        // daily - 显示其他所有类型（非小时支援和非永久调度）
                        return record.dispatchType !== '小时支援' && record.dispatchType !== '永久调度';
                      }).map((record) => (
                        <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                          {dispatchType === 'daily' && (
                            <td className="px-4 py-3 text-center sticky left-0 bg-white z-10" style={{ width: '50px', minWidth: '50px', maxWidth: '50px' }}>
                              <CustomCheckbox
                                checked={selectedRows.includes(record.id)}
                                onChange={(checked) => handleSelectRow(record.id, checked)}
                              />
                            </td>
                          )}
                          <td className="px-4 py-3 text-center text-sm text-gray-700 sticky bg-white z-10" style={{ left: dispatchType === 'daily' ? '50px' : 0, width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.name}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.employeeId || '-'}</td>
                          {dispatchType === 'hourly' ? (
                            <>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.approvalResult || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.supportResult || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.belongAttendanceGroup || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.supportAttendanceGroup || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.supportStartTime || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.supportEndTime || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.approvalStatus}</td>
                            </>
                          ) : dispatchType === 'permanent' ? (
                            <>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.fromDept}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.fromAttendanceGroup}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.toDept}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.toAttendanceGroup}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.startTime}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.approvalStatus}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.approvalResult || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.dispatchResult || '-'}</td>
                            </>
                          ) : (
                            <>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.dispatchType}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.fromDept}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.fromAttendanceGroup}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.toDept}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.toAttendanceGroup}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.startTime}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.endTime}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.actualEndTime}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.approvalStatus}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.approvalResult || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.dispatchResult || '-'}</td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 【模块E】分页 */}
              <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                <div>
                  <Pagination
                    totalRecords={totalRecords}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={setPageSize}
                  />
                </div>
              </div>

                </div>
              </div>
            </div>
          )}

          {/* 支援成本明细标签页 */}
          {activeTab === 'support' && (
            <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
              <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
                <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                  
                  {/* 【模块C】筛选条件和操作按钮 */}
                  <div style={{ marginLeft: '24px', marginRight: '24px' }}>
                    <div className="flex items-center justify-between">
                      {/* 左侧：主操作按钮 */}
                      <button 
                        onClick={() => exportToExcel(
                          supportCostData.map(record => ({
                          '姓名': record.name,
                          '工号': record.employeeId || '-',
                          '所属���勤组': record.belongAttendanceGroup,
                          '支援考勤组': record.supportAttendanceGroup,
                          '支援开始时间': record.supportStartTime,
                          '支援结束时间': record.supportEndTime,
                          '支援班次': record.supportShift,
                          '支援时长': record.supportDuration,
                        })),
                        '支援成本明细.xlsx'
                        )}
                        className="px-4 py-1.5 text-white text-sm rounded" 
                        style={{ borderRadius: '5px', backgroundColor: '#0089FF' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                      >
                        <span>Excel导出</span>
                      </button>

                      {/* 右侧：筛选 */}
                      <div className="flex items-center gap-3">
                        {/* 支援时间 */}
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">支援时间：</span>
                          <DateRangePicker
                            startDate={supportDateRangeStart}
                            endDate={supportDateRangeEnd}
                            onStartDateChange={setSupportDateRangeStart}
                            onEndDateChange={setSupportDateRangeEnd}
                          />
                        </div>

                        {/* 关键字搜索 */}
                        <div className="flex items-center border border-gray-300 rounded" style={{ borderRadius: '5px', width: '260px', height: '32px' }}>
                          <input
                            type="text"
                            placeholder="请输入关键字"
                            value={supportKeyword}
                            onChange={(e) => setSupportKeyword(e.target.value)}
                            className="flex-1 px-3 text-sm outline-none"
                            style={{ fontSize: '12px' }}
                          />
                          <button 
                            className="flex items-center justify-center hover:bg-gray-50 transition-colors"
                            style={{ width: '46px', height: '100%', borderLeft: '1px solid #D9D9D9' }}
                          >
                            <Search className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 【模块D】表格区域 */}
                  <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                    <div className="border rounded overflow-x-auto overflow-y-auto" style={{ width: '100%', boxSizing: 'border-box', borderColor: 'transparent' }}>
                      <table className="border-collapse" style={{ width: '100%', minWidth: '1100px', tableLayout: 'fixed' }}>
                        <colgroup><col style={{ width: '100px' }} /><col style={{ width: '100px' }} /><col style={{ width: '13%' }} /><col style={{ width: '13%' }} /><col style={{ width: '15%' }} /><col style={{ width: '15%' }} /><col style={{ width: '15%' }} /><col style={{ width: '14%' }} /></colgroup>
                        <thead className="border-b border-gray-200" style={{ backgroundColor: '#F6F6F6' }}>
                          <tr>
                            <th className="px-4 py-3 text-center bg-[#F6F6F6] text-sm font-normal text-gray-600" style={{ position: 'sticky', left: 0, zIndex: 10, whiteSpace: 'nowrap' }}>姓名</th>
                            <th className="px-4 py-3 text-center text-sm font-normal text-gray-600" style={{ whiteSpace: 'nowrap' }}>工号</th>
                            <th className="px-4 py-3 text-center text-sm font-normal text-gray-600" style={{ whiteSpace: 'nowrap' }}>所属考勤组</th>
                            <th className="px-4 py-3 text-center text-sm font-normal text-gray-600" style={{ whiteSpace: 'nowrap' }}>支援考勤组</th>
                            <th className="px-4 py-3 text-center text-sm font-normal text-gray-600" style={{ whiteSpace: 'nowrap' }}>支援开始时间</th>
                            <th className="px-4 py-3 text-center text-sm font-normal text-gray-600" style={{ whiteSpace: 'nowrap' }}>支援结束时间</th>
                            <th className="px-4 py-3 text-center text-sm font-normal text-gray-600" style={{ whiteSpace: 'nowrap' }}>支援班次</th>
                            <th className="px-4 py-3 text-center text-sm font-normal text-gray-600" style={{ whiteSpace: 'nowrap' }}>支援时长（小时）</th>
                          </tr>
                        </thead>
                        <tbody>
                          {supportCostData.map((record) => (
                            <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="px-4 py-3 text-center text-sm text-gray-700 bg-white" style={{ position: 'sticky', left: 0, zIndex: 9, whiteSpace: 'nowrap' }}>{record.name}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ whiteSpace: 'nowrap' }}>{record.employeeId || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ whiteSpace: 'nowrap' }}>{record.belongAttendanceGroup}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ whiteSpace: 'nowrap' }}>{record.supportAttendanceGroup}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ whiteSpace: 'nowrap' }}>{record.supportStartTime}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ whiteSpace: 'nowrap' }}>{record.supportEndTime}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ whiteSpace: 'nowrap' }}>{record.supportShift}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ whiteSpace: 'nowrap' }}>{record.supportDuration}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 【模块E】分页器区域 */}
                  <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                    <div>
                      <Pagination
                        totalRecords={totalSupportRecords}
                        currentPage={supportCurrentPage}
                        pageSize={supportPageSize}
                        onPageChange={setSupportCurrentPage}
                        onPageSizeChange={setSupportPageSize}
                      />
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* 其他标签页暂时显示占位内容 */}
          {activeTab === 'summary' && (
            <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
              <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
                <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                  
                  {/* 【模块C】筛选条件和操作按钮 */}
                  <div style={{ marginLeft: '24px', marginRight: '24px' }}>
                    {/* 第一行：左侧操作按钮 */}
                    <div className="flex items-center gap-3 mb-3">
                      <button 
                        onClick={() => exportToExcel(
                          attendanceSummaryData.map(record => ({
                            '员工UserId': record.userId,
                            '姓名': record.name,
                            '部门': record.department,
                            '工号': record.employeeId || '-',
                            '职位': record.position || '-',
                            '考勤组': record.attendanceGroup || '-',
                            '历史考勤组': record.historyAttendanceGroup || '-',
                            '应出勤天数': record.shouldAttendDays || '-',
                            '出勤天数': record.attendDays || '-',
                            '出勤工时': record.attendHours || '-',
                            '迟到时长': record.lateDuration || '-',
                            '早退时长': record.earlyDuration || '-',
                            '加班时长': record.overtimeDuration || '-',
                            '迟到次数': record.lateCount || '-',
                            '早退次数': record.earlyCount || '-',
                            '旷工天数': record.absentDays || '-',
                          })),
                          '调度考勤汇总表.xlsx'
                        )}
                        className="px-4 py-1.5 text-white text-sm rounded" 
                        style={{ borderRadius: '5px', backgroundColor: '#0089FF' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                      >
                        <span>Excel导出</span>
                      </button>
                      <button 
                        onClick={() => setIsSyncAttendanceModalOpen(true)}
                        className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50" 
                        style={{ borderRadius: '5px' }}
                      >
                        <span>同步最新考勤数据</span>
                      </button>
                      <button 
                        onClick={() => setIsSyncRecordDrawerOpen(true)}
                        className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50" 
                        style={{ borderRadius: '5px' }}
                      >
                        <span>同步记录</span>
                      </button>
                    </div>

                    {/* 第二行：右侧筛选条件 */}
                    <div className="flex items-center justify-end gap-3">
                      {/* 历史考勤组 */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">历史考勤组：</span>
                        <div 
                          onClick={() => setIsSummaryAttendanceGroupSelectorOpen(true)}
                          className="px-2 py-1.5 border border-gray-300 rounded text-sm cursor-pointer hover:border-blue-500 bg-white flex gap-1 items-center"
                          style={{ borderRadius: '5px', width: '240px', height: '32px', overflow: 'hidden' }}
                        >
                          {summaryAttendanceGroups.length > 0 ? (
                            <div className="flex gap-1 items-center flex-1 overflow-hidden">
                              {summaryAttendanceGroups.slice(0, 2).map((group) => (
                                <span 
                                  key={group.id}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs whitespace-nowrap flex-shrink-0"
                                  style={{ backgroundColor: '#FAFAFA', color: '#000000', border: '1px solid #D9D9D9' }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <span className="truncate" style={{ maxWidth: '35px' }}>{group.name}</span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSummaryAttendanceGroups(summaryAttendanceGroups.filter(g => g.id !== group.id));
                                    }}
                                    className="hover:opacity-70"
                                  >
                                    <span style={{ fontSize: '14px', lineHeight: '1' }}>×</span>
                                  </button>
                                </span>
                              ))}
                              {summaryAttendanceGroups.length > 2 && (
                                <span 
                                  className="inline-flex items-center px-2 py-0.5 rounded text-xs whitespace-nowrap flex-shrink-0"
                                  style={{ backgroundColor: '#FAFAFA', color: '#000000', border: '1px solid #D9D9D9' }}
                                >
                                  +{summaryAttendanceGroups.length - 2}...
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 flex-1">请选择</span>
                          )}
                          <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        </div>
                      </div>

                      {/* 查询范围 */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">查询范围：</span>
                        <div 
                          onClick={() => setIsSummaryQueryRangeSelectorOpen(true)}
                          className="px-2 py-1.5 border border-gray-300 rounded text-sm cursor-pointer hover:border-blue-500 bg-white flex gap-1 items-center"
                          style={{ borderRadius: '5px', width: '240px', height: '32px', overflow: 'hidden' }}
                        >
                          {summaryQueryRange.length > 0 ? (
                            <div className="flex gap-1 items-center flex-1 overflow-hidden">
                              {summaryQueryRange.slice(0, 2).map((item) => (
                                <span 
                                  key={item.id}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs whitespace-nowrap flex-shrink-0"
                                  style={{ backgroundColor: '#FAFAFA', color: '#000000', border: '1px solid #D9D9D9' }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <span className="truncate" style={{ maxWidth: '35px' }}>{item.name}</span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSummaryQueryRange(summaryQueryRange.filter(i => i.id !== item.id));
                                    }}
                                    className="hover:opacity-70"
                                  >
                                    <span style={{ fontSize: '14px', lineHeight: '1' }}>×</span>
                                  </button>
                                </span>
                              ))}
                              {summaryQueryRange.length > 2 && (
                                <span 
                                  className="inline-flex items-center px-2 py-0.5 rounded text-xs whitespace-nowrap flex-shrink-0"
                                  style={{ backgroundColor: '#FAFAFA', color: '#000000', border: '1px solid #D9D9D9' }}
                                >
                                  +{summaryQueryRange.length - 2}...
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 flex-1">部门/人员</span>
                          )}
                          <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        </div>
                      </div>

                      {/* 调度时间 */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">调度时间：</span>
                        <DateRangePicker
                          startDate={summaryDateRangeStart}
                          endDate={summaryDateRangeEnd}
                          onStartDateChange={setSummaryDateRangeStart}
                          onEndDateChange={setSummaryDateRangeEnd}
                        />
                      </div>

                      {/* 关键字搜索 */}
                      <div className="flex items-center border border-gray-300 rounded" style={{ borderRadius: '5px', width: '260px', height: '32px' }}>
                        <input
                          type="text"
                          placeholder="请输入关键字"
                          value={summaryKeyword}
                          onChange={(e) => setSummaryKeyword(e.target.value)}
                          className="flex-1 px-3 text-sm outline-none"
                          style={{ fontSize: '12px' }}
                        />
                        <button 
                          className="flex items-center justify-center hover:bg-gray-50 transition-colors"
                          style={{ width: '46px', height: '100%', borderLeft: '1px solid #D9D9D9' }}
                        >
                          <Search className="w-4 h-4 text-gray-400" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 【模块D】表格区域 */}
                  <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                    <div className="border rounded overflow-x-auto overflow-y-auto" style={{ width: '100%', boxSizing: 'border-box', borderColor: 'transparent' }}>
                      <table className="border-collapse" style={{ width: 'max-content', minWidth: 'auto', tableLayout: 'auto' }}>
                        {/* 列宽定义 */}
                        <colgroup>
                          {/* 固定列 */}
                          <col style={{ width: '140px' }} />
                          <col style={{ width: '100px' }} />
                          {/* 非固定列 */}
                          <col style={{ width: '180px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                        </colgroup>
                        
                        {/* 表头 */}
                        <thead style={{ backgroundColor: '#F6F6F6' }}>
                          <tr className="border-b border-gray-200">
                            {/* 固定列表头 */}
                            <th className="px-4 text-center text-sm sticky left-0 z-10 whitespace-nowrap font-normal" style={{ width: '140px', minWidth: '140px', maxWidth: '140px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>员工UserId</th>
                            <th className="px-4 text-center text-sm sticky z-10 whitespace-nowrap font-normal" style={{ left: '140px', width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>姓名</th>
                            
                            {/* 普通列表头 */}
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '180px', minWidth: '180px', maxWidth: '180px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>部门</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>工号</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>职位</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>历史考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>应出勤天数</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>出勤天数</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>出勤工时</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>迟到时长</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>早退时长</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>加班时长</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>迟到次数</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>早退次数</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>旷工天数</th>
                          </tr>
                        </thead>
                        
                        {/* 数据行 */}
                        <tbody>
                          {attendanceSummaryData.map((record) => (
                            <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                              {/* 固定列数据 */}
                              <td className="px-4 py-3 text-center text-sm text-gray-700 sticky left-0 bg-white z-10" style={{ width: '140px', minWidth: '140px', maxWidth: '140px' }}>{record.userId}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700 sticky bg-white z-10" style={{ left: '140px', width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.name}</td>
                              
                              {/* 普通列数据 */}
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '180px', minWidth: '180px', maxWidth: '180px' }}>{record.department}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.employeeId || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.position || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.attendanceGroup || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.historyAttendanceGroup || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.shouldAttendDays || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.attendDays || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.attendHours || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.lateDuration || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.earlyDuration || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.overtimeDuration || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.lateCount || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.earlyCount || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.absentDays || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 【模块E】分页器区域 */}
                  <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                    <div>
                      <Pagination
                        totalRecords={totalSummaryRecords}
                        currentPage={summaryCurrentPage}
                        pageSize={summaryPageSize}
                        onPageChange={setSummaryCurrentPage}
                        onPageSizeChange={setSummaryPageSize}
                      />
                    </div>
                  </div>

                </div>
              </div>

              {/* 同步记录侧边栏 */}
              <SyncRecordDrawer
                isOpen={isSyncRecordDrawerOpen}
                onClose={() => setIsSyncRecordDrawerOpen(false)}
              />
            </div>
          )}

          {activeTab === 'detail' && (
            <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
              <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
                <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                  
                  {/* 【模块C】筛选条件和操作按钮 */}
                  <div style={{ marginLeft: '24px', marginRight: '24px' }}>
                    {/* 第一行：左侧操作按钮 */}
                    <div className="flex items-center gap-3 mb-3">
                    <button 
                      onClick={() => exportToExcel(
                        attendanceDetailData.map(record => ({
                          '员工UserId': record.userId,
                          '姓名': record.name,
                          '部门': record.department,
                          '工号': record.employeeId || '-',
                          '职位': record.position || '-',
                          '考勤日期': record.attendanceDate,
                          '考勤组': record.attendanceGroup || '-',
                          '历史考勤组': record.historyAttendanceGroup || '-',
                          '应出勤天数': record.shouldAttendDays || '-',
                          '出勤天数': record.attendDays || '-',
                          '出勤工时': record.attendHours || '-',
                          '迟到时长': record.lateDuration || '-',
                          '早退时长': record.earlyDuration || '-',
                          '加班时长': record.overtimeDuration || '-',
                          '迟到次数': record.lateCount || '-',
                          '早退次数': record.earlyCount || '-',
                          '旷工天数': record.absentDays || '-',
                          '考勤结果': record.attendanceResult || '-',
                          '是否修改考勤数据': record.isModified ? '是' : '否',
                        })),
                        '调度考勤明细表.xlsx'
                      )}
                      className="px-4 py-1.5 text-white text-sm rounded" 
                      style={{ borderRadius: '5px', backgroundColor: '#0089FF' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                    >
                      <span>Excel导出</span>
                    </button>
                    <button 
                      onClick={() => setIsSyncAttendanceModalOpen(true)}
                      className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50" 
                      style={{ borderRadius: '5px' }}
                    >
                      <span>同步最新考勤数据</span>
                    </button>
                    <button 
                      onClick={() => setIsSyncRecordDrawerOpen(true)}
                      className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50" 
                      style={{ borderRadius: '5px' }}
                    >
                      <span>同步记录</span>
                    </button>
                  </div>

                  {/* 第二行：右侧筛选条件 */}
                  <div className="flex items-center justify-end gap-3">
                    {/* 历史考勤组 */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">历史考勤组：</span>
                      <div 
                        onClick={() => setIsDetailAttendanceGroupSelectorOpen(true)}
                        className="px-2 py-1.5 border border-gray-300 rounded text-sm cursor-pointer hover:border-blue-500 bg-white flex gap-1 items-center"
                        style={{ borderRadius: '5px', width: '240px', height: '32px', overflow: 'hidden' }}
                      >
                        {detailAttendanceGroups.length > 0 ? (
                          <div className="flex gap-1 items-center flex-1 overflow-hidden">
                            {detailAttendanceGroups.slice(0, 2).map((group) => (
                              <span 
                                key={group.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs whitespace-nowrap flex-shrink-0"
                                style={{ backgroundColor: '#FAFAFA', color: '#000000', border: '1px solid #D9D9D9' }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="truncate" style={{ maxWidth: '35px' }}>{group.name}</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDetailAttendanceGroups(detailAttendanceGroups.filter(g => g.id !== group.id));
                                  }}
                                  className="hover:opacity-70"
                                >
                                  <span style={{ fontSize: '14px', lineHeight: '1' }}>×</span>
                                </button>
                              </span>
                            ))}
                            {detailAttendanceGroups.length > 2 && (
                              <span 
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs whitespace-nowrap flex-shrink-0"
                                style={{ backgroundColor: '#FAFAFA', color: '#000000', border: '1px solid #D9D9D9' }}
                              >
                                +{detailAttendanceGroups.length - 2}...
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 flex-1">请选择</span>
                        )}
                        <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      </div>
                    </div>

                    {/* 查询范围 */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">查询范围：</span>
                      <div 
                        onClick={() => setIsDetailQueryRangeSelectorOpen(true)}
                        className="px-2 py-1.5 border border-gray-300 rounded text-sm cursor-pointer hover:border-blue-500 bg-white flex gap-1 items-center"
                        style={{ borderRadius: '5px', width: '240px', height: '32px', overflow: 'hidden' }}
                      >
                        {detailQueryRange.length > 0 ? (
                          <div className="flex gap-1 items-center flex-1 overflow-hidden">
                            {detailQueryRange.slice(0, 2).map((item) => (
                              <span 
                                key={item.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs whitespace-nowrap flex-shrink-0"
                                style={{ backgroundColor: '#FAFAFA', color: '#000000', border: '1px solid #D9D9D9' }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="truncate" style={{ maxWidth: '35px' }}>{item.name}</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDetailQueryRange(detailQueryRange.filter(i => i.id !== item.id));
                                  }}
                                  className="hover:opacity-70"
                                >
                                  <span style={{ fontSize: '14px', lineHeight: '1' }}>×</span>
                                </button>
                              </span>
                            ))}
                            {detailQueryRange.length > 2 && (
                              <span 
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs whitespace-nowrap flex-shrink-0"
                                style={{ backgroundColor: '#FAFAFA', color: '#000000', border: '1px solid #D9D9D9' }}
                              >
                                +{detailQueryRange.length - 2}...
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 flex-1">部门/人员</span>
                        )}
                        <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      </div>
                    </div>

                      {/* 调度时间 */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">调度时间：</span>
                        <DateRangePicker
                          startDate={detailDateRangeStart}
                          endDate={detailDateRangeEnd}
                          onStartDateChange={setDetailDateRangeStart}
                          onEndDateChange={setDetailDateRangeEnd}
                        />
                      </div>

                      {/* 关键字搜索 */}
                      <div className="flex items-center border border-gray-300 rounded" style={{ borderRadius: '5px', width: '260px', height: '32px' }}>
                        <input
                          type="text"
                          placeholder="请输入关键字"
                          value={detailKeyword}
                          onChange={(e) => setDetailKeyword(e.target.value)}
                          className="flex-1 px-3 text-sm outline-none"
                          style={{ fontSize: '12px' }}
                        />
                        <button 
                          className="flex items-center justify-center hover:bg-gray-50 transition-colors"
                          style={{ width: '46px', height: '100%', borderLeft: '1px solid #D9D9D9' }}
                        >
                          <Search className="w-4 h-4 text-gray-400" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 【模块D】表格区域 */}
                  <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                    <div className="border rounded overflow-x-auto overflow-y-auto" style={{ width: '100%', boxSizing: 'border-box', borderColor: 'transparent' }}>
                      <table className="border-collapse" style={{ width: 'max-content', minWidth: 'auto', tableLayout: 'auto' }}>
                        {/* 列宽定义 */}
                        <colgroup>
                          {/* 固定列 */}
                          <col style={{ width: '140px' }} />
                          <col style={{ width: '100px' }} />
                          {/* 非固定列 */}
                          <col style={{ width: '180px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '120px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '150px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '100px' }} />
                          <col style={{ width: '140px' }} />
                          {/* 右侧固定列 */}
                          <col style={{ width: '120px' }} />
                        </colgroup>
                        {/* 表头 */}
                        <thead style={{ backgroundColor: '#F6F6F6' }}>
                          <tr className="border-b border-gray-200">
                            {/* 左侧固定列表头 */}
                            <th className="px-4 text-center text-sm sticky left-0 z-10 whitespace-nowrap font-normal" style={{ width: '140px', minWidth: '140px', maxWidth: '140px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>员工UserId</th>
                            <th className="px-4 text-center text-sm sticky z-10 whitespace-nowrap font-normal" style={{ left: '140px', width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>姓名</th>
                            
                            {/* 普通列表头 */}
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '180px', minWidth: '180px', maxWidth: '180px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>部门</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>工号</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>职位</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '120px', minWidth: '120px', maxWidth: '120px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>考勤日期</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>历史考勤组</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>应出勤天数</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>出勤天数</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>出勤工时</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>迟到时长</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>早退时长</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>加班时长</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>迟到次数</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>早退次数</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>旷工天数</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>考勤结果</th>
                            <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '140px', minWidth: '140px', maxWidth: '140px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>是否修改考勤数据</th>
                            
                            {/* 右侧固定列表头 */}
                            <th className="px-4 text-center text-sm sticky right-0 z-10 whitespace-nowrap font-normal" style={{ width: '120px', minWidth: '120px', maxWidth: '120px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>操作</th>
                          </tr>
                        </thead>
                        {/* 数据行 */}
                        <tbody>
                          {attendanceDetailData.map((record) => (
                            <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                              {/* 左侧固定列数据 */}
                              <td className="px-4 py-3 text-center text-sm text-gray-700 sticky left-0 bg-white z-10" style={{ width: '140px', minWidth: '140px', maxWidth: '140px' }}>{record.userId}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700 sticky bg-white z-10" style={{ left: '140px', width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.name}</td>
                              
                              {/* 普通列数据 */}
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '180px', minWidth: '180px', maxWidth: '180px' }}>{record.department}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.employeeId || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.position || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '120px', minWidth: '120px', maxWidth: '120px' }}>{record.attendanceDate}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.attendanceGroup || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '150px', minWidth: '150px', maxWidth: '150px' }}>{record.historyAttendanceGroup || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.shouldAttendDays || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.attendDays || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.attendHours || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.lateDuration || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.earlyDuration || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.overtimeDuration || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.lateCount || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.earlyCount || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.absentDays || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.attendanceResult || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '140px', minWidth: '140px', maxWidth: '140px' }}>{record.isModified ? '是' : '否'}</td>
                              
                              {/* 右侧固定列数据 */}
                              <td className="px-4 py-3 text-center text-sm sticky right-0 bg-white z-10" style={{ width: '120px', minWidth: '120px', maxWidth: '120px' }}>
                                <button 
                                  className="text-blue-600 hover:underline text-sm mr-2"
                                  onClick={() => {
                                    setSelectedAttendanceRecord({ name: record.name, date: record.attendanceDate });
                                    setIsAttendanceEditDrawerOpen(true);
                                  }}
                                >
                                  修改
                                </button>
                                <button className="text-gray-400 text-sm cursor-not-allowed" disabled>还原</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 【模块E】分页器区域 */}
                  <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                    <div>
                      <Pagination
                        totalRecords={totalDetailRecords}
                        currentPage={detailCurrentPage}
                        pageSize={detailPageSize}
                        onPageChange={setDetailCurrentPage}
                        onPageSizeChange={setDetailPageSize}
                      />
                    </div>
                  </div>

                </div>
              </div>

              {/* 同步记录侧边栏 */}
              <SyncRecordDrawer
                isOpen={isSyncRecordDrawerOpen}
                onClose={() => setIsSyncRecordDrawerOpen(false)}
              />
            </div>
          )}
      </div>

      {/* 提前撤回��窗 */}
      <EarlyRecallModal
        isOpen={isEarlyRecallModalOpen}
        onClose={() => setIsEarlyRecallModalOpen(false)}
        onConfirm={handleEarlyRecallConfirm}
        recordName={selectedRecordData?.name}
        dispatchStartTime={selectedRecordData?.startTime}
        dispatchEndTime={selectedRecordData?.endTime}
      />

      {/* 同步考勤数据弹窗 */}
      <SyncAttendanceModal
        isOpen={isSyncAttendanceModalOpen}
        onClose={() => setIsSyncAttendanceModalOpen(false)}
        onConfirm={handleSyncAttendanceConfirm}
      />

      {/* 调度考勤汇总表 - 查询范围选择器 */}
      <DepartmentPersonSelector
        isOpen={isSummaryQueryRangeSelectorOpen}
        onClose={() => setIsSummaryQueryRangeSelectorOpen(false)}
        onConfirm={(items) => {
          setSummaryQueryRange(items);
          setIsSummaryQueryRangeSelectorOpen(false);
        }}
        title="选择查询范围"
      />

      {/* 调度考勤明细表 - 查询范围选择器 */}
      <DepartmentPersonSelector
        isOpen={isDetailQueryRangeSelectorOpen}
        onClose={() => setIsDetailQueryRangeSelectorOpen(false)}
        onConfirm={(items) => {
          setDetailQueryRange(items);
          setIsDetailQueryRangeSelectorOpen(false);
        }}
        title="选择查询范围"
      />

      {/* 调��考勤汇总表 - 历史考勤组选择器 */}
      <AttendanceGroupSelector
        isOpen={isSummaryAttendanceGroupSelectorOpen}
        onClose={() => setIsSummaryAttendanceGroupSelectorOpen(false)}
        onConfirm={(groups) => {
          setSummaryAttendanceGroups(groups);
          setIsSummaryAttendanceGroupSelectorOpen(false);
        }}
        initialSelected={summaryAttendanceGroups}
      />

      {/* 调度考勤明细表 - 历史考勤组选择器 */}
      <AttendanceGroupSelector
        isOpen={isDetailAttendanceGroupSelectorOpen}
        onClose={() => setIsDetailAttendanceGroupSelectorOpen(false)}
        onConfirm={(groups) => {
          setDetailAttendanceGroups(groups);
          setIsDetailAttendanceGroupSelectorOpen(false);
        }}
        initialSelected={detailAttendanceGroups}
      />

      {/* 考勤数据修改侧边栏 */}
      <AttendanceEditDrawer
        isOpen={isAttendanceEditDrawerOpen}
        onClose={() => setIsAttendanceEditDrawerOpen(false)}
        employeeName={selectedAttendanceRecord?.name || ''}
        attendanceDate={selectedAttendanceRecord?.date || ''}
      />
    </div>
  );
}