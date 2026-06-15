/** 假期管理各子页面 ID（与 VacationMainModule PageType 子集一致） */
export type VacationPageId =
  | "leave-rules"
  | "city-quota-rules"
  | "employee-leave-balance"
  | "oa-approval"
  | "leave-statistics"
  | "leave-record-query"
  | "permission-settings"
  | "system-log";

/** 子页面入口对应的「查询」权限 ID */
export const VACATION_PAGE_QUERY_PERMISSION: Record<VacationPageId, string> = {
  "leave-rules": "query-leave-rules",
  "city-quota-rules": "query-city-quota",
  "employee-leave-balance": "query-balance",
  "oa-approval": "approval-settings",
  "leave-statistics": "query-statistics",
  "leave-record-query": "query-holiday-record",
  "permission-settings": "query-permission",
  "system-log": "operation-log",
};

/** 首页功能卡片 title → 页面 ID */
export const VACATION_MAIN_CARD_PAGE: Record<string, VacationPageId> = {
  假期规则: "leave-rules",
  假期余额: "employee-leave-balance",
  请假审批设置: "oa-approval",
  假期统计报表: "leave-statistics",
  请假记录查询: "leave-record-query",
  假期权限设置: "permission-settings",
  系统日志: "system-log",
};

export const ALL_VACATION_PERMISSION_IDS = [
  "query-leave-rules",
  "add-leave-rules",
  "edit-leave-rules",
  "delete-leave-rules",
  "query-city-quota",
  "add-city-quota",
  "edit-city-quota",
  "delete-city-quota",
  "query-balance",
  "import-balance",
  "export-balance",
  "modify-balance",
  "query-statistics",
  "export-statistics",
  "query-record",
  "export-record",
  "query-holiday-record",
  "export-holiday-record",
  "approval-settings",
  "query-permission",
  "add-permission",
  "edit-permission",
  "delete-permission",
  "operation-log",
  "message-log",
  "expire-remind-log",
  "export-expire-log",
] as const;

export type VacationPermissionId = (typeof ALL_VACATION_PERMISSION_IDS)[number];

export interface PermissionGroupDefinition {
  id: string;
  label: string;
  items: { id: string; label: string; dependencies?: string[] }[];
}

/** 权限配置分组（与权限设置侧边栏一致） */
export const VACATION_PERMISSION_GROUP_DEFINITIONS: PermissionGroupDefinition[] = [
  {
    id: "leave-rules",
    label: "假期规则",
    items: [
      { id: "query-leave-rules", label: "查询假期规则" },
      { id: "add-leave-rules", label: "新增假期规则", dependencies: ["query-leave-rules"] },
      { id: "edit-leave-rules", label: "编辑假期规则", dependencies: ["query-leave-rules"] },
      { id: "delete-leave-rules", label: "删除假期规则", dependencies: ["query-leave-rules"] },
      { id: "query-city-quota", label: "查询假期城市配额" },
      { id: "add-city-quota", label: "新增假期城市配额", dependencies: ["query-city-quota"] },
      { id: "edit-city-quota", label: "编辑假期城市配额", dependencies: ["query-city-quota"] },
      { id: "delete-city-quota", label: "删除假期城市配额", dependencies: ["query-city-quota"] },
    ],
  },
  {
    id: "leave-balance",
    label: "假期余额",
    items: [
      { id: "query-balance", label: "查询假期余额" },
      { id: "import-balance", label: "导入假期余额", dependencies: ["query-balance"] },
      { id: "export-balance", label: "导出假期余额", dependencies: ["query-balance"] },
      { id: "modify-balance", label: "修改假期余额", dependencies: ["query-balance"] },
    ],
  },
  {
    id: "leave-statistics",
    label: "假期统计报表",
    items: [
      { id: "query-statistics", label: "查询假期统计报表" },
      { id: "export-statistics", label: "导出假期统计报表", dependencies: ["query-statistics"] },
    ],
  },
  {
    id: "leave-record",
    label: "请假记录查询",
    items: [
      { id: "query-record", label: "查询请假记录" },
      { id: "export-record", label: "导出请假录", dependencies: ["query-record"] },
    ],
  },
  {
    id: "approval-settings",
    label: "请假审批设置",
    items: [{ id: "approval-settings", label: "请假审批设置" }],
  },
  {
    id: "permission-management",
    label: "权限管理",
    items: [
      { id: "query-permission", label: "权限列表查询" },
      { id: "add-permission", label: "权限新增", dependencies: ["query-permission"] },
      { id: "edit-permission", label: "权限编辑", dependencies: ["query-permission"] },
      { id: "delete-permission", label: "权限删除", dependencies: ["query-permission"] },
    ],
  },
  {
    id: "operation-log",
    label: "操作日志管理",
    items: [
      { id: "operation-log", label: "操作日志" },
      { id: "message-log", label: "消息推送日志", dependencies: ["operation-log"] },
      { id: "expire-remind-log", label: "过期提醒确认日志" },
      { id: "export-expire-log", label: "导出过期提醒确认日志" },
    ],
  },
  {
    id: "holiday-record",
    label: "假期记录",
    items: [
      { id: "query-holiday-record", label: "查询假期记录" },
      {
        id: "export-holiday-record",
        label: "导出假期记录",
        dependencies: ["query-holiday-record"],
      },
    ],
  },
];

const LABEL_TO_PERMISSION_ID = new Map<string, string>();
for (const group of VACATION_PERMISSION_GROUP_DEFINITIONS) {
  for (const item of group.items) {
    LABEL_TO_PERMISSION_ID.set(item.id, item.id);
    LABEL_TO_PERMISSION_ID.set(item.label, item.id);
    LABEL_TO_PERMISSION_ID.set(`${group.label}：${item.label}`, item.id);
    LABEL_TO_PERMISSION_ID.set(`${group.label}:${item.label}`, item.id);
  }
}

/** 将权限项（ID 或历史文案）规范为权限 ID */
export function normalizePermissionKey(key: string): string | null {
  const trimmed = key.trim();
  if (!trimmed) return null;
  if (LABEL_TO_PERMISSION_ID.has(trimmed)) {
    return LABEL_TO_PERMISSION_ID.get(trimmed)!;
  }
  if ((ALL_VACATION_PERMISSION_IDS as readonly string[]).includes(trimmed)) {
    return trimmed;
  }
  return null;
}
