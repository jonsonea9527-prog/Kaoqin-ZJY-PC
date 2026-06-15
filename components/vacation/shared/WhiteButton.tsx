import { ReactNode } from "react";

interface WhiteButtonProps {
  /** 按钮文字内容 */
  children: ReactNode;
  /** 点击事件 */
  onClick?: () => void;
  /** 左侧图标 */
  icon?: ReactNode;
  /** 右侧图标 */
  rightIcon?: ReactNode;
  /** 是否禁用 */
  disabled?: boolean;
  /** 按钮类型 */
  type?: "button" | "submit" | "reset";
  /** 自定义类名 */
  className?: string;
  /** 按钮宽度 */
  width?: string;
}

/**
 * 标准白色按钮组件
 * 
 * 系统标准的白色边框按钮，具有统一的样式规范。
 * 
 * ## 样式规范
 * 
 * - **背景色**：白色 `#FFFFFF`
 * - **边框**：灰色 `border-gray-300`，hover时变为蓝色 `border-blue-500`
 * - **文字颜色**：黑色 `#000000`，hover时变为蓝色 `text-blue-500`
 * - **内边距**：`px-4 py-2`（水平16px，垂直8px）
 * - **圆角**：`rounded-[5px]`
 * - **字号**：`text-sm`（12px）
 * - **过渡动画**：`transition-colors`
 * 
 * ## 使用示例
 * 
 * ### 基础按钮
 * ```tsx
 * <WhiteButton onClick={() => console.log('clicked')}>
 *   按钮文字
 * </WhiteButton>
 * ```
 * 
 * ### 带左侧图标
 * ```tsx
 * <WhiteButton 
 *   icon={<Plus className="w-4 h-4" />}
 *   onClick={handleAdd}
 * >
 *   新增
 * </WhiteButton>
 * ```
 * 
 * ### 带右侧图标
 * ```tsx
 * <WhiteButton 
 *   rightIcon={<ChevronRight className="w-4 h-4" />}
 *   onClick={handleNext}
 * >
 *   下一步
 * </WhiteButton>
 * ```
 * 
 * ### 禁用状态
 * ```tsx
 * <WhiteButton disabled>
 *   禁用按钮
 * </WhiteButton>
 * ```
 * 
 * ### 自定义宽度
 * ```tsx
 * <WhiteButton width="200px">
 *   宽按钮
 * </WhiteButton>
 * ```
 */
export function WhiteButton({
  children,
  onClick,
  icon,
  rightIcon,
  disabled = false,
  type = "button",
  className = "",
  width,
}: WhiteButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        bg-[rgb(255,255,255)] 
        text-[rgb(0,0,0)] 
        hover:text-blue-500 
        px-4 
        py-2 
        rounded-[5px] 
        flex 
        items-center 
        gap-2 
        text-sm 
        border 
        border-gray-300 
        hover:border-blue-500 
        transition-colors 
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
      style={{ width }}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
    </button>
  );
}
