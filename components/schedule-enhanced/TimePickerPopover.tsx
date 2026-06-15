/**
 * 时间弹窗选择组件
 * 
 * @description
 * 从输入框下方弹出的移动端风格时间选择器，支持双列滚动选择（小时00-23，分钟00-59）
 * 
 * @features
 * - 🎯 智能定位：自动判断上下空间，优先在输入框下方展示，空间不足时自动切换到上方
 * - ⏰ 双列滚动：左侧小时列（00-23），右侧分钟列（00-59），固定高度256px可同时展示8个选项
 * - 📍 自动定位：选中项自动滚动到列表顶部，方便查看
 * - 🎨 视觉反馈：选中项蓝色高亮显示，悬停项灰色背景
 * - ⚡ 快捷操作：支持"此刻"按钮快速选择当前时间
 * - 🛡️ 全局遮罩：使用透明遮罩层防止点击穿透，点击外部自动关闭
 * 
 * @example
 * ```tsx
 * import { TimePickerPopover } from './components/TimePickerPopover';
 * 
 * function MyComponent() {
 *   const [showTimePicker, setShowTimePicker] = useState(false);
 *   const [time, setTime] = useState('09:00');
 *   const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
 * 
 *   return (
 *     <>
 *       <div
 *         onClick={(e) => {
 *           setAnchorEl(e.currentTarget);
 *           setShowTimePicker(true);
 *         }}
 *         style={{
 *           padding: '0 12px',
 *           height: '32px',
 *           border: '1px solid #D9D9D9',
 *           borderRadius: '4px',
 *           cursor: 'pointer'
 *         }}
 *       >
 *         {time || '请选择时间'}
 *       </div>
 * 
 *       <TimePickerPopover
 *         isOpen={showTimePicker}
 *         onClose={() => setShowTimePicker(false)}
 *         value={time}
 *         onChange={(newTime) => {
 *           setTime(newTime);
 *           setShowTimePicker(false);
 *         }}
 *         anchorEl={anchorEl}
 *       />
 *     </>
 *   );
 * }
 * ```
 * 
 * @author Figma Make
 * @version 1.0.2
 */

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * 时间弹窗选择组件的属性接口
 */
export interface TimePickerPopoverProps {
  /** 是否打开时间选择器 */
  isOpen: boolean;
  /** 关闭时间选择器的回调函数 */
  onClose: () => void;
  /** 当前选中的时间值，格式为 "HH:MM"（如 "09:30"） */
  value: string;
  /** 时间变更时的回调函数，返回新的时间字符串 "HH:MM" */
  onChange: (time: string) => void;
  /** 锚点元素（通常是触发时间选择器的输入框），用于定位弹窗位置 */
  anchorEl: HTMLElement | null;
  /** 是否显示"此刻"按钮，默认为 true */
  showNowButton?: boolean;
  /** "此刻"按钮的文本，默认为"此刻" */
  nowButtonText?: string;
  /** "确定"按钮的文本，默认为"确定" */
  confirmButtonText?: string;
  /** 选择器的 z-index 层级，默认为 10000 */
  zIndex?: number;
}

/**
 * 时间弹窗选择组件
 */
export function TimePickerPopover({
  isOpen,
  onClose,
  value,
  onChange,
  anchorEl,
  showNowButton = true,
  nowButtonText = '此刻',
  confirmButtonText = '确定',
  zIndex = 10000
}: TimePickerPopoverProps) {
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

  // 计算位置 - 使用 fixed 定位以避免包含块问题
  useEffect(() => {
    if (isOpen && anchorEl) {
      const updatePosition = () => {
        const rect = anchorEl.getBoundingClientRect();
        const pickerHeight = 320; // 大约的选择器高度
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
  
        let top = rect.bottom + 4; // 默认在下方，加4px间距
        
        // 如果下方空间不足，尝试放在上方
        if (spaceBelow < pickerHeight && spaceAbove > pickerHeight) {
          top = rect.top - pickerHeight - 4;
        }
  
        setPosition({
          top,
          left: rect.left,
          width: rect.width
        });
      };

      updatePosition();
      
      // 监听滚动和调整大小以重新计算位置
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);

      return () => {
        window.removeEventListener('scroll', updatePosition, true);
        window.removeEventListener('resize', updatePosition);
      };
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

  /**
   * 滚动到选中项（顶部对齐）
   */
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

  /**
   * 此刻按钮 - 选择当前时间
   */
  const handleNow = () => {
    const now = new Date();
    const hour = now.getHours().toString().padStart(2, '0');
    const minute = now.getMinutes().toString().padStart(2, '0');
    setSelectedHour(hour);
    setSelectedMinute(minute);
  };

  /**
   * 确定按钮 - 提交选中的时间
   */
  const handleConfirm = () => {
    onChange(`${selectedHour}:${selectedMinute}`);
    onClose();
  };

  if (!isOpen) return null;

  const content = (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex,
        pointerEvents: 'auto', // 确保能接收点击事件，防止被底层模态框禁用交互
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

      {/* 弹窗主体 */}
      <div
        ref={pickerRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          top: `${position.top}px`,
          left: `${position.left}px`,
          width: `${position.width}px`,
          backgroundColor: '#FFFFFF',
          border: '1px solid #D9D9D9',
          borderRadius: '4px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 2, // 确保在遮罩层之上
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
    </div>
  );

  return createPortal(content, document.body);
}
