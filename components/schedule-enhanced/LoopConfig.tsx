import React, { useState, useEffect } from 'react';
import { X, ChevronDown, Plus, Info } from 'lucide-react';

interface LoopConfigProps {
  onClose: () => void;
  onSave?: (config: LoopConfigData) => void;
}

export interface LoopConfigData {
  loopType: string;
  loopContent: string;
  maxLoopCount: number;
  deduplicate: boolean;
}

const LOOP_ICON = 'https://img.alicdn.com/imgextra/i3/O1CN01ZyKAQ61iAQb6EYPru_!!6000000004372-55-tps-24-24.svg';

export function LoopConfig({ onClose, onSave }: LoopConfigProps) {
  const [activeTab, setActiveTab] = useState<'config' | 'output'>('config');
  const [loopType, setLoopType] = useState('array');
  const [showLoopTypeDropdown, setShowLoopTypeDropdown] = useState(false);
  const [loopContent, setLoopContent] = useState('');
  const [maxLoopCount, setMaxLoopCount] = useState<number | ''>(100);
  const [deduplicate, setDeduplicate] = useState(false);

  const loopTypeOptions = [
    { value: 'array', label: '按数组循环' },
    { value: 'count', label: '按次数循环' },
  ];

  useEffect(() => {
    if (onSave) {
      onSave({
        loopType,
        loopContent,
        maxLoopCount: typeof maxLoopCount === 'number' ? maxLoopCount : 100,
        deduplicate,
      });
    }
  }, [loopType, loopContent, maxLoopCount, deduplicate]);

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div className="fixed inset-0 z-[102]" onClick={onClose} />

      {/* 侧边栏 */}
      <div
        className="w-[490px] bg-white flex flex-col absolute right-0 top-0 bottom-0 z-[103]"
        style={{ boxShadow: '-4px 0 12px rgba(0,0,0,0.1)', borderRadius: '5px' }}
      >
        {/* 头部 */}
        <div className="h-[46px] bg-white border-b border-[#F0F0F0] flex items-center px-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <img src={LOOP_ICON} alt="循环" className="w-5 h-5" />
            <span style={{ fontSize: '14px', color: '#1F2329', fontWeight: 700 }}>循环</span>
          </div>
          <button onClick={onClose} className="ml-auto p-1.5 hover:bg-gray-100 rounded transition-colors">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Tab */}
        <div className="px-4 pt-4 flex-shrink-0">
          <div className="flex gap-8 border-b border-gray-200">
            {([
              { key: 'config' as const, label: '配置' },
              { key: 'output' as const, label: '输出' },
            ]).map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`pb-3 relative transition-colors ${activeTab === tab.key ? 'text-[#262626] font-medium' : 'text-[#666666]'} text-[12px]`}
              >
                {tab.label}
                {activeTab === tab.key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1890FF]" />}
              </button>
            ))}
          </div>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-auto px-4 pb-6">
          {activeTab === 'config' && (
            <div className="pt-6">
              {/* 循环方式 */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
                  <span style={{ color: '#FF4D4F', marginRight: '4px' }}>*</span>
                  循环方式
                </label>
                <div className="relative">
                  <button
                    onClick={() => setShowLoopTypeDropdown(!showLoopTypeDropdown)}
                    className="w-full h-8 px-3 border border-[#D9D9D9] rounded bg-white flex items-center justify-between hover:border-[#1890FF] transition-all"
                    style={{ borderRadius: '5px' }}
                  >
                    <span style={{ fontSize: '13px', color: '#333' }}>
                      {loopTypeOptions.find(o => o.value === loopType)?.label}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showLoopTypeDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  {showLoopTypeDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-10" style={{ borderRadius: '5px' }}>
                      {loopTypeOptions.map(opt => (
                        <div
                          key={opt.value}
                          className="flex items-center px-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                          style={{ height: '36px' }}
                          onClick={() => {
                            setLoopType(opt.value);
                            setShowLoopTypeDropdown(false);
                          }}
                        >
                          <span style={{ fontSize: '13px', color: loopType === opt.value ? '#0089FF' : '#333' }}>
                            {opt.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 循环内容 */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
                  <span style={{ color: '#FF4D4F', marginRight: '4px' }}>*</span>
                  循环内容
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={loopContent}
                    onChange={(e) => setLoopContent(e.target.value)}
                    placeholder="请输入"
                    className="w-full h-8 px-3 pr-10 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none transition-all"
                    style={{ fontSize: '13px', borderRadius: '5px' }}
                  />
                  <button className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#0089FF] flex items-center justify-center hover:bg-[#0070D6] transition-colors">
                    <Plus className="w-3 h-3 text-white" />
                  </button>
                </div>
                <p style={{ fontSize: '12px', color: '#858E99', marginTop: '6px', lineHeight: '18px' }}>
                  请点击加号引用上游节点的输出数据，或输入「数组」类型的标准 JSON 数据
                </p>
              </div>

              {/* 最大循环数据条数 */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
                  <span style={{ color: '#FF4D4F', marginRight: '4px' }}>*</span>
                  最大循环数据条数
                </label>
                <input
                  type="number"
                  value={maxLoopCount}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '') setMaxLoopCount('');
                    else {
                      const num = parseInt(val);
                      if (!isNaN(num) && num > 0) setMaxLoopCount(num);
                    }
                  }}
                  className="w-full h-8 px-3 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none transition-all"
                  style={{ fontSize: '13px', borderRadius: '5px' }}
                />
              </div>

              {/* 去重设置 */}
              <div
                className="flex items-center justify-between"
                style={{ padding: '14px 0', borderTop: '1px solid #F0F0F0' }}
              >
                <div className="flex items-center gap-1.5">
                  <span style={{ fontSize: '13px', color: '#1F2329' }}>对循环内容进行去重</span>
                  <Info className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <button
                  onClick={() => setDeduplicate(!deduplicate)}
                  className="relative flex-shrink-0"
                  style={{
                    width: '36px',
                    height: '20px',
                    borderRadius: '10px',
                    backgroundColor: deduplicate ? '#0089FF' : '#D9D9D9',
                    transition: 'background-color 0.2s',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: '2px',
                      left: deduplicate ? '18px' : '2px',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#fff',
                      transition: 'left 0.2s',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    }}
                  />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'output' && (
            <div className="pt-6">
              <div className="text-center py-8" style={{ color: '#86909C', fontSize: '13px' }}>
                循环节点的输出为当前循环项的数据
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
