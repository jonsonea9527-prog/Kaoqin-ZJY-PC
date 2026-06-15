import { 
  FileText,
  Wallet,
  CheckCircle,
  BarChart3,
  Search,
  Shield,
  ScrollText
} from "lucide-react";
import type { VacationPageId } from "../permissions/vacationPermissionCatalog";
import { useVacationPermission } from "../permissions/VacationPermissionContext";

interface LeaveSidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function LeaveSidebar({ currentPage, onNavigate }: LeaveSidebarProps) {
  const { canAccessPage } = useVacationPermission();

  const menuItems: { id: VacationPageId; label: string; icon: typeof FileText }[] = [
    { id: 'leave-rules', label: '假期规则', icon: FileText },
    { id: 'employee-leave-balance', label: '假期余额', icon: Wallet },
    { id: 'oa-approval', label: '请假审批设置', icon: CheckCircle },
    { id: 'leave-statistics', label: '假期统计报表', icon: BarChart3 },
    { id: 'leave-record-query', label: '请假记录查询', icon: Search },
    { id: 'permission-settings', label: '假期权限设置', icon: Shield },
    { id: 'system-log', label: '系统日志', icon: ScrollText },
  ].filter((item) => canAccessPage(item.id));

  return (
    <div className="w-[162px] bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
      {/* 侧边栏内容区域 - 可滚动但隐藏滚动条 */}
      <div className="flex-1 overflow-y-auto scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {/* 假期模块菜单 */}
        <nav className="py-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <div
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`h-11 px-4 flex items-center gap-2 transition-colors relative ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 cursor-pointer'
                    : 'text-gray-600 hover:bg-gray-50 cursor-pointer'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-600"></div>
                )}
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-500'}`} />
                <span className={`text-sm ${isActive ? 'font-medium' : ''}`}>{item.label}</span>
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
}