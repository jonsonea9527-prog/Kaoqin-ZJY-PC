import React, { useEffect, useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Plus, Minus, Download, MoreHorizontal, FileText, MapPin, Share2, ScanEye } from 'lucide-react';

interface ImagePreviewProps {
  src: string;
  alt?: string;
  senderName?: string;
  senderAvatar?: string;
  fileSize?: string;
  sendTime?: string;
  onClose: () => void;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({ 
  src, 
  alt = 'Preview', 
  senderName = '张黄国',
  senderAvatar = '😷',
  fileSize = '349 KB',
  sendTime = '2025/11/14 16:46',
  onClose 
}) => {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.1, 3));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.1, 0.1));
  };

  const handleRotate = () => {
    setRotation(prev => (prev - 90) % 360);
  };

  const handleReset = () => {
    setScale(1);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = src;
    link.download = alt || 'image';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    setScale(0.1 + percentage * 2.9); // Range from 0.1 to 3
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleProgressClick(e);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !progressBarRef.current) return;
      const rect = progressBarRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const percentage = Math.max(0, Math.min(1, clickX / rect.width));
      setScale(0.1 + percentage * 2.9);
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
  }, [isDragging]);

  const progress = ((scale - 0.1) / 2.9) * 100;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-8"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {/* Preview Window */}
      <div 
        className="flex flex-col rounded-lg shadow-2xl overflow-hidden"
        style={{ 
          maxWidth: 'calc(100vw - 4rem)', 
          maxHeight: 'calc(100vh - 4rem)',
          width: 'fit-content',
          height: 'fit-content',
          backgroundColor: '#E8E8E8'
        }}
      >
        {/* Top Bar */}
        <div className="h-14 flex items-center justify-between px-4 flex-shrink-0" style={{ backgroundColor: '#E8E8E8', borderBottom: '1px solid #D1D1D1' }}>
          {/* Left: Mac Controls + Sender Info */}
          <div className="flex items-center gap-2">
            {/* Mac Style Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="w-3 h-3 rounded-full bg-[#FF5F57] hover:bg-[#FF5F57]/80 transition-colors"
                aria-label="Close"
              ></button>
              <button
                className="w-3 h-3 rounded-full bg-[#FEBC2E] hover:bg-[#FEBC2E]/80 transition-colors"
                aria-label="Minimize"
              ></button>
              <button
                className="w-3 h-3 rounded-full bg-[#28C840] hover:bg-[#28C840]/80 transition-colors"
                aria-label="Maximize"
              ></button>
            </div>

            {/* Sender Info */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0" style={{ fontSize: '14px' }}>
                {senderAvatar}
              </div>
              <div className="flex flex-col">
                <span className="text-gray-800" style={{ fontSize: '13px', fontWeight: 600 }}>{senderName}分享的图片</span>
                <span className="text-gray-400" style={{ fontSize: '11px' }}>{sendTime} · {fileSize}</span>
              </div>
            </div>
          </div>

          {/* Right: Action Buttons */}
          <div className="flex items-start" style={{ gap: '6px' }}>
            {/* Group 1: 快速阅读、提取文字 */}
            <ActionGroup>
              <ActionButton icon={ScanEye} label="快速阅读" />
              <ActionButton icon={FileText} label="提取文字" />
            </ActionGroup>
            
            {/* Group 2: 淘宝找同款 */}
            <ActionGroup>
              <ActionButton 
                icon={() => (
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className="text-gray-600">
                    <path d="M8 2L10 6H14L10.5 9L12 13L8 10L4 13L5.5 9L2 6H6L8 2Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  </svg>
                )} 
                label="淘宝找同款" 
              />
            </ActionGroup>
            
            {/* Group 3: 定位到消息、转发、下载 */}
            <ActionGroup>
              <ActionButton icon={MapPin} label="定位到消息" />
              <ActionButton icon={Share2} label="转发" />
              <ActionButton icon={Download} label="下载" onClick={handleDownload} />
            </ActionGroup>
            
            {/* Group 4: 更多 */}
            <ActionGroup>
              <ActionButton icon={MoreHorizontal} label="更多" />
            </ActionGroup>
          </div>
        </div>

        {/* Image Area */}
        <div className="flex-1 flex items-center justify-center overflow-hidden relative" style={{ minHeight: '400px', minWidth: '600px', backgroundColor: '#E8E8E8' }}>
          <img
            src={src}
            alt={alt}
            className="max-w-full max-h-full object-contain transition-transform duration-200"
            style={{
              transform: `scale(${scale}) rotate(${rotation}deg)`,
            }}
          />
        </div>

        {/* Bottom Controls */}
        <div className="flex items-center justify-center px-4 flex-shrink-0" style={{ height: '50px', backgroundColor: '#E8E8E8', borderTop: '1px solid #D1D1D1' }}>
          {/* White Container with all controls */}
          <div className="flex items-center bg-white rounded" style={{ height: '22px', width: '340px' }}>
            {/* Navigation */}
            <BottomActionButton 
              width={35}
              customContent={
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-gray-600">
                  <path d="M8 2L4 6L8 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
              onClick={() => {}} 
              aria-label="Previous" 
            />
            <BottomActionButton 
              width={35}
              customContent={
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-gray-600">
                  <path d="M4 2L8 6L4 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
              onClick={() => {}} 
              aria-label="Next" 
            />

            {/* Divider */}
            <div className="w-px h-3 bg-gray-300 mx-1"></div>

            {/* Zoom Out */}
            <BottomActionButton 
              width={40}
              customContent={
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-gray-600">
                  <path d="M2 6H10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              }
              onClick={handleZoomOut} 
              aria-label="Zoom out" 
            />

            {/* Progress Bar */}
            <div className="flex items-center" style={{ width: '110px', justifyContent: 'center' }}>
              <div
                ref={progressBarRef}
                className="h-1 bg-gray-300 rounded-full cursor-pointer relative"
                style={{ width: '90px' }}
                onMouseDown={handleMouseDown}
              >
                <div
                  className="h-full bg-gray-600 rounded-full relative"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-600 rounded-full -mr-1"></div>
                </div>
              </div>
            </div>

            {/* Zoom In */}
            <BottomActionButton 
              width={40}
              customContent={
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-gray-600">
                  <path d="M6 2V10M2 6H10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              }
              onClick={handleZoomIn} 
              aria-label="Zoom in" 
            />

            {/* Divider */}
            <div className="w-px h-3 bg-gray-300 mx-1"></div>

            {/* 1:1 Button with custom icon */}
            <BottomActionButton 
              width={40}
              customContent={
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-gray-600">
                  <rect x="1.5" y="1.5" width="9" height="9" rx="1" stroke="currentColor" strokeWidth="1.5" />
                  <text x="6" y="8.5" textAnchor="middle" fill="currentColor" style={{ fontSize: '5px', fontFamily: 'sans-serif' }}>1:1</text>
                </svg>
              }
              onClick={handleReset} 
              aria-label="Reset to 1:1" 
            />

            {/* Divider */}
            <div className="w-px h-3 bg-gray-300 mx-1"></div>

            {/* Rotate Button with custom icon */}
            <BottomActionButton 
              width={40}
              customContent={
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-gray-600">
                  <rect x="2" y="2" width="8" height="8" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M9 3.5 L9 2 L10.5 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M9 2 Q11 2 11 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                </svg>
              }
              onClick={handleRotate} 
              aria-label="Rotate left" 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Action Group Component - White container for grouped buttons
interface ActionGroupProps {
  children: React.ReactNode;
}

const ActionGroup: React.FC<ActionGroupProps> = ({ children }) => {
  return (
    <div className="flex flex-col items-center">
      {/* White container for icons only */}
      <div className="flex items-center bg-white rounded" style={{ height: '22px' }}>
        {React.Children.map(children, (child) => {
          if (React.isValidElement<ActionButtonProps>(child)) {
            return React.cloneElement(child, { isInGroup: true } as any);
          }
          return child;
        })}
      </div>
      {/* Labels below the container */}
      <div className="flex items-start" style={{ marginTop: '4px' }}>
        {React.Children.map(children, (child) => {
          if (React.isValidElement<ActionButtonProps>(child)) {
            return (
              <span className="text-gray-400 text-center" style={{ fontSize: '10px', lineHeight: '1.2', width: '50px' }}>
                {child.props.label}
              </span>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
};

// Action Button Component
interface ActionButtonProps {
  icon: any;
  label: string;
  onClick?: () => void;
  isInGroup?: boolean;
}

const ActionButton: React.FC<ActionButtonProps> = ({ icon: Icon, label, onClick, isInGroup }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex items-center justify-center transition-colors relative"
      style={{ 
        width: '50px', 
        height: '22px',
        backgroundColor: isHovered ? 'rgba(0, 0, 0, 0.05)' : 'transparent'
      }}
    >
      <div className="text-gray-600 flex items-center justify-center" style={{ width: '12px', height: '12px' }}>
        {typeof Icon === 'function' ? <Icon /> : <Icon size={12} strokeWidth={2.5} />}
      </div>
      
      {/* Tooltip on hover */}
      {isHovered && (
        <div className="absolute px-2 py-1 bg-gray-800 text-white rounded whitespace-nowrap z-50" style={{ fontSize: '11px', top: 'calc(100% + 16px)' }}>
          {label}
        </div>
      )}
    </button>
  );
};

// Bottom Action Button Component - For bottom toolbar
interface BottomActionButtonProps {
  icon?: any;
  customContent?: React.ReactNode;
  onClick?: () => void;
  'aria-label'?: string;
  width?: number;
}

const BottomActionButton: React.FC<BottomActionButtonProps> = ({ icon: Icon, customContent, onClick, 'aria-label': ariaLabel, width = 24 }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex items-center justify-center transition-colors"
      style={{ 
        width: `${width}px`, 
        height: '22px',
        backgroundColor: isHovered ? 'rgba(0, 0, 0, 0.05)' : 'transparent'
      }}
      aria-label={ariaLabel}
    >
      {customContent ? (
        <div style={{ width: '12px', height: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {customContent}
        </div>
      ) : (
        <div className="text-gray-600 flex items-center justify-center" style={{ width: '12px', height: '12px' }}>
          {Icon && <Icon size={12} strokeWidth={2.5} />}
        </div>
      )}
    </button>
  );
};
