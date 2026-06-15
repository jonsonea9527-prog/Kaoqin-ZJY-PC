import { ALL_VACATION_PERMISSION_IDS } from "./vacationPermissionCatalog";

export interface VacationPermissionRecord {
  id: string;
  name: string;
  members: string[];
  departments: string[];
  scope: string;
  permissions: string[];
  permissionCount: number;
}

/** 本地演示：当前登录用户姓名（与「本地权限测试」成员一致时生效对应权限） */
export const DEFAULT_VACATION_CURRENT_USER = "本地权限";

export const DEFAULT_VACATION_PERMISSIONS: VacationPermissionRecord[] = [
  {
    id: "local-permission-test",
    name: "本地权限测试",
    members: ["本地权限"],
    departments: [],
    scope: "全公司",
    permissions: [...ALL_VACATION_PERMISSION_IDS],
    permissionCount: ALL_VACATION_PERMISSION_IDS.length,
  },
  {
    id: "1",
    name: "请假审批设置：请假审批设置",
    members: ["赵佳宇"],
    departments: [],
    scope: "全公司",
    permissions: ["假期余额：查询假期余额", "假期统计报表查询假期统计报表", "导出假期统计报表"],
    permissionCount: 6,
  },
  {
    id: "2",
    name: "测试权限",
    members: ["英俊"],
    departments: [],
    scope: "所在部门及下级部门",
    permissions: [],
    permissionCount: 7,
  },
  {
    id: "3",
    name: "测试上游可选共享角色人员",
    members: ["梁康", "窦飘飘", "周巍巍", "樊蓉", "李琴", "陈佩星", "等7个人"],
    departments: [],
    scope: "全公司",
    permissions: [
      "假期规则：查询假期规则",
      "新增假期规则",
      "编辑假期规则",
      "删除假期规则",
      "查询假期城市配额",
      "新增假期城市配额",
      "编辑假期城市配额",
      "删除假期城市配额",
      "假期余额：查询假期余额",
      "导入假期余额",
      "导出假期余额",
      "修改假期余额",
      "假期统计报表：查询假期统计报表",
      "导出假期统计报表",
    ],
    permissionCount: 7,
  },
  {
    id: "4",
    name: "管理",
    members: ["梁康", "窦飘飘", "周巍巍", "樊蓉", "李琴", "陈佩星", "等7个人"],
    departments: [],
    scope: "全公司",
    permissions: ["假期统计报表：查询假期统计报表", "导出假期统计报表"],
    permissionCount: 7,
  },
  {
    id: "5",
    name: "测试",
    members: ["王迟", "黄玲玲", "陈佩星", "孙", "左昊", "陈程程", "等17个人"],
    departments: [],
    scope: "全公司",
    permissions: ["假期统报表：查询假期统计报表", "导出假期统计报表"],
    permissionCount: 7,
  },
];

const STORAGE_KEY = "vacation_permission_records_v1";

function clonePermissionRecords(
  records: VacationPermissionRecord[],
): VacationPermissionRecord[] {
  return records.map((record) => ({
    ...record,
    members: [...record.members],
    departments: [...record.departments],
    permissions: [...record.permissions],
  }));
}

/** 同一次页面访问内的权限缓存（Provider 卸载重挂时保留；整页刷新后 JS 重载会清空） */
let sessionPermissionCache: VacationPermissionRecord[] | null = null;

/** 返回默认权限列表副本（避免会话内修改污染默认值） */
export function getDefaultVacationPermissions(): VacationPermissionRecord[] {
  return clonePermissionRecords(DEFAULT_VACATION_PERMISSIONS);
}

/** 读取当前页面访问内的权限（切换子菜单不丢；F5 刷新后恢复默认） */
export function loadSessionPermissions(): VacationPermissionRecord[] {
  if (sessionPermissionCache) {
    return clonePermissionRecords(sessionPermissionCache);
  }
  return getDefaultVacationPermissions();
}

/** 保存权限到当前页面访问内的缓存 */
export function saveSessionPermissions(records: VacationPermissionRecord[]) {
  sessionPermissionCache = clonePermissionRecords(records);
}

/** 清除演示用 localStorage 旧数据 */
export function clearStoredPermissions() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function migratePermissionRecords(
  records: VacationPermissionRecord[],
): VacationPermissionRecord[] {
  return records.map((record) =>
    record.id === "local-permission-test"
      ? { ...record, scope: "全公司", departments: [] }
      : record,
  );
}

export function loadStoredPermissions(): VacationPermissionRecord[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return migratePermissionRecords(JSON.parse(raw) as VacationPermissionRecord[]);
  } catch {
    return null;
  }
}

export function saveStoredPermissions(records: VacationPermissionRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    /* ignore */
  }
}
