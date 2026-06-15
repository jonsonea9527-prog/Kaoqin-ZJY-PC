import { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  Copy, 
  Share2, 
  MessageCircle, 
  Bookmark, 
  Clock, 
  Pin, 
  List as ListIcon, 
  MoreHorizontal,
  Trash2,
  CheckSquare,
  Calendar,
  FileText,
  Languages,
  ChevronRight
} from 'lucide-react';

interface MessageContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onMultiSelect?: (messageId: number) => void;
  messageId: number;
}

export function MessageContextMenu({ x, y, onClose, onMultiSelect, messageId }: MessageContextMenuProps) {
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [moreMenuHeight, setMoreMenuHeight] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const isInsideMainMenu = menuRef.current?.contains(e.target as Node);
      const isInsideMoreMenu = moreMenuRef.current?.contains(e.target as Node);
      
      if (!isInsideMainMenu && !isInsideMoreMenu) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    if (moreMenuRef.current) {
      setMoreMenuHeight(moreMenuRef.current.offsetHeight);
    }
  }, [showMoreMenu]);

  // Calculate menu position to keep it within viewport
  const [menuPosition, setMenuPosition] = useState({ x, y });
  
  useEffect(() => {
    if (menuRef.current) {
      const menuRect = menuRef.current.getBoundingClientRect();
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      
      let adjustedX = x;
      let adjustedY = y;
      
      // Adjust horizontal position if menu goes beyond right edge
      if (x + menuRect.width > windowWidth) {
        adjustedX = windowWidth - menuRect.width - 10;
      }
      
      // Adjust vertical position if menu goes beyond bottom edge
      if (y + menuRect.height > windowHeight) {
        adjustedY = windowHeight - menuRect.height - 10;
      }
      
      setMenuPosition({ x: adjustedX, y: adjustedY });
    }
  }, [x, y]);

  const handleAction = (action: string) => {
    console.log('Action:', action);
    onClose();
  };

  const handleNonMoreAction = (action: string) => {
    setShowMoreMenu(false);
    if (action === 'multiselect' && onMultiSelect) {
      onMultiSelect(messageId);
      onClose();
    } else {
      handleAction(action);
    }
  };

  return (
    <>
      <div
        ref={menuRef}
        className="fixed bg-white rounded-xl py-2 px-1 z-50 border border-gray-300"
        style={{
          left: `${menuPosition.x}px`,
          top: `${menuPosition.y}px`,
          width: '110px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
      >
        {/* DING */}
        <button
          className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
          onClick={() => handleNonMoreAction('ding')}
          onMouseEnter={() => setShowMoreMenu(false)}
        >
          <Zap className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">DING</span>
        </button>

        {/* 复制 */}
        <button
          className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
          onClick={() => handleNonMoreAction('copy')}
          onMouseEnter={() => setShowMoreMenu(false)}
        >
          <Copy className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">复制</span>
        </button>

        {/* 转发 */}
        <button
          className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
          onClick={() => handleNonMoreAction('forward')}
          onMouseEnter={() => setShowMoreMenu(false)}
        >
          <Share2 className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">转发</span>
        </button>

        {/* 回复 */}
        <button
          className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
          onClick={() => handleNonMoreAction('reply')}
          onMouseEnter={() => setShowMoreMenu(false)}
        >
          <MessageCircle className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">回复</span>
        </button>

        {/* 收藏 */}
        <button
          className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
          onClick={() => handleNonMoreAction('favorite')}
          onMouseEnter={() => setShowMoreMenu(false)}
        >
          <Bookmark className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">收藏</span>
        </button>

        {/* 稍后处理 */}
        <button
          className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
          onClick={() => handleNonMoreAction('later')}
          onMouseEnter={() => setShowMoreMenu(false)}
        >
          <Clock className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">稍后处理</span>
        </button>

        {/* 钉住消息 */}
        <button
          className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
          onClick={() => handleNonMoreAction('pin')}
          onMouseEnter={() => setShowMoreMenu(false)}
        >
          <Pin className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors shrink-0" />
          <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors whitespace-nowrap">钉住消息</span>
          <div className="ml-auto w-2 h-2 rounded-full bg-orange-500 shrink-0"></div>
        </button>

        {/* Divider */}
        <div className="h-px bg-gray-200 my-1 mx-[15px]"></div>

        {/* 多选 */}
        <button
          className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
          onClick={() => handleNonMoreAction('multiselect')}
          onMouseEnter={() => setShowMoreMenu(false)}
        >
          <ListIcon className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">多选</span>
        </button>

        {/* 更多 */}
        <button
          ref={moreButtonRef}
          className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
          onMouseEnter={() => setShowMoreMenu(true)}
        >
          <MoreHorizontal className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">更多</span>
          <ChevronRight className="w-4 h-4 ml-auto text-gray-400 group-hover:text-blue-500 transition-colors" />
        </button>
      </div>

      {/* More submenu */}
      {showMoreMenu && moreButtonRef.current && (
        <div
          ref={moreMenuRef}
          className="fixed bg-white rounded-xl py-2 px-1 z-50 border border-gray-300"
          style={{
            left: `${menuPosition.x + (menuRef.current?.offsetWidth || 0) + 10}px`,
            top: `${menuPosition.y + (moreButtonRef.current?.offsetTop || 0) + (moreButtonRef.current?.offsetHeight || 0) / 2 - moreMenuHeight / 2}px`,
            width: '80px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          }}
        >
          {/* 删除 */}
          <button
            className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
            onClick={() => handleAction('delete')}
          >
            <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
            <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">删除</span>
          </button>

          {/* Divider */}
          <div className="h-px bg-gray-200 my-1 mx-[15px]"></div>

          {/* 待办 */}
          <button
            className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
            onClick={() => handleAction('todo')}
          >
            <CheckSquare className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
            <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">待办</span>
          </button>

          {/* 日程 */}
          <button
            className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
            onClick={() => handleAction('calendar')}
          >
            <Calendar className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
            <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">日程</span>
          </button>

          {/* 便签 */}
          <button
            className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
            onClick={() => handleAction('note')}
          >
            <FileText className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
            <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">便签</span>
          </button>

          {/* 翻译 */}
          <button
            className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-gray-100 text-gray-800 transition-colors rounded-lg group"
            onClick={() => handleAction('translate')}
          >
            <Languages className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
            <span style={{ fontSize: '12px' }} className="group-hover:text-blue-500 transition-colors">翻译</span>
          </button>
        </div>
      )}
    </>
  );
}
