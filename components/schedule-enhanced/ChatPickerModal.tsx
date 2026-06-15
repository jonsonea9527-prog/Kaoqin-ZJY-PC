import { useState, useMemo } from 'react';
import { X, Search } from 'lucide-react';

interface ChatItem {
  id: string;
  name: string;
  avatar: string;
  type: 'person' | 'group';
  memberCount?: number;
  tag?: string;
}

interface ChatPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (selected: ChatItem[]) => void;
  maxCount?: number;
}

const MOCK_RECENT_CHATS: ChatItem[] = [
  { id: '1', name: '赵佳宇', avatar: '', type: 'person' },
  { id: '2', name: '杨伟媚', avatar: '', type: 'person' },
  { id: '3', name: '小海绵', avatar: '', type: 'person' },
  { id: '4', name: '平台管理中心', avatar: '', type: 'group', memberCount: 18 },
  { id: '5', name: '黄玲玲', avatar: '', type: 'person' },
  { id: '6', name: '哈哈哈哈', avatar: '', type: 'group', memberCount: 33, tag: '内部' },
  { id: '7', name: '张晓明', avatar: '', type: 'person' },
  { id: '8', name: '产品研发群', avatar: '', type: 'group', memberCount: 56, tag: '内部' },
  { id: '9', name: '李思思', avatar: '', type: 'person' },
  { id: '10', name: '考勤管理群', avatar: '', type: 'group', memberCount: 12 },
];

// Simple color-based avatar generator
const AVATAR_COLORS = ['#3370FF', '#F5A623', '#00B365', '#7B67EE', '#F76964', '#14C0C9', '#E867A0', '#8BBB11'];

function getAvatarColor(id: string): string {
  const idx = id.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

function getInitial(name: string, type: 'person' | 'group'): string {
  if (type === 'group') return '群';
  return name.charAt(0);
}

export function ChatPickerModal({ visible, onClose, onConfirm, maxCount = 100 }: ChatPickerModalProps) {
  const [searchText, setSearchText] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'all' | 'contacts' | 'groups'>('all');

  const filteredChats = useMemo(() => {
    let list = MOCK_RECENT_CHATS;
    if (activeTab === 'contacts') list = list.filter(c => c.type === 'person');
    if (activeTab === 'groups') list = list.filter(c => c.type === 'group');
    if (searchText.trim()) {
      const kw = searchText.trim().toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(kw));
    }
    return list;
  }, [activeTab, searchText]);

  const selectedItems = useMemo(() => {
    return MOCK_RECENT_CHATS.filter(c => selectedIds.has(c.id));
  }, [selectedIds]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size < maxCount) next.add(id);
      }
      return next;
    });
  };

  const removeSelected = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleConfirm = () => {
    onConfirm(selectedItems);
  };

  const handleClose = () => {
    setSearchText('');
    setSelectedIds(new Set());
    setActiveTab('all');
    onClose();
  };

  if (!visible) return null;

  const tabs = [
    { key: 'all' as const, label: '全部' },
    { key: 'contacts' as const, label: '联系人' },
    { key: 'groups' as const, label: '群组' },
  ];

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{ zIndex: 10000, backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        style={{
          width: '720px',
          height: '560px',
          backgroundColor: '#fff',
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 12px 48px rgba(0,0,0,0.15)',
        }}
      >
        {/* Header - close button */}
        <div className="flex items-center justify-end" style={{ padding: '16px 16px 0 16px' }}>
          <button
            onClick={handleClose}
            className="flex items-center justify-center hover:bg-gray-100 transition-colors"
            style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', background: 'none', cursor: 'pointer' }}
          >
            <X size={18} color="#8F959E" />
          </button>
        </div>

        {/* Body */}
        <div className="flex" style={{ flex: 1, minHeight: 0 }}>
          {/* Left Panel */}
          <div style={{ width: '400px', borderRight: '1px solid #F0F0F0', display: 'flex', flexDirection: 'column', padding: '0 20px' }}>
            {/* Search */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '36px',
                borderRadius: '6px',
                border: '1px solid #D9D9D9',
                padding: '0 10px',
                marginBottom: '16px',
              }}
            >
              <Search size={16} color="#8F959E" style={{ flexShrink: 0 }} />
              <input
                type="text"
                placeholder="搜索"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                  color: '#1F2329',
                  marginLeft: '8px',
                  backgroundColor: 'transparent',
                }}
              />
            </div>

            {/* Tabs: 全部 / 联系人 / 群组 */}
            <div className="flex items-center gap-1" style={{ marginBottom: '12px', borderBottom: '1px solid #F0F0F0', paddingBottom: '0' }}>
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    padding: '6px 12px',
                    fontSize: '13px',
                    color: activeTab === tab.key ? '#0089FF' : '#646A73',
                    borderBottom: activeTab === tab.key ? '2px solid #0089FF' : '2px solid transparent',
                    background: 'none',
                    border: 'none',
                    borderBottomWidth: '2px',
                    borderBottomStyle: 'solid',
                    borderBottomColor: activeTab === tab.key ? '#0089FF' : 'transparent',
                    cursor: 'pointer',
                    marginBottom: '-1px',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Category buttons */}
            <div className="flex items-center gap-6" style={{ marginBottom: '16px', paddingTop: '4px' }}>
              {[
                {
                  label: '按好友选',
                  icon: (
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <path fill="#646A73" fillRule="evenodd" d="M12 14.5a6 6 0 1 0 0-12 6 6 0 0 0 0 12M12 4a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9m7.333 17.966q-1.046-2.024-2.984-3.228Q14.357 17.5 12 17.5t-4.349 1.238q-1.938 1.204-2.984 3.228a.75.75 0 1 1-1.333-.689q1.237-2.39 3.526-3.813Q9.214 16 12 16t5.14 1.464q2.289 1.422 3.525 3.812a.75.75 0 1 1-1.332.69" />
                    </svg>
                  ),
                },
                {
                  label: '按群聊选',
                  icon: (
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <path fill="#646A73" fillRule="evenodd" d="M20.25 8.5a5.75 5.75 0 1 1-11.5 0 5.75 5.75 0 0 1 11.5 0m-1.5 0a4.25 4.25 0 1 0-8.5 0 4.25 4.25 0 0 0 8.5 0M6.552 6.272a.75.75 0 0 0-1.383-.58q-.416.99-.59 2.06-.353 2.186.48 4.29.598 1.508 1.712 2.756-1.944 1.18-3.254 3-1.257 1.746-1.746 3.776a.75.75 0 1 0 1.458.352q.42-1.744 1.505-3.251 1.385-1.923 3.6-3.026a.75.75 0 0 0 .174-1.223q-1.403-1.292-2.054-2.936-.682-1.72-.393-3.498.144-.894.491-1.72m11.93 12.61q1.688 1.144 2.582 3.17a.75.75 0 0 0 1.372-.605q-1.067-2.421-3.114-3.807-2.053-1.39-4.572-1.39t-4.572 1.39q-2.046 1.386-3.114 3.807a.75.75 0 0 0 1.372.606q.894-2.027 2.583-3.17 1.672-1.133 3.731-1.133t3.731 1.132" />
                    </svg>
                  ),
                },
                {
                  label: '按架构选',
                  icon: (
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <path fill="#646A73" d="M8.805 2.805A2.65 2.65 0 0 1 10.75 2h2.5q1.14 0 1.944.805A2.65 2.65 0 0 1 16 4.75v2.5a2.65 2.65 0 0 1-.806 1.945A2.65 2.65 0 0 1 13.25 10h-2.5a2.65 2.65 0 0 1-1.945-.805A2.65 2.65 0 0 1 8 7.25v-2.5q0-1.14.805-1.945M10.75 8.5h2.5q.518 0 .884-.366t.366-.884v-2.5q0-.518-.366-.884a1.2 1.2 0 0 0-.884-.366h-2.5q-.518 0-.884.366a1.2 1.2 0 0 0-.366.884v2.5q0 .518.366.884t.884.366m-6.5 6q0-1.14.805-1.944A2.65 2.65 0 0 1 7 11.75h10q1.14 0 1.945.806a2.65 2.65 0 0 1 .805 1.944v1.25H20a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h.25V14.5q0-.518-.366-.884A1.2 1.2 0 0 0 17 13.25H7q-.518 0-.884.366a1.2 1.2 0 0 0-.366.884v1.25H6a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h.25zM11 15.75h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2m-7.354 4.354A.48.48 0 0 0 4 20.25h2a.48.48 0 0 0 .354-.146.48.48 0 0 0 .146-.354v-2a.48.48 0 0 0-.146-.354A.48.48 0 0 0 6 17.25H4a.48.48 0 0 0-.354.146.48.48 0 0 0-.146.354v2q0 .207.146.354M10.5 17.75v2q0 .207.146.354a.48.48 0 0 0 .354.146h2a.48.48 0 0 0 .354-.146.48.48 0 0 0 .146-.354v-2a.48.48 0 0 0-.146-.354.48.48 0 0 0-.354-.146h-2a.48.48 0 0 0-.354.146.48.48 0 0 0-.146.354m7 0v2q0 .207.146.354a.48.48 0 0 0 .354.146h2a.48.48 0 0 0 .354-.146.48.48 0 0 0 .146-.354v-2a.48.48 0 0 0-.146-.354.48.48 0 0 0-.354-.146h-2a.48.48 0 0 0-.354.146.48.48 0 0 0-.146.354" />
                    </svg>
                  ),
                },
              ].map((item, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1 cursor-pointer" style={{ minWidth: '56px' }}>
                  <div
                    className="flex items-center justify-center"
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      border: '1px solid #E5E6EB',
                      backgroundColor: '#fff',
                    }}
                  >
                    {item.icon}
                  </div>
                  <span style={{ fontSize: '12px', color: '#646A73' }}>{item.label}</span>
                </div>
              ))}
            </div>

            {/* Recent chats label */}
            <div style={{ fontSize: '12px', color: '#8F959E', marginBottom: '8px' }}>最近聊天</div>

            {/* Chat list */}
            <div style={{ flex: 1, overflowY: 'auto', marginRight: '-20px', paddingRight: '20px' }}>
              {filteredChats.map(chat => {
                const isSelected = selectedIds.has(chat.id);
                return (
                  <div
                    key={chat.id}
                    className="flex items-center gap-3 cursor-pointer"
                    style={{
                      height: '48px',
                      padding: '0 4px',
                      borderRadius: '6px',
                      backgroundColor: isSelected ? '#F0F7FF' : 'transparent',
                    }}
                    onClick={() => toggleSelect(chat.id)}
                    onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = '#F5F6F7'; }}
                    onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    {/* Checkbox */}
                    <div
                      className="flex items-center justify-center"
                      style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '3px',
                        border: isSelected ? 'none' : '1px solid #C9CDD4',
                        backgroundColor: isSelected ? '#0089FF' : '#fff',
                        flexShrink: 0,
                      }}
                    >
                      {isSelected && (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                          <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>

                    {/* Avatar */}
                    <div
                      className="flex items-center justify-center"
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: chat.type === 'group' ? '6px' : '50%',
                        backgroundColor: getAvatarColor(chat.id),
                        color: '#fff',
                        fontSize: '14px',
                        flexShrink: 0,
                      }}
                    >
                      {getInitial(chat.name, chat.type)}
                    </div>

                    {/* Info */}
                    <div className="flex flex-col" style={{ flex: 1, minWidth: 0 }}>
                      <div className="flex items-center gap-1">
                        <span style={{ fontSize: '14px', color: '#1F2329', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {chat.name}
                        </span>
                        {chat.tag && (
                          <span
                            style={{
                              fontSize: '11px',
                              color: '#0089FF',
                              backgroundColor: '#E8F3FF',
                              borderRadius: '3px',
                              padding: '0 4px',
                              flexShrink: 0,
                            }}
                          >
                            {chat.tag}
                          </span>
                        )}
                      </div>
                      {chat.memberCount && (
                        <span style={{ fontSize: '12px', color: '#8F959E' }}>{chat.memberCount}人</span>
                      )}
                    </div>
                  </div>
                );
              })}
              {filteredChats.length === 0 && (
                <div className="flex items-center justify-center" style={{ padding: '40px 0', color: '#8F959E', fontSize: '14px' }}>
                  无匹配结果
                </div>
              )}
            </div>
          </div>

          {/* Right Panel */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '0 20px' }}>
            {/* Selected header */}
            <div style={{ fontSize: '14px', color: '#1F2329', marginBottom: '12px' }}>
              <span>已选择</span>
              <span style={{ marginLeft: '4px' }}>（</span>
              <span style={{ color: '#0089FF' }}>{selectedIds.size}</span>
              <span style={{ color: '#8F959E' }}>/{maxCount}</span>
              <span>）</span>
            </div>

            {/* Selected items list */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {selectedItems.map(item => (
                <div
                  key={item.id}
                  className="flex items-center gap-3"
                  style={{ height: '44px', padding: '0 4px', borderRadius: '6px' }}
                >
                  {/* Avatar */}
                  <div
                    className="flex items-center justify-center"
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: item.type === 'group' ? '6px' : '50%',
                      backgroundColor: getAvatarColor(item.id),
                      color: '#fff',
                      fontSize: '12px',
                      flexShrink: 0,
                    }}
                  >
                    {getInitial(item.name, item.type)}
                  </div>
                  <span style={{ flex: 1, fontSize: '14px', color: '#1F2329', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.name}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeSelected(item.id); }}
                    className="flex items-center justify-center hover:bg-gray-100 transition-colors"
                    style={{ width: '20px', height: '20px', borderRadius: '50%', border: 'none', background: 'none', cursor: 'pointer', flexShrink: 0 }}
                  >
                    <X size={14} color="#8F959E" />
                  </button>
                </div>
              ))}
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-end gap-2" style={{ padding: '12px 0' }}>
              <button
                onClick={handleClose}
                style={{
                  height: '32px',
                  padding: '0 20px',
                  borderRadius: '16px',
                  border: '1px solid #D9D9D9',
                  backgroundColor: '#fff',
                  fontSize: '14px',
                  color: '#1F2329',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#0089FF')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = '#D9D9D9')}
              >
                取消
              </button>
              <button
                onClick={handleConfirm}
                disabled={selectedIds.size === 0}
                style={{
                  height: '32px',
                  padding: '0 20px',
                  borderRadius: '16px',
                  border: 'none',
                  backgroundColor: selectedIds.size === 0 ? '#A0CFFF' : '#0089FF',
                  fontSize: '14px',
                  color: '#fff',
                  cursor: selectedIds.size === 0 ? 'not-allowed' : 'pointer',
                }}
                onMouseEnter={e => { if (selectedIds.size > 0) e.currentTarget.style.backgroundColor = '#0075EB'; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = selectedIds.size === 0 ? '#A0CFFF' : '#0089FF'; }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
