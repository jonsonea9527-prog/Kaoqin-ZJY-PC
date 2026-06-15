import type { CSSProperties } from 'react';

export const HOLIDAY_RULE_LIST_PAGE_SIZE = 10;

const navButtonStyle: CSSProperties = {
  width: '32px',
  height: '32px',
  padding: 0,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '14px',
  lineHeight: 1,
  backgroundColor: '#FFFFFF',
  border: '1px solid #D9D9D9',
  borderRadius: '4px',
  color: '#595959',
  boxSizing: 'border-box',
  cursor: 'pointer',
};

const navButtonDisabledStyle: CSSProperties = {
  ...navButtonStyle,
  color: '#D9D9D9',
  cursor: 'not-allowed',
};

const activePageStyle: CSSProperties = {
  ...navButtonStyle,
  border: '1px solid #0089FF',
  color: '#0089FF',
  cursor: 'default',
};

interface HolidayRuleListPaginationProps {
  total: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  className?: string;
}

/** 节假日规则列表 / 侧边栏列表统一分页样式 */
export function HolidayRuleListPagination({
  total,
  currentPage,
  onPageChange,
  pageSize = HOLIDAY_RULE_LIST_PAGE_SIZE,
  className = '',
}: HolidayRuleListPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const canPrev = safePage > 1;
  const canNext = safePage < totalPages;

  return (
    <div className={`flex items-center justify-between ${className}`.trim()}>
      <div className="text-sm" style={{ color: '#000000' }}>
        共{total}项
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          style={canPrev ? navButtonStyle : navButtonDisabledStyle}
          aria-label="上一页"
          disabled={!canPrev}
          onClick={() => canPrev && onPageChange(safePage - 1)}
        >
          &lt;
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            style={page === safePage ? activePageStyle : navButtonStyle}
            aria-current={page === safePage ? 'page' : undefined}
            onClick={() => page !== safePage && onPageChange(page)}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          style={canNext ? navButtonStyle : navButtonDisabledStyle}
          aria-label="下一页"
          disabled={!canNext}
          onClick={() => canNext && onPageChange(safePage + 1)}
        >
          &gt;
        </button>
      </div>
    </div>
  );
}
