/**
 * 标准弹窗模板组件
 * 
 * 🔴 重要：此组件解决了弹窗穿透问题
 * 所有新建的弹窗都应该参考此模板实现
 * 
 * 核心特性：
 * 1. 完整的事件阻止机制（preventDefault + stopPropagation）
 * 2. 阻止所有类型的事件（Mouse、Pointer、Touch）
 * 3. 正确的 z-index 层级（2000）
 * 4. 点击遮罩层关闭
 * 5. 防止底层元素交互穿透
 * 
 * 使用方法：
 * 复制此文件，根据需求修改内容区域即可
 */

import React from 'react';
import { X } from 'lucide-react';

interface ModalTemplateProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  width?: string;
  height?: string;
  showCloseButton?: boolean;
  children: React.ReactNode;
}

export function ModalTemplate({
  isOpen,
  onClose,
  title,
  width = '640px',
  height = 'auto',
  showCloseButton = true,
  children,
}: ModalTemplateProps) {
  if (!isOpen) return null;

  // 🔴 核心：阻止遮罩层所有交互事件
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();      // 阻止默认行为
    e.stopPropagation();     // 阻止事件冒泡
  };

  // 🔴 核心：点击遮罩层关闭弹窗
  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };

  // 🔴 核心：阻止内容区域事件冒泡到遮罩层
  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  return (
    <div 
      className="fixed inset-0 z-[2000] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', pointerEvents: 'auto' }}
      onMouseDown={handleOverlayInteraction}
      onMouseUp={handleOverlayInteraction}
      onClick={handleOverlayClick}
      onPointerDown={handleOverlayInteraction}
      onPointerUp={handleOverlayInteraction}
      onTouchStart={handleOverlayInteraction}
      onTouchEnd={handleOverlayInteraction}
    >
      <div 
        className="bg-white rounded-lg shadow-xl flex flex-col"
        style={{ width, height, maxHeight: '90vh', pointerEvents: 'auto' }}
        onClick={handleContentInteraction}
        onMouseDown={handleContentInteraction}
        onMouseUp={handleContentInteraction}
        onPointerDown={handleContentInteraction}
        onPointerUp={handleContentInteraction}
        onTouchStart={handleContentInteraction}
        onTouchEnd={handleContentInteraction}
      >
        {/* 标题栏 */}
        {title && (
          <div 
            className="flex items-center justify-center border-b relative"
            style={{ 
              height: '56px',
              borderBottomColor: '#F0F0F0',
              padding: '0 16px'
            }}
          >
            <div className="text-xl" style={{ color: '#262626', fontWeight: 500 }}>
              {title}
            </div>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="absolute right-4 p-1 hover:bg-gray-100 rounded"
                style={{ color: '#8C8C8C' }}
              >
                <X size={20} />
              </button>
            )}
          </div>
        )}

        {/* 内容区域 */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * 使用示例：
 * 
 * import { ModalTemplate } from './components/common/ModalTemplate';
 * 
 * function MyComponent() {
 *   const [isOpen, setIsOpen] = useState(false);
 * 
 *   return (
 *     <>
 *       <button onClick={() => setIsOpen(true)}>打开弹窗</button>
 *       
 *       <ModalTemplate
 *         isOpen={isOpen}
 *         onClose={() => setIsOpen(false)}
 *         title="我的弹窗"
 *         width="640px"
 *       >
 *         <div style={{ padding: '16px' }}>
 *           这里是弹窗内容
 *         </div>
 *       </ModalTemplate>
 *     </>
 *   );
 * }
 */
