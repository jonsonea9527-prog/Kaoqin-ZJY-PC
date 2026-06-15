import { X } from "lucide-react";
import { ReactNode, useState } from "react";

interface DrawerSidebarProps {
  /** 是否打开 */
  isOpen: boolean;
  /** 关闭回调 */
  onClose: () => void;
  /** 侧边栏标题 */
  title: string;
  /** 侧边栏内容 */
  children: ReactNode;
  /** 侧边栏宽度（默认32.5rem） */
  width?: string;
  /** 是否显示关闭确认（当有未保存内容时） */
  hasUnsavedChanges?: boolean;
  /** 确认关闭的提示文案 */
  confirmMessage?: string;
  /** 底部操作按钮区域 */
  footer?: ReactNode;
  /** 自定义头部右侧内容（替代默认的关闭按钮） */
  headerRight?: ReactNode;
  /** 顶部距离（默认3rem，适配主导航栏） */
  topOffset?: string;
}

/**
 * 右侧抽屉式侧边栏组件
 * 
 * 系统标准的右侧滑出式侧边栏，用于表单编辑、详情查看等场景。
 * 
 * ## 样式规范
 * 
 * - **位置**：固定在右侧，从 `top-[3rem]` 到屏幕底部
 * - **宽度**：默认 `32.5rem`（520px），可自定义
 * - **背景**：白色 `bg-white`
 * - **阴影**：`shadow-2xl`
 * - **遮罩**：半透明黑色背景，点击关闭
 * - **头部**：粘性定位，白色背景，底部边框
 * - **内容区**：可滚动，带内边距 `p-6`
 * 
 * ## 功能特性
 * 
 * - **遮罩关闭**：点击背景遮罩关闭侧边栏
 * - **关闭确认**：支持未保存内容的关闭确认
 * - **粘性头部**：滚动时标题栏固定在顶部
 * - **底部操作栏**：可选的固定底部按钮区域
 * 
 * ## 使用示例
 * 
 * ### 基础用法
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 * 
 * <DrawerSidebar
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   title="添加假期"
 * >
 *   <div>表单内容...</div>
 * </DrawerSidebar>
 * ```
 * 
 * ### 带未保存确认
 * ```tsx
 * <DrawerSidebar
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   title="编辑规则"
 *   hasUnsavedChanges={hasChanges}
 *   confirmMessage="您有未保存的更改，确定要关闭吗？"
 * >
 *   <div>表单内容...</div>
 * </DrawerSidebar>
 * ```
 * 
 * ### 带底部操作栏
 * ```tsx
 * <DrawerSidebar
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   title="新增规则"
 *   footer={
 *     <div className="flex gap-3 justify-end">
 *       <button onClick={() => setIsOpen(false)}>取消</button>
 *       <button onClick={handleSave}>保存</button>
 *     </div>
 *   }
 * >
 *   <div>表单内容...</div>
 * </DrawerSidebar>
 * ```
 * 
 * ### 自定义宽度
 * ```tsx
 * <DrawerSidebar
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   title="详情"
 *   width="40rem"
 * >
 *   <div>详情内容...</div>
 * </DrawerSidebar>
 * ```
 */
export function DrawerSidebar({
  isOpen,
  onClose,
  title,
  children,
  width = "32.5rem",
  hasUnsavedChanges = false,
  confirmMessage = "您有未保存的更改，确定要关闭吗？",
  footer,
  headerRight,
  topOffset = "3rem",
}: DrawerSidebarProps) {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  if (!isOpen) return null;

  const handleBackdropClick = () => {
    if (hasUnsavedChanges) {
      setShowConfirmDialog(true);
    } else {
      onClose();
    }
  };

  const handleConfirmClose = () => {
    setShowConfirmDialog(false);
    onClose();
  };

  const handleCancelClose = () => {
    setShowConfirmDialog(false);
  };

  return (
    <>
      {/* 遮罩背景 */}
      <div 
        className="fixed inset-0 z-[1001] bg-black/20" 
        onClick={handleBackdropClick}
        style={{ pointerEvents: 'auto' }}
      ></div>

      {/* 侧边栏主体 */}
      <div 
        className="fixed right-0 bottom-0 bg-white z-[1010] shadow-2xl overflow-y-auto"
        style={{ 
          top: topOffset,
          width,
          pointerEvents: 'auto'
        }}
      >
        {/* 粘性头部 */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-5 z-10 flex items-center justify-between">
          <h2 className="text-gray-900">{title}</h2>
          {headerRight || (
            <button 
              onClick={handleBackdropClick} 
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          )}
        </div>

        {/* 内容区域 */}
        <div className={footer ? "pb-20" : ""}>{children}</div>

        {/* 底部操作栏（可选） */}
        {footer && (
          <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 z-10">
            {footer}
          </div>
        )}
      </div>

      {/* 关闭确认对话框 */}
      {showConfirmDialog && (
        <>
          <div className="fixed inset-0 bg-black/50 z-[1020]" onClick={handleCancelClose}></div>
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl z-[1030] w-[400px]">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">确认关闭</h3>
              <p className="text-gray-600 text-sm mb-6">{confirmMessage}</p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={handleCancelClose}
                  className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleConfirmClose}
                  className="px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}