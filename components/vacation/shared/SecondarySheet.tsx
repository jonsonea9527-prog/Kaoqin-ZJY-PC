import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { UnsavedChangesConfirmDialog } from './UnsavedChangesConfirmDialog';

/**
 * 次级侧边栏标准封装组件
 * 基于【新增补卡规则】侧边栏的设计规范
 * 
 * 规范参数：
 * - 宽度：600px
 * - z-index：151（侧边栏）、150（背景遮罩）
 * - 定位标准一：right: 0, top: 65px, height: calc(100vh - 65px)
 * - 定位标准二：right: 0, top: 113px, height: calc(100vh - 113px)
 * - 背景遮罩：透明遮罩层，点击关闭
 * - 标题栏：高度56px、左内边距10px、右内边距20px、包含返回按钮和关闭按钮
 * - 标题：16px font-bold
 * - 返回按钮：16px * 22px 灰色箭头图标
 * - 关闭按钮：16px * 22px 灰色 X 图标
 * - 内容区：左右内边距20px、上下内边距20px
 * - 底部按钮区：高度自适应、左右内边距20px、上下内边距16px、包含取消和确定按钮
 * - 按钮：最小宽度88px
 */

interface SecondarySheetProps {
  /** 是否打开 */
  open: boolean;
  /** 关闭回调 */
  onOpenChange: (open: boolean) => void;
  /** 标题文本 */
  title: string;
  /** 返回按钮点击回调 */
  onBack?: () => void;
  /** 是否显示返回按钮 */
  showBackButton?: boolean;
  /** 内容区域 */
  children: React.ReactNode;
  /** 底部按钮区域（可选，如不提供则使用默认的取消/确定按钮） */
  footer?: React.ReactNode;
  /** 确定按钮点击回调 */
  onConfirm?: () => void;
  /** 取消按钮文本，默认"取消" */
  cancelText?: string;
  /** 确定按钮文本，默认"确定" */
  confirmText?: string;
  /** 是否在点击遮罩时显示确认对话框 */
  showConfirmOnClose?: boolean;
  /** 是否有未保存的更改 */
  hasChanges?: boolean;
  /** 侧边栏标准变体：'standard' (top: 65px) | 'standard-two' (top: 113px)，默认 'standard' */
  variant?: 'standard' | 'standard-two';
}

export function SecondarySheet({
  open,
  onOpenChange,
  title,
  onBack,
  showBackButton = false,
  children,
  footer,
  onConfirm,
  cancelText = '取消',
  confirmText = '确定',
  showConfirmOnClose = false,
  hasChanges = false,
  variant = 'standard',
}: SecondarySheetProps) {
  const [mounted, setMounted] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      // 禁用背景滚动
      document.body.style.overflow = 'hidden';
    } else {
      // 恢复背景滚动
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open || !mounted) return null;

  // 定义事件处理函数
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (showConfirmOnClose && hasChanges) {
      setShowConfirmDialog(true);
    } else {
      onOpenChange(false);
    }
  };

  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  const handleClose = () => {
    if (showConfirmOnClose && hasChanges) {
      setShowConfirmDialog(true);
    } else {
      onOpenChange(false);
    }
  };

  const handleConfirmClose = () => {
    setShowConfirmDialog(false);
    onOpenChange(false);
  };

  const content = (
    <>
      {/* 背景遮罩 - 透明遮罩层，覆盖整个屏幕并阻止所有事件 */}
      <div 
        className="fixed inset-0 bg-transparent z-[150]" 
        style={{ pointerEvents: 'auto' }}
        onMouseDown={handleOverlayInteraction}
        onMouseUp={handleOverlayInteraction}
        onClick={handleOverlayClick}
        onPointerDown={handleOverlayInteraction}
        onPointerUp={handleOverlayInteraction}
        onTouchStart={handleOverlayInteraction}
        onTouchEnd={handleOverlayInteraction}
      />
      
      {/* 侧边抽屉 */}
      <div 
        className="fixed right-0 w-[600px] bg-white shadow-2xl z-[151] flex flex-col" 
        style={{ top: variant === 'standard' ? '65px' : '113px', height: `calc(100vh - ${variant === 'standard' ? '65px' : '113px'})`, pointerEvents: 'auto' }}
        onClick={handleContentInteraction}
      >
        {/* 标题栏 - 高度56px */}
        <div 
          className="flex items-center justify-between h-14 border-b border-gray-200 bg-white flex-shrink-0" 
          style={{ padding: variant === 'standard-two' ? '16px 20px' : '16px 20px 16px 10px' }}
        >
          <div className="flex items-center gap-[10px]">
            {showBackButton && onBack && (
              <button 
                onClick={onBack} 
                className="hover:bg-gray-100 rounded-md transition-colors"
                title="返回"
              >
                <svg style={{ width: '16px', height: '22px' }} viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                  <path d="M455.7312 866.6112l-4.096-3.4304-324.5056-304.2304a64 64 0 0 1-7.168-85.4528l4.1984-5.12 2.9184-2.9184L451.584 160.9216a42.6496 42.6496 0 0 1 62.0544 58.3168l-3.6864 3.8912-262.4 246.2208h627.0976a42.7008 42.7008 0 0 1 5.12 85.0432l-5.12 0.3072H247.2448l262.7072 246.1696a42.6496 42.6496 0 0 1 5.376 56.32l-3.4304 4.1472a42.7008 42.7008 0 0 1-56.32 5.12z" fill="#757778" />
                </svg>
              </button>
            )}
            <h2 className={variant === 'standard-two' ? 'font-bold text-[#333333]' : 'text-lg font-medium text-gray-900'} style={{ fontSize: '16px' }}>{title}</h2>
          </div>
          <button 
            onClick={handleClose} 
            className="hover:bg-gray-100 rounded-md transition-colors"
          >
            <X style={{ width: '16px', height: '22px' }} className="text-gray-400" />
          </button>
        </div>

        {/* 内容区域 - 左右内边距20px、上下内边距20px */}
        <div className="flex-1 overflow-y-auto overflow-x-visible px-5 py-5" style={{ overflowX: 'visible' }}>
          {children}
        </div>

        {/* 底部按钮区域 */}
        {footer ? (
          footer
        ) : (
          <div className={`flex items-center justify-end px-5 py-4 border-t border-gray-200 bg-white ${variant === 'standard-two' ? 'gap-2' : 'gap-3'}`}>
            <button
              onClick={handleClose}
              className={`border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 ${variant === 'standard-two' ? 'w-16 h-[30px]' : 'min-w-[88px] px-4 py-2'}`}
            >
              {cancelText}
            </button>
            <button
              onClick={() => {
                if (onConfirm) {
                  onConfirm();
                } else {
                  onOpenChange(false);
                }
              }}
              className={`rounded text-sm text-white ${variant === 'standard-two' ? 'w-16 h-[30px] bg-[#1890FF] hover:bg-[#1890FF]/90' : 'min-w-[88px] px-4 py-2 bg-blue-600 hover:bg-blue-700'}`}
            >
              {confirmText}
            </button>
          </div>
        )}
      </div>

      <UnsavedChangesConfirmDialog
        open={showConfirmDialog}
        onCancel={() => setShowConfirmDialog(false)}
        onConfirm={handleConfirmClose}
        zIndex={10002}
      />
    </>
  );

  return createPortal(content, document.body);
}