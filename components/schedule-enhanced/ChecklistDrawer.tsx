import React from 'react';
import { X } from 'lucide-react';
import emptyImage from 'figma:asset/66e9e8c51e38a333428d0a810d0eb761a67355d9.png';

interface ChecklistDrawerProps {
  onClose: () => void;
}

export function ChecklistDrawer({ onClose }: ChecklistDrawerProps) {
  // 当前未调试状态，显示空状态
  const hasDebugResults = false;

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div 
        className="fixed inset-0 bg-[rgba(0,0,0,0)] bg-opacity-0 z-[100]"
        onClick={onClose}
      />
      
      {/* 侧边栏 - 与其他侧边栏一致的定位方式 */}
      <div 
        className="w-[490px] bg-white border-l border-gray-200 absolute right-0 top-0 bottom-0 z-[101]" 
        style={{ borderRadius: '5px', display: 'flex', flexDirection: 'column' }}
      >
        {/* 面板头部 */}
        <div 
          className="flex items-center justify-between" 
          style={{ height: '44px', minHeight: '44px', padding: '0 16px', flexShrink: 0 }}
        >
          <span style={{ fontSize: '14px', color: '#1F2329', fontWeight: 700 }}>
            检查清单
          </span>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 面板内容 */}
        <div 
          style={{ 
            flex: '1 1 0%', 
            overflow: 'auto', 
            padding: '24px 16px', 
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {!hasDebugResults && (
            <div className="flex flex-col items-center justify-center">
              <img 
                src={emptyImage} 
                alt="无异常节点" 
                style={{ width: '160px', height: '160px', marginBottom: '16px' }}
              />
              <span style={{ fontSize: '14px', color: '#86909C' }}>
                无异常节点
              </span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}