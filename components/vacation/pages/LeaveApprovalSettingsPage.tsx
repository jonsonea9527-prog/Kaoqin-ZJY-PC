import { useRef, useState } from "react";
import { ArrowLeft, ChevronDown, Plus, Search } from "lucide-react";
import { FormGroupsTable, FormGroupsTableRef } from "../../oa/FormGroupsTable";

interface LeaveApprovalSettingsPageProps {
  onBack: () => void;
  showBackButton?: boolean;
  /** 独立全屏模式：不展示假期管理顶栏，使用 OA 内返回 */
  standalone?: boolean;
}

const GROUP_TABS = [
  "薪酬",
  "25年11月",
  "25年9月版本",
  "测试组事",
  "25年5月",
  "IPO公司",
  "门店巡检理",
  "办测试...",
  "云计",
  "人事行政",
  "财务管理",
  "采购管理",
  "行政管理",
  "法务管理",
  "项目理",
  "客户管理",
  "销售管理",
  "市场活动",
  "产品研发",
  "质量管理",
  "供应链管理",
  "仓物流",
  "资产管理",
  "IT运维",
  "其他",
  "已停用",
];

/** 请假审批设置：参考 OA 审批管理后台 / 表单管理界面 */
export function LeaveApprovalSettingsPage({
  onBack,
  showBackButton = true,
  standalone = false,
}: LeaveApprovalSettingsPageProps) {
  const [activeMenu, setActiveMenu] = useState("form");
  const [activeGroupIndex, setActiveGroupIndex] = useState(0);
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});
  const [searchText, setSearchText] = useState("");
  const formGroupsTableRef = useRef<FormGroupsTableRef>(null);

  const handleGroupClick = (groupIndex: number) => {
    setActiveGroupIndex(groupIndex);
    formGroupsTableRef.current?.scrollToGroup(groupIndex);
  };

  const toggleSubmenu = (menuId: string) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [menuId]: !prev[menuId],
    }));
  };

  const menuBtnClass = (active: boolean) =>
    `w-full px-2 py-2.5 flex items-center gap-2.5 text-left transition-colors ${
      active ? "bg-[#E6F7FF] text-[#1890FF]" : "text-gray-700 hover:bg-gray-50"
    }`;

  return (
    <div
      className="flex flex-col bg-white min-h-0 h-full w-full"
    >
      {!standalone && (
        <div
          className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0"
          style={{ height: "48px", paddingLeft: "24px", paddingRight: "20px" }}
        >
          {showBackButton && (
            <button type="button" onClick={onBack} className="rounded p-1 cursor-pointer">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
          )}
          <h1 className="font-bold text-[#333333]" style={{ fontSize: "16px" }}>
            请假审批设置
          </h1>
        </div>
      )}

      <div className="flex-1 flex min-h-0 overflow-hidden bg-[#F5F5F6]">
        {/* OA 左侧菜单 */}
        <div className="w-[200px] min-w-[200px] max-w-[200px] bg-[#F2F2F2] border-r border-gray-200 flex flex-col flex-shrink-0">
          <div className="px-4 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <img
                className="w-8 h-8 rounded"
                src="https://img.alicdn.com/imgextra/i3/O1CN01cRJlqs1PaYLBMU8sS_!!6000000001857-0-tps-480-480.jpg_145x145q80.jpg"
                alt="OA"
              />
              <div className="text-sm font-medium">OA审批管理后台</div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-2">
            <button type="button" onClick={() => setActiveMenu("form")} className={menuBtnClass(activeMenu === "form")}>
              <svg width="1em" height="1em" fill="none" viewBox="0 0 48 48" className="flex-shrink-0 ml-2">
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  d="M5 11v26q0 2.485 1.757 4.243Q8.515 43 11 43h26q2.485 0 4.243-1.757Q43 39.485 43 37V11q0-2.485-1.757-4.243Q39.485 5 37 5H11Q8.515 5 6.757 6.757 5 8.515 5 11m4.586 27.414Q9 37.828 9 37V11q0-.828.586-1.414T11 9h26q.828 0 1.414.586T39 11v26q0 .828-.586 1.414T37 39H11q-.828 0-1.414-.586M27 17H17a2 2 0 1 1 0-4h10a2 2 0 1 1 0 4m6 8H17a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4m-10 8h-6a2 2 0 1 1 0-4h6a2 2 0 1 1 0 4"
                />
              </svg>
              <span className="text-sm">表单管理</span>
            </button>
            <button type="button" onClick={() => setActiveMenu("data")} className={menuBtnClass(activeMenu === "data")}>
              <span className="text-sm ml-8">数据管理</span>
            </button>
            <button type="button" onClick={() => setActiveMenu("efficiency")} className={menuBtnClass(activeMenu === "efficiency")}>
              <span className="text-sm ml-8">效率诊断</span>
            </button>
            <button type="button" onClick={() => setActiveMenu("app")} className={menuBtnClass(activeMenu === "app")}>
              <span className="text-sm ml-8">应用管理</span>
            </button>
            <button
              type="button"
              onClick={() => toggleSubmenu("integration")}
              className="w-full px-2 py-2.5 flex items-center justify-between text-left text-gray-700 hover:bg-gray-50"
            >
              <span className="text-sm ml-8">集成开放</span>
              <ChevronDown className={`h-4 w-4 mr-2 transition-transform ${expandedMenus.integration ? "" : "-rotate-90"}`} />
            </button>
            <button type="button" onClick={() => setActiveMenu("oaCustom")} className={menuBtnClass(activeMenu === "oaCustom")}>
              <span className="text-sm ml-8">OA自定义</span>
            </button>
            <button type="button" onClick={() => setActiveMenu("esign")} className={menuBtnClass(activeMenu === "esign")}>
              <span className="text-sm ml-8">电子签章</span>
            </button>
            <button
              type="button"
              onClick={() => toggleSubmenu("system")}
              className="w-full px-2 py-2.5 flex items-center justify-between text-left text-gray-700 hover:bg-gray-50"
            >
              <span className="text-sm ml-8">系统管理</span>
              <ChevronDown className={`h-4 w-4 mr-2 transition-transform ${expandedMenus.system ? "" : "-rotate-90"}`} />
            </button>
            <button type="button" onClick={() => setActiveMenu("crossOrg")} className={menuBtnClass(activeMenu === "crossOrg")}>
              <span className="text-sm ml-8">跨组织管理</span>
            </button>
            <button type="button" onClick={() => setActiveMenu("version")} className={menuBtnClass(activeMenu === "version")}>
              <span className="text-sm ml-8 flex items-center gap-2">
                版本管理
                <span className="px-1.5 py-0.5 bg-gray-200 text-gray-600 text-xs rounded">试用过期</span>
              </span>
            </button>
          </div>

          <div className="border-t border-gray-100 py-2 text-sm text-gray-600">
            {standalone && (
              <button
                type="button"
                onClick={onBack}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-[#1890FF]"
              >
                <ArrowLeft className="w-4 h-4" />
                返回假期管理
              </button>
            )}
            {(standalone ? ["更新日志", "帮助中心"] : ["返回旧版", "更新日志", "帮助中心"]).map((label) => (
              <button key={label} type="button" className="w-full px-4 py-2 text-left hover:bg-gray-50">
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* 右侧主内容 */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* 工具栏：表单管理 + 搜索 + 操作按钮 */}
          <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-[#333333] whitespace-nowrap">表单管理</h2>
              <div className="flex items-center gap-3 flex-1 justify-end min-w-0">
                <div className="relative" style={{ width: "200px" }}>
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="搜索表单"
                    className="w-full h-9 pl-9 pr-3 border border-gray-300 rounded text-sm focus:outline-none focus:border-[#1890FF]"
                  />
                </div>
                <button
                  type="button"
                  className="h-9 px-4 border border-gray-300 rounded text-sm text-gray-700 bg-white hover:bg-gray-50 whitespace-nowrap"
                >
                  批量停用
                </button>
                <button
                  type="button"
                  className="h-9 px-4 border border-gray-300 rounded text-sm text-gray-700 bg-white hover:bg-gray-50 flex items-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  新建分组
                </button>
                <button
                  type="button"
                  className="h-9 px-4 bg-[#1890FF] text-white rounded text-sm hover:bg-[#40a9ff] flex items-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  创建审批表单
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 分组标签 */}
          <div className="bg-white border-b border-gray-200 flex items-center overflow-x-auto flex-shrink-0">
            <div className="flex items-center px-4 py-2 gap-1 min-w-max flex-1">
              {GROUP_TABS.map((group, index) => (
                <button
                  key={`${group}-${index}`}
                  type="button"
                  onClick={() => handleGroupClick(index)}
                  className={`px-3 py-1.5 text-sm whitespace-nowrap rounded transition-colors ${
                    activeGroupIndex === index
                      ? "bg-[#E6F7FF] text-[#1890FF]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>
            <button type="button" className="px-4 py-2 text-sm text-[#1890FF] whitespace-nowrap flex-shrink-0">
              分组排序
            </button>
          </div>

          {/* 表单分组表格 */}
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            <FormGroupsTable
              ref={formGroupsTableRef}
              onActiveGroupChange={(groupIndex) => setActiveGroupIndex(groupIndex)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
