import { X } from 'lucide-react';
import { useState } from 'react';
import { DaySelect } from './DaySelect';
import { NumberInputWithArrows } from './NumberInputWithArrows';

interface ComplianceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSettings?: {
    dailyWorkday: { enabled: boolean; hours: string };
    dailyRestday: { enabled: boolean; hours: string };
    dailyHoliday: { enabled: boolean; hours: string };
    weeklyWorkday: { enabled: boolean; hours: string };
    monthlyWorkday: { enabled: boolean; hours: string };
    consecutiveLimitType: string;
    consecutiveDays: string;
    monthlyVacationType: string;
    vacationMinDays: string;
    vacationMaxDays: string;
    warnings: Array<{ id: number; period: string; hours: number }>;
  };
  onSave?: (settings: {
    dailyWorkday: { enabled: boolean; hours: string };
    dailyRestday: { enabled: boolean; hours: string };
    dailyHoliday: { enabled: boolean; hours: string };
    weeklyWorkday: { enabled: boolean; hours: string };
    monthlyWorkday: { enabled: boolean; hours: string };
    consecutiveLimitType: string;
    consecutiveDays: string;
    monthlyVacationType: string;
    vacationMinDays: string;
    vacationMaxDays: string;
    warnings: Array<{ id: number; period: string; hours: number }>;
  }) => void;
}

export function ComplianceSettingsModal({ isOpen, onClose, initialSettings, onSave }: ComplianceSettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  
  // 每日排班设置
  const [dailyWorkday, setDailyWorkday] = useState(initialSettings?.dailyWorkday || { enabled: true, hours: '' });
  const [dailyRestday, setDailyRestday] = useState(initialSettings?.dailyRestday || { enabled: true, hours: '' });
  const [dailyHoliday, setDailyHoliday] = useState(initialSettings?.dailyHoliday || { enabled: true, hours: '' });
  
  // 每周排班设置
  const [weeklyWorkday, setWeeklyWorkday] = useState(initialSettings?.weeklyWorkday || { enabled: true, hours: '' });
  
  // 每月排班设置
  const [monthlyWorkday, setMonthlyWorkday] = useState(initialSettings?.monthlyWorkday || { enabled: true, hours: '' });
  
  // 连续排班限制 - 默认无限制
  const [consecutiveLimitType, setConsecutiveLimitType] = useState(initialSettings?.consecutiveLimitType || '无限制');
  const [consecutiveDays, setConsecutiveDays] = useState(initialSettings?.consecutiveDays || '2');
  
  // 月排休限制 - 默认无限制
  const [monthlyVacationType, setMonthlyVacationType] = useState(initialSettings?.monthlyVacationType || '无限制');
  const [vacationMinDays, setVacationMinDays] = useState(initialSettings?.vacationMinDays || '1');
  const [vacationMaxDays, setVacationMaxDays] = useState(initialSettings?.vacationMaxDays || '3');
  
  // 风险预警 - 默认为空数组
  const [warnings, setWarnings] = useState<Array<{ id: number; period: string; hours: number }>>(initialSettings?.warnings || []);

  const addWarning = () => {
    const newId = Math.max(...warnings.map(w => w.id), 0) + 1;
    setWarnings([...warnings, { id: newId, period: '每日', hours: 0 }]);
  };

  const removeWarning = (id: number) => {
    setWarnings(warnings.filter(w => w.id !== id));
  };

  const updateWarning = (id: number, field: 'period' | 'hours', value: string | number) => {
    setWarnings(warnings.map(w => w.id === id ? { ...w, [field]: value } : w));
  };

  // 格式化数字显示为1位小数
  const formatNumber = (value: string | number): string => {
    if (value === '' || value === null || value === undefined) return '';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '';
    return num.toFixed(1);
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        /* Checkbox 选中时的颜色 */
        .compliance-modal input[type="checkbox"]:checked {
          accent-color: #0089FF;
        }
        
        /* 下拉框灰色箭头 */
        .compliance-modal select {
          background-image: url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%23999999' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 8px center;
          background-size: 12px 8px;
          appearance: none;
          -webkit-appearance: none;
          -moz-appearance: none;
          padding-right: 28px;
        }
        
        /* 数字下拉框 - 固定8个数字高度的下拉列表 */
        .day-select {
          max-height: 200px;
        }
        
        .day-select option {
          padding: 4px 8px;
        }
      `}</style>
      
      <div className="fixed inset-0 flex items-center justify-center z-[10000]" style={{ backgroundColor: 'rgba(135, 135, 135, 0.2)' }}>
        <div className="compliance-modal bg-white rounded-lg shadow-xl flex flex-col" style={{ width: '620px', minHeight: '627px', maxHeight: '800px' }}>
          {/* 头部 */}
          <div className="flex items-center justify-between px-6 border-b border-gray-200" style={{ height: '55px' }}>
            <h2 className="font-semibold" style={{ fontSize: '16px' }}>排班合规性设置</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* 内容区域 */}
          <div className="flex-1 px-6 py-4 overflow-hidden">
            {/* 排班上限设置 */}
            <div className="mb-6">
              <h3 className="font-bold text-sm mb-4">排班上限设置</h3>
              
              {/* Tab导航 */}
              <div className="flex border-b border-gray-200 mb-4">
                <button
                  onClick={() => setActiveTab('daily')}
                  className={`px-4 py-2 text-sm relative ${
                    activeTab === 'daily' 
                      ? 'text-black font-bold' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  每日排班
                  {activeTab === 'daily' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: '#0089FF' }}></div>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('weekly')}
                  className={`px-4 py-2 text-sm relative ${
                    activeTab === 'weekly' 
                      ? 'text-black font-bold' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  每周排班
                  {activeTab === 'weekly' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: '#0089FF' }}></div>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('monthly')}
                  className={`px-4 py-2 text-sm relative ${
                    activeTab === 'monthly' 
                      ? 'text-black font-bold' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  每月排班
                  {activeTab === 'monthly' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: '#0089FF' }}></div>
                  )}
                </button>
              </div>
              
              {/* Tab内容 - 每日排班 */}
              {activeTab === 'daily' && (
                <div className="space-y-3 pb-4 border-b border-gray-200">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={dailyWorkday.enabled}
                      onChange={(e) => setDailyWorkday({ ...dailyWorkday, enabled: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">工作日可排班，排班累计超过</span>
                    <NumberInputWithArrows
                      value={dailyWorkday.hours}
                      onChange={(value) => setDailyWorkday({ ...dailyWorkday, hours: value })}
                    />
                    <span className="text-sm">小时，不允许再排班</span>
                  </label>
                  
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={dailyRestday.enabled}
                      onChange={(e) => setDailyRestday({ ...dailyRestday, enabled: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">休息日可排班，排班累计超过</span>
                    <NumberInputWithArrows
                      value={dailyRestday.hours}
                      onChange={(value) => setDailyRestday({ ...dailyRestday, hours: value })}
                    />
                    <span className="text-sm">小时，不允许再排班</span>
                  </label>
                  
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={dailyHoliday.enabled}
                      onChange={(e) => setDailyHoliday({ ...dailyHoliday, enabled: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">节假日可排班，排班累计超过</span>
                    <NumberInputWithArrows
                      value={dailyHoliday.hours}
                      onChange={(value) => setDailyHoliday({ ...dailyHoliday, hours: value })}
                    />
                    <span className="text-sm">小时，不允许再排班</span>
                  </label>
                </div>
              )}
              
              {/* Tab内容 - 每周排班 */}
              {activeTab === 'weekly' && (
                <div className="pb-4 border-b border-gray-200">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={weeklyWorkday.enabled}
                      onChange={(e) => setWeeklyWorkday({ ...weeklyWorkday, enabled: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">每周排班累计超过</span>
                    <NumberInputWithArrows
                      value={weeklyWorkday.hours}
                      onChange={(value) => setWeeklyWorkday({ ...weeklyWorkday, hours: value })}
                    />
                    <span className="text-sm">小时，不允许再排班</span>
                  </label>
                </div>
              )}
              
              {/* Tab内容 - 每月排班 */}
              {activeTab === 'monthly' && (
                <div className="pb-4 border-b border-gray-200">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={monthlyWorkday.enabled}
                      onChange={(e) => setMonthlyWorkday({ ...monthlyWorkday, enabled: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">每月排班累计超过</span>
                    <NumberInputWithArrows
                      value={monthlyWorkday.hours}
                      onChange={(value) => setMonthlyWorkday({ ...monthlyWorkday, hours: value })}
                    />
                    <span className="text-sm">小时，不允许再排班</span>
                  </label>
                </div>
              )}
              
              {/* 连续排班限制 */}
              <div className="mt-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm whitespace-nowrap">连续排班限制</span>
                  <select
                    value={consecutiveLimitType}
                    onChange={(e) => setConsecutiveLimitType(e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded text-sm outline-none"
                    style={{ width: '200px' }}
                  >
                    <option value="无限制">无限制</option>
                    <option value="设置连续排班上限">设置连续排班上限</option>
                  </select>
                  
                  {consecutiveLimitType === '设置连续排班上限' && (
                    <>
                      <span className="text-sm whitespace-nowrap">同一个人最多连续排</span>
                      <DaySelect
                        value={consecutiveDays}
                        onChange={setConsecutiveDays}
                        width="60px"
                      />
                      <span className="text-sm whitespace-nowrap">天班</span>
                    </>
                  )}
                </div>
              </div>
              
              {/* 月排休限制 */}
              <div className="mt-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm whitespace-nowrap">月排休限制</span>
                  <select
                    value={monthlyVacationType}
                    onChange={(e) => setMonthlyVacationType(e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded text-sm outline-none"
                    style={{ width: '200px' }}
                  >
                    <option value="无限制">无限制</option>
                    <option value="设置每月排休区间">设置每月排休区间</option>
                  </select>
                </div>
                
                {monthlyVacationType === '设置每月排休区间' && (
                  <div className="flex items-center gap-2 text-sm mt-2">
                    <span className="whitespace-nowrap">每月排休</span>
                    <DaySelect
                      value={vacationMinDays}
                      onChange={setVacationMinDays}
                      width="60px"
                    />
                    <span className="whitespace-nowrap">天 {'<='} 排休天数 {'<='}</span>
                    <DaySelect
                      value={vacationMaxDays}
                      onChange={setVacationMaxDays}
                      width="60px"
                    />
                    <span className="whitespace-nowrap">天</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* 风险预警 */}
            <div>
              <h3 className="font-bold text-sm mb-2">风险预警</h3>
              <p className="text-xs text-gray-500 mb-4">风险预警：《劳动法》规定劳动者每日工作时间不超过八小时、平均每周工作时间不超过四十四小时的工时制度</p>
              
              {warnings.length === 0 ? (
                <div className="flex justify-start">
                  <button
                    onClick={addWarning}
                    className="text-blue-600 text-sm hover:underline"
                  >
                    添加
                  </button>
                </div>
              ) : (
                <div 
                  className="space-y-3 overflow-y-auto"
                  style={{ 
                    maxHeight: warnings.length > 3 ? '160px' : 'none'
                  }}
                >
                  {warnings.map((warning) => (
                    <div key={warning.id} className="flex items-center gap-2 flex-nowrap">
                      <select
                        value={warning.period}
                        onChange={(e) => updateWarning(warning.id, 'period', e.target.value)}
                        className="px-3 py-1.5 border border-gray-300 rounded text-sm outline-none flex-shrink-0"
                        style={{ width: '100px' }}
                      >
                        <option value="每日">每日</option>
                        <option value="每周">每周</option>
                        <option value="每月">每月</option>
                      </select>
                      
                      <span className="text-sm whitespace-nowrap flex-shrink-0">排班累计超过</span>
                      
                      <input
                        type="text"
                        value={warning.hours === 0 ? '' : warning.hours.toFixed(1)}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || /^\d*\.?\d{0,1}$/.test(value)) {
                            updateWarning(warning.id, 'hours', value === '' ? 0 : parseFloat(value));
                          }
                        }}
                        onBlur={(e) => {
                          const value = e.target.value;
                          if (value && !isNaN(parseFloat(value))) {
                            updateWarning(warning.id, 'hours', parseFloat(formatNumber(value)));
                          }
                        }}
                        placeholder="请输入"
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm outline-none focus:border-blue-500 flex-shrink-0"
                      />
                      
                      <span className="text-sm whitespace-nowrap flex-shrink-0">小时后，提醒主管或排班人员</span>
                      
                      <button
                        onClick={() => removeWarning(warning.id)}
                        className="text-blue-600 text-sm hover:underline ml-2 whitespace-nowrap flex-shrink-0"
                      >
                        删除
                      </button>
                      
                      <button
                        onClick={addWarning}
                        className="text-blue-600 text-sm hover:underline whitespace-nowrap flex-shrink-0"
                      >
                        添加
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* 底部按钮 */}
          <div className="border-t border-gray-200 px-6 flex items-center justify-end gap-2" style={{ height: '65px' }}>
            <button
              onClick={onClose}
              className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50"
            >
              取 消
            </button>
            <button
              onClick={() => {
                if (onSave) {
                  onSave({
                    dailyWorkday,
                    dailyRestday,
                    dailyHoliday,
                    weeklyWorkday,
                    monthlyWorkday,
                    consecutiveLimitType,
                    consecutiveDays,
                    monthlyVacationType,
                    vacationMinDays,
                    vacationMaxDays,
                    warnings
                  });
                }
                onClose();
              }}
              className="px-4 py-1.5 text-white rounded text-sm"
              style={{ backgroundColor: '#0089FF' }}
            >
              确 定
            </button>
          </div>
        </div>
      </div>
    </>
  );
}