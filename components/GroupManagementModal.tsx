import { X, Menu, MoreHorizontal, Plus, Info } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { DraggableGroupItem } from './DraggableGroupItem';

interface GroupManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupOrder: Array<{ id: string; name: string; hasMenu: boolean }>;
  onGroupOrderChange: (newOrder: Array<{ id: string; name: string; hasMenu: boolean }>) => void;
}

type TimeOption = '立刻' | '30分钟' | '1小时' | '3小时' | '6小时' | '12小时' | '24小时';

export function GroupManagementModal({ isOpen, onClose, groupOrder, onGroupOrderChange }: GroupManagementModalProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [selectedTime, setSelectedTime] = useState<TimeOption>('立刻');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowTimeDropdown(false);
      }
    }

    if (showTimeDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showTimeDropdown]);

  if (!isOpen) return null;

  const timeOptions: TimeOption[] = ['立刻', '30分钟', '1小时', '3小时', '6小时', '12小时', '24小时'];

  const getDisplayText = () => {
    if (selectedTime === '立刻') {
      return (
        <>
          <span style={{ fontWeight: 600 }}>立刻</span>收起已读会话
        </>
      );
    } else {
      return (
        <>
          收起超过 <span style={{ fontWeight: 600 }}>{selectedTime}</span> 的已读会话
        </>
      );
    }
  };

  // 处理拖拽排序
  const handleMove = (fromIndex: number, toIndex: number) => {
    const newOrder = [...groupOrder];
    const [movedItem] = newOrder.splice(fromIndex, 1);
    newOrder.splice(toIndex, 0, movedItem);
    onGroupOrderChange(newOrder);
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/30 z-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-2xl z-50" style={{ width: '440px', height: '465px' }}>
        {/* Header */}
        <div className="px-6 flex items-center justify-between" style={{ paddingTop: '16px', paddingBottom: '8px' }}>
          <h2 className="text-gray-900" style={{ fontSize: '16px', fontWeight: 600 }}>分组管理</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 pb-4 overflow-y-auto" style={{ height: 'calc(465px - 57px)' }}>
          {/* 会话收起设置 */}
          <div className="mb-6">
            <div className="flex items-center gap-2 relative" style={{ marginBottom: '8px' }}>
              <span className="text-gray-400" style={{ fontSize: '12px' }}>会话收起设置</span>
              <div 
                className="relative"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                style={{ marginLeft: '-3px' }}
              >
                <Info className="w-3 h-3 text-gray-400 hover:text-blue-500 transition-colors cursor-pointer" />
                {showTooltip && (
                  <div 
                    className="absolute left-1/2 -translate-x-1/2 bg-gray-800 text-white px-3 py-2 rounded-lg shadow-lg whitespace-nowrap z-10"
                    style={{ 
                      top: 'calc(100% + 8px)',
                      fontSize: '12px'
                    }}
                  >
                    点击首页 "刷新" 按钮收起已读会话
                    {/* Tooltip arrow */}
                    <div 
                      className="absolute left-1/2 -translate-x-1/2 w-0 h-0"
                      style={{
                        top: '-4px',
                        borderLeft: '4px solid transparent',
                        borderRight: '4px solid transparent',
                        borderBottom: '4px solid rgb(31, 41, 55)'
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="bg-gray-100 rounded-lg px-4 py-3 flex items-center justify-between">
              <span className="text-gray-900" style={{ fontSize: '13px' }}>{getDisplayText()}</span>
              <div
                className="relative"
                ref={dropdownRef}
              >
                <button
                  className="text-gray-900 hover:bg-gray-300 transition-colors px-3 py-1 rounded-full"
                  style={{ fontSize: '12px', backgroundColor: 'rgba(0, 0, 0, 0.08)' }}
                  onClick={() => setShowTimeDropdown(!showTimeDropdown)}
                >
                  更改
                </button>
                {showTimeDropdown && (
                  <div
                    className="absolute right-0 bg-white rounded-lg shadow-lg z-10"
                    style={{ 
                      width: '92px',
                      height: '217px',
                      marginTop: '4px',
                      border: '1px solid #e5e7eb',
                      overflow: 'hidden'
                    }}
                  >
                    {timeOptions.map((option) => (
                      <div
                        key={option}
                        className={`px-4 py-2 text-gray-900 hover:bg-gray-100 cursor-pointer ${selectedTime === option ? 'bg-blue-50' : ''}`}
                        style={{ fontSize: '13px' }}
                        onClick={() => {
                          setSelectedTime(option);
                          setShowTimeDropdown(false);
                        }}
                      >
                        {option}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 分组排序设置 */}
          <div style={{ marginTop: '-8px' }}>
            <div className="text-gray-400 mb-3" style={{ fontSize: '12px' }}>分组排序设置</div>
            <div className="space-y-2">
              {groupOrder.map((group, index) => (
                <DraggableGroupItem
                  key={group.id}
                  group={group}
                  index={index}
                  isFirst={index === 0}
                  onMove={handleMove}
                />
              ))}
            </div>
          </div>

          {/* 新建智能分组 */}
          <button className="mt-4 w-full flex items-center gap-2 text-gray-900 hover:text-blue-500 transition-colors">
            <Plus className="w-5 h-5" />
            <span style={{ fontSize: '13px' }}>新建智能分组</span>
          </button>
        </div>
      </div>
    </>
  );
}