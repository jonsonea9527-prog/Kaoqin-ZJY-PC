import React, { useState } from 'react';
import { X, ChevronDown, Plus } from 'lucide-react';

export interface BranchData {
  id: string;
  name: string;
  isDefault: boolean;
}

interface ConditionBranchConfigProps {
  onClose: () => void;
  branches: BranchData[];
  onBranchesChange: (branches: BranchData[]) => void;
}

const CONDITION_BRANCH_ICON = 'https://img.alicdn.com/imgextra/i2/O1CN01FBR1wx1D1UmhaYQxD_!!6000000000156-55-tps-24-24.svg';

export function ConditionBranchConfig({ onClose, branches, onBranchesChange }: ConditionBranchConfigProps) {
  const [activeTab, setActiveTab] = useState<'config' | 'output'>('config');
  const [expandedBranches, setExpandedBranches] = useState<Record<string, boolean>>(() => {
    const expanded: Record<string, boolean> = {};
    branches.forEach(b => { expanded[b.id] = true; });
    return expanded;
  });
  const [branchModes, setBranchModes] = useState<Record<string, 'form' | 'formula'>>({});

  const toggleBranch = (branchId: string) => {
    setExpandedBranches(prev => ({ ...prev, [branchId]: !prev[branchId] }));
  };

  const getBranchMode = (branchId: string) => branchModes[branchId] || 'form';

  const setBranchMode = (branchId: string, mode: 'form' | 'formula') => {
    setBranchModes(prev => ({ ...prev, [branchId]: mode }));
  };

  const updateBranchName = (branchId: string, name: string) => {
    onBranchesChange(branches.map(b => b.id === branchId ? { ...b, name } : b));
  };

  const addBranch = () => {
    const nonDefaultCount = branches.filter(b => !b.isDefault).length;
    const newBranch: BranchData = {
      id: Date.now().toString(),
      name: `分支${nonDefaultCount + 1}`,
      isDefault: false,
    };
    // Insert before the default branch
    const defaultIndex = branches.findIndex(b => b.isDefault);
    const updated = [...branches];
    if (defaultIndex >= 0) {
      updated.splice(defaultIndex, 0, newBranch);
    } else {
      updated.push(newBranch);
    }
    onBranchesChange(updated);
  };

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div
        className="fixed inset-0 z-[102]"
        onClick={onClose}
      />

      {/* 侧边栏 */}
      <div
        className="w-[490px] bg-white flex flex-col absolute right-0 top-0 bottom-0 z-[103]"
        style={{ boxShadow: '-4px 0 12px rgba(0,0,0,0.1)', borderRadius: '5px' }}
      >
        {/* 头部 */}
        <div className="h-[46px] bg-white border-b border-[#F0F0F0] flex items-center px-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <img src={CONDITION_BRANCH_ICON} alt="条件分支" className="w-5 h-5" />
            <span style={{ fontSize: '14px', color: '#1F2329', fontWeight: 700 }}>条件分支</span>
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
            <div className="pt-4">
              {branches.map((branch) => (
                <div key={branch.id} style={{ marginBottom: '20px' }}>
                  {/* 分支标题 - 可折叠 */}
                  <div
                    className="flex items-center gap-2 cursor-pointer"
                    style={{ padding: '6px 0' }}
                    onClick={() => toggleBranch(branch.id)}
                  >
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 transition-transform ${expandedBranches[branch.id] ? '' : '-rotate-90'}`}
                    />
                    <span style={{ fontSize: '14px', color: '#1F2329', fontWeight: 600 }}>
                      {branch.name}
                    </span>
                  </div>

                  {expandedBranches[branch.id] && (
                    <div style={{ paddingLeft: '24px', marginTop: '8px' }}>
                      {branch.isDefault ? (
                        /* 默认分支 - 提示信息 */
                        <div
                          className="rounded"
                          style={{
                            backgroundColor: '#F5F7FA',
                            padding: '12px',
                            borderRadius: '5px',
                          }}
                        >
                          <span style={{ fontSize: '13px', color: '#86909C', lineHeight: '20px' }}>
                            无需设置条件，其他分支均不满足时自动执行默认分支
                          </span>
                        </div>
                      ) : (
                        /* 普通分支 - 条件配置 */
                        <div>
                          {/* 名称字段 */}
                          <div style={{ marginBottom: '16px' }}>
                            <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
                              名称
                            </label>
                            <input
                              type="text"
                              value={branch.name}
                              onChange={(e) => updateBranchName(branch.id, e.target.value)}
                              className="w-full h-8 px-3 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none transition-all"
                              style={{ fontSize: '13px', borderRadius: '5px' }}
                            />
                          </div>

                          {/* 分支条件 */}
                          <div style={{ marginBottom: '16px' }}>
                            <div className="flex items-center justify-between" style={{ marginBottom: '10px' }}>
                              <label style={{ fontSize: '13px', color: '#1F2329' }}>
                                <span style={{ color: '#FF4D4F', marginRight: '4px' }}>*</span>
                                分支条件
                              </label>
                              {/* 分段控制器 */}
                              <div
                                className="flex items-center"
                                style={{
                                  height: '28px',
                                  backgroundColor: '#F0F2F5',
                                  borderRadius: '4px',
                                  padding: '2px',
                                }}
                              >
                                {([
                                  { key: 'form' as const, label: '表单模式' },
                                  { key: 'formula' as const, label: '公式模式' },
                                ]).map(mode => (
                                  <button
                                    key={mode.key}
                                    onClick={() => setBranchMode(branch.id, mode.key)}
                                    className="flex items-center justify-center transition-all duration-200"
                                    style={{
                                      padding: '0 12px',
                                      height: '24px',
                                      fontSize: '12px',
                                      borderRadius: '3px',
                                      ...(getBranchMode(branch.id) === mode.key
                                        ? {
                                            backgroundColor: '#fff',
                                            color: '#171A1D',
                                            fontWeight: 500,
                                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                          }
                                        : {
                                            backgroundColor: 'transparent',
                                            color: '#595959',
                                          }),
                                    }}
                                  >
                                    {mode.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {getBranchMode(branch.id) === 'form' ? (
                              <div>
                                {/* 条件行 */}
                                <div className="flex items-center gap-2" style={{ marginBottom: '12px' }}>
                                  <select
                                    className="h-8 px-2 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none transition-all"
                                    style={{ fontSize: '12px', borderRadius: '5px', flex: '1 1 0', minWidth: 0, color: '#BFBFBF' }}
                                    defaultValue=""
                                  >
                                    <option value="" disabled>请选择变量</option>
                                  </select>
                                  <select
                                    className="h-8 px-2 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none transition-all"
                                    style={{ fontSize: '12px', borderRadius: '5px', width: '78px', flexShrink: 0, color: '#BFBFBF' }}
                                    defaultValue=""
                                  >
                                    <option value="" disabled>选择...</option>
                                  </select>
                                  <input
                                    type="text"
                                    placeholder="请输入"
                                    className="h-8 px-2 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none transition-all"
                                    style={{ fontSize: '12px', borderRadius: '5px', flex: '1 1 0', minWidth: 0 }}
                                  />
                                  <button className="w-6 h-6 rounded-full border border-[#0089FF] flex items-center justify-center flex-shrink-0 hover:bg-blue-50 transition-colors">
                                    <Plus className="w-3 h-3 text-[#0089FF]" />
                                  </button>
                                </div>

                                {/* 并且/或者 按钮 */}
                                <div className="flex gap-2">
                                  <button
                                    className="px-3 h-8 border border-dashed border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] hover:text-[#0089FF] transition-colors"
                                    style={{ fontSize: '13px', color: '#595959', borderRadius: '5px' }}
                                  >
                                    + 并且
                                  </button>
                                  <button
                                    className="px-3 h-8 border border-dashed border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] hover:text-[#0089FF] transition-colors"
                                    style={{ fontSize: '13px', color: '#595959', borderRadius: '5px' }}
                                  >
                                    + 或者
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <textarea
                                  placeholder="请输入公式表达式"
                                  className="w-full h-20 px-3 py-2 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none transition-all resize-none"
                                  style={{ fontSize: '12px', borderRadius: '5px' }}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* 添加分支按钮 */}
              <button
                onClick={addBranch}
                className="w-full h-8 border border-dashed border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] hover:text-[#0089FF] transition-colors flex items-center justify-center gap-1"
                style={{ fontSize: '13px', color: '#595959', borderRadius: '5px', marginTop: '4px' }}
              >
                + 添加分支
              </button>
            </div>
          )}

          {activeTab === 'output' && (
            <div className="pt-6">
              <div className="text-center py-8" style={{ color: '#86909C', fontSize: '13px' }}>
                条件分支不产生输出数据
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
