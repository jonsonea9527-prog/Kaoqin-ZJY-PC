import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ChevronDown, Clock, Calendar, X } from 'lucide-react';
import { DateTimePicker } from '../DateTimePicker';

interface TimingTriggerConfigProps {
  onClose: () => void;
  onBack: () => void;
  category: string;
  onSave?: (summary: string) => void;
}

export function TimingTriggerConfig({ onClose, onBack, category, onSave }: TimingTriggerConfigProps) {
  const [activeTab, setActiveTab] = useState('config');
  const [treeExpanded, setTreeExpanded] = useState(true);
  const [triggerMode, setTriggerMode] = useState<'single' | 'periodic' | 'cron'>('periodic');
  const [repeatMode, setRepeatMode] = useState('每天');
  const [triggerTime, setTriggerTime] = useState('14:00');
  const [skipHolidays, setSkipHolidays] = useState(false);
  const [endMode, setEndMode] = useState('永不结束');
  const [showPreview, setShowPreview] = useState(false);
  const [showTriggerOptions, setShowTriggerOptions] = useState(false);
  const [cronExpression, setCronExpression] = useState('');
  const [singleTriggerDate, setSingleTriggerDate] = useState<Date | null>(null);
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const singleTriggerInputRef = useRef<HTMLDivElement>(null);
  const [customInterval, setCustomInterval] = useState(1);
  const [customUnit, setCustomUnit] = useState('天');
  const [showCustomUnitDropdown, setShowCustomUnitDropdown] = useState(false);
  const [periodicFirstTriggerDate, setPeriodicFirstTriggerDate] = useState<Date | null>(null);
  const [showPeriodicDateTimePicker, setShowPeriodicDateTimePicker] = useState(false);
  const periodicTriggerInputRef = useRef<HTMLDivElement>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const endDateInputRef = useRef<HTMLDivElement>(null);
  const [repeatCount, setRepeatCount] = useState(5);

  const repeatOptions = ['每天', '每周', '每月', '自定义周期'];
  const customUnitOptions = ['分钟', '小时', '天', '周', '月'];
  const endOptions = ['永不结束', '于指定日期结束', '重复一定次数后'];
  const cronEndOptions = ['永不结束', '于指定日期结束', '重复一定次数后'];

  const previewTimes = [
    '1. 2023-10-26 14:00:00',
    '2. 2023-10-27 14:00:00',
    '3. 2023-10-28 14:00:00',
    '4. 2023-10-29 14:00:00',
    '5. 2023-10-30 14:00:00'
  ];

  const triggerOptions = [
    { label: '定时触发', value: 'timing' },
    { label: '周期触发', value: 'periodic' },
    { label: '延时触发', value: 'delay' }
  ];

  // ===== 自动保存：配置变化时自动同步到画布 =====
  useEffect(() => {
    if (onSave) {
      let summary = '';
      if (triggerMode === 'single') {
        summary = singleTriggerDate
          ? `单次 ${singleTriggerDate.getFullYear()}-${(singleTriggerDate.getMonth()+1).toString().padStart(2,'0')}-${singleTriggerDate.getDate().toString().padStart(2,'0')} ${singleTriggerDate.getHours().toString().padStart(2,'0')}:${singleTriggerDate.getMinutes().toString().padStart(2,'0')}`
          : '单次触发';
      } else if (triggerMode === 'periodic') {
        summary = repeatMode === '自定义周期'
          ? `每${customInterval}${customUnit} ${triggerTime}`
          : `${repeatMode} ${triggerTime}`;
      } else {
        summary = cronExpression || 'Cron表达式';
      }
      onSave(summary);
    }
  }, [triggerMode, singleTriggerDate, repeatMode, triggerTime, customInterval, customUnit, cronExpression]);

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div 
        className="fixed inset-0 bg-[rgba(0,0,0,0)] bg-opacity-0 z-[102]"
        onClick={onBack}
      />
      
      {/* 次级侧边栏 */}
      <div 
        className="w-[490px] bg-white flex flex-col absolute right-0 top-0 bottom-0 z-[103] animate-slide-in-right"
        style={{ boxShadow: '-4px 0 12px rgba(0,0,0,0.1)', borderRadius: '5px' }}
      >
        {/* 1. 顶部标题区域 */}
        <div className="h-[46px] bg-white border-b border-[#F0F0F0] flex items-center px-4">
          <div className="flex items-center gap-3">
            {/* 功能logo */}
            <img 
              src="https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAPAF0QDwBrCmUZnS1nBjmAbMGsYBxZwAB9MAAAABASWMeQgACapvcGVuLnRvb2xzCgAL0Rwx.png"
              alt="定时触发"
              className="w-5 h-5"
            />
            {/* 功能名称 */}
            <span className="text-[12px] font-medium text-gray-900 font-bold font-normal">{category}</span>
            
            {/* 更换连接器图标 */}
            <button 
              onClick={onBack}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <svg 
                viewBox="0 0 1024 1024" 
                className="w-5 h-5"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path 
                  d="M448 774.4v192l-448-320h1024v128H448z m-448-512h576v-192l448 320H0v-128z" 
                  fill="#70B0FF"
                />
              </svg>
            </button>
          </div>

          {/* 关闭按钮 */}
          <button 
            onClick={onClose}
            className="ml-auto p-1.5 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 2. 触发时机下拉选择框 */}
        <div className="px-4 py-4 border-b border-[#F0F0F0]">
          <div className="relative">
            <button
              onClick={() => setShowTriggerOptions(!showTriggerOptions)}
              className="w-full h-10 px-3 border border-[#D9D9D9] rounded bg-white flex items-center justify-between hover:border-[#1890FF] focus:border-[#1890FF] focus:shadow-[0_0_0_2px_rgba(24,144,255,0.2)] transition-all"
            >
              <span className="text-[14px] text-[#333333] font-bold font-normal">定时触发</span>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showTriggerOptions ? 'transform rotate-180' : ''}`} />
            </button>
            
            {/* 下拉选项 */}
            {showTriggerOptions && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-10">
                <div
                  className="flex flex-col justify-center px-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer border-b border-[#F0F0F0]"
                  style={{ height: '66px' }}
                  onClick={() => setShowTriggerOptions(false)}
                >
                  <div className="text-[14px] text-[#333333] mb-0.5">定时触发</div>
                  <div className="text-[12px] text-[#999999]">支持单次或自定义周期触发，如每天/周/月/法定工作日</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3. 配置/输出 Tab */}
        <div className="px-4 pt-4">
          <div className="flex gap-8 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('config')}
              className={`pb-3 relative transition-colors ${ activeTab === 'config' ? 'text-[#262626] font-medium' : 'text-[#666666]' } text-[12px]`}
            >
              配置
              {activeTab === 'config' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1890FF]" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('output')}
              className={`pb-3 relative transition-colors ${ activeTab === 'output' ? 'text-[#262626] font-medium' : 'text-[#666666]' } text-[12px]`}
            >
              输出
              {activeTab === 'output' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1890FF]" />
              )}
            </button>
          </div>
        </div>

        {/* 4. 内容区域 */}
        <div className="flex-1 overflow-auto px-4 pb-6">
          {activeTab === 'config' && (
            <div className="pt-6">
              {/* 触发方式 - 分段控制器 */}
              <div
                className="flex items-center mb-6"
                style={{
                  width: '440px',
                  height: '32px',
                  backgroundColor: '#F0F2F5',
                  borderRadius: '4px',
                  padding: '2px',
                }}
              >
                {([
                  { key: 'single' as const, label: '单次触发' },
                  { key: 'periodic' as const, label: '周期触发' },
                  { key: 'cron' as const, label: 'Cron 表达式' },
                ]).map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setTriggerMode(item.key)}
                    className="flex-1 h-full flex items-center justify-center transition-all duration-200"
                    style={{
                      fontSize: '14px',
                      borderRadius: '4px',
                      ...(triggerMode === item.key
                        ? {
                            backgroundColor: '#FFFFFF',
                            color: '#171A1D',
                            fontWeight: 500,
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                          }
                        : {
                            backgroundColor: 'transparent',
                            color: '#595959',
                            fontWeight: 400,
                          }),
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* 配置表单 */}
              <div className="space-y-5">
                {/* 重复设置 - 仅周期触发 */}
                {triggerMode === 'periodic' && (
                  <div>
                    <label className="block text-[14px] text-[#333333] mb-2">
                      <span className="text-[#FF4D4F]">*</span> 重复
                    </label>
                    <div className="relative">
                      <select
                        value={repeatMode}
                        onChange={(e) => setRepeatMode(e.target.value)}
                        className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[14px] text-[#333333] bg-white appearance-none focus:outline-none focus:border-[#1890FF]"
                      >
                        {repeatOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {repeatMode === '自定义周期' && (
                      <div
                        className="w-full rounded bg-[#F5F7FA]"
                        style={{ marginTop: '8px', padding: '8px' }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] text-[#333333] flex-shrink-0">每</span>
                          <input
                            type="number"
                            min={1}
                            value={customInterval}
                            onChange={(e) => {
                              const v = parseInt(e.target.value);
                              if (!isNaN(v) && v >= 1) setCustomInterval(v);
                            }}
                            className="flex-1 min-w-0 h-8 px-3 border border-[#D9D9D9] rounded text-[14px] text-[#333333] bg-white text-center focus:outline-none focus:border-[#1890FF]"
                          />
                          <div className="relative flex-1 min-w-0">
                            <button
                              onClick={() => setShowCustomUnitDropdown(!showCustomUnitDropdown)}
                              className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[14px] text-[#333333] bg-white flex items-center justify-between hover:border-[#1890FF] transition-colors"
                            >
                              <span>{customUnit}</span>
                              <ChevronDown className={`w-3.5 h-3.5 text-gray-400 flex-shrink-0 transition-transform ${showCustomUnitDropdown ? 'rotate-180' : ''}`} />
                            </button>
                            {showCustomUnitDropdown && (
                              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-10 py-1">
                                {customUnitOptions.map(unit => (
                                  <div
                                    key={unit}
                                    className="h-8 px-3 flex items-center justify-between text-[14px] hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                                    style={{ color: unit === customUnit ? '#0089FF' : '#333333' }}
                                    onClick={() => {
                                      setCustomUnit(unit);
                                      setShowCustomUnitDropdown(false);
                                    }}
                                  >
                                    <span>{unit}</span>
                                    {unit === customUnit && (
                                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                        <path d="M2.5 7L5.5 10L11.5 4" stroke="#0089FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="mt-2 text-[12px] text-[#999999]">最小触发间隔为10分钟</div>
                      </div>
                    )}
                  </div>
                )}

                {/* Cron 表达式 - 仅 cron 模式 */}
                {triggerMode === 'cron' && (
                  <div>
                    <label className="block text-[14px] text-[#333333] mb-2">
                      <span className="text-[#FF4D4F]">*</span> Cron 表达式
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={cronExpression}
                        onChange={(e) => setCronExpression(e.target.value)}
                        placeholder="输入Cron表达式来定义触发规则"
                        className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[14px] text-[#333333] bg-white focus:outline-none focus:border-[#1890FF]"
                      />
                    </div>
                    <div className="mt-1.5 text-[12px] text-[#999999] leading-[20px]">
                      Cron表达式的格式: 秒 分 时 日 月 星期 年[可选]。最小触发间隔为10分钟。
                      <br />
                      <a
                        href="https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L73RmQyArP3OwybmaP?dontjump=true"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0089FF] hover:underline"
                      >
                        了解更多
                      </a>
                    </div>
                  </div>
                )}

                {/* 触发时间 - 单次触发 和 周期触发 */}
                {(triggerMode === 'single' || triggerMode === 'periodic') && (
                  <div>
                    <label className="block text-[14px] text-[#333333] mb-2">
                      <span className="text-[#FF4D4F]">*</span> {triggerMode === 'periodic' ? '首次触发时间' : '触发时间'}
                    </label>
                    {triggerMode === 'single' ? (
                      <>
                        <div
                          ref={singleTriggerInputRef}
                          onClick={() => setShowDateTimePicker(true)}
                          className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[14px] bg-white cursor-pointer flex items-center justify-between hover:border-[#1890FF] transition-colors"
                        >
                          <span className={singleTriggerDate ? 'text-[#333333]' : 'text-[#BFBFBF]'}>
                            {singleTriggerDate
                              ? `${singleTriggerDate.getFullYear()}-${(singleTriggerDate.getMonth() + 1).toString().padStart(2, '0')}-${singleTriggerDate.getDate().toString().padStart(2, '0')} ${singleTriggerDate.getHours().toString().padStart(2, '0')}:${singleTriggerDate.getMinutes().toString().padStart(2, '0')}`
                              : '请选择日期时间'}
                          </span>
                          <Clock className="w-4 h-4 text-gray-400" />
                        </div>
                        {showDateTimePicker && (
                          <DateTimePicker
                            value={singleTriggerDate}
                            onChange={(date) => {
                              setSingleTriggerDate(date);
                            }}
                            onClose={() => setShowDateTimePicker(false)}
                            noOverlay
                            position={
                              singleTriggerInputRef.current
                                ? {
                                    top: singleTriggerInputRef.current.getBoundingClientRect().bottom + 4,
                                    left: singleTriggerInputRef.current.getBoundingClientRect().left,
                                  }
                                : undefined
                            }
                            width={
                              singleTriggerInputRef.current
                                ? singleTriggerInputRef.current.getBoundingClientRect().width
                                : undefined
                            }
                          />
                        )}
                      </>
                    ) : (
                      <>
                        <div
                          ref={periodicTriggerInputRef}
                          onClick={() => setShowPeriodicDateTimePicker(true)}
                          className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[14px] bg-white cursor-pointer flex items-center justify-between hover:border-[#1890FF] transition-colors"
                        >
                          <span className={periodicFirstTriggerDate ? 'text-[#333333]' : 'text-[#BFBFBF]'}>
                            {periodicFirstTriggerDate
                              ? `${periodicFirstTriggerDate.getFullYear()}-${(periodicFirstTriggerDate.getMonth() + 1).toString().padStart(2, '0')}-${periodicFirstTriggerDate.getDate().toString().padStart(2, '0')} ${periodicFirstTriggerDate.getHours().toString().padStart(2, '0')}:${periodicFirstTriggerDate.getMinutes().toString().padStart(2, '0')}`
                              : '请选择日期时间'}
                          </span>
                          <Clock className="w-4 h-4 text-gray-400" />
                        </div>
                        {showPeriodicDateTimePicker && (
                          <DateTimePicker
                            value={periodicFirstTriggerDate}
                            onChange={(date) => {
                              setPeriodicFirstTriggerDate(date);
                            }}
                            onClose={() => setShowPeriodicDateTimePicker(false)}
                            noOverlay
                            position={
                              periodicTriggerInputRef.current
                                ? {
                                    top: periodicTriggerInputRef.current.getBoundingClientRect().bottom + 4,
                                    left: periodicTriggerInputRef.current.getBoundingClientRect().left,
                                  }
                                : undefined
                            }
                            width={
                              periodicTriggerInputRef.current
                                ? periodicTriggerInputRef.current.getBoundingClientRect().width
                                : undefined
                            }
                          />
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* 跳过法定节假日 - 仅周期触发 */}
                {triggerMode === 'periodic' && (
                  <div>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={skipHolidays}
                        onChange={(e) => setSkipHolidays(e.target.checked)}
                        className="w-4 h-4 rounded border-[#D9D9D9] text-[#1890FF] focus:ring-[#1890FF] focus:ring-offset-0 cursor-pointer"
                      />
                      <span className="ml-2 text-[14px] text-[#333333]">跳过法定节假日</span>
                    </label>
                  </div>
                )}

                {/* 结束时间 - 周期触发 和 cron */}
                {(triggerMode === 'periodic' || triggerMode === 'cron') && (
                  <div>
                    <label className="block text-[14px] text-[#333333] mb-2">
                      <span className="text-[#FF4D4F]">*</span> 结束时间
                    </label>
                    <div className="relative">
                      <select
                        value={endMode}
                        onChange={(e) => setEndMode(e.target.value)}
                        className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[14px] text-[#333333] bg-white appearance-none focus:outline-none focus:border-[#1890FF]"
                      >
                        {(triggerMode === 'cron' ? cronEndOptions : endOptions).map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {endMode === '于指定日期结束' && (
                      <div className="mt-3">
                        <label className="block text-[14px] text-[#333333] mb-2">
                          <span className="text-[#FF4D4F]">*</span> 结束日期
                        </label>
                        <div
                          ref={endDateInputRef}
                          onClick={() => setShowEndDatePicker(true)}
                          className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[14px] bg-white cursor-pointer flex items-center justify-between hover:border-[#1890FF] transition-colors"
                        >
                          <span className={endDate ? 'text-[#333333]' : 'text-[#BFBFBF]'}>
                            {endDate
                              ? `${endDate.getFullYear()}-${(endDate.getMonth() + 1).toString().padStart(2, '0')}-${endDate.getDate().toString().padStart(2, '0')}`
                              : '请选择日期'}
                          </span>
                          <Calendar className="w-4 h-4 text-gray-400" />
                        </div>
                        {showEndDatePicker && (
                          <DateTimePicker
                            value={endDate}
                            onChange={(date) => {
                              setEndDate(date);
                            }}
                            onClose={() => setShowEndDatePicker(false)}
                            noOverlay
                            dateOnly
                            anchorRect={
                              endDateInputRef.current
                                ? {
                                    top: endDateInputRef.current.getBoundingClientRect().top,
                                    bottom: endDateInputRef.current.getBoundingClientRect().bottom,
                                    left: endDateInputRef.current.getBoundingClientRect().left,
                                    width: endDateInputRef.current.getBoundingClientRect().width,
                                  }
                                : undefined
                            }
                            width={
                              endDateInputRef.current
                                ? endDateInputRef.current.getBoundingClientRect().width
                                : undefined
                            }
                          />
                        )}
                      </div>
                    )}
                    {endMode === '重复一定次数后' && (
                      <div className="mt-3">
                        <label className="block text-[14px] text-[#333333] mb-2">
                          <span className="text-[#FF4D4F]">*</span> 重复次数
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={repeatCount}
                            onChange={(e) => {
                              const v = parseInt(e.target.value);
                              if (!isNaN(v)) {
                                if (v < 1) setRepeatCount(1);
                                else if (v > 100) setRepeatCount(100);
                                else setRepeatCount(v);
                              }
                            }}
                            onBlur={() => {
                              if (repeatCount < 1) setRepeatCount(1);
                              if (repeatCount > 100) setRepeatCount(100);
                            }}
                            className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[14px] text-[#333333] bg-white focus:outline-none focus:border-[#1890FF]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 时区 - 所有模式 */}
                <div>
                  <label className="block text-[14px] text-[#333333] mb-2">
                    <span className="text-[#FF4D4F]">*</span> 时区
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value="(GMT+08:00) 北京"
                      disabled
                      className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[14px] text-[#333333] bg-gray-50 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* 未来触发时间预览 - 周期触发 和 cron */}
                {(triggerMode === 'periodic' || triggerMode === 'cron') && (
                  <div className="pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-[14px] font-medium text-[#262626]">未来5次触发时间</div>
                      <button
                        onClick={() => setShowPreview(!showPreview)}
                        className="text-[14px] text-[#1890FF] hover:underline"
                      >
                        预览
                      </button>
                    </div>
                    {showPreview && (
                      <div className="w-full min-h-[120px] bg-[#FAFAFA] border border-[#F0F0F0] rounded p-3">
                        {previewTimes.map((time, index) => (
                          <div key={index} className="text-[14px] text-[#666666] leading-6">
                            {time}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'output' && (
            <div className="pt-4">
              {/* 树形导航控件 */}
              <div>
                {/* 父节点行 */}
                <div
                  className="flex items-center h-8 cursor-pointer rounded transition-colors duration-150 hover:bg-[#F5F7FA]"
                  style={{ gap: '8px' }}
                  onClick={() => setTreeExpanded(!treeExpanded)}
                >
                  {/* 折叠图标 */}
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    className="flex-shrink-0 transition-transform duration-150"
                    style={{ transform: treeExpanded ? 'rotate(0deg)' : 'rotate(-90deg)', color: '#B5BBC6' }}
                  >
                    <path d="M4.5 6L8 9.5L11.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  </svg>

                  {/* 业务图标 - 时钟 */}
                  <div className="w-4 h-4 flex-shrink-0 flex items-center justify-center rounded" style={{ backgroundColor: '#E6F7FF' }}>
                    <Clock className="w-3 h-3" style={{ color: '#0089FF' }} />
                  </div>

                  {/* 文本 */}
                  <span style={{ fontSize: '14px', color: '#171A1D' }}>定时触发</span>
                </div>

                {/* 子节点区域 */}
                {treeExpanded && (
                  <div className="relative">
                    {/* 竖线 - 对齐父节点的业务图标中心 (chevron 16px + gap 8px + icon半宽 8px = 32px) */}
                    <div
                      className="absolute"
                      style={{
                        left: '32px',
                        top: '0',
                        bottom: '16px',
                        width: '1px',
                        backgroundColor: '#D9D9D9',
                      }}
                    />

                    {/* 子节点行 */}
                    <div
                      className="flex items-center justify-between h-8 rounded transition-colors duration-150 hover:bg-[#F5F7FA]"
                      style={{ paddingLeft: '49px' }}
                    >
                      {/* 左侧：L型连接线 + 文本 */}
                      <div className="flex items-center relative" style={{ gap: '8px' }}>
                        {/* 横线 - L型折线的横向部分 */}
                        <div
                          className="absolute"
                          style={{
                            left: '-17px',
                            top: '50%',
                            width: '14px',
                            height: '1px',
                            backgroundColor: '#D9D9D9',
                          }}
                        />
                        <span style={{ fontSize: '14px', color: '#171A1D' }}>节点配置</span>
                      </div>

                      {/* 右侧：辅助文本 */}
                      <span style={{ fontSize: '12px', color: '#858E99' }}>对象</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 底部操作栏已移除 — 配置变化时自动保存到画布 */}
      </div>
    </>
  );
}