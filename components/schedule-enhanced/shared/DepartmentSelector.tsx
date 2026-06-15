import { Search, Folder, XCircle, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";

// 组件Props接口
interface DepartmentSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedDepartments: SelectedDepartment[]) => void;
  title?: string;
  initialPath?: string[];
  initialSelected?: SelectedDepartment[]; // 新增：初始选中的数据
}

// 选中部门的数据结构
export interface SelectedDepartment {
  id: string;
  name: string;
  path: string[]; // 完整路径
}

// 部门节点数据结构
interface DeptNode {
  id: string;
  name: string;
  hasChildren: boolean;
}

export function DepartmentSelector({
  isOpen,
  onClose,
  onConfirm,
  title = "请选择部门",
  initialPath = ["通讯录", "得尔夫集团"],
  initialSelected = []
}: DepartmentSelectorProps) {
  // 部门层级路径
  const [deptPath, setDeptPath] = useState<string[]>(initialPath);
  
  // 选中的部门ID列表
  const [checkedDepts, setCheckedDepts] = useState<string[]>([]);
  
  // 存储完整的选中部门信息
  const [selectedDeptsData, setSelectedDeptsData] = useState<SelectedDepartment[]>([]);
  
  // 搜索文本
  const [searchText, setSearchText] = useState("");

  // 当弹窗打开时，使用initialSelected初始化状态
  useEffect(() => {
    if (isOpen) {
      setCheckedDepts(initialSelected.map(d => d.id));
      setSelectedDeptsData(initialSelected);
    }
  }, [isOpen]); // 只依赖 isOpen，避免 initialSelected 引用变化导致无限循环

  // 完整的组织架构数据（仅部门）
  const deptStructure: Record<string, DeptNode[]> = {
    "通讯录": [
      { id: "group", name: "得尔夫集团", hasChildren: true }
    ],
    "通讯录>得尔夫集团": [
      { id: "finance", name: "财务管理中心", hasChildren: true },
      { id: "hr", name: "人力资源中心", hasChildren: true },
      { id: "it", name: "信息技术中心", hasChildren: true },
      { id: "sales", name: "销售中心", hasChildren: true },
      { id: "operation", name: "运营中心", hasChildren: false },
      { id: "marketing", name: "市场部", hasChildren: false },
      { id: "rd", name: "研发中心", hasChildren: true },
    ],
    "通讯录>得尔夫集团>财务管理中心": [
      { id: "ceo", name: "总经理", hasChildren: false },
      { id: "fund", name: "资金部", hasChildren: false },
      { id: "accounting", name: "会计部", hasChildren: false },
      { id: "audit", name: "审计部", hasChildren: false },
    ],
    "通讯录>得尔夫集团>人力资源中心": [
      { id: "recruit", name: "招聘部", hasChildren: false },
      { id: "training", name: "培训部", hasChildren: false },
      { id: "compensation", name: "薪酬福利部", hasChildren: false },
    ],
    "通讯录>得尔夫集团>信息技术中心": [
      { id: "dev", name: "开发部", hasChildren: false },
      { id: "ops", name: "运维部", hasChildren: false },
      { id: "product", name: "产品部", hasChildren: false },
      { id: "test", name: "测试部", hasChildren: false },
    ],
    "通讯录>得尔夫集团>销售中心": [
      { id: "sales-region1", name: "华东区", hasChildren: false },
      { id: "sales-region2", name: "华北区", hasChildren: false },
      { id: "sales-region3", name: "华南区", hasChildren: false },
    ],
    "通讯录>得尔夫集团>研发中心": [
      { id: "rd-hard", name: "硬件研发部", hasChildren: false },
      { id: "rd-soft", name: "软件研发部", hasChildren: false },
    ],
  };

  // 根据当前路径获取部门数据
  const getCurrentDeptData = () => {
    const pathKey = deptPath.join(">");
    return deptStructure[pathKey] || [];
  };

  const currentData = getCurrentDeptData();

  // 全选状态计算
  const isAllChecked = currentData.length > 0 && currentData.every(dept => checkedDepts.includes(dept.id));
  const isSomeChecked = currentData.some(dept => checkedDepts.includes(dept.id)) && !isAllChecked;

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (isAllChecked) {
      // 取消全选：移除当前页面所有部门
      const currentIds = currentData.map(d => d.id);
      setCheckedDepts(prev => prev.filter(id => !currentIds.includes(id)));
      setSelectedDeptsData(prev => prev.filter(d => !currentIds.includes(d.id)));
    } else {
      // 全选：添加当前页面所有未选中的部门
      const newCheckedIds: string[] = [];
      const newSelectedData: SelectedDepartment[] = [];
      currentData.forEach(dept => {
        if (!checkedDepts.includes(dept.id)) {
          newCheckedIds.push(dept.id);
          newSelectedData.push({
            id: dept.id,
            name: dept.name,
            path: [...deptPath, dept.name]
          });
        }
      });
      setCheckedDepts(prev => [...prev, ...newCheckedIds]);
      setSelectedDeptsData(prev => [...prev, ...newSelectedData]);
    }
  };

  // 进入下一层级
  const goToNextLevel = (name: string) => {
    setDeptPath([...deptPath, name]);
  };

  // 返回到指定层级
  const goToLevel = (index: number) => {
    setDeptPath(deptPath.slice(0, index + 1));
  };

  // 切换部门选中状态
  const toggleDeptCheck = (id: string, name: string) => {
    setCheckedDepts(prev => {
      if (prev.includes(id)) {
        // 取消选中
        setSelectedDeptsData(prevData => prevData.filter(d => d.id !== id));
        return prev.filter(deptId => deptId !== id);
      } else {
        // 选中
        const selectedDept: SelectedDepartment = {
          id,
          name,
          path: [...deptPath, name]
        };
        setSelectedDeptsData(prevData => [...prevData, selectedDept]);
        return [...prev, id];
      }
    });
  };

  // 从已选列表中移除部门
  const removeCheckedDept = (id: string) => {
    setCheckedDepts(checkedDepts.filter(item => item !== id));
    setSelectedDeptsData(selectedDeptsData.filter(item => item.id !== id));
  };

  // 确认选择
  const handleConfirm = () => {
    onConfirm(selectedDeptsData);
    handleClose();
  };

  // 关闭弹窗并重置状态
  const handleClose = () => {
    setCheckedDepts([]);
    setSelectedDeptsData([]);
    setSearchText("");
    setDeptPath(initialPath);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 z-[10010]"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.2)" }}
        onClick={handleClose}
      />

      {/* 弹窗 */}
      <div className="fixed left-1/2 -translate-x-1/2 z-[10011]" style={{ top: "155px" }} onClick={(e) => e.stopPropagation()}>
        <div className="bg-white rounded-lg" style={{ width: "800px", height: "600px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}>
          {/* 弹窗标题 */}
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

                {/* 路径导航 */}
                <div className="mb-3 text-xs" style={{ color: "#0089FF" }}>
                  {deptPath.map((path, index) => (
                    <span key={index}>
                      {index > 0 && <span className="mx-1" style={{ color: "#999999" }}>&gt;</span>}
                      {index < deptPath.length - 1 ? (
                        <span className="cursor-pointer hover:underline" onClick={() => goToLevel(index)}>
                          {path}
                        </span>
                      ) : (
                        <span>{path}</span>
                      )}
                    </span>
                  ))}
                </div>

                {/* 全选勾选框 */}
                <div
                  className="flex items-center gap-2 px-2 rounded cursor-pointer hover:bg-[#E7EAEF]"
                  style={{ height: "32px", marginBottom: "4px" }}
                  onClick={toggleSelectAll}
                >
                  <input
                    type="checkbox"
                    checked={isAllChecked}
                    ref={(el) => {
                      if (el) el.indeterminate = isSomeChecked;
                    }}
                    onChange={() => {}}
                    className="w-4 h-4 cursor-pointer flex-shrink-0"
                    style={{ accentColor: "#1890FF" }}
                  />
                  <span className="text-sm" style={{ color: "#333333" }}>全选</span>
                </div>

                {/* 部门列表 */}
                <div className="space-y-1 flex-1 overflow-auto custom-scrollbar">
                  {currentData.map((dept) => {
                    const isChecked = checkedDepts.includes(dept.id);
                    return (
                      <div
                        key={dept.id}
                        className="flex items-center gap-2 px-2 rounded transition-colors cursor-pointer hover:bg-[#E7EAEF]"
                        style={{ height: "32px" }}
                        onClick={() => toggleDeptCheck(dept.id, dept.name)}
                      >
                        {/* 复选框 */}
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="w-4 h-4 cursor-pointer flex-shrink-0"
                          style={{ accentColor: "#1890FF" }}
                        />

                        {/* 图标 */}
                        <Folder className="w-4 h-4 flex-shrink-0" style={{ color: "#87CEEB" }} />

                        <span className="text-sm flex-1" style={{ color: "#333333" }}>
                          {dept.name}
                        </span>

                        {/* 下级按钮 - 选中后置灰不可点 */}
                        {dept.hasChildren && (
                          <>
                            <svg className="flex-shrink-0" viewBox="0 0 1024 1024" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
                              <path d="M672 64v320h-128v96H832V640h128v320h-320v-320h128V544H256V640h128v320H64v-320h128V480h288V384h-128V64h320zM320 704H128v192h192v-192z m576 0h-192v192h192v-192zM608 128h-192v192h192V128z" fill={isChecked ? "#C0C0C0" : "#1296db"} />
                            </svg>
                            <span
                              className={`text-sm flex-shrink-0 ${isChecked ? 'cursor-not-allowed' : 'cursor-pointer hover:underline'}`}
                              style={{ color: isChecked ? "#C0C0C0" : "#1890FF" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isChecked) {
                                  goToNextLevel(dept.name);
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
                </div>
              </div>
            </div>

            {/* 右侧：已选区域 */}
            <div className="flex-1 py-8 overflow-auto flex flex-col" style={{ backgroundColor: "#FFFFFF" }}>
              <div className="text-sm mb-3" style={{ color: "#666666" }}>已选：</div>
              
              {/* 卡片：已选内容区域 */}
              <div className="flex-1 p-4 rounded-lg flex flex-col overflow-hidden" style={{ backgroundColor: "#F4F6F8", border: "1px solid #D9D9D9" }}>
                {selectedDeptsData.length === 0 ? (
                  <div className="text-sm text-center py-12" style={{ color: "#999999" }}>未选择任何部门</div>
                ) : (
                  <div className="space-y-2 flex-1 overflow-auto">
                    {selectedDeptsData.map((dept) => (
                      <div
                        key={dept.id}
                        className="flex items-center gap-2 px-3 rounded transition-colors hover:bg-[#E7EAEF]"
                        style={{ height: "36px", backgroundColor: "#F4F6F8" }}
                      >
                        {/* 文件夹图标 */}
                        <Folder className="w-4 h-4 flex-shrink-0" style={{ color: "#87CEEB" }} />
                        
                        <span className="text-sm flex-1" style={{ color: "#333333" }}>{dept.name}</span>
                        <button
                          onClick={() => removeCheckedDept(dept.id)}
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