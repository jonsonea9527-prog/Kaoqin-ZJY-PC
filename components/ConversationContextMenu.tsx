import { useState, useEffect, useRef } from 'react';
import { 
  Pin, 
  BellOff, 
  BookmarkX, 
  FolderOpen, 
  Trash2,
  Archive,
  Tag,
  ChevronRight
} from 'lucide-react';

interface ConversationContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  conversationId: number;
  isPinned?: boolean;
  onPin?: (id: number) => void;
  onUnpin?: (id: number) => void;
  onMarkAsUnread?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export function ConversationContextMenu({ 
  x, 
  y, 
  onClose, 
  conversationId,
  isPinned = false,
  onPin,
  onUnpin,
  onMarkAsUnread,
  onDelete
}: ConversationContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  // Adjust menu position to keep within viewport
  const [menuPosition, setMenuPosition] = useState({ x, y });
  
  useEffect(() => {
    if (menuRef.current) {
      const menuRect = menuRef.current.getBoundingClientRect();
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      
      let adjustedX = x;
      let adjustedY = y;
      
      if (x + menuRect.width > windowWidth) {
        adjustedX = windowWidth - menuRect.width - 10;
      }
      
      if (y + menuRect.height > windowHeight) {
        adjustedY = windowHeight - menuRect.height - 10;
      }
      
      setMenuPosition({ x: adjustedX, y: adjustedY });
    }
  }, [x, y]);

  const handleAction = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <div
      ref={menuRef}
      className="fixed bg-white rounded-lg py-2 px-1 z-50 border border-gray-200"
      style={{
        left: `${menuPosition.x}px`,
        top: `${menuPosition.y}px`,
        width: '160px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      }}
    >
      {/* 置顶/取消置顶 */}
      {isPinned ? (
        <button
          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition-colors rounded-lg group"
          onClick={() => handleAction(() => onUnpin?.(conversationId))}
        >
          <Pin className="w-4 h-4 group-hover:text-blue-600" />
          <span className="text-sm">取消置顶</span>
        </button>
      ) : (
        <button
          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition-colors rounded-lg group"
          onClick={() => handleAction(() => onPin?.(conversationId))}
        >
          <Pin className="w-4 h-4 group-hover:text-blue-600" />
          <span className="text-sm">置顶会话</span>
        </button>
      )}

      {/* 标为未读 */}
      <button
        className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition-colors rounded-lg group"
        onClick={() => handleAction(() => onMarkAsUnread?.(conversationId))}
      >
        <BookmarkX className="w-4 h-4 group-hover:text-blue-600" />
        <span className="text-sm">标为未读</span>
      </button>

      {/* 免打扰 */}
      <button
        className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition-colors rounded-lg group"
        onClick={() => handleAction(() => console.log('免打扰'))}
      >
        <BellOff className="w-4 h-4 group-hover:text-blue-600" />
        <span className="text-sm">免打扰</span>
      </button>

      {/* 移动到分组 */}
      <button
        className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition-colors rounded-lg group"
        onClick={() => handleAction(() => console.log('移动到分组'))}
      >
        <FolderOpen className="w-4 h-4 group-hover:text-blue-600" />
        <span className="text-sm">移动到分组</span>
        <ChevronRight className="w-4 h-4 ml-auto group-hover:text-blue-600" />
      </button>

      {/* 添加标签 */}
      <button
        className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition-colors rounded-lg group"
        onClick={() => handleAction(() => console.log('添加标签'))}
      >
        <Tag className="w-4 h-4 group-hover:text-blue-600" />
        <span className="text-sm">添加标签</span>
      </button>

      {/* 分隔线 */}
      <div className="h-px bg-gray-200 my-1.5 mx-2"></div>

      {/* 归档 */}
      <button
        className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition-colors rounded-lg group"
        onClick={() => handleAction(() => console.log('归档'))}
      >
        <Archive className="w-4 h-4 group-hover:text-blue-600" />
        <span className="text-sm">归档</span>
      </button>

      {/* 删除会话 */}
      <button
        className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-red-50 text-gray-700 hover:text-red-600 transition-colors rounded-lg group"
        onClick={() => handleAction(() => onDelete?.(conversationId))}
      >
        <Trash2 className="w-4 h-4 group-hover:text-red-600" />
        <span className="text-sm">删除会话</span>
      </button>
    </div>
  );
}
