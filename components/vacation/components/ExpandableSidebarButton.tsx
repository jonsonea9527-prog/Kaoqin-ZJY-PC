import { ChevronRight, ChevronLeft } from "lucide-react";
import { ReactNode } from "react";

interface ExpandableSidebarButtonProps {
  /** 侧边栏是否展开 */
  isExpanded: boolean;
  /** 切换展开/收起状态的回调 */
  onToggle: () => void;
  /** 侧边栏宽度（CSS值，如 "15rem", "240px"） */
  sidebarWidth?: string;
  /** 动画持续时间（毫秒） */
  animationDuration?: number;
  /** 展开按钮的top位置 */
  expandButtonTop?: string;
  /** 展开按钮的left位置 */
  expandButtonLeft?: string;
  /** 是否显示默认的收起按钮（位于顶部）- 如果为false，需要在children中自行实现收起功能 */
  showDefaultCollapseButton?: boolean;
  /** 自定义展开按钮的渲染函数 */
  renderExpandButton?: (onExpand: () => void) => ReactNode;
  /** 自定义收起按钮的渲染函数（仅在showDefaultCollapseButton=true时生效） */
  renderCollapseButton?: (onCollapse: () => void) => ReactNode;
  /** 侧边栏内容 */
  children: ReactNode;
  /** 侧边栏额外的类名 */
  sidebarClassName?: string;
}

/**
 * 按钮展开侧边栏组件
 * 
 * 这是一个标准的系统组件，用于实现可展开/收起的侧边栏功能。
 * 
 * ## 功能特性
 * 
 * - **悬浮展开按钮**：当侧边栏收起时，显示一个小按钮用于展开
 * - **平滑动画**：展开和收起都带有流畅的过渡效果（默认800ms）
 * - **灵活配置**：支持自定义宽度、位置、动画时长、按钮样式等
 * - **完全控制**：可以选择使用默认收起按钮，或在内容中自定义
 * 
 * ## 使用方式
 * 
 * ### 方式1：使用默认收起按钮
 * ```tsx
 * <ExpandableSidebarButton
 *   isExpanded={isSidebarExpanded}
 *   onToggle={() => setIsSidebarExpanded(!isSidebarExpanded)}
 *   sidebarWidth="15rem"
 *   showDefaultCollapseButton={true}
 * >
 *   <div className="p-4">侧边栏内容</div>
 * </ExpandableSidebarButton>
 * ```
 * 
 * ### 方式2：自定义收起按钮（在内容中）
 * ```tsx
 * <ExpandableSidebarButton
 *   isExpanded={isSidebarExpanded}
 *   onToggle={() => setIsSidebarExpanded(!isSidebarExpanded)}
 *   sidebarWidth="15rem"
 *   showDefaultCollapseButton={false}
 * >
 *   <div>
 *     <div className="flex items-center justify-between p-4">
 *       <h2>标题</h2>
 *       <button onClick={() => setIsSidebarExpanded(false)}>收起</button>
 *     </div>
 *     <div>内容...</div>
 *   </div>
 * </ExpandableSidebarButton>
 * ```
 * 
 * ### 方式3：完全自定义按钮样式
 * ```tsx
 * <ExpandableSidebarButton
 *   isExpanded={isSidebarExpanded}
 *   onToggle={() => setIsSidebarExpanded(!isSidebarExpanded)}
 *   renderExpandButton={(onExpand) => (
 *     <button onClick={onExpand} className="custom-button">打开</button>
 *   )}
 *   renderCollapseButton={(onCollapse) => (
 *     <button onClick={onCollapse} className="custom-button">关闭</button>
 *   )}
 * >
 *   <div>侧边栏内容</div>
 * </ExpandableSidebarButton>
 * ```
 */
export function ExpandableSidebarButton({
  isExpanded,
  onToggle,
  sidebarWidth = "15rem",
  animationDuration = 800,
  expandButtonTop = "20px",
  expandButtonLeft = "0",
  showDefaultCollapseButton = false,
  renderExpandButton,
  renderCollapseButton,
  children,
  sidebarClassName = "",
}: ExpandableSidebarButtonProps) {
  // 默认展开按钮
  const defaultExpandButton = (
    <button
      onClick={onToggle}
      className="absolute z-50 w-4 h-4 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-200 transition-colors shadow-sm"
      style={{
        top: expandButtonTop,
        left: expandButtonLeft,
        backgroundColor: '#E9E9E9',
      }}
      aria-label="展开侧边栏"
    >
      <ChevronRight className="w-3 h-3 text-gray-400" />
    </button>
  );

  // 默认收起按钮
  const defaultCollapseButton = (
    <div className="px-4 pt-4 pb-3 border-b border-gray-200 bg-[rgb(240,244,244)] flex items-center justify-end">
      <button
        onClick={onToggle}
        className="w-4 h-4 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors flex-shrink-0 rounded-l-[3px] rounded-r-[0px] border border-gray-300 shadow-sm"
        aria-label="收起侧边栏"
      >
        <ChevronLeft className="w-3 h-3 text-gray-600" />
      </button>
    </div>
  );

  return (
    <div className="relative h-full flex">
      {/* 展开按钮 - 仅在收起状态显示 */}
      {!isExpanded && (
        renderExpandButton ? renderExpandButton(onToggle) : defaultExpandButton
      )}

      {/* 侧边栏容器 - 仅在展开状态显示 */}
      {isExpanded && (
        <div
          className={`bg-white border-r border-gray-200 flex flex-col overflow-hidden ${sidebarClassName}`}
          style={{
            width: sidebarWidth,
            height: "100%",
            transition: `all ${animationDuration}ms ease-in-out`,
          }}
        >
          {/* 可选的默认收起按钮 */}
          {showDefaultCollapseButton && (
            renderCollapseButton ? renderCollapseButton(onToggle) : defaultCollapseButton
          )}

          {/* 侧边栏内容 */}
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}