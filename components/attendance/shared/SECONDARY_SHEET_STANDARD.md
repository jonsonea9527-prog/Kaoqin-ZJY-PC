# 次级侧边栏标准封装规范

## 概述
基于【考勤组管理-新增考勤组-补卡规则-新增补卡规则】页面的侧边栏设计，提取的标准次级侧边栏封装组件。

## 组件位置
`/components/attendance/shared/SecondarySheet.tsx`

## 设计规范参数

### 1. 尺寸与定位
- **宽度**: 600px
- **定位**: `right: 0, top: 65px`
- **高度**: `calc(100vh - 65px)`
- **层级**: z-index 151（侧边栏）、150（背景遮罩）

### 2. 背景遮罩
- **覆盖范围**: 整个屏幕 `fixed inset-0`
- **背景色**: 透明 `bg-transparent`
- **交互**: 点击关闭侧边栏
- **事件拦截**: 阻止所有鼠标、触摸和指针事件传递到下层
- **z-index**: 150

### 3. 标题栏
- **高度**: 56px (h-14)
- **内边距**: 左10px、右20px、上下16px (`padding: 16px 20px 16px 10px`)
- **边框**: 底部1px灰色边框 `border-b border-gray-200`
- **背景**: 白色 `bg-white`
- **布局**: flex 两端对齐

#### 标题栏-左侧
- **返回按钮**（可选）:
  - 尺寸: 16px × 22px
  - 图标颜色: #757778
  - 图标: 灰色左箭头 SVG
  - 交互: hover时显示灰色背景 `hover:bg-gray-100`
  
- **标题文字**:
  - 字体大小: 16px
  - 字体粗细: bold (`font-bold`)
  - 颜色: `text-gray-900`
  - 与返回按钮间距: 10px

#### 标题栏-右侧
- **关闭按钮**:
  - 尺寸: 16px × 22px
  - 图标: X (lucide-react)
  - 图标颜色: `text-gray-400`
  - 交互: hover时显示灰色背景 `hover:bg-gray-100`

### 4. 内容区域
- **内边距**: 左右20px、上下20px (`px-5 py-5`)
- **滚动**: 垂直滚动 `overflow-y-auto`
- **flex**: `flex-1` 占据剩余空间

### 5. 底部按钮区域
- **高度**: 自适应内容
- **内边距**: 左右20px、上下16px (`px-5 py-4`)
- **边框**: 顶部1px灰色边框 `border-t border-gray-200`
- **背景**: 白色 `bg-white`
- **布局**: flex 右对齐
- **按钮间距**: 12px (`gap-3`)

#### 按钮规范
- **最小宽度**: 88px
- **内边距**: 左右16px、上下8px (`px-4 py-2`)
- **字体大小**: 14px (`text-sm`)
- **圆角**: `rounded`

**取消按钮**:
- 边框: 1px灰色 `border-gray-300`
- 文字颜色: `text-gray-700`
- Hover: `hover:bg-gray-50`

**确定按钮**:
- 背景色: `bg-blue-600`
- 文字颜色: 白色
- Hover: `hover:bg-blue-700`

### 6. 交互逻辑
- **打开侧边栏时**: 禁用背景滚动 `document.body.style.overflow = 'hidden'`
- **关闭侧边栏时**: 恢复背景滚动 `document.body.style.overflow = ''`
- **点击遮罩**: 关闭侧边栏
- **点击侧边栏内部**: 阻止事件冒泡，不关闭侧边栏
- **点击关闭按钮**: 关闭侧边栏
- **点击返回按钮**: 触发返回回调（如果提供）

### 7. 渲染方式
- 使用 `createPortal` 渲染到 `document.body`
- 确保在 DOM 挂载后才渲染 (使用 `mounted` state)

## 使用示例

### 基础用法
```tsx
import { SecondarySheet } from '../shared/SecondarySheet';

function MyComponent() {
  const [open, setOpen] = useState(false);

  return (
    <SecondarySheet
      open={open}
      onOpenChange={setOpen}
      title="我的侧边栏"
      onConfirm={() => {
        console.log('确定');
        setOpen(false);
      }}
    >
      <div>这里是内容区域</div>
    </SecondarySheet>
  );
}
```

### 带返回按钮
```tsx
<SecondarySheet
  open={open}
  onOpenChange={setOpen}
  title="我的侧边栏"
  showBackButton={true}
  onBack={() => {
    console.log('返回');
  }}
  onConfirm={() => {
    setOpen(false);
  }}
>
  <div>这里是内容区域</div>
</SecondarySheet>
```

### 自定义底部按钮
```tsx
<SecondarySheet
  open={open}
  onOpenChange={setOpen}
  title="我的侧边栏"
  footer={
    <div className="flex items-center justify-between px-5 py-4 border-t border-gray-200">
      <button>自定义左侧按钮</button>
      <div className="flex gap-3">
        <button>取消</button>
        <button>保存</button>
      </div>
    </div>
  }
>
  <div>这里是内容区域</div>
</SecondarySheet>
```

## Props API

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| open | boolean | 是 | - | 是否打开侧边栏 |
| onOpenChange | (open: boolean) => void | 是 | - | 关闭回调 |
| title | string | 是 | - | 标题文本 |
| onBack | () => void | 否 | - | 返回按钮点击回调 |
| showBackButton | boolean | 否 | false | 是否显示返回按钮 |
| children | React.ReactNode | 是 | - | 内容区域 |
| footer | React.ReactNode | 否 | - | 底部按钮区域（可选） |
| onConfirm | () => void | 否 | - | 确定按钮点击回调 |
| cancelText | string | 否 | '取消' | 取消按钮文本 |
| confirmText | string | 否 | '确定' | 确定按钮文本 |

## 注意事项
1. 次级侧边栏的 z-index (151) 高于主侧边栏，确保在主侧边栏之上显示
2. 背景遮罩使用透明色，不会遮挡主侧边栏视图
3. 所有事件都正确拦截和传递，避免与下层元素冲突
4. 使用 createPortal 确保渲染在正确的 DOM 层级
5. 自动管理 body 滚动状态
