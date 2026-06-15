import { ChevronLeft, ChevronRight, Edit } from 'lucide-react';
import { DrawerSidebar } from '../../schedule-enhanced/shared/DrawerSidebar';
import { useEffect, useState, useMemo, type CSSProperties } from 'react';
import { EditHolidayDialog } from './EditHolidayDialog';
import { getMainlandChinaStatutoryHolidays } from './mainlandChinaStatutoryHolidaysData';
import type { RuleHolidaysData } from './EditHolidayCalendarRuleSheet';
import { parseRuleContentLines } from './HolidayRuleEditTable';
import emptyStateImage from '/assets/empty-state-box.png';
import {
  HolidayRuleListPagination,
  HOLIDAY_RULE_LIST_PAGE_SIZE,
} from './HolidayRuleListPagination';
import { EditHolidayRuleSettingsDialog } from './EditHolidayRuleSettingsDialog';
import {
  formatHolidayRuleScopeHeaderText,
  parseHolidayRuleScopeFromText,
  type HolidayRuleScopeSettings,
} from './holidayRuleScopeUtils';

const TABLE_VIEWPORT_WIDTH = 665;
const COL_NAME_WIDTH = 160;
const COL_ACTION_WIDTH = 100;
const COL_CONTENT_WIDTH = 360;
const COL_UPDATER_WIDTH = 100;
const COL_UPDATE_TIME_WIDTH = 120;
const MIDDLE_MIN_WIDTH = COL_CONTENT_WIDTH + COL_UPDATER_WIDTH + COL_UPDATE_TIME_WIDTH;
const TABLE_INNER_MIN_WIDTH = COL_NAME_WIDTH + MIDDLE_MIN_WIDTH + COL_ACTION_WIDTH;
const VIEW_TABLE_HEADER_HEIGHT = 48;
const VIEW_EMPTY_BODY_MIN_HEIGHT = 280;
const VIEW_TABLE_VIEWPORT_MIN_HEIGHT = VIEW_TABLE_HEADER_HEIGHT + VIEW_EMPTY_BODY_MIN_HEIGHT;

const viewHeaderCellStyle: CSSProperties = {
  height: '48px',
  padding: '0 12px',
  display: 'flex',
  alignItems: 'center',
  fontSize: '14px',
  color: '#858E99',
  backgroundColor: '#F1F2F3',
  borderBottom: '1px solid #E9E9E9',
  flexShrink: 0,
};

const viewStickyLeftStyle: CSSProperties = {
  position: 'sticky',
  left: 0,
  zIndex: 2,
  backgroundColor: '#FFFFFF',
  boxShadow: '2px 0 4px rgba(0, 0, 0, 0.08)',
};

const viewStickyRightStyle: CSSProperties = {
  position: 'sticky',
  right: 0,
  zIndex: 2,
  backgroundColor: '#FFFFFF',
  boxShadow: '-2px 0 4px rgba(0, 0, 0, 0.08)',
};

interface ViewHolidayRuleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rule?: {
    id?: number;
    name: string;
    scope: string;
    isReadOnly?: boolean;
  };
  /** 预置国家/地区规则：应用范围可编辑 */
  scopeEditable?: boolean;
  initialScopeSettings?: HolidayRuleScopeSettings;
  onScopeChange?: (settings: HolidayRuleScopeSettings) => void;
  initialYear?: number;
  holidaysData?: Array<{
    name: string;
    content: string[];
    updater: string;
    updateTime: string;
    ruleLines: Array<{
      id: string;
      type: string;
      startDate: string;
      endDate: string;
    }>;
  }>;
  onSave?: (holidayName: string, data: any) => void;
  /** 为 true 时优先使用中国大陆法定节假日数据 */
  useStatutoryHolidays?: boolean;
  ruleHolidaysData?: RuleHolidaysData;
}

export function ViewHolidayRuleSheet({
  open,
  onOpenChange,
  rule,
  initialYear,
  holidaysData,
  onSave,
  useStatutoryHolidays = true,
  ruleHolidaysData,
  scopeEditable = false,
  initialScopeSettings,
  onScopeChange,
}: ViewHolidayRuleSheetProps) {
  const [year, setYear] = useState(initialYear ?? 2026);
  const [holidayListPage, setHolidayListPage] = useState(1);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<any>(null);
  const [showScopeSettingsDialog, setShowScopeSettingsDialog] = useState(false);
  const [scopeSettings, setScopeSettings] = useState<HolidayRuleScopeSettings>(() =>
    initialScopeSettings ?? parseHolidayRuleScopeFromText(rule?.scope ?? '未使用')
  );

  useEffect(() => {
    if (!open) return;
    setYear(initialYear ?? 2026);
    setScopeSettings(
      initialScopeSettings ?? parseHolidayRuleScopeFromText(rule?.scope ?? '未使用')
    );
  }, [open, initialYear, rule?.id, rule?.scope]);

  const getHolidaysByYear = (targetYear: number) => {
    if (useStatutoryHolidays) {
      const statutory = getMainlandChinaStatutoryHolidays(targetYear);
      if (statutory.length > 0) {
        return statutory;
      }
    }
    const yearRows = ruleHolidaysData?.[targetYear];
    if (yearRows?.length) {
      return yearRows.map((holiday) => ({
        name: holiday.name,
        content: parseRuleContentLines(holiday.content),
        updater: holiday.updater,
        updateTime: holiday.updateTime,
        ruleLines: holiday.ruleLines,
      }));
    }
    return holidaysData || [];
  };

  const holidays = getHolidaysByYear(year);

  useEffect(() => {
    setHolidayListPage(1);
  }, [year, rule?.id, open]);

  const pagedHolidays = useMemo(() => {
    const start = (holidayListPage - 1) * HOLIDAY_RULE_LIST_PAGE_SIZE;
    return holidays.slice(start, start + HOLIDAY_RULE_LIST_PAGE_SIZE);
  }, [holidays, holidayListPage]);

  const handlePrevYear = () => {
    if (year > 2025) {
      setYear(year - 1);
    }
  };

  const handleNextYear = () => {
    if (year < 2027) {
      setYear(year + 1);
    }
  };

  const handleEditHoliday = (holiday: any) => {
    setEditingHoliday(holiday);
    setShowEditDialog(true);
  };

  return (
    <DrawerSidebar
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title={rule?.name || '中国大陆法定节假日'}
      width="720px"
    >
      <div style={{ padding: '20px 20px 0' }}>
        {/* 顶部操作栏 */}
        <div className="flex items-center justify-between" style={{ marginBottom: '16px' }}>
          {/* 左侧：年份选择 */}
          <div 
            className="flex items-center gap-2 bg-white rounded"
            style={{ 
              width: '112px', 
              height: '28px',
              padding: '0 8px'
            }}
          >
            <span 
              role="img" 
              tabIndex={-1} 
              onClick={handlePrevYear}
              className="cursor-pointer hover:opacity-70"
              style={{ 
                display: 'flex', 
                alignItems: 'center',
                opacity: year <= 2025 ? 0.3 : 1,
                pointerEvents: year <= 2025 ? 'none' : 'auto'
              }}
            >
              <svg className="dt__icon" viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" aria-hidden="true">
                <path d="M692.352 120.043a42.667 42.667 0 00-57.515-4.139l-2.773 2.41-367.595 347.009a64 64 0 00-2.602 90.453l2.581 2.603 367.573 347.306a42.667 42.667 0 0061.184-59.392l-2.56-2.645-351.168-331.797 351.147-331.499a42.667 42.667 0 004.139-57.515l-2.411-2.773z"></path>
              </svg>
            </span>
            <div className="text-sm font-bold text-gray-900 flex-1 text-center whitespace-nowrap">{year} 年</div>
            <span 
              role="img" 
              tabIndex={-1} 
              onClick={handleNextYear}
              className="cursor-pointer hover:opacity-70"
              style={{ 
                display: 'flex', 
                alignItems: 'center',
                opacity: year >= 2027 ? 0.3 : 1,
                pointerEvents: year >= 2027 ? 'none' : 'auto'
              }}
            >
              <svg className="dt__icon" viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" aria-hidden="true">
                <path d="M327.765 116.373a48 48 0 0165.024-4.416l2.838 2.475L763.2 461.44a69.333 69.333 0 012.816 98.005l-2.795 2.795-367.573 347.307a48 48 0 01-68.565-67.094l2.624-2.666 347.05-327.936-347.05-327.616a48 48 0 01-4.416-65.024l2.474-2.838z"></path>
              </svg>
            </span>
          </div>

          {/* 右侧：应用范围 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">应用范围：</span>
            <span className="text-sm text-gray-900">
              {scopeEditable
                ? formatHolidayRuleScopeHeaderText(
                    scopeSettings.scopeType,
                    scopeSettings.attendanceGroups
                  )
                : rule?.scope || '全公司（设置了其他规则的除外）'}
            </span>
            {scopeEditable && (
              <button
                type="button"
                className="p-1 hover:bg-gray-100 rounded"
                style={{ flexShrink: 0 }}
                onClick={() => setShowScopeSettingsDialog(true)}
                aria-label="编辑应用范围"
              >
                <Edit className="w-4 h-4 text-blue-600" />
              </button>
            )}
          </div>
        </div>

        {/* 表格区域 - 空状态固定浮于可视区正中，表头随横向滚动 */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            width: `${TABLE_VIEWPORT_WIDTH}px`,
            minHeight: holidays.length === 0 ? VIEW_TABLE_VIEWPORT_MIN_HEIGHT : undefined,
            boxSizing: 'border-box',
          }}
        >
          {holidays.length === 0 && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: VIEW_TABLE_HEADER_HEIGHT,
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
                <div className="text-sm text-gray-500">暂无任何节假日</div>
              </div>
            </div>
          )}
          <div
            style={{
              overflowX: 'auto',
              overflowY: 'hidden',
              minHeight: holidays.length === 0 ? VIEW_TABLE_VIEWPORT_MIN_HEIGHT : undefined,
            }}
          >
            <div style={{ width: TABLE_INNER_MIN_WIDTH, flexShrink: 0 }}>
              {/* 表头 */}
              <div style={{ display: 'flex' }}>
                <div
                  style={{
                    ...viewStickyLeftStyle,
                    ...viewHeaderCellStyle,
                    width: COL_NAME_WIDTH,
                    zIndex: 3,
                    backgroundColor: '#F1F2F3',
                  }}
                >
                  名称
                </div>
                <div style={{ display: 'flex', minWidth: MIDDLE_MIN_WIDTH }}>
                  <div style={{ ...viewHeaderCellStyle, width: COL_CONTENT_WIDTH }}>规则内容</div>
                  <div style={{ ...viewHeaderCellStyle, width: COL_UPDATER_WIDTH }}>更新人</div>
                  <div style={{ ...viewHeaderCellStyle, width: COL_UPDATE_TIME_WIDTH }}>更新时间</div>
                </div>
                <div
                  style={{
                    ...viewStickyRightStyle,
                    ...viewHeaderCellStyle,
                    width: COL_ACTION_WIDTH,
                    zIndex: 3,
                    backgroundColor: '#F1F2F3',
                  }}
                >
                  操作
                </div>
              </div>

              {holidays.length === 0 ? (
                <div
                  style={{
                    width: TABLE_INNER_MIN_WIDTH,
                    minHeight: VIEW_EMPTY_BODY_MIN_HEIGHT,
                    borderBottom: '1px solid #E9E9E9',
                    flexShrink: 0,
                  }}
                />
              ) : (
                pagedHolidays.map((holiday, index) => (
                  <div
                    key={index}
                    className="group flex"
                    style={{ alignItems: 'stretch', borderBottom: '1px solid #E9E9E9' }}
                  >
                    <div
                      style={{
                        ...viewStickyLeftStyle,
                        width: COL_NAME_WIDTH,
                        flexShrink: 0,
                        minHeight: '48px',
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        fontSize: '14px',
                        color: '#171A1D',
                      }}
                      className="group-hover:bg-[#F5F7FA]"
                    >
                      {holiday.name}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        minWidth: MIDDLE_MIN_WIDTH,
                      }}
                      className="group-hover:bg-[#F5F7FA]"
                    >
                      <div
                        style={{
                          width: COL_CONTENT_WIDTH,
                          flexShrink: 0,
                          padding: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                        }}
                      >
                        {holiday.content.map((line, i) => (
                          <div
                            key={i}
                            style={{
                              fontSize: '14px',
                              color: '#171A1D',
                              lineHeight: '22px',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {line}
                          </div>
                        ))}
                      </div>
                      <div
                        style={{
                          width: COL_UPDATER_WIDTH,
                          flexShrink: 0,
                          padding: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          fontSize: '14px',
                          color: '#171A1D',
                        }}
                      >
                        {holiday.updater}
                      </div>
                      <div
                        style={{
                          width: COL_UPDATE_TIME_WIDTH,
                          flexShrink: 0,
                          padding: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          fontSize: '14px',
                          color: '#171A1D',
                        }}
                      >
                        {holiday.updateTime}
                      </div>
                    </div>

                    <div
                      style={{
                        ...viewStickyRightStyle,
                        width: COL_ACTION_WIDTH,
                        flexShrink: 0,
                        minHeight: '48px',
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                      }}
                      className="group-hover:bg-[#F5F7FA]"
                    >
                      <button
                        type="button"
                        style={{
                          fontSize: '14px',
                          color: '#0089FF',
                          cursor: 'pointer',
                          border: 'none',
                          background: 'none',
                          padding: 0,
                        }}
                        onClick={() => handleEditHoliday(holiday)}
                      >
                        查看
                      </button>
                      <button
                        type="button"
                        style={{
                          fontSize: '14px',
                          color: '#D9D9D9',
                          cursor: 'not-allowed',
                          border: 'none',
                          background: 'none',
                          padding: 0,
                        }}
                        disabled
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {holidays.length > 0 && (
          <HolidayRuleListPagination
            total={holidays.length}
            currentPage={holidayListPage}
            onPageChange={setHolidayListPage}
            className="mt-4"
          />
        )}
      </div>
      <EditHolidayRuleSettingsDialog
        open={showScopeSettingsDialog}
        onOpenChange={setShowScopeSettingsDialog}
        rule={
          rule
            ? { name: rule.name, scope: rule.scope, manager: '' }
            : undefined
        }
        scopeOnly
        initialScopeSettings={scopeSettings}
        onSave={(data) => {
          const nextSettings: HolidayRuleScopeSettings = {
            scopeType: data.scopeType,
            attendanceGroups: data.attendanceGroups,
            managers: data.managers,
          };
          setScopeSettings(nextSettings);
          onScopeChange?.(nextSettings);
        }}
      />

      <EditHolidayDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        variant="statutoryView"
        year={year}
        initialData={editingHoliday ? {
          name: editingHoliday.name,
          ruleLines: editingHoliday.ruleLines
        } : undefined}
        onSave={(data) => {
          if (onSave && editingHoliday) {
            onSave(editingHoliday.name, data);
          }
          setShowEditDialog(false);
        }}
      />
    </DrawerSidebar>
  );
}