import { Search, XCircle, AlertCircle, X } from "lucide-react";
import { useState } from "react";

// 组件Props接口
interface MemberOnlySelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedItems: SelectedItem[]) => void;
  title?: string;
  initialPath?: string[];
  showAlert?: boolean; // 是否显示提示条
  alertText?: string; // 提示条文案
  mode?: "member" | "role"; // 新增：选择模式，member=成员模式，role=角色模式
}

// 选中项目的数据结构
export interface SelectedItem {
  id: string;
  name: string;
  type: "person" | "department" | "role"; // 新增 role 类型
}

// 组织架构节点数据结构
interface OrgNode {
  id: string;
  name: string;
  type: "person" | "department" | "role"; // 新增 role 类型
  hasChildren: boolean;
}

export function MemberOnlySelector({
  isOpen,
  onClose,
  onConfirm,
  title = "添加成员",
  initialPath = ["通讯录", "得尔夫集团", "财务管理中心"],
  showAlert = true,
  alertText = "排班人需要是考勤组主负责人，或者是有排班权限的考勤组子负责人，有考勤打卡应用权限的钉钉子管理员",
  mode = "member" // 默认为成员模式
}: MemberOnlySelectorProps) {
  // 组织架构层级路径
  const [orgPath, setOrgPath] = useState<string[]>(initialPath);
  
  // 选中的项目ID列表
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  
  // 存储完整的选中项目信息（用于跨层级显示）
  const [selectedItemsData, setSelectedItemsData] = useState<SelectedItem[]>([]);
  
  // 全选状态
  const [allSelected, setAllSelected] = useState(false);
  
  // 搜索文本
  const [searchText, setSearchText] = useState("");

  // 提示条显示状态
  const [alertVisible, setAlertVisible] = useState(true);

  // 角色树展开状态
  const [expandedRoles, setExpandedRoles] = useState<string[]>(["智能合同", "选联系人角色", "默认", "默认-主管理员"]);

  // 角色树形数据结构
  interface RoleTreeNode {
    id: string;
    name: string;
    type: "category" | "role" | "person";
    children?: RoleTreeNode[];
    disabled?: boolean;
    checked?: boolean;
  }

  // 角色树形数据
  const roleTreeData: RoleTreeNode[] = [
    {
      id: "smart-contract",
      name: "智能合同",
      type: "category",
      children: [
        { id: "contract-admin", name: "合同管理员", type: "role" }
      ]
    },
    {
      id: "contact-role",
      name: "选联系人角色",
      type: "category",
      children: [
        { id: "contact-role-yo", name: "选联系人角色yo", type: "role" }
      ]
    },
    {
      id: "default",
      name: "默认",
      type: "category",
      children: [
        {
          id: "main-admin",
          name: "主管理员",
          type: "role",
          children: [
            { id: "main-admin-p1", name: "周巍巍", type: "person", disabled: true },
            { id: "main-admin-p2", name: "杨帆", type: "person", disabled: true },
            { id: "main-admin-p3", name: "黄玲玲", type: "person", disabled: true },
            { id: "main-admin-p4", name: "王迟", type: "person", disabled: true },
            { id: "main-admin-p5", name: "娟娟", type: "person", disabled: true },
            { id: "main-admin-p6", name: "窦飘飘", type: "person", disabled: true },
            { id: "main-admin-p7", name: "刘露露", type: "person", disabled: true },
            { id: "main-admin-p8", name: "张艳", type: "person", disabled: true },
            { id: "main-admin-p9", name: "潘姗姗", type: "person", disabled: true },
            { id: "main-admin-p10", name: "梁康", type: "person", disabled: true },
            { id: "main-admin-p11", name: "杨伟媚", type: "person", disabled: true },
            { id: "main-admin-p12", name: "赵贵", type: "person", disabled: true, checked: true },
            { id: "main-admin-p13", name: "田伊文", type: "person", disabled: true },
            { id: "main-admin-p14", name: "张健", type: "person", disabled: true },
            { id: "main-admin-p15", name: "王洋群", type: "person", disabled: true, checked: true },
            { id: "main-admin-p16", name: "陈佩星", type: "person", disabled: true },
            { id: "main-admin-p17", name: "胡咏文", type: "person", disabled: true },
            { id: "main-admin-p18", name: "张悦玮", type: "person", disabled: true },
          ]
        },
        { id: "sub-admin", name: "子管理员", type: "role" },
        { id: "director", name: "负责人", type: "role" },
        { id: "manager", name: "主管", type: "role" }
      ]
    },
    {
      id: "position",
      name: "职务",
      type: "category"
    },
    {
      id: "post",
      name: "岗位",
      type: "category"
    },
    {
      id: "area",
      name: "区域",
      type: "category"
    }
  ];

  // 切换角色树节点展开状态
  const toggleRoleExpand = (id: string) => {
    setExpandedRoles(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  // 切换角色选中状态
  const toggleRoleCheck = (node: RoleTreeNode, parentId?: string) => {
    if (node.disabled) return;
    
    const fullId = parentId ? `${parentId}-${node.id}` : node.id;
    
    setCheckedItems(prev => {
      if (prev.includes(fullId)) {
        // 取消选中
        setSelectedItemsData(prevData => prevData.filter(i => i.id !== fullId));
        return prev.filter(item => item !== fullId);
      } else {
        // 选中
        setSelectedItemsData(prevData => [...prevData, { 
          id: fullId, 
          name: node.name, 
          type: "role" 
        }]);
        return [...prev, fullId];
      }
    });
  };

  // 渲染角色树节点
  const renderRoleNode = (node: RoleTreeNode, level: number = 0, parentId?: string): React.ReactNode => {
    const hasChildren = node.children && node.children.length > 0;
    const fullId = parentId ? `${parentId}-${node.id}` : node.id;
    const isExpanded = expandedRoles.includes(fullId);
    const isChecked = checkedItems.includes(fullId) || (!!node.checked && !!node.disabled);
    const canCheck = node.type === "role" && !node.disabled;
    const showCheckbox = node.type === "role" || node.type === "person";

    return (
      <div key={fullId}>
        {/* 节点本身 */}
        <div
          className="flex items-center gap-1 px-2 py-1"
          style={{ 
            paddingLeft: `${level * 20 + 8}px`,
            height: "28px"
          }}
        >
          {/* 展开/折叠图标 */}
          {hasChildren ? (
            <svg
              className="flex-shrink-0 cursor-pointer transition-transform"
              style={{ 
                width: "12px", 
                height: "12px",
                transform: isExpanded ? "rotate(0deg)" : "rotate(-90deg)",
                color: "#666666"
              }}
              viewBox="0 0 1024 1024"
              onClick={() => toggleRoleExpand(fullId)}
            >
              <path d="M840.4 300H183.6c-19.7 0-30.7 20.8-18.5 35l328.4 380.8c9.4 10.9 27.5 10.9 37 0L858.9 335c12.2-14.2 1.2-35-18.5-35z" fill="currentColor" />
            </svg>
          ) : (
            <div className="flex-shrink-0" style={{ width: "12px", height: "12px" }} />
          )}

          {/* 复选框 */}
          {showCheckbox && (
            <input
              type="checkbox"
              checked={isChecked}
              disabled={node.disabled}
              onChange={() => canCheck && toggleRoleCheck(node, parentId)}
              className="w-4 h-4 flex-shrink-0"
              style={{ 
                accentColor: "#1890FF",
                cursor: node.disabled ? "not-allowed" : "pointer"
              }}
            />
          )}

          {/* 角色/人员图标 */}
          {(node.type === "role" || node.type === "person") && (
            <svg 
              className="flex-shrink-0" 
              viewBox="64 64 896 896" 
              width="14" 
              height="14"
              style={{ color: "#AEE4FA" }}
            >
              <path d="M858.5 763.6a374 374 0 0 0-80.6-119.5 375.63 375.63 0 0 0-119.5-80.6c-.4-.2-.8-.3-1.2-.5C719.5 518 760 444.7 760 362c0-137-111-248-248-248S264 225 264 362c0 82.7 40.5 156 102.8 201.1-.4.2-.8.3-1.2.5-44.8 18.9-85 46-119.5 80.6a375.63 375.63 0 0 0-80.6 119.5A371.7 371.7 0 0 0 136 901.8a8 8 0 0 0 8 8.2h60c4.4 0 7.9-3.5 8-7.8 2-77.2 33-149.5 87.8-204.3 56.7-56.7 132-87.9 212.2-87.9s155.5 31.2 212.2 87.9C779 752.7 810 825 812 902.2c.1 4.4 3.6 7.8 8 7.8h60a8 8 0 0 0 8-8.2c-1-47.8-10.9-94.3-29.5-138.2zM512 534c-45.9 0-89.1-17.9-121.6-50.4S340 407.9 340 362c0-45.9 17.9-89.1 50.4-121.6S466.1 190 512 190s89.1 17.9 121.6 50.4S684 316.1 684 362c0 45.9-17.9 89.1-50.4 121.6S557.9 534 512 534z" fill="currentColor" />
            </svg>
          )}

          {/* 节点名称 */}
          <span 
            className="text-sm"
            style={{ 
              color: node.type === "category" ? "#333333" : "#333333",
              cursor: canCheck ? "pointer" : "default"
            }}
            onClick={() => canCheck && toggleRoleCheck(node, parentId)}
          >
            {node.name}
          </span>
        </div>

        {/* 子节点 */}
        {hasChildren && isExpanded && (
          <div>
            {node.children!.map(child => renderRoleNode(child, level + 1, fullId))}
          </div>
        )}
      </div>
    );
  };

  // 完整的组织架构数据
  const orgStructure: Record<string, OrgNode[]> = {
    "通讯录": [
      { id: "group", name: "得尔夫集团", type: "department" as const, hasChildren: true }
    ],
    "通讯录>得尔夫集团": [
      { id: "finance", name: "财务管理中心", type: "department" as const, hasChildren: true },
      { id: "hr", name: "人力资源中心", type: "department" as const, hasChildren: true },
      { id: "it", name: "信息技术中心", type: "department" as const, hasChildren: true },
      { id: "sales", name: "销售中心", type: "department" as const, hasChildren: true },
    ],
    "通讯录>得尔夫集团>财务管理中心": [
      { id: "ceo", name: "总经理", type: "department" as const, hasChildren: true },
      { id: "fund", name: "资金部", type: "department" as const, hasChildren: true },
      { id: "accounting", name: "会计部", type: "department" as const, hasChildren: true },
      { id: "financing", name: "融资部", type: "department" as const, hasChildren: true },
      { id: "tax", name: "税务部", type: "department" as const, hasChildren: true },
      { id: "audit", name: "审计部", type: "department" as const, hasChildren: true },
      { id: "person1", name: "周巍巍", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>财务管理中心>总经理": [
      { id: "ceo-p1", name: "张总", type: "person" as const, hasChildren: false },
      { id: "ceo-p2", name: "李秘书", type: "person" as const, hasChildren: false },
      { id: "ceo-p3", name: "王助理", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>财务管理中心>资金部": [
      { id: "fund-p1", name: "刘露露", type: "person" as const, hasChildren: false },
      { id: "fund-p2", name: "王明", type: "person" as const, hasChildren: false },
      { id: "fund-p3", name: "赵佳宇", type: "person" as const, hasChildren: false },
      { id: "fund-p4", name: "陈晨", type: "person" as const, hasChildren: false },
      { id: "fund-p5", name: "李梅", type: "person" as const, hasChildren: false },
      { id: "fund-p6", name: "张伟", type: "person" as const, hasChildren: false },
      { id: "fund-p7", name: "杨洋", type: "person" as const, hasChildren: false },
      { id: "fund-p8", name: "刘强", type: "person" as const, hasChildren: false },
      { id: "fund-p9", name: "周芳", type: "person" as const, hasChildren: false },
      { id: "fund-p10", name: "吴军", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>财务管理中心>会计部": [
      { id: "acc-p1", name: "英", type: "person" as const, hasChildren: false },
      { id: "acc-p2", name: "潘姗姗", type: "person" as const, hasChildren: false },
      { id: "acc-p3", name: "黄玲玲", type: "person" as const, hasChildren: false },
      { id: "acc-p4", name: "孙成", type: "person" as const, hasChildren: false },
      { id: "acc-p5", name: "何亚宁", type: "person" as const, hasChildren: false },
      { id: "acc-p6", name: "马丽", type: "person" as const, hasChildren: false },
      { id: "acc-p7", name: "朱明", type: "person" as const, hasChildren: false },
      { id: "acc-p8", name: "许文", type: "person" as const, hasChildren: false },
      { id: "acc-p9", name: "苏娟", type: "person" as const, hasChildren: false },
      { id: "acc-p10", name: "钟华", type: "person" as const, hasChildren: false },
      { id: "acc-p11", name: "高杰", type: "person" as const, hasChildren: false },
      { id: "acc-p12", name: "韩雪", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>财务管理中心>融资部": [
      { id: "fin-p1", name: "林芳", type: "person" as const, hasChildren: false },
      { id: "fin-p2", name: "郑伟", type: "person" as const, hasChildren: false },
      { id: "fin-p3", name: "吴倩", type: "person" as const, hasChildren: false },
      { id: "fin-p4", name: "宋江", type: "person" as const, hasChildren: false },
      { id: "fin-p5", name: "罗敏", type: "person" as const, hasChildren: false },
      { id: "fin-p6", name: "沈浩", type: "person" as const, hasChildren: false },
      { id: "fin-p7", name: "段玲", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>财务管理中心>税务部": [
      { id: "tax-p1", name: "周杰", type: "person" as const, hasChildren: false },
      { id: "tax-p2", name: "徐敏", type: "person" as const, hasChildren: false },
      { id: "tax-p3", name: "朱丽", type: "person" as const, hasChildren: false },
      { id: "tax-p4", name: "曹勇", type: "person" as const, hasChildren: false },
      { id: "tax-p5", name: "范婷", type: "person" as const, hasChildren: false },
      { id: "tax-p6", name: "邓强", type: "person" as const, hasChildren: false },
      { id: "tax-p7", name: "唐秀", type: "person" as const, hasChildren: false },
      { id: "tax-p8", name: "冯涛", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>财务管理中心>审计部": [
      { id: "audit-p1", name: "胡斌", type: "person" as const, hasChildren: false },
      { id: "audit-p2", name: "谢娜", type: "person" as const, hasChildren: false },
      { id: "audit-p3", name: "石磊", type: "person" as const, hasChildren: false },
      { id: "audit-p4", name: "孔琳", type: "person" as const, hasChildren: false },
      { id: "audit-p5", name: "白云", type: "person" as const, hasChildren: false },
      { id: "audit-p6", name: "江帆", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>人力资源中心": [
      { id: "hr-recruit", name: "招聘部", type: "department" as const, hasChildren: true },
      { id: "hr-train", name: "培训部", type: "department" as const, hasChildren: true },
      { id: "hr-salary", name: "薪酬部", type: "department" as const, hasChildren: true },
      { id: "hr-p1", name: "钱多多", type: "person" as const, hasChildren: false },
      { id: "hr-p2", name: "周美玲", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>人力资源中心>招聘部": [
      { id: "hr-rec-p1", name: "孙小", type: "person" as const, hasChildren: false },
      { id: "hr-rec-p2", name: "李晓明", type: "person" as const, hasChildren: false },
      { id: "hr-rec-p3", name: "张招", type: "person" as const, hasChildren: false },
      { id: "hr-rec-p4", name: "王聘", type: "person" as const, hasChildren: false },
      { id: "hr-rec-p5", name: "陈面试", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>人力资源中心>培训部": [
      { id: "hr-tra-p1", name: "王培", type: "person" as const, hasChildren: false },
      { id: "hr-tra-p2", name: "赵老师", type: "person" as const, hasChildren: false },
      { id: "hr-tra-p3", name: "刘讲师", type: "person" as const, hasChildren: false },
      { id: "hr-tra-p4", name: "李导师", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>人力资源中心>薪酬部": [
      { id: "hr-sal-p1", name: "杨薪", type: "person" as const, hasChildren: false },
      { id: "hr-sal-p2", name: "郑酬", type: "person" as const, hasChildren: false },
      { id: "hr-sal-p3", name: "吴绩效", type: "person" as const, hasChildren: false },
      { id: "hr-sal-p4", name: "黄考核", type: "person" as const, hasChildren: false },
      { id: "hr-sal-p5", name: "徐奖金", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心": [
      { id: "it-dev", name: "开发部", type: "department" as const, hasChildren: true },
      { id: "it-ops", name: "运维部", type: "department" as const, hasChildren: true },
      { id: "it-security", name: "安全部", type: "department" as const, hasChildren: true },
      { id: "it-p1", name: "李技术", type: "person" as const, hasChildren: false },
      { id: "it-p2", name: "张架构", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心>开发部": [
      { id: "it-dev-p1", name: "刘开发", type: "person" as const, hasChildren: false },
      { id: "it-dev-p2", name: "王代码", type: "person" as const, hasChildren: false },
      { id: "it-dev-p3", name: "赵程序", type: "person" as const, hasChildren: false },
      { id: "it-dev-p4", name: "陈前端", type: "person" as const, hasChildren: false },
      { id: "it-dev-p5", name: "周后端", type: "person" as const, hasChildren: false },
      { id: "it-dev-p6", name: "吴全栈", type: "person" as const, hasChildren: false },
      { id: "it-dev-p7", name: "郑工程师", type: "person" as const, hasChildren: false },
      { id: "it-dev-p8", name: "孙测试", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心>运维部": [
      { id: "it-ops-p1", name: "马运维", type: "person" as const, hasChildren: false },
      { id: "it-ops-p2", name: "朱服务器", type: "person" as const, hasChildren: false },
      { id: "it-ops-p3", name: "许网络", type: "person" as const, hasChildren: false },
      { id: "it-ops-p4", name: "韩数据库", type: "person" as const, hasChildren: false },
      { id: "it-ops-p5", name: "何部署", type: "person" as const, hasChildren: false },
      { id: "it-ops-p6", name: "冯监控", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心>安全部": [
      { id: "it-sec-p1", name: "卢安全", type: "person" as const, hasChildren: false },
      { id: "it-sec-p2", name: "苏防护", type: "person" as const, hasChildren: false },
      { id: "it-sec-p3", name: "江渗透", type: "person" as const, hasChildren: false },
      { id: "it-sec-p4", name: "高加密", type: "person" as const, hasChildren: false },
      { id: "it-sec-p5", name: "林审计", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>销售中心": [
      { id: "sales-region1", name: "华东区", type: "department" as const, hasChildren: true },
      { id: "sales-region2", name: "华南区", type: "department" as const, hasChildren: true },
      { id: "sales-region3", name: "华北区", type: "department" as const, hasChildren: true },
      { id: "sales-p1", name: "宋销售", type: "person" as const, hasChildren: false },
      { id: "sales-p2", name: "邓业绩", type: "person" as const, hasChildren: false },
      { id: "sales-p3", name: "唐客户", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>销售中心>华东区": [
      { id: "sales-east-p1", name: "彭上海", type: "person" as const, hasChildren: false },
      { id: "sales-east-p2", name: "范杭州", type: "person" as const, hasChildren: false },
      { id: "sales-east-p3", name: "曹南京", type: "person" as const, hasChildren: false },
      { id: "sales-east-p4", name: "任苏州", type: "person" as const, hasChildren: false },
      { id: "sales-east-p5", name: "谢宁波", type: "person" as const, hasChildren: false },
      { id: "sales-east-p6", name: "施无锡", type: "person" as const, hasChildren: false },
      { id: "sales-east-p7", name: "姚合肥", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>销售中心>华南区": [
      { id: "sales-south-p1", name: "顾广州", type: "person" as const, hasChildren: false },
      { id: "sales-south-p2", name: "邵深圳", type: "person" as const, hasChildren: false },
      { id: "sales-south-p3", name: "汤珠海", type: "person" as const, hasChildren: false },
      { id: "sales-south-p4", name: "方东莞", type: "person" as const, hasChildren: false },
      { id: "sales-south-p5", name: "潘佛山", type: "person" as const, hasChildren: false },
      { id: "sales-south-p6", name: "葛厦门", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>销售中心>华北区": [
      { id: "sales-north-p1", name: "奚北京", type: "person" as const, hasChildren: false },
      { id: "sales-north-p2", name: "滕天津", type: "person" as const, hasChildren: false },
      { id: "sales-north-p3", name: "殷石家庄", type: "person" as const, hasChildren: false },
      { id: "sales-north-p4", name: "罗济南", type: "person" as const, hasChildren: false },
      { id: "sales-north-p5", name: "柳青岛", type: "person" as const, hasChildren: false },
      { id: "sales-north-p6", name: "贺郑州", type: "person" as const, hasChildren: false },
      { id: "sales-north-p7", name: "毕太原", type: "person" as const, hasChildren: false },
    ],
  };

  // 根据当前路径获取当前层级数据 - 核心改动：将部门改为不可选，但仍显示用于导航
  const getCurrentLevelData = () => {
    const pathKey = orgPath.join(">");
    const data = orgStructure[pathKey] || [];
    
    // 返回所有数据（包括部门），但部门仅用于导航，不可选择
    return data;
  };

  // 获取可选择的人员数据（仅人员类型）
  const getSelectableData = () => {
    const allData = getCurrentLevelData();
    return allData.filter(item => item.type === "person");
  };

  // 模拟部门和人员树形数据（动态根据当前路径获取）
  const departmentTreeData = getCurrentLevelData();
  const selectableData = getSelectableData();

  // 进入下一层级
  const goToNextLevel = (deptName: string) => {
    setOrgPath([...orgPath, deptName]);
  };

  // 返到指定层级
  const goToLevel = (index: number) => {
    setOrgPath(orgPath.slice(0, index + 1));
  };

  // 切换单个项目的选中状态 - 只允许选择人员
  const toggleItemCheck = (id: string) => {
    const item = departmentTreeData.find(i => i.id === id);
    if (!item || item.type !== "person") return; // 只允许选择人员

    setCheckedItems(prev => {
      if (prev.includes(id)) {
        // 取消选中
        setSelectedItemsData(prevData => prevData.filter(i => i.id !== id));
        return prev.filter(item => item !== id);
      } else {
        // 选中
        setSelectedItemsData(prevData => [...prevData, { id: item.id, name: item.name, type: item.type }]);
        return [...prev, id];
      }
    });
  };

  // 全选/取消全选 - 只选择当前层级的人员
  const toggleSelectAll = () => {
    if (allSelected) {
      // 取消全选：只移除当前层级的人员项目
      const currentLevelPersonIds = selectableData.map(item => item.id);
      setCheckedItems(prev => prev.filter(id => !currentLevelPersonIds.includes(id)));
      setSelectedItemsData(prevData => prevData.filter(item => !currentLevelPersonIds.includes(item.id)));
      setAllSelected(false);
    } else {
      // 全选当前层级的人员
      const currentLevelPersonIds = selectableData.map(item => item.id);
      const newItems = selectableData.map(item => ({ id: item.id, name: item.name, type: item.type }));
      
      setCheckedItems(prev => {
        const merged = [...prev];
        currentLevelPersonIds.forEach(id => {
          if (!merged.includes(id)) {
            merged.push(id);
          }
        });
        return merged;
      });
      
      setSelectedItemsData(prevData => {
        const merged = [...prevData];
        newItems.forEach(newItem => {
          if (!merged.find(item => item.id === newItem.id)) {
            merged.push(newItem);
          }
        });
        return merged;
      });
      
      setAllSelected(true);
    }
  };

  // 从已选列中移除项目
  const removeCheckedItem = (id: string) => {
    setCheckedItems(checkedItems.filter(item => item !== id));
    setSelectedItemsData(selectedItemsData.filter(item => item.id !== id));
    if (allSelected) setAllSelected(false);
  };

  // 确认选择
  const handleConfirm = () => {
    onConfirm(selectedItemsData);
    handleClose();
  };

  // 关闭弹窗并重置状态
  const handleClose = () => {
    setCheckedItems([]);
    setSelectedItemsData([]);
    setAllSelected(false);
    setSearchText("");
    setOrgPath(initialPath);
    setAlertVisible(true); // 重置提示条显示状态
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 z-[10010]"
        style={{ backgroundColor: "rgba(140, 140, 140, 0.3)" }}
        onClick={handleClose}
      />

      {/* 弹窗 */}
      <div className="fixed left-1/2 -translate-x-1/2 z-[10020]" style={{ top: "150px" }} onClick={(e) => e.stopPropagation()}>
        <div className="bg-white rounded-lg" style={{ width: "800px", height: "600px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}>
          {/* 弹标题 */}
          <div className="px-6 py-4 border-b rounded-t-lg" style={{ borderColor: "#D9D9D9", backgroundColor: "#ECEFF4" }}>
            <h2 className="text-center" style={{ color: "#333333", fontSize: "16px", fontWeight: "bold" }}>{title}</h2>
          </div>

          {/* 提示条 */}
          {showAlert && alertVisible && (
            <div className="flex items-start gap-2 px-4 py-3 mx-4 mt-4 rounded" style={{ backgroundColor: "#FFFBE6" }}>
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#FAAD14" }} />
              <div className="flex-1 text-sm" style={{ color: "#333333", lineHeight: "1.5" }}>
                {alertText}
              </div>
              <button
                onClick={() => setAlertVisible(false)}
                className="flex-shrink-0 hover:opacity-70 transition-opacity"
              >
                <X className="w-4 h-4" style={{ color: "#999999" }} />
              </button>
            </div>
          )}

          {/* 弹窗内容 */}
          <div className="flex gap-6 px-8" style={{ height: (showAlert && alertVisible) ? "calc(100% - 200px)" : "calc(100% - 128px)" }}>
            {/* 左侧：选择区域 */}
            <div className="flex-1 py-8 overflow-auto flex flex-col">
              {/* 选择标题 */}
              <div className="text-sm mb-3" style={{ color: "#666666" }}>选择：</div>
              
              {/* 卡片：搜索框及下方内容 */}
              <div className="flex-1 p-4 rounded-lg flex flex-col overflow-hidden" style={{ backgroundColor: "#F4F6F8", border: "1px solid #D9D9D9" }}>
                {/* 搜索框 */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#999999" }} />
                  <input
                    type="text"
                    placeholder="搜索"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full border rounded pl-10 pr-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    style={{ borderColor: "#D9D9D9", color: "#333333", backgroundColor: "#FFFFFF" }}
                  />
                </div>

                {/* 根据 mode 显示不同内容 */}
                {mode === "role" ? (
                  /* 角色模式：显示角色树 */
                  <div className="flex-1 overflow-auto custom-scrollbar">
                    {roleTreeData.map(node => renderRoleNode(node))}
                  </div>
                ) : (
                  /* 成员模式：显示部门导航和人员列表 */
                  <>
                    {/* 路径导航 */}
                    <div className="mb-3 text-xs" style={{ color: "#999999" }}>
                      {orgPath.map((path, index) => (
                        <span key={index}>
                          {index > 0 && <span className="mx-1">&gt;</span>}
                          {index < orgPath.length - 1 ? (
                            <span className="text-blue-500 cursor-pointer hover:underline" onClick={() => goToLevel(index)}>
                              {path}
                            </span>
                          ) : (
                            <span>{path}</span>
                          )}
                        </span>
                      ))}
                    </div>

                    {/* 部门人员列表 */}
                    <div className="space-y-1 flex-1 overflow-auto custom-scrollbar">
                      {/* 全选选项 - 仅在有可选人员时显示 */}
                      {selectableData.length > 0 && (
                        <div
                          className="flex items-center gap-2 px-2 rounded cursor-pointer transition-colors"
                          style={{ height: "32px" }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                          onClick={toggleSelectAll}
                        >
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={toggleSelectAll}
                            className="w-4 h-4 cursor-pointer"
                            style={{ accentColor: "#1890FF" }}
                          />
                          <span className="text-sm" style={{ color: "#333333" }}>全选</span>
                        </div>
                      )}

                      {/* 部门和人员列表 */}
                      {departmentTreeData.map((item) => (
                        <div
                          key={item.id}
                          className={`flex items-center gap-2 px-2 rounded transition-colors ${item.type === "department" ? "" : "cursor-pointer"}`}
                          style={{ height: "32px" }}
                          onMouseEnter={(e) => {
                            if (item.type === "person") {
                              e.currentTarget.style.backgroundColor = "#E7EAEF";
                            }
                          }}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                          onClick={() => item.type === "person" && toggleItemCheck(item.id)}
                        >
                          {/* 部门没有复选框，人员有复选框 */}
                          {item.type === "person" ? (
                            <>
                              <input
                                type="checkbox"
                                checked={checkedItems.includes(item.id)}
                                onChange={() => toggleItemCheck(item.id)}
                                className="w-4 h-4 cursor-pointer flex-shrink-0"
                                style={{ accentColor: "#1890FF" }}
                              />
                              {/* 人员头像 */}
                              <svg className="rounded-full flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                                <path d="M512 0a512 512 0 1 0 512 512A512 512 0 0 0 512 0zM213.333 832A298.667 298.667 0 0 1 512 533.333a170.667 170.667 0 1 1 170.667-170.666A170.667 170.667 0 0 1 512 533.333 298.667 298.667 0 0 1 810.667 832z" fill="#8A8A8A" />
                              </svg>
                              <span className="text-sm" style={{ color: "#333333" }}>
                                {item.name}
                              </span>
                            </>
                          ) : (
                            <>
                              {/* 部门项：不显示复选框，左侧留空占位 */}
                              <div className="w-4 h-4 flex-shrink-0" />
                              <span className="text-sm" style={{ color: "#666666" }}>
                                {item.name}
                              </span>
                            </>
                          )}
                          
                          {/* 下级按钮 - 仅部门显示 */}
                          {item.hasChildren && item.type === "department" && (
                            <>
                              <svg className="ml-auto flex-shrink-0" viewBox="0 0 1024 1024" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
                                <path d="M672 64v320h-128v96H832V640h128v320h-320v-320h128V544H256V640h128v320H64v-320h128V480h288V384h-128V64h320zM320 704H128v192h192v-192z m576 0h-192v192h192v-192zM608 128h-192v192h192V128z" fill="#1296db" />
                              </svg>
                              <span 
                                className="text-sm cursor-pointer hover:underline" 
                                style={{ color: "#1890FF" }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  goToNextLevel(item.name);
                                }}
                              >
                                下级
                              </span>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 右侧：已选区域 */}
            <div className="flex-1 py-8 overflow-auto flex flex-col" style={{ backgroundColor: "#FFFFFF" }}>
              <div className="text-sm mb-3" style={{ color: "#666666" }}>已选：</div>
              
              {/* 卡片：已选内容区域 */}
              <div className="flex-1 p-4 rounded-lg flex flex-col overflow-hidden" style={{ backgroundColor: "#F4F6F8", border: "1px solid #D9D9D9" }}>
                {selectedItemsData.length === 0 ? (
                  <div className="text-sm text-center py-12" style={{ color: "#999999" }}>未选择任何成</div>
                ) : (
                  <div className="space-y-2 flex-1 overflow-auto">
                    {selectedItemsData.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2 px-3 rounded transition-colors"
                        style={{ height: "36px", backgroundColor: "#F4F6F8" }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#F4F6F8"}
                      >
                        {/* 根据类型显示不同图标 */}
                        {item.type === "role" ? (
                          /* 角色图标 - 与左侧角色树一致 */
                          <svg 
                            className="flex-shrink-0" 
                            viewBox="64 64 896 896" 
                            width="14" 
                            height="14"
                            style={{ color: "#AEE4FA" }}
                          >
                            <path d="M858.5 763.6a374 374 0 0 0-80.6-119.5 375.63 375.63 0 0 0-119.5-80.6c-.4-.2-.8-.3-1.2-.5C719.5 518 760 444.7 760 362c0-137-111-248-248-248S264 225 264 362c0 82.7 40.5 156 102.8 201.1-.4.2-.8.3-1.2.5-44.8 18.9-85 46-119.5 80.6a375.63 375.63 0 0 0-80.6 119.5A371.7 371.7 0 0 0 136 901.8a8 8 0 0 0 8 8.2h60c4.4 0 7.9-3.5 8-7.8 2-77.2 33-149.5 87.8-204.3 56.7-56.7 132-87.9 212.2-87.9s155.5 31.2 212.2 87.9C779 752.7 810 825 812 902.2c.1 4.4 3.6 7.8 8 7.8h60a8 8 0 0 0 8-8.2c-1-47.8-10.9-94.3-29.5-138.2zM512 534c-45.9 0-89.1-17.9-121.6-50.4S340 407.9 340 362c0-45.9 17.9-89.1 50.4-121.6S466.1 190 512 190s89.1 17.9 121.6 50.4S684 316.1 684 362c0 45.9-17.9 89.1-50.4 121.6S557.9 534 512 534z" fill="currentColor" />
                          </svg>
                        ) : (
                          /* 人员头像 */
                          <svg className="rounded-full flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                            <path d="M512 0a512 512 0 1 0 512 512A512 512 0 0 0 512 0zM213.333 832A298.667 298.667 0 0 1 512 533.333a170.667 170.667 0 1 1 170.667-170.666A170.667 170.667 0 0 1 512 533.333 298.667 298.667 0 0 1 810.667 832z" fill="#8A8A8A" />
                          </svg>
                        )}
                        <span className="text-sm flex-1" style={{ color: "#333333" }}>{item.name}</span>
                        <button
                          onClick={() => removeCheckedItem(item.id)}
                          className="hover:opacity-70 transition-opacity flex-shrink-0"
                        >
                          <XCircle className="w-4 h-4" style={{ color: "#999999" }} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="px-6 py-4 border-t flex justify-center gap-3" style={{ borderColor: "#D9D9D9" }}>
            <button
              onClick={handleConfirm}
              className="px-5 py-2 rounded-lg text-sm hover:opacity-90 transition-opacity"
              style={{ backgroundColor: "#1890FF", color: "#FFFFFF" }}
            >
              确定
            </button>
            <button
              onClick={handleClose}
              className="px-5 py-2 border rounded-lg text-sm hover:bg-gray-50 transition-colors"
              style={{ borderColor: "#D9D9D9", color: "#666666" }}
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </>
  );
}