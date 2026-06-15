import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import { ChevronLeft } from 'lucide-react';

interface StandardDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: string;
  width?: string;
  showFooter?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmButtonProps?: React.ComponentProps<typeof Button>;
  cancelButtonProps?: React.ComponentProps<typeof Button>;
  children: React.ReactNode;
  className?: string; // Content container class
  showBackButton?: boolean; // 是否显示返回按钮（用于次级侧边栏）
  onBack?: () => void; // 返回按钮点击事件
  contentClassName?: string; // 内容区域的自定义className
  onInteractOutside?: (e: Event) => void; // 点击外部事件
  shouldConfirmClose?: boolean; // 是否需要关闭确认
  closeConfirmText?: string;
}

export function StandardDrawer({
  open,
  onOpenChange,
  title,
  description = "侧边栏操作",
  width = "600px",
  showFooter = true,
  onConfirm,
  onCancel,
  confirmText = "确 定",
  cancelText = "取 消",
  confirmButtonProps,
  cancelButtonProps,
  children,
  className,
  showBackButton = false,
  onBack,
  contentClassName,
  onInteractOutside,
  shouldConfirmClose = false,
  closeConfirmText = "你修改的设置尚未保存，确定要离开吗？",
}: StandardDrawerProps) {
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  
  // 尝试关闭（带dirty检查）
  function handleTryClose() {
    if (shouldConfirmClose) {
      setShowCloseConfirm(true);
    } else {
      doClose();
    }
  }

  // 实际执行关闭
  function doClose() {
    setShowCloseConfirm(false);
    if (onCancel) {
      onCancel();
    } else {
      onOpenChange(false);
    }
  }

  // 确认关闭
  function handleConfirmClose() {
    setShowCloseConfirm(false);
    if (onCancel) {
      onCancel();
    } else {
      onOpenChange(false);
    }
  }

  const handleInteractOutside = (e: Event) => {
    // 如果确认弹窗已打开，阻止所有外部交互
    if (showCloseConfirm) {
      e.preventDefault();
      return;
    }

    // 优先让外部处理逻辑执行（例如检查是否有上层弹窗）
    onInteractOutside?.(e);

    // 如果外部逻辑已经阻止了默认行为（即阻止关闭），则不再执行确认关闭逻辑
    if (e.defaultPrevented) return;

    if (shouldConfirmClose) {
      e.preventDefault();
      setShowCloseConfirm(true);
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={(newOpen) => {
        if (!newOpen) {
          handleTryClose();
        } else {
          onOpenChange(true);
        }
      }}>
        <SheetContent 
          className={cn("p-0 flex flex-col gap-0 bg-[#F5F7FA]", className)}
          style={{ width: width, maxWidth: width, top: '65px', height: 'calc(100vh - 65px)' }}
          overlayClassName="bg-transparent"
          overlayStyle={{ top: '65px', height: 'calc(100vh - 65px)' }}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={handleInteractOutside}
          onEscapeKeyDown={(e) => {
            if (showCloseConfirm) {
              e.preventDefault();
              return;
            }
            if (shouldConfirmClose) {
              e.preventDefault();
              setShowCloseConfirm(true);
            }
          }}
        >
          <SheetHeader className="px-5 py-4 bg-white border-b border-gray-200 flex flex-row items-center justify-between space-y-0 shrink-0">
              <div className="flex items-center gap-2">
                  {showBackButton && (
                    <button
                      onClick={() => {
                        if (shouldConfirmClose) {
                          setShowCloseConfirm(true);
                        } else if (onBack) {
                          onBack();
                        }
                      }}
                      className="p-0 hover:opacity-70 transition-opacity"
                    >
                      <ChevronLeft className="w-5 h-5 text-gray-600" />
                    </button>
                  )}
                  <SheetTitle className="text-base font-medium text-gray-900">{title}</SheetTitle>
              </div>
              <SheetDescription className="hidden">
                {description}
              </SheetDescription>
          </SheetHeader>

          <div className={cn("flex-1 overflow-y-auto bg-[rgb(255,255,255)] text-[14px]", contentClassName)}>
             {children}
          </div>

          {showFooter && (
            <div className="p-3 border-t border-gray-200 flex justify-end gap-3 bg-white shrink-0">
               <Button 
                 variant="outline" 
                 onClick={handleTryClose} 
                 className="px-5 h-8 text-sm"
                 {...cancelButtonProps}
               >
                 {cancelText}
               </Button>
               <Button 
                 className="px-5 h-8 text-sm bg-[#1890FF] hover:bg-[#1890FF]/90 text-white" 
                 onClick={onConfirm}
                 {...confirmButtonProps}
               >
                 {confirmText}
               </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* 关闭确认弹窗 - createPortal渲染到body */}
      {showCloseConfirm && createPortal(
        <div
          className="fixed inset-0 flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            top: '65px',
            zIndex: 10002,
            pointerEvents: 'auto'
          }}
          onClick={() => setShowCloseConfirm(false)}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div
            className="bg-white shadow-xl"
            style={{ width: '416px', height: '142px', borderRadius: '10px', pointerEvents: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 内容 */}
            <div style={{ padding: '32px 32px 24px' }}>
              <div className="flex items-start gap-2" style={{ fontSize: '16px', color: '#262626', lineHeight: '1.5' }}>
                <svg
                  className="flex-shrink-0"
                  width="22"
                  height="22"
                  viewBox="64 64 896 896"
                  fill="#FAAD14"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"></path>
                  <path d="M464 688a48 48 0 1096 0 48 48 0 10-96 0zm24-112h48c4.4 0 8-3.6 8-8V296c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8z"></path>
                </svg>
                <span className="flex-1" style={{ wordBreak: 'break-all', whiteSpace: 'normal' }}>
                  {closeConfirmText}
                </span>
              </div>
            </div>

            {/* 底部按钮 */}
            <div
              className="flex items-center justify-end gap-2 border-t"
              style={{
                padding: '12px 16px',
                borderTopColor: '#F0F0F0'
              }}
            >
              <button
                onClick={() => setShowCloseConfirm(false)}
                className="hover:bg-[#FAFAFA] transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#262626',
                  backgroundColor: 'transparent',
                  cursor: 'pointer'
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
                  backgroundColor: '#1890FF',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
              >
                确定
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}