/**
 * 筛选栏标准规范使用示例
 * 
 * 本文件展示如何使用 StandardFilterBar 组件替换现有的筛选栏实现
 * 
 * 改造前后对比：
 * - 改造前：手动编写筛选栏HTML、手动管理间距、手动实现筛选标签
 * - 改造后：使用标准组件、自动管理间距、标准化的筛选标签
 */

import { Search, Upload } from "lucide-react";
import { useState } from "react";
import { StandardFilterBar, FilterBarButton, FilterBarSearch, FilterBarCheckbox, FilterTag } from "../shared/StandardFilterBar";
import { FilterSelect } from "../shared/FilterSelect";
import { CustomColumnSettings, ColumnConfig } from "../components/CustomColumnSettings";

export function FilterBarUsageExample() {
  // 筛选状态
  const [selectedEmployeeType, setSelectedEmployeeType] = useState("");
  const [searchText, setSearchText] = useState("");
  const [showResignedEmployees, setShowResignedEmployees] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // 自定义列配置
  const [columns, setColumns] = useState<ColumnConfig[]>([
    { key: "userId", label: "员工UserID", visible: true, required: true },
    { key: "name", label: "姓名", visible: true, required: true },
    { key: "jobNumber", label: "工号", visible: true },
  ]);

  // 构建激活的筛选标签
  const activeFilters: FilterTag[] = [];
  if (selectedEmployeeType) {
    activeFilters.push({ 
      key: `employeeType-${selectedEmployeeType}`, 
      label: "员工类型", 
      value: selectedEmployeeType 
    });
  }

  // 删除单个筛选标签
  const removeFilter = (key: string) => {
    if (key.startsWith("employeeType-")) {
      setSelectedEmployeeType("");
    }
    setCurrentPage(1);
  };

  // 重置所有筛选
  const resetAllFilters = () => {
    setSelectedEmployeeType("");
    setSearchText("");
    setCurrentPage(1);
  };

  // 处理导出
  const handleExport = () => {
    console.log("导出数据");
  };

  // 处理查看导出记录
  const handleOpenRecords = () => {
    console.log("打开导出记录");
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" 
           style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>示例页面</h1>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-hidden flex flex-col">
        
        {/* ==================== 使用标准筛选栏组件 ==================== */}
        <StandardFilterBar
          // 左侧操作按钮
          leftActions={
            <>
              <FilterBarButton 
                variant="primary" 
                icon={<Upload className="w-4 h-4" />} 
                onClick={handleExport}
              >
                导出
              </FilterBarButton>
              
              <FilterBarButton onClick={handleOpenRecords}>
                导出记录
              </FilterBarButton>
            </>
          }
          
          // 右侧筛选控件
          rightFilters={
            <>
              {/* 员工类型筛选 */}
              <FilterSelect
                value={selectedEmployeeType}
                onChange={(value) => {
                  setSelectedEmployeeType(value);
                  setCurrentPage(1);
                }}
                options={["员工类型", "无类型", "全职", "兼职", "实习", "劳务派遣", "退休返聘", "劳务外包"]}
                placeholder="员工类型"
                width="160px"
              />

              {/* 搜索框 */}
              <FilterBarSearch
                value={searchText}
                onChange={(value) => {
                  setSearchText(value);
                  setCurrentPage(1);
                }}
                placeholder="搜索员工姓名/工号"
                width="242px"
                icon={<Search className="w-4 h-4 text-gray-400" />}
              />

              {/* 离职人员复选框 */}
              <FilterBarCheckbox
                checked={showResignedEmployees}
                onChange={(checked) => {
                  setShowResignedEmployees(checked);
                  setCurrentPage(1);
                }}
                label="最近90天离职人员"
              />

              {/* 自定义列按钮 */}
              <CustomColumnSettings
                columns={columns}
                onColumnsChange={setColumns}
              />
            </>
          }
          
          // 筛选标签配置
          activeFilters={activeFilters}
          onRemoveFilter={removeFilter}
          onResetFilters={resetAllFilters}
        />

        {/* 表格区域 */}
        <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
          <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
            <div style={{ paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
                {/* 这里放置表格 */}
                <div className="border border-gray-200 rounded p-8 text-center text-gray-500">
                  表格内容区域
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * ==================== 改造前的代码对比 ====================
 * 
 * 改造前需要手动编写：
 * 
 * <div className="px-6" style={{ marginTop: '20px', marginBottom: activeFilters.length > 0 ? '0px' : '15px' }}>
 *   <div className="flex items-center gap-3 flex-wrap">
 *     {/* 左侧按钮组 *\/}
 *     <button
 *       onClick={handleExport}
 *       className="h-8 bg-blue-500 hover:bg-blue-600 text-white px-4 rounded-[6px] flex items-center gap-2"
 *       style={{ fontSize: '12px' }}
 *     >
 *       <Upload className="w-4 h-4" />
 *       导出
 *     </button>
 *     
 *     {/* 弹性空白区域 *\/}
 *     <div className="flex-1"></div>
 *     
 *     {/* 右侧控件组 *\/}
 *     <FilterSelect ... />
 *     <div className="relative" style={{ width: "242px" }}>...</div>
 *     <label className="h-8 flex items-center gap-2 cursor-pointer">...</label>
 *   </div>
 * </div>
 * 
 * {/* 筛选标签区域 *\/}
 * {activeFilters.length > 0 && (
 *   <div style={{ paddingLeft: '24px', paddingRight: '24px', marginTop: '12px', marginBottom: '12px', ... }}>
 *     {activeFilters.map((filter) => (
 *       <div key={filter.key} style={{ ... }}>
 *         <span>{filter.label}：{filter.value}</span>
 *         <button onClick={() => removeFilter(filter.key)} style={{ ... }}>×</button>
 *       </div>
 *     ))}
 *     <button onClick={resetAllFilters} style={{ ... }}>重置</button>
 *   </div>
 * )}
 * 
 * 
 * ==================== 改造后的优势 ====================
 * 
 * 1. 代码量减少：从 ~100 行减少到 ~50 行
 * 2. 样式统一：所有筛选栏自动遵循标准规范
 * 3. 间距自动：不需要手动计算和管理间距
 * 4. 易于维护：修改标准只需更新组件，不需要改所有页面
 * 5. 可读性强：语义化的组件名称，一目了然
 */
