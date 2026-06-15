import { Settings, PlayCircle } from 'lucide-react';
import ruleIcon from 'figma:asset/4d33985978c7374e739b8baf193034e16817f5ae.png';
import { useState, useEffect } from 'react';
import { OvertimeRuleManagement } from './attendance/rules/OvertimeRuleManagement';
import { BusinessTripRuleManagement } from './attendance/rules/BusinessTripRuleManagement';
import { SupplementCardRuleManagement } from './attendance/rules/SupplementCardRuleManagement';
import { HolidayRuleManagement } from './attendance/rules/HolidayRuleManagement';
import { HolidayCalendarManagement } from './attendance/rules/HolidayCalendarManagement';
import { OtherRuleManagement } from './attendance/rules/OtherRuleManagement';

interface AttendanceRuleManagementProps {
  showOvertimeRule?: boolean;
}

export function AttendanceRuleManagement({ showOvertimeRule }: AttendanceRuleManagementProps = {}) {
  const [currentView, setCurrentView] = useState<'main' | 'overtime' | 'businessTrip' | 'supplementCard' | 'holiday' | 'holidayCalendar' | 'other'>('main');

  // 如果传入了 showOvertimeRule prop，则自动打开加班规则页面
  useEffect(() => {
    if (showOvertimeRule) {
      setCurrentView('overtime');
    }
  }, [showOvertimeRule]);

  const ruleCategories = [
    { label: '加班规则', onClick: () => setCurrentView('overtime') },
    { label: '外出、出差规则', onClick: () => setCurrentView('businessTrip') },
    { label: '补卡规则', onClick: () => setCurrentView('supplementCard') },
    { label: '节假日规则', onClick: () => setCurrentView('holiday') },
    { label: '节假日规则', onClick: () => setCurrentView('holidayCalendar') },
    { label: '其他规则', onClick: () => setCurrentView('other') },
  ];

  if (currentView === 'overtime') {
    return <OvertimeRuleManagement onBack={() => setCurrentView('main')} />;
  }

  if (currentView === 'businessTrip') {
    return <BusinessTripRuleManagement onBack={() => setCurrentView('main')} />;
  }

  if (currentView === 'supplementCard') {
    return <SupplementCardRuleManagement onBack={() => setCurrentView('main')} />;
  }

  if (currentView === 'holiday') {
    return <HolidayRuleManagement onBack={() => setCurrentView('main')} />;
  }

  if (currentView === 'holidayCalendar') {
    return <HolidayCalendarManagement onBack={() => setCurrentView('main')} />;
  }

  if (currentView === 'other') {
    return <OtherRuleManagement onBack={() => setCurrentView('main')} />;
  }

  return (
    <div className="bg-[rgb(255,255,255)] h-full flex flex-col">
      {/* 固定标题栏 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-4 flex-shrink-0 h-[48px]">
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤规则管理</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto" style={{ padding: '20px' }}>
        <div className="flex flex-wrap gap-4">
          {ruleCategories.map((category, index) => (
            <button
              key={index}
              className="flex items-center gap-3 py-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
              onClick={category.onClick}
              style={{ width: '230px', height: '75px', paddingLeft: '16px', paddingRight: '24px' }}
            >
              <div className="flex items-center justify-center rounded-full" style={{ width: '40px', height: '40px', backgroundColor: '#EAECED' }}>
                <svg viewBox="0 0 1024 1024" style={{ width: '17.5px', height: '22px' }}>
                  <path d="M588.8 128l12 83.2 4.8 34.4 31.2 14.4c12.8 6.4 26.4 13.6 38.4 21.6l28 18.4 31.2-12 81.6-32 76 127.2-67.2 51.2-28 21.6 3.2 35.2c0.8 7.2 0.8 14.4 0.8 20.8s0 13.6-0.8 20.8l-3.2 35.2 28 21.6 67.2 51.2-75.2 127.2-82.4-32-31.2-12-28 18.4c-12.8 8.8-25.6 16-38.4 21.6l-31.2 14.4-4.8 33.6-12 84H435.2l-12-83.2-4.8-34.4-31.2-14.4c-12.8-6.4-26.4-13.6-38.4-21.6l-28-18.4-31.2 12L208 768l-76-127.2 67.2-51.2 28-21.6-3.2-35.2c-0.8-7.2-0.8-14.4-0.8-20.8s0-13.6 0.8-20.8l3.2-35.2-28-21.6-67.2-51.2L207.2 256l82.4 32 31.2 12 28-18.4c12.8-8.8 25.6-16 38.4-21.6l31.2-14.4 4.8-33.6L435.2 128h153.6m8.8-64H426.4c-27.2 0-49.6 19.2-53.6 44.8L360 201.6c-16 7.2-31.2 16-47.2 26.4l-90.4-35.2c-6.4-2.4-12.8-3.2-19.2-3.2-19.2 0-37.6 9.6-46.4 26.4L71.2 360c-13.6 22.4-8 52 12.8 68l76 57.6c-0.8 9.6-1.6 18.4-1.6 26.4s0 16.8 1.6 26.4l-76 57.6c-20.8 16-26.4 44-12.8 68l84.8 143.2c9.6 16.8 28 27.2 47.2 27.2 6.4 0 12-0.8 18.4-3.2L312 796c15.2 10.4 31.2 19.2 47.2 26.4l13.6 92c3.2 25.6 26.4 45.6 53.6 45.6h171.2c27.2 0 49.6-19.2 53.6-44.8l13.6-92.8c16-7.2 31.2-16 47.2-26.4l90.4 35.2c6.4 2.4 12.8 3.2 19.2 3.2 19.2 0 37.6-9.6 46.4-26.4l85.6-144.8c12.8-23.2 7.2-51.2-13.6-67.2l-76-57.6c0.8-8 1.6-16.8 1.6-26.4 0-9.6-0.8-18.4-1.6-26.4l76-57.6c20.8-16 26.4-44 12.8-68l-84.8-143.2c-9.6-16.8-28-27.2-47.2-27.2-6.4 0-12 0.8-18.4 3.2L712 228c-15.2-10.4-31.2-19.2-47.2-26.4l-13.6-92c-4-26.4-26.4-45.6-53.6-45.6zM512 384c70.4 0 128 57.6 128 128s-57.6 128-128 128-128-57.6-128-128 57.6-128 128-128m0-64c-105.6 0-192 86.4-192 192s86.4 192 192 192 192-86.4 192-192-86.4-192-192-192z" fill="currentColor" />
                </svg>
              </div>
              <span className="text-sm text-gray-900">{category.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}