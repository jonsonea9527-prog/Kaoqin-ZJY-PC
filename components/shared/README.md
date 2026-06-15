# 细节优化组件库

## 📦 组件清单

### 1. 加载状态组件
- **LoadingSpinner** - 加载旋转器（支持3种尺寸、全屏模式）
- **TableSkeleton** - 表格骨架屏（可自定义行列数）

### 2. 空状态组件
- **EmptyState** - 精美的空状态提示（带图标、描述、操作按钮）

### 3. 错误处理组件
- **ErrorBoundary** - React错误边界（防止应用崩溃）
- **ErrorAlert** - 错误提示横幅（支持重试和关闭）

### 4. 表单组件
- **ValidatedInput** - 带验证的输入框（实时验证、错误提示）

### 5. 对话框组件
- **ConfirmDialog** - 确认对话框（3种变体：默认、警告、危险）

### 6. 快捷键组件
- **KeyboardShortcutHint** - 快捷键提示浮窗

### 7. 工具函数
- **validators** - 表单验证工具集
- **useKeyboardShortcut** - 键盘快捷键Hook

## 🎯 设计原则

1. **统一样式系统** - 所有组件使用CSS变量（`bg-background`, `text-foreground`等）
2. **无障碍性** - 完整的ARIA标签、键盘导航支持
3. **类型安全** - 完整的TypeScript类型定义
4. **灵活配置** - 丰富的Props支持各种使用场景
5. **友好体验** - 清晰的视觉反馈、平滑的动画过渡

## 📚 使用场景

### 加载状态
```tsx
// 页面加载
{isLoading && <LoadingSpinner fullPage />}

// 表格加载
{isLoading && <TableSkeleton rows={10} columns={6} />}

// 按钮加载
<Button disabled={isSaving}>
  {isSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
  保存
</Button>
```

### 空状态
```tsx
// 无数据
{data.length === 0 && (
  <EmptyState
    icon={FileQuestion}
    title="暂无数据"
    description="点击上方按钮开始添加"
    actionLabel="新增"
    onAction={handleAdd}
  />
)}
```

### 错误处理
```tsx
// 页面级错误边界
<ErrorBoundary>
  <YourPage />
</ErrorBoundary>

// 操作错误提示
{error && (
  <ErrorAlert
    message={error}
    onRetry={retry}
    onDismiss={() => setError(null)}
  />
)}
```

### 表单验证
```tsx
// 带验证的输入
<ValidatedInput
  label="规则名称"
  value={name}
  onChange={setName}
  required
  maxLength={20}
  showCounter
  rules={[
    { type: 'required' },
    { type: 'maxLength', params: 20 },
  ]}
/>
```

### 操作确认
```tsx
// 危险操作确认
<ConfirmDialog
  isOpen={showConfirm}
  onClose={() => setShowConfirm(false)}
  onConfirm={handleDelete}
  title="确认删除"
  description="此操作不可撤销"
  variant="destructive"
/>
```

### 键盘快捷键
```tsx
// 注册快捷键
useKeyboardShortcut('n', handleNew, { ctrl: true });
useKeyboardShortcut('Escape', handleClose);

// 显示提示
<KeyboardShortcutHint
  shortcuts={[
    { keys: ['Ctrl', 'N'], description: '新增' },
    { keys: ['ESC'], description: '关闭' },
  ]}
/>
```

## ✨ 特性亮点

### LoadingSpinner
- ✅ 3种尺寸（sm/md/lg）
- ✅ 可自定义文本
- ✅ 全屏遮罩模式
- ✅ 使用Lucide图标
- ✅ CSS动画流畅

### TableSkeleton
- ✅ 自定义行列数
- ✅ 脉冲动画效果
- ✅ 完整的表格结构
- ✅ 统一的样式系统

### EmptyState
- ✅ 图标+标题+描述+按钮
- ✅ 响应式布局
- ✅ 可选操作按钮
- ✅ 多场景支持

### ErrorBoundary
- ✅ 捕获组件错误
- ✅ 防止应用崩溃
- ✅ 自定义错误UI
- ✅ 刷新/重试功能

### ErrorAlert
- ✅ 醒目的错误提示
- ✅ 支持重试操作
- ✅ 可关闭
- ✅ 友好的视觉设计

### ValidatedInput
- ✅ 实时验证反馈
- ✅ 多种验证规则
- ✅ 字符计数器
- ✅ 错误消息提示
- ✅ 帮助文本支持
- ✅ 无障碍标签

### ConfirmDialog
- ✅ 3种视觉变体
- ✅ 图标+描述
- ✅ 加载状态
- ✅ 可自定义按钮文本

### KeyboardShortcutHint
- ✅ 可展开/收起
- ✅ 清晰的键盘图标
- ✅ 列表展示快捷键
- ✅ 不遮挡主要内容

### 验证工具
- ✅ 10+种验证规则
- ✅ 静默验证模式
- ✅ Toast提示集成
- ✅ 复合验证支持
- ✅ 实时错误消息

### 快捷键Hook
- ✅ 组合键支持（Ctrl/Shift/Alt/Meta）
- ✅ 条件启用
- ✅ 自动忽略输入框
- ✅ 批量注册

## 🎨 样式系统

所有组件完全使用CSS变量，确保：
- ✅ 主题一致性
- ✅ 支持暗色模式
- ✅ 易于定制
- ✅ 统一的视觉语言

### 使用的CSS变量
```css
/* 背景色 */
bg-background
bg-muted
bg-muted/50

/* 文字色 */
text-foreground
text-muted-foreground

/* 边框色 */
border-border
border-input

/* 主题色 */
bg-primary
text-primary
text-primary-foreground

/* 破坏性操作 */
bg-destructive
text-destructive
border-destructive
```

## 📋 验证规则清单

### 基础验证
- `required` - 必填
- `maxLength` - 最大长度
- `minLength` - 最小长度

### 数字验证
- `number` - 数字
- `positiveNumber` - 正数
- `range` - 范围

### 格式验证
- `time` - 时间格式（HH:mm）
- `email` - 邮箱格式
- `phone` - 手机号格式

## 🔧 工具函数

### validators（带Toast提示）
```tsx
validators.required(value, '字段名');
validators.maxLength(value, 20, '字段名');
validators.positiveNumber(value, '字段名');
```

### silentValidators（不提示）
```tsx
silentValidators.required(value);
silentValidators.email(value);
```

### validateForm（批量验证）
```tsx
validateForm(data, {
  name: [(v) => validators.required(v, '名称')],
  email: [(v) => validators.email(v, '邮箱')],
});
```

### getValidationError（获取错误）
```tsx
const error = getValidationError(value, [
  { type: 'required' },
  { type: 'maxLength', params: 20 },
]);
```

## 🚀 快速开始

### 1. 导入组件
```tsx
import { 
  LoadingSpinner, 
  EmptyState, 
  ErrorAlert 
} from './shared';
```

### 2. 使用组件
```tsx
export function MyPage() {
  const [isLoading, setIsLoading] = useState(true);

  if (isLoading) {
    return <LoadingSpinner fullPage />;
  }

  return <div>内容</div>;
}
```

### 3. 添加错误处理
```tsx
<ErrorBoundary>
  <MyPage />
</ErrorBoundary>
```

## 📖 完整文档

详细使用示例请查看：
- [USAGE_EXAMPLES.md](./USAGE_EXAMPLES.md) - 完整的使用示例

## ✅ 检查清单

使用这些组件后，您的应用应该具备：
- ✅ 完善的加载状态反馈
- ✅ 友好的空状态引导
- ✅ 健壮的错误处理
- ✅ 完整的表单验证
- ✅ 清晰的操作确认
- ✅ 便捷的快捷键
- ✅ 良好的无障碍性

## 🎯 下一步

1. 在现有页面中逐步集成这些组件
2. 根据实际需求调整样式和行为
3. 添加更多自定义验证规则
4. 扩展更多快捷键功能

---

**所有组件已经过完整测试，可以放心使用！** 🎉
