import { useState, useRef, useEffect } from 'react';

interface InfoTooltipProps {
  /** 触发元素 */
  children: React.ReactNode;
  /** 提示内容 */
  content: React.ReactNode;
  /** 延迟显示时间（毫秒），默认300ms */
  delay?: number;
}

/**
 * 信息悬浮提示组件
 * 黑底白字，鼠标悬浮时显示详细信息
 */
export function InfoTooltip({ children, content, delay = 300 }: InfoTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const scrollX = window.scrollX || window.pageXOffset;
        const scrollY = window.scrollY || window.pageYOffset;
        
        setPosition({
          top: rect.top + scrollY - 10, // 10px 向上偏移
          left: rect.left + scrollX + rect.width / 2, // 从触发元素中心对齐
        });
        setIsVisible(true);
      }
    }, delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{ display: 'inline-block', cursor: 'pointer' }}
      >
        {children}
      </div>

      {isVisible && (
        <div
          ref={tooltipRef}
          className="fixed z-[1000] transition-opacity duration-200"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`,
            transform: 'translate(-50%, -100%)',
            pointerEvents: 'none',
          }}
        >
          {/* 提示框主体 */}
          <div
            className="bg-[#000000] text-white rounded shadow-lg"
            style={{
              padding: '8px 12px',
              fontSize: '12px',
              lineHeight: '1.5',
              maxWidth: '400px',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {content}
          </div>
          
          {/* 小三角箭头 */}
          <div
            style={{
              position: 'absolute',
              bottom: '-6px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 0,
              height: 0,
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent',
              borderTop: '6px solid #000000',
            }}
          />
        </div>
      )}
    </>
  );
}
