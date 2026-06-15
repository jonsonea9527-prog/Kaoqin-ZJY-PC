import { useState, useEffect, useMemo } from 'react';
import { X } from 'lucide-react';

export interface PickerPerson {
  id: string;
  name: string;
  type: 'contact' | 'group';
  memberCount?: number;
  isInternal?: boolean;
  department?: string;
}

interface PersonPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (selected: PickerPerson[]) => void;
  initialSelected?: PickerPerson[];
}

// 模拟联系人数据
const mockContacts: PickerPerson[] = [
  { id: 'c1', name: '小海绵', type: 'contact' },
  { id: 'c2', name: '杨伟媚', type: 'contact' },
  { id: 'c3', name: '赵佳宇', type: 'contact' },
  { id: 'c4', name: '黄玲玲', type: 'contact' },
  { id: 'c5', name: '孙成', type: 'contact', department: '得尔夫集团-平台管理中心-产品技术部' },
  { id: 'c6', name: '陈佩星', type: 'contact', department: '得尔夫集团-人力资源部' },
  { id: 'c7', name: '赵佳', type: 'contact', department: '得尔夫集团-平台管理中心-产品技术部' },
  { id: 'c8', name: '刘欣欣', type: 'contact', department: '得尔夫集团-运营管理中心' },
];

const mockGroups: PickerPerson[] = [
  { id: 'g1', name: '平台管理中心', type: 'group', memberCount: 18 },
  { id: 'g2', name: '哈哈哈哈', type: 'group', memberCount: 35, isInternal: true },
  { id: 'g3', name: '产品技术群', type: 'group', memberCount: 15 },
  { id: 'g4', name: '考勤管理讨论组', type: 'group', memberCount: 8, isInternal: true },
];

// 最近聊天
const recentItems: PickerPerson[] = [
  { id: 'c1', name: '小海绵', type: 'contact' },
  { id: 'c2', name: '杨伟媚', type: 'contact' },
  { id: 'c3', name: '赵佳宇', type: 'contact' },
  { id: 'g1', name: '平台管理中心', type: 'group', memberCount: 18 },
  { id: 'c4', name: '黄玲玲', type: 'contact' },
  { id: 'g2', name: '哈哈哈哈', type: 'group', memberCount: 35, isInternal: true },
];

const avatarColors = ['#1677FF', '#00B578', '#FF8F1F', '#9463F7', '#E65C5C', '#00AAFF', '#F759AB', '#36CFC9'];
function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

export function PersonPickerModal({ visible, onClose, onConfirm, initialSelected = [] }: PersonPickerModalProps) {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'全部' | '联系人' | '群组'>('全部');
  const [selected, setSelected] = useState<PickerPerson[]>([]);

  useEffect(() => {
    if (visible) {
      setSearch('');
      setTab('全部');
      setSelected([...initialSelected]);
    }
  }, [visible]);

  const isSelected = (id: string) => selected.some(p => p.id === id);

  const toggleSelect = (person: PickerPerson) => {
    setSelected(prev =>
      prev.some(p => p.id === person.id)
        ? prev.filter(p => p.id !== person.id)
        : [...prev, person]
    );
  };

  const removeSelected = (id: string) => {
    setSelected(prev => prev.filter(p => p.id !== id));
  };

  const isSearching = search.trim().length > 0;

  const filteredContacts = useMemo(() => {
    if (!isSearching) return [];
    return mockContacts.filter(c => c.name.includes(search.trim()));
  }, [search]);

  const filteredGroups = useMemo(() => {
    if (!isSearching) return [];
    return mockGroups.filter(g => g.name.includes(search.trim()));
  }, [search]);

  // 根据 tab 过滤的列表项
  const displayItems = useMemo(() => {
    if (isSearching) {
      const contacts = (tab === '全部' || tab === '联系人') ? filteredContacts : [];
      const groups = (tab === '全部' || tab === '群组') ? filteredGroups : [];
      return { contacts, groups, hasResults: contacts.length > 0 || groups.length > 0 };
    }
    // 非搜索 → 最近聊天（不按tab过滤，因为tab栏不显示）
    return { recent: recentItems };
  }, [search, tab, filteredContacts, filteredGroups]);

  const highlightMatch = (text: string, keyword: string) => {
    if (!keyword.trim()) return text;
    const idx = text.indexOf(keyword.trim());
    if (idx === -1) return text;
    return (
      <span>
        {text.slice(0, idx)}
        <span style={{ color: '#0089FF' }}>{text.slice(idx, idx + keyword.trim().length)}</span>
        {text.slice(idx + keyword.trim().length)}
      </span>
    );
  };

  const renderAvatar = (name: string) => (
    <div
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: '32px',
        height: '32px',
        backgroundColor: getAvatarColor(name),
        fontSize: '14px',
        color: '#fff',
        borderRadius: '6px',
      }}
    >
      {name.charAt(0)}
    </div>
  );

  const renderCheckbox = (checked: boolean) => (
    <div
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: '16px',
        height: '16px',
        borderRadius: '3px',
        border: checked ? 'none' : '1.5px solid #C9CDD4',
        backgroundColor: checked ? '#0089FF' : '#fff',
        transition: 'all 0.15s',
      }}
    >
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
    </div>
  );

  const renderListItem = (person: PickerPerson) => {
    const checked = isSelected(person.id);
    return (
      <div
        key={person.id}
        className="picker-list-item flex items-center gap-3"
        style={{ height: '48px', padding: '0 16px', cursor: 'pointer' }}
        onClick={() => toggleSelect(person)}
      >
        {renderCheckbox(checked)}
        {renderAvatar(person.name)}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span style={{ fontSize: '14px', color: '#1F2329' }}>
              {isSearching ? highlightMatch(person.name, search) : person.name}
            </span>
            {person.isInternal && (
              <span
                className="flex-shrink-0"
                style={{
                  fontSize: '10px',
                  color: '#0089FF',
                  border: '1px solid #BEDAFF',
                  borderRadius: '3px',
                  padding: '0 4px',
                  lineHeight: '16px',
                  backgroundColor: '#E8F3FF',
                }}
              >
                内部
              </span>
            )}
          </div>
          {person.memberCount != null && (
            <div style={{ fontSize: '12px', color: '#8C8C8C' }}>{person.memberCount}人</div>
          )}
        </div>
      </div>
    );
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
        .picker-list-item {
          transition: background-color 0.15s;
        }
        .picker-list-item:hover {
          background-color: #F5F5F5;
        }
        .picker-selected-item {
          transition: background-color 0.15s;
        }
        .picker-selected-item:hover {
          background-color: #F5F5F5;
        }
        .picker-selected-item:hover .picker-delete-btn {
          opacity: 1;
        }
        .picker-delete-btn {
          opacity: 0;
          transition: opacity 0.15s;
        }
        .picker-left-scroll {
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #C9CDD4 transparent;
        }
        .picker-left-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .picker-left-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .picker-left-scroll::-webkit-scrollbar-thumb {
          background-color: #C9CDD4;
          border-radius: 2px;
        }
        .picker-right-scroll {
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #C9CDD4 transparent;
        }
        .picker-right-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .picker-right-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .picker-right-scroll::-webkit-scrollbar-thumb {
          background-color: #C9CDD4;
          border-radius: 2px;
        }
        .picker-tab {
          position: relative;
          font-size: 13px;
          color: #86909C;
          cursor: pointer;
          padding: 8px 0;
          transition: color 0.15s;
          background: none;
          border: none;
          outline: none;
        }
        .picker-tab:hover {
          color: #1F2329;
        }
        .picker-tab.active {
          color: #0089FF;
        }
        .picker-tab.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 100%;
          height: 2px;
          background-color: #0089FF;
          border-radius: 1px;
        }
        .picker-cancel-btn {
          height: 32px;
          padding: 0 20px;
          border-radius: 16px;
          border: 1px solid #D9D9D9;
          background: #fff;
          font-size: 14px;
          color: #1F2329;
          cursor: pointer;
          transition: border-color 0.15s;
        }
        .picker-cancel-btn:hover {
          border-color: #0089FF;
          color: #0089FF;
        }
        .picker-confirm-btn {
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
        .picker-confirm-btn:hover {
          background-color: #0075EB;
        }
        .picker-multi-link {
          font-size: 12px;
          color: #0089FF;
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
          display: flex;
          align-items: center;
          gap: 2px;
          white-space: nowrap;
          transition: opacity 0.15s;
        }
        .picker-multi-link:hover {
          opacity: 0.7;
        }
      `}</style>
      <div
        className="bg-white shadow-lg flex flex-col"
        style={{ width: '720px', height: '570px', borderRadius: '8px' }}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between flex-shrink-0" style={{ padding: '16px 20px', borderBottom: '1px solid #F0F0F0' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1F2329' }}>选择通知对象</h3>
          <button
            className="flex items-center justify-center"
            style={{ width: '24px', height: '24px', color: '#8C8C8C', transition: 'color 0.15s' }}
            onClick={onClose}
            onMouseEnter={e => (e.currentTarget.style.color = '#595959')}
            onMouseLeave={e => (e.currentTarget.style.color = '#8C8C8C')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 内容区 - 左右等宽 50/50 */}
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

            {/* Tab 栏 - 仅搜索时展示 */}
            {isSearching && (
              <div className="flex items-center flex-shrink-0" style={{ padding: '0 16px', borderBottom: '1px solid #F0F0F0' }}>
                <div className="flex items-center gap-4 flex-1">
                  {(['全部', '联系人', '群组'] as const).map(t => (
                    <button
                      key={t}
                      className={`picker-tab${tab === t ? ' active' : ''}`}
                      onClick={() => setTab(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 列表区 */}
            <div className="flex-1 picker-left-scroll">
              {isSearching ? (
                <>
                  {(displayItems as any).contacts?.length > 0 && (
                    <div>
                      {tab === '全部' && (
                        <div style={{ padding: '8px 16px 4px', fontSize: '12px', color: '#0089FF' }}>联系人</div>
                      )}
                      {(displayItems as any).contacts.map((c: PickerPerson) => renderListItem(c))}
                    </div>
                  )}
                  {(displayItems as any).groups?.length > 0 && (
                    <div>
                      {tab === '全部' && (
                        <div style={{ padding: '8px 16px 4px', fontSize: '12px', color: '#0089FF' }}>群组</div>
                      )}
                      {(displayItems as any).groups.map((g: PickerPerson) => renderListItem(g))}
                    </div>
                  )}
                  {!(displayItems as any).hasResults && (
                    <div className="flex items-center justify-center py-10" style={{ color: '#999', fontSize: '13px' }}>
                      无搜索结果
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div style={{ padding: '8px 16px 4px', fontSize: '12px', color: '#0089FF' }}>最近聊天</div>
                  {(displayItems as any).recent?.map((item: PickerPerson) => renderListItem(item))}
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
                <span style={{ color: '#86909C' }}>/500</span>
                 ）
              </span>
            </div>

            {/* 已选人员列表 */}
            <div className="flex-1 picker-right-scroll">
              {selected.map(person => (
                <div
                  key={person.id}
                  className="picker-selected-item flex items-center gap-3"
                  style={{ height: '48px', padding: '0 16px' }}
                >
                  {renderAvatar(person.name)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate" style={{ fontSize: '14px', color: '#1F2329' }}>{person.name}</span>
                      {person.isInternal && (
                        <span
                          className="flex-shrink-0"
                          style={{
                            fontSize: '10px',
                            color: '#0089FF',
                            border: '1px solid #BEDAFF',
                            borderRadius: '3px',
                            padding: '0 4px',
                            lineHeight: '16px',
                            backgroundColor: '#E8F3FF',
                          }}
                        >
                          内部
                        </span>
                      )}
                    </div>
                    {person.memberCount != null && (
                      <div style={{ fontSize: '12px', color: '#8C8C8C' }}>{person.memberCount}人</div>
                    )}
                  </div>
                  <button
                    className="picker-delete-btn flex items-center justify-center flex-shrink-0"
                    style={{ width: '20px', height: '20px', color: '#8C8C8C', background: 'none', border: 'none', cursor: 'pointer' }}
                    onClick={() => removeSelected(person.id)}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* 底部按钮 */}
            <div className="flex items-center justify-end gap-3 flex-shrink-0" style={{ padding: '12px 16px', borderTop: '1px solid #F0F0F0' }}>
              <button className="picker-cancel-btn" onClick={onClose}>取消</button>
              <button className="picker-confirm-btn" onClick={() => onConfirm(selected)}>确定</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}