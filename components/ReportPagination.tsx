import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface ReportPaginationProps {
  totalRecords: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function ReportPagination({
  totalRecords,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ReportPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const [jumpPage, setJumpPage] = useState('');

  const handlePrevPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const handleJumpToPage = () => {
    const page = parseInt(jumpPage);
    if (!isNaN(page) && page >= 1 && page <= totalPages) {
      onPageChange(page);
      setJumpPage('');
    }
  };

  const handleJumpKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJumpToPage();
    }
  };

  // 生成页码按钮数组
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 7;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="px-4 flex items-center justify-end gap-4" style={{ height: '55px', width: '100%' }}>
      <span className="text-sm text-[#666666]">
        共 {totalRecords} 项
      </span>
      
      {/* 每页条数选择器 */}
      <select
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        className="h-8 px-3 pr-8 rounded border border-[#DCDFE6] text-sm cursor-pointer appearance-none bg-white focus:outline-none focus:border-[#0189FF]"
        style={{ 
          color: '#666666',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23666666' d='M6 8L2 4h8z'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 0.5rem center',
          backgroundSize: '12px'
        }}
      >
        <option value={10}>10 条/页</option>
        <option value={15}>15 条/页</option>
        <option value={20}>20 条/页</option>
        <option value={50}>50 条/页</option>
        <option value={100}>100 条/页</option>
      </select>

      {/* 分页控件 */}
      <div className="flex items-center gap-4">
        {/* 左翻页按钮 */}
        <button
          onClick={handlePrevPage}
          disabled={currentPage === 1}
          className="w-8 h-8 rounded flex items-center justify-center text-sm transition-colors disabled:cursor-not-allowed"
          style={{ 
            color: currentPage === 1 ? "#CCCCCC" : "#666666"
          }}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* 页码按钮 */}
        <div className="flex items-center gap-2">
          {pageNumbers.map((page, index) => {
            if (page === "...") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="w-8 h-8 flex items-center justify-center text-sm"
                  style={{ color: "#666666" }}
                >
                  ...
                </span>
              );
            }

            const pageNum = page as number;
            const isActive = pageNum === currentPage;

            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                className={`w-8 h-8 rounded flex items-center justify-center text-sm transition-all cursor-pointer ${
                  isActive ? "font-normal" : "text-[#666666] hover:text-[#33A1FF]"
                }`}
                style={{ 
                  borderColor: isActive ? "#0089FF" : "transparent",
                  backgroundColor: isActive ? "#0089FF" : "transparent",
                  color: isActive ? "#FFFFFF" : "#666666"
                }}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        {/* 右翻页按钮 */}
        <button
          onClick={handleNextPage}
          disabled={currentPage >= totalPages}
          className="w-8 h-8 rounded flex items-center justify-center text-sm transition-colors disabled:cursor-not-allowed"
          style={{ 
            color: currentPage >= totalPages ? "#CCCCCC" : "#666666"
          }}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* 跳至页码输入框 */}
      <div className="flex items-center gap-2">
        <span className="text-sm" style={{ color: '#666666' }}>跳至</span>
        <input
          type="number"
          min={1}
          max={totalPages}
          value={jumpPage}
          onChange={(e) => setJumpPage(e.target.value)}
          onKeyDown={handleJumpKeyDown}
          className="w-12 h-8 px-2 rounded border border-[#DCDFE6] text-sm text-center focus:outline-none focus:border-[#0189FF]"
          style={{ color: '#666666' }}
          placeholder=""
        />
        <span className="text-sm" style={{ color: '#666666' }}>页</span>
      </div>
    </div>
  );
}
