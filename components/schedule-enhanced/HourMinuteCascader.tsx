import { ChevronRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface HourMinuteCascaderProps {
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  position: { top: number; left: number };
  buttonRef: React.RefObject<HTMLButtonElement>;
  zIndex?: number;
  hideNotSet?: boolean;
}

export function HourMinuteCascader({ 
  value, 
  onChange, 
  onClose, 
  position, 
  buttonRef,
  zIndex = 10000,
  hideNotSet = false
}: HourMinuteCascaderProps) {
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const cascaderRef = useRef<HTMLDivElement>(null);
  const [dynamicPosition, setDynamicPosition] = useState(position);

  // 更新位置的函数
  const updatePosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const cascaderHeight = 256; // 级联框大约高度
      const spaceBelow = window.innerHeight - rect.bottom;
      
      let top = rect.bottom + 4;
      
      // 只有当下方空间严重不足且上方空间充足时才向上显示
      // 但由于这是级联菜单，保持在下方通常更自然，除非真的完全放不下了
      if (spaceBelow < cascaderHeight && rect.top > cascaderHeight) {
        top = rect.top - cascaderHeight - 4;
      }

      setDynamicPosition({
        top: top,
        left: rect.left,
      });
    }
  };

  // 初始化和滚动监听
  useEffect(() => {
    updatePosition();

    // 监听所有滚动事件
    const handleScroll = () => {
      updatePosition();
    };

    // 监听窗口滚动和所有可能的滚动容器
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [buttonRef]);

  // 解析当前值
  useEffect(() => {
    if (value === '关闭' || value === '未设置') {
      setSelectedHour(-1);
    } else {
      const match = value.match(/(\d+)小时/);
      if (match) {
        setSelectedHour(parseInt(match[1]));
      }
    }
  }, [value]);

  // 点击外部关闭 - 现在由全屏遮罩层处理，但保留这个作为双重保险
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // 检查是否点击了触发按钮
      if (buttonRef.current && buttonRef.current.contains(event.target as Node)) {
        return;
      }

      // 检查是否点击了级联框内部
      if (cascaderRef.current && cascaderRef.current.contains(event.target as Node)) {
        return;
      }
      
      // 否则关闭
      onClose();
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose, buttonRef]);

  const handleHourClick = (hour: number | null) => {
    setSelectedHour(hour);
  };

  const handleMinuteClick = (minute: number) => {
    if (selectedHour !== null && selectedHour !== -1) {
      onChange(`${selectedHour}小时${minute}分钟`);
      onClose();
    }
  };

  const hourOptions = ['未设置', ...Array.from({ length: 13 }, (_, i) => `${i}小时`)].filter(
    option => !hideNotSet || option !== '未设置'
  );

  const cascaderContent = (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: zIndex,
        pointerEvents: 'auto', // 确保能接收点击事件
      }}
    >
      {/* 透明遮罩层 - 点击关闭 */}
      <div 
        style={{ 
          position: 'absolute', 
          width: '100%', 
          height: '100%', 
          cursor: 'default',
          zIndex: 1, // 确保在最底层
        }}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      />

      {/* 级联选择器主体 */}
      <div
        ref={cascaderRef}
        onClick={(e) => e.stopPropagation()}
        className="fixed bg-white shadow-lg rounded"
        style={{
          top: `${dynamicPosition.top}px`,
          left: `${dynamicPosition.left}px`,
          border: '1px solid #D9D9D9',
          display: 'flex',
          zIndex: 2, // 确保在遮罩层之上
        }}
      >
        {/* 小时列 */}
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: '4px 0',
            minWidth: '120px',
            maxHeight: '256px',
            overflowY: 'auto',
            borderRight: '1px solid #F0F0F0',
          }}
        >
          {hourOptions.map((option, index) => {
            // 根据是否隐藏"未设置"来计算正确的小时值
            const hourValue = hideNotSet ? index : (index === 0 ? -1 : index - 1);
            const isActive = hourValue === selectedHour;

            return (
              <li
                key={option}
                className="ant-cascader-menu-item"
                style={{
                  padding: '5px 12px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: '#262626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: isActive ? '#F5F5F5' : 'transparent',
                  transition: 'background-color 0.3s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#F5F5F5';
                  handleHourClick(hourValue); // 鼠标悬浮时自动展示对应分钟
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
                onClick={() => handleHourClick(hourValue)}
                title={option}
                role="menuitem"
              >
                <span>{option}</span>
                <ChevronRight
                  className="w-4 h-4"
                  style={{ color: '#00000040', marginLeft: '8px' }}
                />
              </li>
            );
          })}
        </ul>

        {/* 分钟列 */}
        {selectedHour !== null && (
          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: '4px 0',
              minWidth: '120px',
              maxHeight: '256px',
              overflowY: 'auto',
            }}
          >
            {selectedHour === -1 ? (
              <li
                className="ant-cascader-menu-item"
                style={{
                  padding: '5px 12px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: '#262626',
                  transition: 'background-color 0.3s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#F5F5F5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                onClick={() => {
                  onChange('未设置');
                  onClose();
                }}
                title="未设置"
                role="menuitem"
              >
                未设置
              </li>
            ) : selectedHour === 12 ? (
              // 当小时为12时，只显示0分钟
              <li
                className="ant-cascader-menu-item"
                style={{
                  padding: '5px 12px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: '#262626',
                  transition: 'background-color 0.3s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#F5F5F5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                onClick={() => handleMinuteClick(0)}
                title="0分钟"
                role="menuitem"
              >
                0分钟
              </li>
            ) : (
              Array.from({ length: 60 }, (_, i) => (
                <li
                  key={i}
                  className="ant-cascader-menu-item"
                  style={{
                    padding: '5px 12px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    color: '#262626',
                    transition: 'background-color 0.3s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#F5F5F5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                  onClick={() => handleMinuteClick(i)}
                  title={`${i}分钟`}
                  role="menuitem"
                >
                  {i}分钟
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </div>
  );

  return createPortal(cascaderContent, document.body);
}