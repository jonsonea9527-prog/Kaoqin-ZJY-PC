import { ArrowLeft, Plus, X, ChevronDown, ChevronUp, Info, CheckCircle, AlertCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner@2.0.3";
import { SearchInput } from "../shared/SearchInput";
import { Pagination } from "../shared/Pagination";
import { TableEmptyBodySpacer, TableScrollViewport } from "../shared/TableEmptyRow";
import { InfoTooltip } from "../shared/InfoTooltip";
import { PersonRoleSelector, SelectedItem as PersonRoleSelectedItem } from "../../schedule-enhanced/shared/PersonRoleSelector";
import {
  normalizePermissionKey,
  VACATION_PERMISSION_GROUP_DEFINITIONS,
} from "../permissions/vacationPermissionCatalog";
import { useVacationPermission } from "../permissions/VacationPermissionContext";
import type { VacationPermissionRecord } from "../permissions/vacationPermissionDefaults";
import {
  formatPermissionMembersForList,
  formatPermissionNameForList,
  formatPermissionScopeForList,
  permissionListCellWrapStyle,
} from "../permissions/vacationPermissionListDisplay";

interface LeavePermissionSettingsPageProps {
  onBack: () => void;
  showBackButton?: boolean;
}

type Permission = VacationPermissionRecord;

interface PermissionGroup {
  id: string;
  label: string;
  items: {
    id: string;
    label: string;
    dependencies?: string[]; 
  }[];
  expanded: boolean;
}

export function LeavePermissionSettingsPage({
  onBack,
  showBackButton = true,
}: LeavePermissionSettingsPageProps) {
  const {
    permissions,
    setPermissions,
    hasPermission,
    isPermissionRecordOperable,
    allowedDepartments,
    isMemberInScope,
  } = useVacationPermission();

  // 提示框显示状态
  const [showInfoBanner, setShowInfoBanner] = useState(true);

  // 侧边栏
  const [showSidebar, setShowSidebar] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showMemberDialog, setShowMemberDialog] = useState(false);
  const [showPersonRoleDialog, setShowPersonRoleDialog] = useState(false);
  const [showDepartmentDialog, setShowDepartmentDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{
    name?: boolean;
    members?: boolean;
    departments?: boolean;
  }>({});

  // 表单数据
  const [formData, setFormData] = useState({
    name: "",
    members: [] as string[],
    departments: [] as string[],
    scope: "全公司",
    enablePermission: false,
  });

  // 选中的权�
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());

  // 权限分组
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroup[]>(() =>
    VACATION_PERMISSION_GROUP_DEFINITIONS.map((group) => ({
      ...group,
      expanded: true,
    })),
  );

  const [listPage, setListPage] = useState(1);
  const [listPageSize, setListPageSize] = useState(10);
  const [searchInputValue, setSearchInputValue] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const filteredPermissions = useMemo(() => {
    const query = searchKeyword.trim().toLowerCase();
    if (!query) return permissions;
    return permissions.filter((p) => {
      if (p.name.toLowerCase().includes(query)) return true;
      return p.members.some((member) => member.toLowerCase().includes(query));
    });
  }, [permissions, searchKeyword]);

  const pagedPermissions = useMemo(() => {
    const totalPages = Math.max(1, Math.ceil(filteredPermissions.length / listPageSize));
    const safePage = Math.min(listPage, totalPages);
    const start = (safePage - 1) * listPageSize;
    return filteredPermissions.slice(start, start + listPageSize);
  }, [filteredPermissions, listPage, listPageSize]);

  const handleSearchInputChange = (value: string) => {
    setSearchInputValue(value);
  };

  const handleSearch = (value?: string) => {
    setSearchKeyword((value ?? searchInputValue).trim());
    setListPage(1);
  };

  // 打开新增侧边�
  const handleAdd = () => {
    setEditingPermission(null);
    setFormData({
      name: "",
      members: [],
      departments: [],
      scope: "全公司",
      enablePermission: false,
    });
    setSelectedPermissions(new Set());
    setHasChanges(false);
    setValidationErrors({});
    setShowSidebar(true);
  };

  // 打开编辑侧边�
  const handleEdit = (permission: Permission) => {
    setEditingPermission(permission);
    setFormData({
      name: permission.name,
      members: permission.members,
      departments: permission.departments,
      scope: permission.scope,
      enablePermission: true,
    });
    const permissionIds = permission.permissions
      .map((key) => normalizePermissionKey(key))
      .filter((id): id is string => id !== null);
    setSelectedPermissions(new Set(permissionIds));
    setHasChanges(false);
    setValidationErrors({});
    setShowSidebar(true);
  };

  // 删除权限
  const handleDelete = (id: string) => {
    setDeletingId(id);
    setShowDeleteDialog(true);
  };

  // 确除权限
  const confirmDelete = () => {
    if (deletingId) {
      setPermissions(permissions.filter(p => p.id !== deletingId));
      toast.success("删除成功");
      setShowDeleteDialog(false);
    }
  };

  // 切换权限选中状�
  const togglePermission = (permissionId: string) => {
    const newSelected = new Set(selectedPermissions);
    
    if (newSelected.has(permissionId)) {
      // 取消选择：检查是否有依赖�
  const hasDependents = permissionGroups.some(group =>
        group.items.some(item =>
          item.dependencies?.includes(permissionId) && newSelected.has(item.id)
        )
      );
      
      if (hasDependents) {
        toast.error("先取消依赖此权限的其他权限");
        return;
      }
      
      newSelected.delete(permissionId);
    } else {
      // 选择：自动选依赖项
      const item = permissionGroups
        .flatMap(g => g.items)
        .find(i => i.id === permissionId);
      
      if (item?.dependencies) {
        item.dependencies.forEach(dep => newSelected.add(dep));
      }
      
      newSelected.add(permissionId);
    }
    
    setSelectedPermissions(newSelected);
    setHasChanges(true);
  };

  // �?取消全�
  const toggleAllPermissions = (checked: boolean) => {
    if (checked) {
      const allPermissions = new Set<string>();
      permissionGroups.forEach(group => {
        group.items.forEach(item => {
          allPermissions.add(item.id);
        });
      });
      setSelectedPermissions(allPermissions);
    } else {
      setSelectedPermissions(new Set());
    }
    setHasChanges(true);
  };

  // 切换分组展开/收起
  const toggleGroup = (groupId: string) => {
    setPermissionGroups(permissionGroups.map(g =>
      g.id === groupId ? { ...g, expanded: !g.expanded } : g
    ));
  };

  // 保权�
  const handleSave = () => {
    const errors: { name?: boolean; members?: boolean; departments?: boolean } = {};

    if (!formData.name.trim()) {
      errors.name = true;
    }

    if (formData.members.length === 0) {
      errors.members = true;
    }

    if (formData.scope === "指定部门" && formData.departments.length === 0) {
      errors.departments = true;
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      toast.error("请输入必填项");
      return;
    }

    const newPermission: Permission = {
      id: editingPermission?.id || Date.now().toString(),
      name: formData.name,
      members: formData.members,
      departments: formData.departments,
      scope: formData.scope,
      permissions: Array.from(selectedPermissions),
      permissionCount: selectedPermissions.size
    };

    const toastStyle = {
      background: '#fff',
      color: '#333',
      padding: '12px 16px',
      fontSize: '14px',
      border: '1px solid #e8e8e8',
      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      width: 'auto',
      minWidth: 'auto',
    } as const;
    const toastIcon = <CheckCircle className="w-5 h-5" style={{ color: '#52C41A' }} />;

    if (editingPermission) {
      setPermissions(permissions.map(p =>
        p.id === editingPermission.id ? newPermission : p
      ));
    } else {
      setPermissions([newPermission, ...permissions]);
      setListPage(1);
    }
    toast.success("保存成功", { style: toastStyle, icon: toastIcon });

    setValidationErrors({});
    setShowSidebar(false);
    setHasChanges(false);
  };

  // 检查是否被依赖（用于禁用复选框）：仅当其他已选权限依赖本项时禁止取消，不影响独立权限�
  const isPermissionDisabled = (permissionId: string) => {
    if (permissionId === "expire-remind-log" || permissionId === "export-expire-log") {
      return false;
    }
    return permissionGroups.some(group =>
      group.items.some(item =>
        item.dependencies?.includes(permissionId) && selectedPermissions.has(item.id)
      )
    );
  };

  // 获取分组已选数�
  const getGroupSelectedCount = (group: PermissionGroup) => {
    return group.items.filter(item => selectedPermissions.has(item.id)).length;
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 【模块A】页面标题栏 - 固定高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        {showBackButton && (
          <button onClick={onBack} className="rounded p-1 cursor-pointer">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
        )}
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>权限设置</h1>
      </div>

      {/* 【模块B】可滚动内容区域 */}
      <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
        <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
          <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>

            {/* 【模块C】提示信息和操作�?*/}
            <div style={{ marginLeft: '24px', marginRight: '24px' }}>
              <div className="flex flex-col gap-3">
                {showInfoBanner && (
                  <div className="flex items-center gap-2 bg-[rgb(230,247,255)] border border-transparent rounded-[0px] p-3">
                    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                      <path d="M512 64C262.4 64 64 262.4 64 512s198.4 448 448 448 448-198.4 448-448-198.4-448-448-448z m51.2 716.8c0 32-19.2 51.2-51.2 51.2s-51.2-19.2-51.2-51.2V486.4c0-32 19.2-51.2 51.2-51.2s51.2 19.2 51.2 51.2v294.4z m25.6-486.4c0 44.8-38.4 76.8-76.8 76.8s-76.8-32-76.8-76.8 32-83.2 76.8-83.2 76.8 38.4 76.8 83.2z" fill="#1296db" />
                    </svg>
                    <p className="text-xs leading-tight flex-1" style={{ color: "#000000" }}>
                      假期管理中设置的权限范围大于钉钉后台为子管理员设置的权限范围，例如：某子管理员的管理范围为特定部门A，但其在假理中置的管理范围为全公司，则他可以为全公司的员工进行假期的相关设置。
                    </p>
                    <button
                      onClick={() => setShowInfoBanner(false)}
                      className="text-gray-500 hover:text-gray-700 flex-shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  {hasPermission("add-permission") && (
                    <button
                      onClick={handleAdd}
                      className="flex items-center justify-center gap-1 bg-blue-500 text-white rounded-[6px] hover:bg-blue-600 transition-colors flex-shrink-0"
                      style={{ width: '107px', height: '32px', fontSize: '14px', padding: '0 8px' }}
                    >
                      <Plus className="w-4 h-4" />
                      新增权限
                    </button>
                  )}
                  <SearchInput
                    placeholder="请输入"
                    value={searchInputValue}
                    onChange={handleSearchInputChange}
                    onSearch={handleSearch}
                    width="242px"
                  />
                </div>
              </div>
            </div>

            {/* 【模块D】表格区�?*/}
            <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              <TableScrollViewport
                isEmpty={filteredPermissions.length === 0}
                className="border-y border-gray-200 rounded"
              >
                <table className="border-collapse" style={{ width: '100%', tableLayout: 'fixed' }}>
                  {/* 列宽定义：权限列自适应，操作列加宽贴齐右侧 */}
                  <colgroup>
                    <col style={{ width: '150px' }} />
                    <col style={{ width: '200px' }} />
                    <col style={{ width: '200px' }} />
                    <col />
                    <col style={{ width: '180px' }} />
                  </colgroup>
                  <thead style={{ backgroundColor: '#F6F6F6' }}>
                    <tr className="border-b border-gray-200">
                      <th 
                        className="px-4 text-left text-sm sticky left-0 z-10 whitespace-nowrap font-normal" 
                        style={{ width: '150px', minWidth: '150px', maxWidth: '150px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}
                      >
                        权限名称
                      </th>
                      <th 
                        className="px-4 text-left text-sm whitespace-nowrap font-normal" 
                        style={{ width: '200px', minWidth: '200px', maxWidth: '200px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}
                      >
                        成员
                      </th>
                      <th 
                        className="px-4 text-left text-sm whitespace-nowrap font-normal" 
                        style={{ width: '200px', minWidth: '200px', maxWidth: '200px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}
                      >
                        管理范围
                      </th>
                      <th
                        className="px-4 text-left text-sm whitespace-nowrap font-normal"
                        style={{ height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}
                      >
                        权限
                      </th>
                      <th
                        className="px-4 text-left text-sm sticky right-0 z-10 whitespace-nowrap font-normal"
                        style={{
                          width: '180px',
                          minWidth: '180px',
                          height: '50px',
                          color: '#707273',
                          backgroundColor: '#F6F6F6',
                        }}
                      >
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {pagedPermissions.length === 0 ? (
                      <TableEmptyBodySpacer colSpan={5} />
                    ) : pagedPermissions.map((permission) => {
                      const rowOperable = isPermissionRecordOperable(permission);
                      const canShowEdit =
                        hasPermission("edit-permission") && rowOperable;
                      const canShowDelete =
                        hasPermission("delete-permission") && rowOperable;
                      const hasRowActions = canShowEdit || canShowDelete;
                      return (
                      <tr
                        key={permission.id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td 
                          className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white z-10 align-top" 
                          style={{ width: '150px', minWidth: '150px', maxWidth: '150px', ...permissionListCellWrapStyle }}
                          title={permission.name}
                        >
                          {formatPermissionNameForList(permission.name)}
                        </td>
                        <td 
                          className="px-4 py-3 text-sm text-gray-700 align-top" 
                          style={{ width: '200px', minWidth: '200px', maxWidth: '200px', ...permissionListCellWrapStyle }}
                          title={formatPermissionMembersForList(permission.members)}
                        >
                          {formatPermissionMembersForList(permission.members)}
                        </td>
                        <td 
                          className="px-4 py-3 text-sm text-gray-700 align-top" 
                          style={{ width: '200px', minWidth: '200px', maxWidth: '200px', ...permissionListCellWrapStyle }}
                          title={formatPermissionScopeForList(permission.scope, permission.departments)}
                        >
                          {formatPermissionScopeForList(permission.scope, permission.departments)}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {(() => {
                            const fullPermissions = permission.permissions
                              .map((perm) => {
                                if (perm.includes("：")) return perm;
                                for (const group of permissionGroups) {
                                  const item = group.items.find((i) => i.id === perm);
                                  if (item) return `${group.label}：${item.label}`;
                                }
                                return null;
                              })
                              .filter(Boolean) as string[];

                            if (fullPermissions.length === 0) return null;

                            const grouped: Record<string, string[]> = {};
                            fullPermissions.forEach((perm) => {
                              const [category, ...rest] = perm.split("：");
                              const permName = rest.join("：");
                              if (!grouped[category]) grouped[category] = [];
                              if (permName) grouped[category].push(permName);
                            });

                            const categories = Object.keys(grouped);
                            const totalPermCount = fullPermissions.length;
                            const displayCategories = categories.slice(0, 3);
                            const hasMore =
                              categories.length > 3 ||
                              totalPermCount >
                                displayCategories.reduce(
                                  (sum, cat) => sum + grouped[cat].length,
                                  0,
                                );

                            const tooltipContent = (
                              <div className="space-y-1">
                                {categories.map((category, i) => (
                                  <div key={i}>
                                    {category}：{grouped[category].join("、")}
                                  </div>
                                ))}
                              </div>
                            );

                            const cellContent = (
                              <>
                                {displayCategories.map((category, i) => (
                                  <div key={i}>
                                    {category}：{grouped[category].join("、")}
                                  </div>
                                ))}
                                {hasMore && totalPermCount > 0 && (
                                  <div className="text-gray-500">
                                    ...等{totalPermCount}项权限
                                  </div>
                                )}
                              </>
                            );

                            return (
                              <InfoTooltip content={tooltipContent}>
                                <div className="space-y-1">{cellContent}</div>
                              </InfoTooltip>
                            );
                          })()}
                        </td>

                        <td
                          className="px-4 py-3 text-sm sticky right-0 bg-white z-10"
                          style={{ width: '180px', minWidth: '180px' }}
                        >
                          {hasRowActions ? (
                            <div className="flex items-center gap-3">
                              {canShowEdit && (
                                <button
                                  onClick={() => handleEdit(permission)}
                                  className="text-blue-500 hover:text-blue-600"
                                  style={{ fontSize: '14px' }}
                                >
                                  编辑
                                </button>
                              )}
                              {canShowDelete && (
                                <button
                                  onClick={() => handleDelete(permission.id)}
                                  className="text-blue-500 hover:text-blue-600"
                                  style={{ fontSize: '14px' }}
                                >
                                  删除
                                </button>
                              )}
                            </div>
                          ) : null}
                        </td>
                      </tr>
                    );})}
                  </tbody>
                </table>
              </TableScrollViewport>
            </div>

            {/* 【模块E】分页器 */}
            <Pagination
              totalRecords={filteredPermissions.length}
              currentPage={listPage}
              pageSize={listPageSize}
              onPageChange={setListPage}
              onPageSizeChange={(size) => {
                setListPageSize(size);
                setListPage(1);
              }}
            />

          </div>
        </div>
      </div>

      {/* 新增/编辑权限侧边栏?*/}
      {showSidebar && (
        <>
          {/* 点击区域（透明遮罩）?*/}
          <div
            className="fixed z-[150] bg-transparent"
            style={{ top: '113px', bottom: 0, left: 0, right: 0, pointerEvents: 'auto' }}
            onClick={() => {
              if (hasChanges) {
                setShowConfirmDialog(true);
              } else {
                setShowSidebar(false);
              }
            }}
          />
          
          {/* 侧边�?- 侧边栏标准二规范 */}
          <div className="fixed right-0 w-[600px] bg-white z-[151] shadow-2xl flex flex-col" style={{ top: '113px', height: 'calc(100vh - 113px)' }}>
            {/* 头部 - 侧边栏标准二规范 */}
            <div className="bg-white border-b border-[#E5E5E5] flex items-center justify-between flex-shrink-0" style={{ padding: '16px 20px' }}>
              <h2 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>
                {editingPermission ? "编辑权限" : "新增权限"}
              </h2>
              <button
                onClick={() => {
                  if (hasChanges) {
                    setShowConfirmDialog(true);
                  } else {
                    setShowSidebar(false);
                  }
                }}
                className="hover:bg-gray-100 rounded-md transition-colors p-1"
              >
                <X style={{ width: '16px', height: '22px' }} className="text-[#999999]" />
              </button>
            </div>

            {/* 表单内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* 权限名称 */}
                <div>
                  <label className="flex items-center gap-1 text-sm mb-2" style={{ color: "#333333" }}>
                    <span className="text-red-500">*</span>
                    权限名称
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      setHasChanges(true);
                      if (validationErrors.name) {
                        setValidationErrors((prev) => ({ ...prev, name: false }));
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded text-sm focus:outline-none ${
                      validationErrors.name
                        ? "border-[#FF4D4F]"
                        : "border-gray-300 focus:border-blue-500"
                    }`}
                  />
                  {validationErrors.name && (
                    <div className="mt-1" style={{ color: "#FF4D4F", fontSize: "14px" }}>
                      请输入名称
                    </div>
                  )}
                </div>

                {/* 成员 */}
                <div>
                  <label className="block text-sm mb-2" style={{ color: "#333333" }}>
                    成员
                  </label>
                  <div className="bg-[#F5F5F5] border border-[#EDEDED] rounded-[5px] p-4">
                    <div>
                      {formData.members.length === 0 ? (
                        /* 初始状态：新增成员按钮 */
                        <button
                          onClick={() => setShowPersonRoleDialog(true)}
                          className="w-[88px] h-[32px] bg-[rgb(255,255,255)] text-[rgb(0,0,0)] hover:text-blue-500 rounded-[5px] flex items-center justify-center gap-2 text-sm transition-colors cursor-pointer"
                        >
                          新增成员
                        </button>
                      ) : (
                        <>
                          {/* 已有成员：顶部操作栏 */}
                          <div className="flex items-center gap-3 mb-4">
                            <button
                              onClick={() => setShowPersonRoleDialog(true)}
                              className="w-[88px] h-[32px] bg-[rgb(255,255,255)] text-[rgb(0,0,0)] hover:text-blue-500 rounded-[5px] flex items-center justify-center gap-2 text-sm transition-colors cursor-pointer"
                            >
                              修改成员
                            </button>
                            <button
                              onClick={() => {
                                setFormData({ ...formData, members: [] });
                                setHasChanges(true);
                              }}
                              className="h-8 px-2 text-[#5E9CFF] hover:text-[#40A9FF] hover:bg-[#F5F5F5] transition-all duration-200"
                              style={{ fontSize: '14px' }}
                            >
                              清除
                            </button>
                          </div>

                          {/* 已选成员展示区 */}
                          <div className="flex flex-wrap gap-2">
                            {formData.members.map((member, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-1 bg-[#F0F7FF] text-[#5E9CFF] rounded px-3 py-1.5 hover:bg-[#E6F7FF] transition-colors duration-200 border border-[#5E9CFF]"
                                style={{ fontSize: '12px', height: '28px' }}
                              >
                                <span>{member}</span>
                                <button
                                  onClick={() => {
                                    setFormData({
                                      ...formData,
                                      members: formData.members.filter((_, i) => i !== index)
                                    });
                                    setHasChanges(true);
                                  }}
                                  className="text-[#5E9CFF] hover:text-[#096DD9] cursor-pointer transition-colors duration-200"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  {validationErrors.members && (
                    <div className="mt-1" style={{ color: "#FF4D4F", fontSize: "14px" }}>
                      请选择成员
                    </div>
                  )}
                </div>

                {/* 管理范围 */}
                <div>
                  <label className="flex items-center gap-1 text-sm mb-2" style={{ color: "#333333" }}>
                    <span className="text-red-500">*</span>
                    管理范围
                  </label>
                  <div className="bg-[rgb(245,245,245)] border border-[#EDEDED] p-4 rounded-[5px]">
                    <div className="space-y-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="scope"
                          value="全公司"
                          checked={formData.scope === "全公司"}
                          onChange={(e) => {
                            setFormData({ ...formData, scope: e.target.value });
                            setHasChanges(true);
                            if (e.target.value !== "指定部门" && validationErrors.departments) {
                              setValidationErrors((prev) => ({ ...prev, departments: false }));
                            }
                          }}
                          className="w-4 h-4 appearance-none bg-white border-2 border-[#D9D9D9] rounded-full checked:border-[#1890FF] checked:border-[5px] checked:border-[#1890FF] cursor-pointer"
                        />
                        <span style={{ fontSize: '14px', color: "#262626" }}>全公司</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="scope"
                          value="所在部门及下级部门"
                          checked={formData.scope === "所在部门及下级部门"}
                          onChange={(e) => {
                            setFormData({ ...formData, scope: e.target.value });
                            setHasChanges(true);
                            if (e.target.value !== "指定部门" && validationErrors.departments) {
                              setValidationErrors((prev) => ({ ...prev, departments: false }));
                            }
                          }}
                          className="w-4 h-4 appearance-none bg-white border-2 border-[#D9D9D9] rounded-full checked:border-[#1890FF] checked:border-[5px] checked:border-[#1890FF] cursor-pointer"
                        />
                        <span style={{ fontSize: '14px', color: "#262626" }}>所在部门及下级部门</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="scope"
                          value="指定部门"
                          checked={formData.scope === "指定部门"}
                          onChange={(e) => {
                            setFormData({ ...formData, scope: e.target.value });
                            setHasChanges(true);
                          }}
                          className="w-4 h-4 appearance-none bg-white border-2 border-[#D9D9D9] rounded-full checked:border-[#1890FF] checked:border-[5px] checked:border-[#1890FF] cursor-pointer"
                        />
                        <span style={{ fontSize: '14px', color: "#262626" }}>指定部门</span>
                      </label>

                      {/* 指定部门选择区域 */}
                      {formData.scope === "指定部门" && (
                        <div className="mt-4">
                          {formData.departments.length === 0 ? (
                            /* 初始状态：添加部门按钮 */
                            <button
                              onClick={() => setShowDepartmentDialog(true)}
                              className="bg-[#FFFFFF] h-8 px-3 rounded border border-[#D9D9D9] hover:border-[#1890FF] hover:text-[#1890FF] transition-colors cursor-pointer"
                              style={{ fontSize: '14px', color: '#262626' }}
                            >
                              添加部门
                            </button>
                          ) : (
                            <>
                              {/* 已有部门：顶部操作栏 */}
                              <div className="flex items-center gap-3 mb-3">
                                <button
                                  onClick={() => setShowDepartmentDialog(true)}
                                  className="bg-[#FFFFFF] h-8 px-3 rounded border border-[#D9D9D9] hover:bg-[#F5F5F5] hover:border-[#D9D9D9] transition-colors cursor-pointer"
                                  style={{ fontSize: '14px', color: '#262626' }}
                                >
                                  添加部门
                                </button>
                                <button
                                  onClick={() => {
                                    setFormData({ ...formData, departments: [] });
                                    setHasChanges(true);
                                  }}
                                  className="h-8 px-2 text-[#5E9CFF] hover:text-[#40A9FF] hover:bg-[#F5F5F5] transition-all duration-200"
                                  style={{ fontSize: '14px' }}
                                >
                                  清除
                                </button>
                              </div>

                              {/* 已选部门展示区 */}
                              <div className="flex flex-wrap gap-2">
                                {formData.departments.map((department, index) => (
                                  <div
                                    key={index}
                                    className="flex items-center gap-1 bg-[#F0F7FF] text-[#5E9CFF] rounded px-3 py-1.5 hover:bg-[#E6F7FF] transition-colors duration-200 border border-[#5E9CFF]"
                                    style={{ fontSize: '12px', height: '28px' }}
                                  >
                                    <span>{department}</span>
                                    <button
                                      onClick={() => {
                                        setFormData({
                                          ...formData,
                                          departments: formData.departments.filter((_, i) => i !== index)
                                        });
                                        setHasChanges(true);
                                      }}
                                      className="text-[#5E9CFF] hover:text-[#096DD9] cursor-pointer transition-colors duration-200"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                          {validationErrors.departments && formData.departments.length === 0 && (
                            <div className="mt-1" style={{ color: "#FF4D4F", fontSize: "14px" }}>
                              请选择指定部门
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 分配权限 */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 style={{ fontSize: '14px', color: '#333333' }}>分配权限</h3>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPermissions.size === permissionGroups.reduce((sum, g) => sum + g.items.length, 0)}
                        onChange={(e) => toggleAllPermissions(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span style={{ fontSize: '14px', fontWeight: 400, color: '#262626' }}>全部权限</span>
                    </label>
                  </div>

                  <div className="bg-white flex flex-col gap-[15px]">
                    {permissionGroups.map((group, groupIndex) => (
                      <div 
                        key={group.id} 
                        className="bg-[#F5F5F5] border border-[#EDEDED] rounded-lg p-4"
                      >
                        {/* 组标�?*/}
                        <div className="mb-3">
                          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#000000' }}>
                            {group.label}
                          </span>
                        </div>

                        {/* 权限项列�?*/}
                        <div className="flex flex-wrap gap-2">
                          {group.items.map((item) => {
                            const isDisabled = isPermissionDisabled(item.id);
                            const isSelected = selectedPermissions.has(item.id);
                            
                            return (
                              <label
                                key={item.id}
                                className={`flex items-center gap-1.5 px-2 py-1 rounded ${
                                  isDisabled ? "cursor-not-allowed" : "cursor-pointer"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => togglePermission(item.id)}
                                  disabled={isDisabled}
                                  className="w-4 h-4 custom-permission-checkbox"
                                  style={{ flexShrink: 0 }}
                                />
                                <span
                                  style={{ 
                                    fontSize: '14px', 
                                    fontWeight: 400,
                                    color: isDisabled ? "#BFBFBF" : "#000000",
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  {item.label}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 底部按钮�?- 侧边栏标准二规范 */}
            <div className="bg-white border-t border-[#E5E5E5] flex items-center justify-end" style={{ padding: '16px 20px', gap: '8px' }}>
              <button
                onClick={() => {
                  if (hasChanges) {
                    setShowConfirmDialog(true);
                  } else {
                    setShowSidebar(false);
                  }
                }}
                className="border border-[#D9D9D9] rounded text-[#333333] hover:bg-gray-50 transition-colors"
                style={{ width: '64px', height: '30px', fontSize: '14px' }}
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="bg-[#1890FF] text-white rounded hover:bg-[#40A9FF] transition-colors"
                style={{ width: '64px', height: '30px', fontSize: '14px' }}
              >
                确定
              </button>
            </div>
          </div>

          {/* 确认关闭对话�?*/}
          {showConfirmDialog && createPortal(
            <>
              {/* 遮罩�?*/}
              <div 
                className="fixed inset-0"
                style={{ 
                  backgroundColor: 'rgba(0, 0, 0, 0.45)', 
                  top: '65px',
                  zIndex: 10002,
                  pointerEvents: 'auto'
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowConfirmDialog(false);
                }}
                onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onMouseUp={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onPointerUp={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onTouchStart={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); }}
              />
              {/* 对话�?*/}
              <div 
                className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white shadow-xl"
                style={{ width: '416px', height: '142px', borderRadius: '10px', zIndex: 10003, pointerEvents: 'auto' }}
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onMouseUp={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}
              >
                {/* 内容 */}
                <div style={{ padding: '32px 32px 24px' }}>
                  <div className="flex items-start gap-2" style={{ fontSize: '16px', color: '#262626', lineHeight: '1.5' }}>
                    <svg
                      className="flex-shrink-0"
                      width="22"
                      height="22"
                      viewBox="0 0 1024 1024"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M475.428571 877.714286C256 877.714286 73.142857 694.857143 73.142857 475.428571S256 73.142857 475.428571 73.142857 877.714286 256 877.714286 475.428571 694.857143 877.714286 475.428571 877.714286m0-877.714286C212.114286 0 0 212.114286 0 475.428571S212.114286 950.857143 475.428571 950.857143 950.857143 738.742857 950.857143 475.428571 738.742857 0 475.428571 0m0 219.428571c-21.942857 0-36.571429 14.628571-36.571428 36.571429v292.571429c0 21.942857 14.628571 36.571429 36.571428 36.571428s36.571429-14.628571 36.571429-36.571428v-292.571429c0-21.942857-14.628571-36.571429-36.571429-36.571429m0 438.857143c-21.942857 0-36.571429 14.628571-36.571428 36.571429s14.628571 36.571429 36.571428 36.571428 36.571429-14.628571 36.571429-36.571428-14.628571-36.571429-36.571429-36.571429" fill="#FAAD14" />
                    </svg>
                    <span className="flex-1" style={{ wordBreak: 'break-all', whiteSpace: 'normal' }}>你修改的设置尚未保存，确定要离开吗？</span>
                  </div>
                </div>

                {/* 底部按钮 */}
                <div
                  className="flex items-center justify-end gap-2 border-t"
                  style={{ padding: '12px 16px', borderTopColor: '#F0F0F0' }}
                >
                  <button
                    onClick={() => setShowConfirmDialog(false)}
                    className="hover:bg-[#FAFAFA] transition-colors"
                    style={{
                      height: '32px',
                      padding: '0 15px',
                      border: '1px solid #D9D9D9',
                      borderRadius: '4px',
                      fontSize: '14px',
                      color: '#262626',
                      backgroundColor: 'transparent'
                    }}
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      setShowConfirmDialog(false);
                      setShowSidebar(false);
                      setHasChanges(false);
                    }}
                    className="transition-colors"
                    style={{
                      height: '32px',
                      padding: '0 15px',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '14px',
                      color: '#FFFFFF',
                      backgroundColor: '#1890FF'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
                  >
                    确定
                  </button>
                </div>
              </div>
            </>,
            document.body
          )}

          {/* 成员选择对话�?*/}
          <PersonRoleSelector
            isOpen={showPersonRoleDialog}
            onClose={() => setShowPersonRoleDialog(false)}
            onConfirm={(selectedItems: PersonRoleSelectedItem[]) => {
              const memberNames = selectedItems.map(item => item.name);
              setFormData({ ...formData, members: memberNames });
              setHasChanges(true);
              if (memberNames.length > 0 && validationErrors.members) {
                setValidationErrors((prev) => ({ ...prev, members: false }));
              }
              setShowPersonRoleDialog(false);
            }}
            title="请选择人员与角色"
            allowSelectDepartment={false}
            allowedDepartmentNames={allowedDepartments}
            filterPersonName={allowedDepartments ? isMemberInScope : undefined}
          />

          {/* 部门选择对话�?*/}
          <PersonRoleSelector
            isOpen={showDepartmentDialog}
            onClose={() => setShowDepartmentDialog(false)}
            onConfirm={(selectedItems: PersonRoleSelectedItem[]) => {
              const departmentNames = selectedItems
                .filter(item => item.type === "department")
                .map(item => item.name);
              setFormData({ ...formData, departments: departmentNames });
              setHasChanges(true);
              if (departmentNames.length > 0 && validationErrors.departments) {
                setValidationErrors((prev) => ({ ...prev, departments: false }));
              }
              setShowDepartmentDialog(false);
            }}
            title="请选择部门"
            showTabs={false}
            onlyDepartment={true}
            allowSelectDepartment={true}
            allowedDepartmentNames={allowedDepartments}
          />
        </>
      )}

      {/* 删除确认对话�?*/}
      {showDeleteDialog && (
        <>
          {/* 遮罩�?*/}
          <div className="fixed inset-0 z-[1019]" style={{ backgroundColor: 'rgba(140, 140, 140, 0.45)' }} />
          
          {/* 弹窗 */}
          <div className="fixed left-1/2 transform -translate-x-1/2 bg-white rounded-lg z-[1020] w-[416px]" style={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)", top: '200px' }}>
            <div className="p-6">
              <div className="flex items-start gap-3 mb-6">
                <div className="flex-shrink-0 w-5 h-5 mt-0.5">
                  <AlertCircle className="w-5 h-5" style={{ color: '#FAAD14' }} />
                </div>
                <p style={{ fontSize: '14px', color: '#000000', lineHeight: '1.5' }}>确定删除当前规则？</p>
              </div>
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setShowDeleteDialog(false)}
                  className="px-4 py-1.5 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
                  style={{ fontSize: '14px' }}
                >
                  取消
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600"
                  style={{ fontSize: '14px' }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        
        /* 自定义复选框样式 */
        .custom-permission-checkbox {
          appearance: none;
          background-color: #FFFFFF;
          border: 1px solid #D9D9D9;
          border-radius: 5px;
          cursor: pointer;
          position: relative;
        }
        
        .custom-permission-checkbox:checked {
          background-color: #0089FF;
          border-color: #0089FF;
        }
        
        .custom-permission-checkbox:checked::after {
          content: '';
          position: absolute;
          left: 50%;
          top: 50%;
          width: 4px;
          height: 8px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: translate(-50%, -50%) rotate(45deg);
        }
        
        .custom-permission-checkbox:disabled {
          background-color: #98B6D1;
          border-color: #98B6D1;
          cursor: not-allowed;
        }
        
        .custom-permission-checkbox:disabled::after {
          content: '';
          position: absolute;
          left: 50%;
          top: 50%;
          width: 4px;
          height: 8px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: translate(-50%, -50%) rotate(45deg);
        }
      `}</style>
    </div>
  );
}