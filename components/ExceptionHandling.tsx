import { useState } from 'react';
import { Calendar, ChevronDown, AlertCircle, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar as CalendarComponent } from './ui/calendar';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';
import { Checkbox } from './ui/checkbox';
import { PersonRoleSelector, SelectedItem } from './schedule-enhanced/shared/PersonRoleSelector';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from './schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal } from './schedule-enhanced/PersonSelectorModal';
import emptyStateImage from '/assets/empty-state-box.png';

export function ExceptionHandling() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date()); // 系统当前日期
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isDateHovered, setIsDateHovered] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState('全公司');
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false);
  const [selectedExceptionStatus, setSelectedExceptionStatus] = useState('全部异常状态');
  const [showExceptionStatusDropdown, setShowExceptionStatusDropdown] = useState(false);
  const [selectedProcessResult, setSelectedProcessResult] = useState('全部处理结果');
  const [showProcessResultDropdown, setShowProcessResultDropdown] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [showProcessDialog, setShowProcessDialog] = useState(false);
  const [currentProcessRow, setCurrentProcessRow] = useState<typeof allExceptionData[0] | null>(null);
  const [processStatus, setProcessStatus] = useState('正常');
  const [processRemark, setProcessRemark] = useState('');
  const [processMinutes, setProcessMinutes] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [showPageSizeDropdown, setShowPageSizeDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showBatchProcessDialog, setShowBatchProcessDialog] = useState(false);
  const [batchProcessStatus, setBatchProcessStatus] = useState('正常');
  const [batchProcessRemark, setBatchProcessRemark] = useState('');
  const [batchProcessMinutes, setBatchProcessMinutes] = useState('');
  const [morningProcessStatus, setMorningProcessStatus] = useState('正常');
  const [morningProcessMinutes, setMorningProcessMinutes] = useState('');
  const [eveningProcessStatus, setEveningProcessStatus] = useState('正常');
  const [eveningProcessMinutes, setEveningProcessMinutes] = useState('');
  const [batchSelectedData, setBatchSelectedData] = useState<typeof allExceptionData>([]);
  const [showRevokeDialog, setShowRevokeDialog] = useState(false);
  const [currentRevokeRow, setCurrentRevokeRow] = useState<typeof allExceptionData[0] | null>(null);
  
  // 人员范围选择相关状态
  const [companySelectType, setCompanySelectType] = useState<'company' | 'attendanceGroup' | 'department' | 'resigned'>('company');
  const [includeResignedEmployees, setIncludeResignedEmployees] = useState(true);
  const [selectedDepartmentPersons, setSelectedDepartmentPersons] = useState<SelectedItem[]>([]);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [selectedResignedPersons, setSelectedResignedPersons] = useState<any[]>([]);
  const [showPersonRoleSelector, setShowPersonRoleSelector] = useState(false);
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  const [showResignedPersonSelector, setShowResignedPersonSelector] = useState(false);

  // 完整模拟数据 - 包含所有筛选条件的组合
  const [allExceptionData, setAllExceptionData] = useState([
    // 2026-02-05 的数据（今天）
    {
      id: 0,
      date: '2026-02-05',
      name: '蔡英俊',
      department: '全公司',
      attendanceGroup: '假期工作组的测试',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '下班 23:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 1,
      date: '2026-02-05',
      name: '孙成',
      department: '考勤组',
      attendanceGroup: '办公室it部门考勤组',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '下班 18:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 2,
      date: '2026-02-05',
      name: '蔡英俊',
      department: '全公司',
      attendanceGroup: '假期工作组的测试',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '上班 17:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 3,
      date: '2026-02-05',
      name: '王明',
      department: '部门/人员',
      attendanceGroup: '测试日志考勤组',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '下班 17:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 4,
      date: '2026-02-05',
      name: '吴佩琪（测试号）',
      department: '考勤组',
      attendanceGroup: '测试日志考勤组',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '下班 17:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 5,
      date: '2026-02-05',
      name: '蔡英俊',
      department: '全公司',
      attendanceGroup: '假期工作组的测试',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '下班 16:50',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 6,
      date: '2026-02-05',
      name: '孙成',
      department: '考勤组',
      attendanceGroup: '办公室it部门考勤组',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '上班 09:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 7,
      date: '2026-02-05',
      name: '王明',
      department: '部门/人员',
      attendanceGroup: '测试日志考勤组',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '上班 08:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 8,
      date: '2026-02-05',
      name: '吴佩琪（测试号）',
      department: '考勤组',
      attendanceGroup: '测试日志考勤组',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '上班 08:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 9,
      date: '2026-02-05',
      name: '蔡英俊',
      department: '全公司',
      attendanceGroup: '假期工作组的测试',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '上班 08:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 10,
      date: '2026-02-05',
      name: '赵佳宇',
      department: '考勤组',
      attendanceGroup: '佳宇测试考勤组',
      exceptionStatus: '迟到',
      processResult: '未处理',
      workTime: '上班 08:00',
      actualCheckIn: '08:15',
      processTime: '',
      processor: '',
    },
    {
      id: 11,
      date: '2026-02-05',
      name: '张艳',
      department: '部门/人员',
      attendanceGroup: '张艳考勤组',
      exceptionStatus: '严重迟到',
      processResult: '已处理',
      workTime: '上班 08:00',
      actualCheckIn: '09:30',
      processTime: '2026-02-05 10:00',
      processor: '管理员',
    },
    {
      id: 12,
      date: '2026-02-05',
      name: '李明',
      department: '全公司',
      attendanceGroup: '测试考勤组A',
      exceptionStatus: '早退',
      processResult: '未处理',
      workTime: '下班 18:00',
      actualCheckIn: '17:30',
      processTime: '',
      processor: '',
    },
    {
      id: 13,
      date: '2026-02-05',
      name: '王强',
      department: '考勤组',
      attendanceGroup: '测试考勤组B',
      exceptionStatus: '旷工迟到',
      processResult: '已处理',
      workTime: '上班 08:00',
      actualCheckIn: '10:30',
      processTime: '2026-02-05 11:00',
      processor: 'HR主管',
    },
    // 2026-02-04 的数据（昨天）
    {
      id: 14,
      date: '2026-02-04',
      name: '刘芳',
      department: '部门/人员',
      attendanceGroup: '销售部考勤组',
      exceptionStatus: '缺卡',
      processResult: '未处理',
      workTime: '上班 08:00',
      actualCheckIn: '',
      processTime: '',
      processor: '',
    },
    {
      id: 15,
      date: '2026-02-04',
      name: '陈浩',
      department: '全公司',
      attendanceGroup: '技术部考勤组',
      exceptionStatus: '迟到',
      processResult: '已处理',
      workTime: '上班 08:00',
      actualCheckIn: '08:25',
      processTime: '2026-02-04 09:00',
      processor: '部门经理',
    },
    {
      id: 16,
      date: '2026-02-04',
      name: '周杰',
      department: '考勤组',
      attendanceGroup: '行政部考勤组',
      exceptionStatus: '严重迟到',
      processResult: '未处理',
      workTime: '上班 08:00',
      actualCheckIn: '09:15',
      processTime: '',
      processor: '',
    },
    {
      id: 17,
      date: '2026-02-04',
      name: '吴静',
      department: '部门/人员',
      attendanceGroup: '财务部考勤组',
      exceptionStatus: '早退',
      processResult: '已处理',
      workTime: '下班 18:00',
      actualCheckIn: '17:15',
      processTime: '2026-02-04 18:30',
      processor: '管理员',
    },
    // 2026-02-03 的数据
    {
      id: 18,
      date: '2026-02-03',
      name: '郑伟',
      department: '全公司',
      attendanceGroup: '研发部考勤组',
      exceptionStatus: '旷工迟到',
      processResult: '未处理',
      workTime: '上班 08:00',
      actualCheckIn: '11:00',
      processTime: '',
      processor: '',
    },
    {
      id: 19,
      date: '2026-02-03',
      name: '孙丽',
      department: '考勤组',
      attendanceGroup: '市场部考勤组',
      exceptionStatus: '缺卡',
      processResult: '已处理',
      workTime: '下班 18:00',
      actualCheckIn: '',
      processTime: '2026-02-03 19:00',
      processor: 'HR主管',
    },
    {
      id: 20,
      date: '2026-02-03',
      name: '黄磊',
      department: '部门/人员',
      attendanceGroup: '运营部考勤组',
      exceptionStatus: '迟到',
      processResult: '未处理',
      workTime: '上班 08:00',
      actualCheckIn: '08:20',
      processTime: '',
      processor: '',
    },
    {
      id: 21,
      date: '2026-02-03',
      name: '赵敏',
      department: '全公司',
      attendanceGroup: '客服部考勤组',
      exceptionStatus: '严重迟到',
      processResult: '已处理',
      workTime: '上班 08:00',
      actualCheckIn: '09:45',
      processTime: '2026-02-03 10:30',
      processor: '部门经理',
    },
    // 2026-02-02 的数
    {
      id: 22,
      date: '2026-02-02',
      name: '钱多多',
      department: '考勤组',
      attendanceGroup: '总经办考勤组',
      exceptionStatus: '早退',
      processResult: '未处理',
      workTime: '下班 18:00',
      actualCheckIn: '16:45',
      processTime: '',
      processor: '',
    },
    {
      id: 23,
      date: '2026-02-02',
      name: '冯晓',
      department: '部门/人员',
      attendanceGroup: '设计部考勤组',
      exceptionStatus: '缺卡',
      processResult: '已处理',
      workTime: '上班 08:00',
      actualCheckIn: '',
      processTime: '2026-02-02 12:00',
      processor: '管理员',
    },
    {
      id: 24,
      date: '2026-02-02',
      name: '马云飞',
      department: '全公司',
      attendanceGroup: '产品部考勤组',
      exceptionStatus: '旷工迟到',
      processResult: '未处理',
      workTime: '上班 08:00',
      actualCheckIn: '10:15',
      processTime: '',
      processor: '',
    },
  ]);

  // 筛选逻辑
  const filteredData = allExceptionData.filter((item) => {
    // 日期筛选
    const itemDate = format(selectedDate, 'yyyy-MM-dd');
    if (item.date !== itemDate) return false;

    // 门筛选
    if (selectedDepartment !== '全公司' && item.department !== selectedDepartment) {
      return false;
    }

    // 异常状态筛
    if (selectedExceptionStatus !== '全部异常状态' && item.exceptionStatus !== selectedExceptionStatus) {
      return false;
    }

    // 处理结果筛选
    if (selectedProcessResult !== '全部处理结果' && item.processResult !== selectedProcessResult) {
      return false;
    }

    return true;
  });

  // 分页逻辑
  const totalPages = Math.ceil(filteredData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1); // 切换每页条数时重置到第一页
    setShowPageSizeDropdown(false);
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRows([]);
    } else {
      setSelectedRows(filteredData.map(item => item.id));
    }
    setSelectAll(!selectAll);
  };

  const handleRowSelect = (id: number) => {
    if (selectedRows.includes(id)) {
      setSelectedRows(selectedRows.filter(rowId => rowId !== id));
    } else {
      setSelectedRows([...selectedRows, id]);
    }
  };

  const handleProcess = (row: typeof allExceptionData[0]) => {
    setCurrentProcessRow(row);
    setShowProcessDialog(true);
  };

  const handleProcessSubmit = () => {
    if (currentProcessRow) {
      // 更新数据
      const now = new Date();
      const processTime = format(now, 'yyyy-MM-dd HH:mm');
      
      setAllExceptionData(prevData => 
        prevData.map(item => 
          item.id === currentProcessRow.id 
            ? { 
                ...item, 
                processResult: '已处理',
                processTime: processTime,
                processor: '赵佳宇'
              } 
            : item
        )
      );
      
      console.log(`处理 ${currentProcessRow.name} 的异常，状态: ${processStatus}, 备注: ${processRemark}`)
      
      // 显示toast提示
      toast.custom(() => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg 
            viewBox="0 0 1024 1024" 
            width="16" 
            height="16"
            style={{ flexShrink: 0 }}
          >
            <path d="M512 0C228.430769 0 0 228.430769 0 512s228.430769 512 512 512 512-228.430769 512-512S795.569231 0 512 0z m256 413.538462l-271.753846 271.753846c-7.876923 7.876923-19.692308 11.815385-31.507692 11.815384-11.815385 0-23.630769-3.938462-31.507693-11.815384l-169.353846-169.353846c-15.753846-15.753846-15.753846-47.261538 0-63.015385 15.753846-15.753846 47.261538-15.753846 63.015385 0l137.846154 137.846154 240.246153-240.246154c15.753846-15.753846 47.261538-15.753846 63.015385 0 19.692308 15.753846 19.692308 47.261538 0 63.015385z" fill="#94C86C"></path>
          </svg>
          <span style={{ fontSize: '14px', color: '#262626' }}>
            考勤异常已加入处理队列，请稍后刷新查看结果
          </span>
        </div>
      ));
    }
    setShowProcessDialog(false);
  };

  const handleBatchProcess = () => {
    if (selectedRows.length === 0) {
      // 显示带自定义图标的 toast 提示
      toast.custom(() => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg 
            viewBox="0 0 1024 1024" 
            width="16" 
            height="16"
            style={{ flexShrink: 0 }}
          >
            <path 
              d="M512 64C262.4 64 64 262.4 64 512s198.4 448 448 448 448-198.4 448-448-198.4-448-448-448z m51.2 716.8c0 32-19.2 51.2-51.2 51.2s-51.2-19.2-51.2-51.2V486.4c0-32 19.2-51.2 51.2-51.2s51.2 19.2 51.2 51.2v294.4z m25.6-486.4c0 44.8-38.4 76.8-76.8 76.8s-76.8-32-76.8-76.8 32-83.2 76.8-83.2 76.8 38.4 76.8 83.2z" 
              fill="#FAAD14"
            />
          </svg>
          <span style={{ fontSize: '14px', color: '#262626' }}>
            请勾选至少一条数据
          </span>
        </div>
      ));
      return;
    }
    
    if (selectedRows.length > 0) {
      // 获取选中的数据
      const selected = allExceptionData.filter(item => selectedRows.includes(item.id));
      setBatchSelectedData(selected);
      
      // 重置状态
      setBatchProcessStatus('正常');
      setBatchProcessMinutes('');
      setBatchProcessRemark('');
      setMorningProcessStatus('正常');
      setMorningProcessMinutes('');
      setEveningProcessStatus('正常');
      setEveningProcessMinutes('');
      
      setShowBatchProcessDialog(true);
    }
  };

  const handleBatchProcessSubmit = () => {
    // 更新数据
    const now = new Date();
    const processTime = format(now, 'yyyy-MM-dd HH:mm');
    
    setAllExceptionData(prevData => 
      prevData.map(item => {
        if (selectedRows.includes(item.id)) {
          return {
            ...item,
            processResult: '已处理',
            processTime: processTime,
            processor: '当前用户'
          };
        }
        return item;
      })
    );
    
    if (selectedRows.length === 1) {
      // 单处理逻辑
      console.log(`处理 ${batchSelectedData[0]?.name} 的异常，状态: ${batchProcessStatus}, 备注: ${batchProcessRemark}`);
    } else if (selectedRows.length > 1) {
      // 批量处理逻辑
      const morningCount = batchSelectedData.filter(item => item.workTime.includes('上班')).length;
      const eveningCount = batchSelectedData.filter(item => item.workTime.includes('下班')).length;
      console.log(`批量处理上班异常 ${morningCount} 项，状态: ${morningProcessStatus}`);
      console.log(`批量处理下班异常 ${eveningCount} 项，状态: ${eveningProcessStatus}`);
      console.log(`备注: ${batchProcessRemark}`);
    }
    
    // 清空选中状态
    setSelectedRows([]);
    setSelectAll(false);
    
    setShowBatchProcessDialog(false);
  };

  const handleRevoke = (row: typeof allExceptionData[0]) => {
    setCurrentRevokeRow(row);
    setShowRevokeDialog(true);
  };

  const handleRevokeSubmit = () => {
    if (currentRevokeRow) {
      // 更新数据
      setAllExceptionData(prevData => 
        prevData.map(item => 
          item.id === currentRevokeRow.id 
            ? { 
                ...item, 
                processResult: '未处理',
                processTime: '',
                processor: ''
              } 
            : item
        )
      );
      
      console.log(`撤销 ${currentRevokeRow.name} 的异常处理`)
      
      // 显示toast提示
      toast.custom(() => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg 
            viewBox="0 0 1024 1024" 
            width="16" 
            height="16"
            style={{ flexShrink: 0 }}
          >
            <path d="M512 0C228.430769 0 0 228.430769 0 512s228.430769 512 512 512 512-228.430769 512-512S795.569231 0 512 0z m256 413.538462l-271.753846 271.753846c-7.876923 7.876923-19.692308 11.815385-31.507692 11.815384-11.815385 0-23.630769-3.938462-31.507693-11.815384l-169.353846-169.353846c-15.753846-15.753846-15.753846-47.261538 0-63.015385 15.753846-15.753846 47.261538-15.753846 63.015385 0l137.846154 137.846154 240.246153-240.246154c15.753846-15.753846 47.261538-15.753846 63.015385 0 19.692308 15.753846 19.692308 47.261538 0 63.015385z" fill="#94C86C"></path>
          </svg>
          <span style={{ fontSize: '14px', color: '#262626' }}>
            考勤异常已加入处理队列，请稍后刷新查看结果
          </span>
        </div>
      ));
    }
    setShowRevokeDialog(false);
  };

  // 重置日期到当前日期的函数
  const handleResetDate = (e: React.MouseEvent) => {
    e.stopPropagation(); // 防止触发日期选择器
    setSelectedDate(new Date());
    setIsDateHovered(false);
  };

  // 渲染考勤组标签
  const renderAttendanceGroupTags = () => {
    const totalCount = selectedAttendanceGroups.length;
    if (totalCount > 4) {
      const displayGroups = selectedAttendanceGroups.slice(0, 4);
      const remainingCount = totalCount - 4;
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayGroups.map(group => (
            <div key={group.id} className="flex items-center rounded" style={{ backgroundColor: '#EEEFF0', padding: '2px', fontSize: '14px', height: '24px', lineHeight: '24px', gap: '4px', flexShrink: 1, minWidth: 0 }}>
              <svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 800.000000 800.000000" preserveAspectRatio="xMidYMid meet" style={{ flexShrink: 0 }}><g transform="translate(83.058541,742.239345) scale(0.081969,-0.081969)" fill="#333333" stroke="none"><path d="M3315 6580 c-461 -49 -847 -321 -1039 -731 -90 -193 -122 -355 -113 -578 6 -171 33 -288 96 -433 173 -394 507 -665 924 -748 124 -25 342 -27 472 -4 527 91 951 525 1031 1054 80 534 -195 1058 -688 1309 -208 105 -462 154 -683 131z m325 -441 c232 -58 443 -232 550 -454 69 -142 85 -212 83 -370 0 -110 -4 -143 -27 -218 -48 -161 -117 -269 -247 -390 -223 -208 -547 -275 -843 -176 -265 88 -475 309 -548 578 -17 60 -21 106 -21 216 -1 124 2 150 26 228 47 154 115 265 228 373 106 101 225 169 362 209 131 38 297 39 437 4z"/><path d="M5195 6131 c-74 -34 -125 -111 -125 -187 0 -20 19 -96 41 -168 59 -188 79 -291 86 -457 6 -154 -4 -278 -37 -430 -48 -226 -159 -468 -265 -584 -64 -69 -86 -116 -86 -180 0 -63 26 -120 72 -159 17 -15 111 -67 208 -116 270 -136 428 -248 571 -406 160 -175 279 -424 327 -687 23 -121 23 -437 0 -587 -16 -109 -13 -150 15 -205 76 -145 301 -136 378 15 43 85 64 541 35 765 -82 625 -410 1088 -1000 1410 -38 21 -71 39 -72 40 -2 1 17 36 40 78 97 168 182 436 218 681 37 254 24 543 -36 780 -48 193 -86 297 -124 340 -66 73 -163 95 -246 57z"/><path d="M3128 3730 c-631 -47 -1164 -239 -1473 -532 -160 -151 -277 -341 -326 -528 -30 -111 -33 -312 -6 -410 49 -182 176 -340 337 -419 170 -82 25 -76 1750 -76 1726 0 1612 -5 1766 75 313 162 435 513 312 894 -94 292 -344 554 -698 731 -244 123 -555 209 -895 251 -153 18 -597 26 -767 14z m587 -420 c412 -30 781 -140 1040 -308 98 -64 242 -212 283 -289 55 -105 72 -167 72 -262 0 -103 -18 -149 -77 -202 -76 -68 34 -64 -1618 -64 l-1500 0 -57 27 c-162 76 -182 297 -47 525 45 75 166 196 259 258 261 173 681 292 1120 318 132 8 396 6 525 -3z"/></g></svg>
              <span style={{ color: '#333333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{group.name}</span>
            </div>
          ))}
          <div style={{ display: 'inline-flex', alignItems: 'center', height: '24px', padding: '0 8px', backgroundColor: '#EEEFF0', borderRadius: '2px', fontSize: '14px', color: '#333333', flexShrink: 0 }}>+{remainingCount}个...</div>
        </div>
      );
    }
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedAttendanceGroups.map(group => (
          <div key={group.id} className="flex items-center rounded" style={{ backgroundColor: '#EEEFF0', padding: '2px', fontSize: '14px', height: '24px', lineHeight: '24px', gap: '4px', flexShrink: 1, minWidth: 0 }}>
            <svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 800.000000 800.000000" preserveAspectRatio="xMidYMid meet" style={{ flexShrink: 0 }}><g transform="translate(83.058541,742.239345) scale(0.081969,-0.081969)" fill="#333333" stroke="none"><path d="M3315 6580 c-461 -49 -847 -321 -1039 -731 -90 -193 -122 -355 -113 -578 6 -171 33 -288 96 -433 173 -394 507 -665 924 -748 124 -25 342 -27 472 -4 527 91 951 525 1031 1054 80 534 -195 1058 -688 1309 -208 105 -462 154 -683 131z m325 -441 c232 -58 443 -232 550 -454 69 -142 85 -212 83 -370 0 -110 -4 -143 -27 -218 -48 -161 -117 -269 -247 -390 -223 -208 -547 -275 -843 -176 -265 88 -475 309 -548 578 -17 60 -21 106 -21 216 -1 124 2 150 26 228 47 154 115 265 228 373 106 101 225 169 362 209 131 38 297 39 437 4z"/><path d="M5195 6131 c-74 -34 -125 -111 -125 -187 0 -20 19 -96 41 -168 59 -188 79 -291 86 -457 6 -154 -4 -278 -37 -430 -48 -226 -159 -468 -265 -584 -64 -69 -86 -116 -86 -180 0 -63 26 -120 72 -159 17 -15 111 -67 208 -116 270 -136 428 -248 571 -406 160 -175 279 -424 327 -687 23 -121 23 -437 0 -587 -16 -109 -13 -150 15 -205 76 -145 301 -136 378 15 43 85 64 541 35 765 -82 625 -410 1088 -1000 1410 -38 21 -71 39 -72 40 -2 1 17 36 40 78 97 168 182 436 218 681 37 254 24 543 -36 780 -48 193 -86 297 -124 340 -66 73 -163 95 -246 57z"/><path d="M3128 3730 c-631 -47 -1164 -239 -1473 -532 -160 -151 -277 -341 -326 -528 -30 -111 -33 -312 -6 -410 49 -182 176 -340 337 -419 170 -82 25 -76 1750 -76 1726 0 1612 -5 1766 75 313 162 435 513 312 894 -94 292 -344 554 -698 731 -244 123 -555 209 -895 251 -153 18 -597 26 -767 14z m587 -420 c412 -30 781 -140 1040 -308 98 -64 242 -212 283 -289 55 -105 72 -167 72 -262 0 -103 -18 -149 -77 -202 -76 -68 34 -64 -1618 -64 l-1500 0 -57 27 c-162 76 -182 297 -47 525 45 75 166 196 259 258 261 173 681 292 1120 318 132 8 396 6 525 -3z"/></g></svg>
            <span style={{ color: '#333333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{group.name}</span>
          </div>
        ))}
      </div>
    );
  };

  // 渲染部门/人员标签
  const renderDepartmentPersonTags = () => {
    const totalCount = selectedDepartmentPersons.length;
    if (totalCount > 4) {
      const displayPersons = selectedDepartmentPersons.slice(0, 4);
      const remainingCount = totalCount - 4;
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayPersons.map(person => (
            <div key={person.id} className="flex items-center rounded" style={{ backgroundColor: '#EEEFF0', padding: '2px 8px', fontSize: '14px', height: '24px', lineHeight: '24px', gap: '4px', flexShrink: 1, minWidth: 0 }}>
              {person.type === 'department' ? (<svg t="1769742971761" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}><path d="M882.377 667.32h-59.739V512c0-19.775-16.067-35.843-35.842-35.843h-250.9V356.681h59.737c19.776 0 35.843-16.068 35.843-35.843V153.57c0-19.775-16.067-35.843-35.843-35.843H428.367c-19.776 0-35.843 16.068-35.843 35.843v167.267c0 19.775 16.067 35.843 35.843 35.843h59.738v119.476h-250.9c-19.776 0-35.843 16.068-35.843 35.843v155.32h-59.739c-19.775 0-35.842 16.067-35.842 35.842V870.43c0 19.775 16.067 35.843 35.842 35.843H308.89c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371h-59.738c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.266c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371H715.11c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.267c19.775 0 35.842-16.068 35.842-35.843V703.162c0-19.775-16.067-35.843-35.842-35.843zM440.314 165.518h143.372V308.89H440.314V165.52z m-143.371 549.59v143.372H153.57V715.11h143.372z m286.743 143.372H440.314V715.11h143.372V858.48z m286.743 0H727.057V715.11H870.43V858.48z" fill="#333333"></path></svg>) : (<svg t="1768802131622" viewBox="0 0 1126 1024" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}><path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path></svg>)}
              <span style={{ color: '#333333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{person.name}</span>
            </div>
          ))}
          <div style={{ display: 'inline-flex', alignItems: 'center', height: '24px', padding: '0 8px', backgroundColor: '#EEEFF0', borderRadius: '2px', fontSize: '14px', color: '#333333', flexShrink: 0 }}>+{remainingCount}个...</div>
        </div>
      );
    }
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedDepartmentPersons.map(person => (
          <div key={person.id} className="flex items-center rounded" style={{ backgroundColor: '#EEEFF0', padding: '2px 8px', fontSize: '14px', height: '24px', lineHeight: '24px', gap: '4px', flexShrink: 1, minWidth: 0 }}>
            {person.type === 'department' ? (<svg t="1769742971761" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}><path d="M882.377 667.32h-59.739V512c0-19.775-16.067-35.843-35.842-35.843h-250.9V356.681h59.737c19.776 0 35.843-16.068 35.843-35.843V153.57c0-19.775-16.067-35.843-35.843-35.843H428.367c-19.776 0-35.843 16.068-35.843 35.843v167.267c0 19.775 16.067 35.843 35.843 35.843h59.738v119.476h-250.9c-19.776 0-35.843 16.068-35.843 35.843v155.32h-59.739c-19.775 0-35.842 16.067-35.842 35.842V870.43c0 19.775 16.067 35.843 35.842 35.843H308.89c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371h-59.738c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.266c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371H715.11c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.267c19.775 0 35.842-16.068 35.842-35.843V703.162c0-19.775-16.067-35.843-35.842-35.843zM440.314 165.518h143.372V308.89H440.314V165.52z m-143.371 549.59v143.372H153.57V715.11h143.372z m286.743 143.372H440.314V715.11h143.372V858.48z m286.743 0H727.057V715.11H870.43V858.48z" fill="#333333"></path></svg>) : (<svg t="1768802131622" viewBox="0 0 1126 1024" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}><path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path></svg>)}
            <span style={{ color: '#333333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{person.name}</span>
          </div>
        ))}
      </div>
    );
  };

  // 渲染已离职人员标签
  const renderResignedPersonTags = () => {
    const totalCount = selectedResignedPersons.length;
    if (totalCount > 4) {
      const displayPersons = selectedResignedPersons.slice(0, 4);
      const remainingCount = totalCount - 4;
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayPersons.map(person => (
            <div key={person.id} className="flex items-center rounded" style={{ backgroundColor: '#EEEFF0', padding: '2px 8px', fontSize: '14px', height: '24px', lineHeight: '24px', gap: '4px', flexShrink: 1, minWidth: 0 }}>
              <svg t="1768802131622" viewBox="0 0 1126 1024" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}><path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path></svg>
              <span style={{ color: '#333333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{person.name}</span>
            </div>
          ))}
          <div style={{ display: 'inline-flex', alignItems: 'center', height: '24px', padding: '0 8px', backgroundColor: '#EEEFF0', borderRadius: '2px', fontSize: '14px', color: '#333333', flexShrink: 0 }}>+{remainingCount}个人员</div>
        </div>
      );
    }
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedResignedPersons.map(person => (
          <div key={person.id} className="flex items-center rounded" style={{ backgroundColor: '#EEEFF0', padding: '2px 8px', fontSize: '14px', height: '24px', lineHeight: '24px', gap: '4px', flexShrink: 1, minWidth: 0 }}>
            <svg t="1768802131622" viewBox="0 0 1126 1024" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}><path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path></svg>
            <span style={{ color: '#333333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{person.name}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px，左右padding 24px */}
      <div 
        className="bg-white border-b border-gray-200 flex items-center gap-4 flex-shrink-0"
        style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}
      >
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>异常处理</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 操作栏 - 页面标准一规范：距标题栏20px，高度32px，内容区padding 20px */}
        <div className="flex items-center justify-between gap-4" style={{ marginTop: '20px', marginBottom: '13px', height: '32px', paddingLeft: '20px', paddingRight: '20px' }}>
          {/* 左侧：批量处理按钮 */}
          <div>
            <button 
              className="px-4 border border-gray-300 rounded text-sm hover:bg-gray-50 transition-colors bg-white" 
              style={{ height: '32px' }}
              onClick={handleBatchProcess}
            >
              批量处理
            </button>
          </div>

          {/* 右侧：筛选器 */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* 日期选择器 */}
            <Popover open={showDatePicker} onOpenChange={setShowDatePicker}>
              <PopoverTrigger asChild>
                <button 
                  className="flex items-center border border-gray-300 rounded px-3 bg-white cursor-pointer hover:border-blue-500 transition-colors gap-2" 
                  style={{ width: '140px', height: '32px' }}
                  onMouseEnter={() => setIsDateHovered(true)}
                  onMouseLeave={() => setIsDateHovered(false)}
                >
                  <span className="text-sm flex-1 text-left">{format(selectedDate, 'yyyy-MM-dd')}</span>
                  {isDateHovered ? (
                    <X 
                      className="w-4 h-4 text-gray-400 hover:text-gray-600" 
                      onClick={handleResetDate}
                    />
                  ) : (
                    <Calendar className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date: Date | undefined) => {
                    if (date) {
                      setSelectedDate(date);
                      setShowDatePicker(false);
                    }
                  }}
                  defaultMonth={selectedDate}
                  locale={zhCN}
                />
              </PopoverContent>
            </Popover>

            {/* 人员范围选择 */}
            <div className="flex items-center gap-2">
              <Select value={companySelectType} onValueChange={(value: any) => setCompanySelectType(value)}>
                <SelectTrigger className="bg-transparent border-gray-300" style={{ width: '120px', height: '32px' }}>
                  <SelectValue placeholder="选择范围" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="company">全公司</SelectItem>
                  <SelectItem value="attendanceGroup">考勤组</SelectItem>
                  <SelectItem value="department">部门/人员</SelectItem>
                </SelectContent>
              </Select>
              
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
              
              {/* 部门/人员：显示选择框 */}
              {companySelectType === 'department' && (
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
              )}
            </div>

            {/* 异常状态选择器 */}
            <Popover open={showExceptionStatusDropdown} onOpenChange={setShowExceptionStatusDropdown}>
              <PopoverTrigger asChild>
                <button 
                  className="flex items-center gap-2 px-3 border border-gray-300 rounded text-sm hover:border-blue-500 transition-colors bg-white" 
                  style={{ width: '140px', height: '32px' }}
                >
                  <span className="flex-1 text-left">{selectedExceptionStatus}</span>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[140px] p-0" align="start">
                <div className="py-1">
                  {['全部异常状态', '迟到', '严重迟到', '旷工迟到', '早退', '缺卡'].map((status) => (
                    <button
                      key={status}
                      className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 transition-colors"
                      onClick={() => {
                        setSelectedExceptionStatus(status);
                        setShowExceptionStatusDropdown(false);
                      }}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            {/* 处理结果选择器 */}
            <Popover open={showProcessResultDropdown} onOpenChange={setShowProcessResultDropdown}>
              <PopoverTrigger asChild>
                <button 
                  className="flex items-center gap-2 px-3 border border-gray-300 rounded text-sm hover:border-blue-500 transition-colors bg-white" 
                  style={{ width: '140px', height: '32px' }}
                >
                  <span className="flex-1 text-left">{selectedProcessResult}</span>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[140px] p-0" align="start">
                <div className="py-1">
                  {['全部处结果', '已处理', '未处理'].map((result) => (
                    <button
                      key={result}
                      className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 transition-colors"
                      onClick={() => {
                        setSelectedProcessResult(result);
                        setShowProcessResultDropdown(false);
                      }}
                    >
                      {result}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* 表格 */}
        <div className="overflow-hidden" style={{ paddingLeft: '20px', paddingRight: '20px' }}>
          <div className="overflow-x-auto">
            <table className="w-full" style={{ minWidth: '1200px' }}>
              <thead style={{ backgroundColor: '#F5F5F5' }}>
                <tr>
                  <th className="px-4 py-3 text-left" style={{ width: '50px' }}>
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 cursor-pointer"
                      style={{ accentColor: '#0189FF' }}
                      checked={selectAll}
                      onChange={handleSelectAll}
                      disabled={filteredData.length === 0}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm" style={{ color: '#171A1D99', fontWeight: 'normal' }}>名称</th>
                  <th className="px-4 py-3 text-left text-sm" style={{ color: '#171A1D99', fontWeight: 'normal', width: '250px' }}>考勤组</th>
                  <th className="px-4 py-3 text-left text-sm" style={{ color: '#171A1D99', fontWeight: 'normal' }}>异常状态</th>
                  <th className="px-4 py-3 text-left text-sm" style={{ color: '#171A1D99', fontWeight: 'normal' }}>处理结果</th>
                  <th className="px-4 py-3 text-left text-sm" style={{ color: '#171A1D99', fontWeight: 'normal' }}>上下班时间</th>
                  <th className="px-4 py-3 text-left text-sm" style={{ color: '#171A1D99', fontWeight: 'normal' }}>实际打卡时间</th>
                  <th className="px-4 py-3 text-left text-sm" style={{ color: '#171A1D99', fontWeight: 'normal' }}>处理时间</th>
                  <th className="px-4 py-3 text-left text-sm" style={{ color: '#171A1D99', fontWeight: 'normal' }}>处理人</th>
                  <th className="px-4 py-3 text-left text-sm" style={{ color: '#171A1D99', fontWeight: 'normal', width: '120px' }}>操作</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center" style={{ padding: '80px 0' }}>
                      <div className="flex flex-col items-center justify-center">
                        <img 
                          src={emptyStateImage} 
                          alt="暂无内容" 
                          style={{ width: '160px', height: '160px' }}
                        />
                        <div className="mt-4" style={{ fontSize: '14px', color: '#262626' }}>暂无内容</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((row, index) => (
                      <tr 
                        key={row.id} 
                        className="hover:bg-gray-50"
                        style={{ 
                          height: '55px',
                          borderBottom: index < paginatedData.length - 1 ? '1px solid #F0F0F0' : 'none'
                        }}
                      >
                        <td className="px-4" style={{ height: '55px' }}>
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 cursor-pointer"
                            style={{ accentColor: '#0189FF' }}
                            checked={selectedRows.includes(row.id)}
                            onChange={() => handleRowSelect(row.id)}
                          />
                        </td>
                        <td className="px-4 text-sm whitespace-nowrap" style={{ color: '#262626', height: '55px' }}>
                          {row.name}
                        </td>
                        <td className="px-4 text-sm" style={{ color: '#595959', height: '55px' }}>{row.attendanceGroup}</td>
                        <td className="px-4 text-sm" style={{ color: '#595959', height: '55px' }}>
                          {row.exceptionStatus}
                        </td>
                        <td className="px-4 text-sm" style={{ color: '#595959', height: '55px' }}>{row.processResult}</td>
                        <td className="px-4 text-sm" style={{ color: '#595959', height: '55px' }}>{row.workTime}</td>
                        <td className="px-4 text-sm" style={{ color: '#595959', height: '55px' }}>{row.actualCheckIn}</td>
                        <td className="px-4 text-sm" style={{ color: '#595959', height: '55px' }}>{row.processTime}</td>
                        <td className="px-4 text-sm" style={{ color: '#595959', height: '55px' }}>{row.processor}</td>
                        <td className="px-4" style={{ height: '55px' }}>
                          <div className="flex gap-4">
                            {row.processResult === '已处理' ? (
                              <>
                                <button className="text-sm" style={{ color: '#BFBFBF', cursor: 'not-allowed' }} disabled>处理</button>
                                <button className="text-sm hover:underline" style={{ color: '#0089FF', cursor: 'pointer' }} onClick={() => handleRevoke(row)}>撤销</button>
                              </>
                            ) : (
                              <>
                                <button className="text-sm hover:underline" style={{ color: '#0089FF' }} onClick={() => handleProcess(row)}>处理</button>
                                <button className="text-sm" style={{ color: '#BFBFBF', cursor: 'not-allowed' }} disabled>撤销</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )
                }
                  </tbody>
                </table>
              </div>

          {/* 分页器 */}
          <div className="py-4 flex items-center justify-between">
            <div className="text-sm" style={{ color: '#595959' }}>共 {filteredData.length} 项</div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button 
                className="px-3 py-1 border border-gray-300 rounded text-sm bg-white hover:bg-gray-50 transition-colors"
                style={{ color: '#BFBFBF', cursor: 'not-allowed' }}
                disabled
              >
                &lt;
              </button>
              <button 
                className="px-3 py-1 rounded text-sm text-white"
                style={{ backgroundColor: '#0089FF' }}
              >
                1
              </button>
              <button 
                className="px-3 py-1 border border-gray-300 rounded text-sm bg-white hover:bg-gray-50 transition-colors"
                style={{ color: '#BFBFBF', cursor: 'not-allowed' }}
                disabled
              >
                &gt;
              </button>
              <Popover open={showPageSizeDropdown} onOpenChange={setShowPageSizeDropdown}>
                <PopoverTrigger asChild>
                  <button className="flex items-center gap-1 text-sm ml-2 cursor-pointer hover:text-blue-500 transition-colors" style={{ color: '#595959' }}>
                    <span>{pageSize} 条/页</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-[100px] p-0" align="end">
                  <div className="py-1">
                    {[10, 20, 50, 100].map((size) => (
                      <button
                        key={size}
                        className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 transition-colors"
                        onClick={() => handlePageSizeChange(size)}
                      >
                        {size} 条/页
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        {/* 底部空白区域 */}
        <div style={{ height: '100px' }}></div>
      </div>

      {/* 处理对话框 */}
      <Dialog open={showProcessDialog} onOpenChange={setShowProcessDialog}>
        <DialogContent className="sm:max-w-[500px]" aria-describedby="process-dialog-description">
          <DialogHeader>
            <DialogTitle>异常处理</DialogTitle>
            <DialogDescription id="process-dialog-description" className="sr-only">
              修改员工打卡异常状态
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* 描述文字 */}
            <div className="text-sm" style={{ color: '#262626', fontWeight: 500 }}>
              将
              <span className="mx-1" style={{ color: '#0089FF' }}>{currentProcessRow?.name}</span>
              的
              {currentProcessRow?.workTime?.includes('下班') ? '下班' : '上班'}
              打卡异常状态
              <span className="mx-1" style={{ color: '#FAAD14' }}>{currentProcessRow?.exceptionStatus}</span>
              <span>修改为</span>
            </div>
            
            {/* 状态选择器 */}
            <div className="flex items-center gap-2">
              <Select value={processStatus} onValueChange={setProcessStatus}>
                <SelectTrigger 
                  className="border-gray-300"
                  style={{ 
                    width: '160px',
                    backgroundColor: 'transparent',
                    color: '#262626'
                  }}
                >
                  <SelectValue placeholder="选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="正常">正常</SelectItem>
                  <SelectItem value="迟到">迟到</SelectItem>
                  <SelectItem value="早退">早退</SelectItem>
                  <SelectItem value="旷工">旷工</SelectItem>
                </SelectContent>
              </Select>

              {/* 迟到/早退时显示分钟输入框 */}
              {(processStatus === '迟到' || processStatus === '早退') && (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                    style={{ 
                      width: '100px',
                      color: '#262626'
                    }}
                    placeholder=""
                    value={processMinutes}
                    onChange={(e) => {
                      // 只允许输入数字
                      const value = e.target.value.replace(/\D/g, '');
                      setProcessMinutes(value);
                    }}
                  />
                  <span className="text-sm" style={{ color: '#262626' }}>分钟</span>
                </div>
              )}
            </div>

            {/* 备注输入框 */}
            <div className="space-y-2">
              <label htmlFor="process-remark" className="text-sm" style={{ color: '#262626' }}>备注</label>
              <input
                id="process-remark"
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                placeholder="请输入处理原因(选填)"
                maxLength={30}
                value={processRemark}
                onChange={(e) => setProcessRemark(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowProcessDialog(false)}
              className="px-4"
            >
              取 消
            </Button>
            <Button 
              onClick={handleProcessSubmit}
              className="px-4"
              style={{ backgroundColor: '#0089FF' }}
            >
              确 定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 异常处理对话框（批量/单人） */}
      <Dialog open={showBatchProcessDialog} onOpenChange={setShowBatchProcessDialog}>
        <DialogContent className="sm:max-w-[500px]" aria-describedby="batch-process-dialog-description">
          <DialogHeader>
            <DialogTitle>异常处理</DialogTitle>
            <DialogDescription id="batch-process-dialog-description" className="sr-only">
              批量或单人修改员工打卡异常状态
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedRows.length === 1 ? (
              // 单个处理界面 - 与单独点击处理按钮样式一致
              <>
                {/* 描述文字 */}
                <div className="text-sm" style={{ color: '#262626', fontWeight: 500 }}>
                  将
                  <span className="mx-1" style={{ color: '#0089FF' }}>{batchSelectedData[0]?.name}</span>
                  的
                  {batchSelectedData[0]?.workTime?.includes('下班') ? '下班' : '上班'}
                  打卡异常状态
                  <span className="mx-1" style={{ color: '#FAAD14' }}>{batchSelectedData[0]?.exceptionStatus}</span>
                  <span>修改为</span>
                </div>
                
                {/* 状态选择器 */}
                <div className="flex items-center gap-2">
                  <Select value={batchProcessStatus} onValueChange={setBatchProcessStatus}>
                    <SelectTrigger 
                      className="border-gray-300"
                      style={{ 
                        width: '160px',
                        backgroundColor: 'transparent',
                        color: '#262626'
                      }}
                    >
                      <SelectValue placeholder="选择状态" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="正常">正常</SelectItem>
                      <SelectItem value="迟到">迟到</SelectItem>
                      <SelectItem value="早退">早退</SelectItem>
                      <SelectItem value="旷工">旷工</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* 迟到/早退时显示分钟输入框 */}
                  {(batchProcessStatus === '迟到' || batchProcessStatus === '早退') && (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                        style={{ 
                          width: '100px',
                          color: '#262626'
                        }}
                        placeholder=""
                        value={batchProcessMinutes}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          setBatchProcessMinutes(value);
                        }}
                      />
                      <span className="text-sm" style={{ color: '#262626' }}>分钟</span>
                    </div>
                  )}
                </div>

                {/* 备注输入框 */}
                <div className="space-y-2">
                  <label htmlFor="batch-process-remark-single" className="text-sm" style={{ color: '#262626' }}>备注</label>
                  <input
                    id="batch-process-remark-single"
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                    placeholder="请输入处理原因(选填)"
                    maxLength={30}
                    value={batchProcessRemark}
                    onChange={(e) => setBatchProcessRemark(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <>
                {/* 上班打卡异常处理 */}
                {batchSelectedData.some(item => item.workTime.includes('上班')) && (
                  <div className="space-y-2">
                    <div className="text-sm" style={{ color: '#262626', fontWeight: 500 }}>
                      将
                      <span className="mx-1" style={{ color: '#0089FF' }}>
                        {(() => {
                          const morningUsers = batchSelectedData.filter(item => item.workTime.includes('上班'));
                          const count = morningUsers.length;
                          const firstName = morningUsers[0]?.name;
                          return count === 1 ? firstName : `${firstName}等${count}人`;
                        })()}
                      </span>
                      的上班打卡异常状态
                      <span>修改为</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select value={morningProcessStatus} onValueChange={setMorningProcessStatus}>
                        <SelectTrigger 
                          className="border-gray-300"
                          style={{ 
                            width: '160px',
                            backgroundColor: 'transparent',
                            color: '#262626'
                          }}
                        >
                          <SelectValue placeholder="选择状态" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="迟到">迟到</SelectItem>
                          <SelectItem value="正常">正常</SelectItem>
                        </SelectContent>
                      </Select>

                      {/* 迟到/早退时显示分钟输入框 */}
                      {(morningProcessStatus === '迟到' || morningProcessStatus === '早退') && (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                            style={{ 
                              width: '100px',
                              color: '#262626'
                            }}
                            placeholder=""
                            value={morningProcessMinutes}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '');
                              setMorningProcessMinutes(value);
                            }}
                          />
                          <span className="text-sm" style={{ color: '#262626' }}>分钟</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 下班打卡异常处理 */}
                {batchSelectedData.some(item => item.workTime.includes('下班')) && (
                  <div className="space-y-2">
                    <div className="text-sm" style={{ color: '#262626', fontWeight: 500 }}>
                      将
                      <span className="mx-1" style={{ color: '#0089FF' }}>
                        {(() => {
                          const eveningUsers = batchSelectedData.filter(item => item.workTime.includes('下班'));
                          const count = eveningUsers.length;
                          const firstName = eveningUsers[0]?.name;
                          return count === 1 ? firstName : `${firstName}等${count}人`;
                        })()}
                      </span>
                      的下班打卡异常状态
                      <span>修改为</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select value={eveningProcessStatus} onValueChange={setEveningProcessStatus}>
                        <SelectTrigger 
                          className="border-gray-300"
                          style={{ 
                            width: '160px',
                            backgroundColor: 'transparent',
                            color: '#262626'
                          }}
                        >
                          <SelectValue placeholder="选择状态" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="迟到">迟到</SelectItem>
                          <SelectItem value="正常">正常</SelectItem>
                        </SelectContent>
                      </Select>

                      {/* 迟到/早退时显示分钟输入框 */}
                      {(eveningProcessStatus === '迟到' || eveningProcessStatus === '早退') && (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                            style={{ 
                              width: '100px',
                              color: '#262626'
                            }}
                            placeholder=""
                            value={eveningProcessMinutes}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '');
                              setEveningProcessMinutes(value);
                            }}
                          />
                          <span className="text-sm" style={{ color: '#262626' }}>分钟</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 备注输入框 */}
                <div className="space-y-2">
                  <label htmlFor="batch-process-remark-multi" className="text-sm" style={{ color: '#262626' }}>备注</label>
                  <input
                    id="batch-process-remark-multi"
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                    placeholder="请输入处理原因(选填)"
                    maxLength={30}
                    value={batchProcessRemark}
                    onChange={(e) => setBatchProcessRemark(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowBatchProcessDialog(false)}
              className="px-4"
            >
              取 消
            </Button>
            <Button 
              onClick={handleBatchProcessSubmit}
              className="px-4"
              style={{ backgroundColor: '#0089FF' }}
            >
              确 定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 撤销对话框 */}
      <Dialog open={showRevokeDialog} onOpenChange={setShowRevokeDialog}>
        <DialogContent 
          className="p-0"
          aria-describedby="revoke-dialog-description"
          style={{ 
            width: '416px',
            maxWidth: '416px',
            height: '186px',
            padding: '32px 32px 24px'
          }}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>撤销异常处理</DialogTitle>
            <DialogDescription id="revoke-dialog-description">
              撤销员工打卡异常处理结果
            </DialogDescription>
          </DialogHeader>
          <div>
            {/* 标题和描述 */}
            <div className="flex items-start gap-3 mb-6">
              <svg 
                viewBox="64 64 896 896" 
                focusable="false" 
                width="22" 
                height="22" 
                fill="#FAAD14" 
                aria-hidden="true"
                style={{ flexShrink: 0, marginTop: '2px' }}
              >
                <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"></path>
                <path d="M464 688a48 48 0 1096 0 48 48 0 10-96 0zm24-112h48c4.4 0 8-3.6 8-8V296c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8z"></path>
              </svg>
              <div className="flex-1">
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#262626', marginBottom: '8px' }}>
                  撤销异常处理结果？
                </div>
                <div style={{ fontSize: '14px', color: '#262626', lineHeight: '1.5' }}>
                  撤销异常处理结果后，当天的考勤结果将会重新计算
                </div>
              </div>
            </div>
            
            {/* 按钮组 */}
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowRevokeDialog(false)}
                className="px-4"
                style={{ 
                  borderRadius: '4px',
                  borderColor: '#D9D9D9',
                  color: '#262626'
                }}
              >
                取消
              </Button>
              <Button 
                onClick={handleRevokeSubmit}
                className="px-4"
                style={{ 
                  borderRadius: '4px',
                  backgroundColor: '#0089FF',
                  color: 'white',
                  border: 'none'
                }}
              >
                撤销
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 部门/人员选择器 */}
      {showPersonRoleSelector && (
        <PersonRoleSelector
          isOpen={showPersonRoleSelector}
          onClose={() => setShowPersonRoleSelector(false)}
          onConfirm={(selectedItems) => {
            setSelectedDepartmentPersons(selectedItems);
            setShowPersonRoleSelector(false);
          }}
          initialSelected={selectedDepartmentPersons}
          allowSelectDepartment={true}
        />
      )}

      {/* 考勤组选择器 */}
      {showAttendanceGroupSelector && (
        <AttendanceGroupSelector
          isOpen={showAttendanceGroupSelector}
          onClose={() => setShowAttendanceGroupSelector(false)}
          onConfirm={(selectedGroups) => {
            setSelectedAttendanceGroups(selectedGroups);
            setShowAttendanceGroupSelector(false);
          }}
          initialSelected={selectedAttendanceGroups}
        />
      )}

      {/* 已离职人员选择器 */}
      {showResignedPersonSelector && (
        <PersonSelectorModal
          isOpen={showResignedPersonSelector}
          onClose={() => setShowResignedPersonSelector(false)}
          onConfirm={(selectedPersons) => {
            setSelectedResignedPersons(selectedPersons);
            setShowResignedPersonSelector(false);
          }}
          title="选择已离职人员"
          mode="resigned"
        />
      )}
    </div>
  );
}