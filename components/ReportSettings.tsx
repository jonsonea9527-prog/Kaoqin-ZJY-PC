import { Settings } from 'lucide-react';
import { useState } from 'react';
import { FieldManagement } from './FieldManagement';
import { ClosingRule } from './ClosingRule';
import { TeamStatisticsManagement } from './TeamStatisticsManagement';
import { EmployeeStatisticsManagement } from './EmployeeStatisticsManagement';

export function ReportSettings() {
  const [currentView, setCurrentView] = useState<'main' | 'fieldManagement' | 'closingRule' | 'teamStatistics' | 'employeeStatistics'>('main');

  const settingItems = [
    {
      title: '字段管理',
      onClick: () => setCurrentView('fieldManagement'),
    },
    {
      title: '封账规则',
      onClick: () => setCurrentView('closingRule'),
    },
    {
      title: '团队统计管理',
      onClick: () => setCurrentView('teamStatistics'),
    },
    {
      title: '员工统计管理',
      onClick: () => setCurrentView('employeeStatistics'),
    },
  ];

  // 如果在字段管理页面，显示字段管理组件
  if (currentView === 'fieldManagement') {
    return <FieldManagement onBack={() => setCurrentView('main')} />;
  }

  // 如果在封账规则页面，显示封账规则组件
  if (currentView === 'closingRule') {
    return <ClosingRule onBack={() => setCurrentView('main')} />;
  }

  // 如果在团队统计管理页面，显示团队统计管理组件
  if (currentView === 'teamStatistics') {
    return <TeamStatisticsManagement onBack={() => setCurrentView('main')} />;
  }

  // 如果在员工统计管理页面，显示员工统计管理组件
  if (currentView === 'employeeStatistics') {
    return <EmployeeStatisticsManagement onBack={() => setCurrentView('main')} />;
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px，左右padding 24px */}
      <div 
        className="bg-white border-b border-gray-200 flex items-center gap-4 flex-shrink-0"
        style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}
      >
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>报表设置</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 内容区域 - 页面标准一规范：距标题栏20px */}
        <div className="px-6" style={{ marginTop: '20px' }}>
          {/* 设置项网格 */}
          <div className="flex flex-wrap gap-4">
            {settingItems.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-3 px-5 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-sm transition-all cursor-pointer bg-white"
                style={{ width: '230px', height: '72px' }}
                onClick={item.onClick}
              >
                {/* 图标容器 */}
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Settings className="w-5 h-5 text-gray-600" />
                </div>
                
                {/* 标题 */}
                <div className="text-sm text-gray-800 whitespace-nowrap">{item.title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}