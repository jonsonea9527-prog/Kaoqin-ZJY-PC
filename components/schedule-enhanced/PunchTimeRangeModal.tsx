import { Clock, Info } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { TimePickerPopover } from './TimePickerPopover';
import { HourMinuteCascader } from './HourMinuteCascader';

interface WorkTime {
  startTime: string;
  endTime: string;
  startPunch: boolean;
  endPunch: boolean;
  punchRange: {
    start: { beforeMinutes: number; afterMinutes: number };
    end: { beforeMinutes: number; afterMinutes: number };
  };
}

interface PunchTimeRangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  workTimes: WorkTime[];
  onConfirm: (updatedWorkTimes: WorkTime[]) => void;
}

export function PunchTimeRangeModal({ isOpen, onClose, workTimes, onConfirm }: PunchTimeRangeModalProps) {
  const [localRanges, setLocalRanges] = useState(workTimes.map(wt => wt.punchRange));
  const [localWorkTimes, setLocalWorkTimes] = useState(workTimes);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [currentPickerIndex, setCurrentPickerIndex] = useState(0);
  const [currentPickerType, setCurrentPickerType] = useState<'start' | 'end'>('start');
  const [timePickerAnchor, setTimePickerAnchor] = useState<HTMLElement | null>(null);
  
  // HourMinuteCascader 状态
  const [activeCascader, setActiveCascader] = useState<string | null>(null);
  const buttonRefs = useRef<{ [key: string]: React.RefObject<HTMLButtonElement> }>({});

  // 提示弹窗状态
  const [showUncheckDialog, setShowUncheckDialog] = useState(false);
  const [pendingUncheck, setPendingUncheck] = useState<{ index: number; type: 'start' | 'end' } | null>(null);

  useEffect(() => {
    if (isOpen) {
      // 确保 punchRange 的值默认为 0（显示"未设置"）
      setLocalRanges(workTimes.map(wt => ({
        start: {
          beforeMinutes: wt.punchRange?.start?.beforeMinutes ?? 0,
          afterMinutes: wt.punchRange?.start?.afterMinutes ?? 0
        },
        end: {
          beforeMinutes: wt.punchRange?.end?.beforeMinutes ?? 0,
          afterMinutes: wt.punchRange?.end?.afterMinutes ?? 0
        }
      })));
      setLocalWorkTimes(workTimes);
    }
  }, [isOpen, workTimes]);

  if (!isOpen) return null;

  // 获取或创建按钮的 ref
  const getButtonRef = (key: string) => {
    if (!buttonRefs.current[key]) {
      buttonRefs.current[key] = { current: null } as React.RefObject<HTMLButtonElement>;
    }
    return buttonRefs.current[key];
  };

  // 事件处理函数 - 遮罩层交互
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };

  // 事件处理函数 - 内容区域交互
  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  // 将分钟数转换为 HourMinuteCascader 格式
  const minutesToCascaderValue = (minutes: number): string => {
    if (minutes === 0) return '未设置';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins === 0) {
      return `${hours}小时`;
    }
    return `${hours}小时${mins}分钟`;
  };

  // 将 HourMinuteCascader 格式转换为分钟数
  const cascaderValueToMinutes = (value: string): number => {
    if (value === '未设置') return 0;
    
    const hourMatch = value.match(/(\d+)小时/);
    const minuteMatch = value.match(/(\d+)分钟/);
    
    const hours = hourMatch ? parseInt(hourMatch[1]) : 0;
    const minutes = minuteMatch ? parseInt(minuteMatch[1]) : 0;
    
    return hours * 60 + minutes;
  };

  const handleCascaderChange = (
    workTimeIndex: number,
    type: 'start' | 'end',
    position: 'before' | 'after',
    value: string
  ) => {
    const minutes = cascaderValueToMinutes(value);
    const newRanges = [...localRanges];
    if (position === 'before') {
      newRanges[workTimeIndex][type].beforeMinutes = minutes;
    } else {
      newRanges[workTimeIndex][type].afterMinutes = minutes;
    }
    setLocalRanges(newRanges);
  };

  const handleConfirm = () => {
    const updatedWorkTimes = localWorkTimes.map((wt, index) => ({
      ...wt,
      punchRange: localRanges[index]
    }));
    onConfirm(updatedWorkTimes);
    onClose();
  };

  const isNextDay = (startTime: string, endTime: string) => {
    return startTime && endTime && endTime < startTime;
  };

  const handleTimeChange = (time: string, index: number, type: 'start' | 'end') => {
    const newWorkTimes = [...localWorkTimes];
    if (type === 'start') {
      newWorkTimes[index].startTime = time;
    } else {
      newWorkTimes[index].endTime = time;
    }
    setLocalWorkTimes(newWorkTimes);
  };

  const handlePunchToggle = (index: number, type: 'start' | 'end') => {
    const newWorkTimes = [...localWorkTimes];
    const currentValue = type === 'start' ? newWorkTimes[index].startPunch : newWorkTimes[index].endPunch;
    
    // 如果是取消勾选，先显示提示弹窗
    if (currentValue) {
      setPendingUncheck({ index, type });
      setShowUncheckDialog(true);
    } else {
      // 勾选直接执行
      if (type === 'start') {
        newWorkTimes[index].startPunch = true;
      } else {
        newWorkTimes[index].endPunch = true;
      }
      setLocalWorkTimes(newWorkTimes);
    }
  };

  const handleConfirmUncheck = () => {
    if (pendingUncheck) {
      const newWorkTimes = [...localWorkTimes];
      if (pendingUncheck.type === 'start') {
        newWorkTimes[pendingUncheck.index].startPunch = false;
      } else {
        newWorkTimes[pendingUncheck.index].endPunch = false;
      }
      setLocalWorkTimes(newWorkTimes);
    }
    setShowUncheckDialog(false);
    setPendingUncheck(null);
  };

  return (
    <div
      className="fixed inset-0 z-[10002] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', pointerEvents: 'auto' }}
      onMouseDown={handleOverlayInteraction}
      onMouseUp={handleOverlayInteraction}
      onClick={handleOverlayClick}
      onPointerDown={handleOverlayInteraction}
      onPointerUp={handleOverlayInteraction}
      onTouchStart={handleOverlayInteraction}
      onTouchEnd={handleOverlayInteraction}
    >
      <div
        className="bg-white rounded-lg shadow-2xl"
        style={{
          width: '596px',
          maxHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          pointerEvents: 'auto'
        }}
        onClick={handleContentInteraction}
        onMouseDown={handleContentInteraction}
        onMouseUp={handleContentInteraction}
        onPointerDown={handleContentInteraction}
        onPointerUp={handleContentInteraction}
        onTouchStart={handleContentInteraction}
        onTouchEnd={handleContentInteraction}
      >
        {/* 标题 - 固定不滚动 */}
        <div
          style={{
            padding: '24px 24px 16px 24px',
            borderBottom: '1px solid #F0F0F0',
            flexShrink: 0
          }}
        >
          <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#262626' }}>
            打卡时段设置
          </h2>
        </div>

        {/* 内容区域 - 可滚动 */}
        <div 
          style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '16px',
            padding: '16px 24px',
            overflowY: 'auto',
            flex: 1,
            minHeight: 0
          }}
        >
          {workTimes.map((workTime, index) => {
            // 安全检查：确保 localRanges[index] 存在
            if (!localRanges[index]) return null;

            const isStartPunchEnabled = localWorkTimes[index]?.startPunch;
            const isEndPunchEnabled = localWorkTimes[index]?.endPunch;

            // 使用 localWorkTimes 的数据，确保数据一致性
            const currentStartTime = localWorkTimes[index]?.startTime || '';
            const currentEndTime = localWorkTimes[index]?.endTime || '';

            return (
            <div
              key={index}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '5px',
                flexShrink: 0
              }}
            >
              {/* 卡片头部 */}
              <div style={{
                padding: '12px 16px',
                borderBottom: '1px solid #E8E8E8',
                backgroundColor: '#F6F6F6'
              }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#262626' }}>
                  第{index + 1}次上下班
                </div>
              </div>

              {/* 卡片内容 */}
              <div style={{ padding: '16px', backgroundColor: '#F6F6F6' }}>
                {/* 上班时间部分 - 始终显示 */}
                <>
                {/* 上班时间 */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: '12px' 
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: '#717375', minWidth: '70px' }}>上班时间</span>
                    <div
                      style={{
                        fontSize: '14px',
                        color: currentStartTime ? '#262626' : '#BFBFBF',
                        height: '32px',
                        padding: '0 12px',
                        border: '1px solid #D9D9D9',
                        borderRadius: '5px',
                        backgroundColor: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        minWidth: '120px',
                        cursor: 'pointer',
                        opacity: 1
                      }}
                      className="hover:border-[#40A9FF] transition-colors"
                      onClick={(e) => {
                        setCurrentPickerIndex(index);
                        setCurrentPickerType('start');
                        setTimePickerAnchor(e.currentTarget);
                        setShowTimePicker(true);
                      }}
                    >
                      <span>{currentStartTime || '请选择时间'}</span>
                      <Clock style={{ width: '14px', height: '14px', color: '#BFBFBF' }} />
                    </div>
                  </div>
                  {/* 上班打卡勾选框 */}
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: index === 0 ? 'not-allowed' : 'pointer',
                      fontSize: '14px',
                      color: '#262626',
                      userSelect: 'none'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={localWorkTimes[index]?.startPunch || false}
                      onChange={() => handlePunchToggle(index, 'start')}
                      disabled={index === 0}
                      style={{
                        width: '16px',
                        height: '16px',
                        cursor: index === 0 ? 'not-allowed' : 'pointer',
                        accentColor: '#1890FF'
                      }}
                    />
                    <span style={{ color: index === 0 ? '#BFBFBF' : '#262626' }}>打卡</span>
                  </label>
                </div>

                {/* 上班打卡时间范围行 */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: '16px' 
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <span style={{ fontSize: '14px', color: '#717375', minWidth: '70px' }}>打卡时间范围</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                      <span style={{ fontSize: '14px', color: '#262626', fontWeight: 600 }}>上班前</span>
                      <div style={{ flex: 1, maxWidth: '140px' }}>
                        <button
                          ref={getButtonRef(`start-before-${index}`) as React.RefObject<HTMLButtonElement>}
                          className="w-full flex items-center justify-between px-3 py-2 border border-[#D9D9D9] rounded bg-white transition-colors"
                          style={{
                            fontSize: '14px',
                            color: isStartPunchEnabled ? '#262626' : '#BFBFBF',
                            height: '32px',
                            backgroundColor: isStartPunchEnabled ? '#FFFFFF' : '#F5F5F5',
                            cursor: isStartPunchEnabled ? 'pointer' : 'not-allowed',
                            opacity: isStartPunchEnabled ? 1 : 0.6
                          }}
                          disabled={!isStartPunchEnabled}
                          onClick={(e) => {
                            if (isStartPunchEnabled) {
                              e.stopPropagation();
                              const key = `start-before-${index}`;
                              setActiveCascader(activeCascader === key ? null : key);
                            }
                          }}
                        >
                          <span>{minutesToCascaderValue(localRanges[index].start.beforeMinutes)}</span>
                          <svg viewBox="0 0 1024 1024" width="16" height="16" fill="#8C8C8C">
                            <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                          </svg>
                        </button>
                        {activeCascader === `start-before-${index}` && isStartPunchEnabled && (
                          <HourMinuteCascader
                            value={minutesToCascaderValue(localRanges[index].start.beforeMinutes)}
                            onChange={(value) => handleCascaderChange(index, 'start', 'before', value)}
                            onClose={() => setActiveCascader(null)}
                            position={{ top: 0, left: 0 }}
                            buttonRef={getButtonRef(`start-before-${index}`)}
                            zIndex={10003}
                            hideNotSet={false}
                          />
                        )}
                      </div>
                      <svg viewBox="0 0 1024 1024" width="16" height="16" fill="#262626">
                        <path d="M873.1 596.2l-164-208A32 32 0 00684 376h-64.8c-6.7 0-10.4 7.7-6.3 13l144.3 183H152c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h695.9c26.8 0 41.7-30.8 25.2-51.8z"></path>
                      </svg>
                      <span style={{ fontSize: '14px', color: '#262626', fontWeight: 600 }}>上班后</span>
                      <div style={{ flex: 1, maxWidth: '140px' }}>
                        <button
                          ref={getButtonRef(`start-after-${index}`) as React.RefObject<HTMLButtonElement>}
                          className="w-full flex items-center justify-between px-3 py-2 border border-[#D9D9D9] rounded bg-white transition-colors"
                          style={{
                            fontSize: '14px',
                            color: isStartPunchEnabled ? '#262626' : '#BFBFBF',
                            height: '32px',
                            backgroundColor: isStartPunchEnabled ? '#FFFFFF' : '#F5F5F5',
                            cursor: isStartPunchEnabled ? 'pointer' : 'not-allowed',
                            opacity: isStartPunchEnabled ? 1 : 0.6
                          }}
                          disabled={!isStartPunchEnabled}
                          onClick={(e) => {
                            if (isStartPunchEnabled) {
                              e.stopPropagation();
                              const key = `start-after-${index}`;
                              setActiveCascader(activeCascader === key ? null : key);
                            }
                          }}
                        >
                          <span>{minutesToCascaderValue(localRanges[index].start.afterMinutes)}</span>
                          <svg viewBox="0 0 1024 1024" width="16" height="16" fill="#8C8C8C">
                            <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                          </svg>
                        </button>
                        {activeCascader === `start-after-${index}` && isStartPunchEnabled && (
                          <HourMinuteCascader
                            value={minutesToCascaderValue(localRanges[index].start.afterMinutes)}
                            onChange={(value) => handleCascaderChange(index, 'start', 'after', value)}
                            onClose={() => setActiveCascader(null)}
                            position={{ top: 0, left: 0 }}
                            buttonRef={getButtonRef(`start-after-${index}`)}
                            zIndex={10003}
                            hideNotSet={false}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                </>

                {/* 下班时间部分 - 始终显示 */}
                <>
                {/* 下班时间行 */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: '12px' 
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: '#717375', minWidth: '70px' }}>下班时间</span>
                    <div
                      style={{
                        fontSize: '14px',
                        color: currentEndTime ? '#262626' : '#BFBFBF',
                        height: '32px',
                        padding: '0 12px',
                        border: '1px solid #D9D9D9',
                        borderRadius: '5px',
                        backgroundColor: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        minWidth: '120px',
                        cursor: 'pointer',
                        opacity: 1
                      }}
                      className="hover:border-[#40A9FF] transition-colors"
                      onClick={(e) => {
                        setCurrentPickerIndex(index);
                        setCurrentPickerType('end');
                        setTimePickerAnchor(e.currentTarget);
                        setShowTimePicker(true);
                      }}
                    >
                      <span>{currentEndTime || '请选择时间'}</span>
                      <Clock style={{ width: '14px', height: '14px', color: '#BFBFBF' }} />
                    </div>
                    {/* 跨天标签 - 使用 localWorkTimes 数据确保一致性 */}
                    {isNextDay(currentStartTime, currentEndTime) && (
                      <span
                        style={{
                          fontSize: '12px',
                          color: '#F53F48',
                          backgroundColor: '#FFF1F0',
                          padding: '2px 6px',
                          borderRadius: '5px',
                          border: '1px solid #FFA39E'
                        }}
                      >
                        次日
                      </span>
                    )}
                  </div>
                  {/* 下班打卡勾选框 */}
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      color: '#262626',
                      userSelect: 'none'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={localWorkTimes[index]?.endPunch || false}
                      onChange={() => handlePunchToggle(index, 'end')}
                      style={{
                        width: '16px',
                        height: '16px',
                        cursor: 'pointer',
                        accentColor: '#1890FF'
                      }}
                    />
                    <span>打卡</span>
                  </label>
                </div>

                {/* 下班打卡时间范围行 */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <span style={{ fontSize: '14px', color: '#717375', minWidth: '70px' }}>打卡时间范围</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                      <span style={{ fontSize: '14px', color: '#262626', fontWeight: 600 }}>下班前</span>
                      <div style={{ flex: 1, maxWidth: '140px' }}>
                        <button
                          ref={getButtonRef(`end-before-${index}`) as React.RefObject<HTMLButtonElement>}
                          className="w-full flex items-center justify-between px-3 py-2 border border-[#D9D9D9] rounded bg-white transition-colors"
                          style={{
                            fontSize: '14px',
                            color: isEndPunchEnabled ? '#262626' : '#BFBFBF',
                            height: '32px',
                            backgroundColor: isEndPunchEnabled ? '#FFFFFF' : '#F5F5F5',
                            cursor: isEndPunchEnabled ? 'pointer' : 'not-allowed',
                            opacity: isEndPunchEnabled ? 1 : 0.6
                          }}
                          disabled={!isEndPunchEnabled}
                          onClick={(e) => {
                            if (isEndPunchEnabled) {
                              e.stopPropagation();
                              const key = `end-before-${index}`;
                              setActiveCascader(activeCascader === key ? null : key);
                            }
                          }}
                        >
                          <span>{minutesToCascaderValue(localRanges[index].end.beforeMinutes)}</span>
                          <svg viewBox="0 0 1024 1024" width="16" height="16" fill="#8C8C8C">
                            <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                          </svg>
                        </button>
                        {activeCascader === `end-before-${index}` && isEndPunchEnabled && (
                          <HourMinuteCascader
                            value={minutesToCascaderValue(localRanges[index].end.beforeMinutes)}
                            onChange={(value) => handleCascaderChange(index, 'end', 'before', value)}
                            onClose={() => setActiveCascader(null)}
                            position={{ top: 0, left: 0 }}
                            buttonRef={getButtonRef(`end-before-${index}`)}
                            zIndex={10003}
                            hideNotSet={false}
                          />
                        )}
                      </div>
                      <svg viewBox="0 0 1024 1024" width="16" height="16" fill="#262626">
                        <path d="M873.1 596.2l-164-208A32 32 0 00684 376h-64.8c-6.7 0-10.4 7.7-6.3 13l144.3 183H152c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h695.9c26.8 0 41.7-30.8 25.2-51.8z"></path>
                      </svg>
                      <span style={{ fontSize: '14px', color: '#262626', fontWeight: 600 }}>下班后</span>
                      <div style={{ flex: 1, maxWidth: '140px' }}>
                        <button
                          ref={getButtonRef(`end-after-${index}`) as React.RefObject<HTMLButtonElement>}
                          className="w-full flex items-center justify-between px-3 py-2 border border-[#D9D9D9] rounded bg-white transition-colors"
                          style={{
                            fontSize: '14px',
                            color: isEndPunchEnabled ? '#262626' : '#BFBFBF',
                            height: '32px',
                            backgroundColor: isEndPunchEnabled ? '#FFFFFF' : '#F5F5F5',
                            cursor: isEndPunchEnabled ? 'pointer' : 'not-allowed',
                            opacity: isEndPunchEnabled ? 1 : 0.6
                          }}
                          disabled={!isEndPunchEnabled}
                          onClick={(e) => {
                            if (isEndPunchEnabled) {
                              e.stopPropagation();
                              const key = `end-after-${index}`;
                              setActiveCascader(activeCascader === key ? null : key);
                            }
                          }}
                        >
                          <span>{minutesToCascaderValue(localRanges[index].end.afterMinutes)}</span>
                          <svg viewBox="0 0 1024 1024" width="16" height="16" fill="#8C8C8C">
                            <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                          </svg>
                        </button>
                        {activeCascader === `end-after-${index}` && isEndPunchEnabled && (
                          <HourMinuteCascader
                            value={minutesToCascaderValue(localRanges[index].end.afterMinutes)}
                            onChange={(value) => handleCascaderChange(index, 'end', 'after', value)}
                            onClose={() => setActiveCascader(null)}
                            position={{ top: 0, left: 0 }}
                            buttonRef={getButtonRef(`end-after-${index}`)}
                            zIndex={10003}
                            hideNotSet={false}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                </>
              </div>
            </div>
            );
          })}
        </div>

        {/* 底部操作栏 - 固定不滚动 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            padding: '16px 24px 24px 24px',
            borderTop: '1px solid #F0F0F0',
            flexShrink: 0
          }}
        >
          <button
            onClick={onClose}
            className="border border-[#D9D9D9] hover:bg-[#FAFAFA] transition-colors"
            style={{
              height: '32px',
              padding: '0 16px',
              borderRadius: '4px',
              fontSize: '14px',
              color: '#666666',
              backgroundColor: 'transparent'
            }}
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            className="hover:opacity-90 transition-opacity"
            style={{
              height: '32px',
              padding: '0 16px',
              borderRadius: '4px',
              fontSize: '14px',
              color: '#FFFFFF',
              backgroundColor: '#1890FF',
              border: 'none'
            }}
          >
            确定
          </button>
        </div>
      </div>

      {/* 时间选择器 */}
      {showTimePicker && (
        <TimePickerPopover
          isOpen={showTimePicker}
          onClose={() => setShowTimePicker(false)}
          value={
            currentPickerType === 'start'
              ? localWorkTimes[currentPickerIndex]?.startTime || ''
              : localWorkTimes[currentPickerIndex]?.endTime || ''
          }
          onChange={(time) => {
            handleTimeChange(time, currentPickerIndex, currentPickerType);
          }}
          anchorEl={timePickerAnchor}
          zIndex={10005}
        />
      )}

      {/* 取消勾选提示弹窗 */}
      {showUncheckDialog && (
        <div
          className="fixed inset-0 z-[10004] flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', pointerEvents: 'auto' }}
          onClick={(e) => {
            e.stopPropagation();
            setShowUncheckDialog(false);
            setPendingUncheck(null);
          }}
        >
          <div
            className="bg-white rounded-lg shadow-2xl"
            style={{
              width: '416px',
              height: '164px',
              padding: '32px 32px 24px',
              pointerEvents: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 图标和标题 */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '22px',
                height: '22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <svg viewBox="0 0 1024 1024" width="22" height="22" xmlns="http://www.w3.org/2000/svg">
                  <path d="M512 32C246.912 32 32 246.912 32 512c0 265.088 214.912 480 480 480 265.088 0 480-214.912 480-480 0-265.088-214.912-480-480-480z m0 896C282.24 928 96 741.76 96 512S282.24 96 512 96s416 186.24 416 416-186.24 416-416 416z" fill="#1296db"></path>
                  <path d="M512 384a32 32 0 0 0-32 32v352a32 32 0 0 0 64 0V416a32 32 0 0 0-32-32zM464 272a48 48 0 1 0 96 0 48 48 0 1 0-96 0z" fill="#1296db"></path>
                </svg>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#262626', marginBottom: '8px' }}>
                  提示
                </div>
                <div style={{ fontSize: '14px', color: '#595959', lineHeight: '22px' }}>
                  取消勾选后，员工将无法通过该打卡点进行考勤打卡。
                </div>
              </div>
            </div>

            {/* 按钮 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={handleConfirmUncheck}
                className="hover:opacity-90 transition-opacity"
                style={{
                  height: '32px',
                  padding: '0 16px',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#FFFFFF',
                  backgroundColor: '#1890FF',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}