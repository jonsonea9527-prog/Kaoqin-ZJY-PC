import { X, Minus, Square } from "lucide-react";
import { useState } from "react";

interface CustomerServiceSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLayoutModeChange?: (isSideBySide: boolean, sidebarWidth: number) => void;
}

type SidebarSize = 'small' | 'medium' | 'large';

export function CustomerServiceSidebar({ isOpen, onClose, onLayoutModeChange }: CustomerServiceSidebarProps) {
  const [size, setSize] = useState<SidebarSize>('small');
  const [isSideBySide, setIsSideBySide] = useState(false);

  const sizeConfig = {
    small: 480,
    medium: 600,
    large: 720,
  };

  const toggleLayoutMode = () => {
    const newMode = !isSideBySide;
    setIsSideBySide(newMode);
    onLayoutModeChange?.(newMode, sizeConfig[size]);
  };

  const handleSizeChange = (newSize: SidebarSize) => {
    setSize(newSize);
    if (isSideBySide) {
      onLayoutModeChange?.(true, sizeConfig[newSize]);
    }
  };

  return (
    <>
      {/* 遮罩层 - 透明背景，仅在覆盖模式下显示 */}
      {isOpen && !isSideBySide && (
        <div 
          className="fixed inset-0 z-[60] transition-opacity"
          onClick={onClose}
        />
      )}
      
      {/* 侧边栏 */}
      <div 
        className={`fixed top-0 right-0 h-full bg-[#E8F4FF] z-[1100] transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ width: `${sizeConfig[size]}px` }}
      >
        {/* 顶部标题栏 */}
        <div className="h-[60px] bg-white border-b border-gray-200 flex items-center justify-between px-4">
          <span className="text-gray-800">详情</span>
          <div className="flex items-center gap-4">
            <div className="flex items-center bg-[#F0F0F0] rounded overflow-hidden text-sm border border-gray-300">
              <button 
                onClick={() => handleSizeChange('small')}
                className={`px-3 py-1 transition-colors ${
                  size === 'small' 
                    ? 'bg-white text-gray-800' 
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                小
              </button>
              <button 
                onClick={() => handleSizeChange('medium')}
                className={`px-3 py-1 transition-colors ${
                  size === 'medium' 
                    ? 'bg-white text-gray-800' 
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                中
              </button>
              <button 
                onClick={() => handleSizeChange('large')}
                className={`px-3 py-1 transition-colors ${
                  size === 'large' 
                    ? 'bg-white text-gray-800' 
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                大
              </button>
            </div>

            <button 
              className="hover:text-gray-800 transition-colors"
              onClick={toggleLayoutMode}
            >
              {isSideBySide ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="3" y="5" width="8" height="14" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  <rect x="13" y="5" width="8" height="14" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                </svg>
              )}
            </button>
            <button className="hover:text-gray-800 transition-colors" onClick={onClose}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 内容区域 */}
        <div className="flex flex-col items-center p-6">
          {/* 标题卡片 */}
          <div className="mb-6 text-center max-w-md">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="text-gray-800 text-lg">钉钉官方认证服务通道</span>
              <span className="bg-[#B8F5D7] text-[#00A870] text-xs px-2 py-0.5 rounded">服务</span>
            </div>
            <p className="text-gray-500 text-sm">请通过服务群沟通，以便更好保障你的权益</p>
          </div>

          {/* 服务项列表 */}
          <div className="space-y-4 max-w-md w-full">
            {/* 服务保障 */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#00C777] rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L4 6V11C4 16 7 20 12 22C17 20 20 16 20 11V6L12 2Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <path d="M9 12L11 14L15 10" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <h3 className="text-gray-800 mb-1">服务保障</h3>
                <p className="text-gray-400 text-sm">平台监控服务质量，保障响应及时</p>
              </div>
            </div>

            {/* 隐私保护 */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#1890FF] rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="3" stroke="white" strokeWidth="1.5" fill="none"/>
                  <path d="M12 5C8.5 5 5.5 7.5 3 12C5.5 16.5 8.5 19 12 19C15.5 19 18.5 16.5 21 12C18.5 7.5 15.5 5 12 5Z" stroke="white" strokeWidth="1.5" fill="none"/>
                  <line x1="4" y1="4" x2="20" y2="20" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div>
                <h3 className="text-gray-800 mb-1">隐私保护</h3>
                <p className="text-gray-400 text-sm">全面隐私保护，避免陌生人打扰</p>
              </div>
            </div>

            {/* 维权举证 */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#FF6B00] rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <polyline points="14,2 14,8 20,8" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="12" y1="18" x2="12" y2="12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                  <line x1="9" y1="15" x2="15" y2="15" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div>
                <h3 className="text-gray-800 mb-1">维权举证</h3>
                <p className="text-gray-400 text-sm">聊天记录可作为举证内容来维权</p>
              </div>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-center">
          <button className="w-full max-w-md h-12 bg-[#1890FF] hover:bg-[#0078D7] text-white rounded-lg transition-colors">
            立即咨询
          </button>
        </div>
      </div>
    </>
  );
}
