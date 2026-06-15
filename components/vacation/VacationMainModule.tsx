import { useEffect, useState } from "react";
import { VacationPermissionProvider, useVacationPermission } from "./permissions/VacationPermissionContext";
import type { VacationPageId } from "./permissions/vacationPermissionCatalog";
import { LeaveSidebar } from "./sidebars/LeaveSidebar";
import { MainContent } from "./pages/MainContent";
import { LeaveRulesPage } from "./pages/LeaveRulesPage";
import { CityQuotaRulesPage } from "./pages/CityQuotaRulesPage";
import { EmployeeLeaveBalancePage } from "./pages/EmployeeLeaveBalancePage";
import { LeaveApprovalSettingsPage } from "./pages/LeaveApprovalSettingsPage";
import { LeaveStatisticsReportPage } from "./pages/LeaveStatisticsReportPage";
import { LeaveRecordQueryPage } from "./pages/LeaveRecordQueryPage";
import { LeavePermissionSettingsPage } from "./pages/LeavePermissionSettingsPage";
import { SystemLogPage } from "./pages/SystemLogPage";

export type PageType = 
  | "main" 
  | "leave-rules" 
  | "city-quota-rules" 
  | "employee-leave-balance" 
  | "oa-approval" 
  | "leave-statistics" 
  | "leave-record-query" 
  | "permission-settings" 
  | "system-log";

interface VacationMainModuleProps {
  /** 显示模式 */
  mode?: 'standalone' | 'embedded';
  /** 是否显示面包屑 */
  showBreadcrumb?: boolean;
  /** 初始页面 */
  initialPage?: PageType;
  /** 是否显示左侧导航栏 */
  showSidebar?: boolean;
  /** 子页面标题栏是否显示返回按钮（顶部「假期」入口为 false） */
  showPageBackButton?: boolean;
  /** 返回回调 */
  onBack?: () => void;
  /** 自定义样式 */
  className?: string;
  /** OA审批跳转回调 */
  onNavigateToOAApproval?: () => void;
}

/**
 * 假期管理模块主组件
 * 
 * 这是一个完整的假期管理系统，包含以下功能：
 * - 假期规则管理
 * - 假期余额查询
 * - 请假审批设置
 * - 假期统计报表
 * - 请假记录查询
 * - 权限设置
 * - 系统日志
 * 
 * @example
 * // 基础使用
 * <VacationMainModule />
 * 
 * @example
 * // 带返回按钮
 * <VacationMainModule onBack={() => navigateToHome()} />
 * 
 * @example
 * // 指定初始页面
 * <VacationMainModule initialPage="leave-rules" />
 * 
 * @example
 * // 独立模式
 * <VacationMainModule mode="standalone" />
 */
function VacationMainModuleInner({
  mode = 'embedded',
  showBreadcrumb = true,
  onBack,
  initialPage = "main",
  showSidebar = true,
  showPageBackButton = true,
  className = "",
  onNavigateToOAApproval,
}: VacationMainModuleProps) {
  const [currentPage, setCurrentPage] = useState<PageType>(initialPage);
  const { canAccessPage } = useVacationPermission();

  const handleLeaveMenuNavigate = (page: string) => {
    const pageId = page as PageType;
    if (pageId !== "main" && !canAccessPage(pageId as VacationPageId)) {
      return;
    }
    setCurrentPage(pageId);
  };

  const navigateIfAllowed = (page: PageType) => {
    if (page === "main" || canAccessPage(page as VacationPageId)) {
      setCurrentPage(page);
    }
  };

  useEffect(() => {
    if (currentPage !== "main" && !canAccessPage(currentPage as VacationPageId)) {
      setCurrentPage("main");
    }
  }, [currentPage, canAccessPage]);

  const shouldShowSidebar = showSidebar;

  return (
    <div className={`flex h-full bg-white ${className}`}>
      {/* 左侧导航栏 */}
      {shouldShowSidebar && (
        <LeaveSidebar 
          currentPage={currentPage} 
          onNavigate={handleLeaveMenuNavigate} 
        />
      )}
      
      {/* 主内容区 */}
      <div 
        className="flex-1 min-w-0 flex flex-col overflow-hidden bg-[#F8F9FA]"
      >
        {/* 主页面 - 功能卡片 */}
        {currentPage === "main" && (
          <MainContent 
            onNavigateToLeaveRules={() => navigateIfAllowed("leave-rules")}
            onNavigateToLeaveBalance={() => navigateIfAllowed("employee-leave-balance")}
            onNavigateToOAApproval={() => {
              if (onNavigateToOAApproval) {
                onNavigateToOAApproval();
              } else {
                navigateIfAllowed("oa-approval");
              }
            }}
            onNavigateToLeaveStatistics={() => navigateIfAllowed("leave-statistics")}
            onNavigateToLeaveRecordQuery={() => navigateIfAllowed("leave-record-query")}
            onNavigateToPermissionSettings={() => navigateIfAllowed("permission-settings")}
            onNavigateToSystemLog={() => navigateIfAllowed("system-log")}
          />
        )}

        {/* 假期规则页面 */}
        {currentPage === "leave-rules" && (
          <LeaveRulesPage 
            onBack={() => setCurrentPage("main")}
            showBackButton={showPageBackButton}
            onNavigateToCityQuota={() => navigateIfAllowed("city-quota-rules")}
          />
        )}

        {/* 城市配额规则页面 */}
        {currentPage === "city-quota-rules" && (
          <CityQuotaRulesPage onBack={() => navigateIfAllowed("leave-rules")} />
        )}

        {/* 员工假期余额页面 */}
        {currentPage === "employee-leave-balance" && (
          <EmployeeLeaveBalancePage
            onBack={() => setCurrentPage("main")}
            showBackButton={showPageBackButton}
          />
        )}

        {/* OA审批管理页面（无外部跳转回调时内嵌展示） */}
        {currentPage === "oa-approval" && !onNavigateToOAApproval && (
          <LeaveApprovalSettingsPage
            onBack={() => setCurrentPage("main")}
            showBackButton={showPageBackButton}
          />
        )}

        {/* 假期统计报表页面 */}
        {currentPage === "leave-statistics" && (
          <LeaveStatisticsReportPage
            onBack={() => setCurrentPage("main")}
            showBackButton={showPageBackButton}
          />
        )}

        {/* 请假记录查询页面 */}
        {currentPage === "leave-record-query" && (
          <LeaveRecordQueryPage
            onBack={() => setCurrentPage("main")}
            showBackButton={showPageBackButton}
          />
        )}

        {/* 权限设置页面 */}
        {currentPage === "permission-settings" && (
          <LeavePermissionSettingsPage
            onBack={() => setCurrentPage("main")}
            showBackButton={showPageBackButton}
          />
        )}

        {/* 系统日志页面 */}
        {currentPage === "system-log" && (
          <SystemLogPage
            onBack={() => setCurrentPage("main")}
            showBackButton={showPageBackButton}
          />
        )}
      </div>
    </div>
  );
}

export function VacationMainModule(props: VacationMainModuleProps) {
  return (
    <VacationPermissionProvider>
      <VacationMainModuleInner {...props} />
    </VacationPermissionProvider>
  );
}