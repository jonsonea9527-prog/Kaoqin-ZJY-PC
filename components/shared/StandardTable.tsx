import { ReactNode } from 'react';

interface Column {
  key: string;
  title: string;
  width?: string; // 例如：'200px', '30%', 'auto'
  align?: 'left' | 'center' | 'right';
  render?: (value: any, row: any) => ReactNode;
}

interface StandardTableProps {
  columns: Column[];
  data: any[];
  rowKey: string;
  emptyText?: string;
  /** 自定义空状态（优先于 emptyText） */
  emptyContent?: ReactNode;
  headerBackgroundColor?: string;
  /** 点击行时触发（操作列内请 stopPropagation 避免重复触发） */
  onRowClick?: (row: any) => void;
}

export function StandardTable({ 
  columns, 
  data, 
  rowKey,
  emptyText = '暂无数据',
  emptyContent,
  headerBackgroundColor,
  onRowClick,
}: StandardTableProps) {
  return (
    <div className="border-b border-border overflow-hidden">
      <table className="w-full">
        <thead>
          <tr
            className={headerBackgroundColor ? undefined : 'bg-muted/50'}
            style={headerBackgroundColor ? { backgroundColor: headerBackgroundColor } : undefined}
          >
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-sm font-medium text-gray-500"
                style={{ 
                  width: col.width,
                  textAlign: col.align || 'left'
                }}
              >
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="p-0 text-center">
                {emptyContent ?? (
                  <span className="block px-4 py-8 text-sm text-muted-foreground">{emptyText}</span>
                )}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={row[rowKey]}
                className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-3 text-sm text-foreground"
                    style={{ textAlign: col.align || 'left' }}
                  >
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}