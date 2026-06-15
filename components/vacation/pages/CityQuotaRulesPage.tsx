import { ArrowLeft, Search, Plus } from "lucide-react";
import { useState } from "react";
import { useVacationPermission } from "../permissions/VacationPermissionContext";
import { AddCityQuotaSidebar } from "../sidebars/AddCityQuotaSidebar";
import { toast } from "sonner@2.0.3";
import { Pagination } from "../shared/Pagination";

interface CityQuotaRule {
  id: number;
  ruleName: string;
  leaveType: string;
  cities: string[];
  quotas: string[];
  conditions: string[];
}

interface CityQuotaRulesPageProps {
  onBack: () => void;
}

export function CityQuotaRulesPage({ onBack }: CityQuotaRulesPageProps) {
  const { hasPermission } = useVacationPermission();
  const canAdd = hasPermission("add-city-quota");
  const canEdit = hasPermission("edit-city-quota");
  const canDelete = hasPermission("delete-city-quota");

  const [searchText, setSearchText] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<CityQuotaRule | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingRuleId, setDeletingRuleId] = useState<number | null>(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [rules, setRules] = useState<CityQuotaRule[]>([
    {
      id: 1,
      ruleName: "1235",
      leaveType: "普通假期",
      cities: ["苏州,创意产业园9栋4楼", "其他城市"],
      quotas: ["6", "0"],
      conditions: ["-"],
    },
    {
      id: 2,
      ruleName: "123456789012345678901234567890123456789012345678901234567890123456",
      leaveType: "普通假期",
      cities: ["创意产业园9栋4楼", "其他城市"],
      quotas: ["10", "5"],
      conditions: ["0123456789012345678901234567890123456789012345", "其他城市 5"],
    },
    {
      id: 3,
      ruleName: "1",
      leaveType: "普儿假",
      cities: ["北京", "其他城市"],
      quotas: ["2", "0"],
      conditions: ["子女年龄小于3岁", "子女年龄小于2岁"],
    },
    {
      id: 4,
      ruleName: "123456",
      leaveType: "普通假期",
      cities: ["其他城市"],
      quotas: ["5"],
      conditions: ["-"],
    },
    {
      id: 5,
      ruleName: "12345",
      leaveType: "普通假期",
      cities: ["创意产业园(苏州)", "其他城市"],
      quotas: ["5", "5"],
      conditions: ["-"],
    },
    {
      id: 6,
      ruleName: "测试111",
      leaveType: "普通假期",
      cities: ["1", "其他城市"],
      quotas: ["", "5"],
      conditions: ["-"],
    },
    {
      id: 7,
      ruleName: "苏州市配额",
      leaveType: "普通假期",
      cities: ["创意产业园(苏州)", "其他城市"],
      quotas: ["2", "5"],
      conditions: ["-"],
    },
  ]);

  // 搜索过滤
  const filteredRules = rules.filter((rule) => {
    if (!searchText) return true;
    const searchLower = searchText.toLowerCase();
    return (
      rule.ruleName.toLowerCase().includes(searchLower) ||
      rule.cities.some((city) => city.toLowerCase().includes(searchLower))
    );
  });

  // 分页
  const totalRecords = filteredRules.length;
  const totalPages = Math.ceil(totalRecords / pageSize);
  const paginatedRules = filteredRules.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleEdit = (rule: CityQuotaRule) => {
    setEditingRule(rule);
    setIsSidebarOpen(true);
  };

  const handleDelete = (id: number) => {
    setDeletingRuleId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deletingRuleId !== null) {
      setRules(rules.filter((rule) => rule.id !== deletingRuleId));
      toast.success("删除成功");
      setShowDeleteDialog(false);
      setDeletingRuleId(null);
    }
  };

  const handleAddNew = () => {
    setEditingRule(null);
    setIsSidebarOpen(true);
  };

  const handleSave = (data: Partial<CityQuotaRule>) => {
    if (editingRule) {
      // 编辑
      setRules(
        rules.map((rule) =>
          rule.id === editingRule.id ? { ...rule, ...data } : rule
        )
      );
      toast.success("修改成功");
    } else {
      // 新增 - 添加到数组开头，显示在表格第一行
      const newRule: CityQuotaRule = {
        id: Math.max(...rules.map((r) => r.id)) + 1,
        ruleName: data.ruleName || "",
        leaveType: data.leaveType || "普通假期",
        cities: data.cities || [""],
        quotas: data.quotas || [""],
        conditions: data.conditions || ["-"],
      };
      setRules([newRule, ...rules]);
      toast.success("添加成功");
    }
    setIsSidebarOpen(false);
    setEditingRule(null);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <button onClick={onBack} className="rounded p-1 cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>城市配额规则</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-y-auto">
        {/* 操作栏 - 页面标准一规范 */}
        <div className="px-6 flex items-center justify-between" style={{ marginTop: '20px', marginBottom: '13px', height: '32px' }}>
          {canAdd ? (
            <button
              onClick={handleAddNew}
              className="text-white rounded-[6px] flex items-center gap-2"
              style={{ 
                width: '163px', 
                height: '32px', 
                fontSize: '14px', 
                paddingLeft: '16px', 
                paddingRight: '16px',
                backgroundColor: '#1890FF',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0c7cd5'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
            >
              <Plus className="w-4 h-4" />
              新增城市配额规则
            </button>
          ) : (
            <div />
          )}
          
          <div className="relative">
            <input
              type="text"
              placeholder="请输入关键字"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="border border-gray-300 rounded-[6px] pl-3 pr-10 focus:outline-none focus:border-blue-500"
              style={{ width: '240px', height: '32px', fontSize: '12px' }}
            />
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* 表格区域 */}
        <div className="px-6">
          <div className="bg-white">
            {/* 表格 */}
            <div className="overflow-x-auto">
              <table className="w-full" style={{ minWidth: '800px' }}>
                <thead className="bg-gray-50 border-t border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm text-gray-500 w-1/6 border-r border-gray-200">
                      规则名称
                    </th>
                    <th className="px-4 py-3 text-left text-sm text-gray-500 w-1/6 border-r border-gray-200">
                      适用假期类型
                    </th>
                    <th className="px-4 py-3 text-left text-sm text-gray-500 w-1/6 border-r border-gray-200">
                      城市
                    </th>
                    <th className="px-4 py-3 text-left text-sm text-gray-500 w-1/6 border-r border-gray-200">
                      额度设置
                    </th>
                    <th className="px-4 py-3 text-left text-sm text-gray-500 w-1/6 border-r border-gray-200">
                      配额条件
                    </th>
                    <th className="px-4 py-3 text-left text-sm text-gray-500 w-1/6">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {paginatedRules.map((rule) => {
                    const maxRows = Math.max(rule.cities.length, rule.quotas.length, rule.conditions.length);
                    return Array.from({ length: maxRows }).map((_, rowIndex) => (
                      <tr
                        key={`${rule.id}-${rowIndex}`}
                        className={rowIndex === maxRows - 1 ? "border-b border-gray-200" : ""}
                      >
                        {rowIndex === 0 && (
                          <td 
                            className="px-4 py-3 text-sm text-gray-500 break-all border-r border-gray-200" 
                            rowSpan={maxRows}
                          >
                            {rule.ruleName}
                          </td>
                        )}
                        {rowIndex === 0 && (
                          <td 
                            className="px-4 py-3 text-sm text-gray-500 border-r border-gray-200" 
                            rowSpan={maxRows}
                          >
                            {rule.leaveType}
                          </td>
                        )}
                        <td className={`px-4 py-3 text-sm text-gray-500 break-all border-r border-gray-200 ${rowIndex > 0 ? 'border-t border-gray-200' : ''}`}>
                          {rule.cities[rowIndex] || "-"}
                        </td>
                        <td className={`px-4 py-3 text-sm text-gray-500 border-r border-gray-200 ${rowIndex > 0 ? 'border-t border-gray-200' : ''}`}>
                          {rule.quotas[rowIndex] || "-"}
                        </td>
                        <td className={`px-4 py-3 text-sm text-gray-500 break-all border-r border-gray-200 ${rowIndex > 0 ? 'border-t border-gray-200' : ''}`}>
                          {rule.conditions[rowIndex] || "-"}
                        </td>
                        {rowIndex === 0 && (
                          <td className="px-4 py-3" rowSpan={maxRows}>
                            {canEdit || canDelete ? (
                              <div className="flex items-center gap-3">
                                {canEdit && (
                                  <button
                                    onClick={() => handleEdit(rule)}
                                    className="text-blue-600 hover:text-blue-700 text-sm"
                                  >
                                    编辑
                                  </button>
                                )}
                                {canDelete && (
                                  <button
                                    onClick={() => handleDelete(rule.id)}
                                    className="text-blue-600 hover:text-blue-700 text-sm"
                                  >
                                    删除
                                  </button>
                                )}
                              </div>
                            ) : null}
                          </td>
                        )}
                      </tr>
                    ));
                  })}
                </tbody>
              </table>
            </div>

            {/* 分页 */}
            <Pagination
              totalRecords={totalRecords}
              currentPage={currentPage}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        </div>
        
        {/* 底部空白区域 */}
        <div style={{ height: '100px' }}></div>
      </div>

      {/* 删除确认对话框 */}
      {showDeleteDialog && (
        <>
          <div
            className="fixed inset-0 bg-[rgba(0,0,0,0.18)] bg-opacity-30 z-[1001]"
            onClick={() => setShowDeleteDialog(false)}
          ></div>
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl z-[1010]" style={{ width: '416px', minHeight: '142px' }}>
            <div className="px-6 py-6 flex flex-col gap-4">
              {/* 上方：警告图标 + 文本 */}
              <div className="flex items-start gap-3">
                {/* 橙色圆形警告图标 */}
                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" viewBox="0 0 20 20">
                  <circle cx="10" cy="10" r="9" fill="#FF9800" />
                  <text x="10" y="14.5" fontSize="12" fontWeight="bold" fill="white" textAnchor="middle" fontFamily="serif">i</text>
                </svg>
                <span className="text-sm text-gray-900 flex-1 break-all">
                  确定删除{deletingRuleId !== null ? rules.find(r => r.id === deletingRuleId)?.ruleName : '测试'}？
                </span>
              </div>
              
              {/* 下方：按钮组 - 右对齐 */}
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowDeleteDialog(false)}
                  className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm transition-colors bg-white"
                >
                  取消
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 text-white rounded text-sm hover:opacity-90 transition-colors"
                  style={{ backgroundColor: '#1890FF' }}
                >
                  删除
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 添加/编辑侧边栏 */}
      <AddCityQuotaSidebar
        isOpen={isSidebarOpen}
        onClose={() => {
          setIsSidebarOpen(false);
          setEditingRule(null);
        }}
        onSave={handleSave}
        editingRule={editingRule}
      />
    </div>
  );
}