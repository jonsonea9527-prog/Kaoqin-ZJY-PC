import { X, HelpCircle, Calendar } from 'lucide-react';
import { Button } from '../../ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../../ui/sheet';
import { Input } from '../../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Switch } from '../../ui/switch';
import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';

interface AddHolidayCalendarRuleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddHolidayCalendarRuleSheet({ open, onOpenChange }: AddHolidayCalendarRuleSheetProps) {
  const [ruleName, setRuleName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // ===== Dirty Tracking =====
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [initialFormData, setInitialFormData] = useState<any>(null);

  // 当打开/关闭时，重置和保存初始数据
  useEffect(() => {
    if (open) {
      // 重置表单
      setRuleName('');
      setStartDate('');
      setEndDate('');
      
      // 保存初始数据
      setInitialFormData({
        ruleName: '',
        startDate: '',
        endDate: '',
      });
    } else {
      // 关闭时清空初始数据
      setInitialFormData(null);
      setShowConfirmDialog(false);
    }
  }, [open]);

  // Dirty检测
  const isDirty = useMemo(() => {
    if (!initialFormData) return false;
    
    return (
      ruleName !== initialFormData.ruleName ||
      startDate !== initialFormData.startDate ||
      endDate !== initialFormData.endDate
    );
  }, [initialFormData, ruleName, startDate, endDate]);

  // 处理关闭
  const handleClose = () => {
    if (isDirty) {
      setShowConfirmDialog(true);
    } else {
      onOpenChange(false);
    }
  };

  // 确认关闭
  const handleConfirmClose = () => {
    setShowConfirmDialog(false);
    onOpenChange(false);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={(newOpen) => {
        if (!newOpen) {
          handleClose();
        } else {
          onOpenChange(newOpen);
        }
      }}>
        <SheetContent className="sm:max-w-[560px] p-0 flex flex-col">
          {/* 标题栏 */}
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-lg font-normal">新增节假日</SheetTitle>
            <SheetDescription className="sr-only">新增节假日表单</SheetDescription>
          </SheetHeader>

          {/* 表单内容 */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {/* 名称 */}
            <div className="mb-6">
              <label className="block text-sm text-gray-900 mb-2">
                <span className="text-red-500">*</span> 名称
              </label>
              <div className="relative">
                <Input
                  placeholder="请输入"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  maxLength={30}
                  className="pr-16 border-gray-200 focus:ring-2 focus:ring-blue-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                  {ruleName.length}/30
                </span>
              </div>
            </div>

            {/* 休息日 */}
            <div className="mb-6">
              <label className="block text-sm text-gray-900 mb-3">
                <span className="text-red-500">*</span> 休息日
              </label>
              
              <div className="flex items-center gap-3">
                {/* 开始日期 */}
                <div className="flex-1 relative">
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="border-gray-200 focus:ring-2 focus:ring-blue-500"
                    placeholder="选择开始日期"
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>

                <span className="text-gray-500">～</span>

                {/* 结束日期 */}
                <div className="flex-1 relative">
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="border-gray-200 focus:ring-2 focus:ring-blue-500"
                    placeholder="选择结束日期"
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={handleClose}
              className="border-blue-500 text-blue-600 hover:bg-blue-50"
            >
              取消
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              保存
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* 确认关闭对话框 */}
      {showConfirmDialog && createPortal(
        <>
          {/* 遮罩层 */}
          <div 
            className="fixed inset-0"
            style={{ 
              backgroundColor: 'rgba(0, 0, 0, 0.45)', 
              top: '65px',
              zIndex: 10002,
              pointerEvents: 'auto'
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowConfirmDialog(false);
            }}
            onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onMouseUp={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onPointerUp={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onTouchStart={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); }}
          />
          {/* 对话框 */}
          <div 
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white shadow-xl"
            style={{ width: '416px', height: '142px', borderRadius: '10px', zIndex: 10003, pointerEvents: 'auto' }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onMouseUp={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            {/* 内容 */}
            <div style={{ padding: '32px 32px 24px' }}>
              <div className="flex items-start gap-2" style={{ fontSize: '16px', color: '#262626', lineHeight: '1.5' }}>
                <svg
                  className="flex-shrink-0"
                  width="22"
                  height="22"
                  viewBox="0 0 1024 1024"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M475.428571 877.714286C256 877.714286 73.142857 694.857143 73.142857 475.428571S256 73.142857 475.428571 73.142857 877.714286 256 877.714286 475.428571 694.857143 877.714286 475.428571 877.714286m0-877.714286C212.114286 0 0 212.114286 0 475.428571S212.114286 950.857143 475.428571 950.857143 950.857143 738.742857 950.857143 475.428571 738.742857 0 475.428571 0m0 219.428571c-21.942857 0-36.571429 14.628571-36.571428 36.571429v292.571429c0 21.942857 14.628571 36.571429 36.571428 36.571428s36.571429-14.628571 36.571429-36.571428v-292.571429c0-21.942857-14.628571-36.571429-36.571429-36.571429m0 438.857143c-21.942857 0-36.571429 14.628571-36.571428 36.571429s14.628571 36.571429 36.571428 36.571428 36.571429-14.628571 36.571429-36.571428-14.628571-36.571429-36.571429-36.571429" fill="#FAAD14" />
                </svg>
                <span className="flex-1" style={{ wordBreak: 'break-all', whiteSpace: 'normal' }}>您有未保存的更改，确定要关闭吗？</span>
              </div>
            </div>

            {/* 底部按钮 */}
            <div
              className="flex items-center justify-end gap-2 border-t"
              style={{ padding: '12px 16px', borderTopColor: '#F0F0F0' }}
            >
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="hover:bg-[#FAFAFA] transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#262626',
                  backgroundColor: 'transparent'
                }}
              >
                取消
              </button>
              <button
                onClick={handleConfirmClose}
                className="transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#FFFFFF',
                  backgroundColor: '#1890FF'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
              >
                确定
              </button>
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  );
}