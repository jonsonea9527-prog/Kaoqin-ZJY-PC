import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { ComprehensiveWorkHoursScheduleControl } from './ComprehensiveWorkHoursScheduleControl';

interface ComprehensiveWorkHoursSettingsProps {
  pluginName: string;
  onBack: () => void;
}

export function ComprehensiveWorkHoursSettings({ pluginName, onBack }: ComprehensiveWorkHoursSettingsProps) {
  const [showScheduleControl, setShowScheduleControl] = useState(false);

  // 如果显示排班管控页面
  if (showScheduleControl) {
    return (
      <ComprehensiveWorkHoursScheduleControl 
        onBack={() => setShowScheduleControl(false)}
      />
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>综合工时制</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto bg-white">
        <div className="p-6">
          {/* 综合工时排班管理模块 */}
          <button 
            className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 hover:bg-[#F5F6F6] transition-all cursor-pointer group"
            style={{ borderRadius: '5px', width: '212px', height: '74px' }}
            onClick={() => setShowScheduleControl(true)}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EAEBED' }}>
              <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-sm text-gray-700">综合工时排班管理</span>
          </button>
        </div>
      </div>
    </div>
  );
}