import { SecondarySheet } from '../shared/SecondarySheet';
import { useState, useRef, useEffect } from 'react';
import { Switch } from '../../ui/switch';
import { Trash2 } from 'lucide-react';
import { createPortal } from 'react-dom';

interface MoreRulesSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  showBackButton?: boolean;
}

type OvertimeUnit = 'hour' | 'day';
type RoundingRule = 'none' | 'floor' | 'ceil' | 'round';
type WarningPeriod = 'daily' | 'weekly' | 'monthly';

interface WarningRule {
  id: string;
  period: WarningPeriod;
  hours: number;
}

interface MaxOvertimeRule {
  id: string;
  period: WarningPeriod;
  hours: number;
}

export function MoreRulesSheet({ isOpen, onClose, onBack, showBackButton = false }: MoreRulesSheetProps) {
  const [activeTab, setActiveTab] = useState<'common' | 'advanced'>('common');
  const [overtimeUnit, setOvertimeUnit] = useState<OvertimeUnit>('hour');
  const [roundingRule, setRoundingRule] = useState<RoundingRule>('none');
  const [roundingUnit, setRoundingUnit] = useState(0.5);
  const [isRoundingUnitOpen, setIsRoundingUnitOpen] = useState(false);
  const [dailyHours, setDailyHours] = useState(8);
  const [dailyMinutes, setDailyMinutes] = useState(0);
  const [isDailyTimeOpen, setIsDailyTimeOpen] = useState(false);
  const [selectedHour, setSelectedHour] = useState(8);
  const [warningRules, setWarningRules] = useState<WarningRule[]>([
    { id: '1', period: 'daily', hours: 8 }
  ]);
  const [isWarningRuleMenuOpen, setIsWarningRuleMenuOpen] = useState(false);
  const [openWarningDropdowns, setOpenWarningDropdowns] = useState<Record<string, boolean>>({});
  const [maxOvertimeRules, setMaxOvertimeRules] = useState<MaxOvertimeRule[]>([
    { id: '1', period: 'monthly', hours: 80 }
  ]);
  const [isMaxOvertimeMenuOpen, setIsMaxOvertimeMenuOpen] = useState(false);
  const [openMaxOvertimeDropdowns, setOpenMaxOvertimeDropdowns] = useState<Record<string, boolean>>({});
  const [requireClockIn, setRequireClockIn] = useState(false);
  const [clockInBefore, setClockInBefore] = useState(1);
  const [clockInAfter, setClockInAfter] = useState(1);
  const [clockInBeforeMinutes, setClockInBeforeMinutes] = useState(0);
  const [clockInAfterMinutes, setClockInAfterMinutes] = useState(0);
  const [isClockInBeforeOpen, setIsClockInBeforeOpen] = useState(false);
  const [isClockInAfterOpen, setIsClockInAfterOpen] = useState(false);
  const [selectedClockInBeforeHour, setSelectedClockInBeforeHour] = useState(1);
  const [selectedClockInAfterHour, setSelectedClockInAfterHour] = useState(1);
  const [clockInBeforeDropdownPosition, setClockInBeforeDropdownPosition] = useState<'bottom' | 'top'>('bottom');
  const [clockInAfterDropdownPosition, setClockInAfterDropdownPosition] = useState<'bottom' | 'top'>('bottom');
  const [showClockInTooltip, setShowClockInTooltip] = useState(false);
  const [showTimeRangeTooltip, setShowTimeRangeTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [timeRangeTooltipPosition, setTimeRangeTooltipPosition] = useState({ top: 0, left: 0 });
  const tooltipIconRef = useRef<SVGSVGElement>(null);
  const timeRangeTooltipIconRef = useRef<SVGSVGElement>(null);
  const tooltipTimerRef = useRef<NodeJS.Timeout | null>(null);
  const timeRangeTooltipTimerRef = useRef<NodeJS.Timeout | null>(null);

  const addWarningRule = (period: WarningPeriod) => {
    const newRule: WarningRule = {
      id: Date.now().toString(),
      period: period,
      hours: period === 'daily' ? 8 : period === 'weekly' ? 40 : 80
    };
    setWarningRules([...warningRules, newRule]);
    setIsWarningRuleMenuOpen(false);
  };

  const removeWarningRule = (id: string) => {
    setWarningRules(warningRules.filter(rule => rule.id !== id));
  };

  const updateWarningRule = (id: string, field: 'period' | 'hours', value: any) => {
    setWarningRules(warningRules.map(rule => 
      rule.id === id ? { ...rule, [field]: value } : rule
    ));
  };

  const addMaxOvertimeRule = (period: WarningPeriod) => {
    const newRule: MaxOvertimeRule = {
      id: Date.now().toString(),
      period: period,
      hours: period === 'daily' ? 24 : period === 'weekly' ? 168 : 720
    };
    setMaxOvertimeRules([...maxOvertimeRules, newRule]);
    setIsMaxOvertimeMenuOpen(false);
  };

  const removeMaxOvertimeRule = (id: string) => {
    setMaxOvertimeRules(maxOvertimeRules.filter(rule => rule.id !== id));
  };

  const updateMaxOvertimeRule = (id: string, field: 'period' | 'hours', value: any) => {
    setMaxOvertimeRules(maxOvertimeRules.map(rule => 
      rule.id === id ? { ...rule, [field]: value } : rule
    ));
  };

  const getPeriodText = (period: WarningPeriod) => {
    const map = { daily: '每天', weekly: '每周', monthly: '每月' };
    return map[period];
  };

  // 更新提示框位置
  useEffect(() => {
    if (showClockInTooltip && tooltipIconRef.current) {
      const rect = tooltipIconRef.current.getBoundingClientRect();
      const tooltipWidth = 400;
      const viewportWidth = window.innerWidth;
      const sidebarRight = viewportWidth; // 侧边栏贴右侧
      const sidebarLeft = viewportWidth - 600; // 侧边栏宽度600px
      
      // 计算图标中心位置
      const iconCenter = rect.left + rect.width / 2;
      
      // 提示框居中对齐图标
      let left = iconCenter - tooltipWidth / 2;
      
      // 确保提示框不超出侧边栏左边界
      if (left < sidebarLeft + 20) {
        left = sidebarLeft + 20;
      }
      // 确保提示框不超出侧边栏右边界
      if (left + tooltipWidth > sidebarRight - 20) {
        left = sidebarRight - tooltipWidth - 20;
      }
      
      setTooltipPosition({
        top: rect.bottom + 4, // 图标下方4px，紧贴图标
        left: left
      });
    }
  }, [showClockInTooltip]);

  useEffect(() => {
    if (showTimeRangeTooltip && timeRangeTooltipIconRef.current) {
      const rect = timeRangeTooltipIconRef.current.getBoundingClientRect();
      const tooltipWidth = 400;
      const viewportWidth = window.innerWidth;
      const sidebarRight = viewportWidth; // 侧边栏贴右侧
      const sidebarLeft = viewportWidth - 600; // 侧边栏宽度600px
      
      // 计算图标中心位置
      const iconCenter = rect.left + rect.width / 2;
      
      // 提示框居中对齐图标
      let left = iconCenter - tooltipWidth / 2;
      
      // 确保提示框不超出侧边栏左边界
      if (left < sidebarLeft + 20) {
        left = sidebarLeft + 20;
      }
      // 确保提示框不超出侧边栏右边界
      if (left + tooltipWidth > sidebarRight - 20) {
        left = sidebarRight - tooltipWidth - 20;
      }
      
      setTimeRangeTooltipPosition({
        top: rect.bottom + 4, // 图标下方4px，紧贴图标
        left: left
      });
    }
  }, [showTimeRangeTooltip]);

  return (
    <>
      {/* 悬浮提示框 - 使用Portal渲染到body */}
      {showClockInTooltip && createPortal(
        <div 
          className="fixed bg-white rounded shadow-lg border border-gray-200 p-3"
          style={{ 
            top: `${tooltipPosition.top}px`, 
            left: `${tooltipPosition.left}px`,
            zIndex: 9999,
            width: '400px'
          }}
          onMouseEnter={() => {
            // 清除定时器，保持显示
            if (tooltipTimerRef.current) {
              clearTimeout(tooltipTimerRef.current);
              tooltipTimerRef.current = null;
            }
            setShowClockInTooltip(true);
          }}
          onMouseLeave={() => {
            // 设置0.3秒后隐藏
            tooltipTimerRef.current = setTimeout(() => {
              setShowClockInTooltip(false);
            }, 300);
          }}
        >
          {/* 黑色文案 */}
          <p className="text-sm text-gray-900 mb-2">
            该设置仅对"在审批的时段内，按打卡时长计算加班"有效，加班申请单通过后会生成加班开始，加班结束两个卡点。加班开始，结束打卡不记录迟到早退，仅记录缺卡，用户如果忘打卡，还可以进行补卡
          </p>
          
          {/* 灰色文案 */}
          <p className="text-sm text-gray-500 mb-2">
            例如：班次时间是9:00-18:00，加班申请时间是19:00-21:00，则用户需要打18点的下班卡，19点的加班开始卡和21点的加班结束卡
          </p>
          
          {/* 蓝色链接 */}
          <a 
            href="https://alidocs.dingtalk.com/i/p/nb9XJNVPvx2eDXyA/docs/em7AML0b9lBV25G00XL4WnNyqOD6vwro?dontjump=true" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            查看更多
          </a>
        </div>,
        document.body
      )}

      {showTimeRangeTooltip && createPortal(
        <div 
          className="fixed bg-white rounded shadow-lg border border-gray-200 p-3"
          style={{ 
            top: `${timeRangeTooltipPosition.top}px`, 
            left: `${timeRangeTooltipPosition.left}px`,
            zIndex: 9999,
            width: '400px'
          }}
          onMouseEnter={() => {
            // 清除定时器，保持显示
            if (timeRangeTooltipTimerRef.current) {
              clearTimeout(timeRangeTooltipTimerRef.current);
              timeRangeTooltipTimerRef.current = null;
            }
            setShowTimeRangeTooltip(true);
          }}
          onMouseLeave={() => {
            // 设置0.3秒后隐藏
            timeRangeTooltipTimerRef.current = setTimeout(() => {
              setShowTimeRangeTooltip(false);
            }, 300);
          }}
        >
          {/* 黑色文案 */}
          <p className="text-sm text-gray-900">
            在打卡时间范围内，加班开始卡以最早一次打卡为准，加班结束卡以最晚一次打卡时间为准
          </p>
        </div>,
        document.body
      )}

      <SecondarySheet
        open={isOpen}
        onOpenChange={onClose}
        title="更多规则设置"
        showBackButton={showBackButton}
        onBack={onBack}
        onConfirm={() => {
          // 确定逻辑待定
          onClose();
        }}
      >
      {/* Tab切换 */}
      <div className="w-[545px] h-8 flex p-0.5 mb-3 rounded" style={{ backgroundColor: '#EAECED' }}>
        <div 
          className={`w-[270.5px] h-7 flex items-center justify-center cursor-pointer rounded transition-all ${
            activeTab === 'common' 
              ? 'bg-white font-bold text-gray-900' 
              : 'bg-transparent text-gray-600 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('common')}
        >
          通用规则
        </div>
        <div 
          className={`w-[270.5px] h-7 flex items-center justify-center cursor-pointer rounded transition-all ${
            activeTab === 'advanced' 
              ? 'bg-white font-bold text-gray-900' 
              : 'bg-transparent text-gray-600 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('advanced')}
        >
          <span>高级规则</span>
          <span className="ml-2 text-xs text-blue-600 border border-blue-600 px-1.5 py-0.5 rounded">付费</span>
        </div>
      </div>

      {/* 通用规则内容 */}
      {activeTab === 'common' && (
        <div>
          {/* 加班时长单位 */}
          <div className="mb-5">
            <label className="block text-sm text-gray-900 mb-2">加班时长单位：</label>
            <select 
              value={overtimeUnit}
              onChange={(e) => setOvertimeUnit(e.target.value as OvertimeUnit)}
              className="w-[120px] h-8 px-3 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="hour">小时</option>
              <option value="day">天</option>
            </select>
          </div>

          {/* 加班时长取整规则 */}
          <div className="mb-5">
            <label className="block text-sm text-gray-900 mb-2">加班时长取整规则：</label>
            <div className="space-y-2">
              {[
                { value: 'none', label: '不取整' },
                { value: 'floor', label: '向下取整' },
                { value: 'ceil', label: '向上取整' },
                { value: 'round', label: '四舍五入' }
              ].map((option) => (
                <div key={option.value}>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="roundingRule"
                      value={option.value}
                      checked={roundingRule === option.value}
                      onChange={(e) => setRoundingRule(e.target.value as RoundingRule)}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-900">{option.label}</span>
                  </label>

                  {/* 配置区域卡片 - 仅在当前选项选中且不是"不取整"时显示 */}
                  {roundingRule === option.value && option.value !== 'none' && (
                    <>
                      <div className="w-[521px] h-[58px] flex items-center px-3 mt-2 ml-6 rounded-[5px] border border-gray-300" style={{ backgroundColor: '#F1F2F3' }}>
                        {/* 一行展示：按 + 下拉框 + 小时 + 规则说明 */}
                        <span className="text-sm text-gray-900 whitespace-nowrap">按</span>
                        
                        {/* 自定义下拉框 */}
                        <div className="relative mx-1.5">
                          <button
                            type="button"
                            onClick={() => setIsRoundingUnitOpen(!isRoundingUnitOpen)}
                            className="w-[75px] h-8 px-2 pr-7 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white flex items-center justify-between text-left"
                          >
                            <span className="text-gray-900">{roundingUnit}</span>
                            <svg 
                              width="12" 
                              height="8" 
                              viewBox="0 0 12 8" 
                              fill="none" 
                              xmlns="http://www.w3.org/2000/svg"
                              className="absolute right-2 pointer-events-none"
                              style={{ top: '50%', transform: 'translateY(-50%)' }}
                            >
                              <path d="M1 1L6 6L11 1" stroke="#999999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </button>
                          
                          {/* 下拉列表 - 精确256px高度 */}
                          {isRoundingUnitOpen && (
                            <>
                              {/* 点击外部关闭 */}
                              <div 
                                className="fixed inset-0 z-10"
                                onClick={() => setIsRoundingUnitOpen(false)}
                              />
                              
                              {/* 下拉选项列表 */}
                              <div 
                                className="absolute left-0 top-full mt-1 w-[75px] bg-white border border-gray-300 rounded shadow-lg z-20 overflow-y-auto"
                                style={{ maxHeight: '256px' }}
                              >
                                <div
                                  onClick={() => {
                                    setRoundingUnit(0.25);
                                    setIsRoundingUnitOpen(false);
                                  }}
                                  className={`px-2 py-1.5 text-sm cursor-pointer hover:bg-gray-100 ${
                                    roundingUnit === 0.25 ? 'bg-blue-50 text-blue-600' : 'text-gray-900'
                                  }`}
                                >
                                  0.25
                                </div>
                                <div
                                  onClick={() => {
                                    setRoundingUnit(0.5);
                                    setIsRoundingUnitOpen(false);
                                  }}
                                  className={`px-2 py-1.5 text-sm cursor-pointer hover:bg-gray-100 ${
                                    roundingUnit === 0.5 ? 'bg-blue-50 text-blue-600' : 'text-gray-900'
                                  }`}
                                >
                                  0.5
                                </div>
                                {Array.from({ length: 24 }, (_, i) => {
                                  const value = i / 2 + 1;
                                  return (
                                    <div
                                      key={value}
                                      onClick={() => {
                                        setRoundingUnit(value);
                                        setIsRoundingUnitOpen(false);
                                      }}
                                      className={`px-2 py-1.5 text-sm cursor-pointer hover:bg-gray-100 ${
                                        roundingUnit === value ? 'bg-blue-50 text-blue-600' : 'text-gray-900'
                                      }`}
                                    >
                                      {value}
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}
                        </div>
                        
                        <span className="text-sm text-gray-900 whitespace-nowrap mr-1.5">小时为最小递增时长，</span>
                        <span className="text-sm text-gray-900 whitespace-nowrap">
                          {roundingRule === 'floor' && `不足${roundingUnit}小时的部分不计入`}
                          {roundingRule === 'ceil' && `不足${roundingUnit}小时的部分按${roundingUnit}小时计算`}
                          {roundingRule === 'round' && `不足${roundingUnit}小时的部分四舍五入`}
                        </span>
                      </div>

                      {/* 示例说明 - 卡片外部下方 */}
                      <div className="text-sm text-gray-500 mt-1 ml-6">
                        {roundingRule === 'floor' && `示例加班${(roundingUnit * 1.6).toFixed(1)}小时，计为${roundingUnit}小时`}
                        {roundingRule === 'ceil' && `示例：加班${(roundingUnit * 1.2).toFixed(1)}小时，计为${(roundingUnit * 2).toFixed(1)}小时`}
                        {roundingRule === 'round' && `示例：加班${(roundingUnit * 1.6).toFixed(1)}小时，计为${(roundingUnit * 2).toFixed(1)}小时`}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 日折算时长 */}
          <div className="mb-5">
            <label className="block text-sm text-gray-900 mb-2">日折算时长：</label>
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsDailyTimeOpen(!isDailyTimeOpen)}
                  className="w-[150px] h-8 px-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white flex items-center justify-between text-left"
                >
                  <span className="text-gray-900 whitespace-nowrap">{dailyHours}小时{dailyMinutes > 0 ? `${dailyMinutes}分钟` : ''}</span>
                  <svg 
                    width="12" 
                    height="8" 
                    viewBox="0 0 12 8" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                    className="pointer-events-none flex-shrink-0 ml-1"
                  >
                    <path d="M1 1L6 6L11 1" stroke="#999999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                
                {/* 双列下拉面板 */}
                {isDailyTimeOpen && (
                  <>
                    {/* 点击外部关闭 */}
                    <div 
                      className="fixed inset-0 z-10"
                      onClick={() => setIsDailyTimeOpen(false)}
                    />
                    
                    {/* 双列面板容器 */}
                    <div 
                      className="absolute left-0 top-full mt-1 bg-white border border-gray-300 rounded shadow-lg z-20 flex"
                      style={{ height: '198px' }}
                    >
                      {/* 左列 - 小时列表 */}
                      <div className="w-[120px] border-r border-gray-200 overflow-y-auto">
                        {Array.from({ length: 25 }, (_, i) => {
                          const hourValue = i;
                          const isSelected = selectedHour === hourValue;
                          return (
                            <div
                              key={hourValue}
                              onMouseEnter={() => setSelectedHour(hourValue)}
                              className={`px-3 py-2 text-sm cursor-pointer flex items-center justify-between ${
                                isSelected ? 'bg-gray-100' : 'hover:bg-gray-50'
                              }`}
                            >
                              <span className="text-gray-900">{hourValue}小时</span>
                              <svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M1 1L5 5L1 9" stroke="#999999" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </div>
                          );
                        })}
                      </div>
                      
                      {/* 右列 - 分钟列表 */}
                      <div className="w-[120px] overflow-y-auto">
                        {selectedHour === 0 ? (
                          // 当小时为0时：1分钟、5分钟、10分钟、20分钟、30分钟、40分钟、50分钟
                          [1, 5, 10, 20, 30, 40, 50].map((minuteValue) => (
                            <div
                              key={minuteValue}
                              onClick={() => {
                                setDailyHours(selectedHour);
                                setDailyMinutes(minuteValue);
                                setIsDailyTimeOpen(false);
                              }}
                              className={`px-3 py-2 text-sm cursor-pointer ${
                                dailyHours === selectedHour && dailyMinutes === minuteValue 
                                  ? 'bg-blue-50 text-blue-600' 
                                  : 'text-gray-900 hover:bg-gray-100'
                              }`}
                            >
                              {minuteValue}分钟
                            </div>
                          ))
                        ) : selectedHour === 24 ? (
                          // 当小时为24时：只有0分钟
                          <div
                            onClick={() => {
                              setDailyHours(selectedHour);
                              setDailyMinutes(0);
                              setIsDailyTimeOpen(false);
                            }}
                            className={`px-3 py-2 text-sm cursor-pointer ${
                              dailyHours === selectedHour && dailyMinutes === 0 
                                ? 'bg-blue-50 text-blue-600' 
                                : 'text-gray-900 hover:bg-gray-100'
                            }`}
                          >
                            0分钟
                          </div>
                        ) : (
                          // 当小时在1-23之间：0分钟、10分钟、20分钟、30分钟、40分钟、50分钟
                          <>
                            <div
                              onClick={() => {
                                setDailyHours(selectedHour);
                                setDailyMinutes(0);
                                setIsDailyTimeOpen(false);
                              }}
                              className={`px-3 py-2 text-sm cursor-pointer ${
                                dailyHours === selectedHour && dailyMinutes === 0 
                                  ? 'bg-blue-50 text-blue-600' 
                                  : 'text-gray-900 hover:bg-gray-100'
                              }`}
                            >
                              0分钟
                            </div>
                            
                            {[10, 20, 30, 40, 50].map((minuteValue) => (
                              <div
                                key={minuteValue}
                                onClick={() => {
                                  setDailyHours(selectedHour);
                                  setDailyMinutes(minuteValue);
                                  setIsDailyTimeOpen(false);
                                }}
                                className={`px-3 py-2 text-sm cursor-pointer ${
                                  dailyHours === selectedHour && dailyMinutes === minuteValue 
                                    ? 'bg-blue-50 text-blue-600' 
                                    : 'text-gray-900 hover:bg-gray-100'
                                }`}
                              >
                                {minuteValue}分钟
                              </div>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
              <span className="text-sm text-gray-500">=1天</span>
            </div>
          </div>

          {/* 风险预警 */}
          <div className="mb-5">
            <label className="block text-sm text-gray-900 mb-2">
              风险预警<span className="text-gray-400 text-sm ml-1">（发送预警信息给审批人或者直接主管）：</span>
            </label>
            <div className="space-y-3">
              {warningRules.map((rule) => {
                // 获取当前规则外的其他已使用的周期
                const usedPeriods = warningRules
                  .filter(r => r.id !== rule.id)
                  .map(r => r.period);
                
                return (
                  <div key={rule.id} className="flex items-center gap-2">
                    {/* 自定义下拉选择器 */}
                    <div className="relative">
                      <div
                        onClick={() => setOpenWarningDropdowns({ ...openWarningDropdowns, [rule.id]: !openWarningDropdowns[rule.id] })}
                        className="w-[85px] h-8 px-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white flex items-center justify-between cursor-pointer"
                      >
                        <span className={openWarningDropdowns[rule.id] ? "text-gray-400" : "text-[rgb(0,0,0)]"}>{getPeriodText(rule.period)}</span>
                        <svg 
                          viewBox="64 64 896 896" 
                          width="1em" 
                          height="1em" 
                          fill="currentColor"
                          className="text-gray-400"
                        >
                          <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                        </svg>
                      </div>
                      
                      {/* 下拉面板 */}
                      {openWarningDropdowns[rule.id] && (
                        <>
                          {/* 点击外部关闭 */}
                          <div 
                            className="fixed inset-0 z-10"
                            onClick={() => setOpenWarningDropdowns({ ...openWarningDropdowns, [rule.id]: false })}
                          />
                          
                          {/* 选项列表 */}
                          <div className="absolute left-0 top-full mt-1 w-[85px] bg-white border border-gray-300 rounded shadow-lg z-20">
                            <div
                              onClick={() => {
                                if (rule.period !== 'daily') {
                                  updateWarningRule(rule.id, 'period', 'daily');
                                  setOpenWarningDropdowns({ ...openWarningDropdowns, [rule.id]: false });
                                }
                              }}
                              className={`px-2 py-1.5 text-sm ${
                                rule.period === 'daily' 
                                  ? 'text-gray-400 cursor-not-allowed' 
                                  : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                              }`}
                            >
                              每天
                            </div>
                            <div
                              onClick={() => {
                                if (rule.period !== 'weekly') {
                                  updateWarningRule(rule.id, 'period', 'weekly');
                                  setOpenWarningDropdowns({ ...openWarningDropdowns, [rule.id]: false });
                                }
                              }}
                              className={`px-2 py-1.5 text-sm ${
                                rule.period === 'weekly' 
                                  ? 'text-gray-400 cursor-not-allowed' 
                                  : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                              }`}
                            >
                              每周
                            </div>
                            <div
                              onClick={() => {
                                if (rule.period !== 'monthly') {
                                  updateWarningRule(rule.id, 'period', 'monthly');
                                  setOpenWarningDropdowns({ ...openWarningDropdowns, [rule.id]: false });
                                }
                              }}
                              className={`px-2 py-1.5 text-sm ${
                                rule.period === 'monthly' 
                                  ? 'text-gray-400 cursor-not-allowed' 
                                  : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                              }`}
                            >
                              每月
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                    
                    <span className="text-sm text-gray-700">加班累计超过</span>
                    <input
                      type="number"
                      value={rule.hours}
                      onChange={(e) => updateWarningRule(rule.id, 'hours', Number(e.target.value))}
                      min={0}
                      max={rule.period === 'daily' ? 24 : 720}
                      className="w-[80px] h-8 px-2 border border-gray-300 rounded text-sm text-center focus:outline-none focus:border-blue-500"
                    />
                    <span className="text-sm text-gray-700">小时，发送预警</span>
                    <button
                      onClick={() => removeWarningRule(rule.id)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <Trash2 className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                );
              })}
              
              {/* 添加按钮和下拉菜单 */}
              {warningRules.length < 3 && (
                <div className="relative">
                  <button
                    onClick={() => setIsWarningRuleMenuOpen(!isWarningRuleMenuOpen)}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    + 添加风险预警规则
                  </button>
                  
                  {/* 下拉菜单 */}
                  {isWarningRuleMenuOpen && (
                    <>
                      {/* 点击外部关闭 */}
                      <div 
                        className="fixed inset-0 z-10"
                        onClick={() => setIsWarningRuleMenuOpen(false)}
                      />
                      
                      {/* 菜单选项 */}
                      <div className="absolute left-0 top-full mt-1 w-[180px] bg-white border border-gray-300 rounded shadow-lg z-20">
                        <div
                          onClick={() => {
                            if (!warningRules.some(r => r.period === 'daily')) {
                              addWarningRule('daily');
                            }
                          }}
                          className={`px-3 py-2 text-sm ${
                            warningRules.some(r => r.period === 'daily')
                              ? 'text-gray-400 cursor-not-allowed'
                              : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                          }`}
                        >
                          每天加班时长预警
                        </div>
                        <div
                          onClick={() => {
                            if (!warningRules.some(r => r.period === 'weekly')) {
                              addWarningRule('weekly');
                            }
                          }}
                          className={`px-3 py-2 text-sm ${
                            warningRules.some(r => r.period === 'weekly')
                              ? 'text-gray-400 cursor-not-allowed'
                              : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                          }`}
                        >
                          每周加班时长预警
                        </div>
                        <div
                          onClick={() => {
                            if (!warningRules.some(r => r.period === 'monthly')) {
                              addWarningRule('monthly');
                            }
                          }}
                          className={`px-3 py-2 text-sm ${
                            warningRules.some(r => r.period === 'monthly')
                              ? 'text-gray-400 cursor-not-allowed'
                              : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                          }`}
                        >
                          每月加班时长预警
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 最大加班时间 */}
          <div className="mb-5">
            <label className="block text-sm text-gray-900 mb-2">
              最大加班时间<span className="text-gray-400 text-sm ml-1">（员工在提交加班申请时自动校验）</span>
            </label>
            <div className="space-y-3">
              {maxOvertimeRules.map((rule) => {
                // 获取当前规则外的其他已使用的周期
                const usedPeriods = maxOvertimeRules
                  .filter(r => r.id !== rule.id)
                  .map(r => r.period);
                
                return (
                  <div key={rule.id} className="flex items-center gap-2">
                    {/* 自定义下拉选择器 */}
                    <div className="relative">
                      <div
                        onClick={() => setOpenMaxOvertimeDropdowns({ ...openMaxOvertimeDropdowns, [rule.id]: !openMaxOvertimeDropdowns[rule.id] })}
                        className="w-[85px] h-8 px-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white flex items-center justify-between cursor-pointer"
                      >
                        <span className={openMaxOvertimeDropdowns[rule.id] ? "text-gray-400" : "text-[rgb(0,0,0)]"}>{getPeriodText(rule.period)}</span>
                        <svg 
                          viewBox="64 64 896 896" 
                          width="1em" 
                          height="1em" 
                          fill="currentColor"
                          className="text-gray-400"
                        >
                          <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                        </svg>
                      </div>
                      
                      {/* 下拉面板 */}
                      {openMaxOvertimeDropdowns[rule.id] && (
                        <>
                          {/* 点击外部关闭 */}
                          <div 
                            className="fixed inset-0 z-10"
                            onClick={() => setOpenMaxOvertimeDropdowns({ ...openMaxOvertimeDropdowns, [rule.id]: false })}
                          />
                          
                          {/* 选项列表 */}
                          <div className="absolute left-0 top-full mt-1 w-[85px] bg-white border border-gray-300 rounded shadow-lg z-20">
                            <div
                              onClick={() => {
                                if (rule.period !== 'daily') {
                                  updateMaxOvertimeRule(rule.id, 'period', 'daily');
                                  setOpenMaxOvertimeDropdowns({ ...openMaxOvertimeDropdowns, [rule.id]: false });
                                }
                              }}
                              className={`px-2 py-1.5 text-sm ${
                                rule.period === 'daily' 
                                  ? 'text-gray-400 cursor-not-allowed' 
                                  : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                              }`}
                            >
                              每天
                            </div>
                            <div
                              onClick={() => {
                                if (rule.period !== 'weekly') {
                                  updateMaxOvertimeRule(rule.id, 'period', 'weekly');
                                  setOpenMaxOvertimeDropdowns({ ...openMaxOvertimeDropdowns, [rule.id]: false });
                                }
                              }}
                              className={`px-2 py-1.5 text-sm ${
                                rule.period === 'weekly' 
                                  ? 'text-gray-400 cursor-not-allowed' 
                                  : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                              }`}
                            >
                              每周
                            </div>
                            <div
                              onClick={() => {
                                if (rule.period !== 'monthly') {
                                  updateMaxOvertimeRule(rule.id, 'period', 'monthly');
                                  setOpenMaxOvertimeDropdowns({ ...openMaxOvertimeDropdowns, [rule.id]: false });
                                }
                              }}
                              className={`px-2 py-1.5 text-sm ${
                                rule.period === 'monthly' 
                                  ? 'text-gray-400 cursor-not-allowed' 
                                  : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                              }`}
                            >
                              每月
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                    
                    <span className="text-sm text-gray-700">加班累计超过</span>
                    <input
                      type="number"
                      value={rule.hours}
                      onChange={(e) => updateMaxOvertimeRule(rule.id, 'hours', Number(e.target.value))}
                      min={0}
                      max={rule.period === 'daily' ? 24 : 720}
                      className="w-[80px] h-8 px-2 border border-gray-300 rounded text-sm text-center focus:outline-none focus:border-blue-500"
                    />
                    <span className="text-sm text-gray-700">小时，不计入加班</span>
                    <button
                      onClick={() => removeMaxOvertimeRule(rule.id)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <Trash2 className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                );
              })}
              
              {/* 添加按钮和下拉菜单 */}
              {maxOvertimeRules.length < 3 && (
                <div className="relative">
                  <button
                    onClick={() => setIsMaxOvertimeMenuOpen(!isMaxOvertimeMenuOpen)}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    + 添加最大加班时长规则
                  </button>
                  
                  {/* 下拉菜单 */}
                  {isMaxOvertimeMenuOpen && (
                    <>
                      {/* 点击外部关闭 */}
                      <div 
                        className="fixed inset-0 z-10"
                        onClick={() => setIsMaxOvertimeMenuOpen(false)}
                      />
                      
                      {/* 菜单选项 */}
                      <div className="absolute left-0 top-full mt-1 w-[180px] bg-white border border-gray-300 rounded shadow-lg z-20">
                        <div
                          onClick={() => {
                            if (!maxOvertimeRules.some(r => r.period === 'daily')) {
                              addMaxOvertimeRule('daily');
                            }
                          }}
                          className={`px-3 py-2 text-sm ${
                            maxOvertimeRules.some(r => r.period === 'daily')
                              ? 'text-gray-400 cursor-not-allowed'
                              : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                          }`}
                        >
                          每天最大加班时长
                        </div>
                        <div
                          onClick={() => {
                            if (!maxOvertimeRules.some(r => r.period === 'weekly')) {
                              addMaxOvertimeRule('weekly');
                            }
                          }}
                          className={`px-3 py-2 text-sm ${
                            maxOvertimeRules.some(r => r.period === 'weekly')
                              ? 'text-gray-400 cursor-not-allowed'
                              : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                          }`}
                        >
                          每周最大加班时长
                        </div>
                        <div
                          onClick={() => {
                            if (!maxOvertimeRules.some(r => r.period === 'monthly')) {
                              addMaxOvertimeRule('monthly');
                            }
                          }}
                          className={`px-3 py-2 text-sm ${
                            maxOvertimeRules.some(r => r.period === 'monthly')
                              ? 'text-gray-400 cursor-not-allowed'
                              : 'text-gray-900 cursor-pointer hover:bg-gray-100'
                          }`}
                        >
                          每月最大加班时长
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 加班开始，结束都需要打卡 */}
          <div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-900">
                加班开始，结束都需要打卡
              </label>
              
              {/* i 提示图标 */}
              <div className="relative">
                <svg 
                  width="14" 
                  height="14" 
                  viewBox="0 0 14 14" 
                  fill="none" 
                  xmlns="http://www.w3.org/2000/svg"
                  className="cursor-help"
                  onMouseEnter={() => {
                    // 清除可能存在的隐藏定时器
                    if (tooltipTimerRef.current) {
                      clearTimeout(tooltipTimerRef.current);
                      tooltipTimerRef.current = null;
                    }
                    setShowClockInTooltip(true);
                  }}
                  onMouseLeave={() => {
                    // 设置0.3秒后隐藏
                    tooltipTimerRef.current = setTimeout(() => {
                      setShowClockInTooltip(false);
                    }, 300);
                  }}
                  ref={tooltipIconRef}
                >
                  <circle cx="7" cy="7" r="6.5" stroke="#999999" strokeWidth="1"/>
                  <path d="M7 10V6.5M7 4.5V4" stroke="#999999" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              
              <Switch
                checked={requireClockIn}
                onCheckedChange={setRequireClockIn}
              />
            </div>
            
            {/* 开启后显示的打卡时间范围配置 */}
            {requireClockIn && (
              <div className="mt-3">
                <div className="flex items-center gap-1 mb-2">
                  <label className="text-sm text-gray-900">打卡时间范围</label>
                  <svg 
                    width="14" 
                    height="14" 
                    viewBox="0 0 14 14" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                    className="cursor-help"
                    onMouseEnter={() => {
                      // 清除可能存在的隐藏定时器
                      if (timeRangeTooltipTimerRef.current) {
                        clearTimeout(timeRangeTooltipTimerRef.current);
                        timeRangeTooltipTimerRef.current = null;
                      }
                      setShowTimeRangeTooltip(true);
                    }}
                    onMouseLeave={() => {
                      // 设置0.3秒后隐藏
                      timeRangeTooltipTimerRef.current = setTimeout(() => {
                        setShowTimeRangeTooltip(false);
                      }, 300);
                    }}
                    ref={timeRangeTooltipIconRef}
                  >
                    <circle cx="7" cy="7" r="6.5" stroke="#999999" strokeWidth="1"/>
                    <path d="M7 10V6.5M7 4.5V4" stroke="#999999" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <span className="text-sm text-gray-900">：</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">加班前</span>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsClockInBeforeOpen(!isClockInBeforeOpen)}
                      className="w-[150px] h-8 px-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white flex items-center justify-between text-left"
                    >
                      <span className="text-gray-900 whitespace-nowrap">{clockInBefore}小时{clockInBeforeMinutes > 0 ? `${clockInBeforeMinutes}分钟` : ''}</span>
                      <svg 
                        width="12" 
                        height="8" 
                        viewBox="0 0 12 8" 
                        fill="none" 
                        xmlns="http://www.w3.org/2000/svg"
                        className="pointer-events-none flex-shrink-0 ml-1"
                      >
                        <path d="M1 1L6 6L11 1" stroke="#999999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                    
                    {/* 双列下拉面板 */}
                    {isClockInBeforeOpen && (
                      <>
                        {/* 点击外部关闭 */}
                        <div 
                          className="fixed inset-0 z-10"
                          onClick={() => setIsClockInBeforeOpen(false)}
                        />
                        
                        {/* 双列面板容器 */}
                        <div 
                          className="absolute left-0 bottom-full mb-1 bg-white border border-gray-300 rounded shadow-lg z-[9999] flex"
                          style={{ height: '198px' }}
                        >
                          {/* 左列 - 小时列表 (0-12) */}
                          <div className="w-[120px] border-r border-gray-200 overflow-y-auto">
                            {Array.from({ length: 13 }, (_, i) => {
                              const hourValue = i;
                              const isSelected = selectedClockInBeforeHour === hourValue;
                              return (
                                <div
                                  key={hourValue}
                                  onMouseEnter={() => setSelectedClockInBeforeHour(hourValue)}
                                  className={`px-3 py-2 text-sm cursor-pointer flex items-center justify-between ${
                                    isSelected ? 'bg-gray-100' : 'hover:bg-gray-50'
                                  }`}
                                >
                                  <span className="text-gray-900">{hourValue}小时</span>
                                  <svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1 1L5 5L1 9" stroke="#999999" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                </div>
                              );
                            })}
                          </div>
                          
                          {/* 右列 - 分钟列表 */}
                          <div className="w-[120px] overflow-y-auto">
                            {selectedClockInBeforeHour === 0 ? (
                              // 当小时为0时：1分钟、5分钟、10分钟、20分钟、30分钟、40分钟、50分钟
                              [1, 5, 10, 20, 30, 40, 50].map((minuteValue) => (
                                <div
                                  key={minuteValue}
                                  onClick={() => {
                                    setClockInBefore(selectedClockInBeforeHour);
                                    setClockInBeforeMinutes(minuteValue);
                                    setIsClockInBeforeOpen(false);
                                  }}
                                  className={`px-3 py-2 text-sm cursor-pointer ${
                                    clockInBefore === selectedClockInBeforeHour && clockInBeforeMinutes === minuteValue 
                                      ? 'bg-blue-50 text-blue-600' 
                                      : 'text-gray-900 hover:bg-gray-100'
                                  }`}
                                >
                                  {minuteValue}分钟
                                </div>
                              ))
                            ) : selectedClockInBeforeHour === 12 ? (
                              // 当小时为12时：只有0分钟
                              <div
                                onClick={() => {
                                  setClockInBefore(selectedClockInBeforeHour);
                                  setClockInBeforeMinutes(0);
                                  setIsClockInBeforeOpen(false);
                                }}
                                className={`px-3 py-2 text-sm cursor-pointer ${
                                  clockInBefore === selectedClockInBeforeHour && clockInBeforeMinutes === 0 
                                    ? 'bg-blue-50 text-blue-600' 
                                    : 'text-gray-900 hover:bg-gray-100'
                                }`}
                              >
                                0分钟
                              </div>
                            ) : (
                              // 当小时在1-11之间：0分钟、10分钟、20分钟、30分钟、40分钟、50分钟
                              <>
                                <div
                                  onClick={() => {
                                    setClockInBefore(selectedClockInBeforeHour);
                                    setClockInBeforeMinutes(0);
                                    setIsClockInBeforeOpen(false);
                                  }}
                                  className={`px-3 py-2 text-sm cursor-pointer ${
                                    clockInBefore === selectedClockInBeforeHour && clockInBeforeMinutes === 0 
                                      ? 'bg-blue-50 text-blue-600' 
                                      : 'text-gray-900 hover:bg-gray-100'
                                  }`}
                                >
                                  0分钟
                                </div>
                                
                                {[10, 20, 30, 40, 50].map((minuteValue) => (
                                  <div
                                    key={minuteValue}
                                    onClick={() => {
                                      setClockInBefore(selectedClockInBeforeHour);
                                      setClockInBeforeMinutes(minuteValue);
                                      setIsClockInBeforeOpen(false);
                                    }}
                                    className={`px-3 py-2 text-sm cursor-pointer ${
                                      clockInBefore === selectedClockInBeforeHour && clockInBeforeMinutes === minuteValue 
                                        ? 'bg-blue-50 text-blue-600' 
                                        : 'text-gray-900 hover:bg-gray-100'
                                    }`}
                                  >
                                    {minuteValue}分钟
                                  </div>
                                ))}
                              </>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  
                  <span className="text-sm text-gray-700 ml-2">加班后</span>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsClockInAfterOpen(!isClockInAfterOpen)}
                      className="w-[150px] h-8 px-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white flex items-center justify-between text-left"
                    >
                      <span className="text-gray-900 whitespace-nowrap">{clockInAfter}小时{clockInAfterMinutes > 0 ? `${clockInAfterMinutes}分钟` : ''}</span>
                      <svg 
                        width="12" 
                        height="8" 
                        viewBox="0 0 12 8" 
                        fill="none" 
                        xmlns="http://www.w3.org/2000/svg"
                        className="pointer-events-none flex-shrink-0 ml-1"
                      >
                        <path d="M1 1L6 6L11 1" stroke="#999999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                    
                    {/* 双列下拉面板 */}
                    {isClockInAfterOpen && (
                      <>
                        {/* 点击外部关闭 */}
                        <div 
                          className="fixed inset-0 z-10"
                          onClick={() => setIsClockInAfterOpen(false)}
                        />
                        
                        {/* 双列面板容器 */}
                        <div 
                          className="absolute left-0 bottom-full mb-1 bg-white border border-gray-300 rounded shadow-lg z-[9999] flex"
                          style={{ height: '198px' }}
                        >
                          {/* 左列 - 小时列表 (0-12) */}
                          <div className="w-[120px] border-r border-gray-200 overflow-y-auto">
                            {Array.from({ length: 13 }, (_, i) => {
                              const hourValue = i;
                              const isSelected = selectedClockInAfterHour === hourValue;
                              return (
                                <div
                                  key={hourValue}
                                  onMouseEnter={() => setSelectedClockInAfterHour(hourValue)}
                                  className={`px-3 py-2 text-sm cursor-pointer flex items-center justify-between ${
                                    isSelected ? 'bg-gray-100' : 'hover:bg-gray-50'
                                  }`}
                                >
                                  <span className="text-gray-900">{hourValue}小时</span>
                                  <svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1 1L5 5L1 9" stroke="#999999" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                </div>
                              );
                            })}
                          </div>
                          
                          {/* 右列 - 分钟列表 */}
                          <div className="w-[120px] overflow-y-auto">
                            {selectedClockInAfterHour === 0 ? (
                              // 当小时为0时：1分钟、5分钟、10分钟、20分钟、30分钟、40分钟、50分钟
                              [1, 5, 10, 20, 30, 40, 50].map((minuteValue) => (
                                <div
                                  key={minuteValue}
                                  onClick={() => {
                                    setClockInAfter(selectedClockInAfterHour);
                                    setClockInAfterMinutes(minuteValue);
                                    setIsClockInAfterOpen(false);
                                  }}
                                  className={`px-3 py-2 text-sm cursor-pointer ${
                                    clockInAfter === selectedClockInAfterHour && clockInAfterMinutes === minuteValue 
                                      ? 'bg-blue-50 text-blue-600' 
                                      : 'text-gray-900 hover:bg-gray-100'
                                  }`}
                                >
                                  {minuteValue}分钟
                                </div>
                              ))
                            ) : selectedClockInAfterHour === 12 ? (
                              // 当小时为12时：只有0分钟
                              <div
                                onClick={() => {
                                  setClockInAfter(selectedClockInAfterHour);
                                  setClockInAfterMinutes(0);
                                  setIsClockInAfterOpen(false);
                                }}
                                className={`px-3 py-2 text-sm cursor-pointer ${
                                  clockInAfter === selectedClockInAfterHour && clockInAfterMinutes === 0 
                                    ? 'bg-blue-50 text-blue-600' 
                                    : 'text-gray-900 hover:bg-gray-100'
                                }`}
                              >
                                0分钟
                              </div>
                            ) : (
                              // 当小时在1-11之间：0分钟、10分钟、20分钟、30分钟、40分钟、50分钟
                              <>
                                <div
                                  onClick={() => {
                                    setClockInAfter(selectedClockInAfterHour);
                                    setClockInAfterMinutes(0);
                                    setIsClockInAfterOpen(false);
                                  }}
                                  className={`px-3 py-2 text-sm cursor-pointer ${
                                    clockInAfter === selectedClockInAfterHour && clockInAfterMinutes === 0 
                                      ? 'bg-blue-50 text-blue-600' 
                                      : 'text-gray-900 hover:bg-gray-100'
                                  }`}
                                >
                                  0分钟
                                </div>
                                
                                {[10, 20, 30, 40, 50].map((minuteValue) => (
                                  <div
                                    key={minuteValue}
                                    onClick={() => {
                                      setClockInAfter(selectedClockInAfterHour);
                                      setClockInAfterMinutes(minuteValue);
                                      setIsClockInAfterOpen(false);
                                    }}
                                    className={`px-3 py-2 text-sm cursor-pointer ${
                                      clockInAfter === selectedClockInAfterHour && clockInAfterMinutes === minuteValue 
                                        ? 'bg-blue-50 text-blue-600' 
                                        : 'text-gray-900 hover:bg-gray-100'
                                    }`}
                                  >
                                    {minuteValue}分钟
                                  </div>
                                ))}
                              </>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 高级规则内容（付费功能） */}
      {activeTab === 'advanced' && (
        <div className="relative">
          {/* 付费墙卡片 */}
          <div className="rounded-lg p-6 mb-4 flex gap-6" style={{ background: 'linear-gradient(to bottom, #FFEDDF, #FFFFFF)' }}>
            {/* 左侧内容 */}
            <div className="flex-1">
              {/* 标题 */}
              <h3 className="text-base font-bold text-gray-900 mb-2">
                加班时长规则支持区分日期类型 升级版本即可使用
              </h3>
              
              {/* 描述 */}
              <p className="text-sm text-gray-600 mb-4">
                加班时长单位、取整规则、日折算时长、风险预警、最大加班时长等规则支持按工作日、休息日、节假日分别设置
              </p>
              
              {/* 专家电话服务 */}
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm text-gray-700" style={{ width: '100px', height: '32px', display: 'flex', alignItems: 'center' }}>专家电话服务</span>
                <select className="px-3 pr-8 border border-gray-300 rounded text-sm bg-white focus:outline-none focus:border-blue-500" style={{ width: '200px', height: '32px' }}>
                  <option>工作时间（9点-18点）联系</option>
                  <option>休息时间（12点-14点、18-21点）联系</option>
                  <option>周末联系</option>
                  <option>不需要联系</option>
                </select>
              </div>
              
              {/* 按钮组 */}
              <div className="flex gap-3">
                <button className="h-8 px-4 bg-[rgb(255,216,186)] text-[rgb(0,0,0)] text-sm rounded hover:bg-blue-700">
                  免费咨询
                </button>
                <button className="h-8 px-4 border border-gray-300 bg-white text-sm text-gray-700 rounded hover:bg-gray-50">
                  立即升级
                </button>
              </div>
            </div>
            
            {/* 右侧装饰图 */}
            <div className="flex-shrink-0">
              <img 
                src="https://gw.alicdn.com/imgextra/i4/O1CN01ZdGcaJ1oyFOGmawwW_!!6000000005293-2-tps-432-282.png"
                alt="upgrade"
                className="w-[216px] h-[141px]"
              />
            </div>
          </div>
          
          {/* 背景示例图 */}
          <div className="relative">
            <img 
              src="https://img.alicdn.com/imgextra/i1/O1CN01jhLgkh1tWNOT7cs4N_!!6000000005909-2-tps-1713-1890.png"
              alt="example"
              className="w-full"
            />
          </div>
          
          {/* 隐藏的复选框配置（display: none） */}
          <div style={{ display: 'none' }}>
            <div className="space-y-3">
              <label className="flex items-center cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                <span className="ml-2 text-sm text-gray-900">工作日特殊规则</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                <span className="ml-2 text-sm text-gray-900">休息日特殊规则</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                <span className="ml-2 text-sm text-gray-900">节假日特殊规则</span>
              </label>
            </div>
          </div>
        </div>
      )}
    </SecondarySheet>
    </>
  );
}