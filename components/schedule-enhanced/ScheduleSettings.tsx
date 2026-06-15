import { CalendarCog, CalendarCheck, ScrollText, FileText, Shield, Puzzle, Building2 } from 'lucide-react';
import { useState } from 'react';
import { ScheduleSettingsMain } from './ScheduleSettingsMain';
import { DispatchSettings } from './DispatchSettings';
import { SystemLog } from './SystemLog';
import { DefaultRules } from '../DefaultRules';
import { PermissionSettings } from '../PermissionSettings';
import { PluginCenter } from '../PluginCenter';
import { SmallOrganizationManagement } from '../SmallOrganizationManagement';
import { AddAttendanceGroup } from '../attendance/groups/AddAttendanceGroup';

// 考勤组数据类型
interface AttendanceGroup {
  id: number;
  name: string;
  memberCount: number;
  members: string;
  type: string;
  scheduleTime: string[];
  organization: string;
}

export function ScheduleSettings() {
  const [currentView, setCurrentView] = useState<'list' | 'scheduleSettings' | 'dispatchSettings' | 'systemLog' | 'defaultRules' | 'permissionSettings' | 'pluginCenter' | 'smallOrganization' | 'attendanceGroupAdd' | 'attendanceGroupEdit'>('list');
  const [selectedGroup, setSelectedGroup] = useState<AttendanceGroup | null>(null);

  const scheduleSettingItems = [
    { name: '小组织管理', icon: Building2, onClick: () => setCurrentView('smallOrganization') },
    { name: '排班设置', icon: CalendarCog, onClick: () => setCurrentView('scheduleSettings') },
    { name: '调度设置', icon: CalendarCheck, onClick: () => setCurrentView('dispatchSettings') },
    { name: '默认规则', icon: FileText, onClick: () => setCurrentView('defaultRules') },
  ];

  const otherSettingItems = [
    { name: '权限设置', icon: Shield, onClick: () => setCurrentView('permissionSettings') },
    { name: '系统日志', icon: ScrollText, onClick: () => setCurrentView('systemLog') },
  ];

  const pluginItems = [
    { name: '插件中心', icon: Puzzle, onClick: () => setCurrentView('pluginCenter') },
  ];

  // 根据当前视图显示不同页面
  if (currentView === 'scheduleSettings') {
    return <ScheduleSettingsMain onBack={() => setCurrentView('list')} />;
  }
  
  if (currentView === 'dispatchSettings') {
    return <DispatchSettings onBack={() => setCurrentView('list')} />;
  }
  
  if (currentView === 'systemLog') {
    return <SystemLog onBack={() => setCurrentView('list')} />;
  }

  if (currentView === 'defaultRules') {
    return <DefaultRules onBack={() => setCurrentView('list')} />;
  }

  if (currentView === 'permissionSettings') {
    return <PermissionSettings onBack={() => setCurrentView('list')} />;
  }

  if (currentView === 'pluginCenter') {
    return <PluginCenter onBack={() => setCurrentView('list')} />;
  }

  if (currentView === 'smallOrganization') {
    return (
      <SmallOrganizationManagement 
        onBack={() => setCurrentView('list')} 
        onNavigateToAddGroup={() => setCurrentView('attendanceGroupAdd')}
        onNavigateToEditGroup={(group) => {
          setSelectedGroup(group);
          setCurrentView('attendanceGroupEdit');
        }}
      />
    );
  }

  if (currentView === 'attendanceGroupAdd') {
    return <AddAttendanceGroup onBack={() => setCurrentView('smallOrganization')} />;
  }

  if (currentView === 'attendanceGroupEdit') {
    return <AddAttendanceGroup onBack={() => setCurrentView('smallOrganization')} groupData={selectedGroup} />;
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex-1 overflow-auto p-6">
        {/* 排班设置 */}
        <div className="mb-8">
          <h2 className="text-sm text-gray-600 mb-4">排班设置</h2>
          <div className="flex flex-wrap gap-4">
            {scheduleSettingItems.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={index}
                  className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 hover:bg-[#F5F6F6] transition-all cursor-pointer group h-20 w-60"
                  style={{ borderRadius: '5px' }}
                  onClick={item.onClick}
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

        {/* 其他设置 */}
        <div className="mb-8">
          <h2 className="text-sm text-gray-600 mb-4">其他设置</h2>
          <div className="flex flex-wrap gap-4">
            {otherSettingItems.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={index}
                  className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 hover:bg-[#F5F6F6] transition-all cursor-pointer group h-20 w-60"
                  style={{ borderRadius: '5px' }}
                  onClick={item.onClick}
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

        {/* 插件中心 */}
        <div className="mb-8">
          <h2 className="text-sm text-gray-600 mb-4">插件中心</h2>
          <div className="flex flex-wrap gap-4">
            {pluginItems.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={index}
                  className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 hover:bg-[#F5F6F6] transition-all cursor-pointer group h-20 w-60"
                  style={{ borderRadius: '5px' }}
                  onClick={item.onClick}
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
    </div>
  );
}