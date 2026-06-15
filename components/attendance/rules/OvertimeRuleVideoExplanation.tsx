import { ChevronLeft, Play } from 'lucide-react';
import { useState } from 'react';
import videoCover from 'figma:asset/d67529b9127de4a99b6a0a06a4da132e1db5cb24.png';

interface OvertimeRuleVideoExplanationProps {
  onBack: () => void;
}

export function OvertimeRuleVideoExplanation({ onBack }: OvertimeRuleVideoExplanationProps) {
  const [currentTime, setCurrentTime] = useState(0);

  const outlineItems = [
    { id: 1, title: '1. 如何新建加班规则', time: '00:00', duration: 120 },
    { id: 2, title: '2. 加班规则设置说明', time: '02:00', duration: 180 },
    { id: 3, title: '3. 加班计算方式', time: '05:00', duration: 150 },
    { id: 4, title: '4. 加班审批流程', time: '07:30', duration: 90 },
    { id: 5, title: '5. 常见问题解答', time: '09:00', duration: 240 },
  ];

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-4 flex-shrink-0 h-[48px]">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>视频说明</h1>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-[1400px] mx-auto p-6">
          <div className="flex gap-6">
            {/* 左侧视频区域 */}
            <div className="flex-1">
              {/* 页面标题 */}
              <h1 className="text-2xl text-gray-900 mb-2">加班规则视频说明</h1>
              
              {/* 视频章节标题 */}
              <h2 className="text-base text-gray-700 mb-4">一分钟了解班规则设置</h2>
              
              {/* 视频播放器 */}
              <div className="bg-gradient-to-b from-blue-100 to-blue-200 rounded overflow-hidden" style={{ width: '560px', height: '315px' }}>
                <div className="w-full h-full flex items-center justify-center relative">
                  {/* 视频内容区域 */}
                  <img 
                    src={videoCover}
                    alt="视频封面"
                    className="w-full h-full object-cover"
                  />
                  
                  {/* 视频控制条 */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent" style={{ height: '50px' }}>
                    <div className="absolute bottom-3 left-3 flex items-center gap-3 text-white">
                      {/* 播放钮 */}
                      <button className="flex items-center justify-center">
                        <Play className="w-4 h-4" fill="white" />
                      </button>
                      {/* 时间 */}
                      <span className="text-xs">0:00 / 2:01</span>
                    </div>
                    
                    {/* 右侧控制按钮 */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-2 text-white">
                      <button className="text-xs">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
                        </svg>
                      </button>
                      <button className="text-xs">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                        </svg>
                      </button>
                      <button className="text-xs">⋮</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 右侧大纲栏 */}
            <div className="w-[280px] flex-shrink-0">
              {/* 大纲标题 */}
              <div className="text-right text-sm text-gray-600 mb-4">大纲</div>
              
              {/* 帮助中心卡片 */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                {/* 标题区域 */}
                <div className="px-4 py-3 bg-white">
                  <h3 className="text-sm text-gray-900">如注解联网帮助中心</h3>
                </div>

                {/* 链接列表 */}
                <div className="px-4 py-3 bg-white border-t border-gray-100">
                  <a href="#" className="text-sm text-[#1890ff] hover:underline block mb-2">
                    一分钟了解如何创建规则
                  </a>
                  <a href="#" className="text-sm text-[#1890ff] hover:underline block">
                    一分钟了解如何在规则中做统计设置
                  </a>
                </div>

                {/* 常见问题标题 */}
                <div className="px-4 py-2 bg-white border-t border-gray-100">
                  <h4 className="text-sm text-gray-700">常见问题</h4>
                </div>

                {/* 问题列表 */}
                <div className="px-4 py-3 bg-white border-t border-gray-100">
                  <div className="text-sm text-gray-600 mb-3 leading-relaxed">
                    1. 何限制工作日的加班时段，如何设定额度等...
                  </div>
                  <div className="text-sm text-gray-600 leading-relaxed">
                    2. 如何做规则会影响排班和的加班规则
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}