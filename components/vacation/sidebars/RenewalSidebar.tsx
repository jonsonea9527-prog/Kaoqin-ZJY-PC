import { X, Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import pricingCardsImg from "../imports/pricing-cards.png";

interface RenewalSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLayoutModeChange?: (isSideBySide: boolean, sidebarWidth: number) => void;
}

type SidebarSize = 'small' | 'medium' | 'large';

export function RenewalSidebar({ isOpen, onClose, onLayoutModeChange }: RenewalSidebarProps) {
  const [size, setSize] = useState<SidebarSize>('small');
  const [isSideBySide, setIsSideBySide] = useState(false);
  const [selectedServiceTime, setSelectedServiceTime] = useState('工作时间（9点-18点）联系');

  const sizeConfig = {
    small: 400,
    medium: 500,
    large: 600,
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
        className={`fixed top-0 right-0 h-full bg-white z-[1100] transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ width: `${sizeConfig[size]}px` }}
      >
        {/* 顶部标题栏 */}
        <div className="h-[60px] bg-white border-b border-gray-200 flex items-center justify-between px-4">
          <span className="text-gray-800">钉钉假勤</span>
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
              title={isSideBySide ? "切换到覆盖模式" : "切换到并排模式"}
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

            <button 
              onClick={onClose}
              className="text-gray-600 hover:text-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 主内容区 - 可滚动 */}
        <div className="h-[calc(100%-60px-112px)] overflow-y-auto bg-[#F8F9FA]">
          {/* 顶部Logo和标题 */}
          <div className="flex flex-col items-center pt-10 pb-6 px-6">
            {/* Logo图标 */}
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: '#4A90E2' }}>
              <Check className="w-7 h-7 text-white" strokeWidth={3} />
            </div>
            <h2 className="text-xl mb-2" style={{ color: '#333333' }}>钉钉假勤</h2>
            <p className="text-xs" style={{ color: '#999999' }}>官方出品全场景劳动力管理解决方案</p>
          </div>

          {/* 套餐卡片区域 */}
          <div className="px-6 pb-6">
            <div className="mb-6">
              {/* 标准版卡片 */}
              <div className="bg-white rounded-lg p-5 shadow-sm" style={{ border: '1px solid #F0F0F0' }}>
                <h3 className="text-center mb-1.5" style={{ color: '#333333', fontSize: '16px', fontWeight: '500' }}>标准版</h3>
                <p className="text-center mb-3" style={{ color: '#999999', fontSize: '12px' }}>简单上��班假勤管理</p>
                
                <div className="text-center mb-4">
                  <span style={{ color: '#FF4D4F', fontSize: '20px', fontWeight: '500' }}>¥免费</span>
                </div>

                <div>
                  <p className="mb-1.5" style={{ color: '#333333', fontSize: '12px', fontWeight: '500' }}>标准版提供以下能力</p>
                  <p className="mb-3" style={{ color: '#999999', fontSize: '11px', lineHeight: '1.4' }}>
                    支持员工的打卡记录和工时计算
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#52C41A' }} />
                      <span style={{ color: '#666666', fontSize: '12px' }}>打卡</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#52C41A' }} />
                      <span style={{ color: '#666666', fontSize: '12px' }}>排班</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#52C41A' }} />
                      <span style={{ color: '#1890FF', fontSize: '12px' }}>假勤规则</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#52C41A' }} />
                      <span style={{ color: '#666666', fontSize: '12px' }}>假勤审批</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#52C41A' }} />
                      <span style={{ color: '#666666', fontSize: '12px' }}>统计报表</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 圆点导航指示器 */}
            <div className="flex justify-center gap-1.5 mb-6">
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#BFBFBF' }}></div>
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#D9D9D9' }}></div>
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#D9D9D9' }}></div>
            </div>

            {/* 查看版本对比按钮 */}
            <div className="text-center mb-6">
              <button className="px-4 py-1.5 bg-white border border-gray-300 rounded" style={{ fontSize: '12px', color: '#666666' }}>
                查看版本对比
              </button>
            </div>

            {/* 没有更多了 */}
            <div className="text-center mb-6">
              <span style={{ color: '#D9D9D9', fontSize: '12px' }}>没有更多了</span>
            </div>
          </div>
        </div>

        {/* 底部固定区域 - 固定在最下方 */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4">
          {/* 专家电话服务 */}
          <div className="flex items-center justify-center gap-1 mb-4" style={{ fontSize: '12px', color: '#666666' }}>
            <span>专家电话服务</span>
            <div className="relative inline-block">
              <select
                value={selectedServiceTime}
                onChange={(e) => setSelectedServiceTime(e.target.value)}
                className="w-full bg-white border border-transparent rounded px-3 py-2 cursor-pointer focus:outline-none transition-colors"
                style={{ fontSize: '12px', color: '#666666' }}
              >
                <option value="工作时间（9点-18点）联系">工作时间（9点-18点）联系</option>
                <option value="工作时间（18点-21点）联系">工作时间（18点-21点）联系</option>
                <option value="非工作时间联系（需额外付费）">非工作时间联系（需额外付费）</option>
                <option value="非工作时间联系（需额外付费2）">非工作时间联系（需额外付费）</option>
              </select>
              <ChevronDown className="w-3 h-3 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#666666' }} />
            </div>
          </div>

          {/* 按钮组 */}
          <div className="flex gap-3">
            <button 
              className="flex-1 h-9 bg-white border border-gray-300 rounded"
              style={{ fontSize: '13px', color: '#333333' }}
            >
              免费咨询
            </button>
            <button 
              className="flex-1 h-9 rounded text-white"
              style={{ fontSize: '13px', backgroundColor: '#FFCBA4' }}
            >
              立即购买
            </button>
          </div>
        </div>
      </div>
    </>
  );
}