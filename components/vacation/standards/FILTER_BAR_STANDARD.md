# 筛选栏标准规范

## 概述
本文档定义了假期管理模块中筛选栏的统一设计规范，包括位置、间距、圆角、筛选标签等视觉和交互标准。

## 设计规范

### 1. 位置与间距规范

#### 筛选栏主体
- **距离标题栏（上方）**：`20px` (marginTop)
- **距离表格（下方）**：
  - 未选择筛选项时：`15px` (marginBottom)
  - 选择筛选项时：`0px` (筛选标签区域承担间距)
- **水平内边距**：`24px` (paddingLeft/paddingRight)

#### 筛选标签区域
- **距离筛选栏（上方）**：`12px` (marginTop)
- **距离表格（下方）**：`12px` (marginBottom)
- **水平内边距**：`24px` (paddingLeft/paddingRight)
- **标签间距**：`8px` (gap)

### 2. 控件圆角规范

| 控件类型 | 圆角大小 |
|---------|---------|
| 按钮 | `6px` |
| 搜索框 | `6px` |
| 选择框（下拉框） | `4px` |
| 筛选标签 | `4px` |

### 3. 控件尺寸规范

| 属性 | 值 |
|-----|-----|
| 控件高度 | `32px` (h-8) |
| 字体大小 | `12px` |
| 控件间距 | `12px` (gap-3) |

### 4. 筛选标签样式规范

| 属性 | 值 |
|-----|-----|
| 背景色 | `#F5F5F5` |
| 边框 | `1px solid #E8E8E8` |
| 圆角 | `4px` |
| 内边距 | `4px 8px` |
| 字体大小 | `12px` |
| 文字颜色 | `#333333` |
| 删除按钮颜色 | `#999999` (hover: `#666666`) |
| 重置按钮颜色 | `#1890FF` |

## 使用方式

### 基础用法

```tsx
import { StandardFilterBar, FilterBarButton, FilterBarSearch, FilterBarCheckbox } from "../shared/StandardFilterBar";
import { FilterSelect } from "../shared/FilterSelect";
import { Search, Upload } from "lucide-react";

// 定义筛选状态
const [selectedEmployeeType, setSelectedEmployeeType] = useState("");
const [searchText, setSearchText] = useState("");
const [showResigned, setShowResigned] = useState(false);

// 定义激活的筛选标签
const activeFilters = [];
if (selectedEmployeeType) {
  activeFilters.push({ 
    key: `employeeType-${selectedEmployeeType}`, 
    label: "员工类型", 
    value: selectedEmployeeType 
  });
}

// 删除筛选标签
const removeFilter = (key: string) => {
  if (key.startsWith("employeeType-")) {
    setSelectedEmployeeType("");
  }
};

// 重置所有筛选
const resetAllFilters = () => {
  setSelectedEmployeeType("");
  setSearchText("");
  setShowResigned(false);
};

// 使用筛选栏
<StandardFilterBar
  leftActions={
    <>
      <FilterBarButton variant="primary" icon={<Upload className="w-4 h-4" />} onClick={handleExport}>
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
        value={selectedEmployeeType}
        onChange={setSelectedEmployeeType}
        options={["员工类型", "无类型", "全职", "兼职", "实习"]}
        placeholder="员工类型"
        width="160px"
      />
      <FilterBarSearch
        value={searchText}
        onChange={setSearchText}
        placeholder="搜索员工姓名/工号"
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

### 组件API

#### StandardFilterBar

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|-----|------|------|--------|------|
| leftActions | ReactNode | 否 | - | 左侧操作按钮组 |
| rightFilters | ReactNode | 否 | - | 右侧筛选控件组 |
| activeFilters | FilterTag[] | 否 | [] | 当前激活的筛选标签 |
| onRemoveFilter | (key: string) => void | 否 | - | 删除单个筛选标签的回调 |
| onResetFilters | () => void | 否 | - | 重置所有筛选的回调 |
| horizontalPadding | string | 否 | "24px" | 水平内边距 |

#### FilterTag

```typescript
interface FilterTag {
  key: string;      // 唯一标识符，格式建议：{筛选类型}-{值}
  label: string;    // 显示的标签名称，如"员工类型"
  value: string;    // 显示的筛选值，如"全职"
}
```

#### FilterBarButton

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|-----|------|------|--------|------|
| children | ReactNode | 是 | - | 按钮文本 |
| onClick | () => void | 否 | - | 点击回调 |
| variant | 'primary' \| 'default' | 否 | 'default' | 按钮样式变体 |
| icon | ReactNode | 否 | - | 按钮图标 |

#### FilterBarSearch

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|-----|------|------|--------|------|
| value | string | 是 | - | 输入值 |
| onChange | (value: string) => void | 是 | - | 值变化回调 |
| placeholder | string | 否 | "搜索" | 占位符文本 |
| width | string | 否 | "242px" | 搜索框宽度 |
| icon | ReactNode | 否 | - | 右侧图标 |

#### FilterBarCheckbox

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|-----|------|------|--------|------|
| checked | boolean | 是 | - | 是否选中 |
| onChange | (checked: boolean) => void | 是 | - | 值变化回调 |
| label | string | 是 | - | 复选框标签文本 |

## 应用场景

本标准适用于以下页面：
- ✅ 假期余额页面
- 假期规则页面
- 城市配额规则页面
- 假期统计报表页面
- 请假记录查询页面
- 假期权限设置页面
- 系统日志页面

## 设计原则

1. **一致性**：所有页面的筛选栏保持统一的视觉样式和交互行为
2. **可扩展性**：通过左右插槽支持不同页面的定制需求
3. **间距规范**：严格遵循20px-15px-12px的垂直间距体系
4. **圆角规范**：按钮/搜索框6px，选择框/标签4px
5. **响应式标签**：筛选标签自动影响布局间距，保持视觉协调

## 注意事项

1. **筛选标签key格式**：建议使用 `{筛选类型}-{值}` 格式，如 `employeeType-全职`，便于删除时识别
2. **间距自动调整**：组件会根据是否有筛选标签自动调整与表格的间距
3. **FilterSelect复用**：选择框组件继续使用现有的 `FilterSelect` 组件，保持4px圆角
4. **自定义列按钮**：自定义列按钮不属于标准筛选栏组件，应单独放置在 `rightFilters` 中
5. **水平内边距**：默认24px，与表格区域的水平内边距保持一致

## 版本历史

- v1.0 (2026-01-28)：初始版本，基于假期余额页面提炼规范
