import React, { useState, useEffect } from 'react';
import { ChevronDown, X, BarChart3, Database } from 'lucide-react';

interface DataAssetTriggerConfigProps {
  onClose: () => void;
  onBack: () => void;
  category: string;
  onSave?: (summary: string) => void;
}

export function DataAssetTriggerConfig({ onClose, onBack, category, onSave }: DataAssetTriggerConfigProps) {
  const [activeTab, setActiveTab] = useState('config');
  const [treeExpanded, setTreeExpanded] = useState(true);
  const [showTriggerOptions, setShowTriggerOptions] = useState(false);

  // 配置表单状态
  const [dataSource, setDataSource] = useState('');
  const [metricName, setMetricName] = useState('');
  const [conditionOp, setConditionOp] = useState('大于');
  const [conditionValue, setConditionValue] = useState('');
  const [checkInterval, setCheckInterval] = useState('每5分钟');

  // ===== 自动保存：配置变化时自动同步到画布 =====
  useEffect(() => {
    if (onSave) {
      const parts = [metricName || '指标', conditionOp, conditionValue].filter(Boolean);
      onSave(parts.join(' ') || '数据指标监控');
    }
  }, [dataSource, metricName, conditionOp, conditionValue, checkInterval]);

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
            <div
              className="w-5 h-5 rounded flex items-center justify-center"
              style={{ backgroundColor: '#E0F7FA' }}
            >
              <BarChart3 className="w-3 h-3" style={{ color: '#0891B2' }} />
            </div>
            {/* 功能名称 */}
            <span className="text-[12px] text-gray-900" style={{ fontWeight: 700 }}>{category}</span>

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
              <span className="text-[14px] text-[#333333]" style={{ fontWeight: 700 }}>数据指标条件满足时</span>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showTriggerOptions ? 'transform rotate-180' : ''}`} />
            </button>

            {/* 下拉选项 */}
            {showTriggerOptions && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-10">
                <div
                  className="flex flex-col justify-center px-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                  style={{ height: '66px' }}
                  onClick={() => setShowTriggerOptions(false)}
                >
                  <div className="text-[14px] text-[#333333] mb-0.5">数据指标条件满足时</div>
                  <div className="text-[12px] text-[#999999]">当数据资产平台中的指标满足设定条件时触发</div>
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
              className={`pb-3 relative transition-colors ${activeTab === 'config' ? 'text-[#262626] font-medium' : 'text-[#666666]'} text-[12px]`}
            >
              配置
              {activeTab === 'config' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1890FF]" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('output')}
              className={`pb-3 relative transition-colors ${activeTab === 'output' ? 'text-[#262626] font-medium' : 'text-[#666666]'} text-[12px]`}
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
              <div className="space-y-5">
                {/* 数据源 */}
                <div>
                  <label className="block text-[12px] text-[#333333] mb-2">
                    <span className="text-[#FF4D4F]">*</span> 数据源
                  </label>
                  <div className="relative">
                    <Database className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="选择数据源"
                      value={dataSource}
                      onChange={(e) => setDataSource(e.target.value)}
                      className="w-full h-8 pl-9 pr-3 border border-[#D9D9D9] rounded text-[12px] text-[#333333] bg-white focus:outline-none focus:border-[#1890FF]"
                    />
                  </div>
                </div>

                {/* 指标名称 */}
                <div>
                  <label className="block text-[12px] text-[#333333] mb-2">
                    <span className="text-[#FF4D4F]">*</span> 指标名称
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="选择或输入指标"
                      value={metricName}
                      onChange={(e) => setMetricName(e.target.value)}
                      className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[12px] text-[#333333] bg-white focus:outline-none focus:border-[#1890FF]"
                    />
                  </div>
                </div>

                {/* 触发条件 */}
                <div>
                  <label className="block text-[12px] text-[#333333] mb-2">
                    <span className="text-[#FF4D4F]">*</span> 触发条件
                  </label>
                  <div className="flex gap-2">
                    <div className="relative w-1/3">
                      <select
                        value={conditionOp}
                        onChange={(e) => setConditionOp(e.target.value)}
                        className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[12px] text-[#333333] bg-white appearance-none focus:outline-none focus:border-[#1890FF]"
                      >
                        <option value="大于">大于</option>
                        <option value="小于">小于</option>
                        <option value="等于">等于</option>
                        <option value="大于等于">大于等于</option>
                        <option value="小于等于">小于等于</option>
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                    </div>
                    <input
                      type="text"
                      placeholder="输入阈值"
                      value={conditionValue}
                      onChange={(e) => setConditionValue(e.target.value)}
                      className="flex-1 h-8 px-3 border border-[#D9D9D9] rounded text-[12px] text-[#333333] bg-white focus:outline-none focus:border-[#1890FF]"
                    />
                  </div>
                </div>

                {/* 检查频率 */}
                <div>
                  <label className="block text-[12px] text-[#333333] mb-2">
                    <span className="text-[#FF4D4F]">*</span> 检查频率
                  </label>
                  <div className="relative">
                    <select
                      value={checkInterval}
                      onChange={(e) => setCheckInterval(e.target.value)}
                      className="w-full h-8 px-3 border border-[#D9D9D9] rounded text-[12px] text-[#333333] bg-white appearance-none focus:outline-none focus:border-[#1890FF]"
                    >
                      <option value="每1分钟">每1分钟</option>
                      <option value="每5分钟">每5分钟</option>
                      <option value="每15分钟">每15分钟</option>
                      <option value="每30分钟">每30分钟</option>
                      <option value="每1小时">每1小时</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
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
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    className="flex-shrink-0 transition-transform duration-150"
                    style={{ transform: treeExpanded ? 'rotate(0deg)' : 'rotate(-90deg)', color: '#B5BBC6' }}
                  >
                    <path d="M4.5 6L8 9.5L11.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  </svg>

                  <div className="w-4 h-4 flex-shrink-0 flex items-center justify-center rounded" style={{ backgroundColor: '#E0F7FA' }}>
                    <BarChart3 className="w-3 h-3" style={{ color: '#0891B2' }} />
                  </div>

                  <span style={{ fontSize: '14px', color: '#171A1D' }}>数据资产平台</span>
                </div>

                {/* 子节点区域 */}
                {treeExpanded && (
                  <div className="relative">
                    <div
                      className="absolute"
                      style={{ left: '32px', top: '0', bottom: '16px', width: '1px', backgroundColor: '#D9D9D9' }}
                    />

                    {/* 子节点 - 指标数据 */}
                    <div
                      className="flex items-center justify-between h-8 rounded transition-colors duration-150 hover:bg-[#F5F7FA]"
                      style={{ paddingLeft: '49px' }}
                    >
                      <div className="flex items-center relative" style={{ gap: '8px' }}>
                        <div
                          className="absolute"
                          style={{ left: '-17px', top: '50%', width: '14px', height: '1px', backgroundColor: '#D9D9D9' }}
                        />
                        <span style={{ fontSize: '14px', color: '#171A1D' }}>指标数据</span>
                      </div>
                      <span style={{ fontSize: '12px', color: '#858E99' }}>对象</span>
                    </div>

                    {/* 子节点 - 触发时间 */}
                    <div
                      className="flex items-center justify-between h-8 rounded transition-colors duration-150 hover:bg-[#F5F7FA]"
                      style={{ paddingLeft: '49px' }}
                    >
                      <div className="flex items-center relative" style={{ gap: '8px' }}>
                        <div
                          className="absolute"
                          style={{ left: '-17px', top: '50%', width: '14px', height: '1px', backgroundColor: '#D9D9D9' }}
                        />
                        <span style={{ fontSize: '14px', color: '#171A1D' }}>触发时间</span>
                      </div>
                      <span style={{ fontSize: '12px', color: '#858E99' }}>文本</span>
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