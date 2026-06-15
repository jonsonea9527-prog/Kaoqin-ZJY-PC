import React, { useState } from 'react';
import { X, ChevronDown, Trash2, Plus } from 'lucide-react';
import type { BranchData } from './ConditionBranchConfig';

interface ParallelBranchConfigProps {
  onClose: () => void;
  branches: BranchData[];
  onBranchesChange: (branches: BranchData[]) => void;
}

const PARALLEL_BRANCH_ICON = 'https://img.alicdn.com/imgextra/i3/O1CN01OiX3st1XzlDPQd4OV_!!6000000002995-55-tps-24-24.svg';

export function ParallelBranchConfig({ onClose, branches, onBranchesChange }: ParallelBranchConfigProps) {
  const [activeTab, setActiveTab] = useState<'config' | 'output'>('config');
  const [expandedBranches, setExpandedBranches] = useState<Record<string, boolean>>(() => {
    const expanded: Record<string, boolean> = {};
    branches.forEach(b => { expanded[b.id] = true; });
    return expanded;
  });

  const toggleBranch = (branchId: string) => {
    setExpandedBranches(prev => ({ ...prev, [branchId]: !prev[branchId] }));
  };

  const updateBranchName = (branchId: string, name: string) => {
    onBranchesChange(branches.map(b => b.id === branchId ? { ...b, name } : b));
  };

  const deleteBranch = (branchId: string) => {
    if (branches.length > 2) {
      onBranchesChange(branches.filter(b => b.id !== branchId));
    }
  };

  const addBranch = () => {
    const newBranch: BranchData = {
      id: Date.now().toString(),
      name: `分支${branches.length + 1}`,
      isDefault: false,
    };
    onBranchesChange([...branches, newBranch]);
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
            <img src={PARALLEL_BRANCH_ICON} alt="并行分支" className="w-5 h-5" />
            <span style={{ fontSize: '14px', color: '#1F2329', fontWeight: 700 }}>并行分支</span>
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
                  {/* 分支标题行 - 带删除按钮 */}
                  <div
                    className="flex items-center justify-between"
                    style={{ padding: '6px 0' }}
                  >
                    <div
                      className="flex items-center gap-2 cursor-pointer"
                      onClick={() => toggleBranch(branch.id)}
                    >
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 transition-transform ${expandedBranches[branch.id] ? '' : '-rotate-90'}`}
                      />
                      <span style={{ fontSize: '14px', color: '#1F2329', fontWeight: 600 }}>
                        分支
                      </span>
                    </div>
                    {/* 删除按钮 */}
                    <button
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                      style={{ opacity: branches.length <= 2 ? 0.3 : 1 }}
                      onClick={() => deleteBranch(branch.id)}
                      disabled={branches.length <= 2}
                      title={branches.length <= 2 ? '至少保留两个分支' : '删除分支'}
                    >
                      <Trash2 className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>

                  {expandedBranches[branch.id] && (
                    <div style={{ paddingLeft: '24px', marginTop: '8px' }}>
                      {/* 名称字段 */}
                      <div>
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
                    </div>
                  )}
                </div>
              ))}

              {/* 添加分支按钮 */}
              <button
                className="flex items-center gap-1 border border-gray-200 rounded bg-white hover:bg-gray-50 transition-colors"
                style={{
                  height: '32px',
                  padding: '0 14px',
                  fontSize: '13px',
                  color: '#595959',
                  borderRadius: '5px',
                }}
                onClick={addBranch}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>添加分支</span>
              </button>
            </div>
          )}

          {activeTab === 'output' && (
            <div className="pt-6 text-center" style={{ color: '#C9CDD4', fontSize: '13px' }}>
              暂无输出配置
            </div>
          )}
        </div>
      </div>
    </>
  );
}
