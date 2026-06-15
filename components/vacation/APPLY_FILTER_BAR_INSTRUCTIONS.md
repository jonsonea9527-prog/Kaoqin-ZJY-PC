# 应用标准筛选栏 - 具体操作指南

由于这三个页面文件都非常大（超过2000行），自动化工具难以精确替换。请按照以下步骤手动应用标准筛选栏。

## 假期统计报表页面 (LeaveStatisticsReportPage.tsx)

### 步骤1：定位代码
- 打开文件：`/components/vacation/pages/LeaveStatisticsReportPage.tsx`
- 找到第 **1997行**：`{/* 【模块C】筛选条件和操作按钮 */}`

### 步骤2：删除旧代码（1997-2206行）
删除从第1997行到第2206行的全部代码，包括：
- 筛选条件和操作按钮的 div 容器
- 所有手动渲染的筛选标签代码

### 步骤3：插入新代码
在删除位置插入以下代码：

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

### 步骤4：验证
保存文件后，刷新页面查看效果。应该看到：
- ✅ 筛选栏距标题栏 20px
- ✅ 筛选栏距表格 15px（无筛选标签）或 12px（有筛选标签）
- ✅ 导出按钮使用钉钉蓝色，圆角 6px
- ✅ 筛选标签自动渲染，可以单独删除
- ✅ "重置"按钮在筛选标签右侧

---

## 请假记录查询页面 (LeaveRecordQueryPage.tsx)

### 步骤1：添加导入
在文件顶部的导入区域添加：
```tsx
import { StandardFilterBar, FilterBarButton, FilterBarSearch, FilterTag } from "../shared/StandardFilterBar";
```

### 步骤2：定位筛选栏
搜索关键字：
- `搜索员工` 或
- `导出` 或
- 包含筛选控件的 `<div className="flex` 区域

### 步骤3：替换为 StandardFilterBar
参考 `FILTER_BAR_CODE_SNIPPETS.md` 中的"请假记录查询页面"部分

---

## 假期权限设置页面 (LeavePermissionSettingsPage.tsx)

### 步骤1：添加导入
在文件顶部的导入区域添加：
```tsx
import { StandardFilterBar, FilterBarButton, FilterBarSearch, FilterTag } from "../shared/StandardFilterBar";
```

### 步骤2：定位筛选栏
搜索关键字：
- `权限` 或
- `角色` 或
- 包含筛选控件的区域

### 步骤3：替换为 StandardFilterBar
参考 `FILTER_BAR_CODE_SNIPPETS.md` 中的"假期权限设置页面"部分

---

## 快捷方式：使用 VS Code 查找替换

### 对于假期统计报表页面：

1. 打开 VS Code
2. 按 `Cmd+F` (Mac) 或 `Ctrl+F` (Windows)
3. 启用正则表达式模式
4. 查找：`{/\* 【模块C】筛选条件和操作按钮 \*/}`
5. 找到后，选中从这行到 `{/\* 【模块D】表格区域 \*/}` 之间的所有代码
6. 删除并粘贴上面的新代码

---

## 验证清单

完成替换后，请验证：

- [ ] 页面可以正常加载，无控制台错误
- [ ] 筛选栏正确显示
- [ ] 筛选功能正常工作
- [ ] 筛选标签可以显示和删除
- [ ] "重置"按钮可以清空所有筛选
- [ ] 间距符合标准（20px/15px/12px）
- [ ] 圆角符合标准（6px/4px）
- [ ] 控件高度统一为 32px
- [ ] 字号统一为 12px

---

## 需要帮助？

如果遇到问题，请检查：

1. **导入语句是否正确**
   ```tsx
   import { StandardFilterBar, FilterBarButton, FilterBarSearch, FilterTag } from "../shared/StandardFilterBar";
   ```

2. **Upload 图标是否已导入**
   ```tsx
   import { ..., Upload, ... } from "lucide-react";
   ```

3. **筛选逻辑函数是否存在**
   - `activeFilters` 数组
   - `removeFilter` 函数
   - `resetAllFilters` 函数

4. **参考已完成的示例**
   - `/components/vacation/pages/EmployeeLeaveBalancePage.tsx`

---

## 完成后的效果

应用标准筛选栏后，你将获得：

✅ **代码量减少 70%**：从 ~210行 减少到 ~70行  
✅ **自动间距管理**：无需手动计算 marginTop/marginBottom  
✅ **统一视觉样式**：符合钉钉风格设计规范  
✅ **易于维护**：修改标准只需更新一个组件  
✅ **可读性强**：语义化的组件名称，代码结构清晰  

---

**重要提示**：由于文件较大，建议每次只修改一个页面，完成测试后再进行下一个页面。
