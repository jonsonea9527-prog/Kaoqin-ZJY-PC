import { useState } from 'react';
import { ChevronLeft, Edit3, Clock, ChevronDown, Download, FileText, AlertCircle, HelpCircle, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Pagination } from './schedule-enhanced/shared/Pagination';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { DateRangeSelector } from './shared/DateRangeSelector';

interface ColumnData {
  id?: string;
  columnName: string;
  columnType: string;
  relatedField?: string;
  isCategoryField?: string;
  aggregationMethod?: string;
}

interface DailyStatisticsReportViewProps {
  onBack: () => void;
  columns: ColumnData[];
}

export function DailyStatisticsReportView({ onBack, columns }: DailyStatisticsReportViewProps) {
  const [dateRange, setDateRange] = useState<{ from: Date; to?: Date }>({
    from: new Date(2025, 11, 1),
    to: new Date(2025, 11, 5),
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [includeResigned, setIncludeResigned] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [personnelScope, setPersonnelScope] = useState('全公司');
  const [showScopeDropdown, setShowScopeDropdown] = useState(false);
  const [showExportRecordDialog, setShowExportRecordDialog] = useState(false);
  const [showClockTime, setShowClockTime] = useState(false);
  const [showAttendanceShift, setShowAttendanceShift] = useState(false);
  const [showShiftStatisticsDialog, setShowShiftStatisticsDialog] = useState(false);
  const [shiftSearchText, setShiftSearchText] = useState('');
  const [selectedShifts, setSelectedShifts] = useState<number[]>([2, 7, 17]); // 默认选中的班次ID (0904, A1D, D1)

  // 班次数据 - 从班次管理页面获取的完整数据
  const shiftsData = [
    { id: 1, name: '0001', time: '12:05~23:57' },
    { id: 2, name: '0904', time: '08:00~17:00' },
    { id: 3, name: '0905', time: '20:00~次日08:00' },
    { id: 4, name: '789', time: '14:40~14:50' },
    { id: 5, name: 'A1C', time: '08:00~13:00 16:00~23:00' },
    { id: 6, name: 'A1甲', time: '08:00~16:00' },
    { id: 7, name: 'A1D', time: '06:00~20:00' },
    { id: 8, name: 'A2D', time: '12:00~次日06:00' },
    { id: 9, name: 'A2T', time: '08:00~17:00' },
    { id: 10, name: 'A3', time: '08:00~16:30' },
    { id: 11, name: 'B1', time: '09:00~18:00' },
    { id: 12, name: 'B2', time: '10:00~19:00' },
    { id: 13, name: 'B3', time: '11:00~20:00' },
    { id: 14, name: 'C1', time: '07:00~15:00' },
    { id: 15, name: 'C2', time: '15:00~23:00' },
    { id: 16, name: 'C3', time: '23:00~次日07:00' },
    { id: 17, name: 'D1', time: '08:30~17:30' },
    { id: 18, name: 'D2', time: '09:30~18:30' },
    { id: 19, name: 'E1', time: '06:00~14:00' },
    { id: 20, name: 'E2', time: '14:00~22:00' },
    { id: 21, name: 'E3', time: '22:00~次日06:00' },
    { id: 22, name: 'F1', time: '08:00~12:00 14:00~18:00' },
    { id: 23, name: 'F2', time: '09:00~13:00 15:00~19:00' },
    { id: 24, name: 'G1', time: '07:30~16:30' },
    { id: 25, name: 'G2', time: '16:30~次日01:30' },
  ];

  // 筛选后的班次数据 - 支持按名称和时间搜索
  const filteredShifts = shiftsData.filter(shift => 
    shift.name.toLowerCase().includes(shiftSearchText.toLowerCase()) ||
    shift.time.toLowerCase().includes(shiftSearchText.toLowerCase())
  );

  // 处理全选/取消全选
  const handleSelectAll = () => {
    if (selectedShifts.length === filteredShifts.length) {
      setSelectedShifts([]);
    } else {
      setSelectedShifts(filteredShifts.map(s => s.id));
    }
  };

  // 处理单个班次选择
  const handleShiftSelect = (shiftId: number) => {
    setSelectedShifts(prev => 
      prev.includes(shiftId) 
        ? prev.filter(id => id !== shiftId)
        : [...prev, shiftId]
    );
  };

  // 导出记录数据
  const exportRecords = [
    {
      id: 1,
      tableName: '每日统计',
      createTime: '2025-11-28',
      dateRange: '2024-11-28-2025-11-27',
      personnel: '全公司',
      status: 'success',
      supportDingTalk: false
    },
    {
      id: 2,
      tableName: '每日统计',
      createTime: '2025-11-28',
      dateRange: '2024-11-28-2025-11-27',
      personnel: '全公司',
      status: 'success',
      supportDingTalk: false
    },
    {
      id: 3,
      tableName: '加班报表',
      createTime: '2025-11-27',
      dateRange: '2025-11-01-2025-11-27',
      personnel: '全公司',
      status: 'success',
      supportDingTalk: true
    },
  ];

  // 成功图标 SVG
  const successCheckIcon = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI5IjgiIGZpbGw9IiM1MkM0MUEiLz4KPHBhdGggZD0iTTUgOEw3IDEwTDExIDYiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5jam9pbj0icm91bmQiLz4KPC9zdmc+Cg==';

  // 处理导出报表
  const handleExportReport = () => {
    // 先打开导出记录侧边栏
    setShowExportRecordDialog(true);
    
    // 然后触发文件下载
    setTimeout(() => {
      // 创建一个虚拟的下载链接
      const link = document.createElement('a');
      link.href = '#'; // 实际项目中这里应该是真实的文件URL
      link.download = '报表导出.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 100);
  };

  // 判断是否有标题列，需要使用两行表头
  const hasTitleColumn = columns.some(col => typeof col === 'object' && (col.type === 'title' || col.type === 'calendar'));
  
  // 获取所有标题列的children名称列表
  const titleColumnChildren: string[] = columns
    .filter(col => typeof col === 'object' && col.type === 'title')
    .flatMap(col => typeof col === 'object' && col.type === 'title' ? col.children : []);
  
  // 成所有实际的数据列（展开标题列的children和日历列的日期）
  const flatColumns: string[] = columns.flatMap(col => {
    if (typeof col === 'object' && col.type === 'title') {
      return col.children.length > 0 ? col.children : [];
    } else if (typeof col === 'object' && col.type === 'calendar') {
      // 日历列展开为31天
      return Array.from({ length: 31 }, (_, i) => `${col.name}-${i + 1}`);
    }
    return [col];
  });

  const tableData = [
    { 
      id: 1, 
      name: '郭杜', 
      group: '未加入考勤组', 
      dept: '技术部', 
      workNo: 'E001', 
      position: '前端工程师',
      // 日历数据：每天的考勤状态
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 2, 
      name: '纪万云', 
      group: '未加入考勤组', 
      dept: '技术部', 
      workNo: 'E002', 
      position: '后端工程师',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '缺', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '迟', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 3, 
      name: '张小竹', 
      group: '测试', 
      dept: '产品部', 
      workNo: 'E003', 
      position: '产品经理',
      calendar: {
        1: '', 2: '√', 3: '', 4: '√', 5: '√', 6: '休', 7: '休',
        8: '√', 9: '√', 10: '√', 11: '√', 12: '√', 13: '休', 14: '休',
        15: '√', 16: '√', 17: '√', 18: '√', 19: '√', 20: '休', 21: '休',
        22: '√', 23: '√', 24: '√', 25: '√', 26: '√', 27: '休', 28: '休',
        29: '√', 30: '√', 31: '√'
      }
    },
    { 
      id: 4, 
      name: '李明', 
      group: '行政组', 
      dept: '人力资源部', 
      workNo: 'E004', 
      position: 'HR专员',
      calendar: {
        1: '休', 2: '休', 3: '', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '早', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 5, 
      name: '王芳', 
      group: '销售组', 
      dept: '销售部', 
      workNo: 'E005', 
      position: '销售经理',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '迟', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '缺', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 6, 
      name: '赵强', 
      group: '测试', 
      dept: '技术部', 
      workNo: 'E006', 
      position: '测试工程师',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 7, 
      name: '刘洋', 
      group: '行政组', 
      dept: '财务部', 
      workNo: 'E007', 
      position: '会计',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '早', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 8, 
      name: '陈静', 
      group: '销售组', 
      dept: '市场部', 
      workNo: 'E008', 
      position: '市场专员',
      calendar: {
        1: '休', 2: '休', 3: '', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '迟', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 9, 
      name: '杨帆', 
      group: '未加入考勤组', 
      dept: '技术部', 
      workNo: 'E009', 
      position: 'UI设计师',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '缺', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 10, 
      name: '周敏', 
      group: '行政组', 
      dept: '行政部', 
      workNo: 'E010', 
      position: '行政助理',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 11, 
      name: '吴涛', 
      group: '测试', 
      dept: '技术部', 
      workNo: 'E011', 
      position: '运维工程师',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '早', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 12, 
      name: '郑丽', 
      group: '销售组', 
      dept: '销售部', 
      workNo: 'E012', 
      position: '销售代表',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '迟', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '缺'
      }
    },
    { 
      id: 13, 
      name: '孙伟', 
      group: '行政组', 
      dept: '法务部', 
      workNo: 'E013', 
      position: '法务专员',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 14, 
      name: '马超', 
      group: '未加入考勤组', 
      dept: '产品部', 
      workNo: 'E014', 
      position: '产品助理',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '早', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 15, 
      name: '许娜', 
      group: '销售组', 
      dept: '客服部', 
      workNo: 'E015', 
      position: '客服主管',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '迟', 19: '√', 20: '√', 21: '休',
        22: '', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 16, 
      name: '何峰', 
      group: '测试', 
      dept: '技术部', 
      workNo: 'E016', 
      position: '架构师',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 17, 
      name: '林晓', 
      group: '行政组', 
      dept: '财务部', 
      workNo: 'E017', 
      position: '出纳',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '缺', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 18, 
      name: '黄伟', 
      group: '销售组', 
      dept: '市场部', 
      workNo: 'E018', 
      position: '品牌经理',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '早', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 19, 
      name: '曹雪', 
      group: '未加入考勤组', 
      dept: '设计部', 
      workNo: 'E019', 
      position: '平面设计师',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '迟', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '√', 31: '√'
      }
    },
    { 
      id: 20, 
      name: '谢明', 
      group: '测试', 
      dept: '技术部', 
      workNo: 'E020', 
      position: '全栈工程师',
      calendar: {
        1: '休', 2: '休', 3: '√', 4: '√', 5: '√', 6: '√', 7: '休',
        8: '休', 9: '√', 10: '√', 11: '√', 12: '√', 13: '√', 14: '休',
        15: '休', 16: '√', 17: '√', 18: '√', 19: '√', 20: '√', 21: '休',
        22: '休', 23: '√', 24: '√', 25: '√', 26: '√', 27: '√', 28: '休',
        29: '休', 30: '早', 31: '√'
      }
    },
  ];

  const totalPages = 18;
  const itemsPerPage = 20;

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center justify-between gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="rounded p-1 cursor-pointer">
            <ChevronLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>报表详情</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded border border-gray-300 bg-white">
            <FileText className="w-4 h-4" />
            <span>报表说明</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded border border-gray-300 bg-white">
            <Edit3 className="w-4 h-4" />
            <span>编辑报表</span>
          </button>
        </div>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 操作栏 - 页面标准一规范：距标题栏20px，高度32px */}
        <div className="px-6 flex flex-col gap-3" style={{ marginTop: '20px', marginBottom: '13px' }}>
          <div className="space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <DateRangeSelector
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                showDatePicker={showDatePicker}
                onShowDatePickerChange={setShowDatePicker}
              />

              <Popover open={showScopeDropdown} onOpenChange={setShowScopeDropdown}>
                <PopoverTrigger asChild>
                  <button className="px-3 py-1.5 border border-gray-300 rounded text-sm bg-white hover:border-blue-500 flex items-center gap-2 min-w-[100px]">
                    <span>{personnelScope}</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-[140px] p-0" align="start">
                  <div className="py-1">
                    <button className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50" onClick={() => { setPersonnelScope('全公司'); setShowScopeDropdown(false); }}>全公司</button>
                    <button className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50" onClick={() => { setPersonnelScope('考勤组'); setShowScopeDropdown(false); }}>考勤组</button>
                    <button className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50" onClick={() => { setPersonnelScope('部门/人员'); setShowScopeDropdown(false); }}>部门/人员</button>
                    <button className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50" onClick={() => { setPersonnelScope('已离职人员'); setShowScopeDropdown(false); }}>已离职人员</button>
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 flex items-center gap-2" onClick={() => { setPersonnelScope('最近选择'); setShowScopeDropdown(false); }}>
                        <Clock className="w-4 h-4 text-gray-400" />
                        最近选择
                      </button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  checked={includeResigned} 
                  onChange={(e) => setIncludeResigned(e.target.checked)} 
                  className="w-4 h-4 rounded border-gray-300" 
                  style={{ accentColor: '#0189FF' }}
                />
                <span className="text-sm text-gray-700">包含90天内离职人员</span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div><HelpCircle className="w-4 h-4 text-gray-400" /></div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">久之前离职人员的数据,可在「人员范围 - 已离职人员」单独导出</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button className="px-4 py-1.5 text-white rounded text-sm flex items-center gap-1.5" style={{ backgroundColor: '#0189FF' }} onClick={handleExportReport}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                导出报表
              </button>
              <button className="px-4 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded text-sm" onClick={() => setShowExportRecordDialog(true)}>导出记录</button>
            </div>
          </div>
        </div>

        {/* 表格和分页器容器 */}
        <div className="px-6 pb-4">
          {/* 表格滚动容器 */}
          <div 
            className="overflow-x-auto"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#C1C1C1 #F1F1F1',
              minWidth: '1000px',
              maxWidth: '1280px'
            }}
          >
            <style>{`
              div::-webkit-scrollbar {
                height: 8px;
              }
              div::-webkit-scrollbar-track {
                background: #F1F1F1;
              }
              div::-webkit-scrollbar-thumb {
                background: #C1C1C1;
                border-radius: 4px;
              }
              div::-webkit-scrollbar-thumb:hover {
                background: #A1A1A1;
              }
            `}</style>
            <table className="border-collapse bg-white" style={{ borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB', width: 'auto' }}>
              <thead className="sticky top-0 bg-gray-50 z-10">
                {hasTitleColumn ? (
                  <>
                    {/* 第一行：显示标题列和普通列 */}
                    <tr className="border-b border-gray-200">
                      {columns.map((col, index) => {
                        if (typeof col === 'object' && col.type === 'title') {
                          const childrenCount = col.children.length || 2;
                          return (
                            <th
                              key={index}
                              colSpan={childrenCount}
                              className={`px-2 py-2 text-center text-xs text-gray-500 border-r border-gray-200 whitespace-nowrap ${index === 0 ? 'sticky left-0 z-20 bg-gray-50' : ''}`}
                              style={index === 0 ? { boxShadow: '2px 0 4px rgba(0,0,0,0.1)' } : undefined}
                            >
                              {col.name}
                            </th>
                          );
                        } else if (typeof col === 'object' && col.type === 'calendar') {
                          // 日历列：第一行显示列名称，跨31列
                          return (
                            <th
                              key={index}
                              colSpan={31}
                              className="px-2 py-2 text-center text-xs text-gray-500 border-r border-gray-200 whitespace-nowrap"
                            >
                              {col.name}
                            </th>
                          );
                        } else {
                          const colName = typeof col === 'object' ? col.name : col;
                          return (
                            <th
                              key={index}
                              rowSpan={2}
                              className={`px-2 py-2 text-left text-xs text-gray-500 border-r border-gray-200 whitespace-nowrap align-middle ${index === 0 ? 'sticky left-0 z-20 bg-gray-50' : ''}`}
                              style={index === 0 ? { boxShadow: '2px 0 4px rgba(0,0,0,0.1)' } : undefined}
                            >
                              {colName}
                            </th>
                          );
                        }
                      })}
                    </tr>
                    {/* 第二行：显示标题列的children和日历列的日期 */}
                    <tr className="border-b border-gray-200">
                      {columns.map((col, index) => {
                        if (typeof col === 'object' && col.type === 'title') {
                          if (col.children.length > 0) {
                            return col.children.map((child, childIndex) => (
                              <th
                                key={`${index}-${childIndex}`}
                                className={`px-2 py-2 text-center text-xs text-gray-500 border-r border-gray-200 whitespace-nowrap ${index === 0 && childIndex === 0 ? 'sticky left-0 z-20 bg-gray-50' : ''}`}
                                style={index === 0 && childIndex === 0 ? { boxShadow: '2px 0 4px rgba(0,0,0,0.1)', width: child === '姓名' ? '100px' : undefined } : child === '姓名' ? { width: '100px' } : undefined}
                              >
                                {child}
                              </th>
                            ));
                          } else {
                            // 空标题列，显示占位
                            return [
                              <th key={`${index}-0`} className={`px-2 py-2 text-center text-xs text-gray-500 border-r border-gray-200 whitespace-nowrap bg-gray-100 ${index === 0 ? 'sticky left-0 z-20' : ''}`} style={index === 0 ? { boxShadow: '2px 0 4px rgba(0,0,0,0.1)' } : undefined}>-</th>,
                              <th key={`${index}-1`} className="px-2 py-2 text-center text-xs text-gray-500 border-r border-gray-200 whitespace-nowrap bg-gray-100">-</th>
                            ];
                          }
                        } else if (typeof col === 'object' && col.type === 'calendar') {
                          // 日历列：第二行显示1-31日期
                          return Array.from({ length: 31 }, (_, day) => (
                            <th
                              key={`${index}-day-${day + 1}`}
                              className="px-2 py-2 text-center text-xs text-gray-500 border-r border-gray-200 whitespace-nowrap"
                              style={{ minWidth: '32px' }}
                            >
                              {day + 1}
                            </th>
                          ));
                        }
                        return null;
                      })}
                    </tr>
                  </>
                ) : (
                  <tr className="border-b border-gray-200">
                    {flatColumns.map((colName, index) => (
                      <th
                        key={index}
                        className={`px-2 py-2 text-left text-xs text-gray-500 border-r border-gray-200 whitespace-nowrap last:border-r-0 ${index === 0 ? 'sticky left-0 z-20 bg-gray-50' : ''}`}
                        style={index === 0 ? { boxShadow: '2px 0 4px rgba(0,0,0,0.1)' } : undefined}
                      >
                        {colName}
                      </th>
                    ))}
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tableData.map((row, rowIndex) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    {flatColumns.map((colName, colIndex) => {
                      // 判断是否为标题列或日历列如果是则居中对齐
                      const isTitleColumn = titleColumnChildren.includes(colName);
                      const isCalendarColumn = colName.includes('日历');
                      const textAlign = isTitleColumn || isCalendarColumn ? 'text-center' : 'text-left';
                      
                      // 为姓名列设置固定宽度
                      const isNameColumn = colName === '姓名';
                      const cellStyle = colIndex === 0 
                        ? { boxShadow: '2px 0 4px rgba(0,0,0,0.1)', width: isNameColumn ? '100px' : undefined }
                        : isNameColumn ? { width: '100px' } : undefined;
                      
                      return (
                        <td
                          key={colIndex}
                          className={`px-2 py-2 text-sm text-gray-700 border-r border-gray-100 whitespace-nowrap last:border-r-0 ${textAlign} ${colIndex === 0 ? 'sticky left-0 z-10 bg-white' : ''}`}
                          style={cellStyle}
                        >
                          {/* 根据列名显示对应数据 */}
                          {(() => {
                            if (colName === '姓名') return row.name;
                            if (colName === '考勤组') return row.group;
                            if (colName === '部门') return row.dept;
                            if (colName === '工号') return row.workNo;
                            if (colName === '职位') return row.position;
                            if (colName.includes('出勤') || colName.includes('天数') || colName.includes('次数') || colName.includes('时长')) return '-';
                            // 处理日历列的数据
                            if (colName.includes('日历') && row.calendar) {
                              const day = parseInt(colName.split('-')[1]);
                              return row.calendar[day] || '';
                            }
                            return '';
                          })()}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 标准分页器 */}
          <div className="border-t border-gray-200" style={{ marginTop: '16px' }}>
            <Pagination
              totalRecords={tableData.length}
              currentPage={currentPage}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              showRecordCount={false}
              showPageSizeSelector={true}
            />
          </div>

          {/* 底部空白区域 */}
          <div style={{ height: '100px' }}></div>
        </div>
      </div>

      {/* 导出记录侧边栏 */}
      {showExportRecordDialog && (
        <>
          {/* 背景遮罩层 */}
          <div 
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)' }}
            onClick={() => setShowExportRecordDialog(false)}
          />
          
          {/* 侧边栏 */}
          <div className="fixed right-2 top-[96px] bottom-2 w-[430px] bg-white shadow-2xl z-50 flex flex-col rounded-r-lg">
            {/* 标题栏 */}
            <div className="flex items-center justify-between px-[25px] py-[16px]">
              <h3 className="text-lg">导出记录</h3>
              <button
                onClick={() => setShowExportRecordDialog(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 内容区域 - 导出记录列表 */}
            <div className="flex-1 overflow-y-auto">
              <div>
                {exportRecords.map((record, index) => (
                  <div key={record.id} className={`px-6 py-4 ${index < exportRecords.length - 1 ? 'border-b border-gray-200' : ''}`}>
                    {/* 标题行 */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-base">{record.tableName}</div>
                      <div className="text-sm text-gray-300">{record.createTime}</div>
                    </div>
                    
                    {/* 日期范围 */}
                    <div className="text-sm text-gray-400 mb-1">
                      日期范围：{record.dateRange}
                    </div>
                    
                    {/* 人员范围 */}
                    <div className="text-sm text-gray-400 mb-3">
                      人员范围：{record.personnel}
                    </div>
                    
                    {/* 底部区域 */}
                    <div className="flex items-center justify-between">
                      {/* 状态 */}
                      <div className="flex items-center gap-1.5">
                        <img src={successCheckIcon} alt="成功" className="w-4 h-4" />
                        <span className="text-sm text-green-600">导出成功</span>
                      </div>
                      
                      {/* 下载按钮组 */}
                      <div className="flex items-center gap-3">
                        {/* 在钉钉表格中打开按钮 */}
                        <div className="relative group">
                          <button
                            className={`flex items-center gap-1 text-sm transition-colors ${
                              record.supportDingTalk 
                                ? 'text-blue-600 hover:text-blue-700' 
                                : 'text-gray-300 cursor-not-allowed'
                            }`}
                            disabled={!record.supportDingTalk}
                          >
                            <FileText className="w-4 h-4" />
                            <span>在钉钉表格中打开</span>
                          </button>
                          {!record.supportDingTalk && (
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                              暂不支持在钉钉表格打开
                            </div>
                          )}
                        </div>
                        
                        {/* 下载按钮 */}
                        <div className="relative group">
                          <button className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 transition-colors">
                            <Download className="w-4 h-4" />
                            <span>下载</span>
                          </button>
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                            将报表下载至本地
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* 班次统计弹窗 */}
      {showShiftStatisticsDialog && (
        <>
          {/* 背景遮罩层 */}
          <div 
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)' }}
            onClick={() => setShowShiftStatisticsDialog(false)}
          />
          
          {/* 弹窗 */}
          <div className="fixed left-1/2 transform -translate-x-1/2 bg-white shadow-2xl z-50 rounded" style={{ top: '150px', width: '720px' }}>
            {/* 标题栏 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-base">请选择需要统计的班次</h3>
              <button
                onClick={() => setShowShiftStatisticsDialog(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 内容区域 */}
            <div className="p-6">
              {/* 搜索和新增按钮行 */}
              <div className="flex items-center justify-between mb-2">
                {/* 搜索框 - 移到左侧 */}
                <div className="relative" style={{ width: '200px' }}>
                  <input
                    type="text"
                    value={shiftSearchText}
                    onChange={(e) => setShiftSearchText(e.target.value)}
                    placeholder="请输入班次名称"
                    className="w-full pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                  />
                  <button className="absolute right-0 top-0 h-full px-2 border-l border-gray-300 hover:bg-gray-50">
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                </div>
                
                <div className="flex items-center gap-2">
                  {/* 新增次按钮 - 移到右侧 */}
                  <button className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50">
                    新增班次
                  </button>
                </div>
              </div>

              {/* 班次表格 */}
              <div className="border-t border-gray-200 mt-2">
                <div style={{ maxHeight: '260px', overflowY: 'auto' }}>
                  <table className="w-full">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr className="border-b border-gray-200">
                        <th className="text-left text-xs text-gray-500 px-3 py-2" style={{ width: '32px' }}>
                          <input
                            type="checkbox"
                            checked={selectedShifts.length === filteredShifts.length && filteredShifts.length > 0}
                            onChange={handleSelectAll}
                            className="w-4 h-4 rounded border-gray-300"
                            style={{ accentColor: '#0189FF' }}
                          />
                        </th>
                        <th className="text-left text-xs text-gray-500 px-3 py-2" style={{ width: '144px' }}>班次名称</th>
                        <th className="text-left text-xs text-gray-500 px-3 py-2">考勤时间</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredShifts.map(shift => (
                        <tr key={shift.id} className={`border-b border-gray-100 hover:bg-gray-50 ${selectedShifts.includes(shift.id) ? 'bg-blue-50' : ''}`}>
                          <td className="px-3 py-2">
                            <input
                              type="checkbox"
                              checked={selectedShifts.includes(shift.id)}
                              onChange={() => handleShiftSelect(shift.id)}
                              className="w-4 h-4 rounded border-gray-300"
                              style={{ accentColor: '#0189FF' }}
                            />
                          </td>
                          <td className="px-3 py-2">
                            <a href="#" className="text-sm text-blue-600 hover:text-blue-700">{shift.name}</a>
                          </td>
                          <td className="px-3 py-2 text-sm text-gray-700">{shift.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 底部按钮栏 */}
            <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-200">
              <button
                onClick={() => setShowShiftStatisticsDialog(false)}
                className="px-4 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={() => {
                  // 这里可以添加确认逻辑
                  setShowShiftStatisticsDialog(false);
                }}
                className="px-4 py-1.5 text-sm text-white rounded"
                style={{ backgroundColor: '#0189FF' }}
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}