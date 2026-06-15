# 标准筛选栏代码片段

本文档提供三个页面应用标准筛选栏的具体代码片段，可直接复制使用。

## 1. 假期统计报表页面

### 替换位置
找到 `{/* 【模块C】筛选条件和操作按钮 */}` 部分（约1997行）

### 替换前（旧代码）
```tsx
{/* 【模块C】筛选条件和操作按钮 */}
<div style={{ marginLeft: '24px', marginRight: '24px' }}>
  <div className="flex items-center gap-3 flex-wrap">
    {/* 左侧导出按钮组 */}
    <button ... >导出</button>
    <button ... >导出记录</button>
    
    {/* 右侧筛选器 */}
    <div className="ml-auto flex items-center gap-3 flex-wrap">
      <FilterSelect ... />
      ...
    </div>
  </div>
</div>

{/* 筛选标签区域 */}
{activeFilters.length > 0 && (
  <div style={{ paddingLeft: '24px', ... }}>
    {/* 手动渲染筛选标签 */}
  </div>
)}
```

### 替换后（新代码）
```tsx
{/* 【模块C】筛选条件和操作按钮 - 使用标准筛选栏 */}
<StandardFilterBar
  leftActions={
    <>
      <FilterBarButton 
        variant="primary" 
        icon={<Upload className="w-4 h-4" />}
        onClick={handleExport}
      >
        导出
      </FilterBarButton>
      
      <FilterBarButton onClick={handleOpenExportRecords}>
        导出记录
      </FilterBarButton>
    </>
  }
  
  rightFilters={
    <>
      {/* 考勤组筛选 */}
      <FilterSelect
        value={attendanceGroup}
        onChange={(value) => {
          setAttendanceGroup(value);
          setCurrentPage(1);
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
          setCurrentPage(1);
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
          setCurrentPage(1);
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
            setCurrentPage(1);
          }}
          placeholder="请选择年份"
        />
      ) : (
        <MonthPicker
          value={selectedMonth}
          onChange={(month) => {
            setSelectedMonth(month);
            setCurrentPage(1);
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
            setCurrentPage(1);
          }}
          width="242px"
        />
      </div>

      {/* 离职人员复选框 */}
      <label className="flex items-center gap-2 cursor-pointer" style={{ height: '32px' }}>
        <input
          type="checkbox"
          checked={includeResigned}
          onChange={(e) => {
            setIncludeResigned(e.target.checked);
            setCurrentPage(1);
          }}
          className="w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
        />
        <span style={{ fontSize: '12px', color: '#333333' }}>最近90天离职人员</span>
      </label>

      {/* 自定义列按钮 */}
      <button
        onClick={() => setShowColumnSettings(true)}
        className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 h-8 rounded-[6px] flex items-center gap-2"
        style={{ fontSize: '12px' }}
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
    </>
  }
  
  activeFilters={activeFilters}
  onRemoveFilter={removeFilter}
  onResetFilters={resetAllFilters}
/>
```

### 需要删除的代码
删除整个手动渲染的筛选标签区域（约2131-2206行）：
```tsx
{/* 筛选标签区域 */}
{activeFilters.length > 0 && (
  <div style={{ paddingLeft: '24px', ... }}>
    {/* 这整个区域都可以删除，StandardFilterBar会自动处理 */}
  </div>
)}
```

---

## 2. 请假记录查询页面

### 查找筛选栏位置
搜索关键字：`搜索员工姓名` 或 筛选相关的按钮组

### 示例代码（根据实际页面调整）
```tsx
<StandardFilterBar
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
  
  rightFilters={
    <>
      {/* 假期类型筛选 */}
      <FilterSelect
        value={leaveType}
        onChange={(value) => {
          setLeaveType(value);
          setCurrentPage(1);
        }}
        options={["年假", "事假", "病假", "调休"]}
        placeholder="假期类型"
        width="120px"
      />

      {/* 审批状态筛选 */}
      <FilterSelect
        value={approvalStatus}
        onChange={(value) => {
          setApprovalStatus(value);
          setCurrentPage(1);
        }}
        options={["待审批", "已通过", "已拒绝"]}
        placeholder="审批状态"
        width="120px"
      />

      {/* 日期范围选择器（如果有） */}
      <DateRangePicker
        value={dateRange}
        onChange={(range) => {
          setDateRange(range);
          setCurrentPage(1);
        }}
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
    </>
  }
  
  activeFilters={activeFilters}
  onRemoveFilter={removeFilter}
  onResetFilters={resetAllFilters}
/>
```

### 筛选标签逻辑
```typescript
// 构建筛选标签
const activeFilters: FilterTag[] = [];
if (leaveType && leaveType !== "假期类型") {
  activeFilters.push({ key: `leaveType-${leaveType}`, label: "假期类型", value: leaveType });
}
if (approvalStatus && approvalStatus !== "审批状态") {
  activeFilters.push({ key: `status-${approvalStatus}`, label: "审批状态", value: approvalStatus });
}

// 删除筛选
const removeFilter = (key: string) => {
  if (key.startsWith("leaveType-")) {
    setLeaveType("假期类型");
  } else if (key.startsWith("status-")) {
    setApprovalStatus("审批状态");
  }
  setCurrentPage(1);
};

// 重置所有筛选
const resetAllFilters = () => {
  setLeaveType("假期类型");
  setApprovalStatus("审批状态");
  setSearchText("");
  setCurrentPage(1);
};
```

---

## 3. 假期权限设置页面

### 查找筛选栏位置
搜索关键字：`权限` 或 `角色` 相关的筛选

### 示例代码（根据实际页面调整）
```tsx
<StandardFilterBar
  leftActions={
    <>
      <FilterBarButton 
        variant="primary" 
        onClick={handleAddPermission}
      >
        添加权限
      </FilterBarButton>
      
      <FilterBarButton onClick={handleBatchEdit}>
        批量编辑
      </FilterBarButton>
    </>
  }
  
  rightFilters={
    <>
      {/* 角色类型筛选 */}
      <FilterSelect
        value={roleType}
        onChange={(value) => {
          setRoleType(value);
          setCurrentPage(1);
        }}
        options={["管理员", "HR", "部门主管", "普通员工"]}
        placeholder="角色类型"
        width="120px"
      />

      {/* 权限类型筛选 */}
      <FilterSelect
        value={permissionType}
        onChange={(value) => {
          setPermissionType(value);
          setCurrentPage(1);
        }}
        options={["查看权限", "编辑权限", "审批权限", "导出权限"]}
        placeholder="权限类型"
        width="120px"
      />

      {/* 搜索框 */}
      <FilterBarSearch
        value={searchText}
        onChange={(value) => {
          setSearchText(value);
          setCurrentPage(1);
        }}
        placeholder="搜索角色/用户"
        width="242px"
        icon={<Search className="w-4 h-4 text-gray-400" />}
      />
    </>
  }
  
  activeFilters={activeFilters}
  onRemoveFilter={removeFilter}
  onResetFilters={resetAllFilters}
/>
```

### 筛选标签逻辑
```typescript
// 构建筛选标签
const activeFilters: FilterTag[] = [];
if (roleType && roleType !== "角色类型") {
  activeFilters.push({ key: `role-${roleType}`, label: "角色类型", value: roleType });
}
if (permissionType && permissionType !== "权限类型") {
  activeFilters.push({ key: `permission-${permissionType}`, label: "权限类型", value: permissionType });
}

// 删除筛选
const removeFilter = (key: string) => {
  if (key.startsWith("role-")) {
    setRoleType("角色类型");
  } else if (key.startsWith("permission-")) {
    setPermissionType("权限类型");
  }
  setCurrentPage(1);
};

// 重置所有筛选
const resetAllFilters = () => {
  setRoleType("角色类型");
  setPermissionType("权限类型");
  setSearchText("");
  setCurrentPage(1);
};
```

---

## 通用实施步骤

### 步骤1：添加导入
在文件顶部添加：
```typescript
import { StandardFilterBar, FilterBarButton, FilterBarSearch, FilterBarCheckbox, FilterTag } from "../shared/StandardFilterBar";
```

### 步骤2：定位旧筛选栏
查找以下模式的代码：
- `<div style={{ marginLeft: '24px', marginRight: '24px' }}>`
- `<div className="flex items-center gap-3">`
- 包含导出按钮和筛选控件的区域

### 步骤3：替换为StandardFilterBar
使用上述代码片段替换旧代码

### 步骤4：删除旧筛选标签
删除手动渲染筛选标签的代码块：
```tsx
{activeFilters.length > 0 && (
  <div style={{ paddingLeft: '24px', ... }}>
    {/* 删除这整个区域 */}
  </div>
)}
```

### 步骤5：验证筛选逻辑
确保 `activeFilters`、`removeFilter`、`resetAllFilters` 函数正确实现

---

## 注意事项

1. **保留特殊组件**
   - 年/月选择器（YearPicker, MonthPicker）
   - 日期范围选择器（DateRangePicker）
   - 自定义列按钮
   - 这些组件直接放在 `rightFilters` 中

2. **复选框样式调整**
   原有的复选框可以保留为 `<label>` 形式，但需调整样式：
   ```tsx
   <label className="flex items-center gap-2 cursor-pointer" style={{ height: '32px' }}>
     <input ... className="w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500" />
     <span style={{ fontSize: '12px', color: '#333333' }}>标签文本</span>
   </label>
   ```

3. **搜索框处理**
   - 如果原来使用 `SearchInput` 组件，保持不变
   - 如果原来使用原生 `<input>`，替换为 `FilterBarSearch`

4. **间距自动处理**
   - 删除所有手动设置的 `marginTop`、`marginBottom`
   - StandardFilterBar 会自动处理所有间距

5. **筛选标签Key格式**
   使用 `{类型}-{值}` 格式，例如：
   - `employeeType-全职`
   - `leaveType-年假`
   - `status-已通过`

---

## 完成验证

替换完成后，检查以下项：

- [ ] 筛选栏距标题栏 20px
- [ ] 筛选栏距表格 15px（无筛选）或 12px（有筛选）
- [ ] 按钮圆角 6px，高度 32px
- [ ] 搜索框圆角 6px，高度 32px
- [ ] 选择框圆角 4px，高度 32px
- [ ] 筛选标签圆角 4px
- [ ] 筛选标签可以单独删除
- [ ] "重置"按钮可清空所有筛选
- [ ] 删除筛选后页码重置为1

---

## 获取帮助

如有疑问，请参考：
- 标准规范：`/components/vacation/standards/FILTER_BAR_STANDARD.md`
- 使用示例：`/components/vacation/standards/FILTER_BAR_USAGE_EXAMPLE.tsx`
- 实施指南：`/components/vacation/standards/FILTER_BAR_IMPLEMENTATION_GUIDE.md`
- 已完成示例：`/components/vacation/pages/EmployeeLeaveBalancePage.tsx`
