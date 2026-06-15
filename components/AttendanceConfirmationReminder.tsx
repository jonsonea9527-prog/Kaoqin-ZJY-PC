import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner@2.0.3';

interface AttendanceConfirmationReminderProps {
  onBack: () => void;
}

export function AttendanceConfirmationReminder({ onBack }: AttendanceConfirmationReminderProps) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [selectedDay, setSelectedDay] = useState('01');
  const [showDayPicker, setShowDayPicker] = useState(false);
  const dayPickerRef = useRef<HTMLDivElement>(null);

  // 生成1-31日的选项
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));

  // 点击外部关闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dayPickerRef.current && !dayPickerRef.current.contains(event.target as Node)) {
        setShowDayPicker(false);
      }
    };

    if (showDayPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDayPicker]);

  return (
    <div style={{ minWidth: '820px' }} className="h-full flex flex-col bg-white">
      {/* 页面标题栏 - 页面标准一规范：高度48px，主标题"考勤确认" */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤确认</h1>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto bg-white">
        {/* 面包屑导航 - 与"创建考勤确认"页面样式一致 */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
            <span
              style={{ color: '#333', cursor: 'pointer' }}
              onClick={onBack}
            >
              考勤确认
            </span>
            <span style={{ color: '#d9d9d9' }}>{'>'}</span>
            <span style={{ color: '#333' }}>考勤确认提醒</span>
          </div>
        </div>

        {/* 内容区 - 页面标准一规范：左右24px，上20px */}
        <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '20px', paddingBottom: '24px' }}>
          {/* 考勤确认发送提醒卡片 */}
          <div style={{
            backgroundColor: 'white',
            border: '1px solid #E5E5E5',
            borderRadius: '8px 8px 0 0',
            borderBottom: 'none',
            padding: '24px',
            width: '100%',
            height: '120px',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ fontSize: '16px', color: '#333', fontWeight: 600 }}>
                考勤确认发送提醒
              </div>
              <div style={{ fontSize: '14px', color: '#999' }}>
                系统会在设定日期的上午十点，提醒你发送考勤确认
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '14px', color: '#333' }}>
                {isEnabled ? '已开启' : '已关闭'}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isEnabled}
                onClick={() => {
                  const newState = !isEnabled;
                  setIsEnabled(newState);
                  if (newState) {
                    toast.success('设置成功');
                  } else {
                    toast.success('关闭成功');
                  }
                }}
                style={{
                  position: 'relative',
                  width: '44px',
                  height: '22px',
                  backgroundColor: isEnabled ? '#0089FF' : 'rgba(0, 0, 0, 0.25)',
                  border: 'none',
                  borderRadius: '100px',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s',
                  padding: 0
                }}
              >
                <div style={{
                  position: 'absolute',
                  top: '2px',
                  left: isEnabled ? '22px' : '2px',
                  width: '18px',
                  height: '18px',
                  backgroundColor: 'white',
                  borderRadius: '50%',
                  transition: 'left 0.3s',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                }}></div>
              </button>
            </div>
          </div>

          {/* 日期选择区域 */}
          <div style={{
            backgroundColor: 'white',
            border: '1px solid #E5E5E5',
            borderRadius: '0 0 8px 8px',
            padding: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            width: '100%',
            height: '100px',
            boxSizing: 'border-box',
          }}>
            <span style={{ fontSize: '14px', color: '#333' }}>每月</span>
            
            {/* 日期下拉选择器 */}
            <div
              ref={dayPickerRef}
              style={{
                position: 'relative',
                display: 'inline-block'
              }}
            >
              <div
                onClick={() => setShowDayPicker(!showDayPicker)}
                className="hover:border-[#0089FF]"
                style={{
                  minWidth: '100px',
                  height: '32px',
                  padding: '0 11px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '5px',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '14px',
                  color: '#333',
                  transition: 'all 0.3s'
                }}
              >
                <span>{selectedDay}日</span>
                <svg viewBox="64 64 896 896" width="1em" height="1em" fill="currentColor" style={{ width: '12px', height: '12px', color: '#00000040' }}>
                  <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                </svg>
              </div>

              {/* 下拉选项 */}
              {showDayPicker && (
                <div style={{
                  position: 'absolute',
                  top: '36px',
                  left: '0px',
                  backgroundColor: 'white',
                  border: '1px solid #E5E5E5',
                  borderRadius: '5px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                  zIndex: 1000,
                  minWidth: '100px',
                  maxHeight: '256px',
                  overflowY: 'auto'
                }}>
                  <div style={{ padding: '4px 0' }}>
                    {days.map(day => (
                      <div
                        key={day}
                        className="hover:bg-gray-50"
                        style={{
                          padding: '8px 16px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          backgroundColor: selectedDay === day ? '#E6F7FF' : 'transparent',
                          transition: 'background-color 0.2s'
                        }}
                        onClick={() => {
                          setSelectedDay(day);
                          setShowDayPicker(false);
                        }}
                      >
                        <span style={{ 
                          fontSize: '14px', 
                          color: selectedDay === day ? '#0089FF' : '#333',
                          userSelect: 'none' 
                        }}>{day}日</span>
                        {selectedDay === day && (
                          <svg viewBox="64 64 896 896" width="1em" height="1em" fill="#0089FF" style={{ width: '12px', height: '12px' }}>
                            <path d="M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 00-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z"></path>
                          </svg>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}