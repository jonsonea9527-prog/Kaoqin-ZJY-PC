import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { DatePicker } from './shared/DatePicker';

interface EarlyRecallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (endDate: string) => void;
  recordName?: string;
  dispatchStartTime?: string;
  dispatchEndTime?: string;
}

export function EarlyRecallModal({ isOpen, onClose, onConfirm, recordName, dispatchStartTime, dispatchEndTime }: EarlyRecallModalProps) {
  const [endDate, setEndDate] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // 弹窗打开时，默认选择今天的日期
  useEffect(() => {
    if (isOpen) {
      const today = new Date();
      const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      setEndDate(formattedDate);
      setShowConfirmDialog(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!endDate) {
      alert('请选择结束日期');
      return;
    }
    setShowConfirmDialog(true);
  };

  const handleFinalConfirm = () => {
    setEndDate('');
    setShowConfirmDialog(false);
    onClose();
  };

  const handleCancel = () => {
    setEndDate('');
    setShowConfirmDialog(false);
    onClose();
  };

  // 计算调回时间（结束日期的次日00:00）
  const getRecallTime = () => {
    if (!endDate) return { endTime: '', recallTime: '' };
    const date = new Date(endDate);
    const endTime = `${endDate} 23:59`;
    const nextDay = new Date(date);
    nextDay.setDate(date.getDate() + 1);
    const recallTime = `${nextDay.getFullYear()}-${String(nextDay.getMonth() + 1).padStart(2, '0')}-${String(nextDay.getDate()).padStart(2, '0')} 00:00`;
    return { endTime, recallTime };
  };

  const { endTime, recallTime } = getRecallTime();

  return (
    <div className="fixed inset-0 z-50 flex justify-center" style={{ paddingTop: '225px' }}>
      {/* 遮罩层 */}
      <div 
        className="absolute right-0 bottom-0 bg-[rgba(140,140,140,0.45)]"
        style={{ left: '162px', top: '113px' }}
        onClick={handleCancel}
      />
      
      {/* 弹窗内容 */}
      <div className="relative bg-white rounded-lg shadow-xl" style={{ width: '520px', height: 'fit-content' }}>
        {/* 关闭按钮 */}
        <button
          onClick={handleCancel}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 z-10"
        >
          <X size={20} />
        </button>

        {/* 标题 */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg text-gray-800">提前调回</h3>
        </div>

        {/* 内容区 */}
        <div className="px-6 py-6">
          {/* 日期择行 */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm text-gray-700">结束日期</span>
            <DatePicker
              value={endDate}
              onChange={setEndDate}
              placeholder="请选择日期"
              width="100%"
            />
          </div>

          {/* 说明文字 */}
          {endTime && recallTime && (
            <div className="text-sm text-gray-700">
              调度支援将在
              <span className="text-red-500 mx-1">{endTime}</span>
              结束，系统将在
              <span className="text-red-500 mx-1">{recallTime}</span>
              调回
            </div>
          )}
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

      {/* 确认对话框 */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-[60] flex justify-center" style={{ paddingTop: '225px' }}>
          {/* 二级遮罩层 */}
          <div 
            className="absolute right-0 bottom-0 bg-[rgba(140,140,140,0.45)]"
            style={{ left: '162px', top: '113px' }}
            onClick={() => setShowConfirmDialog(false)}
          />
          
          {/* 确认弹窗 */}
          <div className="relative bg-white rounded-lg shadow-2xl" style={{ width: '416px', height: '162px', padding: '32px 32px 24px' }}>
            {/* 关闭按钮和提示文字 */}
            <div className="flex items-start gap-2 mb-6">
              {/* 错误图标 */}
              <div className="flex-shrink-0" style={{ width: '22px', height: '22px' }}>
                <div className="w-full h-full rounded-full bg-red-500 flex items-center justify-center">
                  <X className="text-white" style={{ width: '14px', height: '14px' }} strokeWidth={3} />
                </div>
              </div>
              
              {/* 提示文字 */}
              <p style={{ fontSize: '14px', lineHeight: '22px', color: '#333333', flex: 1 }}>
                {recordName || '姓名'}#{dispatchStartTime || '调度开始时间'}#至#{dispatchEndTime || '调度结束时间'}#的调度，调回日期大于结束日期
              </p>
            </div>
            
            {/* 知道了按钮 */}
            <div className="flex justify-end">
              <button
                onClick={handleFinalConfirm}
                className="text-white text-sm"
                style={{ 
                  backgroundColor: '#0089FF',
                  transition: 'background-color 0.2s',
                  width: '74px',
                  height: '32px',
                  borderRadius: '5px',
                  border: 'none',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
              >
                知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}