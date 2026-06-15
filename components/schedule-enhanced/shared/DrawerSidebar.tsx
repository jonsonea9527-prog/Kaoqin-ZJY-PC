import { X } from "lucide-react";
import { ReactNode, useState, useEffect } from "react";
import { createPortal } from "react-dom";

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
  /** 顶部距离（默认65px，适配主导航栏） */
  topOffset?: string;
}

/**
 * 右侧抽屉式侧边栏组件
 * 
 * 系统标准的右侧滑出式侧边栏，用于表单编辑、详情查看等场景。
 * 
 * ## 样式规范
 * 
 * - **位置**：固定在右侧，从顶部 65px 到屏幕底部
 * - **宽度**：默认 600px，可自定义
 * - **背景**：白色 `bg-white`
 * - **阴影**：`shadow-2xl`
 * - **遮罩**：透明遮罩，点击关闭，阻止下层交互
 * - **头部**：粘性定位，白色背景，底部边框
 * - **内容区**：可滚动，带内边距 `p-6`
 * 
 * ## 功能性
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
  width = "600px",
  hasUnsavedChanges = false,
  confirmMessage = "您有未保存的更改，确定要关闭吗？",
  footer,
  headerRight,
  topOffset = "65px",
}: DrawerSidebarProps) {
  const [mounted, setMounted] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // 控制动画状态
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
    } else {
      // 延迟卸载，等待动画完成
      const timer = setTimeout(() => {
        setIsAnimating(false);
      }, 300); // 动画持续时间
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!mounted || !isAnimating) return null;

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

  // 定义事件处理函数 - 遮罩交互
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();      // ✅ 阻止默认行为
    e.stopPropagation();     // ✅ 阻止事件冒泡
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleBackdropClick();  // 点击遮罩关闭
  };

  // 定义事件处理函数 - 内容区域交互
  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();     // ✅ 阻止内容区域事件冒泡
  };

  // 定义事件处理函数 - 确认对话框遮罩
  const handleDialogOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDialogOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleCancelClose();
  };

  // 定义事件处理函数 - 确认对话框内容
  const handleDialogContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  const content = (
    <>
      {/* 遮罩背景 - 透明遮罩，阻止下层地图交互 */}
      <div 
        className="fixed inset-0 z-[9998]"
        style={{ 
          top: topOffset,
          backgroundColor: 'transparent',
          pointerEvents: 'auto'
        }}
        onClick={handleOverlayClick}
        onMouseDown={handleOverlayInteraction}
        onMouseUp={handleOverlayInteraction}
        onPointerDown={handleOverlayInteraction}
        onPointerUp={handleOverlayInteraction}
        onTouchStart={handleOverlayInteraction}
        onTouchEnd={handleOverlayInteraction}
      ></div>

      {/* 侧边栏主体 */}
      <div 
        className="fixed right-0 bottom-0 bg-white z-[9999] shadow-2xl flex flex-col transition-transform duration-300 ease-out"
        style={{ 
          top: topOffset,
          width,
          pointerEvents: 'auto',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)'
        }}
        onClick={handleContentInteraction}
        onMouseDown={handleContentInteraction}
        onMouseUp={handleContentInteraction}
        onPointerDown={handleContentInteraction}
        onPointerUp={handleContentInteraction}
        onTouchStart={handleContentInteraction}
        onTouchEnd={handleContentInteraction}
      >
        {/* 粘性头部 */}
        <div className="flex-shrink-0 bg-white border-b border-gray-200 flex items-center justify-between" style={{ height: '55px', paddingLeft: '24px', paddingRight: '24px' }}>
          <h2 className="text-base text-gray-900 font-bold">{title}</h2>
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
        <div className="flex-1 overflow-y-auto">{children}</div>

        {/* 底部操作栏（可选） */}
        {footer && (
          <div className="flex-shrink-0 bg-white border-t border-gray-200 flex items-center justify-end" style={{ height: '65px', paddingLeft: '24px', paddingRight: '24px' }}>
            {footer}
          </div>
        )}
      </div>

      {/* 关闭确认对话框 */}
      {showConfirmDialog && (
        <>
          <div 
            className="fixed inset-0 z-[10000]"
            style={{ 
              top: topOffset,
              backgroundColor: 'rgba(0, 0, 0, 0.45)',
              pointerEvents: 'auto'
            }}
            onMouseDown={handleDialogOverlayInteraction}
            onMouseUp={handleDialogOverlayInteraction}
            onClick={handleDialogOverlayClick}
            onPointerDown={handleDialogOverlayInteraction}
            onPointerUp={handleDialogOverlayInteraction}
            onTouchStart={handleDialogOverlayInteraction}
            onTouchEnd={handleDialogOverlayInteraction}
          ></div>
          <div 
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white shadow-xl z-[10001]"
            style={{ width: '416px', height: '142px', borderRadius: '10px', pointerEvents: 'auto' }}
            onClick={handleDialogContentInteraction}
            onMouseDown={handleDialogContentInteraction}
            onMouseUp={handleDialogContentInteraction}
            onPointerDown={handleDialogContentInteraction}
            onPointerUp={handleDialogContentInteraction}
            onTouchStart={handleDialogContentInteraction}
            onTouchEnd={handleDialogContentInteraction}
          >
            {/* 内容 */}
            <div style={{ padding: '32px 32px 24px' }}>
              <div className="flex items-start gap-2" style={{ fontSize: '16px', color: '#262626', lineHeight: '1.5' }}>
                <svg
                  className="flex-shrink-0"
                  width="22"
                  height="22"
                  viewBox="0 0 1024 1024"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M475.428571 877.714286C256 877.714286 73.142857 694.857143 73.142857 475.428571S256 73.142857 475.428571 73.142857 877.714286 256 877.714286 475.428571 694.857143 877.714286 475.428571 877.714286m0-877.714286C212.114286 0 0 212.114286 0 475.428571S212.114286 950.857143 475.428571 950.857143 950.857143 738.742857 950.857143 475.428571 738.742857 0 475.428571 0m0 219.428571c-21.942857 0-36.571429 14.628571-36.571428 36.571429v292.571429c0 21.942857 14.628571 36.571429 36.571428 36.571428s36.571429-14.628571 36.571429-36.571428v-292.571429c0-21.942857-14.628571-36.571429-36.571429-36.571429m0 438.857143c-21.942857 0-36.571429 14.628571-36.571428 36.571429s14.628571 36.571429 36.571428 36.571428 36.571429-14.628571 36.571429-36.571428-14.628571-36.571429-36.571429-36.571429" fill="#FAAD14" />
                </svg>
                <span className="flex-1" style={{ wordBreak: 'break-all', whiteSpace: 'normal' }}>{confirmMessage}</span>
              </div>
            </div>

            {/* 底部按钮 */}
            <div
              className="flex items-center justify-end gap-2 border-t"
              style={{ padding: '12px 16px', borderTopColor: '#F0F0F0' }}
            >
              <button
                onClick={handleCancelClose}
                className="hover:bg-[#FAFAFA] transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#262626',
                  backgroundColor: 'transparent'
                }}
              >
                取消
              </button>
              <button
                onClick={handleConfirmClose}
                className="transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#FFFFFF',
                  backgroundColor: '#1890FF'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );

  return createPortal(content, document.body);
}