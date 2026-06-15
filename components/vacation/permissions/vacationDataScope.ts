import type { VacationPermissionRecord } from "./vacationPermissionDefaults";
import { DEFAULT_VACATION_CURRENT_USER } from "./vacationPermissionDefaults";

export type VacationDataScopeMode = "all" | "dept_tree" | "specified";

export type VacationDataScopePageId =
  | "leave-rules"
  | "city-quota"
  | "leave-balance"
  | "leave-statistics"
  | "leave-record"
  | "permission-settings"
  | "system-log";

/** 行级数据权限：展示且可操作 / 展示不可操作 / 不展示 */
export type DataScopeRowMode = "show" | "show_readonly" | "hide";

export interface VacationDataScopeConfig {
  mode: VacationDataScopeMode;
  /** 指定部门名称列表，或「所在部门」时的根部门 */
  departments: string[];
  userDepartment: string;
}

/** 演示：当前用户所在部门（所在部门及下级部门） */
export const DEFAULT_USER_DEPARTMENT = "技术部";

/** 部门及其下级（演示用，便于匹配列表中的所属部门） */
export const DEPARTMENT_WITH_CHILDREN: Record<string, string[]> = {
  技术部: ["技术部", "技术开发部", "信息技术中心"],
  产品部: ["产品部", "产品技术部"],
  市场部: ["市场部"],
  人力资源部: ["人力资源部", "人力资源中心", "员工关系部"],
  佳宇司: ["佳宇司"],
  行政管理部门: ["行政管理部门"],
  运营管理部门: ["运营管理部门"],
  餐饮部: ["餐饮部"],
  财务部: ["财务部"],
  财务管理中心: ["财务管理中心", "资金部", "会计部", "审计部"],
  人力资源中心: ["人力资源中心", "招聘部", "培训部"],
  测试部: ["测试部"],
  总裁办: ["总裁办"],
  总裁: ["总裁"],
  董事长: ["董事长"],
};

/** 演示：人员姓名 → 所属部门（成员选择器过滤） */
export const MEMBER_DEPARTMENT_MAP: Record<string, string> = {
  本地权限: "技术部",
  赵佳宇: "佳宇司",
  英俊: "测试部",
  刘露露: "产品部",
  潘姗姗: "测试部",
  黄玲玲: "测试部",
  孙成: "产品部",
  何亚宁: "员工关系部",
  王小明: "技术部",
  李华: "产品部",
  张伟: "市场部",
  刘芳: "人力资源部",
};

export function resolveDataScope(
  permissions: VacationPermissionRecord[],
  currentUserName: string,
): VacationDataScopeConfig | null {
  const matched = permissions.filter((r) =>
    r.members.some((m) => m === currentUserName),
  );
  if (matched.length === 0) return null;

  if (matched.some((r) => r.scope === "全公司")) {
    return { mode: "all", departments: [], userDepartment: DEFAULT_USER_DEPARTMENT };
  }

  const deptSet = new Set<string>();
  let useDeptTree = false;

  matched.forEach((r) => {
    if (r.scope === "所在部门及下级部门") {
      useDeptTree = true;
    }
    if (r.scope === "指定部门") {
      r.departments.forEach((d) => deptSet.add(d));
    }
  });

  if (useDeptTree && deptSet.size === 0) {
    return {
      mode: "dept_tree",
      departments: [],
      userDepartment: DEFAULT_USER_DEPARTMENT,
    };
  }

  if (deptSet.size > 0) {
    return {
      mode: "specified",
      departments: Array.from(deptSet),
      userDepartment: DEFAULT_USER_DEPARTMENT,
    };
  }

  return { mode: "all", departments: [], userDepartment: DEFAULT_USER_DEPARTMENT };
}

export function getManagedDepartmentSet(
  config: VacationDataScopeConfig | null,
): Set<string> | null {
  if (!config || config.mode === "all") return null;

  const set = new Set<string>();
  const bases =
    config.mode === "dept_tree"
      ? [config.userDepartment || DEFAULT_USER_DEPARTMENT]
      : config.departments;

  bases.forEach((base) => {
    const expanded = DEPARTMENT_WITH_CHILDREN[base] ?? [base];
    expanded.forEach((d) => set.add(d));
  });
  return set;
}

export function getManagedDepartmentList(
  config: VacationDataScopeConfig | null,
): string[] | null {
  const set = getManagedDepartmentSet(config);
  if (!set) return null;
  return Array.from(set);
}

/** 判断数据所属部门是否在管理范围内 */
export function departmentInScope(
  dataDepartment: string | undefined | null,
  config: VacationDataScopeConfig | null,
): boolean {
  if (!config || config.mode === "all") return true;
  if (!dataDepartment || !dataDepartment.trim()) return true;

  const managed = getManagedDepartmentSet(config);
  if (!managed) return true;

  const parts = dataDepartment
    .split(/[、,，]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return parts.some((part) =>
    [...managed].some((m) => part === m || part.includes(m) || m.includes(part)),
  );
}

export function getDataScopeRowMode(
  page: VacationDataScopePageId,
  department: string | undefined | null,
  config: VacationDataScopeConfig | null,
): DataScopeRowMode {
  if (!config || config.mode === "all") return "show";
  if (page === "city-quota" || page === "system-log") return "show";

  const inScope = departmentInScope(department, config);

  switch (page) {
    case "leave-rules":
    case "permission-settings":
      return inScope ? "show" : "show_readonly";
    case "leave-balance":
    case "leave-statistics":
    case "leave-record":
      return inScope ? "show" : "hide";
    default:
      return "show";
  }
}

/** 权限配置行是否在管理范围内（用于权限设置列表） */
export function isPermissionRecordInDataScope(
  record: VacationPermissionRecord,
  config: VacationDataScopeConfig | null,
): boolean {
  if (!config || config.mode === "all") return true;
  if (record.scope === "指定部门" && record.departments.length > 0) {
    return record.departments.some((d) => departmentInScope(d, config));
  }
  if (record.scope === "所在部门及下级部门") {
    return departmentInScope(config.userDepartment, config);
  }
  // 全公司或其它：对非全公司数据范围的用户视为范围外（仅展示）
  return false;
}

export function isMemberInDataScope(
  memberName: string,
  config: VacationDataScopeConfig | null,
): boolean {
  if (!config || config.mode === "all") return true;
  const dept = MEMBER_DEPARTMENT_MAP[memberName];
  if (!dept) return true;
  return departmentInScope(dept, config);
}
