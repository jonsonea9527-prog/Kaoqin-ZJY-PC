import { ArrowLeft } from 'lucide-react';

interface ScheduleSettingsDetailProps {
  onBack: () => void;
}

export function ScheduleSettingsDetail({ onBack }: ScheduleSettingsDetailProps) {
  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>排班设置</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {/* 内容区域 - 待设计 */}
        </div>
      </div>
    </div>
  );
}