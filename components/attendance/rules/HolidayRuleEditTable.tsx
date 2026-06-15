import { Button } from '../../ui/button';
import emptyStateImage from '/assets/empty-state-box.png';
import type { CSSProperties, ReactNode } from 'react';
import { getHolidayRuleContentDisplayLines } from './holidayDialogFormConfig';

export interface HolidayRuleTableRow {
  id: string;
  name: string;
  content: string;
  updater: string;
  updateTime: string;
  ruleLines?: Array<{ type: string; startDate: string; endDate: string }>;
}

export const parseRuleContentLines = (content?: string | null): string[] => {
  const text = (content ?? '').trim();
  if (!text) return [];
  return text.split(' / ').map((line) => line.trim()).filter(Boolean);
};

const COL_NAME_WIDTH = 180;
const COL_ACTION_WIDTH = 130;
const COL_CONTENT_WIDTH = 360;
const COL_UPDATER_WIDTH = 100;
const COL_UPDATE_TIME_WIDTH = 172;
const MIDDLE_MIN_WIDTH = COL_CONTENT_WIDTH + COL_UPDATER_WIDTH + COL_UPDATE_TIME_WIDTH;
const TABLE_INNER_MIN_WIDTH = COL_NAME_WIDTH + MIDDLE_MIN_WIDTH + COL_ACTION_WIDTH;
const TABLE_HEADER_HEIGHT = 40;
const EMPTY_BODY_MIN_HEIGHT = 280;
const TABLE_VIEWPORT_MIN_HEIGHT = TABLE_HEADER_HEIGHT + EMPTY_BODY_MIN_HEIGHT;

const headerCellStyle: CSSProperties = {
  height: '40px',
  padding: '0 16px',
  display: 'flex',
  alignItems: 'center',
  backgroundColor: '#F1F2F3',
  borderBottom: '1px solid #E5E7EB',
  flexShrink: 0,
};

const stickyLeftStyle: CSSProperties = {
  position: 'sticky',
  left: 0,
  zIndex: 2,
  backgroundColor: '#FFFFFF',
  boxShadow: '2px 0 4px rgba(0, 0, 0, 0.08)',
};

const stickyRightStyle: CSSProperties = {
  position: 'sticky',
  right: 0,
  zIndex: 2,
  backgroundColor: '#FFFFFF',
  boxShadow: '-2px 0 4px rgba(0, 0, 0, 0.08)',
};

function TableHeaderRow() {
  return (
    <div style={{ display: 'flex' }}>
      <div
        style={{
          ...stickyLeftStyle,
          ...headerCellStyle,
          width: COL_NAME_WIDTH,
        }}
      >
        <span className="text-sm text-gray-600">名称</span>
      </div>
      <div style={{ display: 'flex', minWidth: MIDDLE_MIN_WIDTH }}>
        <div style={{ ...headerCellStyle, width: COL_CONTENT_WIDTH }}>
          <span className="text-sm text-gray-600">规则内容</span>
        </div>
        <div style={{ ...headerCellStyle, width: COL_UPDATER_WIDTH }}>
          <span className="text-sm text-gray-600">更新人</span>
        </div>
        <div style={{ ...headerCellStyle, width: COL_UPDATE_TIME_WIDTH }}>
          <span className="text-sm text-gray-600">更新时间</span>
        </div>
      </div>
      <div
        style={{
          ...stickyRightStyle,
          ...headerCellStyle,
          width: COL_ACTION_WIDTH,
        }}
      >
        <span className="text-sm text-gray-600">操作</span>
      </div>
    </div>
  );
}

/** 空列表占位行（仅撑高度，文案由固定浮层展示） */
function TableEmptyBodySpacer() {
  return (
    <div
      style={{
        width: TABLE_INNER_MIN_WIDTH,
        minHeight: EMPTY_BODY_MIN_HEIGHT,
        borderBottom: '1px solid #E5E7EB',
        backgroundColor: '#FFFFFF',
        flexShrink: 0,
      }}
    />
  );
}

/** 固定在列表可视区域正中，不随横向滚动条移动 */
function TableEmptyOverlay({ onAddHoliday }: { onAddHoliday: () => void }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: TABLE_HEADER_HEIGHT,
        bottom: 0,
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pointerEvents: 'auto',
        }}
      >
        <img
          src={emptyStateImage}
          alt="暂无数据"
          style={{ width: '120px', height: '120px', marginBottom: '16px' }}
        />
        <div className="text-sm text-gray-500" style={{ marginBottom: '16px' }}>
          暂无任何节假日
        </div>
        <Button
          className="text-white text-sm"
          style={{
            width: '116px',
            height: '28px',
            padding: '0',
            backgroundColor: '#007FFF',
            borderRadius: '5px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#0066CC';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#007FFF';
          }}
          onClick={onAddHoliday}
        >
          + 新增节假日
        </Button>
      </div>
    </div>
  );
}

function TableScrollShell({
  children,
  isEmpty = false,
  onAddHoliday,
}: {
  children: ReactNode;
  isEmpty?: boolean;
  onAddHoliday?: () => void;
}) {
  if (isEmpty && onAddHoliday) {
    return (
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          width: '100%',
          maxWidth: '680px',
          minHeight: TABLE_VIEWPORT_MIN_HEIGHT,
          boxSizing: 'border-box',
        }}
      >
        <TableEmptyOverlay onAddHoliday={onAddHoliday} />
        <div
          style={{
            minHeight: TABLE_VIEWPORT_MIN_HEIGHT,
            overflowX: 'auto',
            overflowY: 'hidden',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          <div style={{ width: TABLE_INNER_MIN_WIDTH, flexShrink: 0 }}>{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', maxWidth: '680px' }}>
      <div
        style={{
          overflowX: 'auto',
          overflowY: 'hidden',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <div style={{ width: TABLE_INNER_MIN_WIDTH, flexShrink: 0 }}>{children}</div>
      </div>
    </div>
  );
}

interface HolidayRuleEditTableProps {
  holidays: HolidayRuleTableRow[];
  onAddHoliday: () => void;
  onEditHoliday: (holiday: HolidayRuleTableRow) => void;
  onDeleteHoliday: (holidayId: string) => void;
}

export function HolidayRuleEditTable({
  holidays,
  onAddHoliday,
  onEditHoliday,
  onDeleteHoliday,
}: HolidayRuleEditTableProps) {
  if (holidays.length === 0) {
    return (
      <TableScrollShell isEmpty onAddHoliday={onAddHoliday}>
        <TableHeaderRow />
        <TableEmptyBodySpacer />
      </TableScrollShell>
    );
  }

  return (
    <TableScrollShell>
      <TableHeaderRow />

      {holidays.map((holiday) => {
        const displayContentLines = getHolidayRuleContentDisplayLines(holiday);

        return (
        <div
          key={holiday.id}
          className="group flex hover:bg-gray-50"
          style={{ alignItems: 'stretch' }}
        >
          <div
            style={{
              ...stickyLeftStyle,
              width: COL_NAME_WIDTH,
              maxWidth: COL_NAME_WIDTH,
              flexShrink: 0,
              minHeight: '48px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'flex-start',
              borderBottom: '1px solid #E5E7EB',
              boxSizing: 'border-box',
            }}
            className="group-hover:bg-gray-50"
          >
            <span
              className="text-sm text-gray-900"
              style={{
                width: '100%',
                minWidth: 0,
                whiteSpace: 'normal',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                lineHeight: '22px',
              }}
            >
              {holiday.name}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              minWidth: MIDDLE_MIN_WIDTH,
              borderBottom: '1px solid #E5E7EB',
            }}
            className="group-hover:bg-gray-50"
          >
            <div
              style={{
                width: COL_CONTENT_WIDTH,
                minHeight: '48px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  width: '100%',
                }}
              >
                {displayContentLines.map((line, lineIndex) => (
                  <div
                    key={`${holiday.id}-content-${lineIndex}`}
                    style={{
                      fontSize: '14px',
                      color: '#333333',
                      lineHeight: '22px',
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
                      overflowWrap: 'break-word',
                      minHeight: '22px',
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
            <div
              style={{
                width: COL_UPDATER_WIDTH,
                minHeight: '48px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <span className="text-sm text-gray-900">{holiday.updater}</span>
            </div>
            <div
              style={{
                width: COL_UPDATE_TIME_WIDTH,
                minHeight: '48px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <span className="text-sm text-gray-600" style={{ whiteSpace: 'nowrap' }}>
                {holiday.updateTime}
              </span>
            </div>
          </div>

          <div
            style={{
              ...stickyRightStyle,
              width: COL_ACTION_WIDTH,
              flexShrink: 0,
              minHeight: '48px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              borderBottom: '1px solid #E5E7EB',
            }}
            className="group-hover:bg-gray-50"
          >
            <div className="flex gap-3">
              <button
                type="button"
                className="text-sm text-blue-600 hover:text-blue-700 whitespace-nowrap"
                onClick={() => onEditHoliday(holiday)}
              >
                编辑
              </button>
              <button
                type="button"
                className="text-sm text-blue-600 hover:text-blue-700 whitespace-nowrap"
                onClick={() => onDeleteHoliday(holiday.id)}
              >
                删除
              </button>
            </div>
          </div>
        </div>
        );
      })}
    </TableScrollShell>
  );
}
