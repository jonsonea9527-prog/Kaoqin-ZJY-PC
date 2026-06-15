import { X, Bell, Shield, Keyboard, Sliders, Info, ChevronDown, User, Archive, Star, Crown, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { ThemePreviewModal } from '../ThemePreviewModal';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onThemeChange?: (themeColors: string[]) => void;
  onNavigationChange?: (width: number) => void;
  enableGrouping: boolean;
  onGroupingChange: (enabled: boolean) => void;
}

interface ThemeGroup {
  id: string;
  title: string;
  themes: Theme[];
}

interface Theme {
  id: string;
  name: string;
  fullName?: string;
  image: string;
  isFree?: boolean;
  isVip?: boolean;
  isSelected?: boolean;
}

export function SettingsModal({ isOpen, onClose, onThemeChange, onNavigationChange, enableGrouping, onGroupingChange }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState('appearance');
  const [selectedTheme, setSelectedTheme] = useState('v7.7');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [isThemePreviewOpen, setIsThemePreviewOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<{ name: string; colors: string[] } | null>(null);
  const [selectedNavigation, setSelectedNavigation] = useState<'wide' | 'narrow'>('narrow');

  if (!isOpen) return null;

  const menuItems = [
    { id: 'general', label: '通用', icon: Sliders },
    { id: 'notifications', label: '新消息通知', icon: Bell },
    { id: 'appearance', label: '外观与布局', icon: Sliders },
    { id: 'storage', label: '存储空间', icon: Archive },
    { id: 'privacy', label: '安全与隐私', icon: Shield },
    { id: 'keyboard', label: '快捷键', icon: Keyboard },
    { id: 'advanced', label: '高级', icon: Star },
    { id: 'about', label: '关于钉钉', icon: HelpCircle },
  ];

  const themeGroups: ThemeGroup[] = [
    {
      id: 'color',
      title: '颜色',
      themes: [
        { id: 'default', name: '默认', image: '', isFree: true },
        { id: 'purple', name: '紫金', image: '', isVip: true },
        { id: 'blue', name: '智能彩', image: '', isFree: false },
        { id: 'green', name: '翠绿', image: '', isFree: true },
        { id: 'orange', name: '橙光', image: '', isVip: true },
        { id: 'pink', name: '粉霞', image: '', isFree: true },
        { id: 'yellow', name: '金辉', image: '', isVip: true },
        { id: 'cyan', name: '青蓝', image: '', isFree: true },
        { id: 'red', name: '红韵', image: '', isVip: true },
      ]
    },
    {
      id: 'version',
      title: '版本主题',
      themes: [
        { id: 'v8', name: 'V8.0 族', fullName: 'V8.0 族·浅色', image: 'https://images.unsplash.com/photo-1760442903458-664c65a88b8a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGdyYWRpZW50JTIwdGVhbHxlbnwxfHx8fDE3NjM0NTQzNDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral', isFree: true },
        { id: 'v7.8', name: 'V7.8 泥炭群', fullName: 'V7.8 泥炭群·浅色', image: 'https://images.unsplash.com/photo-1754125036009-75c67ad521e7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3NzJTIwZm9yZXN0JTIwZ3JlZW58ZW58MXx8fHwxNzYzNDU0MzQxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral', isFree: true },
        { id: 'v7.7', name: 'V7.7 地衣', fullName: 'V7.7 地衣·浅色', image: 'https://images.unsplash.com/photo-1626589876488-ea2202125347?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdW5saWdodCUyMG5hdHVyZSUyMGZpZWxkfGVufDF8fHx8MTc2MzQ1NDM0MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral', isFree: true },
      ]
    },
    {
      id: 'festival',
      title: '节日',
      themes: [
        { id: 'mountain', name: '深山听雨图', image: 'https://images.unsplash.com/photo-1689659336446-d16d64aa3625?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGluZXNlJTIwdHJhZGl0aW9uYWwlMjB0ZW1wbGV8ZW58MXx8fHwxNzYzNDU0MzQyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral', isVip: true },
        { id: 'celebrate', name: '庆祝', image: 'https://images.unsplash.com/photo-1562178105-a570a37c5a04?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkZWVwJTIwcmVkJTIwc3Vuc2V0fGVufDF8fHx8MTc2MzQ1NDM0MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral', isVip: true },
        { id: 'festival3', name: '神秘的中秋夜星', image: 'https://images.unsplash.com/photo-1580895456895-cfdf02e4c23f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwbmlnaHQlMjBsaWdodHN8ZW58MXx8fHwxNzYzMzUxMDEyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral', isVip: true },
      ]
    },
  ];

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const getDisplayedThemes = (group: ThemeGroup) => {
    const isExpanded = expandedGroups[group.id];
    return isExpanded ? group.themes : group.themes.slice(0, 3);
  };

  const getCurrentThemeName = () => {
    for (const group of themeGroups) {
      const theme = group.themes.find(t => t.id === selectedTheme);
      if (theme) {
        return theme.fullName || theme.name;
      }
    }
    return '默认-浅色';
  };

  const renderThemeCard = (theme: Theme, isColorTheme: boolean = false) => {
    if (isColorTheme) {
      // 颜色主题卡片 - 纯色渐变
      const colorMap: Record<string, string[]> = {
        'default': ['#E5E7EB', '#374151'],
        'purple': ['#9333EA', '#581C87'],
        'blue': ['#3B82F6', '#1E3A8A'],
        'green': ['#10B981', '#065F46'],
        'orange': ['#F97316', '#9A3412'],
        'pink': ['#EC4899', '#9D174D'],
        'yellow': ['#EAB308', '#854D0E'],
        'cyan': ['#06B6D4', '#164E63'],
        'red': ['#EF4444', '#991B1B'],
      };
      const colors = colorMap[theme.id] || ['#E5E7EB', '#374151'];

      const handleThemeClick = () => {
        setSelectedTheme(theme.id);
        setPreviewTheme({
          name: theme.name,
          colors: colors
        });
        setIsThemePreviewOpen(true);
      };

      return (
        <button
          key={theme.id}
          onClick={handleThemeClick}
          className={`relative rounded-xl overflow-hidden border transition-all w-full h-full ${
            selectedTheme === theme.id
              ? 'border-blue-500'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          {/* 55% 主题样式区域 */}
          <div className="relative" style={{ height: '55%' }}>
            <div 
              className="absolute inset-0"
              style={{ 
                background: `linear-gradient(135deg, ${colors[0]} 0%, ${colors[1]} 100%)` 
              }}
            />
          </div>
          
          {/* 45% 名称区域 */}
          <div className="bg-white p-2 text-left" style={{ height: '45%' }}>
            <div className="text-gray-900" style={{ fontSize: '12px' }}>{theme.name}</div>
            <div className="text-gray-400 mt-0.5" style={{ fontSize: '10px', fontWeight: '400' }}>
              {theme.isFree && '免费'}
              {theme.isVip && (
                <span className="flex items-center gap-1">
                  <span>365会员</span>
                  <Crown className="text-purple-500" style={{ width: '10px', height: '10px' }} />
                </span>
              )}
              {!theme.isFree && !theme.isVip && '限免'}
            </div>
          </div>

          {/* 选中标记 */}
          {selectedTheme === theme.id && (
            <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
          )}
        </button>
      );
    }

    // 图片主题卡片
    const handleThemeClick = () => {
      setSelectedTheme(theme.id);
      setPreviewTheme({
        name: theme.name,
        colors: ['#9333EA', '#3B82F6'] // 默认颜色
      });
      setIsThemePreviewOpen(true);
    };

    return (
      <button
        key={theme.id}
        onClick={handleThemeClick}
        className={`relative rounded-xl overflow-hidden border transition-all w-full h-full ${
          selectedTheme === theme.id
            ? 'border-blue-500'
            : 'border-gray-200 hover:border-gray-300'
        }`}
      >
        {/* 55% 主题样式区域 */}
        <div className="relative bg-gray-100" style={{ height: '55%' }}>
          <ImageWithFallback
            src={theme.image}
            alt={theme.name}
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* 45% 名称区域 */}
        <div className="bg-white p-2 text-left" style={{ height: '45%' }}>
          <div className="text-gray-900" style={{ fontSize: '12px' }}>{theme.name}</div>
          <div className="text-gray-400 mt-0.5" style={{ fontSize: '10px', fontWeight: '400' }}>
            {theme.isFree && '免费'}
            {theme.isVip && (
              <span className="flex items-center gap-1">
                <span>365会员</span>
                <Crown className="text-purple-500" style={{ width: '10px', height: '10px' }} />
              </span>
            )}
            {!theme.isFree && !theme.isVip && '限免'}
          </div>
        </div>

        {/* 选中标记 */}
        {selectedTheme === theme.id && (
          <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/30 z-50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div 
        className="fixed z-50 rounded-lg shadow-2xl left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden flex"
        style={{ width: '680px', height: '560px' }}
      >
        {/* Left Sidebar */}
        <div className="w-[204px] p-4 flex flex-col" style={{ backgroundColor: '#EEEEEE' }}>
          {/* Top Bar with Mac Controls */}
          <div className="flex items-center mb-6">
            <div className="flex items-center gap-2">
              <button 
                onClick={onClose}
                className="w-3 h-3 rounded-full bg-[#FF5F56] hover:bg-[#FF5F56]/80 cursor-pointer flex items-center justify-center group"
              >
                <X className="w-2 h-2 text-[#8B0000] opacity-0 group-hover:opacity-100" />
              </button>
              <div className="w-3 h-3 rounded-full bg-[#FFBD2E] hover:bg-[#FFBD2E]/80 cursor-pointer"></div>
              <div className="w-3 h-3 rounded-full bg-[#27C93F] hover:bg-[#27C93F]/80 cursor-pointer"></div>
            </div>
          </div>

          {/* User Info */}
          <div className="flex items-center gap-3 mb-6 pl-3">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjI3NTg3Nzd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="User Avatar"
              className="rounded object-cover"
              style={{ width: '30px', height: '30px' }}
            />
            <span className="text-gray-900" style={{ fontSize: '14px' }}>陈佩星2</span>
          </div>

          {/* Menu Items */}
          <div className="space-y-0.5">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                  activeTab === item.id
                    ? 'bg-blue-100 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Content */}
        <div className="w-[476px] overflow-y-auto bg-white">
          {activeTab === 'appearance' && (
            <div className="pb-6">
              {/* Fixed Header */}
              <div className="sticky top-0 bg-white z-10 pt-[14px] px-6 pb-[30px]">
                <h2 className="font-medium" style={{ fontSize: '16px' }}>外观与布局</h2>
              </div>
              
              <div className="px-6">
                {/* Appearance Settings Section */}
                <div className="mb-8">
                  <h3 className="text-sm text-gray-400 mb-8">外观设置</h3>
                  
                  {/* Theme Label */}
                  <div className="flex items-center mb-[22px]">
                    <span className="text-sm">个性主题</span>
                    <span className="text-sm text-gray-400 mx-1">|</span>
                    <span className="text-gray-400" style={{ fontSize: '10px' }}>{getCurrentThemeName()}</span>
                  </div>

                  {/* Theme Groups */}
                  <div className="space-y-6">
                    {themeGroups.map((group) => (
                      <div key={group.id}>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-gray-700 font-medium" style={{ fontSize: '12px' }}>{group.title}</h4>
                          {group.themes.length > 3 && (
                            <button
                              onClick={() => toggleGroup(group.id)}
                              className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
                            >
                              <span>{expandedGroups[group.id] ? '收起' : '全部展开'}</span>
                              {!expandedGroups[group.id] && <span>{group.themes.length}</span>}
                              <ChevronDown 
                                className={`w-3 h-3 transition-transform ${
                                  expandedGroups[group.id] ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-6">
                          {getDisplayedThemes(group).map((theme) => (
                            <div key={theme.id} style={{ width: '115px', height: '110px' }}>
                              {renderThemeCard(theme, group.id === 'color')}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Theme Effects Section */}
                <div className="mb-8" style={{ marginTop: '-1px' }}>
                  <h4 className="text-gray-700 font-medium mb-1" style={{ fontSize: '12px' }}>主题效果</h4>
                  <p className="text-gray-400 mb-2" style={{ fontSize: '12px' }}>开启后,相关设置将跟随主题变化</p>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="custom-checkbox"
                      />
                      <span className="text-sm text-gray-900">导航栏红点颜色跟随主题</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        defaultChecked
                        className="custom-checkbox"
                      />
                      <span className="text-sm text-gray-900">发送按钮色跟随主题</span>
                    </label>
                  </div>
                </div>

                {/* Navigation Settings Section */}
                <div className="mb-8 border-t border-gray-200" style={{ paddingTop: '24px' }}>
                  <h4 className="text-gray-700 font-medium mb-3" style={{ fontSize: '12px' }}>左侧导航</h4>
                  <div className="flex gap-6">
                    {/* Wide Navigation Card */}
                    <button
                      onClick={() => {
                        setSelectedNavigation('wide');
                        if (onNavigationChange) {
                          onNavigationChange(140);
                        }
                      }}
                      className={`relative rounded-xl overflow-hidden border transition-all ${
                        selectedNavigation === 'wide'
                          ? 'border-blue-500'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      style={{ width: '115px', height: '90px' }}
                    >
                      {/* Preview Area - 55% */}
                      <div className="relative bg-gradient-to-br from-blue-50 to-blue-100" style={{ height: '55%' }}>
                        {/* Wide Sidebar Preview */}
                        <div className="absolute left-0 top-0 bottom-0 bg-gray-200/80 flex flex-col gap-1 px-1.5 py-2" style={{ width: '35%' }}>
                          <div className="w-full h-1.5 bg-gray-400/60 rounded-sm"></div>
                          <div className="w-full h-1.5 bg-gray-400/60 rounded-sm"></div>
                          <div className="w-full h-1.5 bg-gray-400/60 rounded-sm"></div>
                        </div>
                        {/* Content Area */}
                        <div className="absolute right-0 top-0 bottom-0 bg-white/90" style={{ width: '65%' }}></div>
                      </div>
                      
                      {/* Label Area - 45% */}
                      <div className="bg-white flex items-center gap-1.5 px-2" style={{ height: '45%' }}>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          selectedNavigation === 'wide' 
                            ? 'border-blue-500 bg-blue-500' 
                            : 'border-gray-300 bg-white'
                        }`}>
                          {selectedNavigation === 'wide' && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                        <span className="text-gray-900" style={{ fontSize: '12px' }}>宽导航</span>
                      </div>
                    </button>

                    {/* Narrow Navigation Card */}
                    <button
                      onClick={() => {
                        setSelectedNavigation('narrow');
                        if (onNavigationChange) {
                          onNavigationChange(60);
                        }
                      }}
                      className={`relative rounded-xl overflow-hidden border transition-all ${
                        selectedNavigation === 'narrow'
                          ? 'border-blue-500'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      style={{ width: '115px', height: '90px' }}
                    >
                      {/* Preview Area - 55% */}
                      <div className="relative bg-gradient-to-br from-blue-50 to-blue-100" style={{ height: '55%' }}>
                        {/* Narrow Sidebar Preview */}
                        <div className="absolute left-0 top-0 bottom-0 bg-gray-200/80 flex flex-col gap-1 px-1 py-2" style={{ width: '18%' }}>
                          <div className="w-full h-1.5 bg-gray-400/60 rounded-sm"></div>
                          <div className="w-full h-1.5 bg-gray-400/60 rounded-sm"></div>
                          <div className="w-full h-1.5 bg-gray-400/60 rounded-sm"></div>
                        </div>
                        {/* Content Area */}
                        <div className="absolute right-0 top-0 bottom-0 bg-white/90" style={{ width: '82%' }}></div>
                      </div>
                      
                      {/* Label Area - 45% */}
                      <div className="bg-white flex items-center gap-1.5 px-2" style={{ height: '45%' }}>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          selectedNavigation === 'narrow' 
                            ? 'border-blue-500 bg-blue-500' 
                            : 'border-gray-300 bg-white'
                        }`}>
                          {selectedNavigation === 'narrow' && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                        <span className="text-gray-900" style={{ fontSize: '12px' }}>窄导航</span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Conversation Grouping Section */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-sm text-gray-400 mb-4">会话分组</h3>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={enableGrouping}
                      onChange={(e) => onGroupingChange(e.target.checked)}
                      className="custom-checkbox mt-0.5"
                    />
                    <div>
                      <div className="text-sm text-gray-900">启用侧边栏会话分组</div>
                      <div className="text-xs text-gray-400 mt-0.5">若开启，分组将独立成一列，方便在不同分组切换</div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab !== 'appearance' && (
            <div className="p-6">
              <h2 className="mb-4" style={{ fontSize: '16px' }}>{menuItems.find(item => item.id === activeTab)?.label}</h2>
              <div className="text-gray-500">此功能正在开发中...</div>
            </div>
          )}
        </div>
      </div>

      {/* 主题预览弹窗 */}
      {previewTheme && (
        <ThemePreviewModal
          isOpen={isThemePreviewOpen}
          onClose={() => setIsThemePreviewOpen(false)}
          themeName={previewTheme.name}
          themeColors={previewTheme.colors}
          onApply={(mode) => {
            if (onThemeChange) {
              onThemeChange(previewTheme.colors);
            }
            setIsThemePreviewOpen(false);
          }}
        />
      )}
    </>
  );
}