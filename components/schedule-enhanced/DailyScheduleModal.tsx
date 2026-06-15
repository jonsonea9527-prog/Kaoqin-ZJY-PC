import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, Check } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface DailyScheduleModalProps {
  isOpen?: boolean;
  onClose: () => void;
  staffId?: number;
  date?: number;
  triggerElement?: HTMLElement | null;
  availableShifts?: Array<{ name: string; time: string; restTime: string; color: string; backgroundColor: string }>;
  currentShifts?: Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string; time: string; restTime: string }>;
  onConfirm?: (shifts: Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string; time: string; restTime: string }>) => void;
  onCycleConfirm?: (cyclePattern: Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string; time: string; restTime: string }[]>, cycleName: string) => void;
}

interface Shift {
  id: string;
  name: string;
  color: string;
  backgroundColor: string;
  startTime: string;
  endTime: string;
  restTime: string;
}

export function DailyScheduleModal({ isOpen = true, onClose, staffId, date, triggerElement, availableShifts, currentShifts, onConfirm, onCycleConfirm }: DailyScheduleModalProps) {
  const [activeTab, setActiveTab] = useState<'day' | 'cycle'>('day');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedShifts, setSelectedShifts] = useState<string[]>([]);
  const [hoveredShift, setHoveredShift] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [showTooltip, setShowTooltip] = useState(false);
  const [modalPosition, setModalPosition] = useState<{ top?: number; bottom?: number; left: number; showBelow: boolean; alignRight: boolean } | null>(null);
  const shiftButtonRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null);

  // 计算弹窗位置
  useEffect(() => {
    if (triggerElement && isOpen) {
      const triggerRect = triggerElement.getBoundingClientRect();
      const modalHeight = 1040; // 高度翻倍：520 * 2
      const modalWidth = 600;
      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;
      const spaceBelow = viewportHeight - triggerRect.bottom;
      const spaceAbove = triggerRect.top;

      // 判断显示在下方还是上方
      const showBelow = spaceBelow >= modalHeight || spaceBelow > spaceAbove;

      // 判断左对齐还是右对齐
      const spaceRight = viewportWidth - triggerRect.left;
      const alignRight = spaceRight < modalWidth && triggerRect.right - modalWidth > 0;
      
      // 计算水平位置
      let leftPosition: number;
      if (alignRight) {
        // 右对齐：弹窗右边缘与触发元素右边缘对齐
        leftPosition = triggerRect.right - modalWidth;
      } else {
        // 左对齐：弹窗左边缘与触发元素左边缘对齐
        leftPosition = triggerRect.left;
      }
      
      // 确保弹窗不超出视口
      leftPosition = Math.max(10, Math.min(leftPosition, viewportWidth - modalWidth - 10));

      setModalPosition({
        top: showBelow ? triggerRect.bottom + 8 : undefined,
        bottom: !showBelow ? viewportHeight - triggerRect.top + 8 : undefined,
        left: leftPosition,
        showBelow,
        alignRight,
      });
    }
  }, [triggerElement, isOpen]);

  // 班次数据 - 从props传入或使用默认数据
  const shifts: Shift[] = availableShifts ? availableShifts.map((shift, index) => {
    // 解析时间字符串 (格式: "09:00-18:00" 或 "22:00-次日06:00")
    const timeParts = shift.time.split('-');
    const startTime = timeParts[0] || '';
    const endTime = timeParts[1]?.replace('次日', '') || '';
    
    return {
      id: shift.name.startsWith('休息') ? `rest-${index}` : `shift-${index}`,
      name: shift.name,
      color: shift.color,
      backgroundColor: shift.backgroundColor,
      startTime: startTime,
      endTime: endTime,
      restTime: shift.restTime || '--',
    };
  }) : [
    {
      id: 'rest',
      name: '休息',
      color: '#666666',
      backgroundColor: '#E9EBED',
      startTime: '',
      endTime: '',
      restTime: '',
    },
    {
      id: 'morning-911',
      name: '上午911',
      color: '#0068FB',
      backgroundColor: '#E5F0FF',
      startTime: '09:00',
      endTime: '11:00',
      restTime: '',
    },
    {
      id: 'noon-1214',
      name: '中午1214',
      color: '#00B853',
      backgroundColor: '#E0F7EA',
      startTime: '12:00',
      endTime: '14:00',
      restTime: '',
    },
    {
      id: 'afternoon-1418',
      name: '下午1418',
      color: '#FD892C',
      backgroundColor: '#FFF1E5',
      startTime: '14:00',
      endTime: '18:00',
      restTime: '',
    },
    {
      id: 'evening-2022',
      name: '晚上2022',
      color: '#C054FF',
      backgroundColor: '#F6E6FF',
      startTime: '20:00',
      endTime: '22:00',
      restTime: '',
    },
  ];

  // 初始化选中的班次（根据currentShifts）
  useEffect(() => {
    if (currentShifts && currentShifts.length > 0) {
      // 根据班次名称匹配shift id
      const matchedIds: string[] = [];
      currentShifts.forEach((currentShift) => {
        // 在shifts数组中查找匹配的班次
        const matchedShift = shifts.find(s => s.name === currentShift.shiftName);
        if (matchedShift) {
          matchedIds.push(matchedShift.id);
        }
      });
      setSelectedShifts(matchedIds);
    } else {
      setSelectedShifts([]);
    }
  }, [currentShifts]);

  // 按周期排班的班次数据
  const cycleSchedules = (() => {
    // Build cycle patterns from available shifts
    const nonRestShifts = shifts.filter(s => !s.id.startsWith('rest'));
    const restShift = shifts.find(s => s.id.startsWith('rest'));
    
    // 3天循环：取前2个非休息班次 + 休息
    const cycle3Pattern: Shift[][] = [];
    if (nonRestShifts.length >= 1 && restShift) {
      for (let i = 0; i < 3; i++) {
        if (i < Math.min(2, nonRestShifts.length)) {
          cycle3Pattern.push([nonRestShifts[i]]);
        } else {
          cycle3Pattern.push([restShift]);
        }
      }
    } else if (nonRestShifts.length >= 1) {
      // No rest shift, just cycle through available shifts
      for (let i = 0; i < 3; i++) {
        cycle3Pattern.push([nonRestShifts[i % nonRestShifts.length]]);
      }
    }
    
    // 5天循环：取非休息班次填充前4天 + 第5天休息
    const cycle5Pattern: Shift[][] = [];
    if (nonRestShifts.length >= 1) {
      for (let i = 0; i < 5; i++) {
        if (i < 4) {
          cycle5Pattern.push([nonRestShifts[i % nonRestShifts.length]]);
        } else {
          cycle5Pattern.push([restShift || nonRestShifts[0]]);
        }
      }
    }
    
    const result: Array<{ id: string; name: string; days: number; pattern: Shift[][] }> = [];
    if (cycle3Pattern.length > 0) {
      result.push({ id: '3day-cycle', name: '3天循环', days: 3, pattern: cycle3Pattern });
    }
    if (cycle5Pattern.length > 0) {
      result.push({ id: '5day-cycle', name: '5天循环', days: 5, pattern: cycle5Pattern });
    }
    return result;
  })();

  // 过滤周期排班（搜索）
  const filteredCycleSchedules = cycleSchedules.filter(cycle =>
    cycle.name.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  // 过滤班次
  const filteredShifts = shifts.filter(shift =>
    shift.name.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  // 处理鼠标悬停
  const handleMouseEnter = (shiftId: string) => {
    // 清除隐藏定时器
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }

    // 设置显示定时器
    hoverTimeoutRef.current = setTimeout(() => {
      const button = shiftButtonRefs.current[shiftId];
      if (button) {
        const rect = button.getBoundingClientRect();
        setTooltipPosition({
          top: rect.top + window.scrollY - 10,
          left: rect.left + window.scrollX + rect.width / 2,
        });
        setHoveredShift(shiftId);
        setShowTooltip(true);
      }
    }, 500);
  };

  // 处理鼠标离开
  const handleMouseLeave = () => {
    // 清除显示定时器
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }

    // 设置隐藏定时器
    hideTimeoutRef.current = setTimeout(() => {
      setShowTooltip(false);
      setHoveredShift(null);
    }, 300);
  };

  // 点击班次按钮
  const handleShiftClick = (shiftId: string) => {
    if (shiftId.startsWith('rest')) {
      // 点击"休息"：如果已选中则取消，否则清空所有其他选择只选休息
      if (selectedShifts.includes(shiftId)) {
        setSelectedShifts([]);
      } else {
        setSelectedShifts([shiftId]);
      }
    } else {
      // 点击其他按钮：先移除所有"休息"班次，然后切换当前按钮的选中状态
      const withoutRest = selectedShifts.filter(id => !id.startsWith('rest'));
      if (withoutRest.includes(shiftId)) {
        setSelectedShifts(withoutRest.filter(id => id !== shiftId));
      } else {
        setSelectedShifts([...withoutRest, shiftId]);
      }
    }
  };

  // 清空选择
  const handleClear = () => {
    setSelectedShifts([]);
    // 清空排班数据：调用onConfirm并传递空数组
    if (onConfirm) {
      onConfirm([]);
    }
    onClose();
  };

  // 确定
  const handleConfirm = () => {
    if (activeTab === 'cycle' && selectedCycleId) {
      // 周期排班确认
      const selectedCycle = cycleSchedules.find(c => c.id === selectedCycleId);
      if (selectedCycle && onCycleConfirm) {
        const cyclePattern = selectedCycle.pattern.map(dayShifts =>
          dayShifts.map(s => ({
            shiftId: s.id,
            shiftName: s.name,
            color: s.color,
            backgroundColor: s.backgroundColor,
            time: s.startTime && s.endTime ? `${s.startTime}-${s.endTime}` : '',
            restTime: s.restTime || '',
          }))
        );
        onCycleConfirm(cyclePattern, selectedCycle.name);
      }
      onClose();
      return;
    }
    // 合并所有班次数据
    const allShifts = [...shifts];
    const selectedShiftData = allShifts.filter(s => selectedShifts.includes(s.id)).map(s => ({
      shiftId: s.id,
      shiftName: s.name,
      color: s.color,
      backgroundColor: s.backgroundColor,
      time: s.startTime && s.endTime ? `${s.startTime}-${s.endTime}` : '',
      restTime: s.restTime || '',
    }));
    if (onConfirm) {
      onConfirm(selectedShiftData);
    }
    onClose();
  };

  // 清理定时器
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, []);

  // 获取悬停的班次信息
  const hoveredShiftData = shifts.find(s => s.id === hoveredShift);

  if (!isOpen || !modalPosition) return null;

  const modalContent = (
    <>
      {/* 背景遮罩 */}
      <div
        className="fixed inset-0 bg-[rgba(255,255,255,0)] z-[1000]"
        onClick={onClose}
      />
      
      {/* 弹窗容器 */}
      <div
        ref={modalRef}
        className="fixed bg-white shadow-2xl w-[600px] flex flex-col animate-modal-in z-[1001]"
        style={{
          top: modalPosition.top !== undefined ? `${modalPosition.top}px` : 'auto',
          bottom: modalPosition.bottom !== undefined ? `${modalPosition.bottom}px` : 'auto',
          left: `${modalPosition.left}px`,
          minHeight: '400px',
          maxHeight: '90vh',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-200 relative">
          {/* 选项卡 */}
          <div className="flex items-center gap-8">
            <button
              className={`pb-2 text-base relative ${
                activeTab === 'day'
                  ? 'text-gray-900 font-medium'
                  : 'text-gray-600 font-normal'
              }`}
              onClick={() => setActiveTab('day')}
            >
              按天排班
              {activeTab === 'day' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
              )}
            </button>
            <button
              className={`pb-2 text-base relative ${
                activeTab === 'cycle'
                  ? 'text-gray-900 font-medium'
                  : 'text-gray-600 font-normal'
              }`}
              onClick={() => setActiveTab('cycle')}
            >
              按周期排班
              {activeTab === 'cycle' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
              )}
            </button>
          </div>

          {/* 搜索框 */}
          <div className="absolute right-6 top-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="请输入关键字"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 w-[200px]"
              />
            </div>
          </div>
        </div>

        {/* 次按钮区 */}
        <div className="px-6 py-6 flex-1 overflow-y-auto" style={{ maxHeight: '1280px' }}>
          {activeTab === 'day' ? (
            filteredShifts.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {filteredShifts.map((shift) => {
                  const isSelected = selectedShifts.includes(shift.id);
                  
                  // 选中后的背景色：休息用灰色，其他用原色
                  const selectedBackgroundColor = shift.id.startsWith('rest') ? '#737577' : shift.color;
                  
                  return (
                    <button
                      key={shift.id}
                      ref={(el) => (shiftButtonRefs.current[shift.id] = el)}
                      onClick={() => handleShiftClick(shift.id)}
                      onMouseEnter={() => handleMouseEnter(shift.id)}
                      onMouseLeave={handleMouseLeave}
                      className="h-9 min-w-[100px] px-4 text-sm transition-all relative"
                      style={{
                        backgroundColor: isSelected ? selectedBackgroundColor : shift.backgroundColor,
                        color: isSelected ? '#FFFFFF' : shift.color,
                        borderRadius: '5px',
                      }}
                    >
                      {shift.name}
                      {/* 选中状态的蓝色对勾 */}
                      {isSelected && (
                        <div 
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: '#1890FF' }}
                        >
                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">未找到相关班次</div>
            )
          ) : (
            filteredCycleSchedules.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  {filteredCycleSchedules.map((cycle) => {
                    const isSelected = selectedCycleId === cycle.id;
                    
                    return (
                      <button
                        key={cycle.id}
                        onClick={() => setSelectedCycleId(isSelected ? null : cycle.id)}
                        className="h-9 min-w-[100px] px-4 text-sm transition-all relative"
                        style={{
                          backgroundColor: isSelected ? '#1890FF' : '#E5F0FF',
                          color: isSelected ? '#FFFFFF' : '#0068FB',
                          borderRadius: '5px',
                        }}
                      >
                        {cycle.name}
                        {/* 选中状态的蓝色对勾 */}
                        {isSelected && (
                          <div 
                            className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: '#1890FF' }}
                          >
                            <Check className="w-3 h-3 text-white" strokeWidth={3} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">未找到相关周期排班</div>
            )
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="px-6 pb-6 pt-6 border-t border-gray-200 flex justify-end gap-2">
          <button
            onClick={handleClear}
            className="h-8 px-4 border border-gray-300 text-gray-600 rounded text-sm hover:bg-gray-50 transition-colors"
          >
            清空
          </button>
          <button
            onClick={handleConfirm}
            className="h-8 px-4 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
          >
            确定
          </button>
        </div>
      </div>

      {/* 悬浮提示框 */}
      {showTooltip && hoveredShiftData && (
        <div
          className="fixed z-[1100] transition-opacity duration-200"
          style={{
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left}px`,
            transform: 'translate(-50%, -100%)',
          }}
          onMouseEnter={() => {
            if (hideTimeoutRef.current) {
              clearTimeout(hideTimeoutRef.current);
              hideTimeoutRef.current = null;
            }
          }}
          onMouseLeave={handleMouseLeave}
        >
          <div
            className="relative px-4 py-3 rounded-md text-white text-sm shadow-lg"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)', maxWidth: '300px' }}
          >
            <div className="space-y-1">
              <div className="font-medium">班次名称：{hoveredShiftData.name}</div>
              <div className="text-[13px]">
                班次时间：{hoveredShiftData.startTime && hoveredShiftData.endTime ? `${hoveredShiftData.startTime}-${hoveredShiftData.endTime}` : '--'}
              </div>
              <div className="text-[13px]">休息时间：{hoveredShiftData.restTime}</div>
            </div>
            {/* 箭头 */}
            <div
              className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-3 h-3 rotate-45"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
            />
          </div>
        </div>
      )}
    </>
  );

  return createPortal(modalContent, document.body);
}