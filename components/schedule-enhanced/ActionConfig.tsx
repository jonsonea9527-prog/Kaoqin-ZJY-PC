import React, { useState, useEffect } from 'react';
import { X, ChevronDown, ChevronRight, Plus, Info, Trash2 } from 'lucide-react';
import { InsertVariablePanel, VariableItem } from './InsertVariablePanel';
import { RobotMessageConfig, RobotMessageConfigData } from './RobotMessageConfig';

export interface ActionInfo {
  id: string;
  title: string;
  iconUrl?: string;
  icon?: string;
  bgColor?: string;
  category: string;
}

interface ActionConfigProps {
  action: ActionInfo;
  onClose: () => void;
  onBack: () => void;
  onSave?: (actionId: string, config: ActionConfigData) => void;
  initialRobotMsgConfig?: RobotMessageConfigData;
}

export interface ActionConfigData {
  errorHandling: 'terminate' | 'ignore' | 'retry';
  retryCount: number;
  retryInterval: number;
  retryFailAction: 'terminate' | 'ignore';
}

// 条件筛选相关类型
interface ConditionRow {
  id: string;
  variable: string;
  operator: string;
  value: string;
}

interface ConditionGroup {
  id: string;
  logic: 'and'; // rows within a group are AND
  rows: ConditionRow[];
}

// groups are joined by OR

const operatorOptions = [
  { value: '', label: '选择...' },
  { value: 'eq', label: '等于' },
  { value: 'neq', label: '不等于' },
  { value: 'gt', label: '大于' },
  { value: 'gte', label: '大于等于' },
  { value: 'lt', label: '小于' },
  { value: 'lte', label: '小于等于' },
  { value: 'contains', label: '包含' },
  { value: 'not_contains', label: '不包含' },
  { value: 'is_empty', label: '为空' },
  { value: 'not_empty', label: '不为空' },
];

const variableOptions = [
  { value: '', label: '请选择变量' },
  { value: 'attendance_status', label: '考勤状态' },
  { value: 'punch_time', label: '打卡时间' },
  { value: 'dept_name', label: '部门名称' },
  { value: 'employee_name', label: '员工姓名' },
  { value: 'leave_type', label: '请假类型' },
  { value: 'work_hours', label: '工作时长' },
];

function createRow(): ConditionRow {
  return { id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, variable: '', operator: '', value: '' };
}

function createGroup(): ConditionGroup {
  return { id: `g_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, logic: 'and', rows: [createRow()] };
}

export function ActionConfig({ action, onClose, onBack, onSave, initialRobotMsgConfig }: ActionConfigProps) {
  const isFilter = action.id === 'filter';
  const isRobotMessage = action.id === 'send_message';
  const [activeTab, setActiveTab] = useState<'config' | 'output' | 'error'>('config');
  const [showActionDropdown, setShowActionDropdown] = useState(false);
  const [outputTreeExpanded, setOutputTreeExpanded] = useState(true);
  const [showDetailDoc, setShowDetailDoc] = useState(false);

  // 错误处理状态
  const [errorHandling, setErrorHandling] = useState<'terminate' | 'ignore' | 'retry'>('terminate');
  const [showErrorDropdown, setShowErrorDropdown] = useState(false);
  const [retryCount, setRetryCount] = useState<number | ''>('');
  const [retryInterval, setRetryInterval] = useState<number | ''>('');
  const [retryFailAction, setRetryFailAction] = useState<'terminate' | 'ignore'>('terminate');
  const [showRetryFailDropdown, setShowRetryFailDropdown] = useState(false);

  // 条件筛选状态
  const [conditionGroups, setConditionGroups] = useState<ConditionGroup[]>([createGroup()]);
  const [showInsertVariable, setShowInsertVariable] = useState(false);
  const [activeInsertTarget, setActiveInsertTarget] = useState<{ groupIndex: number; rowIndex: number } | null>(null);
  // 机器人消息插入变量目标
  const [robotMsgVarTarget, setRobotMsgVarTarget] = useState<'title' | 'content' | null>(null);

  // 机器人发消息配置状态
  const [robotMsgConfig, setRobotMsgConfig] = useState<RobotMessageConfigData>(initialRobotMsgConfig || {
    recipients: [],
    groups: [],
    visibleScope: [],
    title: '',
    content: '',
    buttons: [],
  });

  // Dropdown states for condition rows
  const [openVarDropdown, setOpenVarDropdown] = useState<string | null>(null);
  const [openOpDropdown, setOpenOpDropdown] = useState<string | null>(null);

  const errorOptions = [
    { value: 'terminate' as const, label: '终止流程' },
    { value: 'ignore' as const, label: '忽略节点出错，继续执行' },
    { value: 'retry' as const, label: '从当前节点重试' },
  ];

  const retryFailOptions = [
    { value: 'terminate' as const, label: '终止流程' },
    { value: 'ignore' as const, label: '忽略节点出错，继续执行' },
  ];

  // 自动保存
  useEffect(() => {
    if (onSave) {
      onSave(action.id, {
        errorHandling,
        retryCount: typeof retryCount === 'number' ? retryCount : 1,
        retryInterval: typeof retryInterval === 'number' ? retryInterval : 1,
        retryFailAction,
      });
    }
  }, [errorHandling, retryCount, retryInterval, retryFailAction]);

  const tabs = isFilter
    ? [
        { key: 'config' as const, label: '配置' },
        { key: 'output' as const, label: '输出' },
      ]
    : [
        { key: 'config' as const, label: '配置' },
        { key: 'output' as const, label: '输出' },
        { key: 'error' as const, label: '错误处理' },
      ];

  // 条件筛选操作
  const updateRow = (groupIdx: number, rowIdx: number, field: keyof ConditionRow, value: string) => {
    setConditionGroups(prev => {
      const updated = [...prev];
      const group = { ...updated[groupIdx] };
      const rows = [...group.rows];
      rows[rowIdx] = { ...rows[rowIdx], [field]: value };
      group.rows = rows;
      updated[groupIdx] = group;
      return updated;
    });
  };

  const addAndRow = (groupIdx: number) => {
    setConditionGroups(prev => {
      const updated = [...prev];
      const group = { ...updated[groupIdx] };
      group.rows = [...group.rows, createRow()];
      updated[groupIdx] = group;
      return updated;
    });
  };

  const addOrGroup = () => {
    setConditionGroups(prev => [...prev, createGroup()]);
  };

  const deleteRow = (groupIdx: number, rowIdx: number) => {
    setConditionGroups(prev => {
      const updated = [...prev];
      const group = { ...updated[groupIdx] };
      if (group.rows.length <= 1) {
        // If last row in group, remove entire group (unless it's the last group)
        if (updated.length > 1) {
          return updated.filter((_, i) => i !== groupIdx);
        }
        return prev; // Keep at least one group with one row
      }
      group.rows = group.rows.filter((_, i) => i !== rowIdx);
      updated[groupIdx] = group;
      return updated;
    });
  };

  const handleInsertVariable = (variable: VariableItem) => {
    if (robotMsgVarTarget) {
      // 插入到机器人消息的标题或内容
      if (robotMsgVarTarget === 'title') {
        setRobotMsgConfig(prev => ({ ...prev, title: prev.title + variable.name }));
      } else {
        setRobotMsgConfig(prev => ({ ...prev, content: prev.content + variable.name }));
      }
      setRobotMsgVarTarget(null);
    } else if (activeInsertTarget) {
      updateRow(activeInsertTarget.groupIndex, activeInsertTarget.rowIndex, 'value', variable.name);
    }
    setShowInsertVariable(false);
    setActiveInsertTarget(null);
  };

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div
        className="fixed inset-0 bg-[rgba(0,0,0,0)] bg-opacity-0 z-[102]"
        onClick={onBack}
      />

      {/* 插入变量面板 */}
      {showInsertVariable && (
        <InsertVariablePanel
          onClose={() => {
            setShowInsertVariable(false);
            setActiveInsertTarget(null);
          }}
          onSelect={handleInsertVariable}
        />
      )}

      {/* 次级侧边栏 */}
      <div
        className="w-[490px] bg-white flex flex-col absolute right-0 top-0 bottom-0 z-[103] animate-slide-in-right"
        style={{ boxShadow: '-4px 0 12px rgba(0,0,0,0.1)', borderRadius: '5px' }}
      >
        {/* 1. 顶部标题区域 */}
        <div className="h-[46px] bg-white border-b border-[#F0F0F0] flex items-center px-4">
          <div className="flex items-center gap-3">
            {/* 功能logo */}
            {action.iconUrl ? (
              <img
                src={action.iconUrl}
                alt={action.title}
                className="w-5 h-5"
              />
            ) : (
              <div className={`w-5 h-5 ${action.bgColor || 'bg-blue-100'} rounded flex items-center justify-center text-xs`}>
                {action.icon || '⚡'}
              </div>
            )}
            {/* 功能名称 */}
            <span className="text-[12px] font-medium text-gray-900" style={{ fontWeight: 'normal' }}>{action.category}</span>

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

        {/* 2. 动作选择下拉框 / 条件筛选标题 */}
        <div className="px-4 py-4 border-b border-[#F0F0F0]">
          {isFilter ? (
            <div className="relative">
              <button
                onClick={() => setShowDetailDoc(!showDetailDoc)}
                className="w-full h-10 px-3 border border-[#D9D9D9] rounded bg-white flex items-center justify-between hover:border-[#1890FF] transition-all"
                style={{ borderRadius: '5px' }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[14px] text-[#333333]" style={{ fontWeight: 'bold' }}>条件筛选</span>
                  <Info className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <div className="flex items-center gap-1">
                  <span style={{ fontSize: '13px', color: '#0089FF' }}>详细文档</span>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showDetailDoc ? 'rotate-180' : ''}`} />
                </div>
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowActionDropdown(!showActionDropdown)}
                className="w-full h-10 px-3 border border-[#D9D9D9] rounded bg-white flex items-center justify-between hover:border-[#1890FF] focus:border-[#1890FF] focus:shadow-[0_0_0_2px_rgba(24,144,255,0.2)] transition-all"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[14px] text-[#333333]" style={{ fontWeight: 'bold' }}>{action.title}</span>
                  {isRobotMessage && <Info className="w-3.5 h-3.5 text-gray-400" />}
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showActionDropdown ? 'transform rotate-180' : ''}`} />
              </button>

              {showActionDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-10">
                  <div
                    className="flex flex-col justify-center px-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer border-b border-[#F0F0F0]"
                    style={{ height: '44px' }}
                    onClick={() => setShowActionDropdown(false)}
                  >
                    <div className="text-[14px] text-[#333333]">{action.title}</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. 配置/输出/错误处理 Tab */}
        <div className="px-4 pt-4">
          <div className="flex gap-8 border-b border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`pb-3 relative transition-colors ${activeTab === tab.key ? 'text-[#262626] font-medium' : 'text-[#666666]'} text-[12px]`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1890FF]" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 4. 内容区域 */}
        <div className="flex-1 overflow-auto px-4 pb-6">
          {/* 配置 Tab */}
          {activeTab === 'config' && (
            <div className="pt-6">
              {isFilter ? (
                /* ===== 条件筛选配置 ===== */
                <div>
                  {/* 条件标签 */}
                  <div className="flex items-center gap-1 mb-3">
                    <span style={{ color: '#FF4D4F', fontSize: '13px' }}>*</span>
                    <span style={{ fontSize: '13px', color: '#1F2329' }}>条件</span>
                  </div>

                  {/* 条件组列表 */}
                  {conditionGroups.map((group, groupIdx) => (
                    <div key={group.id}>
                      {/* OR 分隔符 */}
                      {groupIdx > 0 && (
                        <div className="flex items-center my-3">
                          <button
                            className="flex items-center gap-1 px-3 py-1.5 border border-[#E8E8E8] rounded bg-white hover:bg-gray-50 transition-colors"
                            style={{ fontSize: '13px', color: '#1F2329', borderRadius: '4px' }}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>或者</span>
                          </button>
                        </div>
                      )}

                      {/* 条件组框 */}
                      <div
                        className="rounded"
                        style={{
                          backgroundColor: '#F8F9FA',
                          padding: '12px',
                          borderRadius: '6px',
                        }}
                      >
                        {group.rows.map((row, rowIdx) => (
                          <div key={row.id}>
                            {/* AND 分隔符 */}
                            {rowIdx > 0 && (
                              <div className="flex items-center my-2">
                                <span style={{ fontSize: '12px', color: '#999' }}>并且</span>
                              </div>
                            )}

                            {/* 条件行 */}
                            <div className="flex items-center gap-2">
                              {/* 变量选择 */}
                              <div className="relative" style={{ minWidth: '110px' }}>
                                <button
                                  onClick={() => setOpenVarDropdown(openVarDropdown === row.id ? null : row.id)}
                                  className="h-8 px-2.5 border border-[#D9D9D9] rounded bg-white flex items-center gap-1 hover:border-[#1890FF] transition-all w-full"
                                  style={{ borderRadius: '4px', fontSize: '12px' }}
                                >
                                  <span className="truncate" style={{ color: row.variable ? '#333' : '#BFBFBF' }}>
                                    {row.variable ? variableOptions.find(v => v.value === row.variable)?.label || row.variable : '请选择变量'}
                                  </span>
                                  <ChevronDown className="w-3 h-3 text-gray-400 flex-shrink-0 ml-auto" />
                                </button>
                                {openVarDropdown === row.id && (
                                  <div className="absolute top-full left-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-20" style={{ minWidth: '160px', borderRadius: '5px' }}>
                                    {variableOptions.filter(v => v.value).map(opt => (
                                      <div
                                        key={opt.value}
                                        className="flex items-center px-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                                        style={{ height: '34px', fontSize: '12px', color: row.variable === opt.value ? '#0089FF' : '#333' }}
                                        onClick={() => {
                                          updateRow(groupIdx, rowIdx, 'variable', opt.value);
                                          setOpenVarDropdown(null);
                                        }}
                                      >
                                        {opt.label}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* 运算符选择 */}
                              <div className="relative" style={{ minWidth: '80px' }}>
                                <button
                                  onClick={() => setOpenOpDropdown(openOpDropdown === row.id ? null : row.id)}
                                  className="h-8 px-2.5 border border-[#D9D9D9] rounded bg-white flex items-center gap-1 hover:border-[#1890FF] transition-all w-full"
                                  style={{ borderRadius: '4px', fontSize: '12px' }}
                                >
                                  <span className="truncate" style={{ color: row.operator ? '#333' : '#BFBFBF' }}>
                                    {row.operator ? operatorOptions.find(o => o.value === row.operator)?.label || row.operator : '选择...'}
                                  </span>
                                  <ChevronDown className="w-3 h-3 text-gray-400 flex-shrink-0 ml-auto" />
                                </button>
                                {openOpDropdown === row.id && (
                                  <div className="absolute top-full left-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-20" style={{ minWidth: '140px', borderRadius: '5px' }}>
                                    {operatorOptions.filter(o => o.value).map(opt => (
                                      <div
                                        key={opt.value}
                                        className="flex items-center px-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                                        style={{ height: '34px', fontSize: '12px', color: row.operator === opt.value ? '#0089FF' : '#333' }}
                                        onClick={() => {
                                          updateRow(groupIdx, rowIdx, 'operator', opt.value);
                                          setOpenOpDropdown(null);
                                        }}
                                      >
                                        {opt.label}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* 值输入 + 插入变量按钮 */}
                              <div className="flex-1 relative flex items-center">
                                <input
                                  type="text"
                                  value={row.value}
                                  onChange={(e) => updateRow(groupIdx, rowIdx, 'value', e.target.value)}
                                  placeholder="请输入"
                                  className="w-full h-8 pl-2.5 pr-8 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:shadow-[0_0_0_2px_rgba(24,144,255,0.2)] focus:outline-none transition-all"
                                  style={{ borderRadius: '4px', fontSize: '12px' }}
                                />
                                <button
                                  className="absolute right-2 top-1/2 -translate-y-1/2 hover:opacity-80 transition-opacity"
                                  onClick={() => {
                                    setActiveInsertTarget({ groupIndex: groupIdx, rowIndex: rowIdx });
                                    setShowInsertVariable(true);
                                  }}
                                >
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="9" cy="9" r="8.5" stroke="#0089FF" fill="white" />
                                    <path d="M9 5.5V12.5M5.5 9H12.5" stroke="#0089FF" strokeWidth="1.5" strokeLinecap="round" />
                                  </svg>
                                </button>
                              </div>

                              {/* 删除按钮 - 多行时显示 */}
                              {(group.rows.length > 1 || conditionGroups.length > 1) && (
                                <button
                                  className="p-1 hover:bg-gray-200 rounded transition-colors flex-shrink-0"
                                  onClick={() => deleteRow(groupIdx, rowIdx)}
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-gray-400" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}

                        {/* + 并且 按钮 */}
                        <button
                          className="flex items-center gap-1 mt-3 hover:opacity-80 transition-opacity"
                          style={{ fontSize: '13px', color: '#1F2329' }}
                          onClick={() => addAndRow(groupIdx)}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span style={{ fontWeight: 500 }}>并且</span>
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* + 或者 按钮 */}
                  <button
                    className="flex items-center gap-1 mt-3 px-3 py-1.5 border border-[#E8E8E8] rounded bg-white hover:bg-gray-50 transition-colors"
                    style={{ fontSize: '13px', color: '#1F2329', borderRadius: '4px' }}
                    onClick={addOrGroup}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span style={{ fontWeight: 500 }}>或者</span>
                  </button>

                  {/* 提示文字 */}
                  <p style={{ fontSize: '12px', color: '#999', marginTop: '16px', lineHeight: '20px' }}>
                    只有满足设定的条件时，流程才会继续向下执行；否则流程将在此步骤终止
                  </p>
                </div>
              ) : isRobotMessage ? (
                /* ===== 机器人发消息配置 ===== */
                <RobotMessageConfig
                  config={robotMsgConfig}
                  onChange={setRobotMsgConfig}
                  onInsertVariable={(target) => {
                    setRobotMsgVarTarget(target);
                    setShowInsertVariable(true);
                  }}
                />
              ) : (
                /* ===== 通用配置占位 ===== */
                <div className="flex flex-col items-center justify-center py-12" style={{ color: '#999' }}>
                  <span style={{ fontSize: '13px' }}>请根据所选动作完成配置</span>
                </div>
              )}
              {/* 底部空白区域 */}
              <div style={{ height: '100px' }} />
            </div>
          )}

          {/* 输出 Tab */}
          {activeTab === 'output' && (
            <div className="pt-6">
              {/* 输出变量树 */}
              <div>
                <div
                  className="flex items-center gap-2 cursor-pointer py-1.5"
                  onClick={() => setOutputTreeExpanded(!outputTreeExpanded)}
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 text-gray-400 transition-transform ${outputTreeExpanded ? 'rotate-90' : ''}`}
                  />
                  <span style={{ fontSize: '13px', color: '#333' }}>{action.title}</span>
                </div>
                {outputTreeExpanded && (
                  <div className="ml-5 border-l border-[#E8E8E8] pl-4 py-1">
                    {isRobotMessage ? (
                      <>
                        <div className="flex items-center gap-2 py-1.5">
                          <span className="inline-block px-1 rounded text-[10px]" style={{ backgroundColor: '#E6F7FF', color: '#1890FF' }}>String</span>
                          <span style={{ fontSize: '13px', color: '#333' }}>processQueryKey</span>
                        </div>
                        <div className="flex items-center gap-2 py-1.5">
                          <span className="inline-block px-1 rounded text-[10px]" style={{ backgroundColor: '#E6F7FF', color: '#1890FF' }}>String</span>
                          <span style={{ fontSize: '13px', color: '#333' }}>openMsgId</span>
                        </div>
                        <div className="flex items-center gap-2 py-1.5">
                          <span className="inline-block px-1 rounded text-[10px]" style={{ backgroundColor: '#E6F7FF', color: '#1890FF' }}>String</span>
                          <span style={{ fontSize: '13px', color: '#333' }}>sendStatus</span>
                        </div>
                        <div className="flex items-center gap-2 py-1.5">
                          <span className="inline-block px-1 rounded text-[10px]" style={{ backgroundColor: '#FFF7E6', color: '#FA8C16' }}>Array</span>
                          <span style={{ fontSize: '13px', color: '#333' }}>invalidUsers</span>
                        </div>
                        <div className="flex items-center gap-2 py-1.5">
                          <span className="inline-block px-1 rounded text-[10px]" style={{ backgroundColor: '#FFF7E6', color: '#FA8C16' }}>Array</span>
                          <span style={{ fontSize: '13px', color: '#333' }}>forbiddenUsers</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 py-1.5">
                          <span className="inline-block px-1 rounded text-[10px]" style={{ backgroundColor: '#E6F7FF', color: '#1890FF' }}>String</span>
                          <span style={{ fontSize: '13px', color: '#333' }}>执行结果</span>
                        </div>
                        <div className="flex items-center gap-2 py-1.5">
                          <span className="inline-block px-1 rounded text-[10px]" style={{ backgroundColor: '#FFF7E6', color: '#FA8C16' }}>Object</span>
                          <span style={{ fontSize: '13px', color: '#333' }}>返回数据</span>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 错误处理 Tab */}
          {activeTab === 'error' && !isFilter && (
            <div className="pt-6">
              {/* 当节点出错时 */}
              <div>
                <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
                  当节点出错时
                </label>
                <div className="relative">
                  <button
                    onClick={() => setShowErrorDropdown(!showErrorDropdown)}
                    className="w-full h-8 px-3 border border-[#D9D9D9] rounded bg-white flex items-center justify-between hover:border-[#1890FF] transition-all"
                    style={{ borderRadius: '5px' }}
                  >
                    <span style={{ fontSize: '13px', color: '#333333' }}>
                      {errorOptions.find(o => o.value === errorHandling)?.label}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showErrorDropdown ? 'transform rotate-180' : ''}`} />
                  </button>

                  {showErrorDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-10" style={{ borderRadius: '5px' }}>
                      {errorOptions.map((option) => (
                        <div
                          key={option.value}
                          className="flex items-center px-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                          style={{ height: '36px' }}
                          onClick={() => {
                            setErrorHandling(option.value);
                            setShowErrorDropdown(false);
                          }}
                        >
                          <span style={{ fontSize: '13px', color: errorHandling === option.value ? '#0089FF' : '#333333' }}>
                            {option.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 从当前节点重试时展示的额外字段 */}
              {errorHandling === 'retry' && (
                <div style={{ marginTop: '16px' }}>
                  {/* 提示文字 */}
                  <div
                    className="rounded"
                    style={{
                      padding: '10px 12px',
                      backgroundColor: '#FFF7E6',
                      border: '1px solid #FFE58F',
                      borderRadius: '5px',
                      marginBottom: '16px',
                    }}
                  >
                    <span style={{ fontSize: '12px', color: '#595959', lineHeight: '20px' }}>
                      请根据业务情况判断是否需要重试策略处理
                      <a
                        href="https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L73RmQy8b0Edv0kmaP?dontjump=true"
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: '#0089FF', marginLeft: '4px' }}
                        className="hover:underline"
                      >
                        了解更多
                      </a>
                    </span>
                  </div>

                  {/* 重试次数 */}
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
                      重试次数
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={3}
                      value={retryCount}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '') {
                          setRetryCount('');
                        } else {
                          const num = parseInt(val);
                          if (!isNaN(num)) setRetryCount(Math.min(3, Math.max(1, num)));
                        }
                      }}
                      placeholder="重试次数1-3之间"
                      className="w-full h-8 px-3 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:shadow-[0_0_0_2px_rgba(24,144,255,0.2)] focus:outline-none transition-all"
                      style={{ fontSize: '13px', borderRadius: '5px' }}
                    />
                  </div>

                  {/* 重试间隔时间（秒） */}
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
                      重试间隔时间（秒）
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={retryInterval}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '') {
                          setRetryInterval('');
                        } else {
                          const num = parseInt(val);
                          if (!isNaN(num)) setRetryInterval(Math.min(60, Math.max(1, num)));
                        }
                      }}
                      placeholder="重试间隔时间1-60之间"
                      className="w-full h-8 px-3 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:shadow-[0_0_0_2px_rgba(24,144,255,0.2)] focus:outline-none transition-all"
                      style={{ fontSize: '13px', borderRadius: '5px' }}
                    />
                  </div>

                  {/* 重试后仍失败，则 */}
                  <div>
                    <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
                      重试后仍失败，则
                    </label>
                    <div className="relative">
                      <button
                        onClick={() => setShowRetryFailDropdown(!showRetryFailDropdown)}
                        className="w-full h-8 px-3 border border-[#D9D9D9] rounded bg-white flex items-center justify-between hover:border-[#1890FF] transition-all"
                        style={{ borderRadius: '5px' }}
                      >
                        <span style={{ fontSize: '13px', color: '#333333' }}>
                          {retryFailOptions.find(o => o.value === retryFailAction)?.label}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showRetryFailDropdown ? 'transform rotate-180' : ''}`} />
                      </button>

                      {showRetryFailDropdown && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-10" style={{ borderRadius: '5px' }}>
                          {retryFailOptions.map((option) => (
                            <div
                              key={option.value}
                              className="flex items-center px-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                              style={{ height: '36px' }}
                              onClick={() => {
                                setRetryFailAction(option.value);
                                setShowRetryFailDropdown(false);
                              }}
                            >
                              <span style={{ fontSize: '13px', color: retryFailAction === option.value ? '#0089FF' : '#333333' }}>
                                {option.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}