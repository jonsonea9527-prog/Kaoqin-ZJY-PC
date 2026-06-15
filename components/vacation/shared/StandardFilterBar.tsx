import { ReactNode } from "react";

/**
 * 筛选栏标准规范组件
 * 
 * 设计规范：
 * 1. 位置间距：
 *    - 距离标题栏（上方）：20px (marginTop)
 *    - 未选择筛选时，距离表格（下方）：15px (marginBottom)
 *    - 选择筛选后，距离筛选标签：0px，筛选标签距离表格：12px
 * 
 * 2. 筛选标签：
 *    - 距离筛选栏：12px (marginTop)
 *    - 距离表格：12px (marginBottom)
 *    - 圆角：4px
 *    - 字号：12px
 *    - 背景色：#F5F5F5
 *    - 边框：1px solid #E8E8E8
 * 
 * 3. 控件圆角规范：
 *    - 按钮圆角：6px
 *    - 搜索框圆角：6px
 *    - 选择框圆角：4px
 * 
 * 4. 控件尺寸：
 *    - 高度：32px (8 * 4px)
 *    - 字号：12px
 *    - 间距：12px (gap-3)
 */

export interface FilterTag {
  key: string;
  label: string;
  value: string;
}

interface StandardFilterBarProps {
  /** 左侧操作按钮组 */
  leftActions?: ReactNode;
  
  /** 右侧筛选控件组 */
  rightFilters?: ReactNode;
  
  /** 当前激活的筛选标签 */
  activeFilters?: FilterTag[];
  
  /** 删除单个筛选标签的回调 */
  onRemoveFilter?: (key: string) => void;
  
  /** 重置所有筛选的回调 */
  onResetFilters?: () => void;
  
  /** 水平内边距，默认 24px */
  horizontalPadding?: string;
}

export function StandardFilterBar({
  leftActions,
  rightFilters,
  activeFilters = [],
  onRemoveFilter,
  onResetFilters,
  horizontalPadding = "24px"
}: StandardFilterBarProps) {
  const hasActiveFilters = activeFilters.length > 0;

  return (
    <>
      {/* 筛选栏主体 */}
      <div 
        className="px-6" 
        style={{ 
          marginTop: '20px', 
          marginBottom: hasActiveFilters ? '0px' : '15px',
          paddingLeft: horizontalPadding,
          paddingRight: horizontalPadding
        }}
      >
        <div className="flex items-center gap-3 flex-wrap justify-end">
          {/* 左侧操作按钮组 */}
          {leftActions && <div className="mr-auto flex items-center gap-3">{leftActions}</div>}
          
          {/* 右侧筛选控件组 */}
          {rightFilters}
        </div>
      </div>

      {/* 筛选标签区域 */}
      {hasActiveFilters && (
        <div 
          style={{ 
            paddingLeft: horizontalPadding, 
            paddingRight: horizontalPadding,
            marginTop: '12px',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap'
          }}
        >
          {activeFilters.map((filter) => (
            <div
              key={filter.key}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                backgroundColor: '#F5F5F5',
                border: '1px solid #E8E8E8',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#333333'
              }}
            >
              <span>{filter.label}：{filter.value}</span>
              <button
                onClick={() => onRemoveFilter?.(filter.key)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#999999',
                  fontSize: '14px',
                  lineHeight: '1'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#666666';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#999999';
                }}
              >
                ×
              </button>
            </div>
          ))}
          
          {onResetFilters && (
            <button
              onClick={onResetFilters}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '0',
                fontSize: '12px',
                color: '#1890FF',
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.textDecoration = 'underline';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.textDecoration = 'none';
              }}
            >
              重置
            </button>
          )}
        </div>
      )}
    </>
  );
}

/**
 * 标准筛选栏按钮组件
 * 圆角：6px，高度：32px，字号：12px
 */
interface FilterBarButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'default';
  icon?: ReactNode;
}

export function FilterBarButton({ 
  children, 
  onClick, 
  variant = 'default',
  icon 
}: FilterBarButtonProps) {
  const isPrimary = variant === 'primary';
  
  return (
    <button
      onClick={onClick}
      className={`h-8 px-4 rounded-[6px] flex items-center gap-2 transition-colors cursor-pointer ${
        isPrimary 
          ? 'bg-blue-500 hover:bg-blue-600 text-white' 
          : 'bg-white text-black hover:text-blue-500 border border-gray-300 hover:border-blue-500'
      }`}
      style={{ fontSize: '12px' }}
    >
      {icon}
      {children}
    </button>
  );
}

/**
 * 标准筛选栏搜索框组件
 * 圆角：6px，高度：32px，字号：12px
 */
interface FilterBarSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  width?: string;
  icon?: ReactNode;
}

export function FilterBarSearch({ 
  value, 
  onChange, 
  placeholder = "搜索",
  width = "242px",
  icon
}: FilterBarSearchProps) {
  return (
    <div className="relative" style={{ width }}>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white border border-gray-300 rounded-[6px] pl-3 pr-10 focus:outline-none focus:border-blue-500 placeholder:text-[#BFBFBF]"
        style={{ fontSize: '12px', color: '#333333', height: '32px' }}
      />
      {icon && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {icon}
        </div>
      )}
    </div>
  );
}

/**
 * 标准筛选栏复选框组件
 * 高度：32px，字号：12px
 */
interface FilterBarCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export function FilterBarCheckbox({ 
  checked, 
  onChange, 
  label 
}: FilterBarCheckboxProps) {
  return (
    <label className="h-8 flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
      />
      <span style={{ fontSize: '12px', color: '#333333' }}>{label}</span>
    </label>
  );
}