import { useState, useRef } from 'react';
import { MessageSquare, Mail, Grid3x3, Star, Shield, CheckCircle, Zap, Mic, Users, Book, FolderOpen, FileText, Calendar, Monitor, CheckSquare, Video, Award, Clipboard, MoreHorizontal, ChevronDown, ChevronRight, Building2, User, Sparkles, BookOpen, LayoutGrid, Presentation, MessagesSquare, Folder, Database, Play, Cloud, X, Plus, Link, AppWindow, FileStack, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useDrag, useDrop } from 'react-dnd';
import type { DocumentType, OpenDocument } from '../App';

interface SidebarProps {
  width: number;
  onWidthChange: (width: number) => void;
  themeColors: string[];
  setThemeColors: (colors: string[]) => void;
  enableGrouping: boolean;
  setEnableGrouping: (enable: boolean) => void;
  onMenuSelect?: (menuId: string) => void;
  currentPage?: 'attendance' | 'doc';
  openDocuments?: OpenDocument[];
  activeDocumentId?: string | null;
  onOpenDocument?: (type: DocumentType, title: string) => void;
  onSwitchDocument?: (id: string) => void;
  onCloseDocument?: (id: string) => void;
}

interface NavigationItem {
  id: string;
  icon: any;
  iconFilled?: any;
  label: string;
  badge?: number;
  color: string;
  isFixed?: boolean;
}

const ITEM_TYPE = 'NAVIGATION_ITEM';

// 固定的消息项
const messageItem: NavigationItem = {
  id: 'message',
  icon: MessageSquare,
  iconFilled: MessageSquare,
  label: '消息',
  badge: 9,
  color: 'text-gray-500',
  isFixed: true
};

// 初始导航项配置（不包括消息）
const initialNavigationItems: NavigationItem[] = [
  { id: 'doc', icon: FileText, label: '文档', color: 'text-gray-500' },
  { id: 'ai-listen', icon: Mic, label: 'AI听记', color: 'text-gray-500' },
  { id: 'contacts', icon: Users, label: '通讯录', color: 'text-gray-500' },
  { id: 'meeting', icon: Video, label: '会议', color: 'text-gray-500' },
  { id: 'calendar', icon: Calendar, label: '日历', color: 'text-gray-500' },
  { id: 'todo', icon: CheckSquare, label: '待办', color: 'text-gray-500' },
  { id: 'ding', icon: Zap, label: 'DING', color: 'text-gray-500' },
  { id: 'workspace', icon: LayoutGrid, label: '工作台', color: 'text-gray-500' },
];

// 添加按钮的选项
const addOptions = [
  { id: 'add-app', icon: AppWindow, label: '添加更多钉钉应用', color: 'text-gray-600' },
  { id: 'add-link', icon: Link, label: '添加自定义网页链接', color: 'text-gray-600' },
  { id: 'add-workspace', icon: LayoutGrid, label: '添加最近打开的工作台应用', color: 'text-gray-600' },
  { id: 'add-doc', icon: FileStack, label: '添加最近打开的文档', color: 'text-gray-600' },
];

function DraggableNavItem({ 
  item, 
  index, 
  moveItem, 
  isCollapsed, 
  isSelected,
  onClick,
  onRemove
}: { 
  item: NavigationItem; 
  index: number; 
  moveItem: (dragIndex: number, hoverIndex: number) => void;
  isCollapsed: boolean;
  isSelected: boolean;
  onClick: () => void;
  onRemove: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE,
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: ITEM_TYPE,
    hover: (draggedItem: { index: number }) => {
      if (draggedItem.index !== index) {
        moveItem(draggedItem.index, index);
        draggedItem.index = index;
      }
    },
  });

  drag(drop(ref));

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleCloseContextMenu = () => {
    setContextMenu(null);
  };

  const handleRemoveClick = () => {
    onRemove();
    handleCloseContextMenu();
  };

  const IconComponent = isSelected && item.iconFilled ? item.iconFilled : item.icon;

  return (
    <>
      <button
        ref={ref}
        className={`w-full flex items-center gap-3 px-2 py-1.5 hover:bg-white/60 rounded-lg transition-colors relative group ${
          isDragging ? 'opacity-50' : ''
        } cursor-move`}
        title={isCollapsed ? item.label : undefined}
        onClick={onClick}
        onContextMenu={handleContextMenu}
      >
        <div className="relative flex-shrink-0">
          <IconComponent className={`w-5 h-5 ${item.color} ${isSelected ? 'fill-current' : ''}`} />
          {item.badge && isCollapsed && (
            <div className="absolute bg-red-500 text-white text-[10px] rounded-full min-w-[16px] h-4 flex items-center justify-center px-1" style={{ top: '-4px', right: '-8px' }}>
              {item.badge > 99 ? '99+' : item.badge}
            </div>
          )}
        </div>
        {!isCollapsed && (
          <>
            <span className={`truncate text-sm flex-1 text-left ${item.color}`}>{item.label}</span>
            {item.badge && (
              <div className="ml-auto bg-red-500 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5 flex-shrink-0">
                {item.badge > 99 ? '99+' : item.badge}
              </div>
            )}
          </>
        )}
      </button>

      {/* Context Menu */}
      {contextMenu && (
        <>
          <div 
            className="fixed inset-0 z-50"
            onClick={handleCloseContextMenu}
          />
          <div
            className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[160px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              onClick={handleRemoveClick}
              className="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 transition-colors text-gray-700"
            >
              取消固定
            </button>
          </div>
        </>
      )}
    </>
  );
}

function SidebarContent({ width, onWidthChange, themeColors, setThemeColors, enableGrouping, setEnableGrouping, onMenuSelect, currentPage, openDocuments, activeDocumentId, onOpenDocument, onSwitchDocument, onCloseDocument }: SidebarProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isEditPanelOpen, setIsEditPanelOpen] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [addButtonPosition, setAddButtonPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const [navigationItems, setNavigationItems] = useState<NavigationItem[]>(initialNavigationItems);
  const [selectedItemId, setSelectedItemId] = useState<string>('message');
  const sidebarRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  // Determine if sidebar is collapsed (icon-only mode)
  const isCollapsed = width < 100;

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);

    const startX = e.clientX;
    const startWidth = width;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startX;
      const newWidth = Math.max(60, Math.min(300, startWidth + deltaX));
      onWidthChange(newWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const moveItem = (dragIndex: number, hoverIndex: number) => {
    const draggedItem = navigationItems[dragIndex];
    const newItems = [...navigationItems];
    newItems.splice(dragIndex, 1);
    newItems.splice(hoverIndex, 0, draggedItem);
    setNavigationItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = [...navigationItems];
    newItems.splice(index, 1);
    setNavigationItems(newItems);
  };

  const handleAddOption = (optionId: string) => {
    console.log('添加选项:', optionId);
    setIsAddMenuOpen(false);
  };

  const handleToggleAddMenu = () => {
    if (!isAddMenuOpen && addButtonRef.current) {
      const rect = addButtonRef.current.getBoundingClientRect();
      const menuWidth = 280; // 弹窗的宽度
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // 默认放在右侧
      let left = rect.right + 8;
      let top = rect.top;
      
      // 检查右侧是否超出屏幕，果超出则放在左侧
      if (left + menuWidth > viewportWidth) {
        left = rect.left - menuWidth - 8;
      }
      
      // 确保不会超出顶部
      if (top < 0) {
        top = 8;
      }
      
      // 确保不会超出底部 (假设菜单高度约为 200px)
      const estimatedMenuHeight = 200;
      if (top + estimatedMenuHeight > viewportHeight) {
        top = viewportHeight - estimatedMenuHeight - 8;
      }
      
      setAddButtonPosition({
        top,
        left,
        width: menuWidth
      });
    }
    setIsAddMenuOpen(!isAddMenuOpen);
  };

  const getSidebarStyle = () => {
    return {
      width: `${width}px`,
      backgroundImage: `linear-gradient(to bottom, ${themeColors[0]}15, ${themeColors[1]}10, ${themeColors[0]}15)`
    };
  };

  return (
    <>
      <div 
        ref={sidebarRef}
        className="h-full flex flex-col relative"
        style={getSidebarStyle()}
      >
        {/* Fixed Top Section - Company Info */}
        <div className="px-2 py-3 border-b border-purple-200/30">
          {isCollapsed ? (
            <button className="w-full flex items-center justify-center hover:bg-white/50 rounded-lg p-2 transition-colors gap-1">
              <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <div className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[4px] border-t-black" />
            </button>
          ) : (
            <button className="flex items-center gap-2 hover:bg-white/50 rounded-lg px-2 py-1.5 w-full transition-colors">
              <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <span className="truncate text-sm">八十度计算有限公司</span>
              <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-black flex-shrink-0 ml-auto" />
            </button>
          )}
        </div>

        {/* Fixed Message Item */}
        <div className="px-2 pt-2 pb-0">
          <button
            className={`w-full flex items-center gap-3 px-2 py-2.5 hover:bg-white/60 rounded-lg transition-colors relative group ${
              selectedItemId === 'message' ? 'bg-white/60' : ''
            }`}
            title={isCollapsed ? messageItem.label : undefined}
            onClick={() => {
              setSelectedItemId('message');
              if (onMenuSelect) {
                onMenuSelect('message');
              }
            }}
          >
            <div className="relative flex-shrink-0">
              <MessageSquare className={`w-5 h-5 ${messageItem.color} ${selectedItemId === 'message' ? 'fill-current' : ''}`} />
              {messageItem.badge && isCollapsed && (
                <div className="absolute bg-red-500 text-white text-[10px] rounded-full min-w-[16px] h-4 flex items-center justify-center px-1" style={{ top: '-4px', right: '-8px' }}>
                  {messageItem.badge > 99 ? '99+' : messageItem.badge}
                </div>
              )}
            </div>
            {!isCollapsed && (
              <>
                <span className={`truncate text-sm flex-1 text-left ${messageItem.color}`}>{messageItem.label}</span>
                {messageItem.badge && (
                  <div className="ml-auto bg-red-500 text-white text-[10px] rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 flex-shrink-0 font-normal">
                    {messageItem.badge > 99 ? '99+' : messageItem.badge}
                  </div>
                )}
              </>
            )}
          </button>
          {/* 分割线 */}
          <div className="mt-1.5 border-t border-gray-300/50" />
        </div>

        {/* Scrollable Navigation Items */}
        <div className="flex-1 overflow-y-auto px-2 pt-2 scrollbar-thin scrollbar-thumb-purple-200 scrollbar-track-transparent">
          <div className="space-y-1">
            {navigationItems.map((item, index) => (
              <DraggableNavItem
                key={item.id}
                item={item}
                index={index}
                moveItem={moveItem}
                isCollapsed={isCollapsed}
                isSelected={selectedItemId === item.id}
                onClick={() => {
                  setSelectedItemId(item.id);
                  if (onMenuSelect) {
                    onMenuSelect(item.id);
                  }
                }}
                onRemove={() => handleRemoveItem(index)}
              />
            ))}

            {/* Add Button (在滚动区域内) */}
            <div>
              <button 
                ref={addButtonRef}
                onClick={handleToggleAddMenu}
                className="w-full flex items-center gap-3 px-2 py-2.5 hover:bg-white/40 rounded-lg transition-colors text-sm text-gray-400"
                title={isCollapsed ? '添加' : undefined}
              >
                <Plus className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="flex-1 text-left">添加</span>}
              </button>
            </div>

            {/* Recent Apps Section */}
            <div className="mt-4">
              {!isCollapsed && (
                <div className="text-xs text-gray-400 px-2 mb-2">最近使用的应用</div>
              )}
              <div className="space-y-1">
                {/* 考勤打卡 */}
                <button
                  onClick={() => {
                    if (onMenuSelect) {
                      onMenuSelect('attendance');
                    }
                  }}
                  className={`w-full flex items-center gap-3 px-2 py-1.5 hover:bg-white/60 rounded-lg transition-colors ${
                    currentPage === 'attendance' ? 'bg-white/60' : ''
                  }`}
                  title={isCollapsed ? '考勤打卡' : undefined}
                >
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                    <svg viewBox="0 0 1024 1024" className="w-full h-full">
                      <path d="M520.312471 1007.254588c-4.698353 4.698353-12.288 4.698353-16.986353 0l-286.72-284.912941c-162.153412-161.912471-162.394353-424.538353-0.602353-586.691765 39.514353-39.634824 86.738824-70.836706 138.782117-91.798588 155.407059-62.885647 333.221647-26.985412 452.126118 91.196235 162.153412 160.828235 163.237647 422.731294 2.409412 585.005177l-2.409412 2.409412-286.599529 284.79247z m-8.553412-927.021176c-89.871059 0-179.742118 33.972706-248.169412 102.038588-136.011294 134.927059-136.975059 354.544941-2.048 490.676706l2.048 2.048 239.616 238.290823c4.698353 4.698353 12.288 4.698353 16.986353 0l239.616-238.170353c136.131765-136.011294 136.131765-356.713412 0-492.724705C694.151529 116.495059 604.762353 79.751529 511.759059 80.233412z" fill="#1389fd" />
                      <path d="M734.509176 333.703529L479.834353 592.594824c-12.649412 13.010824-33.490824 13.251765-46.501647 0.481882l-0.481882-0.481882-143.962353-146.251295c-6.264471-6.384941-9.758118-14.938353-9.758118-23.853176-0.120471-18.432 14.697412-33.611294 33.249882-33.731765 8.794353 0 17.347765 3.614118 23.491765 9.878588l120.470588 122.398118 231.183059-235.038118c6.144-6.264471 14.697412-9.878588 23.491765-9.878588 18.432 0.120471 33.370353 15.299765 33.249882 33.731765 0.120471 9.035294-3.493647 17.588706-9.758118 23.853176z" fill="#1389fd" />
                    </svg>
                  </div>
                  {!isCollapsed && (
                    <span className="truncate text-sm flex-1 text-left text-gray-500">考勤打卡</span>
                  )}
                </button>

                {/* 文档 */}
                <button
                  onClick={() => {
                    if (onMenuSelect) {
                      onMenuSelect('doc');
                    }
                  }}
                  className={`w-full flex items-center gap-3 px-2 py-1.5 hover:bg-white/60 rounded-lg transition-colors ${
                    currentPage === 'doc' && !activeDocumentId ? 'bg-white/60' : ''
                  }`}
                  title={isCollapsed ? '文档' : undefined}
                >
                  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 1024 1024" fill="#0081ff">
                    <path d="M754 89c44.183 0 80.004 35.817 80.004 80v355.197C792.172 485.922 736.754 461 678.947 461c-0.927 0-1.854 0.006-2.78 0.017A35.84 35.84 0 0 0 679 447c0-19.882-16.118-36-36-36H278c-19.882 0-36 16.118-36 36 0 19.683 15.797 35.677 35.405 35.995L278 483l302.131-0.004c-63.1 29.484-111.442 86.454-123.273 157.678C379.233 658.96 330 736.803 330 822.602c0 37.194 17.532 72.797 44.126 102.399H166c-44.183 0-80-35.818-80-80.001V169c0-44.183 35.817-80 80-80h588zM357 561h-79c-19.882 0-36 16.118-36 36 0 19.683 15.797 35.677 35.405 35.995L278 633h79c19.882 0 36-16.118 36-36s-16.118-36-36-36z m286-300H278c-19.882 0-36 16.118-36 36 0 19.683 15.797 35.677 35.405 35.995L278 333h365c19.882 0 36-16.118 36-36s-16.118-36-36-36z m35.962 280c75.276 0 138.601 51.228 157.095 120.762a160.026 160.026 0 0 0-13.668-0.583c-49.626 0-93.903 22.933-122.833 58.792l-0.872 1.09 0.01 0.009a20.874 20.874 0 0 0-4.113 12.477c0 11.57 9.369 20.95 20.926 20.95 6.919 0 13.053-3.36 16.863-8.542l0.016 0.012c21.263-26.169 53.683-42.886 90.003-42.886 6.515 0 12.905 0.538 19.127 1.572l-0.005 0.657C896.251 714.377 938 761.995 938 819.376c0 62.977-50.288 114.194-112.853 115.595l-0.001 0.029H547.98C475.642 935 417 876.287 417 803.862c0-62.37 43.49-114.571 101.764-127.864C531.915 599.334 598.634 541 678.962 541z" />
                  </svg>
                  {!isCollapsed && (
                    <span className="truncate text-sm flex-1 text-left text-gray-500">文档</span>
                  )}
                </button>

                {/* 单独文档按钮 */}
                <button
                  onClick={() => {
                    if (onOpenDocument) {
                      onOpenDocument('paas-guide', '人事PaaS使用指南');
                    }
                  }}
                  className="w-full flex items-center gap-3 px-2 py-1.5 hover:bg-white/60 rounded-lg transition-colors"
                  title={isCollapsed ? 'PaaS使用指南' : undefined}
                >
                  <FileText className="w-5 h-5 flex-shrink-0 text-[#0081ff]" />
                  {!isCollapsed && (
                    <span className="truncate text-sm flex-1 text-left text-gray-500">PaaS使用指南</span>
                  )}
                </button>

                {/* 已打开的文档列表 */}
                {!isCollapsed && openDocuments && openDocuments.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {openDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className={`group flex items-center gap-2 px-2 py-1.5 hover:bg-white/60 rounded-lg transition-colors cursor-pointer ${
                          activeDocumentId === doc.id ? 'bg-white/60' : ''
                        }`}
                        onClick={() => {
                          if (onSwitchDocument) {
                            onSwitchDocument(doc.id);
                          }
                        }}
                      >
                        <FileText className="w-4 h-4 flex-shrink-0 text-blue-500 ml-3" />
                        <span className="truncate text-xs flex-1 text-gray-600">
                          {doc.title}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onCloseDocument) {
                              onCloseDocument(doc.id);
                            }
                          }}
                          className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-gray-200 rounded transition-opacity"
                        >
                          <X className="w-3 h-3 text-gray-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Fixed Bottom Section - More Button */}
        <div className="px-2 pb-3 pt-0 border-t border-purple-200/30">
          <button 
            onClick={() => setIsEditPanelOpen(true)}
            className="w-full flex items-center gap-3 px-2 py-2.5 mt-1.5 hover:bg-white/60 rounded-lg transition-colors text-sm text-gray-700"
            title={isCollapsed ? '更多' : undefined}
          >
            <MoreHorizontal className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="flex-1 text-left">更多</span>}
          </button>
        </div>

        {/* Resize Handle */}
        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-blue-400 transition-colors ${
            isDragging ? 'bg-blue-500' : ''
          }`}
          onMouseDown={handleMouseDown}
        />
      </div>

      {/* Add Menu Popover - Outside scrollable area */}
      <AnimatePresence>
        {isAddMenuOpen && addButtonPosition && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-[60]"
              onClick={() => setIsAddMenuOpen(false)}
            />
            
            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="fixed bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-[70]"
              style={{
                top: `${addButtonPosition.top}px`,
                left: `${addButtonPosition.left}px`,
                width: `${addButtonPosition.width}px`
              }}
            >
              {addOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleAddOption(option.id)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-sm"
                >
                  <option.icon className={`w-4 h-4 ${option.color}`} />
                  <span className={`flex-1 text-left ${option.color}`}>{option.label}</span>
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Panel - Slides from right side of sidebar */}
      <AnimatePresence>
        {isEditPanelOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/10 z-40"
              onClick={() => setIsEditPanelOpen(false)}
            />
            
            {/* Edit Panel */}
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed z-50 bg-white/95 backdrop-blur-sm shadow-2xl h-[calc(100vh-44px)] top-11 overflow-hidden"
              style={{ left: `${width}px` }}
            >
              <div className="w-[320px] h-full overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                  <h2 className="text-base">办公数字化</h2>
                  <div className="flex items-center gap-3">
                    <button className="text-blue-500 hover:text-blue-600 text-sm">
                      编辑左侧导航
                    </button>
                    <button 
                      onClick={() => setIsEditPanelOpen(false)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                {/* Office Digitalization Section */}
                <div className="mb-8">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <MessageSquare className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">消息</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">DING</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <LayoutGrid className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">工作台</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <MessagesSquare className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">通讯录</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">文档</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">企业百科</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">日志</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Database className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">知识库</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Mic className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">AI问答</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Cloud className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">钉盘</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Users className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">企业AI助理</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">日历</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FolderOpen className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">协作空间</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">闪会</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Mic className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">AI听记</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Monitor className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">投屏</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Video className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">直播</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Mail className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">邮箱</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <CheckSquare className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">办</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-purple-400 rounded-lg flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">钉钉快办</span>
                    </div>
                  </div>
                </div>

                {/* Organization Management Section */}
                <div className="mb-8">
                  <h3 className="text-gray-500 mb-4 text-sm">组织管理数字化</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Shield className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">管理后台</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-orange-400 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Award className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">Agoal</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Users className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">审批</span>
                    </div>
                  </div>
                </div>

                {/* Business Digitalization Section */}
                <div>
                  <h3 className="text-gray-500 mb-4 text-sm">业务数字化</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Presentation className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">AI表格</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Video className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">直播</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Folder className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">项目</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Play className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm">钉钉榜</span>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export function Sidebar(props: SidebarProps) {
  return <SidebarContent {...props} />;
}