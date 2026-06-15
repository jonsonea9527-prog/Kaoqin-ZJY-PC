import { ChevronRight, ChevronLeft, Search } from "lucide-react";
import { useState } from "react";

interface OrganizationNode {
  id: string;
  name: string;
  children?: OrganizationNode[];
}

interface OrganizationSidebarProps {
  isExpanded: boolean;
  onToggle: () => void;
  selectedOrg?: string;
  onSelectOrg?: (orgId: string) => void;
}

export function OrganizationSidebar({ 
  isExpanded, 
  onToggle,
  selectedOrg,
  onSelectOrg 
}: OrganizationSidebarProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["root", "finance", "hr", "admin"]));
  const [searchText, setSearchText] = useState("");

  // 组织架构数据
  const organizationData: OrganizationNode = {
    id: "root",
    name: "得尔夫集团",
    children: [
      { id: "ceo", name: "董事长" },
      { id: "president", name: "总裁" },
      { id: "strategy", name: "战略决策委员会" },
      { id: "president-office", name: "总裁办" },
      { 
        id: "finance", 
        name: "财务管理中心",
        children: [
          { id: "finance-gm", name: "总经理" },
          { id: "finance-fund", name: "资金部" },
          { id: "finance-accounting", name: "会计部" },
          { id: "finance-financing", name: "融资部" },
          { id: "finance-tax", name: "税务部" },
          { id: "finance-audit", name: "审计部" },
        ]
      },
      { 
        id: "hr", 
        name: "人力资源中心",
        children: [
          { id: "hr-recruit", name: "招聘配置部" },
          { id: "hr-employee", name: "员工关系部" },
          { id: "hr-compensation", name: "薪酬绩效部" },
        ]
      },
      { 
        id: "admin", 
        name: "行政管理中心",
        children: [
          { id: "admin-management", name: "行政管理部" },
          { id: "admin-innovation", name: "科创管理部" },
          { id: "admin-vehicle", name: "车辆管理部" },
        ]
      },
      { 
        id: "data", 
        name: "数据管理中心",
        children: [
          { id: "data-analytics", name: "数据分析部" },
        ]
      },
      { 
        id: "platform", 
        name: "平台管理中心",
        children: [
          { id: "platform-ops", name: "平台运营部" },
        ]
      },
      { id: "sales", name: "全国营销中心" },
      { id: "business", name: "商务事业部" },
      { id: "service", name: "全国客服中心" },
      { id: "operations", name: "运营事业部" },
      { id: "delivery", name: "交付事业部" },
      { id: "suzhou", name: "苏部" },
      { id: "east", name: "东区一部" },
    ],
  };

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  // 递归渲染节点
  const renderNode = (node: OrganizationNode, isRoot: boolean = false, level: number = 0) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes.has(node.id);
    
    return (
      <div key={node.id} className="mb-1">
        <div
          className={`flex items-center gap-2 py-2 px-2 cursor-pointer rounded transition-colors ${
            selectedOrg === node.id ? "bg-blue-50" : "hover:bg-gray-50"
          }`}
          onClick={() => {
            if (hasChildren) {
              toggleNode(node.id);
            }
            onSelectOrg?.(node.id);
          }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (hasChildren) {
                toggleNode(node.id);
              }
            }}
            className="flex-shrink-0 p-0 w-4 h-4 flex items-center justify-center"
          >
            <ChevronRight
              className={`w-3 h-3 ${isRoot ? 'text-gray-600' : 'text-gray-400'} transition-transform ${
                hasChildren && isExpanded ? "rotate-90" : ""
              }`}
            />
          </button>
          <span className={`text-sm ${isRoot ? 'text-blue-600' : 'text-gray-900'}`}>
            {node.name}
          </span>
        </div>

        {/* 递归渲染子节点 */}
        {hasChildren && isExpanded && (
          <div className="ml-4 mt-1">
            {node.children!.map((child) => renderNode(child, false, level + 1))}
          </div>
        )}
      </div>
    );
  };

  // 如果收起状态，不显示任何内容
  if (!isExpanded) {
    return null;
  }

  // 展开状态，显示完整的侧边栏
  return (
    <div 
      className="bg-white border-r border-gray-200 flex flex-col transition-all duration-[800ms] ease-in-out overflow-hidden"
      style={{ 
        width: isExpanded ? "15rem" : "0", 
        height: "100%"
      }}
    >
      {/* 搜索框和收起按钮 */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-200 bg-[rgb(240,244,244)]">
        <div className="flex items-center gap-2 bg-[rgba(255,255,255,0)]">
          {/* 搜索框 */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder=""
              className="w-full h-10 bg-white rounded pl-9 pr-3 text-sm focus:outline-none"
            />
          </div>

          {/* 收起按钮 - 在搜索框右侧 */}
          <button
            onClick={onToggle}
            className="w-4 h-4 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors flex-shrink-0 -mr-4 rounded-l-[3px] rounded-r-[0px] border border-gray-300 shadow-sm"
          >
            <ChevronLeft className="w-3 h-3 text-gray-600" />
          </button>
        </div>
      </div>

      {/* 组织架构树 */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {renderNode(organizationData, true, 0)}
      </div>
    </div>
  );
}