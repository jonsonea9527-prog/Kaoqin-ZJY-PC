# 细节优化组件使用指南

## 1. LoadingSpinner - 加载状态

### 基础用法
```tsx
import { LoadingSpinner } from './shared';

// 小尺寸
<LoadingSpinner size="sm" text="加载中..." />

// 中等尺寸（默认）
<LoadingSpinner />

// 大尺寸
<LoadingSpinner size="lg" text="正在处理..." />

// 全页面加载
<LoadingSpinner fullPage text="正在加载数据..." />
```

### 在管理页面中使用
```tsx
export function OvertimeRuleManagement() {
  const [isLoading, setIsLoading] = useState(true);

  if (isLoading) {
    return <LoadingSpinner fullPage text="正在加载规则..." />;
  }

  return <div>...</div>;
}
```

## 2. TableSkeleton - 表格骨架屏

### 基础用法
```tsx
import { TableSkeleton } from './shared';

// 默认5行6列
<TableSkeleton />

// 自定义行列数
<TableSkeleton rows={10} columns={4} />
```

### 在数据加载时使用
```tsx
export function RuleList() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState([]);

  return (
    <div>
      {isLoading ? (
        <TableSkeleton rows={8} columns={5} />
      ) : (
        <StandardTable data={data} columns={columns} />
      )}
    </div>
  );
}
```

## 3. EmptyState - 空状态

### 基础用法
```tsx
import { EmptyState } from './shared';
import { Users } from 'lucide-react';

// 带操作按钮
<EmptyState
  icon={Users}
  title="还没有考勤组"
  description="考勤组用于管理不同部门或团队的考勤规则，点击下方按钮创建第一个考勤组"
  actionLabel="创建考勤组"
  onAction={() => setShowAddSheet(true)}
/>

// 仅提示（无操作）
<EmptyState
  icon={Search}
  title="未找到匹配结果"
  description="没有找到与搜索条件匹配的内容，请尝试其他关键词"
/>
```

### 不同场景的空状态
```tsx
// 加班规则
<EmptyState
  icon={Clock}
  title="还没有加班规则"
  description="设置加班规则后，系统将自动计算员工的加班时长和调休时间"
  actionLabel="新增加班规则"
  onAction={handleAdd}
/>

// 出差规则
<EmptyState
  icon={Plane}
  title="还没有出差规则"
  description="配置出差规则来规范员工的出差申请和审批流程"
  actionLabel="新增出差规则"
  onAction={handleAdd}
/>
```

## 4. ErrorBoundary - 错误边界

### 包裹整个组件
```tsx
import { ErrorBoundary } from './shared';

export function App() {
  return (
    <ErrorBoundary>
      <YourComponent />
    </ErrorBoundary>
  );
}
```

### 自定义错误UI
```tsx
<ErrorBoundary
  fallback={
    <div>自定义错误页面</div>
  }
>
  <YourComponent />
</ErrorBoundary>
```

## 5. ErrorAlert - 错误提示

### 基础用法
```tsx
import { ErrorAlert } from './shared';

const [error, setError] = useState<string | null>(null);

{error && (
  <ErrorAlert
    message={error}
    onRetry={loadData}
    onDismiss={() => setError(null)}
  />
)}
```

### 完整示例
```tsx
export function DataLoader() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchData();
      setData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {error && (
        <ErrorAlert
          title="加载失败"
          message={error}
          onRetry={loadData}
          onDismiss={() => setError(null)}
        />
      )}
      {/* ... */}
    </div>
  );
}
```

## 6. ValidatedInput - 带验证的输入框

### 基础用法
```tsx
import { ValidatedInput } from './shared';

const [name, setName] = useState('');

<ValidatedInput
  label="规则名称"
  value={name}
  onChange={setName}
  placeholder="请输入规则名称"
  required
  maxLength={20}
  showCounter
  rules={[
    { type: 'required', message: '规则名称不能为空' },
    { type: 'maxLength', params: 20 },
  ]}
  helpText="建议使用简短清晰的名称"
/>
```

### 不同类型的验证
```tsx
// 数字验证
<ValidatedInput
  label="最小加班时长"
  type="number"
  value={minDuration}
  onChange={setMinDuration}
  rules={[
    { type: 'required' },
    { type: 'positiveNumber', message: '必须大于0' },
  ]}
/>

// 邮箱验证
<ValidatedInput
  label="邮箱地址"
  type="email"
  value={email}
  onChange={setEmail}
  rules={[
    { type: 'required' },
    { type: 'email' },
  ]}
/>

// 时间验证
<ValidatedInput
  label="上班时间"
  value={startTime}
  onChange={setStartTime}
  placeholder="09:00"
  rules={[
    { type: 'required' },
    { type: 'time' },
  ]}
/>
```

## 7. ConfirmDialog - 确认对话框

### 基础用法
```tsx
import { ConfirmDialog } from './shared';

const [showConfirm, setShowConfirm] = useState(false);

<ConfirmDialog
  isOpen={showConfirm}
  onClose={() => setShowConfirm(false)}
  onConfirm={handleDelete}
  title="确认删除"
  description="删除后无法恢复，确定要继续吗？"
  variant="destructive"
/>
```

### 不同变体
```tsx
// 危险操作
<ConfirmDialog
  variant="destructive"
  title="确认删除"
  description="此操作不可撤销"
  confirmText="删除"
  {...props}
/>

// 警告提示
<ConfirmDialog
  variant="warning"
  title="请注意"
  description="此操作将影响多个关联项"
  confirmText="继续"
  {...props}
/>

// 普通确认
<ConfirmDialog
  variant="default"
  title="确认保存"
  description="是否保存当前更改？"
  confirmText="保存"
  {...props}
/>
```

## 8. useKeyboardShortcut - 键盘快捷键

### 基础用法
```tsx
import { useKeyboardShortcut } from '../hooks/useKeyboardShortcut';

export function Component() {
  // Ctrl+N 新增
  useKeyboardShortcut('n', () => setShowAdd(true), { ctrl: true });
  
  // Ctrl+F 搜索
  useKeyboardShortcut('f', () => searchRef.current?.focus(), { ctrl: true });
  
  // ESC 关闭
  useKeyboardShortcut('Escape', () => onClose());
}
```

### 条件启用
```tsx
// 仅在弹窗打开时启用
useKeyboardShortcut('Escape', onClose, { enabled: isOpen });

// 仅在非编辑模式下启用
useKeyboardShortcut('n', handleAdd, { 
  ctrl: true, 
  enabled: !isEditing 
});
```

## 9. KeyboardShortcutHint - 快捷键提示

### 基础用法
```tsx
import { KeyboardShortcutHint } from './shared';

<KeyboardShortcutHint
  shortcuts={[
    { keys: ['Ctrl', 'N'], description: '新增规则' },
    { keys: ['Ctrl', 'F'], description: '搜索' },
    { keys: ['ESC'], description: '关闭' },
    { keys: ['Ctrl', 'S'], description: '保存' },
  ]}
/>
```

## 10. 表单验证工具

### 使用 validators
```tsx
import { validators } from '../utils/validation';

const handleSave = () => {
  // 逐个验证
  if (!validators.required(name, '规则名称')) return;
  if (!validators.maxLength(name, 20, '规则名称')) return;
  if (!validators.positiveNumber(duration, '时长')) return;
  
  // 保存逻辑
  saveDa();
};
```

### 使用 validateForm
```tsx
import { validateForm, validators } from '../utils/validation';

const handleSave = () => {
  const isValid = validateForm(
    { name, duration, email },
    {
      name: [
        (v) => validators.required(v, '规则名称'),
        (v) => validators.maxLength(v, 20, '规则名称'),
      ],
      duration: [
        (v) => validators.required(v, '时长'),
        (v) => validators.positiveNumber(v, '时长'),
      ],
      email: [
        (v) => validators.email(v, '邮箱'),
      ],
    }
  );

  if (!isValid) return;
  
  saveData();
};
```

### 实时验证
```tsx
import { getValidationError } from '../utils/validation';

const [errors, setErrors] = useState({});

const handleNameChange = (value: string) => {
  setName(value);
  
  const error = getValidationError(value, [
    { type: 'required', message: '不能为空' },
    { type: 'maxLength', params: 20 },
  ]);
  
  setErrors(prev => ({ ...prev, name: error }));
};
```

## 完整示例：优化后的规则管理页面

```tsx
import { useState, useRef } from 'react';
import { 
  LoadingSpinner, 
  TableSkeleton, 
  EmptyState, 
  ErrorBoundary,
  ErrorAlert,
  ConfirmDialog,
  KeyboardShortcutHint,
} from './shared';
import { useKeyboardShortcut } from '../hooks/useKeyboardShortcut';
import { Clock, Plus } from 'lucide-react';

export function OptimizedRuleManagement() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rules, setRules] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // 快捷键
  useKeyboardShortcut('n', () => setShowAdd(true), { ctrl: true });
  useKeyboardShortcut('f', () => searchRef.current?.focus(), { ctrl: true });

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchRules();
      setRules(data);
    } catch (err) {
      setError('加载失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      <div className="p-6">
        {/* 错误提示 */}
        {error && (
          <ErrorAlert
            message={error}
            onRetry={loadData}
            onDismiss={() => setError(null)}
          />
        )}

        {/* 加载状态 */}
        {isLoading && <TableSkeleton rows={8} columns={5} />}

        {/* 空状态 */}
        {!isLoading && rules.length === 0 && (
          <EmptyState
            icon={Clock}
            title="还没有规则"
            description="创建第一个规则来开始"
            actionLabel="新增规则"
            onAction={() => setShowAdd(true)}
          />
        )}

        {/* 数据表格 */}
        {!isLoading && rules.length > 0 && (
          <StandardTable data={rules} columns={columns} />
        )}

        {/* 删除确认 */}
        <ConfirmDialog
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={handleDelete}
          title="确认删除"
          description="删除后无法恢复"
          variant="destructive"
        />

        {/* 快捷键提示 */}
        <KeyboardShortcutHint
          shortcuts={[
            { keys: ['Ctrl', 'N'], description: '新增' },
            { keys: ['Ctrl', 'F'], description: '搜索' },
          ]}
        />
      </div>
    </ErrorBoundary>
  );
}
```
