import type { CSSProperties } from "react";

/** 权限设置列表：名称 / 成员 / 管理范围 展示格式化 */

const PERMISSION_NAME_MAX_LEN = 50;
const MEMBER_DISPLAY_MAX = 6;
const DEPARTMENT_DISPLAY_MAX = 6;

/** 过滤历史 mock 数据中混入的「等N个人」占位项 */
export function normalizePermissionMemberNames(members: string[]): string[] {
  return members.filter((name) => !/^等\d+个人$/.test(name.trim()));
}

/** 权限名称：列表最多展示 50 字，超出截断并加省略号 */
export function formatPermissionNameForList(name: string): string {
  if (name.length <= PERMISSION_NAME_MAX_LEN) return name;
  return `${name.slice(0, PERMISSION_NAME_MAX_LEN)}…`;
}

/** 成员：最多展示 6 人，超出为「…等N个人」 */
export function formatPermissionMembersForList(members: string[]): string {
  const list = normalizePermissionMemberNames(members);
  const total = list.length;
  if (total === 0) return "人员：";
  if (total <= MEMBER_DISPLAY_MAX) {
    return `人员：${list.join("、")}`;
  }
  return `人员：${list.slice(0, MEMBER_DISPLAY_MAX).join("、")}、…等${total}个人`;
}

/** 管理范围：全公司 / 所在部门及下级部门 / 指定部门：xxx */
export function formatPermissionScopeForList(
  scope: string,
  departments: string[],
): string {
  if (scope === "全公司") return "全公司";
  if (scope === "所在部门及下级部门") return "所在部门及下级部门";

  if (scope === "指定部门") {
    const depts = departments.filter(Boolean);
    const total = depts.length;
    if (total === 0) return "指定部门：";
    if (total <= DEPARTMENT_DISPLAY_MAX) {
      return `指定部门：${depts.join("、")}`;
    }
    return `指定部门：${depts.slice(0, DEPARTMENT_DISPLAY_MAX).join("、")}、…等${total}个部门`;
  }

  return scope;
}

/** 列表单元格：允许长文本换行 */
export const permissionListCellWrapStyle: CSSProperties = {
  whiteSpace: "normal",
  wordBreak: "break-word",
  overflowWrap: "anywhere",
  lineHeight: 1.5,
};
