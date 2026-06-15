import { useState } from 'react';
import { Search, X, Calendar, Edit2 } from 'lucide-react';

interface TriggerSelectorProps {
  onClose: () => void;
  onSelectTiming: () => void;
  onSelectAttendancePunch?: (triggerType: string) => void;
  onSelectWebhook?: () => void;
  onSelectDataAsset?: () => void;
}

export function TriggerSelector({ onClose, onSelectTiming, onSelectAttendancePunch, onSelectWebhook, onSelectDataAsset }: TriggerSelectorProps) {
  const [searchKeyword, setSearchKeyword] = useState('');

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div 
        className="fixed inset-0 bg-[rgba(0,0,0,0)] bg-opacity-0 z-[100]"
        onClick={onClose}
      />
      
      {/* 侧边栏 */}
      <div className="w-[490px] bg-white border-l border-gray-200 flex flex-col absolute right-0 top-0 bottom-0 z-[101]" style={{ borderRadius: '5px' }}>
        {/* 面板头部 */}
        <div className="flex items-center justify-between flex-shrink-0" style={{ height: '44px', padding: '12px 16px' }}>
          <h2 style={{ fontSize: '14px', color: '#1F2329', fontWeight: 700 }}>选择触发条件</h2>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 面板内容 */}
        <div className="flex-1 overflow-auto">
          <div style={{ padding: '24px 12px 8px' }}>
            {/* 搜索框 */}
            <div className="mb-5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索触发事件"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-10 pr-4 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
            </div>

            {/* 触发事件分类 */}
            <div className="space-y-5">
              {/* 内置工具 */}
              <div>
                <h3 className="text-xs font-medium mb-2.5" style={{ color: '#171A1D66' }}>内置工具</h3>
                <div className="flex flex-wrap gap-[10px]">
                  <button 
                    onClick={onSelectTiming}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                  >
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="text-[11px] text-gray-900">定时触发</span>
                  </button>
                </div>
              </div>

              {/* 考勤打卡 */}
              <div>
                <h3 className="text-xs font-medium mb-2.5" style={{ color: '#171A1D66' }}>考勤打卡</h3>
                <div className="flex flex-wrap gap-[10px]">
                  <button
                    onClick={() => onSelectAttendancePunch?.('employee_punch')}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                  >
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <span className="text-green-600 text-base">✓</span>
                    </div>
                    <span className="text-[11px] text-gray-900 text-center">员工打卡时</span>
                  </button>
                  <button
                    onClick={() => onSelectAttendancePunch?.('result_modified')}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                  >
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Edit2 className="w-4 h-4 text-orange-600" />
                    </div>
                    <span className="text-[11px] text-gray-900 text-center">考勤结果被修改时</span>
                  </button>
                  <button
                    onClick={() => onSelectAttendancePunch?.('cheat_punch')}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                  >
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <span className="text-red-600 text-base">⚠</span>
                    </div>
                    <span className="text-[11px] text-gray-900 text-center">作弊打卡时</span>
                  </button>
                </div>
              </div>

              {/* Webhook */}
              <div>
                <h3 className="text-xs font-medium mb-2.5" style={{ color: '#171A1D66' }}>Webhook</h3>
                <div className="flex flex-wrap gap-[10px]">
                  <button
                    onClick={() => onSelectWebhook?.()}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                  >
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <span className="text-purple-600 text-base">↓</span>
                    </div>
                    <span className="text-[11px] text-gray-900 text-center">接收到数据时</span>
                  </button>
                </div>
              </div>

              {/* 数据资产平台 */}
              <div>
                <h3 className="text-xs font-medium mb-2.5" style={{ color: '#171A1D66' }}>数据资产平台</h3>
                <div className="flex flex-wrap gap-[10px]">
                  <button
                    onClick={() => onSelectDataAsset?.()}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                  >
                    <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                      <span className="text-cyan-600 text-base">📊</span>
                    </div>
                    <span className="text-[11px] text-gray-900 text-center">数据指标条件满足时</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 提示信息 */}
            <div className="mt-5 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-gray-600">
                企业开发者可通过
                <a href="#" className="text-blue-600 hover:underline mx-1">高级集成</a>
                从钉钉连接平台获取更多触发件。
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}