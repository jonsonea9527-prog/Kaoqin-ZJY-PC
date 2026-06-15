import { useState, useRef, useEffect } from 'react';
import { Search, Headphones, Monitor, Plus, ChevronRight, X, Clock, Users, MessageSquare, FileText, Bot, Calendar, TrendingUp, MoreHorizontal, ChevronDown, QrCode, Settings, HelpCircle, Shield, LogOut, Info, Palette, UserCircle, Building, Award, Briefcase, Smartphone, Smile } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { SettingsModal } from './SettingsModal';
import { ProjectProgressDownload } from './ProjectProgressDownload';

interface TopBarProps {
  themeColors: string[];
  setThemeColors?: (colors: string[]) => void;
  onNavigationChange?: (width: number) => void;
  enableGrouping?: boolean;
  onGroupingChange?: (enabled: boolean) => void;
  isFullscreen?: boolean;
  onFullscreenClose?: () => void;
}

export function TopBar({ themeColors, setThemeColors, onNavigationChange, enableGrouping = true, onGroupingChange, isFullscreen = false, onFullscreenClose }: TopBarProps) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isUserDetailOpen, setIsUserDetailOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('综合');
  const [visibleTabs, setVisibleTabs] = useState<string[]>([]);
  const [hiddenTabs, setHiddenTabs] = useState<string[]>([]);
  const [searchBarPosition, setSearchBarPosition] = useState({ top: 0, left: 0, width: 0 });
  
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const searchBarRef = useRef<HTMLDivElement>(null);

  const allTabs = ['综合', '联系人', '群组', '聊天记录', '文档', 'AI助记', '日志', '标签', '功能', '钉闪会', '部门', '公开群组'];

  useEffect(() => {
    const updateSearchBarPosition = () => {
      if (searchBarRef.current) {
        const rect = searchBarRef.current.getBoundingClientRect();
        setSearchBarPosition({
          top: rect.top,
          left: rect.left,
          width: rect.width
        });
      }
    };

    if (isSearchOpen) {
      updateSearchBarPosition();
    }

    window.addEventListener('resize', updateSearchBarPosition);
    window.addEventListener('scroll', updateSearchBarPosition);
    
    return () => {
      window.removeEventListener('resize', updateSearchBarPosition);
      window.removeEventListener('scroll', updateSearchBarPosition);
    };
  }, [isSearchOpen]);

  useEffect(() => {
    const updateVisibleTabs = () => {
      if (!tabsContainerRef.current) return;
      
      const containerWidth = tabsContainerRef.current.offsetWidth - 80; // Reserve space for "更多" button
      let totalWidth = 0;
      const visible: string[] = [];
      const hidden: string[] = [];
      
      // Estimate tab width (approximate)
      const estimatedTabWidth = 90; // Each tab approximately 90px
      
      allTabs.forEach((tab) => {
        if (totalWidth + estimatedTabWidth < containerWidth) {
          visible.push(tab);
          totalWidth += estimatedTabWidth;
        } else {
          hidden.push(tab);
        }
      });
      
      setVisibleTabs(visible);
      setHiddenTabs(hidden);
    };
    
    updateVisibleTabs();
    window.addEventListener('resize', updateVisibleTabs);
    return () => window.removeEventListener('resize', updateVisibleTabs);
  }, []);

  const mockSearchHistory = [
    { icon: Clock, text: '产品设计方案', type: '文档' },
    { icon: Clock, text: '张伟', type: '联系人' },
    { icon: Clock, text: '项目进度会议', type: '群组' },
  ];

  const mockRecommended = [
    { 
      icon: Users, 
      name: '技术团队', 
      type: '群组',
      members: 15,
      image: 'https://images.unsplash.com/photo-1709715357520-5e1047a2b691?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHRlYW0lMjBtZWV0aW5nfGVufDF8fHx8MTc2MjgwMDcwOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    { 
      icon: FileText, 
      name: 'Q4季度总结.docx', 
      type: '文档',
      date: '11月5日',
      image: 'https://images.unsplash.com/photo-1762427354605-ac241af2b102?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N1bWVudCUyMGZpbGVzfGVufDF8fHx8MTc2Mjc4MzE4MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    { 
      icon: MessageSquare, 
      name: '李娜', 
      type: '联系人',
      status: '在线',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjI3NTg3Nzd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
  ];

  const mockDiscoveries = [
    { icon: Bot, title: 'DingTalk A1', desc: 'AI智能助手' },
  ];

  const getTopBarStyle = () => {
    return {
      backgroundImage: `linear-gradient(to right, ${themeColors[0]}15, ${themeColors[1]}10, ${themeColors[0]}15)`
    };
  };

  return (
    <div className="h-[30px] flex items-center justify-between px-4 text-gray-700 relative" style={getTopBarStyle()}>
      {isFullscreen ? (
        /* 全屏模式 - 显示Tab页样式 */
        <>
          {/* Left side - Logo and Title */}
          <div className="flex items-center gap-2">
            {/* 钉钉Logo */}
            <div className="flex items-center">
              <svg 
                width="16" 
                height="16" 
                viewBox="0 0 16 16" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                className="flex-shrink-0"
              >
                {/* 蓝色圆角正方形背景 */}
                <rect width="16" height="16" rx="5" fill="#1890FF" />
                {/* 灰色书页图标 */}
                <path 
                  d="M4 3.5C4 3.22386 4.22386 3 4.5 3H9L12 6V12.5C12 12.7761 11.7761 13 11.5 13H4.5C4.22386 13 4 12.7761 4 12.5V3.5Z" 
                  fill="#E5E7EB" 
                  stroke="#9CA3AF" 
                  strokeWidth="0.5"
                />
                <path 
                  d="M9 3V5.5C9 5.77614 9.22386 6 9.5 6H12" 
                  fill="#D1D5DB"
                />
              </svg>
            </div>

            {/* Tab页文字 */}
            <span className="text-sm text-gray-700">考勤打卡</span>
            
            {/* × 图标 */}
            <X className="w-3.5 h-3.5 text-gray-500" />
          </div>

          {/* Right side - Close button */}
          <button 
            onClick={onFullscreenClose}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        </>
      ) : (
        /* 非全屏模式 - 原有布局 */
        <>
          {/* Left side - Mac buttons + Avatar */}
          <div className="flex items-center gap-3">
            {/* Mac window controls */}
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#FF5F56] hover:bg-[#FF5F56]/80 cursor-pointer"></div>
              <div className="w-3 h-3 rounded-full bg-[#FFBD2E] hover:bg-[#FFBD2E]/80 cursor-pointer"></div>
              <div className="w-3 h-3 rounded-full bg-[#27C93F] hover:bg-[#27C93F]/80 cursor-pointer"></div>
            </div>

            {/* User Avatar with Menu */}
            <Popover open={isUserMenuOpen} onOpenChange={setIsUserMenuOpen}>
              <PopoverTrigger asChild>
                <button className="relative">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjI3NTg3Nzd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt="User Avatar"
                    className="w-6 h-6 rounded object-cover cursor-pointer hover:opacity-80 transition-opacity"
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent 
                className="p-0 mt-2 border-none shadow-xl" 
                align="start"
                style={{ 
                  width: '200px', 
                  height: '375px',
                  marginLeft: '15px'
                }}
              >
                {/* User Info Header */}
                <div className="p-3 flex items-center justify-between">
                  <button 
                    onClick={() => {
                      setIsUserDetailOpen(true);
                      setIsUserMenuOpen(false);
                    }}
                    className="flex items-center gap-2 hover:bg-gray-50 rounded px-2 py-1 flex-1"
                  >
                    <span className="truncate" style={{ fontWeight: 700, fontSize: '14px' }}>陈佩星2</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </button>
                  <button className="p-1.5 hover:bg-gray-100 rounded">
                    <QrCode className="w-4 h-4 text-gray-600" />
                  </button>
                </div>

                {/* Menu Items */}
                <div className="px-3 pb-3 flex flex-col gap-2" style={{ marginTop: '-6px' }}>
                  {/* Add Status - Special Style */}
                  <div
                    className="px-3 py-1.5 rounded-lg border hover:border-blue-500 flex items-center gap-2 transition-all cursor-pointer"
                    style={{ backgroundColor: 'white', borderColor: '#E5E7EB' }}
                  >
                    <Smile className="w-4 h-4" style={{ color: '#9CA3AF' }} />
                    <span style={{ color: '#9CA3AF', fontSize: '13px' }}>添加状态...</span>
                  </div>

                  {/* Group 1 */}
                  <div className="flex flex-col gap-0">
                    <button className="w-full px-3 py-1.5 text-sm text-left rounded-lg flex items-center gap-2 transition-all group hover:bg-blue-50 relative">
                      <Smartphone className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                      <span className="text-gray-900 group-hover:text-blue-500 transition-colors">已在2台设备上登录</span>
                    </button>
                    <button 
                      onClick={() => {
                        setIsSettingsOpen(true);
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-3 py-1.5 text-sm text-left rounded-lg flex items-center gap-2 transition-all group hover:bg-blue-50 relative"
                    >
                      <Palette className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                      <span className="text-gray-900 group-hover:text-blue-500 transition-colors">个性主题</span>
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-gray-200 my-0"></div>

                  {/* Group 2 */}
                  <div className="flex flex-col gap-0">
                    <button className="w-full px-3 py-1.5 text-sm text-left rounded-lg flex items-center gap-2 transition-all group hover:bg-blue-50 relative">
                      <HelpCircle className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                      <span className="text-gray-900 group-hover:text-blue-500 transition-colors">客服与帮助</span>
                    </button>
                    <button className="w-full px-3 py-1.5 text-sm text-left rounded-lg flex items-center gap-2 transition-all group hover:bg-blue-50 relative">
                      <Settings className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                      <span className="text-gray-900 group-hover:text-blue-500 transition-colors">设置与隐私</span>
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-gray-200 my-0"></div>

                  {/* Group 3 */}
                  <div className="flex flex-col gap-0">
                    <button className="w-full px-3 py-1.5 text-sm text-left rounded-lg flex items-center gap-2 transition-all group hover:bg-blue-50 relative">
                      <UserCircle className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                      <span className="text-gray-900 group-hover:text-blue-500 transition-colors">切换账号</span>
                    </button>
                    <button className="w-full px-3 py-1.5 text-sm text-left rounded-lg flex items-center gap-2 transition-all group hover:bg-blue-50 relative">
                      <LogOut className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                      <span className="text-gray-900 group-hover:text-blue-500 transition-colors">退出钉钉</span>
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-gray-200 my-0"></div>

                  {/* Group 4 */}
                  <button className="w-full px-3 py-1.5 text-sm text-left rounded-lg flex items-center gap-2 transition-all group hover:bg-blue-50 relative">
                    <Info className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                    <span className="text-gray-900 group-hover:text-blue-500 transition-colors">关于</span>
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Center - Search */}
          <div className="flex-1 max-w-md mx-auto">
            <div 
              ref={searchBarRef}
              className="flex items-center gap-2 bg-white rounded px-3 py-1 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setIsSearchOpen(true)}
            >
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索联系人、消息、文档"
                className="bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-400 flex-1 cursor-pointer"
                readOnly
              />
            </div>
          </div>

          {/* Right side - Actions */}
          <div className="flex items-center gap-3">
            <button
              className="justify-center whitespace-nowrap text-sm font-medium h-8 rounded-md px-3 flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors text-gray-500"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('pc-clock-toggle'));
                }
              }}
            >
              PC打卡
            </button>
            {/* 项目进度下载按钮 */}
            <ProjectProgressDownload />
            
            <button className="w-7 h-7 flex items-center justify-center hover:bg-gray-300 rounded transition-colors">
              <Headphones className="w-5 h-5 text-gray-600" />
            </button>
            <button className="w-7 h-7 flex items-center justify-center hover:bg-gray-300 rounded transition-colors">
              <Monitor className="w-5 h-5 text-gray-600" />
            </button>
            <button className="w-7 h-7 flex items-center justify-center hover:bg-gray-300 rounded transition-colors">
              <Plus className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Custom Search Modal */}
          {isSearchOpen && (
            <>
              {/* Backdrop */}
              <div 
                className="fixed inset-0 bg-black/30 z-40"
                onClick={() => setIsSearchOpen(false)}
              />
              
              {/* Search Panel */}
              <div 
                className="fixed z-50 bg-white rounded-lg shadow-2xl left-1/2 -translate-x-1/2 w-[calc(100%-4rem)] max-w-4xl" 
                style={{ 
                  top: `${searchBarPosition.top}px`,
                  maxHeight: 'calc(100vh - 5rem)'
                }}
              >
                {/* Search Input */}
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-2">
                      <Search className="w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="搜索联系人、消息、文档"
                        className="bg-transparent border-none outline-none text-gray-700 placeholder:text-gray-400 flex-1"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                      />
                    </div>
                    <button 
                      onClick={() => setIsSearchOpen(false)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                </div>

                {/* Search Tabs */}
                <div className="px-4 py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2" ref={tabsContainerRef}>
                    {visibleTabs.map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-1.5 rounded-lg text-sm whitespace-nowrap transition-colors ${
                          activeTab === tab
                            ? 'bg-blue-500 text-white'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                    
                    {hiddenTabs.length > 0 && (
                      <Popover>
                        <PopoverTrigger asChild>
                          <button className="px-3 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 flex items-center gap-1">
                            更多
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-48 p-2" align="start">
                          <div className="space-y-1">
                            {hiddenTabs.map((tab) => (
                              <button
                                key={tab}
                                onClick={() => {
                                  setActiveTab(tab);
                                }}
                                className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                                  activeTab === tab
                                    ? 'bg-blue-50 text-blue-600'
                                    : 'text-gray-700 hover:bg-gray-100'
                                }`}
                              >
                                {tab}
                              </button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                    )}
                  </div>
                </div>

                {/* Search Results */}
                <div className="overflow-y-auto p-6" style={{ maxHeight: 'calc(100vh - 16rem)' }}>
                  {searchQuery === '' ? (
                    <div className="space-y-8">
                      {/* Search History */}
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-gray-600">搜索历史</h3>
                          <button className="text-sm text-blue-500 hover:text-blue-600">
                            清空
                          </button>
                        </div>
                        <div className="space-y-2">
                          {mockSearchHistory.map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                            >
                              <item.icon className="w-5 h-5 text-gray-400" />
                              <div className="flex-1">
                                <div className="text-gray-800">{item.text}</div>
                              </div>
                              <div className="text-xs text-gray-400">{item.type}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Recommended */}
                      <div>
                        <h3 className="text-gray-600 mb-4">猜你想找</h3>
                        <div className="space-y-2">
                          {mockRecommended.map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                            >
                              <ImageWithFallback
                                src={item.image}
                                alt={item.name}
                                className="w-12 h-12 rounded-lg object-cover"
                              />
                              <div className="flex-1">
                                <div className="text-gray-800">{item.name}</div>
                                <div className="text-xs text-gray-500">
                                  {item.members && `${item.members}人`}
                                  {item.date && item.date}
                                  {item.status && item.status}
                                </div>
                              </div>
                              <div className="text-xs text-gray-400">{item.type}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Discoveries */}
                      <div>
                        <h3 className="text-gray-600 mb-4">发现</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {mockDiscoveries.map((item, index) => (
                            <div
                              key={index}
                              className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-sm cursor-pointer transition-all"
                            >
                              <item.icon className="w-8 h-8 text-blue-500 mb-2" />
                              <div className="mb-1">{item.title}</div>
                              <div className="text-xs text-gray-500">{item.desc}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Trending */}
                      <div>
                        <h3 className="text-gray-600 mb-4">热闻</h3>
                        <div className="space-y-3">
                          <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                            <div className="flex items-start gap-2 mb-1">
                              <span className="text-red-500">1</span>
                              <div className="flex-1 text-gray-800">
                                分享链接
                              </div>
                            </div>
                            <div className="text-xs text-gray-500 ml-5">ty 2025/06/13 • 2次阅读</div>
                          </div>
                          <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                            <div className="flex items-start gap-2 mb-1">
                              <span className="text-orange-500">2</span>
                              <div className="flex-1 text-gray-800">
                                年检认证
                              </div>
                            </div>
                            <div className="text-xs text-gray-500 ml-5">ty 2025/06/10 • 7次阅读</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 py-12">
                      搜索 "{searchQuery}" 的结果...
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* User Detail Modal */}
          {isUserDetailOpen && (
            <>
              {/* Backdrop */}
              <div 
                className="fixed inset-0 bg-black/30 z-50"
                onClick={() => setIsUserDetailOpen(false)}
              />
              
              {/* User Detail Panel */}
              <div className="fixed z-50 bg-white rounded-lg shadow-2xl left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-2xl max-h-[80vh] overflow-y-auto">
                {/* Header with background */}
                <div className="relative h-32 bg-gradient-to-br from-blue-400 to-blue-600 rounded-t-lg">
                  <button 
                    onClick={() => setIsUserDetailOpen(false)}
                    className="absolute top-3 right-3 p-1.5 hover:bg-white/20 rounded transition-colors"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>

                <div className="px-6 pb-6">
                  {/* User Info Section */}
                  <div className="flex gap-6 -mt-16 mb-6">
                    {/* Left - Avatar and Name */}
                    <div className="flex flex-col items-center">
                      <div className="relative mb-3">
                        <ImageWithFallback
                          src="https://images.unsplash.com/photo-1560250097-0b93528c311a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjI3NTg3Nzd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                          alt="User Avatar"
                          className="w-28 h-28 rounded-2xl object-cover bg-white border-4 border-white shadow-lg"
                        />
                        <button className="absolute bottom-1 right-1 w-7 h-7 bg-gray-600 hover:bg-gray-700 rounded-full flex items-center justify-center transition-colors">
                          <Plus className="w-4 h-4 text-white" />
                        </button>
                      </div>
                      <div className="text-center mb-2">陈佩星</div>
                      <button className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50 transition-colors">
                        发消息
                      </button>
                    </div>

                    {/* Right - User Details */}
                    <div className="flex-1 bg-white pt-14">
                      {/* Organization Selector */}
                      <div className="mb-4 flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                        <span>八十度计算公司</span>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      </div>

                      {/* Details Grid */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <div className="text-sm text-gray-600 w-20">企业/组织</div>
                          <div className="flex-1">八十度计算公司</div>
                        </div>
                        
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <div className="text-sm text-gray-600 w-20">姓名</div>
                          <div className="flex-1">陈star</div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <div className="text-sm text-gray-600 w-20">荣誉</div>
                          <div className="flex-1 flex items-center gap-2">
                            <Award className="w-5 h-5 text-amber-500" />
                            <Award className="w-5 h-5 text-gray-400" />
                            <Award className="w-5 h-5 text-amber-700" />
                            <Award className="w-5 h-5 text-purple-500" />
                            <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
                          </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
                          <div className="text-sm text-gray-600 w-20">人事主页</div>
                          <div className="flex-1 text-blue-500">查看我的事主页</div>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>

                      {/* Work Experience */}
                      <div className="mt-6">
                        <div className="text-gray-600 mb-3">工作经历</div>
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center flex-shrink-0">
                              <Building className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="mb-1">得尔夫集团</div>
                              <div className="text-xs text-gray-500">2025.08 - 2025.08 (1个月)</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* More Info Button */}
                      <button className="mt-6 w-full py-2.5 bg-gray-800 hover:bg-gray-900 text-white rounded-full flex items-center justify-center gap-2 transition-colors">
                        <span>更多信息</span>
                        <span className="text-xs bg-gray-600 px-2 py-0.5 rounded">圈口支持鼠标伸和键盘</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Settings Modal */}
          <SettingsModal 
            isOpen={isSettingsOpen} 
            onClose={() => setIsSettingsOpen(false)}
            onThemeChange={setThemeColors}
            onNavigationChange={onNavigationChange}
            enableGrouping={enableGrouping}
            onGroupingChange={onGroupingChange || (() => {})}
          />
        </>
      )}
    </div>
  );
}