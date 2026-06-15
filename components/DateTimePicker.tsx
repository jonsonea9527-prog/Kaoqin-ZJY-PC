import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';

interface DateTimePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  onClose: () => void;
  position?: { top: number; left: number };
  anchorRect?: { top: number; bottom: number; left: number; width: number };
  width?: number;
  noOverlay?: boolean;
  dateOnly?: boolean;
}

export function DateTimePicker({ value, onChange, onClose, position, anchorRect, width, noOverlay, dateOnly }: DateTimePickerProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(value || new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(value || new Date());
  const pickerRef = useRef<HTMLDivElement>(null);
  const [computedPos, setComputedPos] = useState<{ top?: number; bottom?: number; left: number } | null>(null);

  useEffect(() => {
    if (value) {
      setSelectedDate(value);
      setCurrentMonth(value);
    }
  }, [value]);

  // 获取当前月份的所有日期
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDay = firstDay.getDay(); // 0 = Sunday

    const days: (number | null)[] = [];
    
    // 填充前面的空白
    for (let i = 0; i < startDay; i++) {
      days.push(null);
    }
    
    // 填充日期
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    return days;
  };

  const days = getDaysInMonth(currentMonth);
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const handleDayClick = (day: number) => {
    const newDate = new Date(selectedDate);
    newDate.setFullYear(currentMonth.getFullYear());
    newDate.setMonth(currentMonth.getMonth());
    newDate.setDate(day);
    setSelectedDate(newDate);
  };

  const handleTimeChange = (type: 'hour' | 'minute' | 'second', value: number) => {
    const newDate = new Date(selectedDate);
    if (type === 'hour') newDate.setHours(value);
    if (type === 'minute') newDate.setMinutes(value);
    if (type === 'second') newDate.setSeconds(value);
    setSelectedDate(newDate);
  };

  const handleNow = () => {
    const now = new Date();
    setSelectedDate(now);
    setCurrentMonth(now);
  };

  const handleConfirm = () => {
    onChange(selectedDate);
    onClose();
  };

  const handleClear = () => {
    onChange(null);
    onClose();
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() &&
           currentMonth.getMonth() === today.getMonth() &&
           currentMonth.getFullYear() === today.getFullYear();
  };

  const isSelected = (day: number) => {
    return day === selectedDate.getDate() &&
           currentMonth.getMonth() === selectedDate.getMonth() &&
           currentMonth.getFullYear() === selectedDate.getFullYear();
  };

  // 自动计算浮窗位置：优先下方，空间不足时上方
  useLayoutEffect(() => {
    if (!pickerRef.current) return;
    const pickerHeight = pickerRef.current.offsetHeight;
    const viewportHeight = window.innerHeight;
    const gap = 4;

    if (anchorRect) {
      const spaceBelow = viewportHeight - anchorRect.bottom - gap;
      if (spaceBelow >= pickerHeight) {
        // 下方空间足够
        setComputedPos({ top: anchorRect.bottom + gap, left: anchorRect.left });
      } else {
        // 上方展示
        setComputedPos({ bottom: viewportHeight - anchorRect.top + gap, left: anchorRect.left });
      }
    } else if (position) {
      const spaceBelow = viewportHeight - position.top;
      if (spaceBelow >= pickerHeight) {
        setComputedPos({ top: position.top, left: position.left });
      } else {
        // fallback: 向上偏移
        setComputedPos({ top: position.top - pickerHeight - 40, left: position.left });
      }
    }
  }, [anchorRect, position, currentMonth]);

  const pickerContent = (
    <>
      {/* 遮罩层 */}
      {!noOverlay ? (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(140, 140, 140, 0.3)',
            zIndex: 999
          }}
          onClick={onClose}
        />
      ) : (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'transparent',
            zIndex: 999
          }}
          onClick={onClose}
        />
      )}
      
      {/* 选择器主体 */}
      <div
        ref={pickerRef}
        style={{
          position: 'fixed',
          ...(computedPos
            ? {
                ...(computedPos.top !== undefined ? { top: computedPos.top } : {}),
                ...(computedPos.bottom !== undefined ? { bottom: computedPos.bottom } : {}),
                left: computedPos.left,
              }
            : position
              ? { top: position.top, left: position.left }
              : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
          ),
          backgroundColor: '#fff',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          zIndex: 1000,
          width: width ? `${width}px` : '520px',
          padding: '16px',
          visibility: (anchorRect && !computedPos) ? 'hidden' : 'visible',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', gap: '16px' }}>
          {/* 左侧：日期选择 */}
          <div style={{ flex: dateOnly ? '1 0 0' : '280 0 0' }}>
            {/* 月份切换 */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px'
            }}>
              <button
                onClick={handlePrevMonth}
                style={{
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: '18px',
                  color: '#666',
                  padding: '4px 8px'
                }}
              >
                &lt;
              </button>
              <span style={{ fontSize: '16px', fontWeight: 600, color: '#333' }}>
                {currentMonth.getFullYear()}年{currentMonth.getMonth() + 1}月
              </span>
              <button
                onClick={handleNextMonth}
                style={{
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: '18px',
                  color: '#666',
                  padding: '4px 8px'
                }}
              >
                &gt;
              </button>
            </div>

            {/* 星期标题 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '4px',
              marginBottom: '8px'
            }}>
              {weekDays.map(day => (
                <div key={day} style={{
                  textAlign: 'center',
                  fontSize: '14px',
                  color: '#999',
                  padding: '4px 0'
                }}>
                  {day}
                </div>
              ))}
            </div>

            {/* 日期格子 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '4px'
            }}>
              {days.map((day, index) => (
                <div
                  key={index}
                  onClick={() => day && handleDayClick(day)}
                  style={{
                    textAlign: 'center',
                    padding: '6px 0',
                    fontSize: '14px',
                    cursor: day ? 'pointer' : 'default',
                    borderRadius: '4px',
                    backgroundColor: day && isSelected(day) ? '#1890FF' : 'transparent',
                    color: day && isSelected(day) ? '#fff' : day && isToday(day) ? '#1890FF' : day ? '#333' : 'transparent',
                    fontWeight: day && isToday(day) ? 600 : 400,
                    border: day && isToday(day) && !isSelected(day) ? '1px solid #1890FF' : '1px solid transparent'
                  }}
                >
                  {day || ''}
                </div>
              ))}
            </div>
          </div>

          {/* 右侧：时间选择 */}
          {!dateOnly && (
            <div style={{
              flex: '80 0 0',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <style>{`
                .time-scroll-container::-webkit-scrollbar {
                  width: 6px;
                }
                .time-scroll-container::-webkit-scrollbar-track {
                  background: transparent;
                }
                .time-scroll-container::-webkit-scrollbar-thumb {
                  background: #DCDCDC;
                  border-radius: 3px;
                }
                .time-scroll-container::-webkit-scrollbar-thumb:hover {
                  background: #BEBEBE;
                }
              `}</style>
              
              {/* 顶部显示日期时间 */}
              <div style={{
                fontSize: '16px',
                color: '#333',
                fontWeight: 600,
                textAlign: 'center',
                padding: '6px 4px',
                backgroundColor: '#fff',
                borderRadius: '2px',
                whiteSpace: 'nowrap'
              }}>
                {selectedDate.getFullYear()}-{(selectedDate.getMonth() + 1).toString().padStart(2, '0')}-{selectedDate.getDate().toString().padStart(2, '0')} {selectedDate.getHours().toString().padStart(2, '0')}:{selectedDate.getMinutes().toString().padStart(2, '0')}
              </div>

              {/* 小时和分钟选择器 */}
              <div style={{
                display: 'flex',
                gap: '4px',
                height: '220px'
              }}>
                {/* 小时列表 */}
                <div 
                  className="time-scroll-container"
                  style={{
                    flex: 1,
                    overflow: 'auto',
                    padding: '4px'
                  }}>
                  {Array.from({ length: 24 }, (_, i) => (
                    <div
                      key={i}
                      onClick={() => handleTimeChange('hour', i)}
                      style={{
                        padding: '6px 0',
                        textAlign: 'center',
                        fontSize: '14px',
                        color: selectedDate.getHours() === i ? '#1890FF' : '#666',
                        backgroundColor: selectedDate.getHours() === i ? '#E6F7FF' : '#fff',
                        cursor: 'pointer',
                        marginBottom: '4px',
                        borderRadius: '2px'
                      }}
                    >
                      {i.toString().padStart(2, '0')}
                    </div>
                  ))}
                </div>

                {/* 分钟列表 */}
                <div 
                  className="time-scroll-container"
                  style={{
                    flex: 1,
                    overflow: 'auto',
                    padding: '4px'
                  }}>
                  {Array.from({ length: 60 }, (_, i) => (
                    <div
                      key={i}
                      onClick={() => handleTimeChange('minute', i)}
                      style={{
                        padding: '6px 0',
                        textAlign: 'center',
                        fontSize: '14px',
                        color: selectedDate.getMinutes() === i ? '#1890FF' : '#666',
                        backgroundColor: selectedDate.getMinutes() === i ? '#E6F7FF' : '#fff',
                        cursor: 'pointer',
                        marginBottom: '4px',
                        borderRadius: '2px'
                      }}
                    >
                      {i.toString().padStart(2, '0')}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '16px',
          paddingTop: '16px',
          borderTop: '1px solid #f0f0f0'
        }}>
          <button
            onClick={handleNow}
            style={{
              padding: '0',
              border: 'none',
              background: 'none',
              color: '#0089FF',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            {dateOnly ? '今天' : '此刻'}
          </button>
          <button
            onClick={handleConfirm}
            style={{
              padding: '6px 16px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: '#1890FF',
              color: '#fff',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            确定
          </button>
        </div>
      </div>
    </>
  );

  return createPortal(pickerContent, document.body);
}