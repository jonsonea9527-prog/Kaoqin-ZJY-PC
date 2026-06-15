import { useState } from 'react';
import { X, Users } from 'lucide-react';

interface MessageItemProps {
  conv: {
    id: number;
    type: 'group' | 'private' | 'stationed';
    name: string;
    tags?: string[];
    lastMessage: string;
    time: string;
    unread?: number;
    avatar: string;
  };
  onDelete?: (id: number) => void;
  mode?: 'horizontal' | 'vertical';
  isSelected?: boolean;
  onSelect?: (id: number) => void;
  isPinned?: boolean;
  onContextMenu?: (e: React.MouseEvent, id: number) => void;
  onMarkAsRead?: (id: number) => void; // 新增：标记为已读回调
}

// 时间格式化函数
function formatTime(timeStr: string): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // 如果是时间格式 (HH:MM)
  if (/^\d{1,2}:\d{2}$/.test(timeStr)) {
    return timeStr; // 当天的直接返回
  }

  // 如果是"昨天"
  if (timeStr === '昨天') {
    return '昨天';
  }

  // 如果是 MM-DD 格式
  if (/^\d{2}-\d{2}$/.test(timeStr)) {
    return timeStr;
  }

  // 其他格式尝试解析
  return timeStr;
}

// 获取头像背景样式
function getAvatarStyle(type: 'group' | 'private' | 'stationed') {
  switch (type) {
    case 'group':
      return 'bg-gradient-to-br from-blue-400 to-blue-600';
    case 'private':
      return 'bg-gradient-to-br from-green-400 to-green-600';
    case 'stationed':
      return 'bg-gradient-to-br from-purple-400 to-purple-600';
    default:
      return 'bg-gradient-to-br from-gray-400 to-gray-600';
  }
}

// 获取标签样式
function getTagStyle(tag: string) {
  const orangeTags = ['外部群'];
  const blueTags = ['内部群', '部门', '全员'];
  
  if (orangeTags.includes(tag)) {
    return 'border-orange-400 text-orange-600';
  }
  if (blueTags.includes(tag)) {
    return 'border-blue-400 text-blue-600';
  }
  return 'border-gray-400 text-gray-600';
}

export function MessageItem({ conv, onDelete, mode = 'horizontal', isSelected, onSelect, isPinned, onContextMenu, onMarkAsRead }: MessageItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(conv.id);
  };

  const handleSelect = () => {
    // 如果有未读消息，标记为已读
    if (conv.unread && onMarkAsRead) {
      onMarkAsRead(conv.id);
    }
    onSelect?.(conv.id);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onContextMenu?.(e, conv.id);
  };

  // 纵向分组模式
  if (mode === 'vertical') {
    return (
      <div
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleSelect}
        onContextMenu={handleContextMenu}
      >
        {/* 选中状态的背景 - 与分组hover背景宽度一致 */}
        <div className={`mr-2 rounded-lg cursor-pointer transition-colors overflow-hidden relative ${isSelected ? 'bg-gray-200' : ''}`} style={{ marginLeft: '7px' }}>
          {/* 置顶角标 - 右上角直角三角形 */}
          {isPinned && (
            <div 
              className="absolute z-10"
              style={{
                width: '8px',
                height: '8px',
                top: '4px',
                right: '5px'
              }}
            >
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M 8 0 C 8 0 8 0.5 8 1 L 8 8 C 7.5 8 7 8 7 8 L 0 1 C 0 1 0 0.5 0 0 L 8 0 Z" 
                  fill="rgba(59, 130, 246, 0.15)"
                />
              </svg>
            </div>
          )}
          
          <div className="pl-3 pr-2 py-2.5 flex items-start gap-2.5 relative">
            {/* 删除按钮 - 向右偏移4px，确保在灰底容器内 */}
            {isHovered && (
              <div className="absolute top-1/2 -translate-y-1/2 z-10" style={{ left: '-1px' }}>
                <button
                  onClick={handleDelete}
                  className="w-3.5 h-3.5 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Avatar - 与分组名称左对齐 */}
            <div className="relative flex-shrink-0">
              <div className={`w-10 h-10 ${getAvatarStyle(conv.type)} rounded-lg flex items-center justify-center text-white relative overflow-hidden`}>
                {conv.type === 'group' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Users className="w-5 h-5 opacity-20 absolute" />
                  </div>
                )}
                <span className="relative z-10">{conv.avatar}</span>
              </div>
              {conv.unread && (
                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                  {conv.unread}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1 gap-2">
                {/* 左侧：会话标题 + 标签 */}
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <div 
                    className="relative min-w-0 flex-shrink"
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                  >
                    <span className="text-sm truncate block">{conv.name}</span>
                    {showTooltip && (
                      <div className="absolute left-0 top-full mt-1 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-50 shadow-lg">
                        {conv.name}
                      </div>
                    )}
                  </div>
                  
                  {conv.tags && conv.tags.map((tag, index) => (
                    <span
                      key={index}
                      className={`text-[10px] border px-1.5 py-0.5 rounded-xl ${getTagStyle(tag)} flex-shrink-0 h-[15px] flex items-center`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                
                {/* 右侧：时间 */}
                <span className="text-[11px] text-gray-400 flex-shrink-0 opacity-60">
                  {formatTime(conv.time)}
                </span>
              </div>
              <div className="text-[12px] text-gray-400 truncate">
                {conv.lastMessage}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 横向分组模式（原有逻辑）
  return (
    <div
      className="relative border-b border-gray-100"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="px-3 py-2.5 hover:bg-gray-200 cursor-pointer flex items-start gap-2.5 bg-[#F5F7FB] relative transition-colors"
        onClick={handleSelect}
        onContextMenu={handleContextMenu}
      >
        {/* 删除按钮 - 固定位置，不推动内容，向左平移0.8px */}
        <div className="absolute top-1/2 -translate-y-1/2 z-10 w-4" style={{ left: '-0.8px' }}>
          {isHovered && (
            <button
              onClick={handleDelete}
              className="w-3.5 h-3.5 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Avatar - 与三横线icon对齐，左侧padding=12px (px-3) */}
        <div className="relative flex-shrink-0">
          <div className={`w-10 h-10 ${getAvatarStyle(conv.type)} rounded-lg flex items-center justify-center text-white relative overflow-hidden`}>
            {conv.type === 'group' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Users className="w-5 h-5 opacity-20 absolute" />
              </div>
            )}
            <span className="relative z-10">{conv.avatar}</span>
          </div>
          {conv.unread && (
            <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
              {conv.unread}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1 gap-2">
            {/* 左侧：会话标题 + 标签 - 标题可省略，标签优先显示 */}
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              {/* 会话标题 - 带 tooltip，可被压缩 */}
              <div 
                className="relative min-w-0 flex-shrink"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
              >
                <span className="text-sm truncate block">{conv.name}</span>
                {showTooltip && (
                  <div className="absolute left-0 top-full mt-1 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-50 shadow-lg">
                    {conv.name}
                  </div>
                )}
              </div>
              
              {/* 标签 - 优先显示，不被压缩 */}
              {conv.tags && conv.tags.map((tag, index) => (
                <span
                  key={index}
                  className={`text-[10px] border px-1.5 py-0.5 rounded-xl ${getTagStyle(tag)} flex-shrink-0 h-[15px] flex items-center`}
                >
                  {tag}
                </span>
              ))}
            </div>
            
            {/* 右侧：时间 - 优先显示，不被压缩 */}
            <span className="text-[11px] text-gray-400 flex-shrink-0 opacity-60">
              {formatTime(conv.time)}
            </span>
          </div>
          <div className="text-[12px] text-gray-400 truncate">
            {conv.lastMessage}
          </div>
        </div>
      </div>
    </div>
  );
}