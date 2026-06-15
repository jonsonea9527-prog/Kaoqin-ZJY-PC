import { ArrowLeft, Upload, Search, Settings, X, Lock, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { useVacationPermission } from "../permissions/VacationPermissionContext";
import { Pagination } from "../shared/Pagination";
import { TableEmptyBodySpacer, TableScrollViewport } from "../shared/TableEmptyRow";
import { ExpandableSidebarButton } from "../components/ExpandableSidebarButton";
import { Search as SearchIcon, ChevronRight, ChevronDown } from "lucide-react";
import { YearPicker } from "../shared/YearPicker";
import { MonthPicker } from "../../schedule-enhanced/shared/MonthPicker";
import { SearchInput } from "../shared/SearchInput";
import { FilterSelect } from "../shared/FilterSelect";
import { DraggableColumnItem } from "../components/DraggableColumnItem";
import { toast } from "sonner@2.0.3";
import { ExportRecordsSidebar } from "../sidebars/ExportRecordsSidebar";
import { SecondarySheet } from "../shared/SecondarySheet";
import { StandardFilterBar, FilterBarButton, FilterBarSearch, FilterTag } from "../shared/StandardFilterBar";

interface LeaveStatisticsReportPageProps {
  onBack: () => void;
  showBackButton?: boolean;
}

interface LeaveTypeColumn {
  name: string;
  unit?: string;
  subColumns: string[];
}

interface EmployeeData {
  userId: string;
  name: string;
  employeeNo: string;
  employeeType: string;
  department: string;
  joinDate: string;
  firstWorkDate: string;
  leaveData: { [key: string]: number | string };
  attendanceGroup?: string;
  isResigned?: boolean;
  yearMonth?: string; // 用于按月筛选，格式如 "2025-01"
}

interface OrgNode {
  id: string;
  name: string;
  parentId: string | null;
  children?: OrgNode[];
}

interface ExportRecord {
  id: string;
  reportName: string;
  exportTime: string;
  exportScope: string;
  status: "success" | "failed";
  operator: string;
}

export function LeaveStatisticsReportPage({
  onBack,
  showBackButton = true,
}: LeaveStatisticsReportPageProps) {
  const { hasPermission, getRowDataScopeMode } = useVacationPermission();
  const canExport = hasPermission("export-statistics");

  const [searchText, setSearchText] = useState("");
  const [attendanceGroup, setAttendanceGroup] = useState("考勤组");
  const [employeeType, setEmployeeType] = useState("员工类型");
  const [timeFilter, setTimeFilter] = useState("按年");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("2026-01");
  const [includeResigned, setIncludeResigned] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showColumnSettings, setShowColumnSettings] = useState(false);
  const [hasColumnChanges, setHasColumnChanges] = useState(false);
  
  // 组织侧边栏状态
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [orgSearchText, setOrgSearchText] = useState("");
  const [selectedOrg, setSelectedOrg] = useState("root");
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["root"]));
  
  // 跟踪checkbox初始状态
  const [initialCheckboxStates, setInitialCheckboxStates] = useState<{[key: string]: boolean}>({});
  
  // 自定义列相关状态
  const [columnSearch, setColumnSearch] = useState("");

  // 导出记录相关状态
  const [isExportSidebarOpen, setIsExportSidebarOpen] = useState(false);
  const [exportRecords, setExportRecords] = useState<ExportRecord[]>([
    {
      id: "export_1",
      reportName: "假期统计报表",
      exportTime: "2025-11-24 11:22",
      exportScope: "全公司",
      status: "success",
      operator: "张三"
    },
    {
      id: "export_2",
      reportName: "假期统计报表",
      exportTime: "2025-11-24 11:21",
      exportScope: "全公司",
      status: "success",
      operator: "李四"
    },
  ]);

  // 假期类型配置
  const leaveTypes: LeaveTypeColumn[] = [
    {
      name: "产假",
      unit: "小时",
      subColumns: ["当年使用", "往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "调休假",
      unit: "小时",
      subColumns: ["当年使用", "往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "事假",
      unit: "小时",
      subColumns: ["当年使用", "往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "假期过期提醒123",
      unit: "小时",
      subColumns: ["当年使用", "往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "司庆",
      unit: "天",
      subColumns: ["当年使用", "往年余额", "当年发", "使用数量", "过期数量", "结余"]
    },
    {
      name: "司庆",
      subColumns: ["当年使用", "往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "假期过期提醒",
      unit: "天",
      subColumns: ["往年余额", "当年发放", "使用量", "过期数量", "结余"]
    },
    {
      name: "测试21111",
      subColumns: ["往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "城市配额",
      subColumns: ["往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "调休假",
      subColumns: ["往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "测试假",
      subColumns: ["往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "预支年假",
      subColumns: ["往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
    {
      name: "哺乳假",
      subColumns: ["当年使用"]
    },
    {
      name: "年假",
      unit: "小时",
      subColumns: ["当年使用", "往年余额", "当年发放", "使用数量", "过期数量", "结余"]
    },
  ];

  // 自定义列配置 - 将假期类型转换为列
  const initialColumns = [
    { key: 'userId', label: '员工UserID', visible: true, required: true },
    { key: 'name', label: '姓名', visible: true, required: true },
    { key: 'employeeNo', label: '工号', visible: true, required: false },
    { key: 'employeeType', label: '员工类型', visible: true, required: false },
    { key: 'department', label: '所属部门', visible: true, required: false },
    { key: 'joinDate', label: '入职时间', visible: true, required: false },
    { key: 'firstWorkDate', label: '首次工作时间', visible: true, required: false },
    ...leaveTypes.map((lt, index) => ({
      key: `leave_${index}`,
      label: lt.name + (lt.unit ? `(${lt.unit})` : ''),
      visible: true,
      required: false,
      leaveTypeIndex: index
    }))
  ];

  const [columns, setColumns] = useState(initialColumns);

  // 切换列的显示/隐藏
  const toggleColumn = (key: string) => {
    const newColumns = columns.map(col =>
      col.key === key && !col.required ? { ...col, visible: !col.visible } : col
    );
    setColumns(newColumns);
    setHasColumnChanges(true);
  };

  // 全选/取消全选
  const toggleAllColumns = (visible: boolean) => {
    const newColumns = columns.map(col =>
      col.required ? col : { ...col, visible }
    );
    setColumns(newColumns);
    setHasColumnChanges(true);
  };

  // 清除所有（保留必选列）
  const clearAllColumns = () => {
    const newColumns = columns.map(col =>
      col.required ? col : { ...col, visible: false }
    );
    setColumns(newColumns);
    setHasColumnChanges(true);
  };

  // 拖拽移动列
  const moveColumn = (dragIndex: number, hoverIndex: number) => {
    const newColumns = [...columns];
    const dragItem = newColumns[dragIndex];
    newColumns.splice(dragIndex, 1);
    newColumns.splice(hoverIndex, 0, dragItem);
    setColumns(newColumns);
    setHasColumnChanges(true);
  };

  // 筛选后的可选列
  const filteredAvailableColumns = columns.filter(col =>
    col.label.toLowerCase().includes(columnSearch.toLowerCase())
  );

  // 模员工数据
  const employees: EmployeeData[] = [
    {
      userId: "165404556...",
      name: "王迟迟",
      employeeNo: "2183",
      employeeType: "全职",
      department: "行政管理部门",
      joinDate: "2020-10-06",
      firstWorkDate: "2020-07-01",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 78,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 78,
        "调休假-当年使用": 0,
        "调休假-往年余额": 91,
        "调休假-当年发放": 0,
        "调休假-使用量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 91,
        "司庆-当年使用": 91,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0",
        "年假-当年使用": 0,
        "年假-往年余额": 6,
        "年假-当年发放": 0,
        "年假-使用数量": 0,
        "年假-过期数量": 6,
        "年假-结余": 0
      }
    },
    {
      userId: "084664251...",
      name: "樊蓉",
      employeeNo: "",
      employeeType: "全职",
      department: "运营管理部门",
      joinDate: "未设置",
      firstWorkDate: "未设置",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 0,
        "休假-使用数量": 0,
        "调休假-期数量": 0,
        "调休假-结余": 0,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "022443391...",
      name: "刘露露",
      employeeNo: "YM0032",
      employeeType: "全职",
      department: "人力资源中心",
      joinDate: "2015-12-28",
      firstWorkDate: "2008-06-01",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余��": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 0,
        "调休假-往年余额": 91,
        "调休假-当年发放": 26,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 0,
        "庆-当年使用": 65,
        "庆-": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "014342124...",
      name: "梁康",
      employeeNo: "YMM05",
      employeeType: "全职",
      department: "餐饮部",
      joinDate: "2007-05-01",
      firstWorkDate: "未设置",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 0,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 0,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "195954333...",
      name: "窦飘飘",
      employeeNo: "",
      employeeType: "",
      department: "店部",
      joinDate: "未设",
      firstWorkDate: "未设置",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "假-使用数量": 0,
        "产假-过期数量": 0,
        "假-结余": 0,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 0,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 0,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-发": "0",
        "庆-使用数量": "0"
      }
    },
    {
      userId: "014715543...",
      name: "梁平平",
      employeeNo: "YMM06",
      employeeType: "全职",
      department: "生鲜、运营...",
      joinDate: "2010-03-18",
      firstWorkDate: "未设置",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 0,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 0,
        "司庆-当年": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "014609193...",
      name: "樊牟牟",
      employeeNo: "YW0020",
      employeeType: "全职",
      department: "收货提货部门",
      joinDate: "2015-10-23",
      firstWorkDate: "未设置",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-期数": 0,
        "产假-结余": 70,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 0,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 0,
        "司庆-使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "026621282...",
      name: "尹双玲",
      employeeNo: "",
      employeeType: "",
      department: "收货提货部门",
      joinDate: "未设置",
      firstWorkDate: "2009-06-14",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 0,
        "调休-用": 0,
        "休假-过期数量": 0,
        "调休假-结余": 0,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "125424528...",
      name: "王",
      employeeNo: "",
      employeeType: "全职",
      department: "运营部",
      joinDate: "2013-12-05",
      firstWorkDate: "未设置",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 0,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 0,
        "司庆-当年使用": 0,
        "司庆-往年额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "194953423...",
      name: "黄玲玲",
      employeeNo: "",
      employeeType: "全职",
      department: "网店部",
      joinDate: "2009-03-31",
      firstWorkDate: "未设置",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 73,
        "产假-使用数量": 3,
        "产假-过期数量": 3,
        "产假-结余": 67,
        "调休假-当年使用": 0,
        "调休���-往年余额": 0,
        "调休假-当年发放": 0,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 0,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "103342567...",
      name: "张明",
      employeeNo: "YW0031",
      employeeType: "全职",
      department: "技术开发部",
      joinDate: "2018-05-12",
      firstWorkDate: "2018-05-12",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 2,
        "调休假-往年余额": 5,
        "调休假-当年发放": 10,
        "调休假-使用数量": 2,
        "调休假-过期数量": 0,
        "调休假-结余": 13,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "104553678...",
      name: "李芳",
      employeeNo: "YW0032",
      employeeType: "全职",
      department: "财务部",
      joinDate: "2019-03-20",
      firstWorkDate: "2019-03-20",
      leaveData: {
        "产假-当年使用": 15,
        "产假-往年余额": 0,
        "产假-当年发放": 78,
        "产假-使用数量": 15,
        "产假-过期数量": 0,
        "产假-结余": 63,
        "调休假-当年使用": 1,
        "调休假-往年余额": 3,
        "调休假-当年发放": 8,
        "调休假-使用数量": 1,
        "调休假-过期数量": 0,
        "调休假-结余": 10,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "105664789...",
      name: "赵强",
      employeeNo: "YW0033",
      employeeType: "兼职",
      department: "市场部",
      joinDate: "2020-07-15",
      firstWorkDate: "2020-07-15",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 5,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 5,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "106775890...",
      name: "孙丽",
      employeeNo: "YM0034",
      employeeType: "全职",
      department: "人力资源中心",
      joinDate: "2017-11-08",
      firstWorkDate: "2017-11-08",
      leaveData: {
        "产假-当年使用": 5,
        "产假-往年余额": 10,
        "产假-当年发放": 78,
        "产假-使用数量": 5,
        "产假-过期数量": 2,
        "产假-结余": 81,
        "调休假-当年使用": 3,
        "调休假-往年余额": 12,
        "调休假-当年发放": 15,
        "调休假-使用数量": 3,
        "调休假-过期数量": 1,
        "调休假-结余": 23,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "107886901...",
      name: "周涛",
      employeeNo: "YW0035",
      employeeType: "全职",
      department: "运营管理部门",
      joinDate: "2016-04-25",
      firstWorkDate: "2016-04-25",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 4,
        "调休假-往年余额": 20,
        "调休假-当年发放": 18,
        "调休假-使用数量": 4,
        "调休假-过期数量": 0,
        "调休假-结余": 34,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "108997012...",
      name: "吴敏",
      employeeNo: "YM0036",
      employeeType: "实习",
      department: "行政管理部门",
      joinDate: "2023-09-01",
      firstWorkDate: "2023-09-01",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 3,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 3,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "109108123...",
      name: "郑杰",
      employeeNo: "YW0037",
      employeeType: "全职",
      department: "餐饮部",
      joinDate: "2015-02-14",
      firstWorkDate: "2015-02-14",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 6,
        "调休假-往年余额": 25,
        "调休假-当年发放": 20,
        "调休假-使用数量": 6,
        "调休假-过期数量": 3,
        "调休假-结余": 36,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "110219234...",
      name: "何静",
      employeeNo: "YM0038",
      employeeType: "劳务派遣",
      department: "网店部",
      joinDate: "2021-06-30",
      firstWorkDate: "2021-06-30",
      leaveData: {
        "产假-当年使用": 8,
        "产假-往年余额": 0,
        "产假-当年发放": 78,
        "产假-使用数量": 8,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 2,
        "调休假-往年余额": 8,
        "调休假-当年发放": 12,
        "调休假-使用数量": 2,
        "调休假-过期数量": 0,
        "调休假-结余": 18,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "111330345...",
      name: "许鹏",
      employeeNo: "YW0039",
      employeeType: "全职",
      department: "生鲜、运营部...",
      joinDate: "2014-10-18",
      firstWorkDate: "2014-10-18",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 5,
        "调休假-往年余额": 30,
        "调休假-当年发放": 22,
        "调休假-使用数量": 5,
        "调休假-过期数量": 2,
        "调休假-结余": 45,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "112441456...",
      name: "林莉",
      employeeNo: "YM0040",
      employeeType: "退休返聘",
      department: "收货提货部门",
      joinDate: "2022-01-10",
      firstWorkDate: "2005-03-15",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 1,
        "调休假-往年余额": 5,
        "调休假-当年发放": 8,
        "调休假-使用数量": 1,
        "调休假-过期数量": 0,
        "调休假-结余": 12,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "113552567...",
      name: "韩磊",
      employeeNo: "YW0041",
      employeeType: "全职",
      department: "技术开发部",
      joinDate: "2019-08-22",
      firstWorkDate: "2019-08-22",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 3,
        "调休假-往年余额": 15,
        "调休假-当年发放": 16,
        "调休假-使用数量": 3,
        "调休假-过期数量": 1,
        "调休假-结余": 27,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "114663678...",
      name: "邓雪",
      employeeNo: "YM0042",
      employeeType: "全职",
      department: "财务部",
      joinDate: "2018-12-05",
      firstWorkDate: "2018-12-05",
      leaveData: {
        "产假-当年使用": 12,
        "产假-往年余额": 5,
        "产假-当年发放": 78,
        "产假-使用数量": 12,
        "产假-过期数量": 0,
        "产假-结余": 71,
        "调休假-当年使用": 2,
        "调休假-往年余额": 10,
        "调休假-当年发放": 14,
        "调休假-使用数量": 2,
        "调休假-过期数量": 0,
        "调休假-结余": 22,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "115774789...",
      name: "曹刚",
      employeeNo: "YW0043",
      employeeType: "全职",
      department: "市场部",
      joinDate: "2017-05-30",
      firstWorkDate: "2017-05-30",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 4,
        "调休假-往年余额": 18,
        "调休假-当年发放": 17,
        "调休假-使用数量": 4,
        "调休假-过期数量": 1,
        "调休假-结余": 30,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "116885890...",
      name: "彭娜",
      employeeNo: "YM0044",
      employeeType: "劳务外包",
      department: "运营部",
      joinDate: "2022-03-18",
      firstWorkDate: "2022-03-18",
      leaveData: {
        "产假-当年使用": 3,
        "产假-往年余额": 0,
        "产假-当年发放": 78,
        "产假-使用数量": 3,
        "产假-过期数量": 0,
        "产假-结余": 75,
        "调休假-当年使用": 1,
        "调休假-往年余额": 4,
        "调休假-当年发放": 9,
        "调休假-使用数量": 1,
        "调休假-过期数量": 0,
        "调休假-结余": 12,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "117996901...",
      name: "马超",
      employeeNo: "YW0045",
      employeeType: "全职",
      department: "人力资源中心",
      joinDate: "2016-09-12",
      firstWorkDate: "2016-09-12",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 5,
        "调休假-往年余额": 22,
        "调休假-当年发放": 19,
        "调休假-使用数量": 5,
        "调休假-过期数量": 2,
        "调休假-结余": 34,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "118107012...",
      name: "石慧",
      employeeNo: "YM0046",
      employeeType: "全职",
      department: "行政管理部门",
      joinDate: "2020-02-28",
      firstWorkDate: "2020-02-28",
      leaveData: {
        "产假-当年使用": 7,
        "产假-往年余额": 3,
        "产假-当年发��": 78,
        "产假-使用数量": 7,
        "产假-过期数量": 0,
        "产假-结余": 74,
        "调休假-当年使用": 2,
        "调休假-往年余额": 9,
        "调休假-当年发放": 11,
        "调休假-使用数量": 2,
        "调休假-过期数量": 0,
        "调休假-结余": 18,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "119218123...",
      name: "董军",
      employeeNo: "YW0047",
      employeeType: "兼职",
      department: "餐饮部",
      joinDate: "2023-04-10",
      firstWorkDate: "2023-04-10",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 4,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 4,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "120329234...",
      name: "余婷",
      employeeNo: "YM0048",
      employeeType: "全职",
      department: "网店部",
      joinDate: "2019-11-25",
      firstWorkDate: "2019-11-25",
      leaveData: {
        "产假-当年使用": 10,
        "产假-往年余额": 0,
        "产假-当年发放": 78,
        "产假-使用数量": 10,
        "产假-过期数量": 1,
        "产假-结余": 67,
        "调休假-当年使用": 3,
        "调休假-往年余额": 13,
        "��休假-当年发放": 15,
        "调休假-使用数量": 3,
        "调休假-过期数量": 1,
        "调休假-结余": 24,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "121440345...",
      name: "顾伟",
      employeeNo: "YW0049",
      employeeType: "全职",
      department: "生鲜、运营部...",
      joinDate: "2015-07-08",
      firstWorkDate: "2015-07-08",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 6,
        "调休假-往年余额": 28,
        "调休假-当年发放": 21,
        "调休假-使用数量": 6,
        "调休假-过期数量": 3,
        "调休假-结余": 40,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "122551456...",
      name: "崔霞",
      employeeNo: "YM0050",
      employeeType: "实习",
      department: "收货提货部门",
      joinDate: "2024-01-15",
      firstWorkDate: "2024-01-15",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 2,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 2,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "123662567...",
      name: "田亮",
      employeeNo: "YW0051",
      employeeType: "全职",
      department: "技术开发部",
      joinDate: "2018-06-20",
      firstWorkDate: "2018-06-20",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 4,
        "调休假-往年余额": 16,
        "调休假-当年发放": 17,
        "调休假-使用数量": 4,
        "调休假-过期数量": 1,
        "调休假-结余": 28,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "124773678...",
      name: "汪艳",
      employeeNo: "YM0052",
      employeeType: "劳务派遣",
      department: "财务部",
      joinDate: "2021-08-30",
      firstWorkDate: "2021-08-30",
      leaveData: {
        "产假-当年使用": 6,
        "产假-往年余额": 0,
        "产假-当年发放": 78,
        "产假-使用数量": 6,
        "产假-过期数量": 0,
        "产假-结余": 72,
        "调休假-当年使用": 2,
        "调休假-往年余额": 7,
        "调休假-当年发放": 10,
        "调休假-使用数量": 2,
        "调休假-过期数量": 0,
        "调休假-结余": 15,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "125884789...",
      name: "蒋辉",
      employeeNo: "YW0053",
      employeeType: "全职",
      department: "市场部",
      joinDate: "2017-10-12",
      firstWorkDate: "2017-10-12",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 5,
        "调休假-往年余额": 20,
        "调休假-当年发放": 18,
        "调休假-使用数量": 5,
        "调休假-过期数量": 2,
        "调休假-结余": 31,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "126995890...",
      name: "龚琳",
      employeeNo: "YM0054",
      employeeType: "退休返聘",
      department: "运营部",
      joinDate: "2023-02-20",
      firstWorkDate: "2007-04-10",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 1,
        "调休假-往年余额": 6,
        "调休假-当年发放": 7,
        "调休假-使用数量": 1,
        "调休假-过期数量": 0,
        "调休假-结余": 12,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "127106901...",
      name: "卢强",
      employeeNo: "YW0055",
      employeeType: "全职",
      department: "人力资源中心",
      joinDate: "2016-12-05",
      firstWorkDate: "2016-12-05",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 6,
        "调休假-往年余额": 24,
        "调休假-当年发放": 20,
        "调休假-使用数量": 6,
        "调休假-过期数量": 2,
        "调休假-结余": 36,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "128217012...",
      name: "叶秀",
      employeeNo: "YM0056",
      employeeType: "劳务外包",
      department: "行政管理部门",
      joinDate: "2022-05-18",
      firstWorkDate: "2022-05-18",
      leaveData: {
        "产假-当年使用": 4,
        "产假-往年余额": 0,
        "产假-当年发放": 78,
        "产假-使用数量": 4,
        "产假-过期数量": 0,
        "产假-结余": 74,
        "调休假-当年使用": 1,
        "调休假-往年余额": 5,
        "调休假-当年发放": 8,
        "调休假-使用数量": 1,
        "调休假-过期数量": 0,
        "调休假-结余": 12,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "129328123...",
      name: "谢涛",
      employeeNo: "YW0057",
      employeeType: "全职",
      department: "餐饮部",
      joinDate: "2015-03-22",
      firstWorkDate: "2015-03-22",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 7,
        "调休假-往年余额": 29,
        "调休假-当年发放": 22,
        "调休假-使用数量": 7,
        "调休假-过期数量": 3,
        "调休假-结余": 41,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "130439234...",
      name: "应丽",
      employeeNo: "YM0058",
      employeeType: "全职",
      department: "网店部",
      joinDate: "2019-07-10",
      firstWorkDate: "2019-07-10",
      leaveData: {
        "产假-当年使用": 9,
        "产假-往年余额": 2,
        "产假-当年发放": 78,
        "产假-使用数量": 9,
        "产假-过期数量": 0,
        "产假-结余": 71,
        "调休假-当年使用": 3,
        "调休假-往年余额": 11,
        "调休假-当年发放": 13,
        "调休假-使用数量": 3,
        "调休假-过期数量": 1,
        "调休假-结余": 20,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "131550345...",
      name: "柳峰",
      employeeNo: "YW0059",
      employeeType: "兼职",
      department: "生鲜、运营部...",
      joinDate: "2023-06-01",
      firstWorkDate: "2023-06-01",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 3,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 3,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "132661456...",
      name: "鲍娜",
      employeeNo: "YM0060",
      employeeType: "全职",
      department: "收货提货部门",
      joinDate: "2018-09-15",
      firstWorkDate: "2018-09-15",
      leaveData: {
        "产假-当年使用": 11,
        "产假-往年余额": 4,
        "产假-当年发放": 78,
        "产假-使用数量": 11,
        "产假-过期数量": 1,
        "产假-结余": 70,
        "调休假-当年使用": 4,
        "调休假-往年余额": 14,
        "调休假-当年发放": 16,
        "调休假-使用数量": 4,
        "调休假-过期数量": 1,
        "调休假-结余": 25,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "133772567...",
      name: "史浩",
      employeeNo: "YW0061",
      employeeType: "全职",
      department: "技术开发部",
      joinDate: "2017-04-25",
      firstWorkDate: "2017-04-25",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 5,
        "调休假-往年余额": 19,
        "调休假-当年发放": 18,
        "调休假-使用数量": 5,
        "调休假-过期数量": 1,
        "调休假-结余": 31,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "134883678...",
      name: "康芳",
      employeeNo: "YM0062",
      employeeType: "实习",
      department: "财务部",
      joinDate: "2024-03-01",
      firstWorkDate: "2024-03-01",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 2,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 2,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "135994789...",
      name: "凌杰",
      employeeNo: "YW0063",
      employeeType: "劳务派遣",
      department: "市场部",
      joinDate: "2021-11-20",
      firstWorkDate: "2021-11-20",
      leaveData: {
        "产假-当年使用": 5,
        "产假-往年余额": 0,
        "产假-当年发放": 78,
        "产假-使用数量": 5,
        "产假-过期数量": 0,
        "产假-结余": 73,
        "调休假-当年使用": 2,
        "调休假-往年余额": 8,
        "调休假-当年发放": 11,
        "调休假-使用数量": 2,
        "调休假-过期数量": 0,
        "调休假-结余": 17,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "136105890...",
      name: "滕红",
      employeeNo: "YM0064",
      employeeType: "全职",
      department: "运营部",
      joinDate: "2016-08-08",
      firstWorkDate: "2016-08-08",
      leaveData: {
        "产假-当年使用": 8,
        "产假-往年余额": 6,
        "产假-当年发放": 78,
        "产假-使用数量": 8,
        "产假-过期数量": 1,
        "产假-结余": 75,
        "调休假-当年使用": 6,
        "调休假-往年余额": 21,
        "调休假-当年发放": 19,
        "调休假-使用数量": 6,
        "调休假-过期数量": 2,
        "调休假-结余": 32,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "137216901...",
      name: "殷磊",
      employeeNo: "YW0065",
      employeeType: "全职",
      department: "人力资源中心",
      joinDate: "2015-11-18",
      firstWorkDate: "2015-11-18",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 7,
        "调休假-往年余额": 27,
        "调休假-当年发放": 21,
        "调休假-使用数量": 7,
        "调休假-过期数量": 3,
        "调休假-结余": 38,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "138327012...",
      name: "宫静",
      employeeNo: "YM0066",
      employeeType: "退休返聘",
      department: "行政管理部门",
      joinDate: "2023-07-01",
      firstWorkDate: "2006-02-20",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 1,
        "调休假-往年余额": 4,
        "调休假-当年发放": 6,
        "调休假-使用数量": 1,
        "调休假-过期数量": 0,
        "调休假-结余": 9,
        "司��-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "139438123...",
      name: "奚伟",
      employeeNo: "YW0067",
      employeeType: "劳务外包",
      department: "餐饮部",
      joinDate: "2022-09-10",
      firstWorkDate: "2022-09-10",
      leaveData: {
        "产假-当年使用": 3,
        "产假-往年余额": 0,
        "产假-当年发放": 78,
        "产假-使用数量": 3,
        "产假-过期数量": 0,
        "产假-结余": 75,
        "调休假-当年使用": 1,
        "调休假-往年余额": 3,
        "调休假-当年发放": 7,
        "调休假-使用数量": 1,
        "调休假-过期数量": 0,
        "调休假-结余": 9,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": "0",
        "司庆-使用数量": "0"
      }
    },
    {
      userId: "140549234...",
      name: "闵艳",
      employeeNo: "YM0068",
      employeeType: "全职",
      department: "网店部",
      joinDate: "2018-01-28",
      firstWorkDate: "2018-01-28",
      leaveData: {
        "产假-当年使用": 13,
        "产假-往年余额": 7,
        "产假-当年发放": 78,
        "产假-使用数量": 13,
        "产假-过期数量": 2,
        "产假-结余": 70,
        "调休假-当年使用": 4,
        "调休假-往年余额": 17,
        "调休假-当年发放": 17,
        "调休假-使用数量": 4,
        "调休假-过期数量": 1,
        "调休假-结余": 29,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": 0,
        "司庆-使用数量": 0
      }
    },
    // 新增额外员工数据用于测试筛选功能
    {
      userId: "200001001...",
      name: "张伟",
      employeeNo: "TH001",
      employeeType: "全职",
      department: "总部研发中心",
      joinDate: "2024-01-15",
      firstWorkDate: "2024-01-15",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 8,
        "调休假-往年余额": 0,
        "调休假-当年发放": 20,
        "调休假-使用数量": 8,
        "调休假-过期数量": 0,
        "调休假-结余": 12,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": 0,
        "司庆-使用数量": 0
      }
    },
    {
      userId: "200001002...",
      name: "李娜",
      employeeNo: "FB001",
      employeeType: "兼职",
      department: "分部运营部",
      joinDate: "2024-06-01",
      firstWorkDate: "2024-06-01",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 2,
        "调休假-往年余额": 0,
        "调休假-当年发放": 8,
        "调休假-使用数量": 2,
        "调休假-过期数量": 0,
        "调休假-结余": 6,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": 0,
        "司庆-使用数量": 0
      }
    },
    {
      userId: "200001003...",
      name: "王强",
      employeeNo: "YF001",
      employeeType: "全职",
      department: "研发部",
      joinDate: "2023-03-10",
      firstWorkDate: "2023-03-10",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 70,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 70,
        "调休假-当年使用": 12,
        "调休假-往年余额": 15,
        "调休假-当年发放": 18,
        "调休假-使用数量": 12,
        "调休假-过期数量": 2,
        "调休假-结余": 19,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": 0,
        "司庆-使用数量": 0
      }
    },
    {
      userId: "200001004...",
      name: "赵敏",
      employeeNo: "SX001",
      employeeType: "实习",
      department: "市场部",
      joinDate: "2024-09-01",
      firstWorkDate: "2024-09-01",
      leaveData: {
        "产假-当年使用": 0,
        "产假-往年余额": 0,
        "产假-当年发放": 0,
        "产假-使用数量": 0,
        "产假-过期数量": 0,
        "产假-结余": 0,
        "调休假-当年使用": 0,
        "调休假-往年余额": 0,
        "调休假-当年发放": 3,
        "调休假-使用数量": 0,
        "调休假-过期数量": 0,
        "调休假-结余": 3,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": 0,
        "司庆-使用数量": 0
      }
    },
    {
      userId: "200001005...",
      name: "孙丽华",
      employeeNo: "",
      employeeType: "",
      department: "财务部",
      joinDate: "2022-11-20",
      firstWorkDate: "2022-11-20",
      leaveData: {
        "产假-当年使用": 5,
        "产假-往年余额": 8,
        "产假-当年发放": 78,
        "产假-使用数量": 5,
        "产假-过期数量": 0,
        "产假-结余": 81,
        "调休假-当年使用": 6,
        "调休假-往年余额": 10,
        "调休假-当年发放": 15,
        "调休假-使用数量": 6,
        "调休假-过期数量": 1,
        "调休假-结余": 18,
        "司庆-当年使用": 0,
        "司庆-往年余额": 0,
        "司庆-当年发放": 0,
        "司庆-使用数量": 0
      }
    },
  ];

  // 考勤组选项
  const attendanceGroups = ["总部考勤组", "分部考勤组A", "分部考勤组B", "研发考勤组", "无考勤组"];
  
  // 为员工数据增强筛选字段
  const enhancedEmployees: EmployeeData[] = employees.map((emp, index) => {
    // 根据索引分配不同的考勤组
    let attendanceGroup: string | undefined;
    if (index % 5 === 0) attendanceGroup = "总部考勤组";
    else if (index % 5 === 1) attendanceGroup = "分部考勤组A";
    else if (index % 5 === 2) attendanceGroup = "分部考勤组B";
    else if (index % 5 === 3) attendanceGroup = "研发考勤组";
    else attendanceGroup = undefined; // 无考勤组
    
    // 根据索引设置离职状态（每10个员工中有1个离职）
    const isResigned = index % 10 === 9;
    
    // 设置年月（集中在2025-12到2026-05范围内，共6个月）
    const months = ["2025-12", "2026-01", "2026-02", "2026-03", "2026-04", "2026-05"];
    const yearMonth = months[index % 6];
    
    return {
      ...emp,
      attendanceGroup,
      isResigned,
      yearMonth
    };
  });

  // 数据筛选逻辑：根据搜索条件、部门、员工类型等过滤数据
  const filteredEmployees = enhancedEmployees.filter((employee) => {
    if (getRowDataScopeMode("leave-statistics", employee.department) === "hide") {
      return false;
    }

    // 搜索文本筛选（匹配姓名、工号、UserID）
    if (searchText && searchText.trim() !== "") {
      const search = searchText.toLowerCase();
      const matchesSearch = 
        employee.name.toLowerCase().includes(search) ||
        employee.employeeNo.toLowerCase().includes(search) ||
        employee.userId.toLowerCase().includes(search);
      if (!matchesSearch) return false;
    }

    // 员工类型筛选
    if (employeeType && employeeType !== "员工类型") {
      if (employeeType === "无类型" && employee.employeeType !== "") {
        return false;
      } else if (employeeType !== "无类型" && employee.employeeType !== employeeType) {
        return false;
      }
    }

    // 考勤组筛选
    if (attendanceGroup && attendanceGroup !== "考勤组") {
      if (attendanceGroup === "无考勤组" && employee.attendanceGroup) {
        return false;
      } else if (attendanceGroup !== "无考勤组" && employee.attendanceGroup !== attendanceGroup) {
        return false;
      }
    }

    // 离职员工筛选
    if (!includeResigned && employee.isResigned) {
      return false;
    }

    // 时间筛选
    if (employee.yearMonth) {
      if (timeFilter === "按年") {
        // 按年筛选：匹配年份
        const employeeYear = employee.yearMonth.split("-")[0];
        if (employeeYear !== selectedYear) {
          return false;
        }
      } else if (timeFilter === "按月") {
        // 按月筛选：使用selectedMonth进行匹配
        // selectedMonth格式可能是 "2025-01-01" 或 "2025-01"
        const filterYearMonth = selectedMonth.substring(0, 7); // 取前7位 "2025-01"
        if (employee.yearMonth !== filterYearMonth) {
          return false;
        }
      }
    }

    return true;
  });

  const totalRecords = filteredEmployees.length;
  const totalPages = Math.ceil(totalRecords / pageSize);

  const visibleTableColCount = columns
    .filter((col) => col.visible)
    .reduce((sum, col) => {
      if (col.leaveTypeIndex !== undefined) {
        return sum + leaveTypes[col.leaveTypeIndex].subColumns.length;
      }
      return sum + 1;
    }, 0);

  // 数据分页逻辑：根据当前页码和每页条数切片数据
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedEmployees = filteredEmployees.slice(startIndex, endIndex);

  // 获取激活的筛选条件
  const activeFilters: Array<{ key: string; label: string; value: string }> = [];
  if (employeeType && employeeType !== "员工类型") {
    activeFilters.push({ key: "employeeType", label: "员工类型", value: employeeType });
  }
  if (attendanceGroup && attendanceGroup !== "考勤组") {
    activeFilters.push({ key: "attendanceGroup", label: "考勤组", value: attendanceGroup });
  }

  // 重置单个筛选条件
  const removeFilter = (key: string) => {
    if (key === "employeeType") {
      setEmployeeType("员工类型");
    } else if (key === "attendanceGroup") {
      setAttendanceGroup("考勤组");
    }
    setCurrentPage(1);
  };

  // 重置所有筛选条件
  const resetAllFilters = () => {
    setEmployeeType("员工类型");
    setAttendanceGroup("考勤组");
    setCurrentPage(1);
  };

  // 完整的组织架构数据（来自假期余额页面，更全面的企业组织结构）
  const organizationData: OrgNode[] = [
    // 第一层：根节点
    { id: "root", name: "得尔夫集团", parentId: null },
    
    // 第二层：高层管理
    { id: "ceo", name: "事长", parentId: "root" },
    { id: "president", name: "总裁", parentId: "root" },
    { id: "strategy", name: "战略决策委员会", parentId: "root" },
    { id: "president-office", name: "总裁办", parentId: "root" },
    
    // 第二层：主要部门（含子部门）
    { id: "finance", name: "财管理中心", parentId: "root" },
    { id: "finance-gm", name: "理", parentId: "finance" },
    { id: "finance-fund", name: "资金部", parentId: "finance" },
    { id: "finance-accounting", name: "会计部", parentId: "finance" },
    { id: "finance-financing", name: "融资部", parentId: "finance" },
    { id: "finance-tax", name: "税务部", parentId: "finance" },
    { id: "finance-audit", name: "审计部", parentId: "finance" },
    
    { id: "hr", name: "人力资源中心", parentId: "root" },
    { id: "hr-recruit", name: "招聘配置部", parentId: "hr" },
    { id: "hr-employee", name: "员工关系部", parentId: "hr" },
    { id: "hr-compensation", name: "薪酬效部", parentId: "hr" },
    
    { id: "admin", name: "行政管理中心", parentId: "root" },
    { id: "admin-management", name: "行政管理部", parentId: "admin" },
    { id: "admin-innovation", name: "科创管理部", parentId: "admin" },
    { id: "admin-vehicle", name: "车辆管理部", parentId: "admin" },
    
    { id: "data", name: "数据管理中心", parentId: "root" },
    { id: "data-analytics", name: "数分部", parentId: "data" },
    
    { id: "platform", name: "平台管理中心", parentId: "root" },
    { id: "platform-ops", name: "平台运营部", parentId: "platform" },
    
    // 第二层：业务部门（无子部）
    { id: "sales", name: "全营销中心", parentId: "root" },
    { id: "business", name: "商务事业", parentId: "root" },
    { id: "service", name: "全国客服中心", parentId: "root" },
    { id: "operations", name: "运营事业部", parentId: "root" },
    { id: "delivery", name: "交付事业部", parentId: "root" },
    { id: "suzhou", name: "苏州部", parentId: "root" },
    { id: "east", name: "东区一部", parentId: "root" },
  ];

  // 构建树形结构
  const buildTree = (nodes: OrgNode[]): OrgNode[] => {
    const nodeMap = new Map<string, OrgNode>();
    const roots: OrgNode[] = [];

    // 初始化所有节
    nodes.forEach(node => {
      nodeMap.set(node.id, { ...node, children: [] });
    });

    // 构建父子关系
    nodeMap.forEach(node => {
      if (node.parentId === null) {
        roots.push(node);
      } else {
        const parent = nodeMap.get(node.parentId);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(node);
        }
      }
    });

    return roots;
  };

  const orgTree = buildTree(organizationData);

  // 切换节点展开状态
  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  // 递归渲染组织树
  const renderOrgTree = (nodes: OrgNode[], level: number = 0): JSX.Element[] => {
    const results: JSX.Element[] = [];

    nodes.forEach(node => {
      const hasChildren = node.children && node.children.length > 0;
      const isExpanded = expandedNodes.has(node.id);
      const isRoot = level === 0;

      results.push(
        <div key={node.id} className="mb-1">
          <div
            className={`flex items-center gap-2 py-2 px-2 cursor-pointer rounded transition-colors ${
              selectedOrg === node.id ? "bg-blue-50" : "hover:bg-gray-50"
            }`}
            onClick={() => {
              if (hasChildren) {
                toggleNode(node.id);
              }
              setSelectedOrg(node.id);
            }}
          >
            {/* 展开/收起图标 */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (hasChildren) {
                  toggleNode(node.id);
                }
              }}
              className="flex-shrink-0 p-0 w-4 h-4 flex items-center justify-center"
            >
              <ChevronRight
                className={`w-3 h-3 ${isRoot ? 'text-gray-600' : 'text-gray-400'} transition-transform ${
                  hasChildren && isExpanded ? "rotate-90" : ""
                }`}
              />
            </button>

            {/* 部门名称 */}
            <span className={`text-sm ${isRoot ? 'text-blue-600' : 'text-gray-900'}`}>
              {node.name}
            </span>
          </div>

          {/* 递归渲染子节点 */}
          {hasChildren && isExpanded && (
            <div className="ml-4 mt-1">
              {renderOrgTree(node.children!, level + 1)}
            </div>
          )}
        </div>
      );
    });

    return results;
  };

  // 导出处理函数
  const handleExport = () => {
    // 创建新的导出记录
    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    
    const newRecord: ExportRecord = {
      id: `export_${Date.now()}`,
      reportName: "假期统计报表",
      exportTime: timeString,
      exportScope: "全公司",
      status: "success",
      operator: "张三"
    };

    // 将新记录添加到列表开头（最新的在前面）
    setExportRecords([newRecord, ...exportRecords]);
    
    // 打开导出记录侧边栏
    setIsExportSidebarOpen(true);
  };

  const handleOpenExportRecords = () => {
    setIsExportSidebarOpen(true);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        {showBackButton && (
          <button onClick={onBack} className="rounded p-1 cursor-pointer">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
        )}
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>假期统计报表</h1>
      </div>

      {/* 主内容区域 - 带侧边栏 */}
      <div className="flex-1 overflow-hidden flex relative">
        {/* 使用 ExpandableSidebarButton 组件 */}
        <ExpandableSidebarButton
          isExpanded={isSidebarExpanded}
          onToggle={() => setIsSidebarExpanded(!isSidebarExpanded)}
          sidebarWidth="15rem"
          showDefaultCollapseButton={false}
        >
          {/* 搜索框 + 收起按钮 */}
          <div className="px-4 pt-4 pb-3 border-b border-gray-200 bg-[rgb(240,244,244)]">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={orgSearchText}
                  onChange={(e) => setOrgSearchText(e.target.value)}
                  placeholder=""
                  className="w-full h-10 bg-white rounded pl-9 pr-3 text-sm focus:outline-none"
                />
              </div>
              
              {/* 收起按钮 */}
              <button
                onClick={() => setIsSidebarExpanded(false)}
                className="w-4 h-4 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors flex-shrink-0 -mr-4 rounded-l-[3px] rounded-r-[0px] border border-gray-300 shadow-sm"
              >
                <ChevronLeft className="w-3 h-3 text-gray-600" />
              </button>
            </div>
          </div>

          {/* 组织架构列表 */}
          <div className="flex-1 overflow-y-auto px-4 py-3">
            {renderOrgTree(orgTree)}
          </div>
        </ExpandableSidebarButton>

        {/* 右侧主内容区 */}
        <div className="flex-1 flex flex-col overflow-hidden transition-all duration-[800ms] ease-in-out">
          {/* 【模块B】可滚动内容区域 */}
          <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
            <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
              <div style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                
                {/* 【模块C】筛选条件和操作按钮 */}
                <div style={{ marginLeft: '24px', marginRight: '24px', marginBottom: activeFilters.length > 0 ? '0px' : '15px' }}>
                  <div className="flex items-center gap-3 flex-wrap">
                    {canExport && (
                      <>
                        <button
                          className="h-8 bg-[#0089FF] hover:bg-[#0070DD] text-white px-4 rounded-[6px] flex items-center gap-2 text-sm"
                          onClick={handleExport}
                        >
                          <Upload className="w-4 h-4" />
                          <span>导出</span>
                        </button>
                        <button
                          onClick={handleOpenExportRecords}
                          className="h-8 bg-[rgb(255,255,255)] text-[rgb(0,0,0)] hover:text-blue-500 px-4 rounded-[6px] flex items-center gap-2 text-sm border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer"
                        >
                          导出记录
                        </button>
                      </>
                    )}


                    {/* 右侧筛选器 - 使用 ml-auto 推到右边 */}
                    <div className="ml-auto flex items-center gap-3 flex-wrap">
                      {/* 考勤组筛选 */}
                      <FilterSelect
                  value={attendanceGroup}
                  onChange={(value) => {
                    setAttendanceGroup(value);
                    setCurrentPage(1); // 重置到第一页
                  }}
                  options={["总部考勤组", "分部考勤组A", "分部考勤组B", "研发考勤组", "无考勤组"]}
                  placeholder="考勤组"
                  width="120px"
                />

                      {/* 员工类型筛选 */}
                      <FilterSelect
                  value={employeeType}
                  onChange={(value) => {
                    setEmployeeType(value);
                    setCurrentPage(1); // 重置到第一页
                  }}
                  options={["无类型", "全职", "兼职", "实习", "劳务派遣", "退休返聘", "劳务外包"]}
                  placeholder="员工类型"
                  width="100px"
                />

                      {/* 时间筛选 */}
                      <FilterSelect
                  value={timeFilter}
                  onChange={(value) => {
                    setTimeFilter(value);
                    setCurrentPage(1); // 重置到第一页
                  }}
                  options={["按年", "按月"]}
                  placeholder="按年"
                  width="90px"
                />

                      {/* 年份/月份选择 */}
                      {timeFilter === "按年" ? (
                        <YearPicker
                          value={selectedYear}
                          onChange={(year) => {
                            setSelectedYear(year);
                            setCurrentPage(1); // 重置到第一页
                          }}
                          placeholder="请选择年份"
                        />
                      ) : (
                        <MonthPicker
                          value={selectedMonth}
                          onChange={(month) => {
                            setSelectedMonth(month);
                            setCurrentPage(1); // 重置到第一页
                          }}
                          placeholder="请选择月份"
                          width="120px"
                        />
                      )}

                      {/* 搜索框 */}
                      <div className="relative">
                        <SearchInput
                    placeholder="搜索员工姓名/工号"
                    value={searchText}
                    onChange={(value) => {
                      setSearchText(value);
                      setCurrentPage(1); // 重置到第一页
                    }}
                    width="242px"
                          />
                      </div>

                      {/* 离职人员复选框 */}
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeResigned}
                    onChange={(e) => {
                      setIncludeResigned(e.target.checked);
                      setCurrentPage(1); // 重置到第一页
                    }}
                    className="w-4 h-4 border-[#D9D9D9]"
                    style={{ accentColor: '#1890FF' }}
                  />
                  <span style={{ color: "#666666" }}>最近90天离职人员</span>
                </label>

                {/* 自定义列按钮 */}
                <button
                  onClick={() => setShowColumnSettings(true)}
                  className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 h-8 rounded-[6px] flex items-center gap-2 text-sm"
                >
                  <svg className="w-4 h-4" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                    <path d="M186.181818 186.181818h232.727273v232.727273H186.181818zM186.181818 605.090909h232.727273v232.727273H186.181818z" fill="#E1E1E1"></path>
                    <path d="M558.545455 186.181818m23.272727 0l279.272727 0q23.272727 0 23.272727 23.272727l0 0q0 23.272727-23.272727 23.272728l-279.272727 0q-23.272727 0-23.272727-23.272728l0 0q0-23.272727 23.272727-23.272727Z" fill="#E1E1E1"></path>
                    <path d="M861.090909 186.181818a23.272727 23.272727 0 1 1 0 46.545455h-279.272727a23.272727 23.272727 0 0 1 0-46.545455h279.272727z" fill="#5C6585"></path>
                    <path d="M558.545455 372.363636m23.272727 0l279.272727 0q23.272727 0 23.272727 23.272728l0 0q0 23.272727-23.272727 23.272727l-279.272727 0q-23.272727 0-23.272727-23.272727l0 0q0-23.272727 23.272727-23.272728Z" fill="#E1E1E1"></path>
                    <path d="M861.090909 372.363636a23.272727 23.272727 0 1 1 0 46.545455h-279.272727a23.272727 23.272727 0 0 1 0-46.545455h279.272727z" fill="#5C6585"></path>
                    <path d="M558.545455 605.090909m23.272727 0l279.272727 0q23.272727 0 23.272727 23.272727l0 0q0 23.272727-23.272727 23.272728l-279.272727 0q-23.272727 0-23.272727-23.272728l0 0q0-23.272727 23.272727-23.272727Z" fill="#E1E1E1"></path>
                    <path d="M861.090909 605.090909a23.272727 23.272727 0 1 1 0 46.545455h-279.272727a23.272727 23.272727 0 0 1 0-46.545455h279.272727z" fill="#5C6585"></path>
                    <path d="M558.545455 791.272727m23.272727 0l279.272727 0q23.272727 0 23.272727 23.272728l0 0q0 23.272727-23.272727 23.272727l-279.272727 0q-23.272727 0-23.272727-23.272727l0 0q0-23.272727 23.272727-23.272728Z" fill="#E1E1E1"></path>
                    <path d="M861.090909 791.272727a23.272727 23.272727 0 1 1 0 46.545455h-279.272727a23.272727 23.272727 0 1 1 0-46.545455h279.272727z" fill="#5C6585"></path>
                    <path d="M558.545455 139.636364a46.545455 46.545455 0 0 1 46.545454 46.545454v232.727273a46.545455 46.545455 0 0 1-46.545454 46.545454H186.181818a46.545455 46.545455 0 0 1-46.545454-46.545454V186.181818a46.545455 46.545455 0 0 1 46.545454-46.545454h232.727273z m0 46.545454H186.181818v232.727273h232.727273V186.181818zM418.909091 558.545455a46.545455 46.545455 0 0 1 46.545454 46.545454v232.727273a46.545455 46.545455 0 0 1-46.545454 46.545454H186.181818a46.545455 46.545455 0 0 1-46.545454-46.545454v-232.727273a46.545455 46.545455 0 0 1 46.545454-46.545454h232.727273z m0 46.545454H186.181818v232.727273h232.727273v-232.727273z" fill="#5C6585"></path>
                  </svg>
                        自定义列
                      </button>
                    </div>
                  </div>
                </div>

                {/* 筛选标签区域 */}
                {activeFilters.length > 0 && (
                  <div 
                    style={{ 
                      paddingLeft: '24px', 
                      paddingRight: '24px',
                      marginTop: '12px',
                      marginBottom: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}
                  >
                    {activeFilters.map((filter) => (
                      <div
                        key={filter.key}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 8px',
                          backgroundColor: '#F5F5F5',
                          border: '1px solid #E8E8E8',
                          borderRadius: '4px',
                          fontSize: '12px',
                          color: '#333333'
                        }}
                      >
                        <span>{filter.label}：{filter.value}</span>
                        <button
                          onClick={() => removeFilter(filter.key)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            color: '#999999',
                            fontSize: '14px',
                            lineHeight: '1'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = '#666666';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = '#999999';
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={resetAllFilters}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0',
                        fontSize: '12px',
                        color: '#1890FF',
                        textDecoration: 'none'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.textDecoration = 'underline';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.textDecoration = 'none';
                      }}
                    >
                      重置
                    </button>
                  </div>
                )}

                {/* 【模块D】表格区域 */}
                <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                  <TableScrollViewport
                    isEmpty={paginatedEmployees.length === 0}
                    headerHeight={100}
                    className="border border-white rounded"
                  >
                    <table className="border-collapse" style={{ width: 'max-content', minWidth: 'auto', tableLayout: 'auto' }}>
                      <thead style={{ backgroundColor: '#F6F6F6' }}>
                    {/* 第一行表头 */}
                    <tr>
                      {columns.filter(col => col.visible).map((col, index) => {
                        // 获取列的置信息
                        const isUserId = col.key === 'userId';
                        const isName = col.key === 'name';
                        const isLeaveType = col.leaveTypeIndex !== undefined;
                        
                        // 如果是假期类型列
                        if (isLeaveType) {
                          const leaveType = leaveTypes[col.leaveTypeIndex!];
                          return (
                            <th
                              key={col.key}
                              colSpan={leaveType.subColumns.length}
                              className="px-4 text-center text-sm border-r border-gray-200 font-normal whitespace-nowrap"
                              style={{ 
                                color: "#707273", 
                                backgroundColor: '#F6F6F6',
                                height: '50px',
                                minWidth: leaveType.subColumns.length * 70 
                              }}
                            >
                              {leaveType.name}{leaveType.unit ? `(${leaveType.unit})` : ''}
                            </th>
                          );
                        }
                        
                        // 普通列的宽度配置
                        const widthMap: {[key: string]: string} = {
                          userId: "100px",
                          name: "80px",
                          employeeNo: "90px",
                          employeeType: "80px",
                          department: "100px",
                          joinDate: "90px",
                          firstWorkDate: "100px"
                        };
                        
                        const minWidth = widthMap[col.key] || "80px";
                        
                        // 计算sticky位置
                        let stickyLeft = 0;
                        if (isName) {
                          stickyLeft = 100;
                        }
                        
                        return (
                          <th
                            key={col.key}
                            rowSpan={2}
                            className={`px-2 py-3 text-left text-sm align-middle bg-gray-50 border-r border-gray-200 font-normal ${
                              isUserId || isName ? 'sticky z-20' : ''
                            } ${isName ? 'border-r-2' : ''} ${isUserId ? 'border-l' : ''}`}
                            style={{ 
                              color: "#666666", 
                              minWidth,
                              ...(isUserId ? { left: 0 } : {}),
                              ...(isName ? { left: `${stickyLeft}px`, boxShadow: "6px 0 12px -4px rgba(0, 0, 0, 0.12), 2px 0 4px rgba(0, 0, 0, 0.06)" } : {})
                            }}
                          >
                            {col.label}
                          </th>
                        );
                      })}
                    </tr>

                    {/* 第二行表头 - 假期子列 */}
                    <tr>
                      {columns.filter(col => col.visible && col.leaveTypeIndex !== undefined).map((col) => {
                        const leaveType = leaveTypes[col.leaveTypeIndex!];
                        return leaveType.subColumns.map((subCol, scIndex) => (
                          <th
                            key={`${col.key}-${scIndex}`}
                            className="px-4 text-center text-sm whitespace-nowrap font-normal"
                            style={{ 
                              width: '70px',
                              minWidth: '70px',
                              maxWidth: '70px',
                              height: '50px',
                              color: '#707273',
                              backgroundColor: '#F6F6F6'
                            }}
                          >
                            {subCol}
                          </th>
                        ));
                      })}
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {paginatedEmployees.length === 0 ? (
                      <TableEmptyBodySpacer colSpan={visibleTableColCount} />
                    ) : paginatedEmployees.map((employee, index) => (
                      <tr key={index} className="border-b border-gray-200">
                        {columns.filter(col => col.visible).map((col, colIndex) => {
                          const isUserId = col.key === 'userId';
                          const isName = col.key === 'name';
                          const isLeaveType = col.leaveTypeIndex !== undefined;
                          
                          // 如果是假期类型列，渲染所有子列
                          if (isLeaveType) {
                            const leaveType = leaveTypes[col.leaveTypeIndex!];
                            return leaveType.subColumns.map((subCol, scIndex) => {
                              const key = `${leaveType.name}-${subCol}`;
                              const value = employee.leaveData[key];

                              return (
                                <td
                                  key={`${col.key}-${scIndex}`}
                                  className="px-4 py-3 text-center text-sm text-gray-700"
                                  style={{ 
                                    width: '70px',
                                    minWidth: '70px',
                                    maxWidth: '70px',
                                    color: "#374151"
                                  }}
                                >
                                  {value !== undefined && value !== null ? value : 0}
                                </td>
                              );
                            });
                          }
                          
                          // 普通列
                          let value: string | number = "";
                          switch (col.key) {
                            case 'userId':
                              value = employee.userId;
                              break;
                            case 'name':
                              value = employee.name;
                              break;
                            case 'employeeNo':
                              value = employee.employeeNo || "-";
                              break;
                            case 'employeeType':
                              value = employee.employeeType || "-";
                              break;
                            case 'department':
                              value = employee.department;
                              break;
                            case 'joinDate':
                              value = employee.joinDate;
                              break;
                            case 'firstWorkDate':
                              value = employee.firstWorkDate;
                              break;
                          }
                          
                          // 计算sticky位置
                          let stickyLeft = 0;
                          if (isName) {
                            stickyLeft = 100;
                          }
                          
                          return (
                            <td
                              key={col.key}
                              className={`px-2 py-3 text-sm border-r border-gray-200 whitespace-nowrap overflow-hidden text-ellipsis ${
                                isUserId || isName ? 'sticky z-10 bg-white' : ''
                              } ${isName ? 'border-r-2' : ''} ${isUserId ? 'border-l' : ''}`}
                              style={{ 
                                color: (isUserId || isName) ? "#333333" : "#666666",
                                ...(isUserId ? { left: 0, boxShadow: "2px 0 5px rgba(0, 0, 0, 0.1)" } : {}),
                                ...(isName ? { left: `${stickyLeft}px`, boxShadow: "2px 0 5px rgba(0, 0, 0, 0.05)" } : {})
                              }}
                            >
                              {value}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                      </tbody>
                    </table>
                  </TableScrollViewport>
                </div>

                {/* 【模块E】分页器区域 */}
                <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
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
      </div>

      {/* 自定义列侧边栏 */}
      <SecondarySheet
        open={showColumnSettings}
        onOpenChange={() => setShowColumnSettings(false)}
        title="自定义列"
        showConfirmOnClose={true}
        hasChanges={hasColumnChanges}
        variant="standard-two"
        onConfirm={() => {
          setShowColumnSettings(false);
          setHasColumnChanges(false);
          toast.success("列设置已保存");
        }}
        confirmText="确定"
        cancelText="取消"
      >
        {/* 主体内容 - Grid布局 */}
        <div className="grid grid-cols-2 -mx-5 -my-5" style={{ height: 'calc(100vh - 65px - 56px - 60px)' }}>
          {/* 左侧：可选字段 */}
          <div className="flex flex-col border-r overflow-hidden" style={{ borderColor: '#E5E5E5' }}>
            {/* 顶部操作栏 */}
            <div className="px-4 py-4" style={{ borderColor: 'transparent' }}>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#999999' }} />
                  <input
                    type="text"
                    placeholder="搜索"
                    value={columnSearch}
                    onChange={(e) => setColumnSearch(e.target.value)}
                    className="w-full border rounded pl-10 pr-3 focus:outline-none"
                    style={{ 
                      height: '32px', 
                      fontSize: '14px',
                      borderColor: '#D9D9D9',
                      lineHeight: '20px'
                    }}
                  />
                </div>
                <button
                  onClick={() => {
                    const allSelected = columns.filter(c => !c.required).every(c => c.visible);
                    toggleAllColumns(!allSelected);
                  }}
                  className="whitespace-nowrap cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ 
                    fontSize: '14px', 
                    color: '#1890FF',
                    height: '32px',
                    lineHeight: '32px'
                  }}
                >
                  全选
                </button>
              </div>
            </div>

            {/* 字段列表 */}
            <div className="flex-1 overflow-y-auto px-4 py-2 custom-column-scroll" style={{ minHeight: 0 }}>
              <div className="space-y-2">
                {filteredAvailableColumns.map((col) => (
                  <label
                    key={col.key}
                    className="flex items-center gap-3 rounded transition-colors hover:bg-[#E7EAEF]"
                    style={{ 
                      height: '32px',
                      padding: '0 12px',
                      cursor: (col.key === 'userId' || col.key === 'name') ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={col.visible}
                      onChange={() => toggleColumn(col.key)}
                      disabled={col.key === 'userId' || col.key === 'name'}
                      className="w-4 h-4"
                      style={{ 
                        accentColor: '#1890FF',
                        cursor: (col.key === 'userId' || col.key === 'name') ? 'not-allowed' : 'pointer'
                      }}
                    />
                    <span 
                      style={{ 
                        fontSize: '14px',
                        lineHeight: '20px',
                        color: (col.key === 'userId' || col.key === 'name') ? '#999999' : '#333333',
                        flex: 1
                      }}
                    >
                      {col.label}
                    </span>
                    {(col.key === 'userId' || col.key === 'name') && (
                      <Lock className="w-3 h-3" style={{ color: '#999999' }} />
                    )}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* 右侧：已选字段 */}
          <div className="flex flex-col overflow-hidden">
            {/* 顶部操作栏 */}
            <div className="px-4 py-4">
              <div className="flex items-center justify-between" style={{ height: '32px' }}>
                <span style={{ fontSize: '14px', color: '#333333', lineHeight: '32px' }}>
                  已选 ({columns.filter(c => c.visible).length})
                </span>
                <button
                  onClick={clearAllColumns}
                  className="hover:opacity-80 transition-opacity"
                  style={{ 
                    fontSize: '14px', 
                    color: '#1890FF',
                    height: '32px',
                    lineHeight: '32px'
                  }}
                >
                  清除
                </button>
              </div>
            </div>

            {/* 字段列表 */}
            <div className="flex-1 overflow-y-auto px-4 py-2 custom-column-scroll" style={{ minHeight: 0, borderTop: 'none' }}>
              <div className="space-y-2">
                {columns.filter(c => c.visible).map((col, visualIndex) => {
                  const actualIndex = columns.findIndex(c => c.key === col.key);
                  return (
                    <DraggableColumnItem
                      key={col.key}
                      column={col}
                      index={actualIndex}
                      moveColumn={moveColumn}
                      onRemove={() => toggleColumn(col.key)}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </SecondarySheet>

      {/* 导出记录侧边栏 */}
      <ExportRecordsSidebar
        isOpen={isExportSidebarOpen}
        onClose={() => setIsExportSidebarOpen(false)}
        records={exportRecords}
      />
    </div>
  );
}