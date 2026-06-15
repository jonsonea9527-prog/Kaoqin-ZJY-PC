import { X } from 'lucide-react';
import { useState } from 'react';
import { DateRangePicker } from './DateRangePicker';
import { DepartmentPersonSelector, SelectedItem } from './shared/DepartmentPersonSelector';

interface SyncAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (startDate: string, endDate: string, selectedItems: SelectedItem[]) => void;
}

export function SyncAttendanceModal({ isOpen, onClose, onConfirm }: SyncAttendanceModalProps) {
  const [dateRange, setDateRange] = useState<[string, string]>(['', '']);
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [showDepartmentSelector, setShowDepartmentSelector] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!dateRange[0] || !dateRange[1]) {
      alert('请选择时间范围');
      return;
    }
    onConfirm(dateRange[0], dateRange[1], selectedItems);
    // 重置状态
    setDateRange(['', '']);
    setSelectedItems([]);
  };

  const handleCancel = () => {
    setDateRange(['', '']);
    setSelectedItems([]);
    onClose();
  };

  const handleDepartmentConfirm = (items: SelectedItem[]) => {
    setSelectedItems(items);
    setShowDepartmentSelector(false);
  };

  const handleRemoveItem = (id: string) => {
    setSelectedItems(selectedItems.filter(item => item.id !== id));
  };

  // 使用函数式状态更新，避免引用旧状态导致的数据丢失
  const handleStartDateChange = (date: string) => {
    setDateRange(prev => [date, prev[1]]);
  };

  const handleEndDateChange = (date: string) => {
    setDateRange(prev => [prev[0], date]);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-center" style={{ paddingTop: '225px' }}>
      {/* 遮罩层 */}
      <div 
        className="absolute inset-0 bg-[rgba(140,140,140,0.76)] bg-opacity-45"
        onClick={handleCancel}
      />
      
      {/* 弹窗内容 */}
      <div className="relative bg-white rounded-lg shadow-xl" style={{ width: '483px', height: '287px' }}>
        {/* 关闭按钮 */}
        <button
          onClick={handleCancel}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 z-10"
        >
          <X size={20} />
        </button>

        {/* 标题 */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg text-gray-800 font-bold">同步考勤数据</h3>
        </div>

        {/* 内容区 */}
        <div className="px-6 py-6">
          {/* 时间范围 */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-sm text-gray-700 w-20 font-bold">时间范围</span>
            <div className="flex-1">
              <DateRangePicker
                startDate={dateRange[0]}
                endDate={dateRange[1]}
                onStartDateChange={handleStartDateChange}
                onEndDateChange={handleEndDateChange}
              />
            </div>
          </div>

          {/* 人员范围 */}
          <div className="flex items-start gap-3">
            <span className="text-sm text-gray-700 w-20 pt-2 font-bold">人员范围</span>
            <div className="flex-1">
              {/* 选择按钮 */}
              <div
                onClick={() => setShowDepartmentSelector(true)}
                className="h-[32px] px-3 py-0 border border-gray-300 rounded text-sm cursor-pointer hover:border-blue-500 focus:outline-none focus:border-blue-500 flex items-center overflow-x-auto"
              >
                {selectedItems.length === 0 ? (
                  <div className="text-gray-400 text-xs whitespace-nowrap">请选择部门/人员</div>
                ) : (
                  <div className="flex items-center gap-2 flex-nowrap">
                    {selectedItems.map((item) => (
                      <div
                        key={item.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-xs whitespace-nowrap flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>
                          {item.name}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveItem(item.id);
                          }}
                          className="text-blue-400 hover:text-blue-600"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={handleCancel}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 text-sm"
          >
            取 消
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 text-white rounded text-sm"
            style={{ 
              backgroundColor: '#0089FF',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
          >
            确 定
          </button>
        </div>
      </div>

      {/* 部门人员选择器 */}
      {showDepartmentSelector && (
        <DepartmentPersonSelector
          isOpen={showDepartmentSelector}
          onClose={() => setShowDepartmentSelector(false)}
          onConfirm={handleDepartmentConfirm}
        />
      )}
    </div>
  );
}