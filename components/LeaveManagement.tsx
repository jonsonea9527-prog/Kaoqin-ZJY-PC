import { VacationMainModule } from "./vacation";

type PageType =
  | "main"
  | "leave-rules"
  | "city-quota-rules"
  | "employee-leave-balance"
  | "leave-statistics"
  | "leave-record-query"
  | "permission-settings"
  | "system-log";

interface LeaveManagementProps {
  /** 返回上级菜单的回调函数（可选） */
  onBack?: () => void;
  /** 初始显示的页面（可选，默认为 "main"） */
  initialPage?: PageType;
  /** 是否显示左侧导航栏（可选，默认为 true） */
  showSidebar?: boolean;
  /** 自定义样式类名（可选） */
  className?: string;
  /** 跳转到 OA 审批页面的回调函数（可选） */
  onNavigateToOAApproval?: () => void;
}

/**
 * 假期管理模块（考勤看板入口）
 * 委托给 VacationMainModule，统一权限 Provider 与各子页权限控制。
 */
export function LeaveManagement(props: LeaveManagementProps) {
  return <VacationMainModule {...props} />;
}
