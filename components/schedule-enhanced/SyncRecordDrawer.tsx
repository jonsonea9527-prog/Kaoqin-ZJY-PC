import { X } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from './shared/Pagination';
import { createPortal } from 'react-dom';

interface SyncRecord {
  id: number;
  title: string;
  time: string;
  scope: string;
  dateRange: string;
  status: 'processing' | 'completed';
}

interface SyncRecordDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

// 模拟数据
const mockRecords: SyncRecord[] = [
  {
    id: 1,
    title: '同步最新考勤数据',
    time: '2025-12-11 16:07:50',
    scope: '部门：董事长、总裁、财务管理中心',
    dateRange: '2025-11-01至2025-12-11',
    status: 'processing'
  },
  {
    id: 2,
    title: '同步最新考勤数据',
    time: '2025-12-11 00:10:00',
    scope: '全公司',
    dateRange: '2025-11-01至2025-12-11',
    status: 'processing'
  },
  {
    id: 3,
    title: '同步最新考勤数据',
    time: '2025-12-10 00:10:00',
    scope: '全公司',
    dateRange: '2025-11-01至2025-12-10',
    status: 'completed'
  },
  {
    id: 4,
    title: '同步最新考勤数据',
    time: '2025-12-09 00:10:00',
    scope: '全公司',
    dateRange: '2025-11-01至2025-12-09',
    status: 'completed'
  },
  {
    id: 5,
    title: '同步最新考勤数据',
    time: '2025-12-08 00:10:00',
    scope: '全公司',
    dateRange: '2025-11-01至2025-12-08',
    status: 'completed'
  },
  {
    id: 6,
    title: '同步最新考勤数据',
    time: '2025-12-07 00:10:00',
    scope: '全公司',
    dateRange: '2025-11-01至2025-12-07',
    status: 'completed'
  },
  {
    id: 7,
    title: '同步最新考勤数据',
    time: '2025-12-06 00:10:00',
    scope: '全公司',
    dateRange: '2025-11-01至2025-12-06',
    status: 'completed'
  },
  {
    id: 8,
    title: '同步最新考勤数据',
    time: '2025-12-05 00:10:00',
    scope: '全公司',
    dateRange: '2025-11-01至2025-12-05',
    status: 'completed'
  },
  {
    id: 9,
    title: '同步最新考勤数据',
    time: '2025-12-04 00:10:00',
    scope: '全公司',
    dateRange: '2025-11-01至2025-12-04',
    status: 'completed'
  },
  {
    id: 10,
    title: '同步最新考勤数据',
    time: '2025-12-03 00:10:00',
    scope: '全公司',
    dateRange: '2025-11-01至2025-12-03',
    status: 'completed'
  }
];

/**
 * 同步记录侧边栏组件
 * 
 * 显示考勤数据同步记录列表，包括正在同步和已完成的记录
 * 严格遵循标准侧边栏样式规范
 */
export function SyncRecordDrawer({ isOpen, onClose }: SyncRecordDrawerProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const totalRecords = mockRecords.length;
  const totalPages = Math.ceil(totalRecords / pageSize);

  // 计算当前页显示的记录
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentRecords = mockRecords.slice(startIndex, endIndex);

  if (!isOpen) return null;

  const content = (
    <>
      {/* 自定义滚动条样式 */}
      <style>{`
        .sync-drawer-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .sync-drawer-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        .sync-drawer-scrollbar::-webkit-scrollbar-thumb {
          background: #E5E5E5;
          border-radius: 4px;
        }
        .sync-drawer-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d0d0d0;
        }
      `}</style>
      
      {/* 背景遮罩 - 透明遮罩层，z-index: 150 */}
      <div
        className="fixed inset-0 bg-transparent z-[150]"
        style={{ pointerEvents: 'auto' }}
        onClick={onClose}
      />

      {/* 侧边栏 - 标准规范：宽度600px，z-index: 151 */}
      <div
        className="fixed right-0 w-[600px] bg-white shadow-2xl z-[151] flex flex-col"
        style={{ 
          top: '65px', 
          height: 'calc(100vh - 65px)',
          pointerEvents: 'auto'
        }}
      >
        {/* 标题栏 - 高度56px，左内边距10px，右内边距20px */}
        <div 
          className="flex items-center justify-between h-14 border-b border-gray-200 bg-white flex-shrink-0" 
          style={{ padding: '16px 20px 16px 20px' }}
        >
          <h2 className="text-[16px] font-bold text-gray-900">同步记录</h2>
          <button
            onClick={onClose}
            className="hover:bg-gray-100 rounded-md transition-colors"
          >
            <X style={{ width: '16px', height: '22px' }} className="text-gray-400" />
          </button>
        </div>

        {/* 记录列表 - 左右内边距20px，上下内边距20px */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sync-drawer-scrollbar">
          <div className="divide-y divide-gray-200">
            {currentRecords.map((record) => (
              <div
                key={record.id}
                className="py-4"
              >
                {/* 标题和时间 */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-black">{record.title}</span>
                  <span className="text-xs text-black">{record.time}</span>
                </div>

                {/* 范围 */}
                <div className="flex text-xs text-black mb-2">
                  <span className="whitespace-nowrap">范围：</span>
                  <span className="ml-1">{record.scope}</span>
                </div>

                {/* 时间范围 */}
                <div className="text-xs text-black mb-3">
                  时间范围：{record.dateRange}
                </div>

                {/* 状态 */}
                <div className="flex items-center">
                  <span
                    className="text-xs"
                    style={{
                      color: record.status === 'processing' ? '#FD892C' : '#52C41A'
                    }}
                  >
                    {record.status === 'processing' ? '同步考勤数据中' : '同步完成'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 分页 */}
        <div className="border-t border-gray-200">
          <Pagination
            totalRecords={totalRecords}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={() => {}}
          />
        </div>
      </div>
    </>
  );

  return createPortal(content, document.body);
}