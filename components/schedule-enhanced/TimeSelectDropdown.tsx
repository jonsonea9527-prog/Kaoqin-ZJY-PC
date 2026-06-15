import { ChevronDown, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface TimeSelectDropdownProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  showNowButton?: boolean;
  nowButtonText?: string;
  confirmButtonText?: string;
}

export function TimeSelectDropdown({ 
  value, 
  onChange,
  className = '',
  showNowButton = false,
  nowButtonText = '此刻',
  confirmButtonText = '确定'
}: TimeSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const hourListRef = useRef<HTMLDivElement>(null);
  const minuteListRef = useRef<HTMLDivElement>(null);
  const dropdownId = useRef(`dropdown-${Math.random().toString(36).substr(2, 9)}`);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });

  // 临时选中的时间（未确认）
  const [selectedHour, setSelectedHour] = useState('00');
  const [selectedMinute, setSelectedMinute] = useState('00');

  // 初始化临时选中值
  useEffect(() => {
    if (value) {
      const [hour, minute] = value.split(':');
      setSelectedHour(hour);
      setSelectedMinute(minute);
    }
  }, [value, isOpen]);

  // 生成小时选项（0-23）
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  
  // 生成分钟选项（0-59）
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  // 监听全局下拉框打开事件，关闭其他下拉框
  useEffect(() => {
    function handleOtherDropdownOpen(event: Event) {
      const customEvent = event as CustomEvent;
      if (customEvent.detail.id !== dropdownId.current) {
        setIsOpen(false);
      }
    }
    document.addEventListener('dropdown-open', handleOtherDropdownOpen);
    return () => document.removeEventListener('dropdown-open', handleOtherDropdownOpen);
  }, []);

  // 点击外部关闭下拉框
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(event.target as Node) &&
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // 当打开时，通知其他下拉框关闭
  useEffect(() => {
    if (isOpen) {
      document.dispatchEvent(new CustomEvent('dropdown-open', { 
        detail: { id: dropdownId.current } 
      }));
    }
  }, [isOpen]);

  // 计算下拉框位置
  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: 120
      });
    }
  }, [isOpen]);

  // 滚动到选中项
  useEffect(() => {
    if (isOpen) {
      // 滚动小时列
      if (hourListRef.current && selectedHour) {
        const hourIndex = hours.findIndex(h => h === selectedHour);
        if (hourIndex >= 0) {
          const itemHeight = 32;
          const visibleItems = 8;
          const scrollTop = Math.max(0, hourIndex * itemHeight - (visibleItems / 2) * itemHeight);
          hourListRef.current.scrollTop = scrollTop;
        }
      }
      // 滚动分钟列
      if (minuteListRef.current && selectedMinute) {
        const minuteIndex = minutes.findIndex(m => m === selectedMinute);
        if (minuteIndex >= 0) {
          const itemHeight = 32;
          const visibleItems = 8;
          const scrollTop = Math.max(0, minuteIndex * itemHeight - (visibleItems / 2) * itemHeight);
          minuteListRef.current.scrollTop = scrollTop;
        }
      }
    }
  }, [isOpen, selectedHour, selectedMinute, hours, minutes]);

  // 确定按钮
  const handleConfirm = () => {
    onChange(`${selectedHour}:${selectedMinute}`);
    setIsOpen(false);
  };

  // 此刻按钮
  const handleNow = () => {
    const now = new Date();
    const hour = now.getHours().toString().padStart(2, '0');
    const minute = now.getMinutes().toString().padStart(2, '0');
    setSelectedHour(hour);
    setSelectedMinute(minute);
    onChange(`${hour}:${minute}`);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => {
          // 只负责打开/关闭下拉
          setIsOpen(!isOpen);
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="bg-white px-3 border border-gray-300 rounded text-sm outline-none flex items-center justify-between hover:border-gray-400 transition-colors"
        style={{ minWidth: '100px', height: '32px' }}
      >
        <span className={value ? 'text-gray-900' : 'text-gray-400'}>
          {value || '请选择时间'}
        </span>
        {isHovered && value ? (
          <span
            onClick={(e) => {
              // 点击×时清空并阻止冒泡
              e.stopPropagation();
              onChange('');
              setIsHovered(false);
            }}
            className="ml-2 cursor-pointer"
          >
            <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
          </span>
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400 ml-2" />
        )}
      </button>
      
      {isOpen && (
        <div
          ref={pickerRef}
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: `${position.top}px`,
            left: `${position.left}px`,
            width: `${position.width}px`,
            backgroundColor: '#FFFFFF',
            border: '1px solid #D9D9D9',
            borderRadius: '4px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 10000,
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
            {showNowButton && (
              <button
                onClick={handleNow}
                style={{
                  border: 'none',
                  background: 'none',
                  color: '#1890FF',
                  fontSize: '14px',
                  fontWeight: 400,
                  cursor: 'pointer',
                  padding: '4px 8px',
                  whiteSpace: 'nowrap'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '0.8';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
              >
                {nowButtonText}
              </button>
            )}

            {/* 占位符 - 当不显示"此刻"按钮时 */}
            {!showNowButton && <div />}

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
                padding: '4px 8px',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              {confirmButtonText}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}