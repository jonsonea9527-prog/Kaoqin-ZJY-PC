import { X, Trash2 } from 'lucide-react';
import { Button } from '../../ui/button';
import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';

interface MoreRulesSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MoreRulesSheet({ isOpen, onClose }: MoreRulesSheetProps) {
  // ===== Dirty Tracking - 初始表单数据 =====
  const [initialFormData, setInitialFormData] = useState<any>(null);
  const [overtimeUnit, setOvertimeUnit] = useState('小时');
  
  // ===== 确认关闭弹窗状态 =====
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const CONFIRM_CLOSE_MESSAGE = '你修改的设置尚未保存，确定要离开吗？';

  // 初始化表单数据
  if (isOpen && !initialFormData) {
    setInitialFormData({
      overtimeUnit: '小时',
    });
  }

  // Dirty检测
  const isDirty = useMemo(() => {
    if (!initialFormData) return false;
    return overtimeUnit !== initialFormData.overtimeUnit;
  }, [initialFormData, overtimeUnit]);

  // 处理关闭前检查
  function handleCloseAttempt() {
    if (isDirty) {
      setShowCloseConfirm(true);
    } else {
      setInitialFormData(null);
      onClose();
    }
  }

  // 确认关闭
  function handleConfirmClose() {
    setShowCloseConfirm(false);
    setInitialFormData(null);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <>
      {/* 背景遮罩 */}
      <div 
        className="fixed inset-0 bg-black/20 z-[110]"
        onClick={handleCloseAttempt}
      />
      
      {/* 侧边抽屉 - 在原抽屉之上 */}
      <div className="fixed right-0 top-0 bottom-0 w-[500px] bg-white shadow-xl z-[111] flex flex-col">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg">更多规则设置</h2>
          <button onClick={handleCloseAttempt} className="p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* 加班时长单位 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-900 mb-2">加班时长单位：</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option>小时</option>
            </select>
          </div>

          {/* 加班时长取整规则 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-900 mb-3">加班时长取整规则：</label>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input type="radio" id="round-none" name="round-rule" className="mt-0.5" />
                <label htmlFor="round-none" className="text-sm text-gray-700 cursor-pointer">
                  不取整
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input type="radio" id="round-down" name="round-rule" className="mt-0.5" />
                <label htmlFor="round-down" className="text-sm text-gray-700 cursor-pointer">
                  向下取整
                </label>
              </div>
              <div className="flex items-start gap-2">
                <input type="radio" id="round-up" name="round-rule" className="mt-0.5" defaultChecked />
                <div className="flex-1">
                  <label htmlFor="round-up" className="text-sm text-gray-700 cursor-pointer block mb-3">
                    向上取整
                  </label>
                  <div className="flex items-center gap-2 text-sm text-gray-700 mb-3">
                    <span>按</span>
                    <select className="px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                      <option>0.25</option>
                      <option>0.5</option>
                      <option>1</option>
                    </select>
                    <span>小时为最小调整时长，不足0.25小时的部分按0.25小时计算</span>
                  </div>
                  <div className="text-sm text-gray-500 mb-3">
                    示例：加班0.3小时，计为0.5小时
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="radio" id="round-standard" name="round-rule" className="mt-0.5" />
                <label htmlFor="round-standard" className="text-sm text-gray-700 cursor-pointer">
                  四舍五入
                </label>
              </div>
            </div>
          </div>

          {/* 已折算时长 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-900 mb-3">已折算时长：</label>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option>8小时</option>
                <option>7.5小时</option>
                <option>7小时</option>
              </select>
              <span>=</span>
              <span>1天</span>
            </div>
          </div>

          {/* 风险预警 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-900 mb-3">
              风险预警（发送预警信息给审批人或者直接禁止）：
            </label>
            <div className="flex items-center gap-2 mb-3">
              <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option>每天</option>
                <option>每周</option>
                <option>每月</option>
              </select>
              <span className="text-sm text-gray-700">加班超过补</span>
              <input 
                type="number" 
                defaultValue={24}
                className="w-20 px-2 py-1 border border-gray-200 rounded text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">小时，发送预警</span>
              <button className="p-1 hover:bg-gray-100 rounded">
                <Trash2 className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
          <Button variant="outline" onClick={handleCloseAttempt}>
            取消
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            确定
          </Button>
        </div>
      </div>

      {/* 确认关闭弹窗 */}
      {showCloseConfirm && createPortal(
        <div 
          className="fixed inset-0 flex items-center justify-center"
          style={{ 
            zIndex: 10001,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowCloseConfirm(false);
            }
          }}
        >
          <div 
            className="bg-white rounded-lg shadow-xl"
            style={{ width: '400px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗标题 */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-base font-medium text-gray-900">提示</h3>
            </div>

            {/* 弹窗内容 */}
            <div className="px-6 py-6">
              <p className="text-sm text-gray-600">{CONFIRM_CLOSE_MESSAGE}</p>
            </div>

            {/* 弹窗按钮 */}
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowCloseConfirm(false)}
                className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50"
                style={{ minWidth: '70px' }}
              >
                取消
              </button>
              <button
                onClick={handleConfirmClose}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                style={{ minWidth: '70px' }}
              >
                确定
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}