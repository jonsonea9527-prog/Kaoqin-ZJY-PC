import { useState, useRef, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface TimePickerProps {
  value: string; // 格式: "HH:mm"
  onChange: (time: string) => void;
  placeholder?: string;
}

/**
 * 时间选择器组件
 * 专用于排班统计分析页面的时间范围选择
 */
export function TimePicker({ value, onChange, placeholder = '00:00' }: TimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // 计算弹窗位置
  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setPanelPosition({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX
      });
    }
  }, [isOpen]);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // 生成小时选项 (00-23)
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  
  // 生成分钟选项 (00, 15, 30, 45)
  const minutes = ['00', '15', '30', '45'];

  // 处理时间选择
  const handleTimeSelect = (hour: string, minute: string) => {
    onChange(`${hour}:${minute}`);
    setIsOpen(false);
  };

  // 解析当前时间
  const [currentHour, currentMinute] = value ? value.split(':') : ['00', '00'];

  return (
    <div className="relative inline-block" ref={containerRef}>
      {/* 时间显示区域 */}
      <div
        className="flex items-center justify-center cursor-pointer border border-gray-300 hover:border-blue-500 rounded px-3 gap-2"
        style={{ height: '32px', width: '80px' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={`text-sm ${value ? 'text-gray-700' : 'text-gray-400'}`}>
          {value || placeholder}
        </span>
        <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
      </div>

      {isOpen && (
        <div 
          className="fixed z-[9999] bg-white border border-gray-200 rounded shadow-lg"
          style={{ 
            top: `${panelPosition.top}px`, 
            left: `${panelPosition.left}px` 
          }}
        >
          <div className="flex">
            {/* 小时列 */}
            <div className="w-16 max-h-64 overflow-y-auto border-r border-gray-200">
              {hours.map(hour => (
                <div
                  key={hour}
                  className={`px-3 py-2 text-sm text-center cursor-pointer hover:bg-gray-100 ${
                    hour === currentHour ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                  }`}
                  onClick={() => handleTimeSelect(hour, currentMinute)}
                >
                  {hour}
                </div>
              ))}
            </div>
            
            {/* 分钟列 */}
            <div className="w-16 max-h-64 overflow-y-auto">
              {minutes.map(minute => (
                <div
                  key={minute}
                  className={`px-3 py-2 text-sm text-center cursor-pointer hover:bg-gray-100 ${
                    minute === currentMinute ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                  }`}
                  onClick={() => handleTimeSelect(currentHour, minute)}
                >
                  {minute}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}