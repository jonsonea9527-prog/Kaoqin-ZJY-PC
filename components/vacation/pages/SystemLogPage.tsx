import { ArrowLeft, Download, Search, Calendar, ArrowUp, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner@2.0.3";
import { DatePicker } from "../shared/DatePicker";
import { DateRangePicker } from "../shared/DateRangePicker";
import { Pagination } from "../shared/Pagination";
import { PersonRoleSelector, SelectedItem as PersonRoleSelectedItem } from "../../schedule-enhanced/shared/PersonRoleSelector";
import { ClearableSelect } from "../shared/ClearableSelect";
import { FilterBarButton } from "../shared/StandardFilterBar";

interface SystemLogPageProps {
  onBack: () => void;
  showBackButton?: boolean;
}

type TabType = "operation" | "message" | "expireRemind";

interface OperationLog {
  id: string;
  time: string;
  operationType: string;
  operationModule: string;
  operationUser: string;
  detailData: string;
}

interface MessageLog {
  id: string;
  pushTime: string;
  messageType: string;
  pushStatus: string;
  receivers: string;
  pushContent: string;
}

interface ExpireRemindLog {
  id: string;
  pushTime: string;
  messageType: string;
  pushStatus: string;
  receivers: string;
  pushContent: string;
  confirmType: string;
  confirmTime: string;
  confirmMethod: string;
}

/** 过期提醒确认日志：推送时间列宽（左侧固定列） */
const EXPIRE_LOG_PUSH_TIME_COL_WIDTH = 160;

export function SystemLogPage({ onBack, showBackButton = true }: SystemLogPageProps) {
  const [activeTab, setActiveTab] = useState<TabType>("operation");
  
  // 操作日志数据
  const operationLogs: OperationLog[] = [
    {
      id: "1",
      time: "2025-11-24 14:07",
      operationType: "登录后台",
      operationModule: "-",
      operationUser: "赵佳宇",
      detailData: "-"
    },
    {
      id: "2",
      time: "2025-11-24 11:55",
      operationType: "登录后台",
      operationModule: "-",
      operationUser: "赵佳宇",
      detailData: "-"
    },
    {
      id: "3",
      time: "2025-11-24 11:54",
      operationType: "编辑假期规则",
      operationModule: "假期规则",
      operationUser: "赵佳宇",
      detailData: "修改年假规则：调整假期有效期从12个月改为24个月"
    },
    {
      id: "4",
      time: "2025-11-24 10:31",
      operationType: "删除假期余额",
      operationModule: "假期余额",
      operationUser: "赵佳宇",
      detailData: "删除员工刘露露的年假余额3天"
    },
    {
      id: "5",
      time: "2025-11-24 09:45",
      operationType: "新增假期余额",
      operationModule: "假期余额",
      operationUser: "李明",
      detailData: "为员工英俊新增调休假5天，有效期至2025-12-31"
    },
    {
      id: "6",
      time: "2025-11-23 16:20",
      operationType: "编辑权限设置",
      operationModule: "权限设置",
      operationUser: "王芳",
      detailData: "修改部门经理审批权限：添加跨部门审批功能"
    },
    {
      id: "7",
      time: "2025-11-23 15:10",
      operationType: "查看统计报表",
      operationModule: "假期统计报表",
      operationUser: "赵佳宇",
      detailData: "导出2025年11月全员假期统计报表"
    },
    {
      id: "8",
      time: "2025-11-23 14:35",
      operationType: "审批请假申请",
      operationModule: "请假记录",
      operationUser: "张伟",
      detailData: "通过员工潘姗姗的年假申请，时间：2025-12-01至2025-12-03，共3天"
    },
    {
      id: "9",
      time: "2025-11-23 11:20",
      operationType: "驳回请假申请",
      operationModule: "请假记录",
      operationUser: "李明",
      detailData: "驳回员工黄玲玲的调休假申请，原因：工作安排冲突"
    },
    {
      id: "10",
      time: "2025-11-23 10:05",
      operationType: "新增假期规则",
      operationModule: "假期规则",
      operationUser: "赵佳宇",
      detailData: "创建新假期类型：育儿假，每年10天，不可跨年使用"
    },
    {
      id: "11",
      time: "2025-11-22 17:30",
      operationType: "登录后台",
      operationModule: "-",
      operationUser: "王芳",
      detailData: "-"
    },
    {
      id: "12",
      time: "2025-11-22 16:15",
      operationType: "批量导入",
      operationModule: "假期余额",
      operationUser: "佳",
      detailData: "批量导入50名员工的年假余额数据"
    },
    {
      id: "13",
      time: "2025-11-22 14:50",
      operationType: "编辑假期余额",
      operationModule: "假期余额",
      operationUser: "李明",
      detailData: "调整员工孙成的年假余额从8天改为10天"
    },
    {
      id: "14",
      time: "2025-11-22 13:25",
      operationType: "删除假期规则",
      operationModule: "假期规则",
      operationUser: "赵佳宇",
      detailData: "删除已废弃的病假规则（2024版）"
    },
    {
      id: "15",
      time: "2025-11-22 11:40",
      operationType: "查看请假记录",
      operationModule: "请假记录",
      operationUser: "张伟",
      detailData: "查询2025年11月份所有请假记录"
    },
    {
      id: "16",
      time: "2025-11-22 09:55",
      operationType: "登录后台",
      operationModule: "-",
      operationUser: "李明",
      detailData: "-"
    },
    {
      id: "17",
      time: "2025-11-21 17:10",
      operationType: "编辑权限设置",
      operationModule: "权限设置",
      operationUser: "赵佳宇",
      detailData: "修改HR管理员权限：新增假期规则编辑权限"
    },
    {
      id: "18",
      time: "2025-11-21 15:45",
      operationType: "批请",
      operationModule: "请假记录",
      operationUser: "王芳",
      detailData: "通过员工何亚宁的病假申请，时间：2025-11-22，共1天"
    },
    {
      id: "19",
      time: "2025-11-21 14:20",
      operationType: "导出数据",
      operationModule: "假期统计报表",
      operationUser: "赵佳宇",
      detailData: "导出2025年第三季度假期使用情况分析报告"
    },
    {
      id: "20",
      time: "2025-11-21 10:30",
      operationType: "登录后台",
      operationModule: "-",
      operationUser: "赵佳宇",
      detailData: "-"
    },
  ];

  // 消息推送日志数据
  const messageLogs: MessageLog[] = [
    {
      id: "1",
      pushTime: "2025-11-24 09:00",
      messageType: "假期过期提醒",
      pushStatus: "成功",
      receivers: "刘露露",
      pushContent: "您的年假将于2025-12-31到期，剩余5天，请及时使用"
    },
    {
      id: "2",
      pushTime: "2025-11-24 09:00",
      messageType: "假期过期提醒",
      pushStatus: "成功",
      receivers: "英俊",
      pushContent: "您的调休假将于2025-12-31到期，剩余3天，请及时使用"
    },
    {
      id: "3",
      pushTime: "2025-11-24 09:00",
      messageType: "假期过期提醒",
      pushStatus: "失败",
      receivers: "潘姗姗",
      pushContent: "您的年假2025-12-318"
    },
    {
      id: "4",
      pushTime: "2025-11-23 09:00",
      messageType: "假期过期提醒",
      pushStatus: "成功",
      receivers: "黄玲玲",
      pushContent: "您的年假将于2025-12-31到期，剩余10天，请及时使用"
    },
    {
      id: "5",
      pushTime: "2025-11-23 09:00",
      messageType: "假期过期提醒",
      pushStatus: "成功",
      receivers: "孙成",
      pushContent: "您的调休假将于2025-12-31到期，剩余2天，请及时使用"
    },
    {
      id: "6",
      pushTime: "2025-11-22 09:00",
      messageType: "假期过期提醒",
      pushStatus: "成功",
      receivers: "何亚宁",
      pushContent: "您的年假将于2025-12-31到期，剩余7天，请及时使用"
    },
  ];

  // 过期提醒确认日志数据（空数据状态）
  const expireRemindLogs: ExpireRemindLog[] = [];

  // 操作日志筛选条件
  const [operationFilters, setOperationFilters] = useState({
    startDate: "2025-11-24",
    endDate: "2025-11-24",
    module: "",
    searchText: "",
  });

  // 消息推送日志筛选条件
  const [messageFilters, setMessageFilters] = useState({
    startDate: "2025-11-24",
    endDate: "2025-11-24",
    messageType: "",
    receivers: "",
    searchText: "",
    includeResigned: false,
  });

  // 过期提醒确认日志筛选条件
  const [expireFilters, setExpireFilters] = useState({
    startDate: "2025-11-24",
    endDate: "2025-11-24",
    confirmType: "",
    confirmStatus: "",
    receivers: "",
    includeResigned: false,
  });

  // 接收人员选择弹窗
  const [showReceiverSelector, setShowReceiverSelector] = useState(false);
  const [receiverSelectorType, setReceiverSelectorType] = useState<"message" | "expire">("expire");

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [expirePageSize, setExpirePageSize] = useState(10);

  // 操作日志筛选逻辑
  const filteredOperationLogs = operationLogs.filter((log) => {
    // 操作模块筛选
    if (operationFilters.module && log.operationModule !== operationFilters.module) {
      return false;
    }

    // 操作用户搜索
    if (operationFilters.searchText && !log.operationUser.includes(operationFilters.searchText)) {
      return false;
    }

    // 日期范围筛选（这里可以根据需要添加）
    // ...

    return true;
  });

  // 操作日志分页逻辑
  const operationStartIndex = (currentPage - 1) * pageSize;
  const operationEndIndex = operationStartIndex + pageSize;
  const paginatedOperationLogs = filteredOperationLogs.slice(operationStartIndex, operationEndIndex);

  // 消息推送日志筛选逻辑
  const filteredMessageLogs = messageLogs.filter((log) => {
    // 消息类型筛选
    if (messageFilters.messageType && log.messageType !== messageFilters.messageType) {
      return false;
    }

    // 接收人员筛选
    if (messageFilters.receivers && messageFilters.receivers.trim() !== "" && messageFilters.receivers !== "全部") {
      const receivers = messageFilters.receivers.split("、");
      if (!receivers.some(receiver => log.receivers.includes(receiver))) {
        return false;
      }
    }

    return true;
  });

  // 消息推送日志分页逻辑
  const messageStartIndex = (currentPage - 1) * pageSize;
  const messageEndIndex = messageStartIndex + pageSize;
  const paginatedMessageLogs = filteredMessageLogs.slice(messageStartIndex, messageEndIndex);

  // 导出功能
  const handleExport = () => {
    // 生成CSV内容
    const headers = ["推送时间", "消息类型", "推送状态", "接收人员", "推送内容", "确认类型", "确认时间", "确认方式"];
    const csvContent = [
      headers.join(","),
      ...filteredExpireRemindLogs.map(log => [
        log.pushTime,
        log.messageType,
        log.pushStatus,
        log.receivers,
        `"${log.pushContent}"`, // 用引号包裹可能包含逗号的内容
        log.confirmType,
        log.confirmTime,
        log.confirmMethod,
      ].join(","))
    ].join("\n");

    // 添加BOM以支持Excel正确显示中文
    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
    
    // 创建下载链接
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    const fileName = `过期提醒确认日志_${new Date().toISOString().slice(0, 10)}.csv`;
    
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    link.style.visibility = "hidden";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // 清理URL对象
    URL.revokeObjectURL(url);
  };

  // 处理接收人员选择确认
  const handleReceiverConfirm = (selectedItems: PersonRoleSelectedItem[]) => {
    const names = selectedItems.map(item => item.name);
    const displayText = names.length > 0 ? names.join("、") : "";
    
    if (receiverSelectorType === "message") {
      setMessageFilters({ ...messageFilters, receivers: displayText });
    } else {
      setExpireFilters({ ...expireFilters, receivers: displayText });
    }
    
    setShowReceiverSelector(false);
  };

  // 过期提醒确认日志数据筛选逻辑
  const filteredExpireRemindLogs = expireRemindLogs.filter((log) => {
    // 接收人员筛选
    if (expireFilters.receivers && expireFilters.receivers.trim() !== "" && expireFilters.receivers !== "全部") {
      const receivers = expireFilters.receivers.split("、");
      if (!receivers.some(receiver => log.receivers.includes(receiver))) {
        return false;
      }
    }

    // 认筛选
    if (expireFilters.confirmType && expireFilters.confirmType !== "" && expireFilters.confirmType !== "全部") {
      if (log.confirmType !== expireFilters.confirmType) return false;
    }

    // 确认状态筛选
    if (expireFilters.confirmStatus && expireFilters.confirmStatus !== "" && expireFilters.confirmStatus !== "全部") {
      if (expireFilters.confirmStatus === "已确认" && log.confirmType === "未操作") return false;
      if (expireFilters.confirmStatus === "未确认" && log.confirmType !== "未操作") return false;
    }

    // 这里可以添加更多筛选条件（如日期范围等）
    return true;
  });

  // 过期提醒确认日志分页逻辑
  const expireStartIndex = (currentPage - 1) * expirePageSize;
  const expireEndIndex = expireStartIndex + expirePageSize;
  const paginatedExpireRemindLogs = filteredExpireRemindLogs.slice(expireStartIndex, expireEndIndex);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        {showBackButton && (
          <button onClick={onBack} className="rounded p-1 cursor-pointer">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
        )}
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>系统日志</h1>
      </div>

      {/* 标签页导航 */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 flex items-center gap-0 border-b border-[#E5E5E5]" style={{ paddingLeft: '0px' }}>
          <button
            onClick={() => {
              setActiveTab("operation");
              setCurrentPage(1);
            }}
            className={`px-4 py-3 text-sm relative transition-colors ${
              activeTab === "operation"
                ? "font-medium"
                : "hover:text-[#262626]"
            }`}
            style={{
              fontSize: '14px',
              color: activeTab === "operation" ? "#1890FF" : "#000000"
            }}
          >
            操作日志
            {activeTab === "operation" && (
              <div className="absolute bottom-0 left-0 right-0 bg-[#1890FF]" style={{ height: '3px' }} />
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab("message");
              setCurrentPage(1);
            }}
            className={`px-4 py-3 text-sm relative transition-colors ${
              activeTab === "message"
                ? "font-medium"
                : "hover:text-[#262626]"
            }`}
            style={{
              fontSize: '14px',
              color: activeTab === "message" ? "#1890FF" : "#000000"
            }}
          >
            消息推送日志
            {activeTab === "message" && (
              <div className="absolute bottom-0 left-0 right-0 bg-[#1890FF]" style={{ height: '3px' }} />
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab("expireRemind");
              setCurrentPage(1);
            }}
            className={`px-4 py-3 text-sm relative transition-colors ${
              activeTab === "expireRemind"
                ? "font-medium"
                : "hover:text-[#262626]"
            }`}
            style={{
              fontSize: '14px',
              color: activeTab === "expireRemind" ? "#1890FF" : "#000000"
            }}
          >
            过期提醒确认日志
            {activeTab === "expireRemind" && (
              <div className="absolute bottom-0 left-0 right-0 bg-[#1890FF]" style={{ height: '3px' }} />
            )}
          </button>
        </div>
      </div>

      {/* 标签页内容区域 */}
      <div className="flex-1 overflow-y-auto">
        {/* 操作日志 */}
        {activeTab === "operation" && (
          <div className="bg-white">
            {/* 筛选栏 */}
            <div className="border-b border-transparent px-6 py-4">
              <div className="flex items-center justify-end gap-3 flex-wrap">
                {/* 时间范围 */}
                <DateRangePicker
                  startDate={operationFilters.startDate}
                  endDate={operationFilters.endDate}
                  onStartDateChange={(value) => setOperationFilters({ ...operationFilters, startDate: value })}
                  onEndDateChange={(value) => setOperationFilters({ ...operationFilters, endDate: value })}
                />

                {/* 操作模块 */}
                <ClearableSelect
                  value={operationFilters.module}
                  onChange={(value) => setOperationFilters({ ...operationFilters, module: value })}
                  placeholder="操作模块"
                  options={[
                    { value: "管理后台", label: "管理后台" },
                    { value: "假期规则", label: "假期规则" },
                    { value: "假期余额", label: "假期余额" },
                    { value: "假期统计报表", label: "假期统计报表" },
                    { value: "请假记录", label: "请假记录" },
                    { value: "权限设置", label: "权限设置" },
                  ]}
                  width="120px"
                />

                {/* 名称搜索 */}
                <div className="relative" style={{ width: "242px" }}>
                  <input
                    type="text"
                    placeholder="操作用户"
                    value={operationFilters.searchText}
                    onChange={(e) => setOperationFilters({ ...operationFilters, searchText: e.target.value })}
                    className="w-full border border-gray-300 rounded-[6px] pl-3 pr-10 text-sm focus:outline-none focus:border-blue-500"
                    style={{ height: "32px" }}
                  />
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            {/* 主内容区 */}
            <div className="px-6 pb-6">
              <div className="flex flex-col">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse" style={{ minWidth: '800px' }}>
                    <thead className="bg-gray-50 border-t border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm text-gray-500" style={{ width: '140px' }}>
                          时间
                        </th>
                        <th className="px-4 py-3 text-left text-sm text-gray-500" style={{ width: '140px' }}>
                          操作类型
                        </th>
                        <th className="px-4 py-3 text-left text-sm text-gray-500" style={{ width: '140px' }}>
                          操作模块
                        </th>
                        <th className="px-4 py-3 text-left text-sm text-gray-500" style={{ width: '140px' }}>
                          操作用户
                        </th>
                        <th className="px-4 py-3 text-left text-sm text-gray-500">
                          详细数据
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {paginatedOperationLogs.map((log, index) => (
                        <tr
                          key={log.id}
                          className="border-b border-gray-200"
                        >
                          <td className="px-4 py-3 text-sm text-gray-500" style={{ width: '140px' }}>
                            {log.time}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500" style={{ width: '140px' }}>
                            {log.operationType}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500" style={{ width: '140px' }}>
                            {log.operationModule}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500" style={{ width: '140px' }}>
                            {log.operationUser}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {log.detailData}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 分页栏 */}
                <Pagination
                  totalRecords={filteredOperationLogs.length}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                />
              </div>
            </div>

            {/* 底部空白区域 */}
            <div style={{ height: '100px' }} />
          </div>
        )}

        {/* 消息推送日志 */}
        {activeTab === "message" && (
          <div className="bg-white">
            {/* 筛选栏 */}
            <div className="border-b border-transparent px-6 py-4">
              <div className="flex items-center justify-end gap-3 flex-wrap">
                {/* 时间范围 */}
                <div className="flex items-center gap-2">
                  <span className="text-sm" style={{ color: "#666666" }}>时间：</span>
                  <DateRangePicker
                    startDate={messageFilters.startDate}
                    endDate={messageFilters.endDate}
                    onStartDateChange={(value) => setMessageFilters({ ...messageFilters, startDate: value })}
                    onEndDateChange={(value) => setMessageFilters({ ...messageFilters, endDate: value })}
                  />
                </div>

                {/* 消息类型 */}
                <div className="flex items-center gap-2">
                  <span className="text-sm" style={{ color: "#666666" }}>消息类型：</span>
                  <ClearableSelect
                    value={messageFilters.messageType}
                    onChange={(value) => setMessageFilters({ ...messageFilters, messageType: value })}
                    placeholder="全部"
                    options={[
                      { value: "假期过期提醒", label: "假期过期提醒" },
                    ]}
                    width="120px"
                  />
                </div>

                {/* 接收人员 */}
                <div className="flex items-center gap-2">
                  <span className="text-sm" style={{ color: "#666666" }}>接收人员：</span>
                  <input
                    type="text"
                    value={messageFilters.receivers || "全部"}
                    onClick={() => {
                      setShowReceiverSelector(true);
                      setReceiverSelectorType("message");
                    }}
                    readOnly
                    className="px-3 border border-gray-300 rounded text-sm cursor-pointer hover:border-blue-500 transition-colors"
                    style={{ 
                      color: messageFilters.receivers ? "#333333" : "#999999", 
                      width: "120px",
                      height: "32px"
                    }}
                  />
                </div>

                {/* 离职人员复选框 */}
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={messageFilters.includeResigned}
                    onChange={(e) => setMessageFilters({ ...messageFilters, includeResigned: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span style={{ color: "#666666" }}>包含90内离职人员</span>
                </label>
              </div>
            </div>

            {/* 表格区域 */}
            <div className="px-6 pb-6">
              <div className="flex flex-col">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse" style={{ minWidth: '800px' }}>
                    <thead className="bg-gray-50 border-t border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm text-gray-500">
                          推送时间
                        </th>
                        <th className="px-4 py-3 text-left text-sm text-gray-500">
                          消息类型
                        </th>
                        <th className="px-4 py-3 text-left text-sm text-gray-500">
                          推送状态
                        </th>
                        <th className="px-4 py-3 text-left text-sm text-gray-500">
                          接收人员
                        </th>
                        <th className="px-4 py-3 text-left text-sm text-gray-500">
                          推送内容
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {paginatedMessageLogs.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-4 py-16 text-center">
                            <div className="flex flex-col items-center gap-2">
                              <div className="text-gray-400 text-sm">暂无数据</div>
                            </div>
                          </td>
                        </tr>
                      )}
                      {paginatedMessageLogs.map((log, index) => (
                        <tr
                          key={log.id}
                          className="border-b border-gray-200"
                        >
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {log.pushTime}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {log.messageType}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {log.pushStatus}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {log.receivers}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {log.pushContent}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 分页 */}
                <Pagination
                  totalRecords={filteredMessageLogs.length}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                />
              </div>
            </div>
          </div>
        )}

        {/* 过期提醒确认日志 */}
        {activeTab === "expireRemind" && (
          <div className="bg-white">
            {/* 筛选栏 */}
            <div className="border-b border-transparent px-6 py-4">
              <div className="flex items-center justify-between mb-3">
                {/* 导出按钮 */}
                <FilterBarButton variant="primary" onClick={handleExport} icon={<Upload className="w-4 h-4" />}>
                  导出
                </FilterBarButton>

                <div className="flex items-center gap-3 flex-wrap">
                  {/* 时间范围 */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm" style={{ color: "#333333" }}>时间：</span>
                    <DateRangePicker
                      startDate={expireFilters.startDate}
                      endDate={expireFilters.endDate}
                      onStartDateChange={(value) => setExpireFilters({ ...expireFilters, startDate: value })}
                      onEndDateChange={(value) => setExpireFilters({ ...expireFilters, endDate: value })}
                    />
                  </div>

                  {/* 确认类型 */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm" style={{ color: "#333333" }}>确认类型：</span>
                    <ClearableSelect
                      value={expireFilters.confirmType}
                      onChange={(value) => setExpireFilters({ ...expireFilters, confirmType: value })}
                      placeholder="全部"
                      options={[
                        { value: "未操作", label: "未操作" },
                        { value: "员工点击确认", label: "员工点击确认" },
                        { value: "系统自动确认", label: "系统自动确认" },
                      ]}
                      width="120px"
                    />
                  </div>

                  {/* 确认状态 */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm" style={{ color: "#333333" }}>确认状态：</span>
                    <ClearableSelect
                      value={expireFilters.confirmStatus}
                      onChange={(value) => setExpireFilters({ ...expireFilters, confirmStatus: value })}
                      placeholder="全部"
                      options={[
                        { value: "未确认", label: "未确认" },
                        { value: "已确认", label: "已确认" },
                      ]}
                      width="120px"
                    />
                  </div>

                  {/* 接收人员 */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm" style={{ color: "#333333" }}>接收人员：</span>
                    <input
                      type="text"
                      value={expireFilters.receivers || "全部"}
                      onClick={() => {
                        setShowReceiverSelector(true);
                        setReceiverSelectorType("expire");
                      }}
                      readOnly
                      className="px-3 border border-gray-300 rounded text-sm cursor-pointer hover:border-blue-500 transition-colors"
                      style={{ 
                        color: expireFilters.receivers ? "#333333" : "#999999", 
                        width: "120px",
                        height: "32px"
                      }}
                    />
                  </div>

                  {/* 离职人员复选框 */}
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={expireFilters.includeResigned}
                      onChange={(e) => setExpireFilters({ ...expireFilters, includeResigned: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span style={{ color: "#333333" }}>包含30天内离职人员</span>
                  </label>
                </div>
              </div>
            </div>

            {/* 表格区域：首列推送时间固定，其余列横向滚动 */}
            <div className="px-6 pb-6">
              <div className="flex flex-col">
                <div
                  className="border-y border-gray-200 rounded relative overflow-x-auto"
                  style={{ width: "100%", boxSizing: "border-box" }}
                >
                  <table className="border-collapse" style={{ minWidth: 1180, tableLayout: "fixed", width: "100%" }}>
                    <colgroup>
                      <col style={{ width: EXPIRE_LOG_PUSH_TIME_COL_WIDTH }} />
                      <col style={{ width: 120 }} />
                      <col style={{ width: 100 }} />
                      <col style={{ width: 120 }} />
                      <col style={{ width: 280 }} />
                      <col style={{ width: 120 }} />
                      <col style={{ width: 160 }} />
                      <col style={{ width: 120 }} />
                    </colgroup>
                    <thead style={{ backgroundColor: "#F6F6F6" }}>
                      <tr className="border-b border-gray-200">
                        <th
                          className="px-4 text-left text-sm sticky left-0 z-20 whitespace-nowrap font-normal"
                          style={{
                            width: EXPIRE_LOG_PUSH_TIME_COL_WIDTH,
                            minWidth: EXPIRE_LOG_PUSH_TIME_COL_WIDTH,
                            maxWidth: EXPIRE_LOG_PUSH_TIME_COL_WIDTH,
                            height: 50,
                            color: "#707273",
                            backgroundColor: "#F6F6F6",
                            boxShadow: "6px 0 12px -4px rgba(0, 0, 0, 0.12), 2px 0 4px rgba(0, 0, 0, 0.06)",
                          }}
                        >
                          推送时间
                        </th>
                        <th className="px-4 text-left text-sm whitespace-nowrap font-normal" style={{ height: 50, color: "#707273" }}>
                          消息类型
                        </th>
                        <th className="px-4 text-left text-sm whitespace-nowrap font-normal" style={{ height: 50, color: "#707273" }}>
                          推送状态
                        </th>
                        <th className="px-4 text-left text-sm whitespace-nowrap font-normal" style={{ height: 50, color: "#707273" }}>
                          接收人员
                        </th>
                        <th className="px-4 text-left text-sm whitespace-nowrap font-normal" style={{ height: 50, color: "#707273" }}>
                          推送内容
                        </th>
                        <th className="px-4 text-left text-sm whitespace-nowrap font-normal" style={{ height: 50, color: "#707273" }}>
                          确认类型
                        </th>
                        <th className="px-4 text-left text-sm whitespace-nowrap font-normal" style={{ height: 50, color: "#707273" }}>
                          确认时间
                        </th>
                        <th className="px-4 text-left text-sm whitespace-nowrap font-normal" style={{ height: 50, color: "#707273" }}>
                          确认方式
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {paginatedExpireRemindLogs.length === 0 ? (
                        <tr>
                          <td
                            className="sticky left-0 bg-white z-10 border-b border-gray-200"
                            style={{
                              width: EXPIRE_LOG_PUSH_TIME_COL_WIDTH,
                              minWidth: EXPIRE_LOG_PUSH_TIME_COL_WIDTH,
                              maxWidth: EXPIRE_LOG_PUSH_TIME_COL_WIDTH,
                              boxShadow: "6px 0 12px -4px rgba(0, 0, 0, 0.12), 2px 0 4px rgba(0, 0, 0, 0.06)",
                            }}
                          />
                          <td colSpan={7} className="px-4 text-center border-b border-gray-200" style={{ height: 280 }}>
                            <span className="text-sm" style={{ color: "#999999" }}>暂无数据</span>
                          </td>
                        </tr>
                      ) : (
                        paginatedExpireRemindLogs.map((log) => (
                          <tr key={log.id} className="border-b border-gray-200 hover:bg-gray-50 group">
                            <td
                              className="px-4 py-3 text-sm text-gray-500 sticky left-0 bg-white group-hover:bg-gray-50 z-10 whitespace-nowrap"
                              style={{
                                width: EXPIRE_LOG_PUSH_TIME_COL_WIDTH,
                                minWidth: EXPIRE_LOG_PUSH_TIME_COL_WIDTH,
                                maxWidth: EXPIRE_LOG_PUSH_TIME_COL_WIDTH,
                                boxShadow: "6px 0 12px -4px rgba(0, 0, 0, 0.12), 2px 0 4px rgba(0, 0, 0, 0.06)",
                              }}
                            >
                              {log.pushTime}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{log.messageType}</td>
                            <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{log.pushStatus}</td>
                            <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{log.receivers}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">{log.pushContent}</td>
                            <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{log.confirmType}</td>
                            <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{log.confirmTime}</td>
                            <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{log.confirmMethod}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* 分页 */}
                <Pagination
                  totalRecords={filteredExpireRemindLogs.length}
                  currentPage={currentPage}
                  pageSize={expirePageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={(size) => {
                    setExpirePageSize(size);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 使用标准的选部门与人员弹窗组件 */}
      <PersonRoleSelector
        isOpen={showReceiverSelector}
        onClose={() => setShowReceiverSelector(false)}
        onConfirm={handleReceiverConfirm}
        title="选择部门与人员"
        showTabs={false}
        defaultTab="org"
        allowSelectDepartment={true}
      />
    </div>
  );
}