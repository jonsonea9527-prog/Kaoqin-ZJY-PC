import { useState, useRef, useEffect, ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface LightTooltipProps {
  children: ReactNode;
  content: ReactNode;
  maxWidth?: number;
  align?: 'center' | 'right';
}

/**
 * 白底黑字提示组件
 * 
 * 与 InfoTooltip 相反，使用白色背景和黑色文字
 * 支持 ReactNode 内容，可以显示多色文本
 */
export function LightTooltip({ children, content, maxWidth = 250, align = 'center' }: LightTooltipProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showTooltip && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      
      if (align === 'right') {
        // 右对齐：悬浮窗右边缘对齐图标右边缘
        setTooltipPosition({
          top: rect.top,
          left: rect.right
        });
      } else {
        // 居中对齐：悬浮窗中心对齐图标中心
        setTooltipPosition({
          top: rect.top,
          left: rect.left + rect.width / 2
        });
      }
    }
  }, [showTooltip, align]);

  // 根据对齐方式计算 transform
  const getTransform = () => {
    if (align === 'right') {
      return 'translate(-100%, calc(-100% - 8px))';
    }
    return 'translate(-50%, calc(-100% - 8px))';
  };

  // 根据对齐方式计算三角箭头位置
  const getArrowPosition = () => {
    if (align === 'right') {
      return {
        left: 'auto',
        right: '8px',
        transform: 'none'
      };
    }
    return {
      left: '50%',
      right: 'auto',
      transform: 'translateX(-50%)'
    };
  };

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="inline-flex"
      >
        {children}
      </div>

      {showTooltip && createPortal(
        <div 
          style={{ 
            position: 'fixed', 
            top: `${tooltipPosition.top}px`, 
            left: `${tooltipPosition.left}px`,
            transform: getTransform(),
            zIndex: 9999,
            pointerEvents: 'none'
          }}
        >
          <div 
            style={{
              backgroundColor: '#FFFFFF',
              color: '#000000',
              fontSize: '14px',
              padding: '8px 12px',
              borderRadius: '5px',
              maxWidth: `${maxWidth}px`,
              width: 'max-content',
              lineHeight: '1.5',
              position: 'relative',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
            }}
          >
            {content}
            {/* 小三角箭头 */}
            <div 
              style={{
                position: 'absolute',
                top: '100%',
                width: 0,
                height: 0,
                borderLeft: '6px solid transparent',
                borderRight: '6px solid transparent',
                borderTop: '6px solid #FFFFFF',
                filter: 'drop-shadow(0 2px 2px rgba(0, 0, 0, 0.1))',
                ...getArrowPosition()
              }}
            ></div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
