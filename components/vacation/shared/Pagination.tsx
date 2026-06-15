import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  totalRecords: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function Pagination({
  totalRecords,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const totalPages = totalRecords === 0 ? 1 : Math.ceil(totalRecords / pageSize);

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

  const handleJumpToPage = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const target = e.target as HTMLInputElement;
      const page = parseInt(target.value);
      if (page >= 1 && page <= totalPages) {
        onPageChange(page);
      } else {
        target.value = currentPage.toString();
      }
    }
  };

  // 生成页码按钮数组
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 7; // 最多显示7个页码按钮

    if (totalPages <= maxVisiblePages) {
      // 如果总页数小于等于7，显示所有页码
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // 总页数大于7，需要显示省略号
      if (currentPage <= 4) {
        // 当前页在前面：1 2 3 4 5 ... 最后页
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        // 当前页在后面：1 ... 倒数5 倒数4 倒数3 倒数2 最后页
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // 当前页在中间：1 ... 前 当前 后 ... 最后页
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
    <div className="px-6 py-4 flex items-center justify-end">
      <div className="flex items-center gap-4">
        {/* 条数统计 */}
        <div className="text-sm" style={{ color: "#666666" }}>
          共 {totalRecords} 条记录
        </div>

        {/* 翻页器：上一页 / 页码 / 下一页（组内紧凑间距） */}
        <div className="flex items-center gap-1">
        <button
          onClick={handlePrevPage}
          disabled={totalRecords === 0 || currentPage === 1}
          className="w-8 h-8 rounded flex items-center justify-center text-sm transition-colors disabled:cursor-not-allowed border"
          style={{ 
            color: currentPage === 1 ? "#CCCCCC" : "#666666",
            borderColor: "#DCDFE6"
          }}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1">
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
                  isActive ? "border-1 font-bold text-[#0089FF]" : "border text-[#666666] hover:text-[#33A1FF]"
                }`}
                style={{ 
                  borderColor: isActive ? "#0089FF" : "#DCDFE6",
                  backgroundColor: isActive ? "#FFFFFF" : "transparent"
                }}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleNextPage}
          disabled={totalRecords === 0 || currentPage >= totalPages}
          className="w-8 h-8 rounded flex items-center justify-center text-sm transition-colors disabled:cursor-not-allowed border"
          style={{ 
            color: currentPage >= totalPages ? "#CCCCCC" : "#666666",
            borderColor: "#DCDFE6"
          }}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        </div>

        {/* 分页大小选择 */}
        <select
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="h-8 px-3 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
          style={{ color: "#666666" }}
        >
          <option value={10}>10条/页</option>
          <option value={15}>15条/页</option>
          <option value={20}>20条/页</option>
          <option value={50}>50条/页</option>
          <option value={100}>100条/页</option>
        </select>

        {/* 快速跳转 */}
        <div className="flex items-center gap-2">
          <span className="text-sm" style={{ color: "#666666" }}>前往</span>
          <input
            key={currentPage}
            type="text"
            pattern="[0-9]*"
            inputMode="numeric"
            min={1}
            max={totalPages}
            defaultValue={currentPage}
            onKeyPress={handleJumpToPage}
            onInput={(e) => {
              const target = e.target as HTMLInputElement;
              target.value = target.value.replace(/[^0-9]/g, '');
            }}
            className="w-12 px-2 py-1 border border-gray-300 rounded text-sm text-center focus:outline-none focus:border-blue-500"
          />
          <span className="text-sm" style={{ color: "#666666" }}>页</span>
        </div>
      </div>
    </div>
  );
}