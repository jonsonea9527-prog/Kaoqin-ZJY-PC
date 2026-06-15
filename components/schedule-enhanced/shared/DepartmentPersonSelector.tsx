import { Search, Folder, XCircle } from "lucide-react";
import { useState, useEffect } from "react";

// 组件Props接口
interface DepartmentPersonSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedItems: SelectedItem[]) => void;
  title?: string;
  initialPath?: string[];
  showOnlyDepartments?: boolean; // 新增：是否只显示部门
  showOnlyPersons?: boolean; // 新增：是否只显示人员
  selectMode?: 'all' | 'person' | 'department'; // 新增：选择模式
  initialSelectedItems?: SelectedItem[]; // 新增：初始选中的数据
  initialSelected?: SelectedItem[]; // 兼容性别名
}

// 选中项目的数据结构
export interface SelectedItem {
  id: string;
  name: string;
  type: "person" | "department";
}

// 组织架构节点数据结构
interface OrgNode {
  id: string;
  name: string;
  type: "person" | "department";
  hasChildren: boolean;
}

// 根据人员ID生成真人头像URL
const getPersonAvatar = (id: string) => {
  // 将ID转换为1-70之间的数字（pravatar.cc提供70个头像）
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
    hash = hash & hash;
  }
  const avatarNum = Math.abs(hash) % 70 + 1;
  return `https://i.pravatar.cc/150?img=${avatarNum}`;
};

export function DepartmentPersonSelector({
  isOpen,
  onClose,
  onConfirm,
  title = "选择部门与人员",
  initialPath = ["通讯录", "得尔夫集团", "财务管理中心"],
  showOnlyDepartments = false, // 新增：是否只显示部门
  showOnlyPersons = false, // 新增：是否只显示人员
  selectMode = 'all', // 新增：选择模式
  initialSelectedItems = [], // 新增：初始选中的数据
  initialSelected // 兼容性别名
}: DepartmentPersonSelectorProps) {
  // 处理 selectMode 映射到 showOnlyPersons/showOnlyDepartments
  const actualShowOnlyPersons = showOnlyPersons || selectMode === 'person';
  const actualShowOnlyDepartments = showOnlyDepartments || selectMode === 'department';
  
  // 使用 initialSelected 作为 initialSelectedItems 的后备值
  const finalInitialSelectedItems = initialSelectedItems.length > 0 ? initialSelectedItems : (initialSelected || []);
  
  // 组织架构层级路径
  const [orgPath, setOrgPath] = useState<string[]>(initialPath);
  
  // 选中的项目ID列表
  const [checkedItems, setCheckedItems] = useState<string[]>(finalInitialSelectedItems.map(item => item.id));
  
  // 存储完整的选中项目信息（用于跨层级显示）
  const [selectedItemsData, setSelectedItemsData] = useState<SelectedItem[]>(finalInitialSelectedItems);
  
  // 全选状态
  const [allSelected, setAllSelected] = useState(false);
  
  // 搜索文本
  const [searchText, setSearchText] = useState("");

  // 当弹窗打开时，同步初始选中数据
  useEffect(() => {
    if (isOpen && finalInitialSelectedItems && finalInitialSelectedItems.length > 0) {
      setCheckedItems(finalInitialSelectedItems.map(item => item.id));
      setSelectedItemsData(finalInitialSelectedItems);
    }
  }, [isOpen, finalInitialSelectedItems]);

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
      { id: "hr-rec-p1", name: "孙小美", type: "person" as const, hasChildren: false },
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
      { id: "sales-east-p6", name: "无锡", type: "person" as const, hasChildren: false },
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

  // 根据当前路径获取当前层级数据
  const getCurrentLevelData = () => {
    const pathKey = orgPath.join(">");
    const data = orgStructure[pathKey] || [];
    
    // 如果只显示部门，过滤掉人员
    if (actualShowOnlyDepartments) {
      return data.filter(item => item.type === "department");
    }
    
    // 如果只显示人员，不过滤，但部门将不可选（在UI中处理）
    // showOnlyPersons 模式下，部门仍然显示，只是不可选
    
    return data;
  };

  // 模拟部门和人员树形数据（动态根据当前路径获取）
  const departmentTreeData = getCurrentLevelData();

  // 进入下一层
  const goToNextLevel = (deptName: string) => {
    setOrgPath([...orgPath, deptName]);
  };

  // 返到指定层级
  const goToLevel = (index: number) => {
    setOrgPath(orgPath.slice(0, index + 1));
  };

  // 切换单个项目的选中状态
  const toggleItemCheck = (id: string) => {
    const item = departmentTreeData.find(i => i.id === id);
    if (!item) return;

    // 如果是 showOnlyPersons 模式且项目是部门，则不允许选中
    if (actualShowOnlyPersons && item.type === 'department') {
      return;
    }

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

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (allSelected) {
      // 取消全选：只移除当前层级的项目
      const currentLevelIds = departmentTreeData.map(item => item.id);
      setCheckedItems(prev => prev.filter(id => !currentLevelIds.includes(id)));
      setSelectedItemsData(prevData => prevData.filter(item => !currentLevelIds.includes(item.id)));
      setAllSelected(false);
    } else {
      // 全选当前层级
      // 如果是 showOnlyPersons 模式，只选择人员
      const itemsToSelect = actualShowOnlyPersons 
        ? departmentTreeData.filter(item => item.type === 'person')
        : departmentTreeData;
      
      const currentLevelIds = itemsToSelect.map(item => item.id);
      const newItems = itemsToSelect.map(item => ({ id: item.id, name: item.name, type: item.type }));
      
      setCheckedItems(prev => {
        const merged = [...prev];
        currentLevelIds.forEach(id => {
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
    onClose();
  };

  if (!isOpen) return null;

  // 定义事件处理函数 - 阻止事件传播到底层
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();      // ✅ 阻止默认行为
    e.stopPropagation();     // ✅ 阻止事件冒泡
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    // 只有点击遮罩层本身（而不是弹窗）时才关闭
    if (e.target === e.currentTarget) {
      e.preventDefault();
      e.stopPropagation();
      handleClose();
    }
  };

  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();     // ✅ 阻止内容区域事件冒泡
  };

  return (
    <>
      {/* 遮罩层 */}
      <div
        data-department-selector="overlay"
        className="fixed inset-0 z-[2000] pointer-events-auto cursor-default"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.2)" }}
        onMouseDown={handleOverlayInteraction}
        onMouseUp={handleOverlayInteraction}
        onClick={handleOverlayClick}
        onPointerDown={handleOverlayInteraction}
        onPointerUp={handleOverlayInteraction}
        onTouchStart={handleOverlayInteraction}
        onTouchEnd={handleOverlayInteraction}
      >
        {/* 弹窗 */}
        <div 
          data-department-selector="dialog"
          className="fixed left-1/2 -translate-x-1/2" 
          style={{ top: "155px" }} 
          onClick={handleContentInteraction}
          onMouseDown={handleContentInteraction}
          onMouseUp={handleContentInteraction}
          onPointerDown={handleContentInteraction}
          onPointerUp={handleContentInteraction}
          onTouchStart={handleContentInteraction}
          onTouchEnd={handleContentInteraction}
        >
          <div className="bg-white rounded-lg" style={{ width: "800px", height: "600px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}>
            {/* 弹标题 */}
            <div className="px-6 py-4 border-b rounded-t-lg" style={{ borderColor: "#D9D9D9", backgroundColor: "#ECEFF4" }}>
              <h2 className="text-center" style={{ color: "#333333", fontSize: "16px", fontWeight: "bold" }}>{title}</h2>
            </div>

            {/* 弹窗内容 */}
            <div className="flex gap-6 px-8" style={{ height: "calc(100% - 128px)" }}>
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

                  {/* 路径导 */}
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
                  {departmentTreeData.map((item) => {
                    const isDisabled = actualShowOnlyPersons && item.type === 'department';
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-2 px-2 rounded transition-colors"
                        style={{ 
                          height: "32px",
                          cursor: isDisabled ? 'not-allowed' : 'pointer',
                          opacity: isDisabled ? 0.5 : 1
                        }}
                        onMouseEnter={(e) => !isDisabled && (e.currentTarget.style.backgroundColor = "#E7EAEF")}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                        onClick={() => !isDisabled && toggleItemCheck(item.id)}
                      >
                        <input
                          type="checkbox"
                          checked={checkedItems.includes(item.id)}
                          onChange={() => {}}
                          disabled={isDisabled}
                          className="w-4 h-4 flex-shrink-0"
                          style={{ 
                            accentColor: "#1890FF",
                            cursor: isDisabled ? 'not-allowed' : 'pointer'
                          }}
                        />
                        {/* 人员头像 */}
                        {item.type === "person" && (
                          <svg className="rounded-full flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                            <path d="M512 0a512 512 0 1 0 512 512A512 512 0 0 0 512 0zM213.333 832A298.667 298.667 0 0 1 512 533.333a170.667 170.667 0 1 1 170.667-170.666A170.667 170.667 0 0 1 512 533.333 298.667 298.667 0 0 1 810.667 832z" fill="#8A8A8A" />
                          </svg>
                        )}
                        <span className="text-sm" style={{ color: "#333333" }}>
                          {item.name}
                        </span>
                        {item.hasChildren && (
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
                    );
                  })}
                </div>
              </div>

              {/* 右侧：已选区域 */}
              <div className="flex-1 py-8 overflow-auto flex flex-col" style={{ backgroundColor: "#FFFFFF" }}>
                <div className="text-sm mb-3" style={{ color: "#666666" }}>已选：</div>
                
                {/* 卡片：已选内容区域 */}
                <div className="flex-1 p-4 rounded-lg flex flex-col overflow-hidden" style={{ backgroundColor: "#F4F6F8", border: "1px solid #D9D9D9" }}>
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
                          {/* 根据类型示不同图标 */}
                          {item.type === "person" ? (
                            <svg className="rounded-full flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                              <path d="M512 0a512 512 0 1 0 512 512A512 512 0 0 0 512 0zM213.333 832A298.667 298.667 0 0 1 512 533.333a170.667 170.667 0 1 1 170.667-170.666A170.667 170.667 0 0 1 512 533.333 298.667 298.667 0 0 1 810.667 832z" fill="#8A8A8A" />
                            </svg>
                          ) : (
                            <Folder className="w-4 h-4 flex-shrink-0" style={{ color: "#87CEEB" }} />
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
      </div>
    </>
  );
}