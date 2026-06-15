import { MessageCircle, Zap } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { CustomerServiceSidebar } from "../sidebars/CustomerServiceSidebar";
import { RenewalSidebar } from "../sidebars/RenewalSidebar";

interface FloatingButtonsProps {
  onLayoutModeChange?: (isSideBySide: boolean, sidebarWidth: number) => void;
}

export function FloatingButtons({ onLayoutModeChange }: FloatingButtonsProps = {}) {
  const [positionY, setPositionY] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartY, setDragStartY] = useState(0);
  const [isCustomerServiceOpen, setIsCustomerServiceOpen] = useState(false);
  const [isRenewalOpen, setIsRenewalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    const currentTop = positionY !== null ? positionY : window.innerHeight - 32 - 112; // 112 = 两个按钮高度
    setDragStartY(e.clientY - currentTop);
  };

  const handleCustomerServiceClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isDragging) {
      setIsCustomerServiceOpen(true);
      setIsRenewalOpen(false); // 关闭续费侧边栏
    }
  };

  const handleRenewalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isDragging) {
      setIsRenewalOpen(true);
      setIsCustomerServiceOpen(false); // 关闭客服侧边栏
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const newY = e.clientY - dragStartY;
        // 限制在视窗范围内
        const maxY = window.innerHeight - 112; // 112 = 两个按钮高度
        const clampedY = Math.max(0, Math.min(newY, maxY));
        setPositionY(clampedY);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStartY]);

  return (
    <>
      <div
        ref={containerRef}
        className="fixed z-50 cursor-move select-none"
        style={{
          right: "0px",
          bottom: positionY === null ? "32px" : "auto",
          top: positionY !== null ? `${positionY}px` : "auto",
        }}
        onMouseDown={handleMouseDown}
      >
        <div className="flex flex-col gap-0">
          {/* 客服按钮 */}
          <button 
            className="w-14 h-14 bg-[rgb(52,138,247)] text-white rounded-[0px] shadow-lg flex flex-col items-center justify-center"
            onClick={handleCustomerServiceClick}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.5" fill="none"/>
              <circle cx="8.5" cy="10" r="1.2" fill="white"/>
              <circle cx="15.5" cy="10" r="1.2" fill="white"/>
              <path d="M8 14C8.5 15.5 10 16.5 12 16.5C14 16.5 15.5 15.5 16 14" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <span className="text-[10px] mt-0.5">客服</span>
          </button>
          
          {/* 续费按钮 */}
          <button 
            className="w-14 h-14 bg-[rgb(253,118,19)] text-white rounded-[0px] shadow-lg flex flex-col items-center justify-center"
            onClick={handleRenewalClick}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5" fill="none"/>
              <path d="M12 6V12L15 15" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M17 4L19 2M7 4L5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <span className="text-[10px] mt-0.5">续费</span>
          </button>
        </div>
      </div>

      {/* 客服侧边栏 */}
      <CustomerServiceSidebar 
        isOpen={isCustomerServiceOpen}
        onClose={() => setIsCustomerServiceOpen(false)}
        onLayoutModeChange={onLayoutModeChange}
      />

      {/* 续费侧边栏 */}
      <RenewalSidebar 
        isOpen={isRenewalOpen}
        onClose={() => setIsRenewalOpen(false)}
        onLayoutModeChange={onLayoutModeChange}
      />
    </>
  );
}
