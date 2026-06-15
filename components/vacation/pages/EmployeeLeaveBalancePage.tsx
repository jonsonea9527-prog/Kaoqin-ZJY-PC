import { ArrowLeft, ChevronRight, Search, Upload } from "lucide-react";
import { useVacationPermission } from "../permissions/VacationPermissionContext";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { VacationBalanceSidebar } from "../sidebars/VacationBalanceSidebar";
import { LeaveSidebar } from "../sidebars/LeaveSidebar";
import { LeaveUsageRecordsSidebar } from "../sidebars/LeaveUsageRecordsSidebar";
import { ExportRecordsSidebar } from "../sidebars/ExportRecordsSidebar";
import { EmployeeLeaveBalanceModifyPage } from "./EmployeeLeaveBalanceModifyPage";
import { OrganizationSidebar } from "../sidebars/OrganizationSidebar";
import { Pagination } from "../shared/Pagination";
import { TableEmptyBodySpacer, TableScrollViewport } from "../shared/TableEmptyRow";
import { FilterSelect } from "../shared/FilterSelect";
import { CustomColumnSettings, ColumnConfig } from "../components/CustomColumnSettings";
import { StandardFilterBar, FilterBarButton, FilterBarSearch, FilterBarCheckbox, FilterTag } from "../shared/StandardFilterBar";

interface EmployeeLeaveBalancePageProps {
  onBack: () => void;
  showBackButton?: boolean;
}

interface Employee {
  userId: string;
  name: string;
  jobNumber: string;
  employeeType: string;
  department: string;
  hireDate: string;
  firstWorkDate: string;
  leaveBalance: number | string;
  breastfeedingLeave?: string | number;
  compensatoryLeave?: string | number;
  annualMaternityTest?: string | number;
  personalLeave?: string | number;
  leaveExpiry123?: string | number;
  companyAnniversary?: string | number;
  leaveExpiry?: string | number;
  test21111?: string | number;
  cityQuota?: string | number;
  testParentalLeave?: string | number;
  compensatoryTestLeave?: string | number;
}

interface ExportRecord {
  id: string;
  reportName: string;
  exportTime: string;
  exportScope: string;
  status: "success" | "failed";
  operator: string;
}

export function EmployeeLeaveBalancePage({
  onBack,
  showBackButton = true,
}: EmployeeLeaveBalancePageProps) {
  const { hasPermission, getRowDataScopeMode } = useVacationPermission();
  const canExport = hasPermission("export-balance");
  const canModify = hasPermission("modify-balance");

  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<string>("root");
  const [searchText, setSearchText] = useState("");
  const [showResignedEmployees, setShowResignedEmployees] = useState(false);
  const [selectedEmployeeType, setSelectedEmployeeType] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isExportSidebarOpen, setIsExportSidebarOpen] = useState(false);
  const [showExcelBatchModify, setShowExcelBatchModify] = useState(false);
  
  // 假期使用记录侧边栏状态
  const [isLeaveRecordsSidebarOpen, setIsLeaveRecordsSidebarOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<{ name: string; userId: string } | null>(null);
  
  // 固定列宽度状态
  const [firstColWidth, setFirstColWidth] = useState(0);
  const firstColRef = useRef<HTMLTableCellElement>(null);
  
  // 表格容器宽度和动态列宽状态
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [adjustedColumnWidths, setAdjustedColumnWidths] = useState<Record<string, string>>({});
  
  // 自定义列
  const [columns, setColumns] = useState<ColumnConfig[]>([
    { key: "userId", label: "员工UserID", visible: true, required: true },
    { key: "name", label: "姓名", visible: true, required: true },
    { key: "jobNumber", label: "工号", visible: true },
    { key: "employeeType", label: "员工类型", visible: true },
    { key: "department", label: "所属部门", visible: true },
    { key: "hireDate", label: "入职时间", visible: true },
    { key: "firstWorkDate", label: "首次工作时间", visible: true },
    { key: "leaveBalance", label: "普通假1-测试(天)", visible: true },
    { key: "breastfeedingLeave", label: "哺乳假", visible: true },
    { key: "compensatoryLeave", label: "调休假", visible: true },
    { key: "annualMaternityTest", label: "年假产假测试", visible: true },
    { key: "personalLeave", label: "事假", visible: true },
    { key: "leaveExpiry123", label: "假期过期提醒 123", visible: true },
    { key: "companyAnniversary", label: "司庆", visible: true },
    { key: "leaveExpiry", label: "假期过提醒", visible: true },
    { key: "test21111", label: "测试21111", visible: true },
    { key: "cityQuota", label: "城市配额", visible: true },
    { key: "testParentalLeave", label: "测试育儿假", visible: true },
    { key: "compensatoryTestLeave", label: "调休测试假期", visible: true },
  ]);
  
  const [exportRecords, setExportRecords] = useState<ExportRecord[]>([
    {
      id: "export_1",
      reportName: "员工假期余额",
      exportTime: "2025-11-24 11:22",
      exportScope: "全公司",
      status: "success",
      operator: "张三"
    },
    {
      id: "export_2",
      reportName: "员工假期余额",
      exportTime: "2025-11-24 11:21",
      exportScope: "全公司",
      status: "success",
      operator: "李四"
    },
    {
      id: "export_3",
      reportName: "员工假期余额",
      exportTime: "2025-11-24 11:21",
      exportScope: "全公司",
      status: "success",
      operator: "王五"
    },
  ]);

  const employees: Employee[] = [
    {
      userId: "2504100732354",
      name: "赵佳宇",
      jobNumber: "54633",
      employeeType: "",
      department: "佳宇司",
      hireDate: "未设置",
      firstWorkDate: "未设置",
      leaveBalance: 78,
      breastfeedingLeave: "不适用",
      compensatoryLeave: 108,
      annualMaternityTest: "不限制余额",
      personalLeave: "不限制余额",
      leaveExpiry123: 70,
      companyAnniversary: 62,
      leaveExpiry: "不适用",
      test21111: "不限制余额",
      cityQuota: 6,
      testParentalLeave: "不适用",
      compensatoryTestLeave: 15,
    },
    {
      userId: "2504100732355",
      name: "王小明",
      jobNumber: "54634",
      employeeType: "全职",
      department: "技术部",
      hireDate: "2023-01-15",
      firstWorkDate: "2023-01-15",
      leaveBalance: 120,
      breastfeedingLeave: "不适用",
      compensatoryLeave: 88,
      annualMaternityTest: "不限制余额",
      personalLeave: "不限制余额",
      leaveExpiry123: 55,
      companyAnniversary: 48,
      leaveExpiry: "不适用",
      test21111: "不限制余额",
      cityQuota: 8,
      testParentalLeave: "不适用",
      compensatoryTestLeave: 22,
    },
    {
      userId: "2504100732356",
      name: "李华",
      jobNumber: "54635",
      employeeType: "全职",
      department: "产品部",
      hireDate: "2022-06-10",
      firstWorkDate: "2022-06-10",
      leaveBalance: 95,
      breastfeedingLeave: "不限制余额",
      compensatoryLeave: 76,
      annualMaternityTest: "不限制余额",
      personalLeave: "不限制余额",
      leaveExpiry123: 82,
      companyAnniversary: 40,
      leaveExpiry: "不适用",
      test21111: "不限制余额",
      cityQuota: 10,
      testParentalLeave: 30,
      compensatoryTestLeave: 18,
    },
    {
      userId: "2504100732357",
      name: "张伟",
      jobNumber: "54636",
      employeeType: "兼职",
      department: "市场部",
      hireDate: "2024-03-01",
      firstWorkDate: "2024-03-01",
      leaveBalance: 42,
      breastfeedingLeave: "不适用",
      compensatoryLeave: 50,
      annualMaternityTest: "不适用",
      personalLeave: "不限制余额",
      leaveExpiry123: 36,
      companyAnniversary: 28,
      leaveExpiry: "不适用",
      test21111: "不限制余额",
      cityQuota: 4,
      testParentalLeave: "不适用",
      compensatoryTestLeave: 12,
    },
    {
      userId: "2504100732358",
      name: "刘芳",
      jobNumber: "54637",
      employeeType: "全职",
      department: "人力资源部",
      hireDate: "2021-09-20",
      firstWorkDate: "2021-09-20",
      leaveBalance: 156,
      breastfeedingLeave: "不限制余额",
      compensatoryLeave: 92,
      annualMaternityTest: "不限制余额",
      personalLeave: "不限制余额",
      leaveExpiry123: 68,
      companyAnniversary: 52,
      leaveExpiry: 12,
      test21111: "不限制余额",
      cityQuota: 12,
      testParentalLeave: 25,
      compensatoryTestLeave: 20,
    },
  ];

  const handleExport = () => {
    // 创建新的导出记录
    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    
    const newRecord: ExportRecord = {
      id: `export_${Date.now()}`,
      reportName: "员工假期余额",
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

  // 判断是否为假期列（排除基础信息列）
  const isLeaveColumn = useCallback((key: string): boolean => {
    const basicInfoColumns = ['userId', 'name', 'jobNumber', 'employeeType', 'department', 'hireDate', 'firstWorkDate'];
    return !basicInfoColumns.includes(key);
  }, []);

  // 处理点击假期数据
  const handleLeaveClick = (employee: Employee, columnKey: string) => {
    if (!isLeaveColumn(columnKey)) return;
    
    setSelectedEmployee({ name: employee.name, userId: employee.userId });
    setIsLeaveRecordsSidebarOpen(true);
  };

  // 获取假期类型列表（用于侧边栏）
  const getLeaveTypes = useMemo(() => {
    if (!selectedEmployee) return [];
    
    // 找到选中的员工
    const employee = employees.find(emp => emp.userId === selectedEmployee.userId);
    if (!employee) return [];
    
    // 返回所有假期列及其对应的余额
    return columns
      .filter(col => isLeaveColumn(col.key))
      .map(col => ({
        key: col.key,
        label: col.label,
        balance: employee[col.key as keyof Employee] ?? '未设置',
      }));
  }, [columns, selectedEmployee, isLeaveColumn]);

  const filteredEmployees = employees.filter((emp) => {
    if (getRowDataScopeMode("leave-balance", emp.department) === "hide") {
      return false;
    }

    // 搜索文本筛选
    if (searchText && searchText.trim() !== "") {
      const search = searchText.toLowerCase();
      const matchesSearch =
        emp.name.toLowerCase().includes(search) ||
        emp.jobNumber.toLowerCase().includes(search);
      if (!matchesSearch) return false;
    }

    // 员工类型筛选
    if (selectedEmployeeType) {
      // 如果选中了"无类型"，且员工有类型，则过滤掉
      if (selectedEmployeeType === "无类型" && emp.employeeType !== "") {
        return false;
      }
      // 如果没有选中"无类型"，检查员工类型是否在选中列表中
      if (selectedEmployeeType !== "无类型" && emp.employeeType !== selectedEmployeeType) {
        return false;
      }
    }

    return true;
  });

  // 获取激活的筛选条件
  const activeFilters: Array<{ key: string; label: string; value: string }> = [];
  if (selectedEmployeeType) {
    activeFilters.push({ key: `employeeType-${selectedEmployeeType}`, label: "员工类型", value: selectedEmployeeType });
  }

  // 删除单个筛选条件
  const removeFilter = (key: string) => {
    if (key.startsWith("employeeType-")) {
      const type = key.replace("employeeType-", "");
      setSelectedEmployeeType(type === "无类型" ? "" : type);
    }
    setCurrentPage(1);
  };

  // 重置所有筛选条件
  const resetAllFilters = () => {
    setSelectedEmployeeType("");
    setCurrentPage(1);
  };

  // 使用 useMemo 缓存可见列，避免每次渲染都创建新数组
  const visibleColumns = useMemo(() => columns.filter(col => col.visible), [columns]);

  // 使用 useCallback 缓存函数，避免每次渲染都创建新函数
  const getBaseColumnWidth = useCallback((key: string): number => {
    if (key === 'userId') return 140;
    if (key === 'name') return 100;
    if (key === 'jobNumber') return 100;
    if (key === 'department') return 140;
    if (key === 'hireDate' || key === 'firstWorkDate') return 120;
    if (key === 'leaveBalance') return 150;
    return 120;
  }, []);

  // 计算表格总宽度（基于调整后的列宽）
  const totalTableWidth = useMemo(() => {
    return visibleColumns.reduce((sum, col) => {
      const w = adjustedColumnWidths[col.key];
      return sum + (w ? parseInt(w) : getBaseColumnWidth(col.key));
    }, 0);
  }, [visibleColumns, adjustedColumnWidths, getBaseColumnWidth]);

  // 动态调整列宽：如果表格总宽度小于容器宽度，按比例增加列宽
  useEffect(() => {
    const adjustColumnWidths = () => {
      if (!tableContainerRef.current) return;

      const containerWidth = tableContainerRef.current.clientWidth;
      
      // 计算所有列的总宽度
      const totalBaseWidth = visibleColumns.reduce((sum, col) => {
        return sum + getBaseColumnWidth(col.key);
      }, 0);

      // 如果总宽度小于容器宽度，按比例增加列宽
      if (totalBaseWidth < containerWidth) {
        const scale = containerWidth / totalBaseWidth;
        const newWidths: Record<string, string> = {};
        
        visibleColumns.forEach(col => {
          const baseWidth = getBaseColumnWidth(col.key);
          const adjustedWidth = Math.floor(baseWidth * scale);
          newWidths[col.key] = `${adjustedWidth}px`;
        });
        
        setAdjustedColumnWidths(newWidths);
      } else {
        // 如果总宽度大于容器宽度，使用基础宽度
        const baseWidths: Record<string, string> = {};
        visibleColumns.forEach(col => {
          baseWidths[col.key] = `${getBaseColumnWidth(col.key)}px`;
        });
        setAdjustedColumnWidths(baseWidths);
      }
    };

    // 初始计算
    adjustColumnWidths();

    // 监听窗口调整
    window.addEventListener('resize', adjustColumnWidths);
    
    // 使用延时确保DOM完全渲染后再计算
    const timer = setTimeout(adjustColumnWidths, 100);

    return () => {
      window.removeEventListener('resize', adjustColumnWidths);
      clearTimeout(timer);
    };
  }, [visibleColumns, getBaseColumnWidth]);

  // 计算第一列宽度用于固定第二列
  useEffect(() => {
    const updateFirstColWidth = () => {
      if (firstColRef.current) {
        const width = firstColRef.current.offsetWidth;
        setFirstColWidth(width);
      }
    };

    // 初始计算
    updateFirstColWidth();

    // 监听窗口调整
    window.addEventListener('resize', updateFirstColWidth);
    
    // 使用延时确保DOM完全渲染后再计算
    const timer = setTimeout(updateFirstColWidth, 100);

    return () => {
      window.removeEventListener('resize', updateFirstColWidth);
      clearTimeout(timer);
    };
  }, [visibleColumns]);

  // 如果显示Excel批量修改页面，直接返回该页面
  if (showExcelBatchModify) {
    return <EmployeeLeaveBalanceModifyPage onBack={() => setShowExcelBatchModify(false)} />;
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        {showBackButton && (
          <button onClick={onBack} className="rounded p-1 cursor-pointer">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
        )}
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>假期余额</h1>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-hidden flex relative">
        {/* 组织侧边栏 */}
        <OrganizationSidebar 
          isExpanded={isSidebarExpanded}
          onToggle={() => setIsSidebarExpanded(!isSidebarExpanded)}
          selectedOrg={selectedOrg}
          onSelectOrg={(orgId) => setSelectedOrg(orgId)}
        />

        {/* 悬浮的展开按钮 - 紧贴左侧菜单栏位置 */}
        {!isSidebarExpanded && (
          <button
            onClick={() => setIsSidebarExpanded(true)}
            className="absolute left-0 top-[23px] z-10 w-4 h-4 border border-gray-300 bg-white rounded flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
          >
            <ChevronRight className="w-3 h-3 text-gray-600" />
          </button>
        )}

        {/* 右侧主内容 */}
        <div className="flex-1 flex flex-col overflow-hidden transition-all duration-[800ms] ease-in-out">
          {/* 操作栏 */}
          <div className="px-6" style={{ marginTop: '20px', marginBottom: activeFilters.length > 0 ? '0px' : '15px' }}>
            <div className="flex items-center gap-3 flex-wrap">
              {/* 左侧按钮组 */}
              {canExport && (
                <>
                  <button
                    onClick={handleExport}
                    className="h-8 bg-blue-500 hover:bg-blue-600 text-white px-4 rounded-[6px] flex items-center gap-2"
                    style={{ fontSize: '12px' }}
                  >
                    <Upload className="w-4 h-4" />
                    导出
                  </button>
                  <button
                    onClick={handleOpenExportRecords}
                    className="h-8 bg-[rgb(255,255,255)] text-[rgb(0,0,0)] hover:text-blue-500 px-4 rounded-[6px] flex items-center gap-2 border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer"
                    style={{ fontSize: '12px' }}
                  >
                    导出记录
                  </button>
                </>
              )}

              {canModify && (
                <button
                  onClick={() => setShowExcelBatchModify(true)}
                  className="h-8 bg-[rgb(255,255,255)] text-[rgb(0,0,0)] hover:text-blue-500 px-4 rounded-[6px] flex items-center gap-2 border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer"
                  style={{ fontSize: '12px' }}
                >
                  Excel批量修改余额
                </button>
              )}

              {/* 弹性空白区域 */}
              <div className="flex-1"></div>

              {/* 右侧控件组 */}
              {/* 员工类型筛选 */}
              <FilterSelect
                value={selectedEmployeeType}
                onChange={setSelectedEmployeeType}
                options={["员工类型", "无类型", "全职", "兼职", "实习", "劳务派遣", "退休返聘", "劳务外包"]}
                placeholder="员工类型"
                width="160px"
              />

              {/* 搜索框 */}
              <div className="relative" style={{ width: "242px" }}>
                <input
                  type="text"
                  placeholder="搜索员工姓名/工号"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-[6px] pl-3 pr-10 focus:outline-none focus:border-blue-500 placeholder:text-[#BFBFBF]"
                  style={{ fontSize: '12px', color: '#333333', height: '32px' }}
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>

              {/* 最近90天离职人员复选框 */}
              <label className="h-8 flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showResignedEmployees}
                  onChange={(e) => setShowResignedEmployees(e.target.checked)}
                  className="w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
                />
                <span style={{ fontSize: '12px', color: '#333333' }}>最近90天离职人员</span>
              </label>

              {/* 自定义列组件 */}
              <CustomColumnSettings
                columns={columns}
                onColumnsChange={setColumns}
              />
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

          {/* 主内容区 */}
          <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
            <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'auto' }}>
              <div style={{ paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                
                {/* 【模块D】表格区域 */}
                <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                  <div ref={tableContainerRef} style={{ width: '100%' }}>
                  <TableScrollViewport
                    isEmpty={filteredEmployees.length === 0}
                    className="border border-white rounded"
                  >
                    <table className="border-collapse" style={{ width: `${totalTableWidth}px`, minWidth: '100%', tableLayout: 'fixed' }}>
                      {/* 列宽定义 */}
                      <colgroup>
                        {visibleColumns.map((col) => {
                          const width = adjustedColumnWidths[col.key] || `${getBaseColumnWidth(col.key)}px`;
                          return <col key={col.key} style={{ width }} />;
                        })}
                      </colgroup>
                      
                      {/* 表头 */}
                      <thead style={{ backgroundColor: '#F6F6F6' }}>
                        <tr className="border-b border-gray-200">
                          {visibleColumns.map((col, index) => {
                            const width = adjustedColumnWidths[col.key] || `${getBaseColumnWidth(col.key)}px`;
                            
                            return (
                              <th 
                                key={col.key}
                                ref={index === 0 ? firstColRef : null}
                                className={`px-4 text-center text-sm whitespace-nowrap font-normal ${index === 0 || index === 1 ? 'sticky z-10' : ''}`}
                                style={{
                                  width,
                                  minWidth: width,
                                  maxWidth: width,
                                  height: '50px',
                                  color: '#707273',
                                  backgroundColor: '#F6F6F6',
                                  left: index === 0 ? 0 : index === 1 ? `${firstColWidth}px` : undefined
                                }}
                              >
                                {col.label}
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      
                      {/* 数据行 */}
                      <tbody>
                        {filteredEmployees.length === 0 ? (
                          <TableEmptyBodySpacer colSpan={visibleColumns.length} />
                        ) : filteredEmployees.map((employee) => (
                          <tr key={employee.userId} className="border-b border-gray-100 hover:bg-gray-50">
                            {visibleColumns.map((col, index) => {
                              const value = employee[col.key as keyof Employee];
                              const width = adjustedColumnWidths[col.key] || `${getBaseColumnWidth(col.key)}px`;
                              const isLeavecol = isLeaveColumn(col.key);
                              const isNotApplicable = value === "不适";
                              const isClickable = isLeavecol && !isNotApplicable;
                              
                              return (
                                <td 
                                  key={col.key} 
                                  className={`px-4 py-3 text-center text-sm ${index === 0 || index === 1 ? 'sticky bg-white z-10' : ''}`}
                                  style={{
                                    width,
                                    minWidth: width,
                                    maxWidth: width,
                                    left: index === 0 ? 0 : index === 1 ? `${firstColWidth}px` : undefined,
                                    color: '#374151',
                                    textDecoration: isClickable ? 'underline' : 'none',
                                    cursor: isClickable ? 'pointer' : 'default',
                                  }}
                                  onClick={() => isClickable && handleLeaveClick(employee, col.key)}
                                >
                                  {value || "-"}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </TableScrollViewport>
                  </div>
                </div>

                {/* 【模块E】分页器区域 */}
                <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                  <Pagination
                    totalRecords={filteredEmployees.length}
                    pageSize={pageSize}
                    currentPage={currentPage}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={setPageSize}
                  />
                </div>

                {/* 底部空白区域 */}
                <div style={{ height: '100px' }}></div>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 导出记录侧边栏 */}
      <ExportRecordsSidebar
        isOpen={isExportSidebarOpen}
        records={exportRecords}
        onClose={() => setIsExportSidebarOpen(false)}
      />

      {/* 假期使用记录侧边栏 */}
      <LeaveUsageRecordsSidebar
        isOpen={isLeaveRecordsSidebarOpen}
        employeeName={selectedEmployee?.name || ""}
        leaveTypes={getLeaveTypes}
        onClose={() => setIsLeaveRecordsSidebarOpen(false)}
      />
    </div>
  );
}