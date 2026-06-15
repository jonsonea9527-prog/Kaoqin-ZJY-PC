import React, { useState } from 'react';
import { X, AlertCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface DebugDrawerProps {
  onClose: () => void;
}

export function DebugDrawer({ onClose }: DebugDrawerProps) {
  const [viewMode, setViewMode] = useState<'debug' | 'checklist'>('debug');

  const handleDebug = () => {
    toast.error('流程配置存在错误，请修正后再调试');
    setViewMode('checklist');
  };

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div 
        className="fixed inset-0 bg-[rgba(0,0,0,0)] bg-opacity-0 z-[100]"
        onClick={onClose}
      />
      
      {/* 侧边栏 - 与TriggerSelector完全一致的定位方式 */}
      <div className="w-[490px] bg-white border-l border-gray-200 absolute right-0 top-0 bottom-0 z-[101]" style={{ borderRadius: '5px', display: 'flex', flexDirection: 'column' }}>
        {/* 面板头部 */}
        <div className="flex items-center justify-between" style={{ height: '44px', minHeight: '44px', padding: '0 16px', flexShrink: 0 }}>
          <span style={{ fontSize: '14px', color: '#1F2329', fontWeight: 700 }}>
            {viewMode === 'debug' ? '使用参数调试' : '检查清单'}
          </span>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 面板内容 */}
        <div style={{ flex: '1 1 0%', overflow: 'auto', padding: '24px 16px', minHeight: 0 }}>
          {viewMode === 'debug' ? (
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0" style={{ color: '#0089FF', marginTop: '2px' }} />
              <span style={{ fontSize: '13px', color: '#1F2329', lineHeight: '20px' }}>
                当前流程无运行参数
              </span>
            </div>
          ) : (
            <div className="flex items-start gap-2 p-3 rounded" style={{ backgroundColor: '#FFF7E6', border: '1px solid #FFE7BA' }}>
              <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: '#FAAD14', marginTop: '2px' }} />
              <span style={{ fontSize: '13px', color: '#1F2329', lineHeight: '20px' }}>
                流程配置存在错误，请修正后再发布
              </span>
            </div>
          )}
        </div>

        {/* 面板底部按钮 */}
        <div className="border-t border-gray-200" style={{ height: '60px', minHeight: '60px', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', flexShrink: 0 }}>
          <button 
            onClick={onClose}
            className="hover:bg-gray-50 transition-colors"
            style={{ 
              height: '32px', 
              padding: '0 16px',
              borderRadius: '5px', 
              fontSize: '13px', 
              color: '#1F2329',
              backgroundColor: '#fff',
              border: '1px solid #D9D9D9',
              cursor: 'pointer',
            }}
          >
            取消
          </button>
          <button 
            onClick={handleDebug}
            className="hover:opacity-90 transition-opacity"
            style={{ 
              height: '32px', 
              padding: '0 16px',
              borderRadius: '5px', 
              backgroundColor: '#0089FF', 
              fontSize: '13px',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            调试
          </button>
        </div>
      </div>
    </>
  );
}
