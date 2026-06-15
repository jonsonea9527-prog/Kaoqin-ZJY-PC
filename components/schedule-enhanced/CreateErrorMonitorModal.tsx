import { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronDown, ChevronUp, ChevronRight, Check } from 'lucide-react';
import { PersonPickerModal } from './PersonPickerModal';
import type { PickerPerson } from './PersonPickerModal';

interface CreateErrorMonitorModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm?: (data: {
    name: string;
    flowList: string[];
    notifyPerson: SelectedPerson[];
    notifyMessage: string;
    needErrorReason: boolean;
    noticeFrequency: number;
  }) => void;
  processList?: string[];
  title?: string;
  initialData?: {
    name: string;
    flowList: string[];
    notifyPerson: SelectedPerson[];
    notifyMessage: string;
    needErrorReason: boolean;
    noticeFrequency: number;
  };
}

interface ContactItem {
  id: string;
  name: string;
  avatar?: string;
  department?: string;
  tag?: string; // e.g. "同群/同部门"
}

interface GroupItem {
  id: string;
  name: string;
  avatar?: string;
  memberCount: number;
  isInternal?: boolean;
}

export type SelectedPerson = {
  id: string;
  name: string;
  type: 'contact' | 'group';
};

// 模拟联系人数据
const mockContacts: ContactItem[] = [
  { id: 'c1', name: '小海绵', tag: '同群/同部门' },
  { id: 'c2', name: '杨伟媚' },
  { id: 'c3', name: '赵佳宇', tag: '同群/同部门' },
  { id: 'c4', name: '黄玲玲' },
  { id: 'c5', name: '孙成', department: '得尔夫集团-平台管理中心-产品技术部', tag: '同群/同部门' },
  { id: 'c6', name: '陈佩星', department: '得尔夫集团-人力资源部' },
  { id: 'c7', name: '赵佳', department: '得尔夫集团-平台管理中心-产品技术部' },
  { id: 'c8', name: '刘欣欣', department: '得尔夫集团-运营管理中心' },
];

// 模拟群组数据
const mockGroups: GroupItem[] = [
  { id: 'g1', name: '平台管理中心', memberCount: 20 },
  { id: 'g2', name: '哈哈哈哈', memberCount: 36, isInternal: true },
  { id: 'g3', name: '产品技术群', memberCount: 15 },
  { id: 'g4', name: '考勤管理讨论组', memberCount: 8, isInternal: true },
];

// 最近联系（你可能想找）
const recentItems: Array<{ id: string; name: string; type: 'contact' | 'group'; memberCount?: number; isInternal?: boolean }> = [
  { id: 'c1', name: '小海绵', type: 'contact' },
  { id: 'c2', name: '杨伟媚', type: 'contact' },
  { id: 'c3', name: '赵佳宇', type: 'contact' },
  { id: 'g1', name: '平台管理中心', type: 'group', memberCount: 18 },
  { id: 'c4', name: '黄玲玲', type: 'contact' },
  { id: 'g2', name: '哈哈哈哈', type: 'group', memberCount: 36, isInternal: true },
];

// 根据名字生成头像背景色
const avatarColors = ['#1677FF', '#00B578', '#FF8F1F', '#9463F7', '#E65C5C', '#00AAFF', '#F759AB', '#36CFC9'];
function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

export function CreateErrorMonitorModal({ visible, onClose, onConfirm, processList = [], title = '新建错误监控', initialData }: CreateErrorMonitorModalProps) {
  const [name, setName] = useState(initialData?.name || '错误监控');
  const [nameTouched, setNameTouched] = useState(false);
  const [selectedFlows, setSelectedFlows] = useState<string[]>(initialData?.flowList || []);
  const [selectedPersons, setSelectedPersons] = useState<SelectedPerson[]>(initialData?.notifyPerson || []);
  const [pendingPersons, setPendingPersons] = useState<SelectedPerson[]>(initialData?.notifyPerson || []);
  const [personSearch, setPersonSearch] = useState('');
  const [showPersonDropdown, setShowPersonDropdown] = useState(false);
  const [personTab, setPersonTab] = useState<'全部' | '联系人' | '群组'>('全部');
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState(initialData?.notifyMessage || '自动化流程执行失败，请及时关注');
  const [notifyMessageTouched, setNotifyMessageTouched] = useState(false);
  const [needErrorReason, setNeedErrorReason] = useState(initialData?.needErrorReason || false);
  const [noticeFrequency, setNoticeFrequency] = useState(initialData?.noticeFrequency || 60);
  const [showFlowDropdown, setShowFlowDropdown] = useState(false);
  const [showPersonPicker, setShowPersonPicker] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const flowDropdownRef = useRef<HTMLDivElement>(null);
  const personDropdownRef = useRef<HTMLDivElement>(null);
  const personTriggerRef = useRef<HTMLDivElement>(null);
  const personPortalRef = useRef<HTMLDivElement>(null);
  const personInputRef = useRef<HTMLInputElement>(null);
  const [portalPos, setPortalPos] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 0 });

  const availableFlows = processList.length > 0 ? processList : [
    '流程21', '流程20', '流程18(1)', '流程18', '流程17',
    '流程16', '流程15', '流程14', '流程13', '流程12',
    '流程11', '流程9', '流程10', '流程8', '流程7', '流程6',
    '【打卡通知】外勤打卡1'
  ];

  // 重置表单
  useEffect(() => {
    if (visible) {
      setName(initialData?.name || '错误监控');
      setNameTouched(false);
      setSelectedFlows(initialData?.flowList || []);
      setSelectedPersons(initialData?.notifyPerson || []);
      setPendingPersons(initialData?.notifyPerson || []);
      setPersonSearch('');
      setShowPersonDropdown(false);
      setPersonTab('全部');
      setIsMultiSelectMode(false);
      setNotifyMessage(initialData?.notifyMessage || '自动化流程执行失败，请及时关注');
      setNotifyMessageTouched(false);
      setNeedErrorReason(initialData?.needErrorReason || false);
      setNoticeFrequency(initialData?.noticeFrequency || 60);
      setShowFlowDropdown(false);
      setSubmitted(false);
    }
  }, [visible, initialData]);

  // 点击外部关闭流程下拉
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (flowDropdownRef.current && !flowDropdownRef.current.contains(e.target as Node)) {
        setShowFlowDropdown(false);
      }
    };
    if (showFlowDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showFlowDropdown]);

  // 点击外部关闭人员下拉
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = personTriggerRef.current?.contains(target);
      const inPortal = personPortalRef.current?.contains(target);
      if (!inTrigger && !inPortal) {
        // 关闭时丢弃pending，恢复为已确认的选择
        setPendingPersons([...selectedPersons]);
        setShowPersonDropdown(false);
      }
    };
    if (showPersonDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPersonDropdown, selectedPersons]);

  // 计算并更新 portal 浮窗位置
  const updatePortalPos = () => {
    if (personTriggerRef.current) {
      const rect = personTriggerRef.current.getBoundingClientRect();
      setPortalPos({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
      });
    }
  };

  useEffect(() => {
    if (!showPersonDropdown) return;
    updatePortalPos();
    // 监听滚动和窗口resize以同步位置
    const scrollContainer = personTriggerRef.current?.closest('.overflow-y-auto');
    const handleScroll = () => updatePortalPos();
    const handleResize = () => updatePortalPos();
    scrollContainer?.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);
    return () => {
      scrollContainer?.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [showPersonDropdown, selectedPersons]);

  // 搜索过滤
  const filteredContacts = useMemo(() => {
    if (!personSearch.trim()) return [];
    return mockContacts.filter(c => c.name.includes(personSearch.trim()));
  }, [personSearch]);

  const filteredGroups = useMemo(() => {
    if (!personSearch.trim()) return [];
    return mockGroups.filter(g => g.name.includes(personSearch.trim()));
  }, [personSearch]);

  const hasSearchResults = filteredContacts.length > 0 || filteredGroups.length > 0;
  const isSearching = personSearch.trim().length > 0;

  const toggleFlow = (flow: string) => {
    setSelectedFlows(prev =>
      prev.includes(flow) ? prev.filter(f => f !== flow) : [...prev, flow]
    );
  };

  const removeFlow = (flow: string) => {
    setSelectedFlows(prev => prev.filter(f => f !== flow));
  };

  const selectPerson = (person: SelectedPerson) => {
    if (isMultiSelectMode) {
      setPendingPersons(prev => {
        if (prev.some(p => p.id === person.id)) {
          return prev.filter(p => p.id !== person.id);
        }
        return [...prev, person];
      });
    } else {
      // 单选模式：直接选中并关闭
      setSelectedPersons([person]);
      setPendingPersons([person]);
      setShowPersonDropdown(false);
    }
  };

  const removePerson = (id: string) => {
    setSelectedPersons(prev => prev.filter(p => p.id !== id));
    setPendingPersons(prev => prev.filter(p => p.id !== id));
  };

  const isPendingSelected = (id: string) => pendingPersons.some(p => p.id === id);

  const handlePersonDropdownConfirm = () => {
    setSelectedPersons([...pendingPersons]);
    setShowPersonDropdown(false);
  };

  const handlePersonDropdownCancel = () => {
    setPendingPersons([...selectedPersons]);
    setShowPersonDropdown(false);
  };

  // Ctrl+Enter快捷键完成多选
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showPersonDropdown && isMultiSelectMode && e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handlePersonDropdownConfirm();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showPersonDropdown, isMultiSelectMode, pendingPersons]);

  const isPersonSelected = (id: string) => selectedPersons.some(p => p.id === id);

  const handleConfirm = () => {
    setSubmitted(true);
    if (name.trim() === '' || selectedFlows.length === 0 || selectedPersons.length === 0 || notifyMessage.trim() === '') return;
    onConfirm?.({
      name,
      flowList: selectedFlows,
      notifyPerson: selectedPersons,
      notifyMessage,
      needErrorReason,
      noticeFrequency,
    });
    onClose();
  };

  const handleFrequencyChange = (val: number) => {
    if (val < 1) val = 1;
    if (val > 9999) val = 9999;
    setNoticeFrequency(val);
  };

  const nameError = (nameTouched || submitted) && name.trim() === '';
  const flowError = submitted && selectedFlows.length === 0;
  const personError = submitted && selectedPersons.length === 0;
  const notifyMessageError = (notifyMessageTouched || submitted) && notifyMessage.trim() === '';

  if (!visible) return null;

  // 高亮搜索关键词
  const highlightMatch = (text: string, keyword: string) => {
    if (!keyword.trim()) return <span>{text}</span>;
    const idx = text.indexOf(keyword);
    if (idx === -1) return <span>{text}</span>;
    return (
      <span>
        {text.slice(0, idx)}
        <span style={{ color: '#0089FF' }}>{text.slice(idx, idx + keyword.length)}</span>
        {text.slice(idx + keyword.length)}
      </span>
    );
  };

  // 渲染头像
  const renderAvatar = (name: string, size = 32) => (
    <div
      className="flex items-center justify-center rounded-md flex-shrink-0"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: getAvatarColor(name),
        fontSize: `${size * 0.45}px`,
        color: '#fff',
        borderRadius: '6px',
      }}
    >
      {name.charAt(0)}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white shadow-lg flex flex-col"
        style={{ width: '650px', height: '708px', borderRadius: '8px' }}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between" style={{ padding: '24px 24px 0 24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1F2329' }}>{title}</h3>
          <button
            className="flex items-center justify-center"
            style={{ width: '24px', height: '24px', color: '#8C8C8C' }}
            onClick={onClose}
            onMouseEnter={e => (e.currentTarget.style.color = '#595959')}
            onMouseLeave={e => (e.currentTarget.style.color = '#8C8C8C')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto" style={{ padding: '24px' }}>
          <div className="flex flex-col gap-5">

            {/* 监控名称 */}
            <div>
              <label className="flex items-center gap-1 mb-2" style={{ fontSize: '14px', color: '#1F2329' }}>
                <span style={{ color: '#F53F3F' }}>*</span>
                监控名称
              </label>
              <div
                className="flex items-center border rounded"
                style={{
                  borderColor: nameError ? '#F53F3F' : '#D9D9D9',
                  borderRadius: '5px',
                  height: '36px',
                  transition: 'border-color 0.15s',
                }}
              >
                <input
                  type="text"
                  maxLength={20}
                  placeholder="请为您的监控取一个名称，方便区分和管理"
                  value={name}
                  onChange={e => {
                    setName(e.target.value);
                    if (!nameTouched) setNameTouched(true);
                  }}
                  onBlur={() => { if (!nameTouched) setNameTouched(true); }}
                  className="flex-1 px-3 outline-none bg-transparent"
                  style={{ fontSize: '14px', color: '#1F2329', height: '100%' }}
                />
                <span className="pr-3 whitespace-nowrap" style={{ fontSize: '12px', color: '#C0C0C0' }}>
                  {name.length} / 20
                </span>
              </div>
              {nameError && (
                <p className="mt-1" style={{ fontSize: '12px', color: '#F53F3F' }}>请输入监控名称</p>
              )}
            </div>

            {/* 要监控的流程 */}
            <div>
              <label className="flex items-center gap-1 mb-2" style={{ fontSize: '14px', color: '#1F2329' }}>
                <span style={{ color: '#F53F3F' }}>*</span>
                要监控的流程
              </label>
              <div ref={flowDropdownRef} className="relative">
                <div
                  className="flex items-center flex-wrap gap-1 border rounded cursor-pointer"
                  style={{
                    borderColor: showFlowDropdown ? '#0089FF' : flowError ? '#F53F3F' : '#D9D9D9',
                    borderRadius: '5px',
                    minHeight: '36px',
                    padding: '4px 8px',
                    transition: 'border-color 0.15s',
                  }}
                  onClick={() => setShowFlowDropdown(!showFlowDropdown)}
                >
                  {selectedFlows.length === 0 ? (
                    <span style={{ fontSize: '14px', color: '#BFBFBF' }}>请选择要监控的流程</span>
                  ) : (
                    selectedFlows.map(flow => (
                      <span
                        key={flow}
                        className="flex items-center gap-1 px-2 rounded"
                        style={{ backgroundColor: '#F2F3F5', fontSize: '12px', color: '#1F2329', height: '24px' }}
                      >
                        {flow}
                        <span
                          className="cursor-pointer flex items-center"
                          style={{ color: '#8C8C8C' }}
                          onClick={(e) => { e.stopPropagation(); removeFlow(flow); }}
                        >
                          <X className="w-3 h-3" />
                        </span>
                      </span>
                    ))
                  )}
                  <div className="ml-auto flex items-center">
                    {showFlowDropdown
                      ? <ChevronUp className="w-4 h-4" style={{ color: '#8C8C8C' }} />
                      : <ChevronDown className="w-4 h-4" style={{ color: '#8C8C8C' }} />
                    }
                  </div>
                </div>
                {showFlowDropdown && (
                  <>
                    <style>{`
                      .flow-dropdown-item {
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
                      .flow-dropdown-item.selected {
                        background-color: #E0E2E4;
                        font-weight: 600;
                      }
                      .flow-dropdown-item:not(.selected):hover {
                        background-color: #EAECED;
                      }
                      .flow-dropdown-scrollable {
                        max-height: 240px;
                        overflow-y: auto;
                        scrollbar-width: thin;
                        scrollbar-color: #999 transparent;
                      }
                      .flow-dropdown-scrollable::-webkit-scrollbar {
                        width: 4px;
                      }
                      .flow-dropdown-scrollable::-webkit-scrollbar-track {
                        background: transparent;
                      }
                      .flow-dropdown-scrollable::-webkit-scrollbar-thumb {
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
                      <div className="flow-dropdown-scrollable" style={{ padding: '4px 0' }}>
                        {availableFlows.map(flow => {
                          const isSelected = selectedFlows.includes(flow);
                          return (
                            <div
                              key={flow}
                              className={`flow-dropdown-item${isSelected ? ' selected' : ''}`}
                              onClick={() => toggleFlow(flow)}
                            >
                              <span>{flow}</span>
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
              {flowError && (
                <p className="mt-1" style={{ fontSize: '12px', color: '#F53F3F' }}>请选择要监控的流程</p>
              )}
              <p className="mt-1" style={{ fontSize: '12px', color: '#999' }}>
                仅支持选择您有编辑权限的流
              </p>
            </div>

            {/* 通知对象 */}
            <div>
              <label className="flex items-center gap-1 mb-2" style={{ fontSize: '14px', color: '#1F2329' }}>
                <span style={{ color: '#F53F3F' }}>*</span>
                通知对象
              </label>
              <div ref={personDropdownRef} className="relative">
                {/* 输入框区域 */}
                <div
                  ref={personTriggerRef}
                  className="flex flex-col border rounded"
                  style={{
                    borderColor: showPersonDropdown ? '#0089FF' : personError ? '#F53F3F' : '#D9D9D9',
                    borderRadius: '5px',
                    minHeight: '36px',
                    padding: '4px 8px',
                    transition: 'border-color 0.15s',
                    cursor: 'text',
                  }}
                  onClick={() => {
                    setShowPersonDropdown(true);
                    setPendingPersons([...selectedPersons]);
                    personInputRef.current?.focus();
                  }}
                >
                  {selectedPersons.length > 0 && (
                    <div className="flex items-center flex-wrap gap-1 mb-1">
                      {selectedPersons.map(p => (
                        <span
                          key={p.id}
                          className="flex items-center gap-1 px-2 rounded"
                          style={{ backgroundColor: '#F2F3F5', fontSize: '12px', color: '#1F2329', height: '24px' }}
                        >
                          {renderAvatar(p.name, 20)}
                          {p.name}
                          <span
                            className="cursor-pointer flex items-center"
                            style={{ color: '#8C8C8C' }}
                            onClick={(e) => { e.stopPropagation(); removePerson(p.id); }}
                          >
                            <X className="w-3 h-3" />
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center">
                    <input
                      ref={personInputRef}
                      type="text"
                      placeholder="请选择通知对象，当流程出错时，机器人将自动发送消息给通知对象"
                      value={personSearch}
                      onChange={e => {
                        setPersonSearch(e.target.value);
                        setPersonTab('全部');
                        if (!showPersonDropdown) setShowPersonDropdown(true);
                      }}
                      onFocus={() => setShowPersonDropdown(true)}
                      className="flex-1 outline-none bg-transparent"
                      style={{ fontSize: '14px', color: '#1F2329', height: '28px', minWidth: '60px' }}
                    />
                    <span
                      className="flex-shrink-0 cursor-pointer"
                      style={{ color: '#8C8C8C' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPersonDropdown(false);
                        setShowPersonPicker(true);
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 1024 1024" fill="currentColor">
                        <path d="M362.666667 298.666667c0 130.133333 104.533333 234.666667 234.666666 234.666666s234.666667-104.533333 234.666667-234.666666S727.466667 64 597.333333 64 362.666667 168.533333 362.666667 298.666667z m85.333333 0c0-83.2 66.133333-149.333333 149.333333-149.333334s149.333333 66.133333 149.333334 149.333334-66.133333 149.333333-149.333334 149.333333-149.333333-66.133333-149.333333-149.333333z m61.866667 367.146666a42.666667 42.666667 0 0 0 0-85.333333v-0.064l-0.682667 0.064a42.837333 42.837333 0 0 0-8.32 0.96c-63.573333 7.616-119.04 23.36-163.797333 47.893333-68.266667 36.266667-123.733333 98.133333-123.733334 181.333334 0 25.6 6.4 64 36.266667 93.866666 29.866667 29.866667 68.266667 34.133333 91.733333 34.133334h168.533334a42.666667 42.666667 0 0 0 0-85.333334H341.333333c-27.733333 0-42.666667-12.8-42.666666-42.666666 0-69.546667 74.56-127.189333 211.2-144.213334v-0.64zM618.666667 693.333333a42.666667 42.666667 0 1 0 0 85.333334h106.666666V896a42.666667 42.666667 0 1 0 85.333334 0v-117.333333h106.666666a42.666667 42.666667 0 1 0 0-85.333334h-106.666666V597.333333a42.666667 42.666667 0 1 0-85.333334 0v96h-106.666666zM200.533333 507.733333c-38.4-42.666667-59.733333-98.133333-64-151.466666-6.4-76.8 21.333333-160 83.2-206.933334 19.2-14.933333 44.8-10.666667 59.733334 8.533334 14.933333 19.2 10.666667 44.8-8.533334 59.733333-34.133333 25.6-55.466667 78.933333-51.2 134.4 4.266667 55.466667 32 106.666667 87.466667 136.533333 17.066667 8.533333 25.6 25.6 21.333333 44.8-2.133333 17.066667-17.066667 32-34.133333 34.133334-106.666667 17.066667-206.933333 125.866667-187.733333 273.066666 2.133333 23.466667-12.8 44.8-36.266667 46.933334-23.466667 2.133333-44.8-12.8-46.933333-36.266667-21.333333-162.133333 64-288 177.066666-343.466667z" />
                      </svg>
                    </span>
                  </div>
                </div>

                {/* 下拉面板 */}
                {showPersonDropdown && createPortal(
                  <>
                    <style>{`
                      .person-dd-item {
                        display: flex;
                        align-items: center;
                        gap: 12px;
                        height: 48px;
                        padding: 0 16px;
                        cursor: pointer;
                        transition: background-color 0.15s;
                        user-select: none;
                      }
                      .person-dd-item:hover {
                        background-color: #F5F5F5;
                      }
                      .person-dd-footer-btn {
                        padding: 0 16px;
                        height: 28px;
                        font-size: 13px;
                        border-radius: 4px;
                        cursor: pointer;
                        transition: opacity 0.15s;
                        outline: none;
                      }
                      .person-dd-footer-btn:hover {
                        opacity: 0.85;
                      }
                      .person-dd-mode-link {
                        font-size: 12px;
                        color: #0089FF;
                        cursor: pointer;
                        background: none;
                        border: none;
                        padding: 0;
                        transition: opacity 0.15s;
                      }
                      .person-dd-mode-link:hover {
                        opacity: 0.7;
                      }
                    `}</style>
                    <div
                      ref={personPortalRef}
                      className="bg-white flex flex-col"
                      style={{
                        position: 'fixed',
                        zIndex: 9999,
                        top: `${portalPos.top}px`,
                        left: `${portalPos.left}px`,
                        width: `${portalPos.width}px`,
                        borderRadius: '8px',
                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.08)',
                        overflow: 'hidden',
                      }}
                    >
                      {isSearching ? (
                        /* ===== 搜索模式 ===== */
                        <div className="flex flex-col">
                          {/* Tab 栏 */}
                          <div className="flex items-center gap-0 border-b" style={{ borderColor: '#F0F0F0', padding: '0 16px' }}>
                            {(['全部', '联系人', '群组'] as const).map(tab => (
                              <button
                                key={tab}
                                className="relative px-2 pb-2 pt-2"
                                style={{
                                  fontSize: '13px',
                                  color: personTab === tab ? '#0089FF' : '#8C8C8C',
                                  background: 'none',
                                  border: 'none',
                                  cursor: 'pointer',
                                }}
                                onClick={() => setPersonTab(tab)}
                              >
                                {tab}
                                {personTab === tab && (
                                  <div
                                    className="absolute bottom-0 left-1/2"
                                    style={{
                                      transform: 'translateX(-50%)',
                                      width: '70%',
                                      height: '2px',
                                      backgroundColor: '#0089FF',
                                      borderRadius: '1px',
                                    }}
                                  />
                                )}
                              </button>
                            ))}
                          </div>

                          {/* 搜索结果 */}
                          <div className="overflow-y-auto" style={{ maxHeight: '280px' }}>
                            {!hasSearchResults ? (
                              <div className="flex items-center justify-center py-8" style={{ color: '#999', fontSize: '13px' }}>
                                无搜索结果
                              </div>
                            ) : (
                              <>
                                {/* 联系人结果 */}
                                {(personTab === '全部' || personTab === '联系人') && filteredContacts.length > 0 && (
                                  <div>
                                    {personTab === '全部' && (
                                      <div className="px-4 py-2" style={{ fontSize: '12px', color: '#8C8C8C' }}>联系人</div>
                                    )}
                                    {filteredContacts.map(contact => {
                                      const selected = isPendingSelected(contact.id);
                                      return (
                                        <div
                                          key={contact.id}
                                          className="person-dd-item"
                                          onClick={() => selectPerson({ id: contact.id, name: contact.name, type: 'contact' })}
                                        >
                                          {/* Checkbox */}
                                          {isMultiSelectMode && (
                                            <div
                                              className="flex items-center justify-center flex-shrink-0"
                                              style={{
                                                width: '16px',
                                                height: '16px',
                                                borderRadius: '3px',
                                                border: selected ? 'none' : '1px solid #D9D9D9',
                                                backgroundColor: selected ? '#0089FF' : '#fff',
                                              }}
                                            >
                                              {selected && (
                                                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                                  <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                                </svg>
                                              )}
                                            </div>
                                          )}
                                          {renderAvatar(contact.name)}
                                          <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                              <span style={{ fontSize: '14px', color: '#1F2329' }}>
                                                {highlightMatch(contact.name, personSearch)}
                                              </span>
                                            </div>
                                            {contact.department && (
                                              <div style={{ fontSize: '12px', color: '#8C8C8C' }} className="truncate">
                                                {contact.department}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}

                                {/* 群组结果 */}
                                {(personTab === '全部' || personTab === '群组') && filteredGroups.length > 0 && (
                                  <div>
                                    {personTab === '全部' && (
                                      <div className="px-4 py-2" style={{ fontSize: '12px', color: '#8C8C8C' }}>群组</div>
                                    )}
                                    {filteredGroups.map(group => {
                                      const selected = isPendingSelected(group.id);
                                      return (
                                        <div
                                          key={group.id}
                                          className="person-dd-item"
                                          onClick={() => selectPerson({ id: group.id, name: group.name, type: 'group' })}
                                        >
                                          {/* Checkbox */}
                                          {isMultiSelectMode && (
                                            <div
                                              className="flex items-center justify-center flex-shrink-0"
                                              style={{
                                                width: '16px',
                                                height: '16px',
                                                borderRadius: '3px',
                                                border: selected ? 'none' : '1px solid #D9D9D9',
                                                backgroundColor: selected ? '#0089FF' : '#fff',
                                              }}
                                            >
                                              {selected && (
                                                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                                  <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                                </svg>
                                              )}
                                            </div>
                                          )}
                                          {renderAvatar(group.name)}
                                          <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1">
                                              <span style={{ fontSize: '14px', color: '#1F2329' }}>
                                                {highlightMatch(group.name, personSearch)}
                                              </span>
                                              {group.isInternal && (
                                                <span
                                                  style={{
                                                    fontSize: '10px',
                                                    color: '#0089FF',
                                                    border: '1px solid #0089FF',
                                                    borderRadius: '2px',
                                                    padding: '0 4px',
                                                    lineHeight: '16px',
                                                  }}
                                                >
                                                  内部
                                                </span>
                                              )}
                                            </div>
                                            <div style={{ fontSize: '12px', color: '#8C8C8C' }}>
                                              {group.memberCount}人
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}

                                <div className="py-2 text-center" style={{ fontSize: '12px', color: '#C0C0C0' }}>
                                  已展示全部结果
                                </div>
                              </>
                            )}
                          </div>

                          {/* 底部操作栏 - 多选/完成 */}
                          <div
                            className="flex items-center justify-end"
                            style={{ padding: '10px 16px', borderTop: '1px solid #F0F0F0' }}
                          >
                            <button
                              className="person-dd-mode-link"
                              onClick={() => {
                                if (isMultiSelectMode) {
                                  handlePersonDropdownConfirm();
                                } else {
                                  setIsMultiSelectMode(true);
                                  setPendingPersons([...selectedPersons]);
                                }
                              }}
                            >
                              {isMultiSelectMode ? '完成' : '多选'}
                            </button>
                            <span style={{ fontSize: '11px', color: '#C0C0C0', marginLeft: '4px', backgroundColor: '#F5F5F5', borderRadius: '3px', padding: '1px 6px' }}>Ctrl ↵</span>
                          </div>
                        </div>
                      ) : (
                        /* ===== 最近联系模式（你可能想找） ===== */
                        <div className="flex flex-col">
                          {/* 头部 */}
                          <div
                            className="flex items-center justify-between"
                            style={{ padding: '12px 16px' }}
                          >
                            <span style={{ fontSize: '12px', color: '#8C8C8C' }}>你可能想找</span>
                            <div className="flex items-center">
                              <button
                                className="person-dd-mode-link"
                                onClick={() => {
                                  if (isMultiSelectMode) {
                                    handlePersonDropdownConfirm();
                                  } else {
                                    setIsMultiSelectMode(true);
                                    setPendingPersons([...selectedPersons]);
                                  }
                                }}
                              >
                                {isMultiSelectMode ? '完成' : '多选'}
                              </button>
                              <span style={{ fontSize: '11px', color: '#C0C0C0', marginLeft: '4px', backgroundColor: '#F5F5F5', borderRadius: '3px', padding: '1px 6px' }}>Ctrl ↵</span>
                            </div>
                          </div>

                          {/* 列表区 */}
                          <div className="overflow-y-auto" style={{ maxHeight: '300px' }}>
                            {recentItems.map(item => {
                              const selected = isPendingSelected(item.id);
                              return (
                                <div
                                  key={item.id}
                                  className="person-dd-item"
                                  onClick={() => selectPerson({ id: item.id, name: item.name, type: item.type })}
                                >
                                  {/* Checkbox (多选模式) */}
                                  {isMultiSelectMode && (
                                    <div
                                      className="flex items-center justify-center flex-shrink-0"
                                      style={{
                                        width: '16px',
                                        height: '16px',
                                        borderRadius: '3px',
                                        border: selected ? 'none' : '1px solid #D9D9D9',
                                        backgroundColor: selected ? '#0089FF' : '#fff',
                                      }}
                                    >
                                      {selected && (
                                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                      )}
                                    </div>
                                  )}
                                  {renderAvatar(item.name)}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1">
                                      <span style={{ fontSize: '14px', color: '#1F2329' }}>{item.name}</span>
                                      {item.isInternal && (
                                        <span
                                          style={{
                                            fontSize: '10px',
                                            color: '#0089FF',
                                            border: '1px solid #0089FF',
                                            borderRadius: '2px',
                                            padding: '0 4px',
                                            lineHeight: '16px',
                                          }}
                                        >
                                          内部
                                        </span>
                                      )}
                                    </div>
                                    {item.type === 'group' && item.memberCount && (
                                      <span style={{ fontSize: '12px', color: '#8C8C8C' }}>{item.memberCount}人</span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                        </div>
                      )}
                    </div>
                  </>,
                  document.body
                )}
              </div>
              {personError && (
                <p className="mt-1" style={{ fontSize: '12px', color: '#F53F3F' }}>请选择通知对象</p>
              )}
              <p className="mt-1" style={{ fontSize: '12px', color: '#999' }}>
                若通知对象中包含群组，将自动邀请机器人入群。请确保您在该群组有管理权限，否则将发送失败
              </p>
            </div>

            {/* 通知内容 */}
            <div>
              <label className="flex items-center gap-1 mb-2" style={{ fontSize: '14px', color: '#1F2329' }}>
                <span style={{ color: '#F53F3F' }}>*</span>
                通知内容
              </label>
              <div className="relative">
                <textarea
                  rows={3}
                  maxLength={200}
                  placeholder="请输入通知内容"
                  value={notifyMessage}
                  onChange={e => {
                    setNotifyMessage(e.target.value);
                    if (!notifyMessageTouched) setNotifyMessageTouched(true);
                  }}
                  className="w-full px-3 py-2 border rounded outline-none resize-none"
                  style={{
                    borderColor: notifyMessageError ? '#F53F3F' : '#D9D9D9',
                    borderRadius: '5px',
                    fontSize: '14px',
                    color: '#1F2329',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={e => {
                    if (!notifyMessageError) e.currentTarget.style.borderColor = '#0089FF';
                  }}
                  onBlur={e => {
                    if (!notifyMessageTouched) setNotifyMessageTouched(true);
                    const isEmpty = e.currentTarget.value.trim() === '';
                    e.currentTarget.style.borderColor = isEmpty ? '#F53F3F' : '#D9D9D9';
                  }}
                />
                <span
                  className="absolute bottom-2 right-3"
                  style={{ fontSize: '12px', color: '#C0C0C0' }}
                >
                  {notifyMessage.length} / 200
                </span>
              </div>
              {notifyMessageError && (
                <p className="mt-1" style={{ fontSize: '12px', color: '#F53F3F' }}>请输入通知内容</p>
              )}
              <p className="mt-1" style={{ fontSize: '12px', color: '#999' }}>
                支持Markdown格式，<a href="https://open.dingtalk.com/document/orgapp/markdown-variable-new" target="_blank" rel="noopener noreferrer" style={{ color: '#0089FF' }}>查看语法详情</a>
              </p>
            </div>

            {/* 是否包含错误原因等信息 */}
            <div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={needErrorReason}
                  onClick={() => setNeedErrorReason(!needErrorReason)}
                  className="relative inline-flex items-center rounded-full transition-colors"
                  style={{
                    width: '36px',
                    height: '20px',
                    backgroundColor: needErrorReason ? '#0089FF' : '#BFBFBF',
                    flexShrink: 0,
                  }}
                >
                  <span
                    className="inline-block rounded-full bg-white transition-transform"
                    style={{
                      width: '16px',
                      height: '16px',
                      transform: needErrorReason ? 'translateX(18px)' : 'translateX(2px)',
                    }}
                  />
                </button>
                <span style={{ fontSize: '14px', color: '#1F2329' }}>是否包含错误原因等信息</span>
              </div>
              <p className="mt-1" style={{ fontSize: '12px', color: '#999', paddingLeft: '48px' }}>
                开启时，通知内容将自动包含报错的流程名称、错误码、错误原因
              </p>
            </div>

            {/* 通知频次 */}
            <div>
              <label className="flex items-center gap-1 mb-2" style={{ fontSize: '14px', color: '#1F2329' }}>
                <span style={{ color: '#F53F3F' }}>*</span>
                通知频次
              </label>
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center border rounded"
                  style={{ borderColor: '#D9D9D9', borderRadius: '5px', height: '36px', width: '80px' }}
                >
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={noticeFrequency}
                    onChange={e => handleFrequencyChange(Number(e.target.value))}
                    className="w-full px-3 outline-none bg-transparent text-center"
                    style={{ fontSize: '14px', color: '#1F2329', height: '100%' }}
                  />
                  <div className="flex flex-col border-l" style={{ borderColor: '#D9D9D9', height: '100%' }}>
                    <button
                      className="flex items-center justify-center flex-1 px-1"
                      style={{ borderBottom: '1px solid #D9D9D9', color: '#8C8C8C' }}
                      onClick={() => handleFrequencyChange(noticeFrequency + 1)}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8F8F9')}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = '')}
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button
                      className="flex items-center justify-center flex-1 px-1"
                      style={{ color: '#8C8C8C' }}
                      onClick={() => handleFrequencyChange(noticeFrequency - 1)}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8F8F9')}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = '')}
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <span style={{ fontSize: '14px', color: '#1F2329' }}>秒内，同一条连接流，最多发送 1 次告警通知</span>
              </div>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div
          className="flex items-center justify-end gap-3"
          style={{ padding: '16px 24px', borderTop: '1px solid #F0F0F0' }}
        >
          <button
            className="px-4 bg-white border"
            style={{
              height: '32px',
              borderRadius: '5px',
              borderColor: '#D9D9D9',
              fontSize: '14px',
              color: '#1F2329',
            }}
            onClick={onClose}
            onMouseEnter={e => (e.currentTarget.style.borderColor = '#0089FF')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '#D9D9D9')}
          >
            取消
          </button>
          <button
            className="px-4 text-white"
            style={{
              height: '32px',
              borderRadius: '5px',
              backgroundColor: '#0089FF',
              fontSize: '14px',
            }}
            onClick={handleConfirm}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0075EB')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#0089FF')}
          >
            确定
          </button>
        </div>
      </div>

      {/* 人员选择弹窗 */}
      <PersonPickerModal
        visible={showPersonPicker}
        onClose={() => setShowPersonPicker(false)}
        onConfirm={(pickerSelected) => {
          const mapped = pickerSelected.map(p => ({ id: p.id, name: p.name, type: p.type }));
          setSelectedPersons(mapped);
          setPendingPersons(mapped);
          setShowPersonPicker(false);
        }}
        initialSelected={selectedPersons.map(p => ({ id: p.id, name: p.name, type: p.type }))}
      />
    </div>
  );
}