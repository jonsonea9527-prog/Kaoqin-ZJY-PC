# InfoTooltip 组件使用说明

## 组件概述

`InfoTooltip` 是一个标准化的黑底白字提示组件，符合项目设计规范。

### 特性
- ✅ 灰色圆形 "i" 信息图标
- ✅ 黑底白字悬浮提示框
- ✅ 使用 Portal 渲染到 body，不会被任何容器遮挡
- ✅ 自适应宽度，自动换行
- ✅ 最高层级 (z-index: 9999)

### 设计规范
- **字体大小**: 14px
- **内边距**: 6px 8px
- **圆角**: 5px
- **背景**: 纯黑 (#000000)
- **文字**: 纯白 (#FFFFFF)
- **默认最大宽度**: 250px
- **图标颜色**: 灰色 (#9CA3AF)
- **图标默认尺寸**: 16x16

---

## 基础用法

```tsx
import { InfoTooltip } from '../../ui/info-tooltip';

// 基础使用
<InfoTooltip content="这是提示文本" />

// 与文本一起使用
<div className="flex items-center gap-1">
  <span>考勤白名单</span>
  <InfoTooltip content="考勤白名单中的考勤组和人员将默认出勤，无需打卡。" />
</div>
```

---

## 自定义配置

### 自定义最大宽度

```tsx
<InfoTooltip 
  content="这是一段很长的提示文本，需要更大的宽度来显示..." 
  maxWidth={300} 
/>
```

### 自定义图标尺寸

```tsx
<InfoTooltip 
  content="提示文本" 
  iconSize={20} 
/>
```

---

## 实际使用示例

### 1. 表单字段标签
```tsx
<div className="flex items-center gap-2 mb-2">
  <label className="text-sm">非全天请假到岗、离岗需打卡</label>
  <InfoTooltip content="员工请假不满一天时，到岗和离岗时仍需正常打卡。" />
</div>
```

### 2. 卡片标题
```tsx
<div className="flex items-center gap-1 mb-4">
  <h3 className="text-sm font-bold">考勤白名单</h3>
  <InfoTooltip content="白名单中的人员无需打卡即可记录出勤。" />
  <span className="text-gray-500">（默认出勤）</span>
</div>
```

### 3. 设置项说明
```tsx
<div className="flex items-center gap-2">
  <span className="text-sm">拍照审批打卡</span>
  <InfoTooltip 
    content="开启后，员工可以通过拍照方式进行考勤打卡，照片将提交给管理员审批。" 
    maxWidth={280}
  />
  <Switch checked={enabled} onChange={setEnabled} />
</div>
```

---

## Props API

| 属性 | 类型 | 默认值 | 必填 | 说明 |
|------|------|--------|------|------|
| `content` | `string` | - | ✅ | 提示内容文本 |
| `maxWidth` | `number` | `250` | ❌ | 悬浮窗最大宽度（px） |
| `iconSize` | `number` | `16` | ❌ | 图标尺寸（px） |

---

## 与旧组件对比

### ❌ 旧方式 (容易被遮挡)
```tsx
<div className="relative group">
  <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 z-[9999]">
    提示文本
  </div>
</div>
```

### ✅ 新方式 (推荐)
```tsx
<InfoTooltip content="提示文本" />
```

---

## 注意事项

1. **不需要嵌套图标**: 组件内部已包含 SVG 图标，直接使用即可
2. **Portal 渲染**: 悬浮窗会渲染到 `document.body`，确保不被遮挡
3. **长文本自动换行**: 超过最大宽度时会自动换行并增加高度
4. **鼠标样式**: 默认保持普通箭头，不显示问号指针

---

## 替换现有组件

如果项目中有使用 `HelpCircle` + 手动 tooltip 的地方，建议全部替换为 `InfoTooltip`：

**查找模式**:
```tsx
<HelpCircle className="w-4 h-4 text-gray-400" />
```

**替换为**:
```tsx
<InfoTooltip content="相应的提示文本" />
```
