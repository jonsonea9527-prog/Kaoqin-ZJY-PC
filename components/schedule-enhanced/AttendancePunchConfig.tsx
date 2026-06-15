import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronUp, X, Check, Edit2, AlertTriangle, Users, Plus } from 'lucide-react';
import { DeptPersonPickerModal, ORG_DATA, collectAllItems } from './DeptPersonPickerModal';
import type { DeptPersonItem } from './DeptPersonPickerModal';

interface AttendancePunchConfigProps {
  onClose: () => void;
  onBack: () => void;
  category: string;
  initialTrigger?: string;
  onSave?: (name: string, summary: string, iconType: string) => void;
}

const TRIGGER_OPTIONS = [
  {
    value: 'employee_punch',
    label: '员工打卡时',
    desc: '当员工完成打卡操作时触发，支持上班/下班打卡',
    icon: Check,
    iconBg: '#E6F9F0',
    iconColor: '#22C55E',
  },
  {
    value: 'result_modified',
    label: '考勤结果被修改时',
    desc: '当考勤结果被管理员手动修改时触发',
    icon: Edit2,
    iconBg: '#FFF7E6',
    iconColor: '#F97316',
  },
  {
    value: 'cheat_punch',
    label: '作弊打卡时',
    desc: '当系统检测到异常打卡行为时触发',
    icon: AlertTriangle,
    iconBg: '#FEF2F2',
    iconColor: '#EF4444',
  },
];

// ===== 考勤组数据 =====
const ATTENDANCE_GROUPS = [
  { id: '1', name: '办公室打卡门考勤组' },
  { id: '2', name: '假期工作组的测试' },
  { id: '3', name: '人事' },
  { id: '4', name: '运营测试' },
  { id: '5', name: 'pass考勤组' },
  { id: '6', name: '刘骏霖' },
  { id: '7', name: '789' },
  { id: '8', name: '排班组-本排班一卡' },
  { id: '9', name: '排班组-灯塔未打卡' },
  { id: '10', name: '排班组-灯塔打卡' },
  { id: '11', name: '研发部自由工时组' },
  { id: '12', name: '设计团队弹性工作制' },
  { id: '13', name: '远程办公组' },
];

// 所有部门/人员 flat list（用于搜索）
const ALL_DEPT_ITEMS = collectAllItems('root');

// 部门图标SVG（内联下拉用）
const DeptIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="flex-shrink-0">
    <circle cx="16" cy="16" r="16" fill="#E8F3FF" />
    <g transform="translate(6, 6)">
      <path d="M10 4C10 5.65685 8.65685 7 7 7C5.34315 7 4 5.65685 4 4C4 2.34315 5.34315 1 7 1C8.65685 1 10 2.34315 10 4Z" fill="#4E83FD" />
      <path d="M16 4C16 5.65685 14.6569 7 13 7C11.3431 7 10 5.65685 10 4C10 2.34315 11.3431 1 13 1C14.6569 1 16 2.34315 16 4Z" fill="#4E83FD" />
      <path d="M13 10C13 11.6569 11.6569 13 10 13C8.34315 13 7 11.6569 7 10C7 8.34315 8.34315 7 10 7C11.6569 7 13 8.34315 13 10Z" fill="#4E83FD" />
      <path d="M3 14C1.34315 14 0 15.3431 0 17V19H6V17C6 15.3431 4.65685 14 3 14Z" fill="#4E83FD" opacity="0.6" />
      <path d="M17 14C15.3431 14 14 15.3431 14 17V19H20V17C20 15.3431 18.6569 14 17 14Z" fill="#4E83FD" opacity="0.6" />
      <path d="M10 14C8.34315 14 7 15.3431 7 17V19H13V17C13 15.3431 11.6569 14 10 14Z" fill="#4E83FD" opacity="0.6" />
    </g>
  </svg>
);

// 人员头像（内联下拉用）
const PersonAvatar = ({ name }: { name: string }) => {
  const colors = ['#1677FF', '#00B578', '#FF8F1F', '#9463F7', '#E65C5C', '#00AAFF', '#F759AB', '#36CFC9'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const color = colors[Math.abs(hash) % colors.length];
  return (
    <div
      className="flex items-center justify-center rounded-full flex-shrink-0"
      style={{ width: 32, height: 32, backgroundColor: color, color: '#fff', fontSize: '13px' }}
    >
      {name.slice(-2)}
    </div>
  );
};

interface SelectedAttendanceGroup {
  id: string;
  name: string;
}

export function AttendancePunchConfig({ onClose, onBack, category, initialTrigger = 'employee_punch', onSave }: AttendancePunchConfigProps) {
  const [activeTab, setActiveTab] = useState('config');
  const [treeExpanded, setTreeExpanded] = useState(true);
  const [selectedTrigger, setSelectedTrigger] = useState(initialTrigger);
  const [showTriggerOptions, setShowTriggerOptions] = useState(false);

  // 配置表单状态
  const [triggerScope, setTriggerScope] = useState('attendance_group');
  const [punchTypes, setPunchTypes] = useState<string[]>(['正常打卡时', '迟到打卡时']);

  // 考勤组选择
  const [selectedGroups, setSelectedGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [showGroupDropdown, setShowGroupDropdown] = useState(false);
  const groupInputRef = useRef<HTMLDivElement>(null);
  const groupPortalRef = useRef<HTMLDivElement>(null);
  const [groupPortalPos, setGroupPortalPos] = useState({ top: 0, left: 0, width: 0 });

  // 部门/人员选择 - 共享状态
  const [selectedDeptPersons, setSelectedDeptPersons] = useState<DeptPersonItem[]>([]);

  // 部门/人员 - 内联下拉
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [deptNavStack, setDeptNavStack] = useState<{ id: string; name: string }[]>([]);
  const [isDeptMultiSelect, setIsDeptMultiSelect] = useState(false);
  const [pendingDeptPersons, setPendingDeptPersons] = useState<DeptPersonItem[]>([]);
  const [deptSearch, setDeptSearch] = useState('');
  const deptInputRef = useRef<HTMLDivElement>(null);
  const deptPortalRef = useRef<HTMLDivElement>(null);
  const [deptPortalPos, setDeptPortalPos] = useState({ top: 0, left: 0, width: 0 });
  const deptSearchInputRef = useRef<HTMLInputElement>(null);

  // 部门/人员 - 弹窗
  const [showDeptPickerModal, setShowDeptPickerModal] = useState(false);

  // 打卡类型下拉
  const [showPunchTypeDropdown, setShowPunchTypeDropdown] = useState(false);
  const punchTypeInputRef = useRef<HTMLDivElement>(null);

  // 可选的打卡类型
  const availablePunchTypes = ['内勤打卡时', '外勤打卡时', '正常打卡时', '迟到打卡时', '早退打卡时', '缺卡时'];

  const togglePunchType = (type: string) => {
    setPunchTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const removePunchType = (type: string) => {
    setPunchTypes(prev => prev.filter(t => t !== type));
  };

  // ===== 考勤组下拉 =====
  const updateGroupPortalPos = useCallback(() => {
    if (groupInputRef.current) {
      const rect = groupInputRef.current.getBoundingClientRect();
      setGroupPortalPos({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    }
  }, []);

  useEffect(() => {
    if (!showGroupDropdown) return;
    updateGroupPortalPos();
    window.addEventListener('resize', updateGroupPortalPos);
    return () => window.removeEventListener('resize', updateGroupPortalPos);
  }, [showGroupDropdown, updateGroupPortalPos]);

  useEffect(() => {
    if (!showGroupDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!groupInputRef.current?.contains(target) && !groupPortalRef.current?.contains(target)) {
        setShowGroupDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showGroupDropdown]);

  const toggleGroupSelect = (group: SelectedAttendanceGroup) => {
    setSelectedGroups(prev => {
      if (prev.some(g => g.id === group.id)) {
        return prev.filter(g => g.id !== group.id);
      }
      return [...prev, group];
    });
  };

  // ===== 部门/人员内联下拉 =====
  const currentDeptId = deptNavStack.length > 0 ? deptNavStack[deptNavStack.length - 1].id : 'root';
  const currentDeptItems = ORG_DATA[currentDeptId] || [];
  const currentDeptName = deptNavStack.length > 0 ? deptNavStack[deptNavStack.length - 1].name : '得尔夫集团';

  const updateDeptPortalPos = useCallback(() => {
    if (deptInputRef.current) {
      const rect = deptInputRef.current.getBoundingClientRect();
      setDeptPortalPos({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    }
  }, []);

  useEffect(() => {
    if (!showDeptDropdown) return;
    updateDeptPortalPos();
    window.addEventListener('resize', updateDeptPortalPos);
    return () => window.removeEventListener('resize', updateDeptPortalPos);
  }, [showDeptDropdown, updateDeptPortalPos]);

  useEffect(() => {
    if (!showDeptDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!deptInputRef.current?.contains(target) && !deptPortalRef.current?.contains(target)) {
        if (isDeptMultiSelect) {
          setSelectedDeptPersons([...pendingDeptPersons]);
        }
        setShowDeptDropdown(false);
        setIsDeptMultiSelect(false);
        setDeptSearch('');
        setDeptNavStack([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDeptDropdown, isDeptMultiSelect, pendingDeptPersons]);

  // Ctrl+Enter 快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showDeptDropdown && isDeptMultiSelect && e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        setSelectedDeptPersons([...pendingDeptPersons]);
        setShowDeptDropdown(false);
        setIsDeptMultiSelect(false);
        setDeptSearch('');
        setDeptNavStack([]);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showDeptDropdown, isDeptMultiSelect, pendingDeptPersons]);

  const isDeptSearching = deptSearch.trim().length > 0;

  const deptSearchResults = useMemo(() => {
    if (!isDeptSearching) return [];
    const keyword = deptSearch.trim().toLowerCase();
    return ALL_DEPT_ITEMS.filter(item => item.name.toLowerCase().includes(keyword));
  }, [deptSearch, isDeptSearching]);

  const isDeptPendingSelected = (id: string) => pendingDeptPersons.some(p => p.id === id);

  const handleDeptItemClick = (item: DeptPersonItem) => {
    if (isDeptMultiSelect) {
      setPendingDeptPersons(prev => {
        if (prev.some(p => p.id === item.id)) {
          return prev.filter(p => p.id !== item.id);
        }
        return [...prev, item];
      });
    } else {
      // 单选模式：直接选中并关闭
      setSelectedDeptPersons([item]);
      setShowDeptDropdown(false);
      setDeptSearch('');
      setDeptNavStack([]);
    }
  };

  const handleDeptMultiSelectToggle = () => {
    if (isDeptMultiSelect) {
      // 完成
      setSelectedDeptPersons([...pendingDeptPersons]);
      setShowDeptDropdown(false);
      setIsDeptMultiSelect(false);
      setDeptSearch('');
      setDeptNavStack([]);
    } else {
      // 进入多选
      setIsDeptMultiSelect(true);
      setPendingDeptPersons([...selectedDeptPersons]);
    }
  };

  const handleDeptNavigate = (item: DeptPersonItem) => {
    setDeptNavStack(prev => [...prev, { id: item.id, name: item.name }]);
  };

  const handleDeptGoBack = () => {
    setDeptNavStack(prev => prev.slice(0, -1));
  };

  const removeDeptPerson = (id: string) => {
    setSelectedDeptPersons(prev => prev.filter(p => p.id !== id));
  };

  const highlightMatch = (text: string, keyword: string) => {
    if (!keyword.trim()) return text;
    const lower = text.toLowerCase();
    const idx = lower.indexOf(keyword.trim().toLowerCase());
    if (idx === -1) return text;
    return (
      <span>
        {text.slice(0, idx)}
        <span style={{ color: '#0089FF' }}>{text.slice(idx, idx + keyword.trim().length)}</span>
        {text.slice(idx + keyword.trim().length)}
      </span>
    );
  };

  // ===== 打卡类型下拉 =====
  useEffect(() => {
    if (!showPunchTypeDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!punchTypeInputRef.current?.contains(target)) {
        setShowPunchTypeDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPunchTypeDropdown]);

  // ===== 自动保存：选择/配置变化时自动同步到画布 =====
  const currentTrigger = TRIGGER_OPTIONS.find(t => t.value === selectedTrigger) || TRIGGER_OPTIONS[0];
  useEffect(() => {
    if (onSave) {
      const punchSummary = punchTypes.length > 0
        ? punchTypes.map(t => t.replace('打卡时', '').replace('时', '')).join('/') + '打卡...'
        : '';
      onSave(currentTrigger.label, punchSummary, selectedTrigger);
    }
  }, [selectedTrigger, punchTypes]);

  // 渲染下拉checkbox
  const renderCheckbox = (checked: boolean) => (
    <div
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: '16px',
        height: '16px',
        borderRadius: '3px',
        border: checked ? 'none' : '1px solid #D9D9D9',
        backgroundColor: checked ? '#0089FF' : '#fff',
      }}
    >
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
    </div>
  );

  // 渲染列表项图标
  const renderItemIcon = (item: DeptPersonItem, size?: number) => {
    if (item.type === 'department') return <DeptIcon />;
    return <PersonAvatar name={item.name} />;
  };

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
        style={{ boxShadow: '-4px 0 12px rgba(0,0,0,0.1)', borderRadius: '5px', overflow: 'hidden' }}
      >
        {/* 1. 顶部标题区域 */}
        <div className="bg-white border-b border-[#F0F0F0] flex items-center px-4" style={{ height: '46px', minHeight: '46px', flexShrink: 0 }}>
          <div className="flex items-center gap-3">
            <div
              className="w-5 h-5 rounded flex items-center justify-center"
              style={{ backgroundColor: currentTrigger.iconBg }}
            >
              {(() => { const Icon = currentTrigger.icon; return <Icon className="w-3 h-3" style={{ color: currentTrigger.iconColor }} />; })()}
            </div>
            <span className="text-[12px] text-gray-900" style={{ fontWeight: 700 }}>{category}</span>
            <button
              onClick={onBack}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <svg viewBox="0 0 1024 1024" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
                <path d="M448 774.4v192l-448-320h1024v128H448z m-448-512h576v-192l448 320H0v-128z" fill="#70B0FF" />
              </svg>
            </button>
          </div>
          <button
            onClick={onClose}
            className="ml-auto p-1.5 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 2. 触发时机下拉选择框 */}
        <div className="px-4 py-4 border-b border-[#F0F0F0]" style={{ flexShrink: 0 }}>
          <div className="relative">
            <button
              onClick={() => setShowTriggerOptions(!showTriggerOptions)}
              className="w-full h-10 px-3 border border-[#D9D9D9] rounded bg-white flex items-center justify-between hover:border-[#1890FF] focus:border-[#1890FF] focus:shadow-[0_0_0_2px_rgba(24,144,255,0.2)] transition-all"
            >
              <span className="text-[14px] text-[#333333]" style={{ fontWeight: 700 }}>{currentTrigger.label}</span>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showTriggerOptions ? 'transform rotate-180' : ''}`} />
            </button>
            {showTriggerOptions && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] rounded shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-10">
                {TRIGGER_OPTIONS.map((option) => (
                  <div
                    key={option.value}
                    className="flex flex-col justify-center px-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer border-b border-[#F0F0F0] last:border-b-0"
                    style={{ height: '66px' }}
                    onClick={() => {
                      setSelectedTrigger(option.value);
                      setShowTriggerOptions(false);
                    }}
                  >
                    <div className="text-[14px] text-[#333333] mb-0.5">{option.label}</div>
                    <div className="text-[12px] text-[#999999]">{option.desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 3. 配置/输出 Tab */}
        <div className="px-4 pt-4" style={{ flexShrink: 0 }}>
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
        <div style={{ flex: '1 1 0%', minHeight: 0, overflow: 'auto', padding: '0 16px 24px 16px' }}>
          {activeTab === 'config' && (
            <div className="pt-6">
              <div className="space-y-6">
                {/* 触发范围 */}
                <div>
                  <label className="block text-[14px] text-[#171A1D] mb-3">
                    触发范围
                  </label>

                  {/* 第一个下拉框 */}
                  <div className="relative mb-2">
                    <select
                      value={triggerScope}
                      onChange={(e) => {
                        setTriggerScope(e.target.value);
                        setSelectedGroups([]);
                        setSelectedDeptPersons([]);
                      }}
                      className="w-full h-8 px-3 pr-8 border border-[#D9D9D9] rounded text-[14px] text-[#333333] bg-white appearance-none focus:outline-none focus:border-[#0089FF] focus:shadow-[0_0_0_2px_rgba(0,137,255,0.1)] transition-all"
                    >
                      <option value="attendance_group">指定考勤组</option>
                      <option value="dept_person">指定部门/人员</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>

                  {/* 第二个输入框 */}
                  <div className="relative">
                    {triggerScope === 'attendance_group' ? (
                      /* ===== 考勤组选择器 ===== */
                      <div
                        ref={groupInputRef}
                        className="flex items-center flex-wrap gap-1 border rounded cursor-pointer"
                        style={{
                          borderColor: showGroupDropdown ? '#0089FF' : '#D9D9D9',
                          borderRadius: '5px',
                          minHeight: '36px',
                          padding: '4px 8px',
                          transition: 'border-color 0.15s',
                        }}
                        onClick={() => {
                          setShowGroupDropdown(!showGroupDropdown);
                          updateGroupPortalPos();
                        }}
                      >
                        {selectedGroups.length === 0 ? (
                          <span style={{ fontSize: '14px', color: '#BFBFBF' }}>请选择考勤组</span>
                        ) : (
                          selectedGroups.map(g => (
                            <span
                              key={g.id}
                              className="flex items-center gap-1 px-2 rounded"
                              style={{ backgroundColor: '#F2F3F5', fontSize: '12px', color: '#1F2329', height: '24px' }}
                            >
                              {g.name}
                              <span
                                className="cursor-pointer flex items-center"
                                style={{ color: '#8C8C8C' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedGroups(prev => prev.filter(sg => sg.id !== g.id));
                                }}
                              >
                                <X className="w-3 h-3" />
                              </span>
                            </span>
                          ))
                        )}
                        <div className="ml-auto flex items-center">
                          {showGroupDropdown
                            ? <ChevronUp className="w-4 h-4" style={{ color: '#8C8C8C' }} />
                            : <ChevronDown className="w-4 h-4" style={{ color: '#8C8C8C' }} />
                          }
                        </div>
                      </div>
                    ) : (
                      /* ===== 部门/人员选择器：左输入+右按钮 ===== */
                      <div
                        ref={deptInputRef}
                        className="flex flex-col border rounded"
                        style={{
                          borderColor: showDeptDropdown ? '#0089FF' : '#D9D9D9',
                          borderRadius: '5px',
                          minHeight: '36px',
                          padding: '4px 8px',
                          transition: 'border-color 0.15s',
                          cursor: 'text',
                        }}
                        onClick={() => {
                          setShowDeptDropdown(true);
                          setPendingDeptPersons([...selectedDeptPersons]);
                          updateDeptPortalPos();
                          setTimeout(() => deptSearchInputRef.current?.focus(), 50);
                        }}
                      >
                        {/* 已选标签 */}
                        {selectedDeptPersons.length > 0 && (
                          <div className="flex items-center flex-wrap gap-1 mb-1">
                            {selectedDeptPersons.map(p => (
                              <span
                                key={p.id}
                                className="flex items-center gap-1 px-2 rounded"
                                style={{ backgroundColor: '#F2F3F5', fontSize: '12px', color: '#1F2329', height: '24px' }}
                              >
                                {p.name}
                                <span
                                  className="cursor-pointer flex items-center"
                                  style={{ color: '#8C8C8C' }}
                                  onClick={(e) => { e.stopPropagation(); removeDeptPerson(p.id); }}
                                >
                                  <X className="w-3 h-3" />
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                        {/* 输入行：左输入 + 右按钮 */}
                        <div className="flex items-center">
                          <input
                            ref={deptSearchInputRef}
                            type="text"
                            placeholder="指定部门/人员"
                            value={deptSearch}
                            onChange={e => {
                              setDeptSearch(e.target.value);
                              if (!showDeptDropdown) {
                                setShowDeptDropdown(true);
                                updateDeptPortalPos();
                              }
                            }}
                            onFocus={() => {
                              setShowDeptDropdown(true);
                              setPendingDeptPersons([...selectedDeptPersons]);
                              updateDeptPortalPos();
                            }}
                            className="flex-1 outline-none bg-transparent"
                            style={{ fontSize: '14px', color: '#1F2329', height: '28px', minWidth: '60px' }}
                          />
                          <span
                            className="flex-shrink-0 cursor-pointer"
                            style={{ color: '#8C8C8C' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowDeptDropdown(false);
                              setIsDeptMultiSelect(false);
                              setDeptSearch('');
                              setDeptNavStack([]);
                              setShowDeptPickerModal(true);
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 1024 1024" fill="currentColor">
                              <path d="M362.666667 298.666667c0 130.133333 104.533333 234.666667 234.666666 234.666666s234.666667-104.533333 234.666667-234.666666S727.466667 64 597.333333 64 362.666667 168.533333 362.666667 298.666667z m85.333333 0c0-83.2 66.133333-149.333333 149.333333-149.333334s149.333333 66.133333 149.333334 149.333334-66.133333 149.333333-149.333334 149.333333-149.333333-66.133333-149.333333-149.333333z m61.866667 367.146666a42.666667 42.666667 0 0 0 0-85.333333v-0.064l-0.682667 0.064a42.837333 42.837333 0 0 0-8.32 0.96c-63.573333 7.616-119.04 23.36-163.797333 47.893333-68.266667 36.266667-123.733333 98.133333-123.733334 181.333334 0 25.6 6.4 64 36.266667 93.866666 29.866667 29.866667 68.266667 34.133333 91.733333 34.133334h168.533334a42.666667 42.666667 0 0 0 0-85.333334H341.333333c-27.733333 0-42.666667-12.8-42.666666-42.666666 0-69.546667 74.56-127.189333 211.2-144.213334v-0.64zM618.666667 693.333333a42.666667 42.666667 0 1 0 0 85.333334h106.666666V896a42.666667 42.666667 0 1 0 85.333334 0v-117.333333h106.666666a42.666667 42.666667 0 1 0 0-85.333334h-106.666666V597.333333a42.666667 42.666667 0 1 0-85.333334 0v96h-106.666666zM200.533333 507.733333c-38.4-42.666667-59.733333-98.133333-64-151.466666-6.4-76.8 21.333333-160 83.2-206.933334 19.2-14.933333 44.8-10.666667 59.733334 8.533334 14.933333 19.2 10.666667 44.8-8.533334 59.733333-34.133333 25.6-55.466667 78.933333-51.2 134.4 4.266667 55.466667 32 106.666667 87.466667 136.533333 17.066667 8.533333 25.6 25.6 21.333333 44.8-2.133333 17.066667-17.066667 32-34.133333 34.133334-106.666667 17.066667-206.933333 125.866667-187.733333 273.066666 2.133333 23.466667-12.8 44.8-36.266667 46.933334-23.466667 2.133333-44.8-12.8-46.933333-36.266667-21.333333-162.133333 64-288 177.066666-343.466667z" />
                            </svg>
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 提示文案 */}
                  <div className="mt-2 text-[12px] text-[#858E99]">
                    以上范围内的员工打卡时，才会触发流程
                  </div>
                </div>

                {/* 打卡类型 */}
                <div>
                  <label className="block text-[14px] text-[#171A1D] mb-3">
                    打卡类型
                  </label>

                  <div ref={punchTypeInputRef} className="relative">
                    <div
                      className="flex items-center flex-wrap gap-1 border rounded cursor-pointer"
                      style={{
                        borderColor: showPunchTypeDropdown ? '#0089FF' : '#D9D9D9',
                        borderRadius: '5px',
                        minHeight: '36px',
                        padding: '4px 8px',
                        transition: 'border-color 0.15s',
                      }}
                      onClick={() => setShowPunchTypeDropdown(!showPunchTypeDropdown)}
                    >
                      {punchTypes.length === 0 ? (
                        <span style={{ fontSize: '14px', color: '#BFBFBF' }}>请选择打卡类型</span>
                      ) : (
                        punchTypes.map(type => (
                          <span
                            key={type}
                            className="flex items-center gap-1 px-2 rounded"
                            style={{ backgroundColor: '#F2F3F5', fontSize: '12px', color: '#1F2329', height: '24px' }}
                          >
                            {type}
                            <span
                              className="cursor-pointer flex items-center"
                              style={{ color: '#8C8C8C' }}
                              onClick={(e) => { e.stopPropagation(); removePunchType(type); }}
                            >
                              <X className="w-3 h-3" />
                            </span>
                          </span>
                        ))
                      )}
                      <div className="ml-auto flex items-center">
                        {showPunchTypeDropdown
                          ? <ChevronUp className="w-4 h-4" style={{ color: '#8C8C8C' }} />
                          : <ChevronDown className="w-4 h-4" style={{ color: '#8C8C8C' }} />
                        }
                      </div>
                    </div>
                    {showPunchTypeDropdown && (
                      <>
                        <style>{`
                          .punch-type-dropdown-item {
                            display: flex;
                            align-items: center;
                            justify-content: space-between;
                            height: 32px;
                            padding: 0 12px;
                            font-size: 14px;
                            color: #1F2329;
                            cursor: pointer;
                            transition: background-color 0.15s;
                            user-select: none;
                          }
                          .punch-type-dropdown-item.selected {
                            background-color: #E0E2E4;
                            font-weight: 600;
                          }
                          .punch-type-dropdown-item:not(.selected):hover {
                            background-color: #EAECED;
                          }
                          .punch-type-dropdown-scrollable {
                            max-height: 240px;
                            overflow-y: auto;
                            scrollbar-width: thin;
                            scrollbar-color: #999 transparent;
                          }
                          .punch-type-dropdown-scrollable::-webkit-scrollbar {
                            width: 4px;
                          }
                          .punch-type-dropdown-scrollable::-webkit-scrollbar-track {
                            background: transparent;
                          }
                          .punch-type-dropdown-scrollable::-webkit-scrollbar-thumb {
                            background-color: #999;
                            border-radius: 2px;
                          }
                        `}</style>
                        <div
                          className="absolute left-0 right-0 bg-white z-10"
                          style={{
                            top: '100%',
                            marginTop: '4px',
                            borderRadius: '6px',
                            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.08)',
                          }}
                        >
                          <div className="punch-type-dropdown-scrollable" style={{ padding: '4px 0' }}>
                            {availablePunchTypes.map(type => {
                              const isSelected = punchTypes.includes(type);
                              return (
                                <div
                                  key={type}
                                  className={`punch-type-dropdown-item${isSelected ? ' selected' : ''}`}
                                  onClick={(e) => { e.stopPropagation(); togglePunchType(type); }}
                                >
                                  <span>{type}</span>
                                  {isSelected && (
                                    <Check className="w-4 h-4 flex-shrink-0" style={{ color: '#0089FF' }} />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="mt-2 text-[12px] text-[#858E99]">
                    发生以上类型的打卡时，才会触发流程
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'output' && (
            <div className="pt-4">
              <div>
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
                  <div className="w-4 h-4 flex-shrink-0 flex items-center justify-center rounded" style={{ backgroundColor: '#E6F9F0' }}>
                    <Check className="w-3 h-3" style={{ color: '#22C55E' }} />
                  </div>
                  <span style={{ fontSize: '14px', color: '#171A1D' }}>考勤打卡</span>
                </div>
                {treeExpanded && (
                  <div className="relative">
                    <div
                      className="absolute"
                      style={{ left: '32px', top: '0', bottom: '16px', width: '1px', backgroundColor: '#D9D9D9' }}
                    />
                    <div
                      className="flex items-center justify-between h-8 rounded transition-colors duration-150 hover:bg-[#F5F7FA]"
                      style={{ paddingLeft: '49px' }}
                    >
                      <div className="flex items-center relative" style={{ gap: '8px' }}>
                        <div className="absolute" style={{ left: '-17px', top: '50%', width: '14px', height: '1px', backgroundColor: '#D9D9D9' }} />
                        <span style={{ fontSize: '14px', color: '#171A1D' }}>打卡记录</span>
                      </div>
                      <span style={{ fontSize: '12px', color: '#858E99' }}>对象</span>
                    </div>
                    <div
                      className="flex items-center justify-between h-8 rounded transition-colors duration-150 hover:bg-[#F5F7FA]"
                      style={{ paddingLeft: '49px' }}
                    >
                      <div className="flex items-center relative" style={{ gap: '8px' }}>
                        <div className="absolute" style={{ left: '-17px', top: '50%', width: '14px', height: '1px', backgroundColor: '#D9D9D9' }} />
                        <span style={{ fontSize: '14px', color: '#171A1D' }}>员工信息</span>
                      </div>
                      <span style={{ fontSize: '12px', color: '#858E99' }}>对象</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 5. 底部操作栏 */}
        <div
          style={{
            flexShrink: 0,
            height: '52px',
            minHeight: '52px',
            borderTop: '1px solid #F0F0F0',
            padding: '0 16px',
            backgroundColor: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '8px',
          }}
        >
          <button
            onClick={onBack}
            className="hover:bg-gray-50 transition-colors"
            style={{
              height: '32px',
              padding: '0 16px',
              border: '1px solid #D9D9D9',
              borderRadius: '5px',
              fontSize: '12px',
              color: '#666666',
              backgroundColor: 'transparent',
              cursor: 'pointer',
            }}
          >
            取消
          </button>
          <button
            className="transition-colors"
            style={{
              height: '32px',
              padding: '0 16px',
              borderRadius: '5px',
              fontSize: '12px',
              color: '#fff',
              backgroundColor: '#0089FF',
              border: 'none',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#40a9ff')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#0089FF')}
          >
            调试
          </button>
        </div>
      </div>

      {/* ===== 考勤组下拉浮窗 (Portal) ===== */}
      {showGroupDropdown && createPortal(
        <>
          <style>{`
            .group-dd-item {
              display: flex;
              align-items: center;
              justify-content: space-between;
              height: 32px;
              padding: 0 12px;
              font-size: 14px;
              color: #1F2329;
              cursor: pointer;
              transition: background-color 0.15s;
              user-select: none;
            }
            .group-dd-item.selected {
              background-color: #E0E2E4;
              font-weight: 600;
            }
            .group-dd-item:not(.selected):hover {
              background-color: #EAECED;
            }
            .group-dd-scrollable {
              max-height: 240px;
              overflow-y: auto;
              scrollbar-width: thin;
              scrollbar-color: #999 transparent;
            }
            .group-dd-scrollable::-webkit-scrollbar {
              width: 4px;
            }
            .group-dd-scrollable::-webkit-scrollbar-track {
              background: transparent;
            }
            .group-dd-scrollable::-webkit-scrollbar-thumb {
              background-color: #999;
              border-radius: 2px;
            }
          `}</style>
          <div
            ref={groupPortalRef}
            className="bg-white flex flex-col"
            style={{
              position: 'fixed',
              zIndex: 9999,
              top: `${groupPortalPos.top}px`,
              left: `${groupPortalPos.left}px`,
              width: `${groupPortalPos.width}px`,
              borderRadius: '6px',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.08)',
            }}
          >
            <div className="group-dd-scrollable" style={{ padding: '4px 0' }}>
              {ATTENDANCE_GROUPS.map(group => {
                const isSelected = selectedGroups.some(g => g.id === group.id);
                return (
                  <div
                    key={group.id}
                    className={`group-dd-item${isSelected ? ' selected' : ''}`}
                    onClick={() => toggleGroupSelect(group)}
                  >
                    <span>{group.name}</span>
                    {isSelected && (
                      <Check className="w-4 h-4 flex-shrink-0" style={{ color: '#0089FF' }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>,
        document.body
      )}

      {/* ===== 部门/人员内联下拉浮窗 (Portal) ===== */}
      {showDeptDropdown && createPortal(
        <>
          <style>{`
            .dept-dd-item {
              display: flex;
              align-items: center;
              gap: 12px;
              height: 48px;
              padding: 0 16px;
              cursor: pointer;
              transition: background-color 0.15s;
              user-select: none;
            }
            .dept-dd-item:hover {
              background-color: #F5F5F5;
            }
            .dept-dd-mode-link {
              font-size: 12px;
              color: #0089FF;
              cursor: pointer;
              background: none;
              border: none;
              padding: 0;
              transition: opacity 0.15s;
            }
            .dept-dd-mode-link:hover {
              opacity: 0.7;
            }
            .dept-dd-sublevel {
              font-size: 13px;
              color: #0089FF;
              cursor: pointer;
              background: none;
              border: none;
              padding: 0;
              transition: opacity 0.15s;
              white-space: nowrap;
              flex-shrink: 0;
            }
            .dept-dd-sublevel:hover {
              opacity: 0.7;
            }
            .dept-dd-back {
              display: flex;
              align-items: center;
              gap: 4px;
              font-size: 13px;
              color: #1F2329;
              cursor: pointer;
              background: none;
              border: none;
              padding: 0;
              transition: color 0.15s;
            }
            .dept-dd-back:hover {
              color: #0089FF;
            }
            .dept-dd-scroll {
              max-height: 300px;
              overflow-y: auto;
              scrollbar-width: thin;
              scrollbar-color: #C9CDD4 transparent;
            }
            .dept-dd-scroll::-webkit-scrollbar {
              width: 4px;
            }
            .dept-dd-scroll::-webkit-scrollbar-track {
              background: transparent;
            }
            .dept-dd-scroll::-webkit-scrollbar-thumb {
              background-color: #C9CDD4;
              border-radius: 2px;
            }
          `}</style>
          <div
            ref={deptPortalRef}
            className="bg-white flex flex-col"
            style={{
              position: 'fixed',
              zIndex: 9999,
              top: `${deptPortalPos.top}px`,
              left: `${deptPortalPos.left}px`,
              width: `${deptPortalPos.width}px`,
              borderRadius: '8px',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.08)',
              overflow: 'hidden',
            }}
          >
            {isDeptSearching ? (
              /* ===== 搜索模式 ===== */
              <div className="flex flex-col">
                {/* 搜索结果 */}
                <div className="dept-dd-scroll">
                  {deptSearchResults.length > 0 ? (
                    deptSearchResults.map(item => {
                      const selected = isDeptPendingSelected(item.id);
                      return (
                        <div
                          key={item.id}
                          className="dept-dd-item"
                          onClick={() => handleDeptItemClick(item)}
                        >
                          {isDeptMultiSelect && renderCheckbox(selected)}
                          {renderItemIcon(item)}
                          <div className="flex-1 min-w-0">
                            <div style={{ fontSize: '14px', color: '#1F2329' }}>
                              {highlightMatch(item.name, deptSearch)}
                            </div>
                            {item.type === 'department' && item.personCount != null && (
                              <div style={{ fontSize: '12px', color: '#8C8C8C' }}>{item.personCount}人</div>
                            )}
                            {item.type === 'person' && item.role && (
                              <div style={{ fontSize: '12px', color: '#8C8C8C' }}>{item.role}</div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex items-center justify-center py-8" style={{ color: '#999', fontSize: '13px' }}>
                      无搜索结果
                    </div>
                  )}
                </div>

                {/* 底部操作栏 */}
                <div
                  className="flex items-center justify-end"
                  style={{ padding: '10px 16px', borderTop: '1px solid #F0F0F0' }}
                >
                  <button
                    className="dept-dd-mode-link"
                    onClick={handleDeptMultiSelectToggle}
                  >
                    {isDeptMultiSelect ? '完成' : '多选'}
                  </button>
                  <span style={{ fontSize: '11px', color: '#C0C0C0', marginLeft: '4px', backgroundColor: '#F5F5F5', borderRadius: '3px', padding: '1px 6px' }}>Ctrl ↵</span>
                </div>
              </div>
            ) : (
              /* ===== 浏览模式（组织架构导航） ===== */
              <div className="flex flex-col">
                {/* 头部：公司名/返回 + 多选/完成 */}
                <div
                  className="flex items-center justify-between"
                  style={{ padding: '12px 16px' }}
                >
                  {deptNavStack.length > 0 ? (
                    <button className="dept-dd-back" onClick={handleDeptGoBack}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M8.5 3L4.5 7L8.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>返回</span>
                      <span style={{ color: '#86909C', marginLeft: '4px' }}>{currentDeptName}</span>
                    </button>
                  ) : (
                    <span style={{ fontSize: '12px', color: '#8C8C8C' }}>得尔夫集团</span>
                  )}
                  <div className="flex items-center">
                    <button
                      className="dept-dd-mode-link"
                      onClick={handleDeptMultiSelectToggle}
                    >
                      {isDeptMultiSelect ? '完成' : '多选'}
                    </button>
                    <span style={{ fontSize: '11px', color: '#C0C0C0', marginLeft: '4px', backgroundColor: '#F5F5F5', borderRadius: '3px', padding: '1px 6px' }}>Ctrl ↵</span>
                  </div>
                </div>

                {/* 列表区 */}
                <div className="dept-dd-scroll">
                  {currentDeptItems.map(item => {
                    const selected = isDeptPendingSelected(item.id);
                    return (
                      <div
                        key={item.id}
                        className="dept-dd-item"
                        onClick={() => handleDeptItemClick(item)}
                      >
                        {isDeptMultiSelect && renderCheckbox(selected)}
                        {renderItemIcon(item)}
                        <div className="flex-1 min-w-0">
                          <div style={{ fontSize: '14px', color: '#1F2329' }}>{item.name}</div>
                          {item.type === 'department' && item.personCount != null && (
                            <div style={{ fontSize: '12px', color: '#8C8C8C' }}>{item.personCount}人</div>
                          )}
                          {item.type === 'person' && item.role && (
                            <div style={{ fontSize: '12px', color: '#8C8C8C' }}>{item.role}</div>
                          )}
                        </div>
                        {item.hasChildren && (
                          <button
                            className="dept-dd-sublevel"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeptNavigate(item);
                            }}
                          >
                            下级
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {currentDeptItems.length === 0 && (
                    <div className="flex items-center justify-center py-8" style={{ color: '#999', fontSize: '13px' }}>
                      暂无数据
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </>,
        document.body
      )}

      {/* ===== 部门/人员选择弹窗 ===== */}
      <DeptPersonPickerModal
        visible={showDeptPickerModal}
        onClose={() => setShowDeptPickerModal(false)}
        onConfirm={(selected) => {
          setSelectedDeptPersons(selected);
          setShowDeptPickerModal(false);
        }}
        initialSelected={selectedDeptPersons}
      />
    </>
  );
}