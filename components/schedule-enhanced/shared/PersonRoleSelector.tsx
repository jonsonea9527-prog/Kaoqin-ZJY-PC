import { Search, Folder, XCircle, User, ChevronRight, ChevronDown } from "lucide-react";
import { useState, useEffect, useMemo, useCallback } from "react";

// 生成头像URL的辅助函数
const getAvatarUrl = (id: string): string => {
  // 基于ID生成一个1-70之间的数字（pravatar.cc支持70个头像）
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
    hash = hash & hash;
  }
  const avatarNumber = Math.abs(hash % 70) + 1;
  return `https://i.pravatar.cc/48?img=${avatarNumber}`;
};

const preloadedAvatarUrls = new Set<string>();

/** 选中人员时预加载头像，减少右侧已选列表头像滞后 */
function preloadPersonAvatar(id: string) {
  const url = getAvatarUrl(id);
  if (preloadedAvatarUrls.has(url)) return;
  preloadedAvatarUrls.add(url);
  const img = new Image();
  img.src = url;
}

const PERSON_AVATAR_FALLBACK_PATH =
  "M512 0a512 512 0 1 0 512 512A512 512 0 0 0 512 0zM213.333 832A298.667 298.667 0 0 1 512 533.333a170.667 170.667 0 1 1 170.667-170.666A170.667 170.667 0 0 1 512 533.333 298.667 298.667 0 0 1 810.667 832z";

/** 人员头像：默认占位立即展示，网络图加载后叠显，避免已选列表先出名称后出头像 */
function PersonListAvatar({ id, name, size = 24 }: { id: string; name: string; size?: number }) {
  const avatarUrl = getAvatarUrl(id);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageLoaded(false);
    setImageFailed(false);
    const img = new Image();
    img.src = avatarUrl;
    if (img.complete) {
      setImageLoaded(true);
      return;
    }
    img.onload = () => setImageLoaded(true);
    img.onerror = () => setImageFailed(true);
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [avatarUrl]);

  const sizePx = `${size}px`;

  return (
    <div
      className="relative flex-shrink-0"
      style={{ width: sizePx, height: sizePx, minWidth: sizePx, minHeight: sizePx }}
    >
      <svg
        className="rounded-full absolute inset-0"
        viewBox="0 0 1024 1024"
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        aria-hidden
      >
        <path d={PERSON_AVATAR_FALLBACK_PATH} fill="#8A8A8A" />
      </svg>
      {!imageFailed && (
        <img
          src={avatarUrl}
          alt={name}
          className="rounded-full object-cover absolute inset-0"
          style={{ width: sizePx, height: sizePx, opacity: imageLoaded ? 1 : 0 }}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageFailed(true)}
        />
      )}
    </div>
  );
}

// 组件Props接口
interface PersonRoleSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedItems: SelectedItem[]) => void;
  title?: string;
  initialPath?: string[];
  allowSelectDepartment?: boolean; // 是否允许选择部门，默认false
  showTabs?: boolean; // 是否显示Tab切换，默认true
  onlyDepartment?: boolean; // 是否仅显示部门（不显示人员），默认false
  defaultTab?: "org" | "role"; // 默认显示的Tab，默认"org"
  initialSelected?: SelectedItem[]; // 初始选中的项目
  /** 数据权限：仅展示这些部门（null 表示不限制） */
  allowedDepartmentNames?: string[] | null;
  /** 数据权限：人员是否可选（未传表示不限制） */
  filterPersonName?: (name: string) => boolean;
  /** 与权限设置「请选择部门」弹窗一致的 700×529 紧凑排版（可不关闭 Tab、不限于仅选部门） */
  compactLayout?: boolean;
}

// 选中项目的数据结构
export interface SelectedItem {
  id: string;
  name: string;
  type: "person" | "role" | "department";
  avatar?: string;
  members?: SelectedItem[]; // 角色下的成员
}

// 组织架构节点数据结构
interface OrgNode {
  id: string;
  name: string;
  type: "person" | "department";
  hasChildren: boolean;
}

// 角色成员数据结构
interface RoleMember {
  id: string;
  name: string;
  avatar?: string;
}

// 角色节点数据结构
interface RoleNode {
  id: string;
  name: string;
  type: "role" | "group";
  hasChildren: boolean;
  avatar?: string;
  members?: RoleMember[]; // 角色下的成员列表
}

export function PersonRoleSelector({
  isOpen,
  onClose,
  onConfirm,
  title = "选择人员与角色",
  initialPath = ["通讯录", "得尔夫集团"],
  allowSelectDepartment = false,
  showTabs = true,
  onlyDepartment = false,
  defaultTab = "org",
  initialSelected = [],
  allowedDepartmentNames = null,
  filterPersonName,
  compactLayout,
}: PersonRoleSelectorProps) {
  // Tab切换状态：org-组织架构, role-角色列表
  const [activeTab, setActiveTab] = useState<"org" | "role">(defaultTab);
  
  // 组织架构级路径
  const [orgPath, setOrgPath] = useState<string[]>(initialPath);
  
  // 角色展开/收起状态管理
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());
  
  // 选中的项目ID列表
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  
  // 存储完整的选中项目信息（用于跨层级显示）
  const [selectedItemsData, setSelectedItemsData] = useState<SelectedItem[]>([]);
  
  // 搜索文本
  const [searchText, setSearchText] = useState("");

  // 监听弹窗打开，回显已选项目
  useEffect(() => {
    if (isOpen && initialSelected && initialSelected.length > 0) {
      setCheckedItems(initialSelected.map(item => item.id));
      setSelectedItemsData(initialSelected);
    }
  }, [isOpen, initialSelected]);

  // 完整的组织架构数据（保持原样）
  const orgStructure: Record<string, OrgNode[]> = {
    "通讯录": [
      { id: "group", name: "得尔夫集团", type: "department" as const, hasChildren: true }
    ],
    "通讯录>得尔夫集团": [
      { id: "finance", name: "财务管理中心", type: "department" as const, hasChildren: true },
      { id: "hr", name: "人力资源中心", type: "department" as const, hasChildren: true },
      { id: "it", name: "信息技术中心", type: "department" as const, hasChildren: true },
      { id: "sales", name: "销售中心", type: "department" as const, hasChildren: true },
      { id: "operation", name: "运营心", type: "department" as const, hasChildren: true },
      { id: "marketing", name: "市场部", type: "department" as const, hasChildren: true },
      { id: "rd", name: "研发中心", type: "department" as const, hasChildren: true },
    ],
    "通讯录>得尔夫集团>财务管理中心": [
      { id: "ceo", name: "总经理", type: "department" as const, hasChildren: true },
      { id: "fund", name: "资金部", type: "department" as const, hasChildren: true },
      { id: "accounting", name: "会计部", type: "department" as const, hasChildren: true },
      { id: "audit", name: "审计部", type: "department" as const, hasChildren: true },
      { id: "person1", name: "周巍巍", type: "person" as const, hasChildren: false },
      { id: "person2", name: "钱多多", type: "person" as const, hasChildren: false },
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
      { id: "fund-p6", name: "孙强", type: "person" as const, hasChildren: false },
      { id: "fund-p7", name: "周杰", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>财务管理中心>会计部": [
      { id: "acc-p1", name: "英", type: "person" as const, hasChildren: false },
      { id: "acc-p2", name: "潘姗姗", type: "person" as const, hasChildren: false },
      { id: "acc-p3", name: "黄玲玲", type: "person" as const, hasChildren: false },
      { id: "acc-p4", name: "孙成", type: "person" as const, hasChildren: false },
      { id: "acc-p5", name: "何亚宁", type: "person" as const, hasChildren: false },
      { id: "acc-p6", name: "林芳", type: "person" as const, hasChildren: false },
      { id: "acc-p7", name: "吴刚", type: "person" as const, hasChildren: false },
      { id: "acc-p8", name: "郑婷", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>财管中心>审计部": [
      { id: "audit-p1", name: "马云飞", type: "person" as const, hasChildren: false },
      { id: "audit-p2", name: "刘建国", type: "person" as const, hasChildren: false },
      { id: "audit-p3", name: "张欣", type: "person" as const, hasChildren: false },
      { id: "audit-p4", name: "李敏", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>人力资源中心": [
      { id: "recruit", name: "招聘部", type: "department" as const, hasChildren: true },
      { id: "training", name: "培训部", type: "department" as const, hasChildren: true },
      { id: "compensation", name: "薪酬福利部", type: "department" as const, hasChildren: true },
      { id: "hr-p1", name: "刘人事", type: "person" as const, hasChildren: false },
      { id: "hr-p2", name: "王HR", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>人力资源中心>招聘部": [
      { id: "recruit-p1", name: "张招聘", type: "person" as const, hasChildren: false },
      { id: "recruit-p2", name: "李面试", type: "person" as const, hasChildren: false },
      { id: "recruit-p3", name: "王猎头", type: "person" as const, hasChildren: false },
      { id: "recruit-p4", name: "赵选拔", type: "person" as const, hasChildren: false },
      { id: "recruit-p5", name: "陈伯乐", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>人力资源中心>培训部": [
      { id: "training-p1", name: "周培训", type: "person" as const, hasChildren: false },
      { id: "training-p2", name: "吴讲师", type: "person" as const, hasChildren: false },
      { id: "training-p3", name: "郑教练", type: "person" as const, hasChildren: false },
      { id: "training-p4", name: "孙导师", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>人力资源中心>薪酬福利部": [
      { id: "comp-p1", name: "马薪资", type: "person" as const, hasChildren: false },
      { id: "comp-p2", name: "林福利", type: "person" as const, hasChildren: false },
      { id: "comp-p3", name: "何绩效", type: "person" as const, hasChildren: false },
      { id: "comp-p4", name: "许考核", type: "person" as const, hasChildren: false },
      { id: "comp-p5", name: "谢奖金", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心": [
      { id: "dev", name: "开发部", type: "department" as const, hasChildren: true },
      { id: "ops", name: "运维部", type: "department" as const, hasChildren: true },
      { id: "product", name: "产品部", type: "department" as const, hasChildren: true },
      { id: "test", name: "测试部", type: "department" as const, hasChildren: true },
      { id: "it-p1", name: "李CTO", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心>开发部": [
      { id: "dev-p1", name: "王码农", type: "person" as const, hasChildren: false },
      { id: "dev-p2", name: "张程序", type: "person" as const, hasChildren: false },
      { id: "dev-p3", name: "李架构", type: "person" as const, hasChildren: false },
      { id: "dev-p4", name: "赵全栈", type: "person" as const, hasChildren: false },
      { id: "dev-p5", name: "刘前端", type: "person" as const, hasChildren: false },
      { id: "dev-p6", name: "陈后端", type: "person" as const, hasChildren: false },
      { id: "dev-p7", name: "周算法", type: "person" as const, hasChildren: false },
      { id: "dev-p8", name: "吴数据", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心>运维部": [
      { id: "ops-p1", name: "孙运维", type: "person" as const, hasChildren: false },
      { id: "ops-p2", name: "郑网络", type: "person" as const, hasChildren: false },
      { id: "ops-p3", name: "马服务", type: "person" as const, hasChildren: false },
      { id: "ops-p4", name: "林安全", type: "person" as const, hasChildren: false },
      { id: "ops-p5", name: "何监控", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心>产品部": [
      { id: "product-p1", name: "许产品", type: "person" as const, hasChildren: false },
      { id: "product-p2", name: "谢经理", type: "person" as const, hasChildren: false },
      { id: "product-p3", name: "韩需求", type: "person" as const, hasChildren: false },
      { id: "product-p4", name: "曹原型", type: "person" as const, hasChildren: false },
      { id: "product-p5", name: "冯交互", type: "person" as const, hasChildren: false },
      { id: "product-p6", name: "蒋体验", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心>测试部": [
      { id: "test-p1", name: "沈测试", type: "person" as const, hasChildren: false },
      { id: "test-p2", name: "卫质量", type: "person" as const, hasChildren: false },
      { id: "test-p3", name: "蒋自动化", type: "person" as const, hasChildren: false },
      { id: "test-p4", name: "蔡性能", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>销售中心": [
      { id: "sales-region1", name: "华东区", type: "department" as const, hasChildren: true },
      { id: "sales-region2", name: "华北区", type: "department" as const, hasChildren: true },
      { id: "sales-region3", name: "华南区", type: "department" as const, hasChildren: true },
      { id: "sales-p1", name: "周销售", type: "person" as const, hasChildren: false },
      { id: "sales-p2", name: "吴总监", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>销售中心>华东区": [
      { id: "east-p1", name: "上海-张三", type: "person" as const, hasChildren: false },
      { id: "east-p2", name: "杭州-李四", type: "person" as const, hasChildren: false },
      { id: "east-p3", name: "南京-王五", type: "person" as const, hasChildren: false },
      { id: "east-p4", name: "苏州-赵六", type: "person" as const, hasChildren: false },
      { id: "east-p5", name: "宁波-孙七", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>销售中心>华北区": [
      { id: "north-p1", name: "北京-周八", type: "person" as const, hasChildren: false },
      { id: "north-p2", name: "天津-吴九", type: "person" as const, hasChildren: false },
      { id: "north-p3", name: "石家庄-郑十", type: "person" as const, hasChildren: false },
      { id: "north-p4", name: "济南-孙一", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>销售中心>华南区": [
      { id: "south-p1", name: "广州-马二", type: "person" as const, hasChildren: false },
      { id: "south-p2", name: "深圳-林三", type: "person" as const, hasChildren: false },
      { id: "south-p3", name: "珠海-何四", type: "person" as const, hasChildren: false },
      { id: "south-p4", name: "厦门-许五", type: "person" as const, hasChildren: false },
      { id: "south-p5", name: "佛山-谢六", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>运营中心": [
      { id: "operation-p1", name: "韩运营", type: "person" as const, hasChildren: false },
      { id: "operation-p2", name: "曹策划", type: "person" as const, hasChildren: false },
      { id: "operation-p3", name: "冯推广", type: "person" as const, hasChildren: false },
      { id: "operation-p4", name: "蒋数据", type: "person" as const, hasChildren: false },
      { id: "operation-p5", name: "沈活动", type: "person" as const, hasChildren: false },
      { id: "operation-p6", name: "卫内容", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>市场部": [
      { id: "marketing-p1", name: "蔡市场", type: "person" as const, hasChildren: false },
      { id: "marketing-p2", name: "余品牌", type: "person" as const, hasChildren: false },
      { id: "marketing-p3", name: "杜公关", type: "person" as const, hasChildren: false },
      { id: "marketing-p4", name: "叶媒介", type: "person" as const, hasChildren: false },
      { id: "marketing-p5", name: "潘广告", type: "person" as const, hasChildren: false },
      { id: "marketing-p6", name: "施设计", type: "person" as const, hasChildren: false },
      { id: "marketing-p7", name: "范创意", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>研发中心": [
      { id: "rd-hard", name: "硬件研发部", type: "department" as const, hasChildren: true },
      { id: "rd-soft", name: "软件研发部", type: "department" as const, hasChildren: true },
      { id: "rd-p1", name: "彭研发", type: "person" as const, hasChildren: false },
      { id: "rd-p2", name: "郎创新", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>研发中心>硬件研发部": [
      { id: "hard-p1", name: "鲁硬件", type: "person" as const, hasChildren: false },
      { id: "hard-p2", name: "韦电路", type: "person" as const, hasChildren: false },
      { id: "hard-p3", name: "昌嵌入", type: "person" as const, hasChildren: false },
      { id: "hard-p4", name: "马芯片", type: "person" as const, hasChildren: false },
    ],
    "通讯录>得尔夫集团>研发中心>软件研发部": [
      { id: "soft-p1", name: "苗软件", type: "person" as const, hasChildren: false },
      { id: "soft-p2", name: "凤系统", type: "person" as const, hasChildren: false },
      { id: "soft-p3", name: "花平台", type: "person" as const, hasChildren: false },
      { id: "soft-p4", name: "方框架", type: "person" as const, hasChildren: false },
      { id: "soft-p5", name: "俞工具", type: "person" as const, hasChildren: false },
    ],
  };

  // 角色数据结构（改为树形结构，包含成员）
  const roleTreeData: RoleNode[] = [
    {
      id: "contract-manager",
      name: "合同管理员",
      type: "group",
      hasChildren: true,
      members: [
        {
          id: "role-manager-1",
          name: "超管理员",
          avatar: "https://i.pravatar.cc/150?img=11",
          members: [
            { id: "role-manager-1-m1", name: "王洋群" },
            { id: "role-manager-1-m2", name: "赵吉" }
          ]
        } as any,
        {
          id: "role-manager-2",
          name: "合同管理员",
          avatar: "https://i.pravatar.cc/150?img=12",
          members: [
            { id: "role-manager-2-m1", name: "李明" },
            { id: "role-manager-2-m2", name: "张华" }
          ]
        } as any,
        {
          id: "role-manager-3",
          name: "部门管理员",
          avatar: "https://i.pravatar.cc/150?img=13",
          members: [
            { id: "role-manager-3-m1", name: "陈刚" }
          ]
        } as any,
        {
          id: "role-manager-4",
          name: "项目管理员",
          avatar: "https://i.pravatar.cc/150?img=14",
          members: [
            { id: "role-manager-4-m1", name: "周伟" },
            { id: "role-manager-4-m2", name: "吴敏" },
            { id: "role-manager-4-m3", name: "郑强" }
          ]
        } as any
      ] as any
    },
    {
      id: "select-upstream",
      name: "选择上下游共享角色",
      type: "group",
      hasChildren: true,
      members: [
        {
          id: "role-share-1",
          name: "供应商共享",
          avatar: "https://i.pravatar.cc/150?img=21",
          members: [
            { id: "role-share-1-m1", name: "孙江" },
            { id: "role-share-1-m2", name: "冯丽" }
          ]
        } as any,
        {
          id: "role-share-2",
          name: "客户共享",
          avatar: "https://i.pravatar.cc/150?img=22",
          members: [
            { id: "role-share-2-m1", name: "许海" }
          ]
        } as any,
        {
          id: "role-share-3",
          name: "合作伙伴共享",
          avatar: "https://i.pravatar.cc/150?img=23",
          members: [
            { id: "role-share-3-m1", name: "谢军" },
            { id: "role-share-3-m2", name: "韩雪" }
          ]
        } as any
      ] as any
    },
    {
      id: "team",
      name: "默认",
      type: "group",
      hasChildren: true,
      members: [
        {
          id: "role-team-1",
          name: "测试加入人11",
          avatar: "https://i.pravatar.cc/150?img=1",
          members: [
            { id: "role-team-1-m1", name: "刘备" }
          ]
        } as any,
        {
          id: "role-team-2",
          name: "团队成员A",
          avatar: "https://i.pravatar.cc/150?img=2",
          members: [
            { id: "role-team-2-m1", name: "关羽" },
            { id: "role-team-2-m2", name: "张飞" }
          ]
        } as any,
        {
          id: "role-team-3",
          name: "团队成员B",
          avatar: "https://i.pravatar.cc/150?img=3",
          members: [
            { id: "role-team-3-m1", name: "赵云" }
          ]
        } as any,
        {
          id: "role-team-4",
          name: "团队成员C",
          avatar: "https://i.pravatar.cc/150?img=4",
          members: [
            { id: "role-team-4-m1", name: "马超" },
            { id: "role-team-4-m2", name: "黄忠" }
          ]
        } as any,
        {
          id: "role-team-5",
          name: "团队协作者",
          avatar: "https://i.pravatar.cc/150?img=5",
          members: [
            { id: "role-team-5-m1", name: "诸葛亮" },
            { id: "role-team-5-m2", name: "庞统" },
            { id: "role-team-5-m3", name: "法正" }
          ]
        } as any
      ] as any
    },
    {
      id: "service",
      name: "职务",
      type: "group",
      hasChildren: true,
      members: [
        {
          id: "role-service-1",
          name: "财务",
          members: [
            { id: "role-service-1-m1", name: "财务-张三" },
            { id: "role-service-1-m2", name: "财务-李四" }
          ]
        } as any,
        {
          id: "role-service-2",
          name: "法务",
          members: [
            { id: "role-service-2-m1", name: "法务-王五" }
          ]
        } as any,
        {
          id: "role-service-3",
          name: "采购",
          members: [
            { id: "role-service-3-m1", name: "采购-赵六" },
            { id: "role-service-3-m2", name: "采购-孙七" }
          ]
        } as any,
        {
          id: "role-service-4",
          name: "销售",
          members: [
            { id: "role-service-4-m1", name: "销售-周八" },
            { id: "role-service-4-m2", name: "销售-吴九" },
            { id: "role-service-4-m3", name: "销售-郑十" }
          ]
        } as any,
        {
          id: "role-service-5",
          name: "技术",
          members: [
            { id: "role-service-5-m1", name: "技术-冯一" },
            { id: "role-service-5-m2", name: "技术-陈二" }
          ]
        } as any,
        {
          id: "role-service-6",
          name: "人力资源",
          members: [
            { id: "role-service-6-m1", name: "HR-楚三" }
          ]
        } as any,
        {
          id: "role-service-7",
          name: "行政",
          members: [
            { id: "role-service-7-m1", name: "行政-魏四" },
            { id: "role-service-7-m2", name: "行政-韩五" }
          ]
        } as any
      ] as any
    },
    {
      id: "approval",
      name: "审批角色",
      type: "group",
      hasChildren: true,
      members: [
        {
          id: "role-approval-1",
          name: "一级审批人",
          avatar: "https://i.pravatar.cc/150?img=31",
          members: [
            { id: "role-approval-1-m1", name: "审批-曹六" },
            { id: "role-approval-1-m2", name: "审批-袁七" }
          ]
        } as any,
        {
          id: "role-approval-2",
          name: "二级审批人",
          avatar: "https://i.pravatar.cc/150?img=32",
          members: [
            { id: "role-approval-2-m1", name: "审批-刘八" }
          ]
        } as any,
        {
          id: "role-approval-3",
          name: "三级审批人",
          avatar: "https://i.pravatar.cc/150?img=33",
          members: [
            { id: "role-approval-3-m1", name: "审批-孙九" },
            { id: "role-approval-3-m2", name: "审批-周十" }
          ]
        } as any,
        {
          id: "role-approval-4",
          name: "终审人",
          avatar: "https://i.pravatar.cc/150?img=34",
          members: [
            { id: "role-approval-4-m1", name: "终审-董一" }
          ]
        } as any,
        {
          id: "role-approval-5",
          name: "会签审批人",
          avatar: "https://i.pravatar.cc/150?img=35",
          members: [
            { id: "role-approval-5-m1", name: "会签-袁二" },
            { id: "role-approval-5-m2", name: "会签-公三" }
          ]
        } as any
      ] as any
    },
    {
      id: "finance-role",
      name: "财务角色",
      type: "group",
      hasChildren: true,
      members: [
        {
          id: "role-finance-1",
          name: "出纳",
          avatar: "https://i.pravatar.cc/150?img=41",
          members: [
            { id: "role-finance-1-m1", name: "出纳-田四" }
          ]
        } as any,
        {
          id: "role-finance-2",
          name: "会计",
          avatar: "https://i.pravatar.cc/150?img=42",
          members: [
            { id: "role-finance-2-m1", name: "会计-吕五" },
            { id: "role-finance-2-m2", name: "会计-范六" }
          ]
        } as any,
        {
          id: "role-finance-3",
          name: "财务主管",
          avatar: "https://i.pravatar.cc/150?img=43",
          members: [
            { id: "role-finance-3-m1", name: "主管-韦七" }
          ]
        } as any,
        {
          id: "role-finance-4",
          name: "财务经理",
          avatar: "https://i.pravatar.cc/150?img=44",
          members: [
            { id: "role-finance-4-m1", name: "经理-严八" },
            { id: "role-finance-4-m2", name: "经理-华九" }
          ]
        } as any,
        {
          id: "role-finance-5",
          name: "财务总监",
          avatar: "https://i.pravatar.cc/150?img=45",
          members: [
            { id: "role-finance-5-m1", name: "总监-金十" }
          ]
        } as any,
        {
          id: "role-finance-6",
          name: "审计专员",
          avatar: "https://i.pravatar.cc/150?img=46",
          members: [
            { id: "role-finance-6-m1", name: "审计-魏一" },
            { id: "role-finance-6-m2", name: "审计-陶二" }
          ]
        } as any
      ] as any
    }
  ];

  // 根据当���路径获取组织架构数据
  const getCurrentOrgData = () => {
    const pathKey = orgPath.join(">");
    return orgStructure[pathKey] || [];
  };

  // 获取当前显示的数据
  const getCurrentData = () => {
    if (activeTab === "org") {
      return getCurrentOrgData();
    } else {
      return [];
    }
  };

  const isDeptNameInAllowed = (deptName: string): boolean => {
    if (!allowedDepartmentNames || allowedDepartmentNames.length === 0) return true;
    return allowedDepartmentNames.some(
      (m) => deptName === m || deptName.includes(m) || m.includes(deptName),
    );
  };

  const isOrgItemVisible = useCallback((item: OrgNode): boolean => {
    if (item.type === "department") {
      return isDeptNameInAllowed(item.name);
    }
    if (item.type === "person" && filterPersonName) {
      return filterPersonName(item.name);
    }
    return true;
  }, [filterPersonName, allowedDepartmentNames]);

  /** 递归收集当前路径下所有可选组织项（全选：选人员时含子部门内全部人员） */
  const collectOrgSelectableItems = useCallback((pathKey: string): OrgNode[] => {
    const nodes = orgStructure[pathKey] || [];
    const result: OrgNode[] = [];

    for (const item of nodes) {
      if (!isOrgItemVisible(item)) continue;

      if (onlyDepartment) {
        if (item.type === "department") {
          result.push(item);
          if (item.hasChildren) {
            result.push(...collectOrgSelectableItems(`${pathKey}>${item.name}`));
          }
        }
        continue;
      }

      if (item.type === "person") {
        result.push(item);
        continue;
      }

      if (item.type === "department" && item.hasChildren) {
        if (allowSelectDepartment) {
          result.push(item);
        }
        result.push(...collectOrgSelectableItems(`${pathKey}>${item.name}`));
      }
    }

    return result;
  }, [allowSelectDepartment, isOrgItemVisible, onlyDepartment]);

  const currentData = getCurrentData().filter(isOrgItemVisible);

  const scopedSelectableItems = useMemo(
    () => collectOrgSelectableItems(orgPath.join(">")),
    [collectOrgSelectableItems, orgPath],
  );

  const isAllSelectedInScope = useMemo(
    () =>
      scopedSelectableItems.length > 0 &&
      scopedSelectableItems.every((item) => checkedItems.includes(item.id)),
    [scopedSelectableItems, checkedItems],
  );

  // 进入下一层级（仅组织架构）
  const goToNextLevel = (name: string) => {
    if (activeTab === "org") {
      setOrgPath([...orgPath, name]);
    }
  };

  // 返回到指定层级（仅组织架构）
  const goToLevel = (index: number) => {
    if (activeTab === "org") {
      setOrgPath(orgPath.slice(0, index + 1));
    }
  };

  // 获取当前路径（仅组织架构）
  const getCurrentPath = () => {
    return activeTab === "org" ? orgPath : ["智能合同"];
  };

  // 切换组展开/收起
  const toggleGroupExpand = (id: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // 切换角色展开/收起
  const toggleRoleExpand = (id: string) => {
    setExpandedRoles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // 切换单个项目的选中状态（组织架构）
  const toggleOrgItemCheck = (id: string) => {
    const item = currentData.find(i => i.id === id);
    if (!item) return;

    // 对于部门，不允许选择（除非allowSelectDepartment或onlyDepartment为true）
    if (item.type === "department" && !allowSelectDepartment && !onlyDepartment) return;

    // 在onlyDepartment模式下，不允许选择人员
    if (onlyDepartment && item.type === "person") return;

    const selectedItem: SelectedItem = {
      id: item.id,
      name: item.name,
      type: item.type === "person" ? "person" : "department",
    };

    // 分开更新状态，避免在 setState 回调内触发另一处 setState（Strict Mode 下会重复添加）
    setCheckedItems((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id],
    );
    setSelectedItemsData((prev) => {
      if (prev.some((i) => i.id === id)) {
        return prev.filter((i) => i.id !== id);
      }
      if (item.type === "person") {
        preloadPersonAvatar(id);
      }
      return [...prev, selectedItem];
    });
  };

  // 切换角色选中状态（包括所有成）
  const toggleRoleCheck = (roleNode: any) => {
    const isChecked = checkedItems.includes(roleNode.id);
    
    if (isChecked) {
      // 取消选中：移除该角色
      setCheckedItems(prev => prev.filter(id => id !== roleNode.id));
      setSelectedItemsData(prevData => prevData.filter(item => item.id !== roleNode.id));
    } else {
      // 选中：仅添加角色，不添加成员到selectedItemsData
      const selectedItem: SelectedItem = {
        id: roleNode.id,
        name: roleNode.name,
        type: "role",
        avatar: roleNode.avatar
      };
      
      setCheckedItems((prev) => (prev.includes(roleNode.id) ? prev : [...prev, roleNode.id]));
      setSelectedItemsData((prevData) =>
        prevData.some((item) => item.id === roleNode.id) ? prevData : [...prevData, selectedItem],
      );
    }
  };

  // 全选/取消全选（组织架构：递归选中当前路径下全部可选人员/部门）
  const toggleSelectAll = () => {
    if (activeTab !== "org") return;

    const scopeIds = new Set(scopedSelectableItems.map((item) => item.id));

    if (isAllSelectedInScope) {
      setCheckedItems((prev) => prev.filter((id) => !scopeIds.has(id)));
      setSelectedItemsData((prevData) => prevData.filter((item) => !scopeIds.has(item.id)));
      return;
    }

    const newItems: SelectedItem[] = scopedSelectableItems.map((item) => ({
      id: item.id,
      name: item.name,
      type: item.type === "person" ? "person" : "department",
    }));

    newItems.forEach((item) => {
      if (item.type === "person") preloadPersonAvatar(item.id);
    });

    setCheckedItems((prev) => {
      const merged = [...prev];
      scopedSelectableItems.forEach((item) => {
        if (!merged.includes(item.id)) merged.push(item.id);
      });
      return merged;
    });

    setSelectedItemsData((prevData) => {
      const merged = [...prevData];
      newItems.forEach((newItem) => {
        if (!merged.some((item) => item.id === newItem.id)) {
          merged.push(newItem);
        }
      });
      return merged;
    });
  };

  // 从已选列中移除项目
  const removeCheckedItem = (id: string) => {
    setCheckedItems(checkedItems.filter(item => item !== id));
    setSelectedItemsData(selectedItemsData.filter(item => item.id !== id));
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
    setSearchText("");
    setOrgPath(initialPath);
    setExpandedGroups(new Set());
    setExpandedRoles(new Set());
    setActiveTab("org");
    onClose();
  };

  if (!isOpen) return null;

  /** 权限设置「请选择部门」同款紧凑弹窗：700×529，底部无顶部分割线，确定按钮 #0089FF */
  const isCompactModal = compactLayout ?? (onlyDepartment && !showTabs);
  const modalWidth = isCompactModal ? 700 : 800;
  const modalHeight = isCompactModal ? 529 : 600;
  const modalTop = isCompactModal ? "calc(50% - 264.5px)" : "calc(50% - 280.5px)";
  const bodyAreaHeight = isCompactModal ? 404 : undefined;
  const confirmButtonBg = isCompactModal ? "#0089FF" : "#1890FF";

  // 定义事件处理函数
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();      // ✅ 阻止默认行为
    e.stopPropagation();     // ✅ 阻止事件冒泡
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleClose();  // 点击遮罩关闭
  };

  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();     // ✅ 阻止内容区域事件冒泡
  };

  return (
    <>
      {/* 自定义checkbox样�� */}
      <style>{`
        .custom-checkbox {
          appearance: none;
          -webkit-appearance: none;
          border: 1px solid #D9D9D9;
          border-radius: 2px;
          background-color: white;
          cursor: pointer;
          position: relative;
        }
        .custom-checkbox:checked {
          background-color: #1890FF;
          border-color: #1890FF;
        }
        .custom-checkbox:checked::after {
          content: '';
          position: absolute;
          left: 50%;
          top: 50%;
          width: 4px;
          height: 8px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: translate(-50%, -65%) rotate(45deg);
        }
        .custom-checkbox:disabled {
          background-color: #f5f5f5;
          border-color: #d9d9d9;
          cursor: not-allowed;
        }
        .custom-checkbox:disabled:checked {
          background-color: #1890FF;
          opacity: 0.5;
        }
      `}</style>

      {/* 遮罩层 - 覆盖整个屏幕并阻止所有事件 */}
      <div
        className="fixed left-0 right-0 bottom-0 z-[10100]"
        style={{ top: '65px', backgroundColor: "rgba(0, 0, 0, 0.2)", pointerEvents: 'auto' }}
        onMouseDown={handleOverlayInteraction}    // ✅ 阻止鼠标按下
        onMouseUp={handleOverlayInteraction}      // ✅ 阻止鼠标释放
        onClick={handleOverlayClick}              // ✅ 点击关闭
        onPointerDown={handleOverlayInteraction}  // ✅ 阻止指针按下
        onPointerUp={handleOverlayInteraction}    // ✅ 阻止指针释放
        onTouchStart={handleOverlayInteraction}   // ✅ 阻止触摸开始
        onTouchEnd={handleOverlayInteraction}     // ✅ 阻止触摸结束
      />

      {/* 弹窗 */}
      <div 
        className="fixed left-1/2 -translate-x-1/2 z-[10110]" 
        style={{ top: modalTop, pointerEvents: 'auto' }}
        onClick={handleContentInteraction}
        onMouseDown={handleContentInteraction}
        onMouseUp={handleContentInteraction}
        onPointerDown={handleContentInteraction}
        onPointerUp={handleContentInteraction}
        onTouchStart={handleContentInteraction}
        onTouchEnd={handleContentInteraction}
      >
        <div className="bg-white rounded-lg flex flex-col" style={{ width: modalWidth, height: modalHeight, boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}>
          {/* 弹窗标题 */}
          <div
            className="rounded-t-lg flex items-center justify-center flex-shrink-0"
            style={
              isCompactModal
                ? { height: 53, padding: "15px 20px", backgroundColor: "#ECEFF4" }
                : { padding: "16px 24px", borderBottom: "1px solid #D9D9D9", backgroundColor: "#ECEFF4" }
            }
          >
            <h2 className="text-center" style={{ color: "#333333", fontSize: "16px", fontWeight: "bold" }}>{title}</h2>
          </div>

          {/* 弹窗内容：box-main 底边距弹窗底 72px（与底部按钮区同高） */}
          <div
            className={`flex flex-1 min-h-0 ${
              isCompactModal ? "justify-center items-end px-[25px] pb-0" : "gap-6 px-8"
            }`}
            style={isCompactModal ? { height: bodyAreaHeight } : { height: "calc(100% - 128px)" }}
          >
            <div
              className={`Transfer-box flex min-h-0 min-w-0 ${
                isCompactModal
                  ? "gap-4 w-full max-w-[650px] items-start"
                  : "flex-1 w-full gap-6"
              }`}
            >
            {/* 左侧：选择区域 */}
            <div className={`flex-1 flex flex-col min-w-0 ${isCompactModal ? "" : "py-8 overflow-auto"}`}>
              {/* 选择标题 */}
              <div className="text-sm mb-3 flex-shrink-0" style={{ color: "#666666" }}>
                选择：
              </div>
              
              {/* 卡片：搜索框及下方内容 */}
              <div
                className={`box-main rounded-lg flex flex-col overflow-hidden ${
                  isCompactModal ? "flex-shrink-0" : "flex-1 min-h-0 p-4"
                }`}
                style={{
                  backgroundColor: "#F4F6F8",
                  border: "1px solid #D9D9D9",
                  boxSizing: "border-box",
                  ...(isCompactModal
                    ? { padding: 10, height: 342, minHeight: 342, maxHeight: 342 }
                    : {}),
                }}
              >
                {/* 搜索框 */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#999999" }} />
                  <input
                    type="text"
                    placeholder="搜索"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full border rounded pl-10 pr-3 py-2 text-sm focus:outline-none"
                    style={{ 
                      borderColor: "#D9D9D9", 
                      color: "#333333", 
                      backgroundColor: "#FFFFFF",
                      cursor: "text"
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = "#1890FF"}
                    onBlur={(e) => e.currentTarget.style.borderColor = "#D9D9D9"}
                  />
                </div>

                {/* Tab切换按钮 */}
                {showTabs && (
                  <div className="flex mb-4">
                    <div
                      onClick={() => setActiveTab("org")}
                      className="flex-1 py-2 text-sm text-center cursor-pointer transition-all"
                      style={{
                        backgroundColor: activeTab === "org" ? "#0089FF" : "#E7EAEF",
                        color: activeTab === "org" ? "#FFFFFF" : "#666666",
                        borderTopLeftRadius: "30px",
                        borderBottomLeftRadius: "30px",
                        borderRight: activeTab === "org" ? "none" : "1px solid #999999"
                      }}
                    >
                      组织架构
                    </div>
                    <div
                      onClick={() => setActiveTab("role")}
                      className="flex-1 py-2 text-sm text-center cursor-pointer transition-all"
                      style={{
                        backgroundColor: activeTab === "role" ? "#0089FF" : "#E7EAEF",
                        color: activeTab === "role" ? "#FFFFFF" : "#666666",
                        borderTopRightRadius: "30px",
                        borderBottomRightRadius: "30px",
                        borderLeft: activeTab === "role" ? "none" : "1px solid #999999"
                      }}
                    >
                      角色列表
                    </div>
                  </div>
                )}

                {/* 路径导航（仅组织架构显示） */}
                {activeTab === "org" && (
                  <div className="mb-3" style={{ color: "#38ADFF", fontSize: "14px" }}>
                    {getCurrentPath().map((path, index) => (
                      <span key={index}>
                        {index > 0 && <span className="mx-1" style={{ color: "#999999" }}>&gt;</span>}
                        {index < getCurrentPath().length - 1 ? (
                          <span className="cursor-pointer hover:underline" onClick={() => goToLevel(index)}>
                            {path}
                          </span>
                        ) : (
                          <span>{path}</span>
                        )}
                      </span>
                    ))}
                  </div>
                )}

                {/* 列表内容 */}
                <div className="space-y-1 flex-1 min-w-0 overflow-auto custom-scrollbar">
                  {activeTab === "org" ? (
                    <>
                      {/* 全选选项 */}
                      <div
                        className="flex items-center gap-2 px-2 rounded cursor-pointer transition-colors"
                        style={{ height: "32px" }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                        onClick={toggleSelectAll}
                      >
                        <input
                          type="checkbox"
                          checked={isAllSelectedInScope}
                          onChange={() => {}}
                          className="w-4 h-4 cursor-pointer custom-checkbox"
                        />
                        <span className="text-sm" style={{ color: "#333333" }}>全选</span>
                      </div>

                      {/* 组织架构数据列表 */}
                      {currentData
                        .filter(item => {
                          // 如果是onlyDepartment模式，只显示部门
                          if (onlyDepartment) {
                            return item.type === "department";
                          }
                          return true;
                        })
                        .map((item) => {
                        const isSelectable = onlyDepartment 
                          ? item.type === "department" 
                          : (item.type !== "department" || allowSelectDepartment);
                        // 判断部门是否被选中（仅在onlyDepartment模式下）
                        const isDepartmentChecked = onlyDepartment && item.type === "department" && checkedItems.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            className="flex items-center gap-2 px-2 rounded transition-colors min-w-0"
                            style={{ height: "32px", cursor: isSelectable ? "pointer" : "default" }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                            onClick={() => isSelectable && toggleOrgItemCheck(item.id)}
                          >
                            {/* 复选框 - 只对人员显示 */}
                            {isSelectable ? (
                              <input
                                type="checkbox"
                                checked={checkedItems.includes(item.id)}
                                onChange={() => {}}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleOrgItemCheck(item.id);
                                }}
                                className="w-4 h-4 cursor-pointer flex-shrink-0 custom-checkbox"
                              />
                            ) : (
                              <div className="w-4 h-4 flex-shrink-0" />
                            )}

                            {/* 图标 */}
                            {item.type === "person" ? (
                              <PersonListAvatar id={item.id} name={item.name} />
                            ) : (
                              <svg className="flex-shrink-0" viewBox="64 64 896 896" width="14" height="14" fill="#AEE4FA" aria-hidden="true">
                                <path d="M880 298.4H521L403.7 186.2a8.15 8.15 0 0 0-5.5-2.2H144c-17.7 0-32 14.3-32 32v592c0 17.7 14.3 32 32 32h736c17.7 0 32-14.3 32-32V330.4c0-17.7-14.3-32-32-32z"></path>
                              </svg>
                            )}

                            <span
                              className="text-sm flex-1 min-w-0 truncate whitespace-nowrap"
                              style={{ color: "#333333" }}
                              title={item.name}
                            >
                              {item.name}
                            </span>

                            {/* 下级按钮 */}
                            {item.hasChildren && (
                              <>
                                <svg className="flex-shrink-0" viewBox="0 0 1024 1024" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M672 64v320h-128v96H832V640h128v320h-320v-320h128V544H256V640h128v320H64v-320h128V480h288V384h-128V64h320zM320 704H128v192h192v-192z m576 0h-192v192h192v-192zM608 128h-192v192h192V128z" fill={isDepartmentChecked ? "#CCCCCC" : "#1296db"} />
                                </svg>
                                <span
                                  className="text-sm flex-shrink-0 whitespace-nowrap"
                                  style={{
                                    color: isDepartmentChecked ? "#CCCCCC" : "#1890FF",
                                    cursor: isDepartmentChecked ? "not-allowed" : "pointer",
                                    textDecoration: isDepartmentChecked ? "none" : undefined,
                                  }}
                                  onMouseEnter={(e) => {
                                    if (!isDepartmentChecked) {
                                      e.currentTarget.style.textDecoration = "underline";
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.textDecoration = "none";
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!isDepartmentChecked) {
                                      goToNextLevel(item.name);
                                    }
                                  }}
                                >
                                  下级
                                </span>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </>
                  ) : (
                    <>
                      {/* 角色列表树形结构 */}
                      {roleTreeData.map((group) => (
                        <div key={group.id}>
                          {/* 组标题 */}
                          <div
                            className="flex items-center gap-2 px-2 rounded transition-colors cursor-pointer"
                            style={{ height: "32px" }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                            onClick={() => toggleGroupExpand(group.id)}
                          >
                            {/* 展开/收起图标 */}
                            {expandedGroups.has(group.id) ? (
                              <svg className="flex-shrink-0" viewBox="0 0 1024 1024" width="13" height="13" fill="#666666">
                                <path d="M112.593358 228.860385c41.35999 0 767.301594 0 795.827277 0 37.003775 0 64.532759 27.609825 42.885739 54.892191-17.330714 21.871123-367.19501 458.883245-397.113413 496.180709-19.661805 24.495904-66.530252 24.081465-86.208431 0-21.951965-26.850531-373.59579-465.531666-398.023132-497.297137C52.043307 259.377422 71.837118 228.860385 112.593358 228.860385z" />
                              </svg>
                            ) : (
                              <svg className="flex-shrink-0" viewBox="0 0 1024 1024" width="13" height="13" fill="#666666" style={{ transform: "rotate(-90deg)" }}>
                                <path d="M112.593358 228.860385c41.35999 0 767.301594 0 795.827277 0 37.003775 0 64.532759 27.609825 42.885739 54.892191-17.330714 21.871123-367.19501 458.883245-397.113413 496.180709-19.661805 24.495904-66.530252 24.081465-86.208431 0-21.951965-26.850531-373.59579-465.531666-398.023132-497.297137C52.043307 259.377422 71.837118 228.860385 112.593358 228.860385z" />
                              </svg>
                            )}
                            <span className="text-sm" style={{ color: "#333333" }}>{group.name}</span>
                          </div>

                          {/* 组下的角色列表 */}
                          {expandedGroups.has(group.id) && group.members && (
                            <div className="ml-4">
                              {(group.members as any[]).map((role) => (
                                <div key={role.id}>
                                  {/* 角色行 */}
                                  <div
                                    className="flex items-center gap-2 px-2 rounded transition-colors cursor-pointer"
                                    style={{ height: "32px" }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                  >
                                    {/* 展开/收起图标 */}
                                    <div 
                                      className="w-4 h-4 flex-shrink-0 flex items-center justify-center"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleRoleExpand(role.id);
                                      }}
                                    >
                                      {expandedRoles.has(role.id) ? (
                                        <svg className="flex-shrink-0" viewBox="0 0 1024 1024" width="13" height="13" fill="#666666">
                                          <path d="M112.593358 228.860385c41.35999 0 767.301594 0 795.827277 0 37.003775 0 64.532759 27.609825 42.885739 54.892191-17.330714 21.871123-367.19501 458.883245-397.113413 496.180709-19.661805 24.495904-66.530252 24.081465-86.208431 0-21.951965-26.850531-373.59579-465.531666-398.023132-497.297137C52.043307 259.377422 71.837118 228.860385 112.593358 228.860385z" />
                                        </svg>
                                      ) : (
                                        <svg className="flex-shrink-0" viewBox="0 0 1024 1024" width="13" height="13" fill="#666666" style={{ transform: "rotate(-90deg)" }}>
                                          <path d="M112.593358 228.860385c41.35999 0 767.301594 0 795.827277 0 37.003775 0 64.532759 27.609825 42.885739 54.892191-17.330714 21.871123-367.19501 458.883245-397.113413 496.180709-19.661805 24.495904-66.530252 24.081465-86.208431 0-21.951965-26.850531-373.59579-465.531666-398.023132-497.297137C52.043307 259.377422 71.837118 228.860385 112.593358 228.860385z" />
                                        </svg>
                                      )}
                                    </div>

                                    {/* 复选框 */}
                                    <input
                                      type="checkbox"
                                      checked={checkedItems.includes(role.id)}
                                      onChange={() => {}}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleRoleCheck(role);
                                      }}
                                      className="w-4 h-4 cursor-pointer flex-shrink-0 custom-checkbox"
                                    />

                                    {/* 角色图标 - 使用SVG图标 */}
                                    <svg className="flex-shrink-0" viewBox="0 0 1126 1024" width="14" height="14" fill="#666666">
                                      <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" />
                                    </svg>

                                    <span
                                      className="text-sm flex-1 min-w-0 truncate whitespace-nowrap"
                                      style={{ color: "#333333" }}
                                      title={role.name}
                                    >
                                      {role.name}
                                    </span>
                                  </div>

                                  {/* 角色下的成员列表 */}
                                  {expandedRoles.has(role.id) && role.members && (
                                    <div className="ml-8">
                                      {role.members.map((member: RoleMember) => (
                                        <div
                                          key={member.id}
                                          className="flex items-center gap-2 px-2 rounded transition-colors"
                                          style={{ height: "32px" }}
                                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                        >
                                          {/* 禁用的复选框 */}
                                          <input
                                            type="checkbox"
                                            checked={checkedItems.includes(role.id)}
                                            disabled
                                            className="w-4 h-4 flex-shrink-0 custom-checkbox"
                                          />

                                          <span
                                            className="text-sm min-w-0 truncate whitespace-nowrap flex-1"
                                            style={{ color: "#666666" }}
                                            title={member.name}
                                          >
                                            {member.name}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* 右侧：已选区域 */}
            <div className={`flex-1 flex flex-col min-w-0 ${isCompactModal ? "" : "py-8 overflow-auto"}`} style={{ backgroundColor: "#FFFFFF" }}>
              <div className="text-sm mb-3 flex-shrink-0" style={{ color: "#666666" }}>已选：</div>
              
              {/* 卡片：已选内容区域 */}
              <div
                className={`box-main rounded-lg flex flex-col overflow-hidden ${
                  isCompactModal ? "flex-shrink-0" : "flex-1 min-h-0 p-4"
                }`}
                style={{
                  backgroundColor: "#F4F6F8",
                  border: "1px solid #D9D9D9",
                  boxSizing: "border-box",
                  ...(isCompactModal
                    ? { padding: 10, height: 342, minHeight: 342, maxHeight: 342 }
                    : {}),
                }}
              >
                {selectedItemsData.length === 0 ? (
                  <div className="text-sm text-center py-12" style={{ color: "#999999" }}>未选择任何内容</div>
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
                          <svg className="flex-shrink-0" viewBox="0 0 1126 1024" width="14" height="14" fill="#666666">
                            <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" />
                          </svg>
                        ) : item.type === "department" ? (
                          <svg className="flex-shrink-0" viewBox="64 64 896 896" width="14" height="14" fill="#AEE4FA" aria-hidden="true">
                            <path d="M880 298.4H521L403.7 186.2a8.15 8.15 0 0 0-5.5-2.2H144c-17.7 0-32 14.3-32 32v592c0 17.7 14.3 32 32 32h736c17.7 0 32-14.3 32-32V330.4c0-17.7-14.3-32-32-32z"></path>
                          </svg>
                        ) : (
                          <PersonListAvatar id={item.id} name={item.name} />
                        )}
                        
                        <span
                          className="text-sm flex-1 min-w-0 truncate whitespace-nowrap"
                          style={{ color: "#333333" }}
                          title={item.name}
                        >
                          {item.name}
                        </span>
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
          </div>

          {/* 底部按钮 */}
          <div
            className="flex justify-center items-center gap-3 flex-shrink-0 ant-modal-footer"
            style={
              isCompactModal
                ? { height: 72, padding: 20, borderTop: "none" }
                : { padding: "16px 24px", borderTop: "1px solid #D9D9D9" }
            }
          >
            <button
              onClick={handleConfirm}
              className={`text-sm hover:opacity-90 transition-opacity ${
                isCompactModal ? "" : "px-5 py-2 rounded-lg"
              }`}
              style={
                isCompactModal
                  ? {
                      width: 64,
                      height: 32,
                      borderRadius: 6,
                      padding: 0,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: confirmButtonBg,
                      color: "#FFFFFF",
                      border: "none",
                    }
                  : { backgroundColor: confirmButtonBg, color: "#FFFFFF" }
              }
            >
              确定
            </button>
            <button
              onClick={handleClose}
              className={`text-sm hover:bg-gray-50 transition-colors ${
                isCompactModal ? "" : "px-5 py-2 border rounded-lg"
              }`}
              style={
                isCompactModal
                  ? {
                      width: 64,
                      height: 32,
                      borderRadius: 6,
                      padding: 0,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "1px solid #D9D9D9",
                      color: "#666666",
                      backgroundColor: "#FFFFFF",
                    }
                  : { borderColor: "#D9D9D9", color: "#666666" }
              }
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </>
  );
}