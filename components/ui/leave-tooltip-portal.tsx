import { useState, useRef, useEffect, ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface LeaveTooltipPortalProps {
  children: ReactNode;
  content: ReactNode;
}

/**
 * 白底黑字悬浮窗 Portal 组件
 * 专用于请假规则说明
 */
export function LeaveTooltipPortal({ children, content }: LeaveTooltipPortalProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showTooltip && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setTooltipPosition({
        top: rect.top,
        left: rect.left + rect.width / 2
      });
    }
  }, [showTooltip]);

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
            transform: 'translate(-50%, calc(-100% - 8px))',
            zIndex: 9999,
            pointerEvents: 'none'
          }}
        >
          <div 
            style={{
              backgroundColor: '#FFFFFF',
              color: '#000000',
              padding: '16px',
              borderRadius: '8px',
              width: '560px',
              lineHeight: '1.5',
              position: 'relative',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              border: '1px solid #E5E7EB'
            }}
          >
            {content}
            {/* 小三角箭头 - 底部中央 */}
            <div 
              style={{
                position: 'absolute',
                left: '50%',
                top: '100%',
                transform: 'translateX(-50%)',
                width: 0,
                height: 0,
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderTop: '8px solid #FFFFFF'
              }}
            ></div>
            {/* 箭头阴影 */}
            <div 
              style={{
                position: 'absolute',
                left: '50%',
                top: 'calc(100% + 1px)',
                transform: 'translateX(-50%)',
                width: 0,
                height: 0,
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderTop: '8px solid #E5E7EB',
                zIndex: -1
              }}
            ></div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
