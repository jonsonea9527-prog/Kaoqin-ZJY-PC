import { X, ChevronRight } from "lucide-react";
import { useState } from "react";
import { SecondarySheet } from "../shared/SecondarySheet";

interface OrganizationTreeSidebarProps {
  isExpanded: boolean;
  onClose: () => void;
  selectedDepartment: string;
  onSelectDepartment: (department: string) => void;
}

export function OrganizationTreeSidebar({
  isExpanded,
  onClose,
  selectedDepartment,
  onSelectDepartment,
}: OrganizationTreeSidebarProps) {
  const [expandedDepartments, setExpandedDepartments] = useState<Set<string>>(
    new Set(["main"])
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [initialSelection, setInitialSelection] = useState(selectedDepartment);
  const [tempSelectedDepartment, setTempSelectedDepartment] = useState(selectedDepartment);

  // 部门数据
  const departments = [
    { id: "main", name: "佳宇测试公司", parent: null },
    { id: "front", name: "前厅部", parent: "main" },
    { id: "room", name: "客房部", parent: "main" },
    { id: "hr", name: "行政人事部", parent: "main" },
    { id: "finance", name: "财务部", parent: "main" },
  ];

  const toggleDepartment = (deptId: string) => {
    const newExpanded = new Set(expandedDepartments);
    if (newExpanded.has(deptId)) {
      newExpanded.delete(deptId);
    } else {
      newExpanded.add(deptId);
    }
    setExpandedDepartments(newExpanded);
  };

  const handleSelectDepartment = (department: string) => {
    setTempSelectedDepartment(department);
    // 如果选择的部门与初始选择不同，标记为已修改
    if (department !== initialSelection) {
      setHasChanges(true);
    } else {
      setHasChanges(false);
    }
  };

  const handleConfirm = () => {
    onSelectDepartment(tempSelectedDepartment);
    setHasChanges(false);
    onClose();
  };

  const handleCancel = () => {
    // 恢复到初始选择
    setTempSelectedDepartment(initialSelection);
    setHasChanges(false);
    onClose();
  };

  return (
    <SecondarySheet
      open={isExpanded}
      onOpenChange={handleCancel}
      title="选择部门"
      showConfirmOnClose={true}
      hasChanges={hasChanges}
      onConfirm={handleConfirm}
      confirmText="确定"
      cancelText="取消"
    >
      <div className="space-y-1">
        {/* 佳宇测试公司 */}
        <div>
          <div
            onClick={() => {
              handleSelectDepartment("全公司");
              toggleDepartment("main");
            }}
            className={`flex items-center gap-2 px-3 py-2 rounded cursor-pointer transition-colors ${
              tempSelectedDepartment === "全公司"
                ? "bg-blue-500 text-white"
                : "hover:bg-gray-100"
            }`}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleDepartment("main");
              }}
              className="p-0"
            >
              <ChevronRight
                className={`w-4 h-4 transition-transform ${
                  expandedDepartments.has("main") ? "rotate-90" : ""
                }`}
              />
            </button>
            <span className="text-sm">佳宇测试公司</span>
          </div>

          {/* 子部门 */}
          {expandedDepartments.has("main") && (
            <div className="ml-6 mt-1 space-y-1">
              {departments
                .filter((dept) => dept.parent === "main")
                .map((dept) => (
                  <div
                    key={dept.id}
                    onClick={() => handleSelectDepartment(dept.name)}
                    className={`flex items-center gap-2 px-3 py-2 rounded cursor-pointer transition-colors ${
                      tempSelectedDepartment === dept.name
                        ? "bg-blue-500 text-white"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    <span className="text-sm">{dept.name}</span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </SecondarySheet>
  );
}