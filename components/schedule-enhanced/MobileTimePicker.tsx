import { useState, useEffect, useRef } from 'react';

interface MobileTimePickerProps {
  isOpen: boolean;
  onClose: () => void;
  value: string; // "HH:MM" 格式
  onChange: (time: string) => void;
  anchorEl: HTMLElement | null; // 锚点元素（输入框）
}

export function MobileTimePicker({ isOpen, onClose, value, onChange, anchorEl }: MobileTimePickerProps) {
  const [selectedHour, setSelectedHour] = useState('00');
  const [selectedMinute, setSelectedMinute] = useState('00');
  const hourListRef = useRef<HTMLDivElement>(null);
  const minuteListRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });

  // 初始化选中值
  useEffect(() => {
    if (value) {
      const [hour, minute] = value.split(':');
      setSelectedHour(hour || '00');
      setSelectedMinute(minute || '00');
    }
  }, [value, isOpen]);

  // 计算位置
  useEffect(() => {
    if (isOpen && anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const pickerHeight = 320; // 大约的选择器高度

      let top = rect.bottom + window.scrollY + 4; // 默认在下方，加4px间距
      
      // 如果下方空间不足，尝试放在上方
      if (spaceBelow < pickerHeight && spaceAbove > pickerHeight) {
        top = rect.top + window.scrollY - pickerHeight - 4;
      }

      setPosition({
        top,
        left: rect.left + window.scrollX,
        width: rect.width
      });
    }
  }, [isOpen, anchorEl]);

  // 自动滚动到选中项
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        scrollToSelected();
      }, 100);
    }
  }, [isOpen, selectedHour, selectedMinute]);

  // 点击外部关闭
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  const scrollToSelected = () => {
    if (hourListRef.current) {
      const selectedElement = hourListRef.current.querySelector(`[data-hour="${selectedHour}"]`);
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    }
    if (minuteListRef.current) {
      const selectedElement = minuteListRef.current.querySelector(`[data-minute="${selectedMinute}"]`);
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    }
  };

  // 生成小时数组 00-23
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  
  // 生成分钟数组 00-59
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  // 此刻按钮 - 选择当前时间
  const handleNow = () => {
    const now = new Date();
    const hour = now.getHours().toString().padStart(2, '0');
    const minute = now.getMinutes().toString().padStart(2, '0');
    setSelectedHour(hour);
    setSelectedMinute(minute);
  };

  // 确定按钮
  const handleConfirm = () => {
    onChange(`${selectedHour}:${selectedMinute}`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={pickerRef}
      style={{
        position: 'absolute',
        top: `${position.top}px`,
        left: `${position.left}px`,
        width: `${position.width}px`,
        backgroundColor: '#FFFFFF',
        border: '1px solid #D9D9D9',
        borderRadius: '4px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        zIndex: 10000,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* 时间选择列表区域 */}
      <div
        style={{
          display: 'flex',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* 小时列 */}
        <div
          ref={hourListRef}
          style={{
            width: '50%',
            height: '256px',
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollBehavior: 'smooth',
            borderRight: '1px solid #F0F0F0'
          }}
        >
          {hours.map((hour) => (
            <div
              key={hour}
              data-hour={hour}
              onClick={() => setSelectedHour(hour)}
              style={{
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                fontWeight: selectedHour === hour ? 500 : 400,
                color: selectedHour === hour ? '#1890FF' : '#262626',
                backgroundColor: selectedHour === hour ? '#F0F7FF' : 'transparent',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                userSelect: 'none'
              }}
              onMouseEnter={(e) => {
                if (selectedHour !== hour) {
                  e.currentTarget.style.backgroundColor = '#F5F5F5';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedHour !== hour) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              {hour}
            </div>
          ))}
        </div>

        {/* 分钟列 */}
        <div
          ref={minuteListRef}
          style={{
            width: '50%',
            height: '256px',
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollBehavior: 'smooth'
          }}
        >
          {minutes.map((minute) => (
            <div
              key={minute}
              data-minute={minute}
              onClick={() => setSelectedMinute(minute)}
              style={{
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                fontWeight: selectedMinute === minute ? 500 : 400,
                color: selectedMinute === minute ? '#1890FF' : '#262626',
                backgroundColor: selectedMinute === minute ? '#F0F7FF' : 'transparent',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                userSelect: 'none'
              }}
              onMouseEnter={(e) => {
                if (selectedMinute !== minute) {
                  e.currentTarget.style.backgroundColor = '#F5F5F5';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedMinute !== minute) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              {minute}
            </div>
          ))}
        </div>
      </div>

      {/* 底部操作栏 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 12px',
          borderTop: '1px solid #F0F0F0'
        }}
      >
        {/* 此刻按钮 */}
        <button
          onClick={handleNow}
          style={{
            border: 'none',
            background: 'none',
            color: '#1890FF',
            fontSize: '14px',
            fontWeight: 400,
            cursor: 'pointer',
            padding: '4px 8px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '0.8';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1';
          }}
        >
          此刻
        </button>

        {/* 确定按钮 */}
        <button
          onClick={handleConfirm}
          style={{
            border: 'none',
            background: 'none',
            color: '#1890FF',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            padding: '4px 8px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '0.8';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1';
          }}
        >
          确定
        </button>
      </div>
    </div>
  );
}
