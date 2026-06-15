import { useState, useEffect } from 'react';
import { X, Clock } from 'lucide-react';

interface EditShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (shiftData: ShiftData) => void;
  initialData?: {
    startDay: number;
    startHour: number;
    startHalf: number;
    endDay: number;
    endHour: number;
    endHalf: number;
  };
}

interface ShiftData {
  shiftName: string;
  startTime: string;
  endTime: string;
  isNextDay: boolean;
  hasRest: boolean;
  restStartTime: string;
  restEndTime: string;
  workHours: number;
  attendanceDays: number;
  color: string;
}

export function EditShiftModal({ isOpen, onClose, onConfirm, initialData }: EditShiftModalProps) {
  const [shiftName, setShiftName] = useState('临时班次');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [isNextDay, setIsNextDay] = useState(false);
  const [hasRest, setHasRest] = useState(true);
  const [restStartTime, setRestStartTime] = useState('12:00');
  const [restEndTime, setRestEndTime] = useState('13:00');
  const [selectedColor, setSelectedColor] = useState('#00cc00');

  const colors = [
    { value: '#00cc00', label: '绿色' },
    { value: '#0068fb', label: '蓝色' },
    { value: '#fd892c', label: '橙色' },
    { value: '#b637ff', label: '紫色' },
  ];

  // 根据初始数据设置表单值
  useEffect(() => {
    if (initialData) {
      // 将day/hour/half转换为时间字符串
      const formatStartTime = (hour: number, half: number) => {
        const minutes = half === 0 ? '00' : '30';
        return `${hour.toString().padStart(2, '0')}:${minutes}`;
      };

      // 格式化结束时间（显示格子的结束时间）
      const formatEndTime = (hour: number, half: number) => {
        if (half === 0) {
          // half=0时，结束时间是该小时的30分
          return `${hour.toString().padStart(2, '0')}:30`;
        } else {
          // half=1时，结束时间是下一个小时的00分
          const nextHour = (hour + 1) % 24;
          return `${nextHour.toString().padStart(2, '0')}:00`;
        }
      };

      setStartTime(formatStartTime(initialData.startHour, initialData.startHalf));
      setEndTime(formatEndTime(initialData.endHour, initialData.endHalf));
      setIsNextDay(initialData.endDay > initialData.startDay);
    }
  }, [initialData]);

  // 自动检测是否跨天
  useEffect(() => {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    
    // 如果结束时间小于开始时间，自动标记为次日
    if (endH < startH || (endH === startH && endM < startM)) {
      setIsNextDay(true);
    } else if (endH > startH || (endH === startH && endM > startM)) {
      setIsNextDay(false);
    }
  }, [startTime, endTime]);

  // 计算工作时长
  const calculateWorkHours = () => {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    
    let totalMinutes = 0;
    
    if (isNextDay) {
      // 跨天：今天剩余时间 + 明天已过时间
      totalMinutes = (24 - startH) * 60 - startM + endH * 60 + endM;
    } else {
      // 同天
      totalMinutes = (endH * 60 + endM) - (startH * 60 + startM);
    }

    // 扣除休息时间
    if (hasRest) {
      const [restStartH, restStartM] = restStartTime.split(':').map(Number);
      const [restEndH, restEndM] = restEndTime.split(':').map(Number);
      const restMinutes = (restEndH * 60 + restEndM) - (restStartH * 60 + restStartM);
      totalMinutes -= restMinutes;
    }

    return (totalMinutes / 60).toFixed(2);
  };

  const workHours = calculateWorkHours();
  const attendanceDays = 1; // 固定为1天

  const handleConfirm = () => {
    onConfirm({
      shiftName,
      startTime,
      endTime,
      isNextDay,
      hasRest,
      restStartTime,
      restEndTime,
      workHours: parseFloat(workHours),
      attendanceDays,
      color: selectedColor,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#fff',
          borderRadius: '8px',
          width: '600px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#171a1d' }}>
            编辑临时班次
          </div>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              color: '#666',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px' }}>
          {/* 班次名称 */}
          <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center' }}>
            <label style={{ width: '80px', color: '#171a1d', fontSize: '14px', fontWeight: 600, flexShrink: 0 }}>
              班次名称
            </label>
            <input
              type="text"
              value={shiftName}
              disabled
              maxLength={50}
              style={{
                flex: 1,
                padding: '8px 12px',
                border: '1px solid #d9d9d9',
                borderRadius: '4px',
                fontSize: '14px',
                backgroundColor: '#f5f5f5',
                color: 'rgba(0, 0, 0, 0.25)',
                cursor: 'not-allowed',
              }}
            />
          </div>

          {/* 班次时间 */}
          <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'flex-start' }}>
            <label style={{ width: '80px', color: '#171a1d', fontSize: '14px', fontWeight: 600, flexShrink: 0, paddingTop: '8px' }}>
              班次时间
            </label>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                    width: '120px',
                  }}
                />
              </div>
              
              <span style={{ color: '#666' }}>~</span>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    style={{
                      padding: '8px 12px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '14px',
                      width: '120px',
                    }}
                  />
                </div>
                
                <button
                  type="button"
                  onClick={() => setIsNextDay(!isNextDay)}
                  style={{
                    padding: '4px 12px',
                    backgroundColor: isNextDay ? '#e6f7ff' : '#fafafa',
                    border: isNextDay ? '1px solid #91d5ff' : '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '12px',
                    color: isNextDay ? '#0189FF' : '#666',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    if (!isNextDay) {
                      e.currentTarget.style.borderColor = '#91d5ff';
                      e.currentTarget.style.color = '#0189FF';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isNextDay) {
                      e.currentTarget.style.borderColor = '#d9d9d9';
                      e.currentTarget.style.color = '#666';
                    }
                  }}
                >
                  次日
                </button>
              </div>
            </div>
          </div>

          {/* 休息时间 */}
          <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'flex-start' }}>
            <label style={{ width: '80px', color: '#171a1d', fontSize: '14px', fontWeight: 600, flexShrink: 0, paddingTop: '8px' }}>
              休息时间
            </label>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={hasRest}
                    onChange={(e) => setHasRest(e.target.checked)}
                    style={{
                      width: '16px',
                      height: '16px',
                      marginRight: '0',
                      cursor: 'pointer',
                      accentColor: '#0189FF',
                    }}
                  />
                </label>
                
                <div style={{ position: 'relative' }}>
                  <input
                    type="time"
                    value={restStartTime}
                    onChange={(e) => setRestStartTime(e.target.value)}
                    disabled={!hasRest}
                    style={{
                      padding: '8px 12px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '14px',
                      width: '120px',
                      backgroundColor: hasRest ? '#fff' : '#f5f5f5',
                      cursor: hasRest ? 'text' : 'not-allowed',
                    }}
                  />
                </div>
                
                <span style={{ color: '#666' }}>~</span>
                
                <div style={{ position: 'relative' }}>
                  <input
                    type="time"
                    value={restEndTime}
                    onChange={(e) => setRestEndTime(e.target.value)}
                    disabled={!hasRest}
                    style={{
                      padding: '8px 12px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '14px',
                      width: '120px',
                      backgroundColor: hasRest ? '#fff' : '#f5f5f5',
                      cursor: hasRest ? 'text' : 'not-allowed',
                    }}
                  />
                </div>
              </div>
              
              {hasRest && (
                <div style={{ marginTop: '8px', fontSize: '12px', color: 'rgba(23, 26, 29, 0.4)' }}>
                  按照自动排休规则当前排班休息时间为{restStartTime}-{restEndTime}
                </div>
              )}
            </div>
          </div>

          {/* 工作时长 */}
          <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center' }}>
            <label style={{ width: '80px', color: '#171a1d', fontSize: '14px', fontWeight: 600, flexShrink: 0 }}>
              工作时长
            </label>
            <span style={{ fontSize: '14px', color: '#171a1d' }}>
              {workHours}小时
            </span>
          </div>

          {/* 出勤天数 */}
          <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center' }}>
            <label style={{ width: '80px', color: '#171a1d', fontSize: '14px', fontWeight: 600, flexShrink: 0 }}>
              出勤天数
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '14px', color: '#171a1d' }}>记为</span>
              <input
                type="number"
                value={attendanceDays}
                disabled
                min={0}
                max={30}
                step={0.05}
                style={{
                  width: '80px',
                  padding: '4px 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  backgroundColor: '#f5f5f5',
                  color: 'rgba(0, 0, 0, 0.25)',
                  cursor: 'not-allowed',
                  textAlign: 'center',
                }}
              />
              <span style={{ fontSize: '14px', color: '#171a1d' }}>天出勤</span>
              <span style={{ fontSize: '12px', color: 'rgba(23, 26, 29, 0.4)', marginLeft: '8px' }}>
                系统默认折算
              </span>
            </div>
          </div>

          {/* 班次颜色 */}
          <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center' }}>
            <label style={{ width: '80px', color: '#171a1d', fontSize: '14px', fontWeight: 600, flexShrink: 0 }}>
              班次颜色
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {colors.map((color) => (
                <label
                  key={color.value}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                >
                  <input
                    type="radio"
                    name="color"
                    value={color.value}
                    checked={selectedColor === color.value}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    style={{
                      width: '16px',
                      height: '16px',
                      cursor: 'pointer',
                      margin: 0,
                      accentColor: '#0189FF',
                    }}
                  />
                  <div
                    style={{
                      width: '36px',
                      height: '24px',
                      borderRadius: '2px',
                      backgroundColor: color.value,
                      border: selectedColor === color.value ? '2px solid #0189FF' : '1px solid #e5e7eb',
                      transition: 'all 0.2s',
                    }}
                  />
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 24px',
            borderTop: '1px solid #f0f0f0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '8px 24px',
              border: '1px solid #d9d9d9',
              borderRadius: '4px',
              backgroundColor: '#fff',
              color: '#171a1d',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#0189FF';
              e.currentTarget.style.color = '#0189FF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#d9d9d9';
              e.currentTarget.style.color = '#171a1d';
            }}
          >
            取 消
          </button>
          <button
            onClick={handleConfirm}
            style={{
              padding: '8px 24px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: '#0189FF',
              color: '#fff',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#0068fb';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#0189FF';
            }}
          >
            确 定
          </button>
        </div>
      </div>
    </div>
  );
}