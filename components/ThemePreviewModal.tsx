import { useState } from 'react';
import { X } from 'lucide-react';

interface ThemePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeName: string;
  themeColors: string[];
  onApply: (mode: 'light' | 'dark' | 'system') => void;
}

export function ThemePreviewModal({ isOpen, onClose, themeName, themeColors, onApply }: ThemePreviewModalProps) {
  const [selectedMode, setSelectedMode] = useState<'light' | 'dark'>('light');
  const [followSystem, setFollowSystem] = useState(false);

  if (!isOpen) return null;

  const handleApply = () => {
    onApply(followSystem ? 'system' : selectedMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl" style={{ width: '580px', height: '468px' }}>
        {/* 主题预览区域 */}
        <div 
          className="relative overflow-hidden rounded-t-2xl flex items-center justify-center p-8" 
          style={{ 
            height: 'calc(100% - 85px)',
            background: `linear-gradient(135deg, ${themeColors[0]} 0%, ${themeColors[1]} 100%)`
          }}
        >
          {/* 关闭按钮 */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/80 hover:bg-white transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>

          {/* 客户端预览窗口 */}
          <div 
            className="bg-white rounded-lg shadow-2xl overflow-hidden"
            style={{ width: '420px', height: '280px' }}
          >
            {/* 顶部栏 */}
            <div 
              className="h-9 flex items-center px-3"
              style={{ 
                background: `linear-gradient(90deg, ${themeColors[0]}20, ${themeColors[1]}15)`
              }}
            >
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
              </div>
            </div>

            {/* 主内容区 */}
            <div className="flex h-[calc(100%-36px)]">
              {/* 左侧导航栏 */}
              <div 
                className="w-12 flex flex-col items-center py-2 gap-2"
                style={{ 
                  background: `linear-gradient(180deg, ${themeColors[0]}, ${themeColors[1]})`
                }}
              >
                <div className="w-7 h-7 rounded bg-white/20"></div>
                <div className="w-7 h-7 rounded bg-white/10"></div>
                <div className="w-7 h-7 rounded bg-white/10"></div>
                <div className="w-7 h-7 rounded bg-white/10"></div>
              </div>

              {/* 消息列表 */}
              <div className="w-40 bg-white border-r border-gray-200">
                <div className="p-2 space-y-1">
                  <div className="h-12 bg-gray-50 rounded flex items-center px-2 gap-2">
                    <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                    <div className="flex-1 space-y-1">
                      <div className="h-2 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-1.5 bg-gray-200 rounded w-full"></div>
                    </div>
                  </div>
                  <div className="h-12 bg-white rounded flex items-center px-2 gap-2">
                    <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                    <div className="flex-1 space-y-1">
                      <div className="h-2 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-1.5 bg-gray-200 rounded w-full"></div>
                    </div>
                  </div>
                  <div className="h-12 bg-white rounded flex items-center px-2 gap-2">
                    <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                    <div className="flex-1 space-y-1">
                      <div className="h-2 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-1.5 bg-gray-200 rounded w-full"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 聊天区域 */}
              <div className="flex-1 bg-gray-50 flex flex-col">
                {/* 聊天头部 */}
                <div className="h-10 bg-white border-b border-gray-200 px-3 flex items-center">
                  <div className="h-2 bg-gray-300 rounded w-20"></div>
                </div>
                
                {/* 聊天消息 */}
                <div className="flex-1 p-3 space-y-2">
                  <div className="flex gap-2">
                    <div className="w-6 h-6 rounded-full bg-gray-300"></div>
                    <div className="flex-1 space-y-1">
                      <div className="h-1.5 bg-gray-300 rounded w-12"></div>
                      <div className="bg-white rounded p-2 w-3/4">
                        <div className="h-1.5 bg-gray-200 rounded w-full mb-1"></div>
                        <div className="h-1.5 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <div 
                      className="rounded p-2 w-2/3"
                      style={{ 
                        background: `linear-gradient(135deg, ${themeColors[0]}, ${themeColors[1]})`
                      }}
                    >
                      <div className="h-1.5 bg-white/60 rounded w-full mb-1"></div>
                      <div className="h-1.5 bg-white/60 rounded w-3/4"></div>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-gray-300"></div>
                  </div>
                </div>

                {/* 输入框 */}
                <div className="h-8 bg-white border-t border-gray-200 px-3 flex items-center">
                  <div className="h-1.5 bg-gray-200 rounded w-24"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 底部操作区 */}
        <div className="bg-white border-t border-gray-200 rounded-b-2xl flex items-center justify-between px-6" style={{ height: '85px' }}>
          {/* 左侧：主题模式选择 */}
          <div className="flex items-center gap-4">
            {/* 主题名称 */}
            <span className="text-gray-900" style={{ fontSize: '14px' }}>{themeName}</span>

            {/* 分隔线 */}
            <div className="w-px h-4 bg-gray-300"></div>

            {/* 浅色/深色切换 */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedMode('light')}
                className={`px-3 py-1 rounded transition-colors ${
                  selectedMode === 'light' && !followSystem
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                style={{ fontSize: '13px' }}
              >
                浅色
              </button>
              <button
                onClick={() => setSelectedMode('dark')}
                className={`px-3 py-1 rounded transition-colors ${
                  selectedMode === 'dark' && !followSystem
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                style={{ fontSize: '13px' }}
              >
                深色
              </button>
            </div>

            {/* 跟随系统选项 */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={followSystem}
                onChange={(e) => setFollowSystem(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-600" style={{ fontSize: '13px' }}>跟随系统</span>
            </label>
          </div>

          {/* 右侧：立即使用按钮 */}
          <button
            onClick={handleApply}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            style={{ fontSize: '14px' }}
          >
            立即使用
          </button>
        </div>
      </div>
    </div>
  );
}