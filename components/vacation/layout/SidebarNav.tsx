import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";

export interface SidebarMenuItem {
  /** 菜单项唯一ID */
  id: string;
  /** 菜单项显示文本 */
  label: string;
  /** 菜单项图标（Lucide图标组件） */
  icon: LucideIcon;
  /** 是否禁用 */
  disabled?: boolean;
  /** 自定义渲染内容（可选，优先级高于label） */
  customContent?: ReactNode;
}

interface SidebarNavProps {
  /** 当前激活的页面ID */
  currentPage: string;
  /** 页面导航回调 */
  onNavigate: (pageId: string) => void;
  /** 菜单项列表 */
  menuItems: SidebarMenuItem[];
  /** 侧边栏宽度（默认152px） */
  width?: string;
  /** 顶部距离（默认3rem，适配主导航栏） */
  topOffset?: string;
  /** 自定义类名 */
  className?: string;
}

/**
 * 左侧导航侧边栏组件
 * 
 * 系统标准的左侧固定导航菜单，用于模块内的页面切换。
 * 
 * ## 样式规范
 * 
 * - **位置**：固定在左侧，从 `top-[3rem]` 到屏幕底部
 * - **宽度**：默认 `152px`
 * - **背景**：白色 `bg-white`
 * - **边框**：右侧灰色边框 `border-r border-gray-200`
 * - **菜单高度**：`44px` (h-11)
 * - **激活状态**：蓝色背景 `bg-blue-50`、蓝色文字、左侧蓝色指示条
 * - **悬停状态**：灰色背景 `hover:bg-gray-50`
 * - **禁用状态**：灰色文字，不可点击
 * 
 * ## 功能特性
 * 
 * - **激活指示**：左侧蓝色竖条 + 蓝色背景
 * - **图标支持**：使用 Lucide React 图标
 * - **禁用状态**：支持禁用特定菜单项
 * - **隐藏滚动条**：内容可滚动但不显示滚动条
 * 
 * ## 使用示例
 * 
 * ### 基础用法
 * ```tsx
 * import { FileText, Wallet, Settings } from "lucide-react";
 * 
 * const menuItems = [
 *   { id: 'rules', label: '假期规则', icon: FileText },
 *   { id: 'balance', label: '假期余额', icon: Wallet },
 *   { id: 'settings', label: '设置', icon: Settings, disabled: true },
 * ];
 * 
 * const [currentPage, setCurrentPage] = useState('rules');
 * 
 * <SidebarNav
 *   currentPage={currentPage}
 *   onNavigate={setCurrentPage}
 *   menuItems={menuItems}
 * />
 * ```
 * 
 * ### 自定义宽度
 * ```tsx
 * <SidebarNav
 *   currentPage={currentPage}
 *   onNavigate={setCurrentPage}
 *   menuItems={menuItems}
 *   width="200px"
 * />
 * ```
 * 
 * ### 自定义菜单内容
 * ```tsx
 * const menuItems = [
 *   { 
 *     id: 'custom', 
 *     label: '自定义', 
 *     icon: FileText,
 *     customContent: (
 *       <div className="flex items-center gap-2">
 *         <FileText className="w-4 h-4" />
 *         <span>自定义内容</span>
 *         <span className="ml-auto bg-red-500 text-white text-xs px-1 rounded">5</span>
 *       </div>
 *     )
 *   },
 * ];
 * ```
 */
export function SidebarNav({
  currentPage,
  onNavigate,
  menuItems,
  width = "152px",
  topOffset = "3rem",
  className = "",
}: SidebarNavProps) {
  return (
    <div
      className={`fixed left-0 bg-white border-r border-gray-200 flex flex-col z-50 ${className}`}
      style={{
        top: topOffset,
        width,
        height: `calc(100vh - ${topOffset})`,
      }}
    >
      {/* 侧边栏内容区域 - 可滚动但隐藏滚动条 */}
      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {/* 导航菜单 */}
        <nav className="py-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            const isDisabled = item.disabled || false;

            return (
              <div
                key={item.id}
                onClick={() => !isDisabled && onNavigate(item.id)}
                className={`h-11 px-4 flex items-center gap-2 transition-colors relative ${
                  isDisabled
                    ? "text-gray-600 cursor-default"
                    : isActive
                    ? "bg-blue-50 text-blue-600 cursor-pointer"
                    : "text-gray-600 hover:bg-gray-50 cursor-pointer"
                }`}
              >
                {/* 激活状态的左侧蓝色指示条 */}
                {isActive && !isDisabled && (
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-600"></div>
                )}

                {/* 自定义内容或默认图标+文字 */}
                {item.customContent ? (
                  item.customContent
                ) : (
                  <>
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${
                        isActive && !isDisabled ? "text-blue-600" : "text-gray-500"
                      }`}
                    />
                    <span className={`text-sm ${isActive && !isDisabled ? "font-medium" : ""}`}>
                      {item.label}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
