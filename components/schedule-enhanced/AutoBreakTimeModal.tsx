import { X, AlertCircle } from 'lucide-react';
import { useState } from 'react';

interface AutoBreakTimeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (minDuration: number, workHours: number, breakMinutes: number) => void;
  initialValues?: {
    minDuration: number | null;
    workHours: number | null;
    breakMinutes: number | null;
  };
}

export function AutoBreakTimeModal({ 
  isOpen, 
  onClose, 
  onSave,
  initialValues = { minDuration: null, workHours: null, breakMinutes: null }
}: AutoBreakTimeModalProps) {
  const [minDuration, setMinDuration] = useState<number | null>(initialValues.minDuration);
  const [workHours, setWorkHours] = useState<number | null>(initialValues.workHours);
  const [breakMinutes, setBreakMinutes] = useState<number | null>(initialValues.breakMinutes);
  const [showEmptyWarning, setShowEmptyWarning] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    // 检查是否有空值
    if (minDuration === null || workHours === null || breakMinutes === null) {
      setShowEmptyWarning(true);
      return;
    }
    
    onSave(minDuration, workHours, breakMinutes);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 flex items-center justify-center z-[10050]" style={{ backgroundColor: 'rgba(135, 135, 135, 0.2)' }}>
        <div className="bg-white rounded-lg shadow-xl w-[620px] h-[277px] flex flex-col">
          {/* 头部 - 55px */}
          <div className="flex items-center justify-between px-6 border-b border-gray-200" style={{ height: '55px' }}>
            <h2 className="text-base font-semibold">自动设置休息时间</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* 内容区域 - 157px */}
          <div className="px-6" style={{ height: '157px', paddingTop: '20px' }}>
            {/* 顶部说明文字 */}
            <div className="text-sm text-gray-600 leading-snug mb-3">
              按照临时班次时长设置休息时间，排班时系统自动配置，例：时长≧2小时的临时班次，上班1小时后需休息15分钟（如：班次时间为9:00-11:00，则休息时间为10:00-10:15）
            </div>
            
            {/* 第一行：时长和上班时间 */}
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-sm">时长 ≥</span>
              <input
                type="number"
                value={minDuration ?? ''}
                onChange={(e) => setMinDuration(e.target.value ? parseFloat(e.target.value) : null)}
                placeholder=""
                step="0.5"
                min="0.5"
                className="bg-white w-20 px-2 py-1.5 border border-gray-300 rounded text-sm outline-none"
              />
              <span className="text-sm">小时的临时班次上班</span>
              <input
                type="number"
                value={workHours ?? ''}
                onChange={(e) => setWorkHours(e.target.value ? parseFloat(e.target.value) : null)}
                placeholder=""
                step="0.5"
                min="0.5"
                className="bg-white w-20 px-2 py-1.5 border border-gray-300 rounded text-sm outline-none"
              />
              <span className="text-sm">小时后，</span>
            </div>
            
            {/* 第二行：休息时间 */}
            <div className="flex items-center gap-2">
              <span className="text-sm">需休息</span>
              <input
                type="number"
                value={breakMinutes ?? ''}
                onChange={(e) => setBreakMinutes(e.target.value ? parseInt(e.target.value) : null)}
                placeholder=""
                step="1"
                min="1"
                className="bg-white w-20 px-2 py-1.5 border border-gray-300 rounded text-sm outline-none"
              />
              <span className="text-sm">分钟</span>
            </div>
          </div>
          
          {/* 底部按钮 - 65px */}
          <div className="border-t border-gray-200 px-6 flex justify-end items-center gap-2" style={{ height: '65px' }}>
            <button
              onClick={onClose}
              className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50"
            >
              取 消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 text-white rounded text-sm"
              style={{ backgroundColor: '#0089FF' }}
            >
              确 定
            </button>
          </div>
        </div>
      </div>

      {/* 空值警告弹窗 */}
      {showEmptyWarning && (
        <div className="fixed inset-0 flex items-center justify-center z-[10060]" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className="bg-white rounded-lg shadow-xl w-[416px] h-[141px] flex flex-col" style={{ padding: '32px 32px 24px' }}>
            <div className="flex items-start gap-3 flex-1">
              <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-gray-800">自动设置休息时间数据不可为空</span>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowEmptyWarning(false)}
                className="px-6 py-1.5 text-white rounded text-sm"
                style={{ backgroundColor: '#0089FF' }}
              >
                知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}