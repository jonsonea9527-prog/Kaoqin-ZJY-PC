# PersonRoleSelector 标准人员角色选择器组件

## 组件简介

PersonRoleSelector 是一个通用的人员和角色选择弹窗组件,支持多种选择模式和丰富的配置选项。

## 功能特性

- ✅ 支持组织架构浏览和人员选择
- ✅ 支持角色列表浏览和角色选择
- ✅ 支持搜索功能
- ✅ 支持多选模式
- ✅ 支持全选/取消全选
- ✅ 支持仅部门模式
- ✅ 真实头像显示(24×24px圆形)
- ✅ 面包屑导航
- ✅ 完整的选中状态管理

## Props 配置项

### 必选参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `isOpen` | `boolean` | 控制弹窗是否打开 |
| `onClose` | `() => void` | 关闭弹窗的回调函数 |
| `onConfirm` | `(items: SelectedItem[]) => void` | 确认选择的回调函数 |

### 可选参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `title` | `string` | `"选择人员与角色"` | 弹窗标题 |
| `initialPath` | `string[]` | `["通讯录", "得尔夫集团"]` | 组织架构初始路径 |
| `allowSelectDepartment` | `boolean` | `false` | 是否允许选择部门(在人员模式下) |
| `showTabs` | `boolean` | `true` | 是否显示Tab切换按钮 |
| `onlyDepartment` | `boolean` | `false` | 是否仅显示部门模式 |
| `defaultTab` | `"org" \| "role"` | `"org"` | 默认显示的Tab |

## SelectedItem 数据结构

```typescript
interface SelectedItem {
  id: string;
  name: string;
  type: "person" | "role" | "department";
  avatar?: string;
  members?: SelectedItem[]; // 角色下的成员
}
```

## 使用场景

### 场景1: 标准人员和角色选择(默认)

**适用于**: 需要同时选择人员和角色的场景

```tsx
<PersonRoleSelector
  isOpen={showDialog}
  onClose={() => setShowDialog(false)}
  onConfirm={(selectedItems) => {
    const names = selectedItems.map(item => item.name);
    console.log('已选择:', names);
  }}
  title="请选择人员与角色"
/>
```

**效果**:
- ✅ 显示"组织架构"和"角色列表"两个Tab
- ✅ 可以选择人员和角色
- ❌ 不能选择部门

---

### 场景2: 允许选择部门

**适用于**: 需要同时选择人员、角色和部门的场景

```tsx
<PersonRoleSelector
  isOpen={showDialog}
  onClose={() => setShowDialog(false)}
  onConfirm={(selectedItems) => {
    console.log('已选择:', selectedItems);
  }}
  title="请选择人员、角色与部门"
  allowSelectDepartment={true}
/>
```

**效果**:
- ✅ 显示"组织架构"和"角色列表"两个Tab
- ✅ 可以选择人员、角色和部门

---

### 场景3: 仅选择部门(推荐)

**适用于**: 只需要选择部门的场景,如权限管理中的"指定部门"功能

```tsx
<PersonRoleSelector
  isOpen={showDialog}
  onClose={() => setShowDialog(false)}
  onConfirm={(selectedItems) => {
    const departmentNames = selectedItems
      .filter(item => item.type === "department")
      .map(item => item.name);
    console.log('已选部门:', departmentNames);
  }}
  title="请选择部门"
  showTabs={false}
  onlyDepartment={true}
  allowSelectDepartment={true}
/>
```

**效果**:
- ❌ 不显示Tab切换按钮
- ✅ 只显示部门,不显示人员
- ✅ 部门可以被选中
- ✅ 保留面包屑导航和搜索功能

**使用示例**: 假期权限设置页面的"指定部门"功能

---

### 场景4: 仅显示组织架构

**适用于**: 只需要从组织架构选择人员的场景

```tsx
<PersonRoleSelector
  isOpen={showDialog}
  onClose={() => setShowDialog(false)}
  onConfirm={(selectedItems) => {
    console.log('已选人员:', selectedItems);
  }}
  title="请选择人员"
  showTabs={false}
  defaultTab="org"
/>
```

**效果**:
- ❌ 不显示Tab切换按钮
- ✅ 只显示组织架构
- ✅ 可以选择人员
- ❌ 不能选择部门

---

### 场景5: 仅显示角色列表

**适用于**: 只需要从角色列表选择角色的场景

```tsx
<PersonRoleSelector
  isOpen={showDialog}
  onClose={() => setShowDialog(false)}
  onConfirm={(selectedItems) => {
    console.log('已选角色:', selectedItems);
  }}
  title="请选择角色"
  showTabs={false}
  defaultTab="role"
/>
```

**效果**:
- ❌ 不显示Tab切换按钮
- ✅ 只显示角色列表
- ✅ 可以选择角色

---

## 完整示例

### 假期权限设置页面示例

```tsx
import { PersonRoleSelector, SelectedItem } from "../../schedule-enhanced/shared/PersonRoleSelector";

function LeavePermissionSettingsPage() {
  const [showPersonDialog, setShowPersonDialog] = useState(false);
  const [showDepartmentDialog, setShowDepartmentDialog] = useState(false);
  const [members, setMembers] = useState<string[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);

  return (
    <>
      {/* 选择人员按钮 */}
      <button onClick={() => setShowPersonDialog(true)}>
        选择人员
      </button>

      {/* 选择部门按钮 */}
      <button onClick={() => setShowDepartmentDialog(true)}>
        选择部门
      </button>

      {/* 人员选择弹窗 */}
      <PersonRoleSelector
        isOpen={showPersonDialog}
        onClose={() => setShowPersonDialog(false)}
        onConfirm={(selectedItems: SelectedItem[]) => {
          const memberNames = selectedItems.map(item => item.name);
          setMembers(memberNames);
          setShowPersonDialog(false);
        }}
        title="请选择人员与角色"
        allowSelectDepartment={false}
      />

      {/* 部门选择弹窗 */}
      <PersonRoleSelector
        isOpen={showDepartmentDialog}
        onClose={() => setShowDepartmentDialog(false)}
        onConfirm={(selectedItems: SelectedItem[]) => {
          const departmentNames = selectedItems
            .filter(item => item.type === "department")
            .map(item => item.name);
          setDepartments(departmentNames);
          setShowDepartmentDialog(false);
        }}
        title="请选择部门"
        showTabs={false}
        onlyDepartment={true}
        allowSelectDepartment={true}
      />
    </>
  );
}
```

---

## 设计规范

### 尺寸规范
- 弹窗宽度: `800px`
- 弹窗高度: `600px`
- 人员头像: `24×24px` (圆形)
- 角色图标: `14×14px`
- 部门图标: `14×14px`

### 颜色规范
- 主色调: `#0089FF` (Tab选中、路径导航)
- 导航颜色: `#38ADFF`
- 未选中Tab: `#E7EAEF` 背景, `#666666` 文字
- 边框颜色: `#D9D9D9`
- 复选框边框: `#D9D9D9`
- 复选框选中: `#0089FF`

### 交互规范
- 支持搜索框聚焦时边框变蓝
- 列表项hover时背景变为 `#E7EAEF`
- 支持面包屑导航点击跳转
- 支持全选/取消全选

---

## 注意事项

1. **onlyDepartment 模式**时,必须同时设置 `allowSelectDepartment={true}`,否则部门无法被选中
2. **showTabs={false}** 时,需要设置 `defaultTab` 来指定显示哪个Tab的内容
3. 组件会自动过滤重复选择的项目
4. 关闭弹窗时会自动重置所有状态
5. 搜索功能目前为前端搜索,实际项目中可能需要后端接口支持

---

## 更新日志

### v2.0 (2026-01-29)
- ✅ 添加 `showTabs` 配置项,支持隐藏Tab切换
- ✅ 添加 `onlyDepartment` 配置项,支持仅部门模式
- ✅ 添加 `defaultTab` 配置项,支持设置默认Tab
- ✅ 扩展 `SelectedItem.type` 支持 `"department"` 类型
- ✅ 优化已选区域的图标显示逻辑

### v1.0 (2026-01-28)
- ✅ 初始版本发布
- ✅ 支持组织架构和角色列表双Tab
- ✅ 支持24×24px真实头像
- ✅ 支持多选和全选
- ✅ 支持搜索和面包屑导航
