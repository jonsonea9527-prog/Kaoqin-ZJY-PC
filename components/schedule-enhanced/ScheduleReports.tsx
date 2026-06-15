import { BarChart3, Search, RefreshCw, Clock } from 'lucide-react';
import { useState } from 'react';
import { ScheduleStatisticsAnalysis } from './ScheduleStatisticsAnalysis';
import { DispatchRecordQuery } from './DispatchRecordQuery';
import { ShiftChangeRecordQuery } from './ShiftChangeRecordQuery';
import { ComprehensiveWorkingHours } from '../ComprehensiveWorkingHours';

export function ScheduleReports() {
  const [currentView, setCurrentView] = useState<'list' | 'statistics' | 'dispatch' | 'shiftChange' | 'comprehensiveWorkingHours'>('list');

  const reportItems = [
    {
      name: '排班统计分析',
      icon: BarChart3,
      onClick: () => setCurrentView('statistics'),
    },
    {
      name: '调度记录查询',
      icon: Search,
      onClick: () => setCurrentView('dispatch'),
    },
    {
      name: '换班记录查询',
      icon: RefreshCw,
      onClick: () => setCurrentView('shiftChange'),
    },
    {
      name: '综合工时制',
      icon: Clock,
      onClick: () => setCurrentView('comprehensiveWorkingHours'),
    },
  ];

  // 根据当前视图显示不同页面
  if (currentView === 'statistics') {
    return <ScheduleStatisticsAnalysis onBack={() => setCurrentView('list')} />;
  }
  
  if (currentView === 'dispatch') {
    return <DispatchRecordQuery onBack={() => setCurrentView('list')} />;
  }
  
  if (currentView === 'shiftChange') {
    return <ShiftChangeRecordQuery onBack={() => setCurrentView('list')} />;
  }

  if (currentView === 'comprehensiveWorkingHours') {
    return <ComprehensiveWorkingHours onBack={() => setCurrentView('list')} />;
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex-shrink-0 h-[48px] flex items-center">
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>排班报表</h1>
      </div>

      {/* 功能入口 */}
      <div className="flex-1 overflow-auto" style={{ padding: '20px' }}>
        <div className="flex flex-wrap gap-4">
          {reportItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <button
                key={index}
                onClick={item.onClick}
                className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 hover:bg-[#F5F6F6] transition-all cursor-pointer group h-20 w-60"
                style={{ borderRadius: '5px' }}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EAEBED' }}>
                  <IconComponent className="w-5 h-5 text-gray-600" />
                </div>
                <span className="text-sm text-gray-700">{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}