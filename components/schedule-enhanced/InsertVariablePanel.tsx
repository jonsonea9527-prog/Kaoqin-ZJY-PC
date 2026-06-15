import React, { useState } from 'react';
import { X, Settings, Info } from 'lucide-react';

export interface VariableItem {
  id: string;
  name: string;
  type: string; // 日期时间, 人员, 文本, etc.
  hasInfo?: boolean;
}

interface InsertVariablePanelProps {
  onClose: () => void;
  onSelect: (variable: VariableItem) => void;
}

const systemVariables: VariableItem[] = [
  { id: 'today', name: '今天（流程触发时间）', type: '日期时间' },
  { id: 'tomorrow', name: '明天（流程触发时间+1天）', type: '日期时间' },
  { id: 'dayAfterTomorrow', name: '后天（流程触发时间+2天）', type: '日期时间' },
  { id: 'processCreator', name: '流程配置者', type: '人员', hasInfo: true },
  { id: 'triggerOrg', name: '流程触发组织', type: '文本' },
];

export function InsertVariablePanel({ onClose, onSelect }: InsertVariablePanelProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div
      className="bg-white flex flex-col absolute top-0 bottom-0 z-[104]"
      style={{
        width: '300px',
        right: '490px',
        boxShadow: '-4px 0 12px rgba(0,0,0,0.1)',
        borderRadius: '5px',
      }}
    >
      {/* Header */}
      <div className="h-[46px] border-b border-[#F0F0F0] flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span style={{ fontSize: '14px', fontWeight: 500, color: '#1F2329' }}>插入变量</span>
          <button className="p-0.5 hover:bg-gray-100 rounded transition-colors">
            <Settings className="w-3.5 h-3.5 text-gray-400" />
          </button>
        </div>
        <button
          onClick={onClose}
          className="text-[#0089FF] hover:opacity-80 transition-opacity"
          style={{ fontSize: '13px' }}
        >
          使用公式编辑
        </button>
      </div>

      {/* System Variables Section */}
      <div className="flex-1 overflow-auto">
        <div className="px-4 pt-3 pb-2">
          <div
            className="pb-2 border-b border-[#F0F0F0]"
            style={{ fontSize: '13px', fontWeight: 500, color: '#1F2329' }}
          >
            系统变量
          </div>
        </div>

        <div className="px-2">
          {systemVariables.map((variable) => (
            <div
              key={variable.id}
              className="flex items-center justify-between px-2 py-2.5 rounded cursor-pointer transition-colors"
              style={{
                backgroundColor: hoveredId === variable.id ? '#F5F7FA' : 'transparent',
              }}
              onMouseEnter={() => setHoveredId(variable.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => {
                onSelect(variable);
                onClose();
              }}
            >
              <div className="flex items-center gap-1.5">
                <span style={{ fontSize: '13px', color: '#1F2329' }}>{variable.name}</span>
                {variable.hasInfo && (
                  <Info className="w-3.5 h-3.5 text-gray-400" />
                )}
              </div>
              <span style={{ fontSize: '12px', color: '#999' }}>{variable.type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
