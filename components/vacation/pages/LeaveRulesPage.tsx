import { ArrowLeft, Plus, Search, ChevronRight } from "lucide-react";
import { useVacationPermission } from "../permissions/VacationPermissionContext";
import { useState } from "react";
import { AddLeaveSidebar } from "../sidebars/AddLeaveSidebar";
import { Pagination } from "../shared/Pagination";
import { toast } from "sonner";
import { Button } from "../../ui/button";

const NURSING_LEAVE_NAME = "哺乳假";

interface LeaveRulesPageProps {
  onBack: () => void;
  showBackButton?: boolean;
  onNavigateToCityQuota: () => void;
}

interface LeaveRule {
  id?: string;
  name: string;
  unit: string;
  calculation: string;
  balanceRule: string;
  canView: string;
  scope: string;
  /** 数据权限：规则归属部门（用于管理范围判断） */
  scopeDepartment: string;
}

export function LeaveRulesPage({
  onBack,
  showBackButton = true,
  onNavigateToCityQuota,
}: LeaveRulesPageProps) {
  const { hasPermission, canOperateDataScope } = useVacationPermission();
  const canAdd = hasPermission("add-leave-rules");
  const canEdit = hasPermission("edit-leave-rules");
  const canDelete = hasPermission("delete-leave-rules");
  const canCityQuota = hasPermission("query-city-quota");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingRule, setEditingRule] = useState<LeaveRule | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingRule, setDeletingRule] = useState<LeaveRule | null>(null);

  const [leaveRulesData, setLeaveRulesData] = useState<LeaveRule[]>([
    {
      id: "1",
      name: NURSING_LEAVE_NAME,
      unit: "按天请假",
      calculation: "按工作日计算",
      balanceRule: "不限制余额",
      canView: "是",
      scope: "全公司",
      scopeDepartment: "技术部",
    },
    {
      id: "2",
      name: "调休假",
      unit: "按小时请假",
      calculation: "按工作日计算",
      balanceRule: "扣除后长自动计入假期余额",
      canView: "是",
      scope: "全公司",
      scopeDepartment: "技术开发部",
    },
    {
      id: "3",
      name: "年假",
      unit: "按小时请假",
      calculation: "按工作日计算",
      balanceRule: "每年自动发放-每年1月1日",
      canView: "是",
      scope: "全公司",
      scopeDepartment: "人力资源部",
    },
    {
      id: "4",
      name: "产假",
      unit: "按小时请假",
      calculation: "按工日计算",
      balanceRule: "不限制",
      canView: "是",
      scope: "全公司",
      scopeDepartment: "市场部",
    },
    {
      id: "5",
      name: "测试",
      unit: "按天请假",
      calculation: "按工作日计算",
      balanceRule: "手动发放",
      canView: "是",
      scope: "2个人",
      scopeDepartment: "产品部",
    },
    {
      id: "6",
      name: "事假",
      unit: "按小时请假",
      calculation: "按工作日计算",
      balanceRule: "不限制余额",
      canView: "否",
      scope: "全公司",
      scopeDepartment: "佳宇司",
    },
    {
      id: "7",
      name: "假期1测期望123",
      unit: "按小时请假",
      calculation: "按自然日计算",
      balanceRule: "每年自动发放-每年1月1日",
      canView: "否",
      scope: "25个部门",
      scopeDepartment: "行政管理部门",
    },
    {
      id: "8",
      name: "司庆",
      unit: "按半天请假",
      calculation: "按工作日计算",
      balanceRule: "每月自动发放-每月2号",
      canView: "否",
      scope: "1个部门",
      scopeDepartment: "测试部",
    },
    {
      id: "9",
      name: "假期1测期望",
      unit: "按天请假",
      calculation: "按工作日计算",
      balanceRule: "每年自动发放-每年1月1日",
      canView: "否",
      scope: "1个人",
      scopeDepartment: "产品部",
    },
    {
      id: "10",
      name: "测试21111",
      unit: "按天请假",
      calculation: "按工作日算",
      balanceRule: "每年自动发放-07-01",
      canView: "否",
      scope: "1个人",
      scopeDepartment: "人力资源部",
    },
  ]);

  const totalRecords = leaveRulesData.length;

  // 保存假期规则（新增或编辑）
  const handleSaveRule = (ruleData: any) => {
    if (isEditMode && editingRule) {
      // 编辑模式
      setLeaveRulesData(prev => prev.map(rule => 
        rule.id === editingRule.id ? { ...ruleData, id: editingRule.id } : rule
      ));
      toast.success("假期规则已更新");
    } else {
      // 新增模式
      const newRule = {
        ...ruleData,
        id: Date.now().toString()
      };
      setLeaveRulesData(prev => [newRule, ...prev]); // 添加到最前面
      toast.success("假期规则已添加");
    }
    setIsSidebarOpen(false);
    setEditingRule(null);
    setIsEditMode(false);
  };

  // 删除假期规则
  const handleDeleteRule = () => {
    if (deletingRule?.name === NURSING_LEAVE_NAME) return;
    if (deletingRule) {
      setLeaveRulesData(prev => prev.filter(rule => rule.id !== deletingRule.id));
      toast.success(`已删除假期规则"${deletingRule.name}"`);
      setDeleteDialogOpen(false);
      setDeletingRule(null);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center justify-between gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '20px' }}>
        <div className="flex items-center gap-3">
          {showBackButton && (
            <button onClick={onBack} className="rounded p-1 cursor-pointer">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
          )}
          <h1 
            className="font-bold text-[#333333]" 
            style={{ 
              fontSize: '16px',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif'
            }}
          >
            假期规则
          </h1>
        </div>
        
        {/* 更新日志按钮 */}
        <button
          onClick={() => window.open('https://alidocs.dingtalk.com/i/nodes/P7QG4Yx2Jp7xaKgjH1ddGXG4V9dEq3XD?utm_scene=team_space', '_blank')}
          className="flex items-center gap-2 bg-white text-[#1890FF] hover:opacity-80 transition-opacity"
          style={{ fontSize: '14px' }}
        >
          <div className="flex items-center justify-center w-5 h-5 rounded-full bg-[#1890FF]">
            <svg viewBox="64 64 896 896" data-icon="redo" width="0.8em" height="0.8em" fill="white" aria-hidden="true" focusable="false" style={{ transform: 'rotate(-90deg)' }}>
              <path d="M758.2 839.1C851.8 765.9 912 651.9 912 523.9 912 303 733.5 124.3 512.6 124 291.4 123.7 112 302.8 112 523.9c0 125.2 57.5 236.9 147.6 310.2 3.5 2.8 8.6 2.2 11.4-1.3l39.4-50.5c2.7-3.4 2.1-8.3-1.2-11.1-8.1-6.6-15.9-13.7-23.4-21.2a318.64 318.64 0 0 1-68.6-101.7C200.4 609 192 567.1 192 523.9s8.4-85.1 25.1-124.5c16.1-38.1 39.2-72.3 68.6-101.7 29.4-29.4 63.6-52.5 101.7-68.6C426.9 212.4 468.8 204 512 204s85.1 8.4 124.5 25.1c38.1 16.1 72.3 39.2 101.7 68.6 29.4 29.4 52.5 63.6 68.6 101.7 16.7 39.4 25.1 81.3 25.1 124.5s-8.4 85.1-25.1 124.5a318.64 318.64 0 0 1-68.6 101.7c-9.3 9.3-19.1 18-29.3 26L668.2 724a8 8 0 0 0-14.1 3l-39.6 162.2c-1.2 5 2.6 9.9 7.7 9.9l167 .8c6.7 0 10.5-7.7 6.3-12.9l-37.3-47.9z"></path>
            </svg>
          </div>
          更新日志
        </button>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 操作栏 - 页面标准一规范：距标题栏20px，高度32px */}
        <div className="px-6 flex items-center justify-between" style={{ marginTop: '20px', marginBottom: '13px', height: '32px' }}>
          <div className="flex items-center gap-3">
            {canAdd && (
              <button 
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-[6px] flex items-center gap-2 text-sm"
                style={{ height: '32px', paddingLeft: '16px', paddingRight: '16px' }}
                onClick={() => {
                  setEditingRule(null);
                  setIsSidebarOpen(true);
                }}
              >
                <Plus className="w-4 h-4" />
                新增假期规则
              </button>
            )}
            {canCityQuota && (
              <button 
                className="bg-white text-[#333333] hover:text-primary px-4 rounded-[6px] flex items-center gap-2 text-sm border border-gray-300 hover:border-primary transition-colors cursor-pointer"
                style={{ height: '32px' }}
                onClick={onNavigateToCityQuota}
              >
                城市配额规则
              </button>
            )}
          </div>
          <div className="relative" style={{ width: '242px' }}>
            <input 
              type="text" 
              placeholder="请输入关键字" 
              className="w-full pl-3 pr-10 border border-border rounded-[6px] text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              style={{ height: '32px' }}
            />
            <Search className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* 表格区域 - 距操作栏13px */}
        {/* 计算分页数据 */}
        {(() => {
          const startIndex = (currentPage - 1) * pageSize;
          const endIndex = startIndex + pageSize;
          const paginatedData = leaveRulesData.slice(startIndex, endIndex);
          
          return (
            <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingBottom: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              {/* 格 */}
              <div className="border border-white rounded relative" style={{ width: '100%', boxSizing: 'border-box' }}>
                <table className="border-collapse w-full" style={{ tableLayout: 'fixed' }}>
                  <colgroup><col style={{ width: '14%' }} /><col style={{ width: '11%' }} /><col style={{ width: '14%' }} /><col style={{ width: '24%' }} /><col style={{ width: '11%' }} /><col style={{ width: '11%' }} /><col style={{ width: '15%' }} /></colgroup>
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-gray-500 text-sm font-normal">假期名称</th>
                      <th className="px-4 py-3 text-left text-gray-500 text-sm font-normal">请假单位</th>
                      <th className="px-4 py-3 text-left text-gray-500 text-sm font-normal">计算请假时长方式</th>
                      <th className="px-4 py-3 text-left text-gray-500 text-sm font-normal">余额规则</th>
                      <th className="px-4 py-3 text-left text-gray-500 text-sm font-normal">是否带薪休假</th>
                      <th className="px-4 py-3 text-left text-gray-500 text-sm font-normal">适用范围</th>
                      <th className="px-4 py-3 text-left text-gray-500 text-sm font-normal">操作</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {paginatedData.map((rule, index) => {
                      const rowOperable = canOperateDataScope(
                        "leave-rules",
                        rule.scopeDepartment,
                      );
                      const isNursingLeave = rule.name === NURSING_LEAVE_NAME;
                      const canShowEdit = canEdit && rowOperable;
                      const canShowDelete = canDelete && rowOperable && !isNursingLeave;
                      const showDisabledDelete = isNursingLeave && rowOperable;
                      const hasRowActions = canShowEdit || canShowDelete || showDisabledDelete;
                      return (
                      <tr key={index} className="border-b border-gray-200">
                        <td className="px-4 py-3 text-gray-500 text-sm truncate" title={rule.name}>{rule.name}</td>
                        <td className="px-4 py-3 text-gray-500 text-sm">{rule.unit}</td>
                        <td className="px-4 py-3 text-gray-500 text-sm">{rule.calculation}</td>
                        <td className="px-4 py-3 text-gray-500 text-sm truncate" title={rule.balanceRule}>{rule.balanceRule}</td>
                        <td className="px-4 py-3 text-gray-500 text-sm">{rule.canView}</td>
                        <td className="px-4 py-3 text-gray-500 text-sm">{rule.scope}</td>
                        <td className="px-4 py-3">
                          {hasRowActions ? (
                            <div className="flex items-center gap-3">
                              {canShowEdit && (
                                <button
                                  onClick={() => {
                                    setEditingRule(rule);
                                    setIsSidebarOpen(true);
                                    setIsEditMode(true);
                                  }}
                                  className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                                >
                                  编辑
                                </button>
                              )}
                              {showDisabledDelete && (
                                <Button
                                  variant="ghost"
                                  disabled
                                  className="h-auto p-0 text-sm text-muted-foreground cursor-not-allowed"
                                >
                                  删除
                                </Button>
                              )}
                              {canShowDelete && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeletingRule(rule);
                                    setDeleteDialogOpen(true);
                                  }}
                                  className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer bg-transparent border-0 p-0"
                                >
                                  删除
                                </button>
                              )}
                            </div>
                          ) : null}
                        </td>
                      </tr>
                    );})}
                  </tbody>
                </table>
              </div>

              {/* 分页栏 */}
              <Pagination
                totalRecords={leaveRulesData.length}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            </div>
          );
        })()}
      </div>

      {/* 添加假期侧边栏 */}
      <AddLeaveSidebar 
        isOpen={isSidebarOpen}
        onClose={() => {
          setIsSidebarOpen(false);
          setEditingRule(null);
          setIsEditMode(false);
        }}
        editingRule={editingRule}
        onSave={handleSaveRule}
        existingRules={leaveRulesData}
      />

      {/* 删除确认对话框 */}
      {deleteDialogOpen && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.14)] flex items-start justify-center z-[1010]" style={{ paddingTop: '215px' }}>
          <div className="bg-white rounded-lg shadow-xl w-[400px]">
            <div className="p-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center" style={{ borderColor: '#fa8c16' }}>
                  <svg width="2" height="12" viewBox="0 0 2 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1V7M1 11V11.01" stroke="#fa8c16" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-normal text-gray-900 mb-2">确定删除{deletingRule?.name}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    删除后，该假期类型及关联人员的历史数据都将同步删除，且不可恢复，请谨慎操作！
                  </p>
                </div>
              </div>
            </div>
            <div className="px-6 pb-4 flex justify-end gap-2">
              <button 
                onClick={() => {
                  setDeleteDialogOpen(false);
                  setDeletingRule(null);
                }}
                className="px-6 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                style={{ minWidth: "88px" }}
              >
                取消
              </button>
              <button 
                onClick={handleDeleteRule}
                className="px-6 py-2 bg-[#1890FF] hover:bg-[#40a9ff] text-white rounded text-sm transition-colors"
                style={{ minWidth: "88px" }}
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}