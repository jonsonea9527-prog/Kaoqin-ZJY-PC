import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { X } from 'lucide-react';

export interface DeptPersonItem {
  id: string;
  name: string;
  type: 'department' | 'person';
  personCount?: number;
  role?: string;
  hasChildren?: boolean;
}

interface DeptPersonPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (selected: DeptPersonItem[]) => void;
  initialSelected?: DeptPersonItem[];
}

// ===== 组织架构数据 =====
export const ORG_DATA: Record<string, DeptPersonItem[]> = {
  'root': [
    { id: 'dept-1', name: '董事长', type: 'department', personCount: 2, hasChildren: true },
    { id: 'dept-2', name: '总裁', type: 'department', personCount: 1, hasChildren: true },
    { id: 'dept-3', name: '战略决策委员会', type: 'department', hasChildren: true },
    { id: 'dept-4', name: '总裁办', type: 'department', personCount: 5, hasChildren: true },
    { id: 'dept-5', name: '财务管理中心', type: 'department', personCount: 1, hasChildren: true },
    { id: 'dept-6', name: '人力资源中心', type: 'department', personCount: 4, hasChildren: true },
    { id: 'dept-7', name: '行政管理中心', type: 'department', personCount: 4, hasChildren: true },
    { id: 'dept-8', name: '数据管理中心', type: 'department', personCount: 3, hasChildren: true },
    { id: 'dept-9', name: '平台管理中心', type: 'department', personCount: 3, hasChildren: true },
    { id: 'dept-10', name: '运营管理中心', type: 'department', personCount: 8, hasChildren: true },
  ],
  'dept-1': [
    { id: 'person-1-1', name: '王董事长', type: 'person', role: '董事长' },
    { id: 'person-1-2', name: '李秘书', type: 'person', role: '秘书' },
  ],
  'dept-2': [
    { id: 'person-2-1', name: '张总裁', type: 'person', role: '总裁' },
  ],
  'dept-3': [
    { id: 'dept-3-1', name: '战略规划部', type: 'department', personCount: 4, hasChildren: true },
    { id: 'person-3-1', name: '刘委员', type: 'person', role: '委员' },
    { id: 'person-3-2', name: '陈委员', type: 'person', role: '委员' },
  ],
  'dept-4': [
    { id: 'person-4-1', name: '周助理', type: 'person', role: '行政助理' },
    { id: 'person-4-2', name: '吴秘书', type: 'person', role: '秘书' },
    { id: 'person-4-3', name: '郑行政', type: 'person', role: '行政主管' },
    { id: 'person-4-4', name: '孙文员', type: 'person', role: '文员' },
    { id: 'person-4-5', name: '钱前台', type: 'person', role: '前台' },
  ],
  'dept-5': [
    { id: 'dept-5-1', name: '测试部', type: 'department', personCount: 16, hasChildren: true },
    { id: 'dept-5-2', name: '平台运营部', type: 'department', hasChildren: true },
    { id: 'dept-5-3', name: '产品技术部', type: 'department', personCount: 16, hasChildren: true },
    { id: 'person-5-1', name: '张健', type: 'person', role: 'HRBP' },
  ],
  'dept-6': [
    { id: 'dept-6-1', name: '招聘部', type: 'department', personCount: 5, hasChildren: true },
    { id: 'dept-6-2', name: '培训部', type: 'department', personCount: 4, hasChildren: true },
    { id: 'dept-6-3', name: '薪酬部', type: 'department', personCount: 5, hasChildren: true },
    { id: 'person-6-1', name: '钱多多', type: 'person', role: 'HR总监' },
  ],
  'dept-7': [
    { id: 'dept-7-1', name: '综合行政部', type: 'department', personCount: 3, hasChildren: true },
    { id: 'person-7-1', name: '赵行政', type: 'person', role: '行政经理' },
    { id: 'person-7-2', name: '钱后勤', type: 'person', role: '后勤主管' },
  ],
  'dept-8': [
    { id: 'dept-8-1', name: '数据分析部', type: 'department', personCount: 6, hasChildren: true },
    { id: 'person-8-1', name: '孙数据', type: 'person', role: '数据总监' },
    { id: 'person-8-2', name: '李分析', type: 'person', role: '分析师' },
  ],
  'dept-9': [
    { id: 'dept-9-1', name: '开发部', type: 'department', personCount: 8, hasChildren: true },
    { id: 'dept-9-2', name: '运维部', type: 'department', personCount: 6, hasChildren: true },
    { id: 'person-9-1', name: '李技术', type: 'person', role: 'CTO' },
    { id: 'person-9-2', name: '张架构', type: 'person', role: '架构师' },
    { id: 'person-9-3', name: '王测试', type: 'person', role: '测试主管' },
  ],
  'dept-10': [
    { id: 'dept-10-1', name: '市场部', type: 'department', personCount: 10, hasChildren: true },
    { id: 'dept-10-2', name: '客服部', type: 'department', personCount: 12, hasChildren: true },
    { id: 'person-10-1', name: '宋运营', type: 'person', role: '运营总监' },
    { id: 'person-10-2', name: '邓业绩', type: 'person', role: '运营经理' },
  ],
  'dept-5-1': [
    { id: 'person-51-1', name: '赵测试', type: 'person', role: '测试工程师' },
    { id: 'person-51-2', name: '孙QA', type: 'person', role: 'QA' },
    { id: 'person-51-3', name: '钱自动化', type: 'person', role: '自动化测试' },
  ],
  'dept-5-2': [
    { id: 'person-52-1', name: '马运营', type: 'person', role: '运营专员' },
    { id: 'person-52-2', name: '朱策划', type: 'person', role: '策划' },
  ],
  'dept-5-3': [
    { id: 'person-53-1', name: '刘开发', type: 'person', role: '前端开发' },
    { id: 'person-53-2', name: '王后端', type: 'person', role: '后端开发' },
    { id: 'person-53-3', name: '赵产品', type: 'person', role: '产品经理' },
  ],
  'dept-3-1': [
    { id: 'person-31-1', name: '周战略', type: 'person', role: '战略分析师' },
    { id: 'person-31-2', name: '吴规划', type: 'person', role: '规划专员' },
  ],
  'dept-6-1': [
    { id: 'person-61-1', name: '孙招聘', type: 'person', role: '招聘专员' },
    { id: 'person-61-2', name: '钱HR', type: 'person', role: '招聘经理' },
  ],
  'dept-6-2': [
    { id: 'person-62-1', name: '周培训', type: 'person', role: '培训师' },
    { id: 'person-62-2', name: '吴讲师', type: 'person', role: '高级讲师' },
  ],
  'dept-6-3': [
    { id: 'person-63-1', name: '郑薪酬', type: 'person', role: '薪酬专员' },
    { id: 'person-63-2', name: '王福利', type: 'person', role: '福利主管' },
  ],
};

// 递归收集所有叶子节点（用于全选和搜索）
export function collectAllItems(parentId: string): DeptPersonItem[] {
  const children = ORG_DATA[parentId] || [];
  let result: DeptPersonItem[] = [];
  for (const child of children) {
    result.push(child);
    if (child.hasChildren && ORG_DATA[child.id]) {
      result = result.concat(collectAllItems(child.id));
    }
  }
  return result;
}

const ALL_ITEMS = collectAllItems('root');

const avatarColors = ['#1677FF', '#00B578', '#FF8F1F', '#9463F7', '#E65C5C', '#00AAFF', '#F759AB', '#36CFC9'];
function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

// 部门图标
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

// 人员头像
const PersonAvatar = ({ name }: { name: string }) => (
  <div
    className="flex items-center justify-center rounded-full flex-shrink-0"
    style={{ width: 32, height: 32, backgroundColor: getAvatarColor(name), color: '#fff', fontSize: '13px' }}
  >
    {name.slice(-2)}
  </div>
);

const MAX_SELECT = 9999;

export function DeptPersonPickerModal({ visible, onClose, onConfirm, initialSelected = [] }: DeptPersonPickerModalProps) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<DeptPersonItem[]>([]);
  const [navStack, setNavStack] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    if (visible) {
      setSearch('');
      setSelected([...initialSelected]);
      setNavStack([]);
    }
  }, [visible]);

  const currentDeptId = navStack.length > 0 ? navStack[navStack.length - 1].id : 'root';
  const currentItems = ORG_DATA[currentDeptId] || [];
  const currentDeptName = navStack.length > 0 ? navStack[navStack.length - 1].name : '得尔夫集团';

  const isSelected = useCallback((id: string) => selected.some(p => p.id === id), [selected]);

  const toggleSelect = useCallback((item: DeptPersonItem) => {
    setSelected(prev =>
      prev.some(p => p.id === item.id)
        ? prev.filter(p => p.id !== item.id)
        : [...prev, item]
    );
  }, []);

  const removeSelected = useCallback((id: string) => {
    setSelected(prev => prev.filter(p => p.id !== id));
  }, []);

  // 全选当前层级
  const allCurrentSelected = useMemo(
    () => currentItems.length > 0 && currentItems.every(item => selected.some(s => s.id === item.id)),
    [currentItems, selected]
  );

  const someCurrentSelected = useMemo(
    () => currentItems.some(item => selected.some(s => s.id === item.id)) && !allCurrentSelected,
    [currentItems, selected, allCurrentSelected]
  );

  const handleSelectAll = useCallback(() => {
    if (allCurrentSelected) {
      // 取消全选
      const currentIds = new Set(currentItems.map(i => i.id));
      setSelected(prev => prev.filter(p => !currentIds.has(p.id)));
    } else {
      // 全选
      setSelected(prev => {
        const existingIds = new Set(prev.map(p => p.id));
        const newItems = currentItems.filter(i => !existingIds.has(i.id));
        return [...prev, ...newItems];
      });
    }
  }, [allCurrentSelected, currentItems]);

  const handleNavigate = useCallback((item: DeptPersonItem) => {
    setNavStack(prev => [...prev, { id: item.id, name: item.name }]);
  }, []);

  const handleGoBack = useCallback(() => {
    setNavStack(prev => prev.slice(0, -1));
  }, []);

  // 搜索
  const isSearching = search.trim().length > 0;
  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    const keyword = search.trim().toLowerCase();
    return ALL_ITEMS.filter(item => item.name.toLowerCase().includes(keyword));
  }, [search, isSearching]);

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

  const renderCheckbox = (checked: boolean, indeterminate?: boolean) => (
    <div
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: '16px',
        height: '16px',
        borderRadius: '3px',
        border: checked || indeterminate ? 'none' : '1.5px solid #C9CDD4',
        backgroundColor: checked || indeterminate ? '#0089FF' : '#fff',
        transition: 'all 0.15s',
      }}
    >
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
      {indeterminate && !checked && (
        <svg width="10" height="2" viewBox="0 0 10 2" fill="none">
          <rect x="1" y="0" width="8" height="2" rx="1" fill="white"/>
        </svg>
      )}
    </div>
  );

  const renderIcon = (item: DeptPersonItem) => {
    if (item.type === 'department') return <DeptIcon />;
    return <PersonAvatar name={item.name} />;
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
        .dpp-list-item {
          transition: background-color 0.15s;
        }
        .dpp-list-item:hover {
          background-color: #F5F5F5;
        }
        .dpp-selected-item {
          transition: background-color 0.15s;
        }
        .dpp-selected-item:hover {
          background-color: #F5F5F5;
        }
        .dpp-selected-item:hover .dpp-delete-btn {
          opacity: 1;
        }
        .dpp-delete-btn {
          opacity: 0;
          transition: opacity 0.15s;
        }
        .dpp-left-scroll {
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #C9CDD4 transparent;
        }
        .dpp-left-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .dpp-left-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .dpp-left-scroll::-webkit-scrollbar-thumb {
          background-color: #C9CDD4;
          border-radius: 2px;
        }
        .dpp-right-scroll {
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #C9CDD4 transparent;
        }
        .dpp-right-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .dpp-right-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .dpp-right-scroll::-webkit-scrollbar-thumb {
          background-color: #C9CDD4;
          border-radius: 2px;
        }
        .dpp-sublevel-link {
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
        .dpp-sublevel-link:hover {
          opacity: 0.7;
        }
        .dpp-back-link {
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
        .dpp-back-link:hover {
          color: #0089FF;
        }
        .dpp-cancel-btn {
          height: 32px;
          padding: 0 20px;
          border-radius: 16px;
          border: 1px solid #D9D9D9;
          background: #fff;
          font-size: 14px;
          color: #1F2329;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }
        .dpp-cancel-btn:hover {
          border-color: #0089FF;
          color: #0089FF;
        }
        .dpp-confirm-btn {
          height: 32px;
          padding: 0 20px;
          border-radius: 16px;
          border: none;
          background: #0089FF;
          font-size: 14px;
          color: #fff;
          cursor: pointer;
          transition: background-color 0.15s;
        }
        .dpp-confirm-btn:hover {
          background-color: #0075EB;
        }
      `}</style>
      <div
        className="bg-white shadow-lg flex flex-col"
        style={{ width: '720px', height: '570px', borderRadius: '8px' }}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between flex-shrink-0" style={{ padding: '16px 20px', borderBottom: '1px solid #F0F0F0' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1F2329' }}>指定部门/人员</h3>
          <button
            className="dpp-close-btn flex items-center justify-center"
            style={{ width: '24px', height: '24px', color: '#8C8C8C', transition: 'color 0.15s', background: 'none', border: 'none', cursor: 'pointer' }}
            onClick={onClose}
            onMouseEnter={e => (e.currentTarget.style.color = '#595959')}
            onMouseLeave={e => (e.currentTarget.style.color = '#8C8C8C')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 内容区 - 左右 50/50 */}
        <div className="flex flex-1 min-h-0">
          {/* 左侧面板 */}
          <div className="flex flex-col" style={{ width: '50%', borderRight: '1px solid #F0F0F0' }}>
            {/* 搜索框 */}
            <div style={{ padding: '16px 16px 0 16px' }}>
              <div
                className="flex items-center gap-2 border rounded"
                style={{
                  borderColor: '#E5E6EB',
                  borderRadius: '6px',
                  height: '32px',
                  padding: '0 10px',
                  backgroundColor: '#F7F8FA',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 1024 1024" fill="#C9CDD4" className="flex-shrink-0">
                  <path d="M437.333 85.333c194.411 0 352 157.59 352 352a350.507 350.507 0 01-74.752 216.896l185.984 186.006a42.667 42.667 0 01-57.621 62.826l-2.71-2.496L654.23 714.581a350.507 350.507 0 01-216.896 74.752c-194.41 0-352-157.589-352-352s157.59-352 352-352zm0 85.334c-147.285 0-266.666 119.381-266.666 266.666S290.048 704 437.333 704 704 584.619 704 437.333 584.619 170.667 437.333 170.667z" />
                </svg>
                <input
                  type="text"
                  placeholder="搜索"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="flex-1 outline-none bg-transparent"
                  style={{ fontSize: '13px', color: '#1F2329' }}
                />
                {search && (
                  <span
                    className="cursor-pointer flex items-center"
                    style={{ color: '#C9CDD4' }}
                    onClick={() => setSearch('')}
                  >
                    <X className="w-3 h-3" />
                  </span>
                )}
              </div>
            </div>

            {/* 列表区 */}
            <div className="flex-1 dpp-left-scroll" style={{ marginTop: '8px' }}>
              {isSearching ? (
                <>
                  {searchResults.length > 0 ? (
                    searchResults.map(item => {
                      const checked = isSelected(item.id);
                      return (
                        <div
                          key={item.id}
                          className="dpp-list-item flex items-center gap-3"
                          style={{ height: '48px', padding: '0 16px', cursor: 'pointer' }}
                          onClick={() => toggleSelect(item)}
                        >
                          {renderCheckbox(checked)}
                          {renderIcon(item)}
                          <div className="flex-1 min-w-0">
                            <div style={{ fontSize: '14px', color: '#1F2329' }}>
                              {highlightMatch(item.name, search)}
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
                    <div className="flex items-center justify-center py-10" style={{ color: '#999', fontSize: '13px' }}>
                      无搜索结果
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* 面包屑导航 / 公司名 */}
                  <div style={{ padding: '4px 16px 4px' }}>
                    {navStack.length > 0 ? (
                      <button className="dpp-back-link" onClick={handleGoBack}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M8.5 3L4.5 7L8.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>返回</span>
                        <span style={{ color: '#86909C', marginLeft: '4px' }}>{currentDeptName}</span>
                      </button>
                    ) : (
                      <div style={{ fontSize: '13px', color: '#86909C' }}>得尔夫集团</div>
                    )}
                  </div>

                  {/* 全选 */}
                  <div
                    className="dpp-list-item flex items-center gap-3"
                    style={{ height: '36px', padding: '0 16px', cursor: 'pointer' }}
                    onClick={handleSelectAll}
                  >
                    {renderCheckbox(allCurrentSelected, someCurrentSelected)}
                    <span style={{ fontSize: '14px', color: '#1F2329' }}>全选</span>
                  </div>

                  {/* 列表项 */}
                  {currentItems.map(item => {
                    const checked = isSelected(item.id);
                    return (
                      <div
                        key={item.id}
                        className="dpp-list-item flex items-center gap-3"
                        style={{ height: '56px', padding: '0 16px', cursor: 'pointer' }}
                        onClick={() => toggleSelect(item)}
                      >
                        {renderCheckbox(checked)}
                        {renderIcon(item)}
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
                            className="dpp-sublevel-link"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNavigate(item);
                            }}
                          >
                            下级
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {currentItems.length === 0 && (
                    <div className="flex items-center justify-center py-10" style={{ color: '#999', fontSize: '13px' }}>
                      暂无数据
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* 右侧面板 */}
          <div className="flex flex-col" style={{ width: '50%' }}>
            {/* 已选择标题 */}
            <div className="flex-shrink-0" style={{ padding: '16px 16px 12px' }}>
              <span style={{ fontSize: '14px', color: '#0089FF' }}>
                已选择（ {selected.length}
                <span style={{ color: '#86909C' }}>/{MAX_SELECT}</span>
                 ）
              </span>
            </div>

            {/* 已选列表 */}
            <div className="flex-1 dpp-right-scroll">
              {selected.map(item => (
                <div
                  key={item.id}
                  className="dpp-selected-item flex items-center gap-3"
                  style={{ height: '48px', padding: '0 16px' }}
                >
                  {renderIcon(item)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate" style={{ fontSize: '14px', color: '#1F2329' }}>{item.name}</span>
                    </div>
                    {item.type === 'department' && item.personCount != null && (
                      <div style={{ fontSize: '12px', color: '#8C8C8C' }}>{item.personCount}人</div>
                    )}
                    {item.type === 'person' && item.role && (
                      <div style={{ fontSize: '12px', color: '#8C8C8C' }}>{item.role}</div>
                    )}
                  </div>
                  <button
                    className="dpp-delete-btn flex items-center justify-center flex-shrink-0"
                    style={{ width: '20px', height: '20px', color: '#8C8C8C', background: 'none', border: 'none', cursor: 'pointer' }}
                    onClick={() => removeSelected(item.id)}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* 底部按钮 */}
            <div className="flex items-center justify-end gap-3 flex-shrink-0" style={{ padding: '12px 16px', borderTop: '1px solid #F0F0F0' }}>
              <button className="dpp-cancel-btn" onClick={onClose}>取消</button>
              <button className="dpp-confirm-btn" onClick={() => onConfirm(selected)}>确定</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}