import { TooltipPortal } from './tooltip-portal';

interface InfoTooltipProps {
  /**
   * 提示内容文本
   */
  content: string;
  /**
   * 悬浮窗最大宽度，默认 250px
   */
  maxWidth?: number;
  /**
   * 图标尺寸，默认 16
   */
  iconSize?: number;
  /**
   * 对齐方式，默认 'center'
   * - 'center': 悬浮窗居中对齐图标
   * - 'right': 悬浮窗与图标右对齐
   */
  align?: 'center' | 'right';
}

/**
 * 标准黑底白字提示组件
 * 
 * 包含：
 * - 灰色圆形 "i" 信息图标
 * - 黑底白字悬浮提示框（使用 Portal 渲染，不会被容器遮挡）
 * 
 * 设计规范：
 * - 字体大小：14px
 * - 内边距：6px 8px
 * - 圆角：5px
 * - 背景：纯黑 (#000000)
 * - 文字：纯白 (#FFFFFF)
 * - 最大宽度：250px（可自定义）
 * - 自适应宽度，自动换行
 * - z-index: 9999（最高层级）
 * 
 * @example
 * ```tsx
 * <InfoTooltip content="这是提示文本" />
 * <InfoTooltip content="自定义宽度的提示文本" maxWidth={300} />
 * ```
 */
export function InfoTooltip({ content, maxWidth = 250, iconSize = 16, align = 'center' }: InfoTooltipProps) {
  return (
    <TooltipPortal content={content} maxWidth={maxWidth} align={align}>
      <svg
        className="icon"
        viewBox="0 0 1024 1024"
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        width={iconSize}
        height={iconSize}
      >
        <path
          d="M512 958.017C266.08 958.017 65.983 757.952 65.983 512 65.983 266.08 266.08 65.983 512 65.983c245.952 0 446.017 200.065 446.017 446.017S757.952 958.017 512 958.017z m0-828.034c-210.656 0-382.017 171.36-382.017 382.017 0 210.625 171.36 382.017 382.017 382.017 210.625 0 382.017-171.36 382.017-382.017S722.625 129.983 512 129.983z"
          fill="#575B66"
        />
        <path
          d="M464 304c0 26.51 21.49 48 48 48s48-21.49 48-48-21.49-48-48-48-48 21.49-48 48z m48 464c-17.665 0-32-14.303-32-32V448c0-17.665 14.335-32 32-32s32 14.335 32 32v288c0 17.697-14.335 32-32 32z"
          fill="#575B66"
        />
      </svg>
    </TooltipPortal>
  );
}