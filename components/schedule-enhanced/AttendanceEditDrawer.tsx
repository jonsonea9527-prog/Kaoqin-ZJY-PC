import { X } from 'lucide-react';

interface AttendanceEditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  employeeName: string;
  attendanceDate: string;
}

/**
 * 考勤数据修改侧边栏组件
 * 
 * 显示考勤数据修改界面
 */
export function AttendanceEditDrawer({ 
  isOpen, 
  onClose,
  employeeName,
  attendanceDate
}: AttendanceEditDrawerProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* 自定义滚动条样式 */}
      <style>{`
        .attendance-edit-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .attendance-edit-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        .attendance-edit-scrollbar::-webkit-scrollbar-thumb {
          background: #E5E5E5;
          border-radius: 4px;
        }
        .attendance-edit-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d0d0d0;
        }
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
      `}</style>
      
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 z-40 transition-opacity"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0)' }}
        onClick={onClose}
      />

      {/* 侧边栏 */}
      <div
        className="fixed right-0 w-[480px] bg-white shadow-2xl z-50 flex flex-col"
        style={{
          animation: 'slideInRight 0.3s ease-out',
          height: '1048px',
          top: '250px'
        }}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-800">考勤数据修改</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto px-6 pt-4 attendance-edit-scrollbar">
          {/* 提示信息 */}
          <div 
            className="px-4 py-3 mb-6 text-sm text-black rounded"
            style={{ backgroundColor: '#FFF7E6', border: '1px solid #FFD591' }}
          >
            考勤数据修改后会系统将不会自动更新该考勤数据
          </div>

          {/* 考勤人员 */}
          <div className="mb-6">
            <div className="text-sm text-black">
              <span className="inline-block" style={{ minWidth: '80px' }}>考勤人员：</span>
              <span>{employeeName}</span>
            </div>
          </div>

          {/* 考勤日期 */}
          <div className="mb-6">
            <div className="text-sm text-black">
              <span className="inline-block" style={{ minWidth: '80px' }}>考勤日期：</span>
              <span>{attendanceDate}</span>
            </div>
          </div>
        </div>

        {/* 底部按钮区域 */}
        <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 transition-colors"
            style={{ color: '#666666' }}
          >
            取消
          </button>
          <button
            onClick={() => {
              // TODO: 保存逻辑
              onClose();
            }}
            className="px-6 py-2 text-sm text-white rounded hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#0189FF' }}
          >
            保存
          </button>
        </div>
      </div>
    </>
  );
}
