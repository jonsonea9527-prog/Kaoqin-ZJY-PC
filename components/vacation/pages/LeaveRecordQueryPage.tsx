import { ArrowLeft, Search, ChevronRight, Upload } from "lucide-react";
import { useState } from "react";
import { DateRangePicker } from "../shared/DateRangePicker";
import { Pagination } from "../shared/Pagination";
import { TableEmptyBodySpacer, TableScrollViewport } from "../shared/TableEmptyRow";
import { OrganizationSidebar } from "../sidebars/OrganizationSidebar";
import { FilterSelect } from "../shared/FilterSelect";
import { CustomColumnSettings, ColumnConfig } from "../components/CustomColumnSettings";
import { StandardFilterBar, FilterBarButton, FilterTag } from "../shared/StandardFilterBar";
import { useVacationPermission } from "../permissions/VacationPermissionContext";

interface LeaveRecordQueryPageProps {
  onBack: () => void;
  showBackButton?: boolean;
}

interface LeaveRecord {
  id: string;
  name: string;
  employeeNo: string;
  department: string;
  approvalStatus: string;
  approvalResult: string;
  leaveType: string;
  startTime: string;
  endTime: string;
  duration: string;
  updateTime: string;
}

export function LeaveRecordQueryPage({
  onBack,
  showBackButton = true,
}: LeaveRecordQueryPageProps) {
  const { hasPermission, getRowDataScopeMode } = useVacationPermission();
  const canExport =
    hasPermission("export-holiday-record") || hasPermission("export-record");

  // 左侧侧边栏状态
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<string>("root");
  
  // 筛选条件
  const [leaveType, setLeaveType] = useState("");
  const [approvalStatus, setApprovalStatus] = useState("");
  const [leaveStartDate, setLeaveStartDate] = useState("");
  const [leaveEndDate, setLeaveEndDate] = useState("");
  const [updateStartDate, setUpdateStartDate] = useState("");
  const [updateEndDate, setUpdateEndDate] = useState("");
  const [searchText, setSearchText] = useState("");
  const [includeResigned, setIncludeResigned] = useState(false);

  // 分页
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 自定义列
  const [columns, setColumns] = useState<ColumnConfig[]>([
    { key: "name", label: "姓名", visible: true, required: true },
    { key: "employeeNo", label: "工号", visible: true },
    { key: "department", label: "部门", visible: true },
    { key: "approvalStatus", label: "审批状态", visible: true },
    { key: "approvalResult", label: "审批结果", visible: true },
    { key: "leaveType", label: "请假类型", visible: true },
    { key: "startTime", label: "开始时间", visible: true },
    { key: "endTime", label: "结束时间", visible: true },
    { key: "duration", label: "时长", visible: true },
    { key: "updateTime", label: "状态更新时间", visible: true },
  ]);

  // 模拟数据
  const records: LeaveRecord[] = [
    {
      id: "1",
      name: "刘露露",
      employeeNo: "Y00032",
      department: "产品部",
      approvalStatus: "完成",
      approvalResult: "通过",
      leaveType: "调休假",
      startTime: "2025-11-06 09:00",
      endTime: "2025-11-06 18:00",
      duration: "7.5小时",
      updateTime: "2025-11-05 14:51"
    },
    {
      id: "2",
      name: "英俊",
      employeeNo: "DEF0099",
      department: "测试部",
      approvalStatus: "完成",
      approvalResult: "通过",
      leaveType: "事假",
      startTime: "2025-11-06 09:00",
      endTime: "2025-11-06 12:00",
      duration: "3.0小时",
      updateTime: "2025-11-05 14:51"
    },
    {
      id: "3",
      name: "潘姗姗",
      employeeNo: "18888",
      department: "测试部",
      approvalStatus: "完成",
      approvalResult: "通过",
      leaveType: "事假",
      startTime: "2025-11-04 15:31",
      endTime: "2025-11-04 18:31",
      duration: "2.0小时",
      updateTime: "2025-11-04 15:36"
    },
    {
      id: "4",
      name: "潘姗姗",
      employeeNo: "18888",
      department: "测试部",
      approvalStatus: "完成",
      approvalResult: "拒绝",
      leaveType: "事假",
      startTime: "2025-10-21 18:16",
      endTime: "2025-10-29 15:01",
      duration: "时长",
      updateTime: "2025-10-29 13:48"
    },
    {
      id: "5",
      name: "黄玲玲",
      employeeNo: "",
      department: "测试部",
      approvalStatus: "完成",
      approvalResult: "通过",
      leaveType: "调休假",
      startTime: "2025-10-16 11:26",
      endTime: "2025-10-17 11:26",
      duration: "3.0小时",
      updateTime: "2025-10-29 13:48"
    },
    {
      id: "6",
      name: "孙成",
      employeeNo: "",
      department: "产品部、产品技术部",
      approvalStatus: "完成",
      approvalResult: "通过",
      leaveType: "产假",
      startTime: "2025-10-18 09:00",
      endTime: "2025-10-21 18:00",
      duration: "24.0小时",
      updateTime: "2025-10-21 18:50"
    },
    {
      id: "7",
      name: "何亚宁",
      employeeNo: "",
      department: "员工关系部",
      approvalStatus: "完成",
      approvalResult: "通过",
      leaveType: "年假",
      startTime: "2025-09-25 08:30",
      endTime: "2025-09-25 11:29",
      duration: "3.0小时",
      updateTime: "2025-09-25 13:11"
    },
  ];

  // 数据筛选逻辑：根据搜索条件、请假类型、审批状态等过滤数据
  const filteredRecords = records.filter((record) => {
    if (getRowDataScopeMode("leave-record", record.department) === "hide") {
      return false;
    }

    // 搜索文本筛选（匹配姓名、工号）
    if (searchText && searchText.trim() !== "") {
      const search = searchText.toLowerCase();
      const matchesSearch = 
        record.name.toLowerCase().includes(search) ||
        record.employeeNo.toLowerCase().includes(search);
      if (!matchesSearch) return false;
    }

    // 请假类型筛选
    if (leaveType && leaveType !== "" && leaveType !== "全部") {
      if (record.leaveType !== leaveType) return false;
    }

    // 审批状态筛选
    if (approvalStatus && approvalStatus !== "" && approvalStatus !== "全部") {
      if (record.approvalResult !== approvalStatus) return false;
    }

    // 这里可以添加更多筛选条件（如日期范围等）
    return true;
  });

  const totalRecords = filteredRecords.length;
  const totalPages = Math.ceil(totalRecords / pageSize);

  // 数据分页逻辑
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedRecords = filteredRecords.slice(startIndex, endIndex);

  // 获取可见列
  const visibleColumns = columns.filter(col => col.visible);

  // 导出功能
  const handleExport = () => {
    // 生成文件名
    const now = new Date();
    const fileName = `请假记录查询_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.xlsx`;
    
    // 创建模拟的Excel文件内容
    const content = "请假记录数据"; // 实际应用中这里应该是真实的Excel数据
    const blob = new Blob([content], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    // 创建下载链接并触发浏览器的保存对话框
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    
    // 清理
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 生成激活的筛选标签
  const activeFilters: FilterTag[] = [];
  
  // 请假类型筛选标签
  if (leaveType && leaveType !== "" && leaveType !== "全部") {
    activeFilters.push({
      key: "leaveType",
      label: "请假类型",
      value: leaveType
    });
  }
  
  // 审批状态筛选标签
  if (approvalStatus && approvalStatus !== "" && approvalStatus !== "全部") {
    activeFilters.push({
      key: "approvalStatus",
      label: "审批状态",
      value: approvalStatus
    });
  }

  // 移除单个筛选标签
  const handleRemoveFilter = (key: string) => {
    if (key === "leaveType") {
      setLeaveType("");
    } else if (key === "approvalStatus") {
      setApprovalStatus("");
    }
  };

  // 重置所有筛选
  const handleResetFilters = () => {
    setLeaveType("");
    setApprovalStatus("");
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
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>请假记录查询</h1>
      </div>

      {/* 主内容区 - 左侧侧边栏 + 右侧内容 */}
      <div className="flex-1 flex overflow-hidden relative">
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

        {/* 右侧主内容区 */}
        <div className="flex-1 flex flex-col overflow-hidden transition-all duration-[800ms] ease-in-out">
          {/* 筛选工具栏 - 使用 StandardFilterBar 组件 */}
          <StandardFilterBar
            horizontalPadding="40px"
            activeFilters={activeFilters}
            onRemoveFilter={handleRemoveFilter}
            onResetFilters={handleResetFilters}
            leftActions={
              canExport ? (
                <div style={{ marginLeft: '-15px' }}>
                  <FilterBarButton variant="primary" onClick={handleExport} icon={<Upload className="w-4 h-4" />}>
                    导出
                  </FilterBarButton>
                </div>
              ) : undefined
            }
            rightFilters={
              <>
                {/* 请假类型下拉框 */}
                <FilterSelect
                  value={leaveType}
                  onChange={setLeaveType}
                  options={["全部", "哺乳假", "调休假", "年假", "产假", "事假"]}
                  placeholder="请假类型"
                  width="100px"
                />

                {/* 审批状态下拉框 */}
                <FilterSelect
                  value={approvalStatus}
                  onChange={setApprovalStatus}
                  options={["全部", "进行中", "通过", "拒绝", "终止", "撤销", "删除"]}
                  placeholder="审批状态"
                  width="100px"
                />

                {/* 请假时间日期范围 */}
                <div className="flex items-center gap-2">
                  <span style={{ fontSize: "12px", color: "#333333" }}>请假时间：</span>
                  <DateRangePicker
                    startDate={leaveStartDate}
                    endDate={leaveEndDate}
                    onStartDateChange={setLeaveStartDate}
                    onEndDateChange={setLeaveEndDate}
                  />
                </div>

                {/* 状态更新时间日期范围 */}
                <div className="flex items-center gap-2">
                  <span style={{ fontSize: "12px", color: "#333333" }}>状态更新时间：</span>
                  <DateRangePicker
                    startDate={updateStartDate}
                    endDate={updateEndDate}
                    onStartDateChange={setUpdateStartDate}
                    onEndDateChange={setUpdateEndDate}
                  />
                </div>

                {/* 搜索框 */}
                <div className="relative" style={{ width: "242px" }}>
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="搜索员工姓名/工号"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full border border-[#D9D9D9] rounded-[6px] pl-10 pr-3 focus:outline-none focus:border-[#1890FF] placeholder:text-[#BFBFBF]"
                    style={{ fontSize: "12px", color: "#333333", height: "32px" }}
                  />
                </div>

                {/* 最近90天离职人员复选框 */}
                <label className="flex items-center gap-2 cursor-pointer h-8">
                  <input
                    type="checkbox"
                    checked={includeResigned}
                    onChange={(e) => setIncludeResigned(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span style={{ fontSize: "12px", color: "#333333" }}>最近90天离职人员</span>
                </label>

                {/* 自定义列组件 */}
                <CustomColumnSettings
                  columns={columns}
                  onColumnsChange={setColumns}
                />
              </>
            }
          />

          {/* 表格区域 */}
          <div
            className="flex-1 overflow-auto"
            style={{ paddingLeft: "24px", paddingRight: "24px", paddingBottom: "24px" }}
          >
            <TableScrollViewport
              isEmpty={paginatedRecords.length === 0}
              className="bg-white border border-gray-200 rounded"
            >
              <table className="w-full border-collapse" style={{ minWidth: "1000px", tableLayout: "fixed" }}>
                <thead style={{ backgroundColor: "#F6F6F6" }}>
                  <tr className="border-b border-gray-200">
                    {visibleColumns.map((col) => (
                      <th
                        key={col.key}
                        className="px-4 text-left text-sm font-normal whitespace-nowrap"
                        style={{ height: "50px", color: "#707273" }}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {paginatedRecords.length === 0 ? (
                    <TableEmptyBodySpacer colSpan={visibleColumns.length} />
                  ) : (
                    paginatedRecords.map((record) => (
                      <tr
                        key={record.id}
                        className="border-b border-gray-200"
                      >
                        {visibleColumns.map((col) => (
                          <td
                            key={col.key}
                            className="px-4 py-3 text-sm"
                            style={{ color: "#333333" }}
                          >
                            {record[col.key as keyof LeaveRecord] || "-"}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </TableScrollViewport>

            <Pagination
              totalRecords={totalRecords}
              currentPage={currentPage}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}