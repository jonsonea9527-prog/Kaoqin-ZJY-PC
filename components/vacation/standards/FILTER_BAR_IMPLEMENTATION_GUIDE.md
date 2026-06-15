# 标准筛选栏应用实施指南

本文档说明如何将新的标准筛选栏组件应用到【假期统计报表】、【请假记录查询】和【假期权限设置】三个页面。

## 已完成的工作

### 1. 标准筛选栏组件
已创建 `/components/vacation/shared/StandardFilterBar.tsx`，包含以下组件：
- `StandardFilterBar`：主筛选栏容器
- `FilterBarButton`：标准按钮组件
- `FilterBarSearch`：标准搜索框组件
- `FilterBarCheckbox`：标准复选框组件
- `FilterTag`：筛选标签类型定义

### 2. 组件导入
已在以下页面添加标准筛选栏组件导入：
- ✅ `/components/vacation/pages/LeaveStatisticsReportPage.tsx`
- ⏳ `/components/vacation/pages/LeaveRecordQueryPage.tsx`
- ⏳ `/components/vacation/pages/LeavePermissionSettingsPage.tsx`

## 实施步骤

### 第一步：添加导入语句

在每个页面文件顶部添加：

```typescript
import { StandardFilterBar, FilterBarButton, FilterBarSearch, FilterBarCheckbox, FilterTag } from "../shared/StandardFilterBar";
```

### 第二步：使用StandardFilterBar组件

将现有的筛选栏HTML替换为标准组件。

#### 基本模式：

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
      <FilterSelect
        value={selectedType}
        onChange={setSelectedType}
        options={["类型A", "类型B"]}
        placeholder="选择类型"
        width="120px"
      />
      
      <FilterBarSearch
        value={searchText}
        onChange={setSearchText}
        placeholder="搜索关键词"
        width="242px"
        icon={<Search className="w-4 h-4 text-gray-400" />}
      />
      
      <FilterBarCheckbox
        checked={showResigned}
        onChange={setShowResigned}
        label="最近90天离职人员"
      />
    </>
  }
  
  activeFilters={activeFilters}
  onRemoveFilter={removeFilter}
  onResetFilters={resetAllFilters}
/>
```

### 第三步：构建筛选标签数据

```typescript
// 构建激活的筛选标签
const activeFilters: FilterTag[] = [];
if (selectedType) {
  activeFilters.push({ 
    key: `type-${selectedType}`, 
    label: "类型", 
    value: selectedType 
  });
}
if (selectedGroup) {
  activeFilters.push({ 
    key: `group-${selectedGroup}`, 
    label: "组别", 
    value: selectedGroup 
  });
}

// 删除单个筛选标签
const removeFilter = (key: string) => {
  if (key.startsWith("type-")) {
    setSelectedType("");
  } else if (key.startsWith("group-")) {
    setSelectedGroup("");
  }
  setCurrentPage(1);
};

// 重置所有筛选
const resetAllFilters = () => {
  setSelectedType("");
  setSelectedGroup("");
  setSearchText("");
  setCurrentPage(1);
};
```

## 页面特殊处理

### 假期统计报表页面

该页面包含特殊的时间筛选器（年/月选择），需要额外处理：

```tsx
rightFilters={
  <>
    <FilterSelect value={attendanceGroup} onChange={setAttendanceGroup} options={...} />
    <FilterSelect value={employeeType} onChange={setEmployeeType} options={...} />
    <FilterSelect value={timeFilter} onChange={setTimeFilter} options={["按年", "按月"]} />
    
    {/* 年份/月份选择器 */}
    {timeFilter === "按年" ? (
      <YearPicker value={selectedYear} onChange={setSelectedYear} />
    ) : (
      <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />
    )}
    
    <FilterBarSearch value={searchText} onChange={setSearchText} />
    <FilterBarCheckbox checked={includeResigned} onChange={setIncludeResigned} />
    
    {/* 自定义列按钮（不属于标准筛选栏，单独放置） */}
    <button onClick={() => setShowColumnSettings(true)}>...</button>
  </>
}
```

### 请假记录查询页面

该页面可能包含日期范围选择器，处理方式类似：

```tsx
rightFilters={
  <>
    <DateRangePicker value={dateRange} onChange={setDateRange} />
    <FilterSelect value={leaveType} onChange={setLeaveType} />
    <FilterBarSearch value={searchText} onChange={setSearchText} />
  </>
}
```

### 假期权限设置页面

该页面可能包含权限类型筛选，标准处理即可：

```tsx
rightFilters={
  <>
    <FilterSelect value={permissionType} onChange={setPermissionType} />
    <FilterBarSearch value={searchText} onChange={setSearchText} />
  </>
}
```

## 注意事项

1. **移除旧的间距样式**
   - 删除旧筛选栏的 `marginTop: '20px'` 和 `marginBottom: '15px'`
   - StandardFilterBar 会自动处理这些间距

2. **移除旧的筛选标签实现**
   - 删除手动编写的筛选标签HTML
   - StandardFilterBar 会自动渲染筛选标签

3. **圆角规范**
   - 按钮和搜索框：已自动应用 `6px` 圆角
   - 选择框：继续使用 `FilterSelect` 组件（4px 圆角）
   - 筛选标签：自动应用 `4px` 圆角

4. **间距规范**
   - 距离标题栏：`20px` (自动)
   - 未选择筛选时距表格：`15px` (自动)
   - 筛选标签距筛选栏：`12px` (自动)
   - 筛选标签距表格：`12px` (自动)

5. **筛选标签 Key 格式**
   - 建议格式：`{筛选类型}-{值}`
   - 例如：`employeeType-全职`、`attendanceGroup-总部考勤组`
   - 便于在 `removeFilter` 函数中识别和处理

## 验证清单

应用标准筛选栏后，请验证以下内容：

- [ ] 筛选栏距离标题栏 20px
- [ ] 未选择筛选时，筛选栏距表格 15px
- [ ] 选择筛选后，筛选标签正确显示
- [ ] 筛选标签距筛选栏 12px
- [ ] 筛选标签距表格 12px
- [ ] 按钮圆角为 6px
- [ ] 搜索框圆角为 6px
- [ ] 选择框圆角为 4px
- [ ] 筛选标签圆角为 4px
- [ ] 所有控件高度为 32px
- [ ] 所有控件字号为 12px
- [ ] 控件间距为 12px
- [ ] 筛选标签可以单独删除
- [ ] "重置"按钮可以清空所有筛选
- [ ] 删除筛选后页码重置为第一页

## 迁移示例对比

### 迁移前（旧代码）：

```tsx
<div style={{ marginLeft: '24px', marginRight: '24px', marginTop: '20px', marginBottom: '15px' }}>
  <div className="flex items-center gap-3 flex-wrap">
    <button onClick={handleExport}>导出</button>
    <div className="ml-auto flex items-center gap-3">
      <FilterSelect ... />
      <input type="text" ... />
      <label><input type="checkbox" />离职人员</label>
    </div>
  </div>
</div>
{activeFilters.length > 0 && (
  <div style={{ paddingLeft: '24px', marginTop: '12px', marginBottom: '12px' }}>
    {/* 手动渲染筛选标签 */}
  </div>
)}
```

### 迁移后（新代码）：

```tsx
<StandardFilterBar
  leftActions={<FilterBarButton variant="primary" onClick={handleExport}>导出</FilterBarButton>}
  rightFilters={
    <>
      <FilterSelect ... />
      <FilterBarSearch ... />
      <FilterBarCheckbox ... />
    </>
  }
  activeFilters={activeFilters}
  onRemoveFilter={removeFilter}
  onResetFilters={resetAllFilters}
/>
```

## 总结

应用标准筛选栏组件后，可以获得以下好处：

1. **代码量减少**：从 ~100 行减少到 ~30 行
2. **样式统一**：自动遵循设计规范
3. **间距自动**：不需要手动计算和管理
4. **易于维护**：修改标准只需更新组件
5. **可读性强**：语义化的组件名称

如有任何问题，请参考：
- 标准规范文档：`/components/vacation/standards/FILTER_BAR_STANDARD.md`
- 使用示例：`/components/vacation/standards/FILTER_BAR_USAGE_EXAMPLE.tsx`
- 已完成示例：`/components/vacation/pages/EmployeeLeaveBalancePage.tsx`
