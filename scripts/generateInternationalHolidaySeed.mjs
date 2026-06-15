/**
 * 从 TSV 生成 internationalHolidayRulesSeedData.ts
 * 用法: node scripts/generateInternationalHolidaySeed.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tsvPath = path.join(__dirname, '_intl_holidays_raw.tsv');
const outPath = path.join(
  __dirname,
  '../components/attendance/rules/internationalHolidayRulesSeedData.ts'
);

const raw = fs.readFileSync(tsvPath, 'utf8');
const lines = raw.trim().split(/\r?\n/).slice(1);

const byRule = new Map();
for (const line of lines) {
  const idx = line.indexOf('\t');
  if (idx === -1) continue;
  const rest = line.slice(idx + 1);
  const idx2 = rest.lastIndexOf('\t');
  if (idx2 === -1) continue;
  const ruleName = line.slice(0, idx).trim();
  const holidayName = rest.slice(0, idx2).trim();
  const dateRange = rest.slice(idx2 + 1).trim();
  if (!ruleName || !holidayName || !dateRange) continue;

  if (!byRule.has(ruleName)) byRule.set(ruleName, []);
  const list = byRule.get(ruleName);
  const dedupeKey = `${holidayName}\t${dateRange}`;
  if (!list.some((h) => h.dedupeKey === dedupeKey)) {
    list.push({ holidayName, dateRange, dedupeKey });
  }
}

const ruleNames = [...byRule.keys()];
const rowsForTs = ruleNames.flatMap((ruleName) =>
  byRule.get(ruleName).map((h) => [ruleName, h.holidayName, h.dateRange])
);

const escape = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const rowsLiteral = rowsForTs
  .map(([a, b, c]) => `  ['${escape(a)}', '${escape(b)}', '${escape(c)}'],`)
  .join('\n');

const fileContent = `/* eslint-disable max-lines */
/** 国家/地区节假日预置数据（2026），由 scripts/generateInternationalHolidaySeed.mjs 生成 */
import type { RuleHolidaysData } from './EditHolidayCalendarRuleSheet';
import { EMPTY_HOLIDAYS_DATA } from './EditHolidayCalendarRuleSheet';

export interface HolidayCalendarRuleListItem {
  id: number;
  name: string;
  isDefault: boolean;
  /** 系统预置规则：仅可查看、复制，不可编辑、删除 */
  isReadOnly?: boolean;
  scope: string;
  updateTime: string;
}

type RawRow = readonly [ruleName: string, holidayName: string, dateRange: string];

const INTERNATIONAL_HOLIDAY_RAW_ROWS: RawRow[] = [
${rowsLiteral}
];

function parseDateRange(dateRange: string): { startDate: string; endDate: string; year: number } {
  const [startDate, endDate] = dateRange.split('~').map((s) => s.trim());
  const year = Number(startDate.slice(0, 4));
  return { startDate, endDate, year };
}

function buildHolidayRecord(
  ruleName: string,
  holidayName: string,
  dateRange: string,
  index: number
) {
  const { startDate, endDate } = parseDateRange(dateRange);
  const type = '节假日';
  const content = \`\${type}:\${startDate} ~ \${endDate}\`;
  return {
    id: \`\${ruleName}-\${index}\`,
    name: holidayName,
    content,
    updater: '',
    updateTime: '',
    ruleLines: [{ id: '1', type, startDate, endDate }],
  };
}

/** TSV 短名称 → 列表展示名称（与产品稿一致） */
const INTERNATIONAL_RULE_NAME_ALIASES: Record<string, string> = {
  '加拿大/英属哥伦比亚': '加拿大/不列颠哥伦比亚',
};

/** 展示名使用「法定节假日」后缀的规则（TSV 键） */
const INTERNATIONAL_STATUTORY_RULE_KEYS = new Set(['日本', '中国香港']);

export function formatInternationalRuleDisplayName(rawRuleName: string): string {
  if (rawRuleName.endsWith('节假日') || rawRuleName.endsWith('法定节假日')) {
    return rawRuleName;
  }
  const displayBase = INTERNATIONAL_RULE_NAME_ALIASES[rawRuleName] ?? rawRuleName;
  if (INTERNATIONAL_STATUTORY_RULE_KEYS.has(rawRuleName)) {
    return \`\${displayBase}法定节假日\`;
  }
  return \`\${displayBase}节假日\`;
}

export function buildInternationalHolidayRulesSeed(): {
  rules: HolidayCalendarRuleListItem[];
  holidaysMap: Record<number, RuleHolidaysData>;
} {
  const grouped = new Map<string, RawRow[]>();
  for (const row of INTERNATIONAL_HOLIDAY_RAW_ROWS) {
    const [ruleName] = row;
    if (!grouped.has(ruleName)) grouped.set(ruleName, []);
    grouped.get(ruleName).push(row);
  }

  const rules: HolidayCalendarRuleListItem[] = [];
  const holidaysMap: Record<number, RuleHolidaysData> = {};
  let id = 1000;

  for (const ruleName of grouped.keys()) {
    const rows = grouped.get(ruleName)!;
    rules.push({
      id,
      name: formatInternationalRuleDisplayName(ruleName),
      isDefault: false,
      isReadOnly: true,
      scope: '未使用',
      updateTime: '',
    });

    const data: RuleHolidaysData = {
      ...EMPTY_HOLIDAYS_DATA,
      2025: [],
      2026: [],
      2027: [],
    };

    rows.forEach(([_, holidayName, dateRange], index) => {
      const { year } = parseDateRange(dateRange);
      const holiday = buildHolidayRecord(ruleName, holidayName, dateRange, index);
      if (!data[year]) data[year] = [];
      data[year].push(holiday);
    });

    holidaysMap[id] = data;
    id += 1;
  }

  return { rules, holidaysMap };
}

export const INTERNATIONAL_HOLIDAY_RULE_COUNT = ${ruleNames.length};
export const INTERNATIONAL_HOLIDAY_ROW_COUNT = ${rowsForTs.length};
`;

fs.writeFileSync(outPath, fileContent, 'utf8');
console.log(`Wrote ${outPath}`);
console.log(`Rules: ${ruleNames.length}, Holidays: ${rowsForTs.length}`);
