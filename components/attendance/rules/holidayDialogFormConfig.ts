import type { CSSProperties } from 'react';

export interface HolidayRuleLine {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
}

/** 编辑节假日/休息日规则弹窗：500×387，padding 24px（含负责人） */
export const HOLIDAY_RULE_SETTINGS_MODAL_WIDTH = 500;
export const HOLIDAY_RULE_SETTINGS_MODAL_HEIGHT = 387;
/** 预置国家/地区规则：500×309，无负责人字段 */
export const HOLIDAY_RULE_SETTINGS_SCOPE_ONLY_HEIGHT = 309;
export const HOLIDAY_RULE_NAME_MAX_LENGTH = 50;
export const HOLIDAY_RULE_SETTINGS_SCOPE_SECOND_WIDTH = 322;

/** 浏览器设计稿：dtd-modal-content 580×310（1 条规则时），padding 24px，表单区 532px */
export const HOLIDAY_MODAL_WIDTH = 580;
/** 仅 1 条规则行时的弹窗高度 */
export const HOLIDAY_MODAL_MIN_HEIGHT = 310;
/** @deprecated 使用 HOLIDAY_MODAL_MIN_HEIGHT */
export const HOLIDAY_MODAL_HEIGHT = HOLIDAY_MODAL_MIN_HEIGHT;
/** 每增加一条规则行，弹窗高度增量（32px 行高 + 8px 行间距） */
export const HOLIDAY_RULE_ROW_STEP = 40;
export const HOLIDAY_MODAL_MAX_HEIGHT_VH = 90;
export const HOLIDAY_FORM_WIDTH = 532;
export const HOLIDAY_SELECT_WIDTH = 120;
/** ant-picker-range：276×32，padding 4px 11px */
export const HOLIDAY_DATE_RANGE_WIDTH = 276;
/** 弹窗内边距；按钮距下边框 = 24px（容器 padding-bottom） */
export const HOLIDAY_MODAL_PADDING = 24;
/** 表单末行与底部按钮间距 */
export const HOLIDAY_FOOTER_GAP = 24;
/** 规则行加号/减号图标颜色 */
export const HOLIDAY_RULE_ACTION_ICON_COLOR = '#8C8C8C';

export const holidayDateRangePickerProps = {
  width: `${HOLIDAY_DATE_RANGE_WIDTH}px`,
  height: '32px',
  padding: '4px 11px',
  borderRadius: '5px',
  startPlaceholder: '开始时间',
  endPlaceholder: '结束时间',
  rangeSeparator: '→',
  fontSize: '14px',
  flexShrink: 0,
  contentAlign: 'left' as const,
} as const;

/** 按规则条数计算弹窗目标高度 */
export function getHolidayModalHeight(ruleLineCount: number): number {
  const count = Math.max(1, ruleLineCount);
  return HOLIDAY_MODAL_MIN_HEIGHT + (count - 1) * HOLIDAY_RULE_ROW_STEP;
}

export function resolveHolidayModalSize(ruleLineCount: number) {
  const desiredHeight = getHolidayModalHeight(ruleLineCount);
  if (typeof window === 'undefined') {
    return { height: desiredHeight, formScrollable: false };
  }
  const maxHeight = (window.innerHeight * HOLIDAY_MODAL_MAX_HEIGHT_VH) / 100;
  const formScrollable = desiredHeight > maxHeight;
  return {
    height: Math.min(desiredHeight, maxHeight),
    formScrollable,
  };
}

export const holidayRequiredLabelStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  fontSize: '14px',
  color: '#000000',
  marginBottom: '8px',
};

export const holidayActionButtonStyle: CSSProperties = {
  width: '74px',
  height: '32px',
  padding: 0,
  borderRadius: '5px',
  fontSize: '14px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};

export const HOLIDAY_PRIMARY_BUTTON_BG = '#007FFF';
export const HOLIDAY_PRIMARY_BUTTON_BG_HOVER = '#0075EB';

export const holidayPrimaryButtonStyle: CSSProperties = {
  ...holidayActionButtonStyle,
  backgroundColor: HOLIDAY_PRIMARY_BUTTON_BG,
  color: '#FFFFFF',
};

/** 查看态主按钮（修改）置灰不可点 */
export const holidayActionButtonDisabledStyle: CSSProperties = {
  ...holidayPrimaryButtonStyle,
  opacity: 0.4,
  cursor: 'not-allowed',
};

export const holidaySelectFieldStyle: CSSProperties = {
  width: HOLIDAY_SELECT_WIDTH,
  height: '32px',
  padding: '0 11px',
  backgroundColor: '#FFFFFF',
  border: '1px solid #D9D9D9',
  borderRadius: '5px',
  fontSize: '14px',
  color: '#000000',
  cursor: 'pointer',
  flexShrink: 0,
  boxSizing: 'border-box',
};

export const holidayFormStyle: CSSProperties = {
  width: HOLIDAY_FORM_WIDTH,
  maxWidth: '100%',
  paddingBottom: '1px',
  boxSizing: 'border-box',
};

/** ant-input-affix-wrapper：450×32，padding 4px 11px */
export const HOLIDAY_NAME_INPUT_WIDTH = 450;

export const holidayNameInputStyle: CSSProperties = {
  width: HOLIDAY_NAME_INPUT_WIDTH,
  height: '32px',
  padding: '4px 11px',
  paddingRight: '56px',
  fontSize: '14px',
  backgroundColor: '#FFFFFF',
  border: '1px solid #D9D9D9',
  borderRadius: '5px',
  boxSizing: 'border-box',
  color: '#000000',
};

/** 500px 规则设置弹窗内规则名称输入（全宽） */
export const holidayRuleSettingsNameInputStyle: CSSProperties = {
  width: '100%',
  height: '32px',
  padding: '4px 11px',
  paddingRight: '56px',
  fontSize: '14px',
  backgroundColor: '#FFFFFF',
  border: '1px solid #D9D9D9',
  borderRadius: '5px',
  boxSizing: 'border-box',
  color: '#000000',
};

/** 预置规则：规则名称只读置灰（背景 #F5F5F5） */
export const holidayRuleSettingsNameInputDisabledStyle: CSSProperties = {
  ...holidayRuleSettingsNameInputStyle,
  backgroundColor: '#F5F5F5',
  color: 'rgba(0, 0, 0, 0.25)',
  cursor: 'not-allowed',
  opacity: 1,
};

export const holidayRuleSettingsSelectStyle: CSSProperties = {
  height: '32px',
  padding: '0 11px',
  backgroundColor: '#FFFFFF',
  border: '1px solid #D9D9D9',
  borderRadius: '5px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',
  fontSize: '14px',
  boxSizing: 'border-box',
};

export const holidayNameCounterStyle: CSSProperties = {
  position: 'absolute',
  right: '11px',
  top: '50%',
  transform: 'translateY(-50%)',
  fontSize: '14px',
  pointerEvents: 'none',
};

/** 与当前节假日列表名称判重（忽略首尾空格） */
export function validateHolidayNameDuplicate(
  name: string,
  existingNames: string[]
): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const isDuplicate = existingNames.some((existing) => existing.trim() === trimmed);
  if (isDuplicate) {
    return `节假日名称重复：${trimmed}`;
  }
  return null;
}

/** 与节假日规则列表名称判重（忽略首尾空格） */
export function isHolidayRuleNameDuplicate(
  name: string,
  existingNames: string[],
): boolean {
  const trimmed = name.trim();
  if (!trimmed) return false;
  return existingNames.some((existing) => existing.trim() === trimmed);
}

export function validateHolidayRuleLines(ruleLines: HolidayRuleLine[]): string | null {
  const partialLines = ruleLines.filter(
    (line) => (line.startDate && !line.endDate) || (!line.startDate && line.endDate)
  );
  if (partialLines.length > 0) {
    return '请完整填写所有日期范围';
  }
  return null;
}

export function getCompletedHolidayRuleLines(ruleLines: HolidayRuleLine[]) {
  return ruleLines.filter((line) => line.startDate && line.endDate);
}

/** 保存时：有完整日期行用完整行，否则保留表单行（便于再次编辑） */
export function resolveHolidayRuleLinesForSave(ruleLines: HolidayRuleLine[]): HolidayRuleLine[] {
  const completed = getCompletedHolidayRuleLines(ruleLines);
  return completed.length > 0 ? completed : ruleLines;
}

/** 未设置规则时侧边栏「规则内容」展示 */
export const HOLIDAY_EMPTY_RULE_CONTENT = '节假日: ~';

export type HolidayRuleContentSource = {
  content?: string;
  ruleLines?: Array<{ type: string; startDate: string; endDate: string }>;
};

/** 侧边栏「规则内容」列完整文案（保证非空） */
export function getHolidayRuleContentLabel(holiday: HolidayRuleContentSource): string {
  const trimmed = holiday.content?.trim();
  if (trimmed) return trimmed;
  const formatted = formatHolidayRuleContent(holiday.ruleLines);
  return formatted.trim() || HOLIDAY_EMPTY_RULE_CONTENT;
}

/** 侧边栏「规则内容」列多行展示 */
export function getHolidayRuleContentDisplayLines(holiday: HolidayRuleContentSource): string[] {
  const label = getHolidayRuleContentLabel(holiday);
  const lines = label.split(' / ').map((line) => line.trim()).filter(Boolean);
  return lines.length > 0 ? lines : [HOLIDAY_EMPTY_RULE_CONTENT];
}

/** 侧边栏「规则内容」列展示文案 */
export function formatHolidayRuleContent(
  ruleLines?: Array<{ type: string; startDate: string; endDate: string }> | null,
): string {
  const lines = ruleLines ?? [];
  const completed = getCompletedHolidayRuleLines(lines as HolidayRuleLine[]);
  if (completed.length === 0) {
    const type = lines[0]?.type || '节假日';
    return `${type}: ~`;
  }
  return completed
    .map((line) => {
      if (line.type === '调休日') {
        return `${line.type}:${line.startDate} 上班调整到 ${line.endDate}`;
      }
      return `${line.type}:${line.startDate} ~ ${line.endDate}`;
    })
    .join(' / ');
}

function parseHolidayDate(dateStr: string): number | null {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day).getTime();
}

function normalizeHolidayRange(startDate: string, endDate: string) {
  const start = parseHolidayDate(startDate);
  const end = parseHolidayDate(endDate);
  if (start === null || end === null) return null;
  return { start: Math.min(start, end), end: Math.max(start, end) };
}

function holidayRangesOverlap(
  a: { start: number; end: number },
  b: { start: number; end: number }
): boolean {
  return a.start <= b.end && b.start <= a.end;
}

/** 已填写的规则行之间日期范围不得重叠 */
export function validateHolidayRuleDateDuplicate(ruleLines: HolidayRuleLine[]): string | null {
  const ranges = getCompletedHolidayRuleLines(ruleLines)
    .map((line) => normalizeHolidayRange(line.startDate, line.endDate))
    .filter((range): range is { start: number; end: number } => range !== null);

  for (let i = 0; i < ranges.length; i++) {
    for (let j = i + 1; j < ranges.length; j++) {
      if (holidayRangesOverlap(ranges[i], ranges[j])) {
        return '节假日日期重复';
      }
    }
  }
  return null;
}
