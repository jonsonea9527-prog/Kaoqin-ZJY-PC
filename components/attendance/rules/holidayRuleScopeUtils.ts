export type HolidayRuleScopeType = '考勤组' | '负责人';

export interface HolidayRuleScopeSettings {
  scopeType: HolidayRuleScopeType;
  attendanceGroups: Array<{ id: string; name: string }>;
  managers: Array<{ id: string; name: string }>;
}

const DEFAULT_MANAGERS: HolidayRuleScopeSettings['managers'] = [
  { id: '1', name: '赵佳宇' },
];

/** 列表「应用范围」列展示文案 */
export function formatHolidayRuleScopeText(
  scopeType: HolidayRuleScopeType,
  attendanceGroups: Array<{ name: string }>
): string {
  if (scopeType === '负责人') return '全公司';
  if (attendanceGroups.length === 0) return '未使用';
  return attendanceGroups.map((group) => group.name).join('、');
}

/** 侧边栏头部简短展示 */
export function formatHolidayRuleScopeHeaderText(
  scopeType: HolidayRuleScopeType,
  attendanceGroups: Array<{ name: string }>
): string {
  if (scopeType === '负责人') return '全公司';
  if (attendanceGroups.length === 0) return '未使用';
  if (attendanceGroups.length === 1) {
    const name = attendanceGroups[0].name;
    return name.length > 5 ? `${name.slice(0, 5)}` : name;
  }
  const first = attendanceGroups[0].name;
  const short = first.length > 5 ? first.slice(0, 5) : first;
  return `${short}等${attendanceGroups.length}个考勤组`;
}

/** 从已保存的 scope 文案反推表单初始值（无持久化配置时） */
export function parseHolidayRuleScopeFromText(scope: string): HolidayRuleScopeSettings {
  if (scope === '全公司' || scope === '全公司（设置了其他规则的除外）') {
    return {
      scopeType: '负责人',
      attendanceGroups: [],
      managers: DEFAULT_MANAGERS,
    };
  }
  if (scope === '未使用' || !scope.trim()) {
    return {
      scopeType: '考勤组',
      attendanceGroups: [],
      managers: DEFAULT_MANAGERS,
    };
  }
  const names = scope.split('、').map((part) => part.trim()).filter(Boolean);
  return {
    scopeType: '考勤组',
    attendanceGroups: names.map((name, index) => ({
      id: `scope-group-${index}`,
      name,
    })),
    managers: DEFAULT_MANAGERS,
  };
}
