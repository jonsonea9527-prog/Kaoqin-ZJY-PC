import { ArrowLeft, Search, AlertCircle, Plus, X } from 'lucide-react';
import { useState, useRef, useMemo } from 'react';
import { Pagination } from './schedule-enhanced/shared/Pagination';
import { DrawerSidebar } from './schedule-enhanced/shared/DrawerSidebar';
import { PersonRoleSelector } from './schedule-enhanced/shared/PersonRoleSelector';
import { DepartmentSelector, SelectedDepartment } from './schedule-enhanced/shared/DepartmentSelector';
import { CustomCheckbox } from './CustomCheckbox';

interface PermissionSettingsProps {
  onBack: () => void;
}

interface PermissionItem {
  id: number;
  name: string;
  members: string[];
  scope: string;
  permissions: {
    category: string;
    items: string[];
  }[];
  totalPermissions: number;
}

interface PermissionCategory {
  id: string;
  name: string;
  permissions: {
    id: string;
    name: string;
  }[];
}

export function PermissionSettings({ onBack }: PermissionSettingsProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showMemberSelector, setShowMemberSelector] = useState(false);
  const [showDepartmentSelector, setShowDepartmentSelector] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [hoveredPermission, setHoveredPermission] = useState<{
    item: PermissionItem;
    position: { x: number; y: number };
  } | null>(null);
  
  // 延迟隐藏定时器
  const hideTooltipTimer = useRef<NodeJS.Timeout | null>(null);
  
  // 验证错误状态
  const [validationErrors, setValidationErrors] = useState<{
    name?: boolean;
    members?: boolean;
  }>({});
  
  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    members: [] as string[],
    scope: '0', // 0: 全公司, 1: 所在部门及下级部门, 2: 指定部门
    selectedDepartments: [] as SelectedDepartment[],
    allPermissions: false,
    selectedPermissions: [] as string[]
  });

  // 权限数据状态
  const [permissionsData, setPermissionsData] = useState<PermissionItem[]>([
    {
      id: 6984,
      name: '测试-选择上下游共享角色',
      members: [],
      scope: '全公司',
      permissions: [
        {
          category: '操作日志管理',
          items: ['操作日志列表查询']
        }
      ],
      totalPermissions: 1
    },
    {
      id: 5527,
      name: '运营',
      members: ['李琴', '余莹'],
      scope: '公司',
      permissions: [
        {
          category: '考勤组管理',
          items: ['考表查询', '考勤组', '考勤组编辑', '考勤组删除']
        },
        {
          category: '班次管理',
          items: ['次列表查询', '班次新增', '班次编辑', '班次删除', '班次Excel导出']
        },
        {
          category: '班组管',
          items: ['班组列表查询', '班组新增', '班组编辑', '班组删除']
        }
      ],
      totalPermissions: 14
    },
    {
      id: 458,
      name: '成本',
      members: ['梁平平', '尹双玲', '樊蓉'],
      scope: '全公司',
      permissions: [
        {
          category: '考勤组管理',
          items: ['考勤组列表查询', '考勤组添加', '考勤组编辑', '考勤组删除']
        },
        {
          category: '班次管理',
          items: ['班次列表查询', '班次新增', '班次编辑', '班次删除', '班次Excel导出']
        },
        {
          category: '班组管理',
          items: ['班组列表查询', '班组新增', '班组编辑', '班组删除']
        }
      ],
      totalPermissions: 16
    },
    {
      id: 452,
      name: '管理',
      members: ['梁康', '窦飘飘', '王迟'],
      scope: '全公司',
      permissions: [
        {
          category: '勤组管理',
          items: ['考勤组列表查询', '考勤组添加', '考勤组编辑', '考勤组删除']
        },
        {
          category: '班次管理',
          items: ['班次列表查询', '班次新增', '班次编辑', '班次删除', '班次Excel导出']
        },
        {
          category: '班组管理',
          items: ['班组列表查询', '班组新增', '班组编辑', '班组删除']
        }
      ],
      totalPermissions: 12
    },
    {
      id: 451,
      name: '测试',
      members: ['黄玲玲', '王迟', '陈佩星', '孙成', '韦小宝', '候龙龙'],
      scope: '全公司',
      permissions: [
        {
          category: '考勤组管理',
          items: ['考勤组列表查询', '考勤组添加', '考勤组编辑', '考勤组删除']
        },
        {
          category: '班次管理',
          items: ['班次列表查询', '班次新增', '班次编辑', '班次删除', '班次Excel导出']
        },
        {
          category: '班组管理',
          items: ['班组列表查询', '班组新增', '班组编辑', '班组删除']
        }
      ],
      totalPermissions: 16
    },
    {
      id: 450,
      name: '人事',
      members: ['潘姗姗'],
      scope: '全公司',
      permissions: [
        {
          category: '考勤组管理',
          items: ['考勤组列表查询', '考勤', '考勤组编辑', '考勤组删除']
        },
        {
          category: '班次管理',
          items: ['班次表查询', '班次新增', '班次编辑', '班次删除', '班次Excel导出']
        },
        {
          category: '班组管理',
          items: ['班组列表查询', '班组新增', '班组编', '班组删除']
        }
      ],
      totalPermissions: 11
    }
  ]);

  // 权限分类数据
  const permissionCategories: PermissionCategory[] = [
    {
      id: '3000',
      name: '考勤组管理',
      permissions: [
        { id: '3001', name: '考勤组列表查询' },
        { id: '3002', name: '考勤组添加' },
        { id: '3003', name: '考勤组编辑' },
        { id: '3004', name: '考勤组删除' }
      ]
    },
    {
      id: '4000',
      name: '班次管理',
      permissions: [
        { id: '4001', name: '班次列表查询' },
        { id: '4002', name: '班次新增' },
        { id: '4003', name: '班次编辑' },
        { id: '4004', name: '班次删除' },
        { id: '4006', name: '班次Excel导出' }
      ]
    },
    {
      id: '5000',
      name: '班组管理',
      permissions: [
        { id: '5001', name: '班组列表查询' },
        { id: '5002', name: '班组新增' },
        { id: '5003', name: '班组编辑' },
        { id: '5004', name: '班组删除' }
      ]
    },
    {
      id: '6000',
      name: '排班规则管理',
      permissions: [
        { id: '6001', name: '排班规列表查' },
        { id: '6002', name: '排班规则新' },
        { id: '6003', name: '排班规则编辑' },
        { id: '6004', name: '班规则删除' }
      ]
    },
    {
      id: '7000',
      name: '排班人管理',
      permissions: [
        { id: '7001', name: '排班人列表查询' },
        { id: '7002', name: '排班人新增' },
        { id: '7003', name: '排班人编辑' },
        { id: '7004', name: '排班人删除' }
      ]
    },
    {
      id: '8000',
      name: '排班周期管理',
      permissions: [
        { id: '8001', name: '排班周期列表查询' },
        { id: '8002', name: '排班周期新增' },
        { id: '8003', name: '排班周期编辑' },
        { id: '8004', name: '排班周期删除' }
      ]
    },
    {
      id: '9000',
      name: '排班管理',
      permissions: [
        { id: '9001', name: '排班列表查询' },
        { id: '9002', name: '排班编辑' },
        { id: '9003', name: '排班提交' },
        { id: '9004', name: '排班发布' },
        { id: '9005', name: '排班详情' },
        { id: '9006', name: '排班批量导出' },
        { id: '9008', name: '排班保存' },
        { id: '9007', name: '排班查询' },
        { id: '9009', name: '排班保存并提交' },
        { id: '9010', name: '排班保存并发布' },
        { id: '9011', name: '排班Excel导入' },
        { id: '9012', name: '排班Excel导出' },
        { id: '9013', name: '统计分析' },
        { id: '9014', name: '复制上月、上周排班' }
      ]
    },
    {
      id: '10000',
      name: '调度设置',
      permissions: [
        { id: '10001', name: '考勤机列表查询' },
        { id: '10002', name: '考勤机编辑' },
        { id: '10003', name: '关联部门' },
        { id: '10004', name: '考勤机Excel导入' },
        { id: '10005', name: '考勤机Excel导出' },
        { id: '10006', name: '考勤机同步' }
      ]
    },
    {
      id: '14000',
      name: '默认规则',
      permissions: [
        { id: '14001', name: '默认规则' }
      ]
    },
    {
      id: '11000',
      name: '权限管理',
      permissions: [
        { id: '11001', name: '权限列表查询' },
        { id: '11002', name: '权限新增' },
        { id: '11003', name: '权限编辑' },
        { id: '11004', name: '权限删除' }
      ]
    },
    {
      id: '12000',
      name: '排班报表',
      permissions: [
        { id: '12014', name: '排班统计分析' },
        { id: '12008', name: '调店记录查询' },
        { id: '12009', name: '调店记录Excel导出' },
        { id: '12012', name: '提前调回' },
        { id: '12010', name: '换班记录查询' },
        { id: '12011', name: '换班记录Excel导' },
        { id: '12015', name: '调度成本明细询' },
        { id: '12016', name: '调度成本明细导出' },
        { id: '12022', name: '排班统计分析Excel导出' }
      ]
    },
    {
      id: '13000',
      name: '操作日志管理',
      permissions: [
        { id: '13001', name: '操作日志列表查询' },
        { id: '13002', name: '操作日志明细查询' },
        { id: '13003', name: '消息推送日志' }
      ]
    },
    {
      id: '21000',
      name: '综合工时制',
      permissions: [
        { id: '21001', name: '管控规则查询' },
        { id: '21002', name: '管控规则新增' },
        { id: '21003', name: '管控规则编辑' },
        { id: '21004', name: '管控规则删除' },
        { id: '21005', name: '综合工时查询' },
        { id: '21006', name: '综合工时导出' }
      ]
    },
    {
      id: '24000',
      name: '考勤报表',
      permissions: [
        { id: '24001', name: '考勤汇总表查询' },
        { id: '24002', name: '考勤汇总表导出' },
        { id: '24003', name: '考勤明细表查询' },
        { id: '24004', name: '考勤明细表修改' },
        { id: '24010', name: '考勤明细表还原' },
        { id: '24005', name: '考勤明细表导出' },
        { id: '24006', name: '考勤报表字段设置' },
        { id: '24007', name: '考勤据同步薪酬设置' },
        { id: '24008', name: '步最新考数据' },
        { id: '24009', name: '同步记录查询' }
      ]
    },
    {
      id: '25000',
      name: '自动排班',
      permissions: [
        { id: '25001', name: '自动排班规则表查询' },
        { id: '25002', name: '自动排班新增' },
        { id: '25003', name: '自动排班修改' },
        { id: '25004', name: '自动排班复制' },
        { id: '25005', name: '自动排班停用' },
        { id: '25006', name: '自动排班启用' },
        { id: '25007', name: '自动排班删除' }
      ]
    },
    {
      id: '22000',
      name: '插件中心',
      permissions: [
        { id: '22001', name: '列表查询' },
        { id: '22002', name: '联系开通' },
        { id: '22003', name: '设置' }
      ]
    }
  ];

  // ===== 侧边栏关闭确认弹窗 - Dirty Tracking =====
  const CONFIRM_CLOSE_MESSAGE = '你修改的设置尚未保存，确定要离开吗？';

  // 新增权限 dirty check
  const isAddPermissionDirty = useMemo(() => {
    // 只在新增模式下检查（editingId为null）
    if (editingId !== null) return false;
    
    // 检查各个表单字段是否有变化（与初始空值比较）
    if (formData.name.trim() !== '') return true;
    if (formData.members.length > 0) return true;
    if (formData.scope !== '0') return true;
    if (formData.selectedDepartments.length > 0) return true;
    if (formData.allPermissions) return true;
    if (formData.selectedPermissions.length >0) return true;
    return false;
  }, [editingId, formData.name, formData.members, formData.scope, formData.selectedDepartments, formData.allPermissions, formData.selectedPermissions]);

  const totalRecords = permissionsData.length;

  const handleDelete = (id: number, name: string) => {
    setDeleteTarget({ id, name });
    setShowDeleteModal(true);
  };

  const handleEdit = (id: number) => {
    console.log('编辑权限:', id);
    setEditingId(id);
    const permission = permissionsData.find(p => p.id === id);
    if (permission) {
      // 将权限项的名称映射回ID
      const selectedPermissionIds: string[] = [];
      permission.permissions.forEach(perm => {
        perm.items.forEach(itemName => {
          permissionCategories.forEach(cat => {
            const found = cat.permissions.find(p => p.name === itemName);
            if (found && !selectedPermissionIds.includes(found.id)) {
              selectedPermissionIds.push(found.id);
            }
          });
        });
      });

      setFormData({
        name: permission.name,
        members: permission.members,
        scope: permission.scope === '全公司' ? '0' : permission.scope === '所在部门及下级部门' ? '1' : '2',
        selectedDepartments: permission.scope === '指定部门' ? permission.members.map((m, idx) => ({ id: `dept-${idx}`, name: m })) as SelectedDepartment[] : [],
        allPermissions: permission.totalPermissions === permissionCategories.flatMap(cat => cat.permissions).length,
        selectedPermissions: selectedPermissionIds
      });
    }
    setIsDrawerOpen(true);
  };

  const handleAdd = () => {
    // 重置表单
    setFormData({
      name: '',
      members: [],
      scope: '0',
      selectedDepartments: [],
      allPermissions: false,
      selectedPermissions: []
    });
    setEditingId(null);
    setIsDrawerOpen(true);
  };

  const handleSave = () => {
    console.log('保存权限:', formData);
    
    // 验证必填项
    const errors: { name?: boolean; members?: boolean } = {};
    
    if (!formData.name.trim()) {
      errors.name = true;
    }
    
    if (formData.members.length === 0) {
      errors.members = true;
    }
    
    // 如果有验证错误，显示错误提示并返回
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    // 将权限ID转换为权限名称
    const convertPermissions = () => {
      return permissionCategories.map(cat => ({
        category: cat.name,
        items: formData.selectedPermissions
          .filter(permId => cat.permissions.some(p => p.id === permId))
          .map(permId => {
            const perm = cat.permissions.find(p => p.id === permId);
            return perm ? perm.name : '';
          })
          .filter(name => name !== '')
      })).filter(cat => cat.items.length > 0);
    };
    
    if (editingId) {
      const updatedData = permissionsData.map(p => 
        p.id === editingId ? {
          ...p,
          name: formData.name,
          members: formData.members,
          scope: formData.scope === '0' ? '全公司' : formData.scope === '1' ? '所在部门及下级部门' : '指定部门',
          permissions: convertPermissions(),
          totalPermissions: formData.selectedPermissions.length
        } : p
      );
      setPermissionsData(updatedData);
    } else {
      const newId = permissionsData.length > 0 ? Math.max(...permissionsData.map(p => p.id)) + 1 : 1;
      const newData: PermissionItem = {
        id: newId,
        name: formData.name,
        members: formData.members,
        scope: formData.scope === '0' ? '全公司' : formData.scope === '1' ? '所在部门及下级部门' : '指定部门',
        permissions: convertPermissions(),
        totalPermissions: formData.selectedPermissions.length
      };
      setPermissionsData([newData, ...permissionsData]);
    }
    
    // 清除验证错误
    setValidationErrors({});
    setIsDrawerOpen(false);
  };

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  const handlePermissionToggle = (permissionId: string) => {
    // 找到该权限所属的分类
    const category = permissionCategories.find(cat => 
      cat.permissions.some(p => p.id === permissionId)
    );
    
    if (!category) return;
    
    const firstPermissionId = category.permissions[0].id;
    const isFirstPermission = permissionId === firstPermissionId;
    const isCurrentlyChecked = formData.selectedPermissions.includes(permissionId);
    
    // 如果是第一个权限
    if (isFirstPermission) {
      // 检查该分类下是否还有其他权限被勾选
      const otherPermissionsInCategory = category.permissions
        .slice(1)
        .filter(p => formData.selectedPermissions.includes(p.id));
      
      // 如果还有其他权限被勾选，则不允许取消第一个权限
      if (isCurrentlyChecked && otherPermissionsInCategory.length > 0) {
        return;
      }
    }
    
    setFormData(prev => {
      let newSelectedPermissions: string[];
      
      if (isCurrentlyChecked) {
        // 取消勾选
        newSelectedPermissions = prev.selectedPermissions.filter(id => id !== permissionId);
      } else {
        // 勾选
        newSelectedPermissions = [...prev.selectedPermissions, permissionId];
        
        // 如果勾选的不是第一个权限，自动勾选第一个权限
        if (!isFirstPermission && !prev.selectedPermissions.includes(firstPermissionId)) {
          newSelectedPermissions.push(firstPermissionId);
        }
      }
      
      return {
        ...prev,
        selectedPermissions: newSelectedPermissions
      };
    });
  };

  const handleAllPermissionsToggle = () => {
    if (formData.allPermissions) {
      setFormData(prev => ({
        ...prev,
        allPermissions: false,
        selectedPermissions: []
      }));
    } else {
      const allPermissionIds = permissionCategories.flatMap(cat => 
        cat.permissions.map(p => p.id)
      );
      setFormData(prev => ({
        ...prev,
        allPermissions: true,
        selectedPermissions: allPermissionIds
      }));
    }
  };

  const handleMembersConfirm = (selectedItems: any[]) => {
    const memberNames = selectedItems.map(item => item.name);
    setFormData(prev => ({
      ...prev,
      members: memberNames
    }));
    // 清除成员错误提示
    if (validationErrors.members && memberNames.length > 0) {
      setValidationErrors(prev => ({ ...prev, members: false }));
    }
    setShowMemberSelector(false);
  };

  const handleDepartmentConfirm = (selectedItems: SelectedDepartment[]) => {
    const departmentNames = selectedItems.map(item => item.name);
    setFormData(prev => ({
      ...prev,
      scope: '2',
      members: departmentNames,
      selectedDepartments: selectedItems
    }));
    setShowDepartmentSelector(false);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>权限设置</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        <div className="px-6">
          {/* 警告提示 - 距标题栏20px */}
          <div className="flex items-start gap-3 p-3 rounded mt-5" style={{ backgroundColor: '#FFFBE6' }}>
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z m0 170.666667a42.666667 42.666667 0 0 0-42.666667 42.666667v341.333333a42.666667 42.666667 0 0 0 85.333334 0V298.666667a42.666667 42.666667 0 0 0-42.666667-42.666667z m0 554.666667a42.666667 42.666667 0 1 0 0-85.333334 42.666667 42.666667 0 0 0 0 85.333334z" fill="#FAAD14" />
            </svg>
            <span className="text-sm text-[rgb(0,0,0)]">
              排班管理中设置的权限范围大于钉钉后台为子管理员设置的权限范围，例如：某子管理员管理范围为特定部门A，但其在排班管理中置的管理范围为全公司，则他可为公司的员工进行排相关设置。
            </span>
          </div>

          {/* 顶部操作区 - 距警告提示13px，高度32px */}
          <div className="flex justify-between items-center gap-3 mt-[13px] h-[32px]">
            <button
              onClick={handleAdd}
              className="flex items-center gap-1 px-3 text-white rounded text-sm h-[32px]"
              style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
            >
              <Plus className="w-4 h-4" />
              新增
            </button>
            <div className="flex items-center border border-gray-300 rounded overflow-hidden h-[32px]" style={{ width: '240px' }}>
              <input
                type="text"
                placeholder="请输入关键字"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="flex-1 px-3 text-sm outline-none h-full"
              />
              <button className="px-3 bg-gray-50 border-l border-gray-300 hover:bg-gray-100 h-full flex items-center justify-center">
                <Search className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>

          {/* 格 - 距顶部操作区13px */}
          <div className="overflow-hidden mt-[13px]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead style={{ backgroundColor: '#F8F8F9' }}>
                  <tr>
                    <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '150px' }}>权限名称</th>
                    <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>成员</th>
                    <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>管理范围</th>
                    <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '550px' }}>权限</th>
                    <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '120px' }}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {permissionsData.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                        暂无数据
                      </td>
                    </tr>
                  ) : (
                    permissionsData.map((item) => (
                      <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                        {/* 权限称 */}
                        <td className="px-4 py-3 text-black">{item.name}</td>
                        
                        {/* 成员 */}
                        <td className="px-4 py-3">
                          {item.members.length > 0 ? (
                            <div className="text-black">
                              <div className="text-black">人员：</div>
                              <div className="line-clamp-2">{item.members.join('、')}</div>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        
                        {/* 管围 */}
                        <td className="px-4 py-3 text-black">{item.scope}</td>
                        
                        {/* 权限 */}
                        <td 
                          className="px-4 py-3 relative"
                          onMouseEnter={(e) => {
                            // 清除可能存在的隐藏定时器
                            if (hideTooltipTimer.current) {
                              clearTimeout(hideTooltipTimer.current);
                              hideTooltipTimer.current = null;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            setHoveredPermission({
                              item,
                              position: { x: rect.left, y: rect.bottom }
                            });
                          }}
                          onMouseLeave={() => {
                            // 设置0.3秒延迟隐藏
                            hideTooltipTimer.current = setTimeout(() => {
                              setHoveredPermission(null);
                            }, 300);
                          }}
                        >
                          <div className="space-y-1">
                            {item.permissions.slice(0, 3).map((perm, index) => (
                              <div key={index} className="text-black">
                                <span className="text-black">{perm.category}：</span>
                                <span className="text-black">{perm.items.join('、')}</span>
                              </div>
                            ))}
                            {item.permissions.length > 3 && (
                              <div className="text-black">...等{item.totalPermissions}项权限</div>
                            )}
                          </div>
                        </td>
                        
                        {/* 操作 */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => handleEdit(item.id)}
                              className="text-blue-600 hover:underline text-sm"
                            >
                              编辑
                            </button>
                            <button
                              onClick={() => handleDelete(item.id, item.name)}
                              className="text-blue-600 hover:underline text-sm"
                            >
                              删除
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* 分页 */}
            <div className="border-t border-gray-200">
              <Pagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalRecords={totalRecords}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            </div>
          </div>
          
          {/* 底部padding */}
          <div className="h-6"></div>
        </div>
      </div>

      {/* 右侧抽屉侧边栏 */}
      <DrawerSidebar
        isOpen={isDrawerOpen}
        onClose={handleCancel}
        title={editingId ? '编辑权限' : '新增权限'}
        width={600}
        hasUnsavedChanges={isAddPermissionDirty}
        confirmMessage={CONFIRM_CLOSE_MESSAGE}
      >
        <div className="flex flex-col h-full">
          {/* 表单内容 */}
          <div className="flex-1 overflow-auto p-6">
            <div className="space-y-6">
              {/* 权限名称 */}
              <div>
                <label className="block text-sm mb-2 font-bold text-black">
                  <span className="text-red-500">*</span> 权限名称
                </label>
                <input
                  type="text"
                  maxLength={30}
                  value={formData.name}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, name: e.target.value }));
                    // 清除错误提示
                    if (validationErrors.name) {
                      setValidationErrors(prev => ({ ...prev, name: false }));
                    }
                  }}
                  className={`w-full px-3 py-2 border rounded text-sm focus:outline-none ${
                    validationErrors.name ? 'border-red-500' : 'border-gray-300 focus:border-blue-500'
                  }`}
                />
                {validationErrors.name && (
                  <div className="mt-1" style={{ color: '#FF0000', fontSize: '14px' }}>请输入名称</div>
                )}
                <div className="text-xs text-gray-500 mt-1 text-[14px]">最多30个字符（中英文或数字）</div>
              </div>

              {/* 成员 */}
              <div>
                <label className="block text-sm mb-2 font-bold text-black">成员</label>
                <div className="p-4 rounded" style={{ backgroundColor: '#F5F5F5' }}>
                  {/* 操作按钮 */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowMemberSelector(true)}
                      className="px-4 py-1.5 bg-white border border-gray-300 rounded-[5px] text-sm hover:bg-gray-50"
                    >
                      {formData.members.length > 0 ? '修改成员' : '添加成员'}
                    </button>
                    {formData.members.length > 0 && (
                      <button
                        onClick={() => setFormData(prev => ({ ...prev, members: [] }))}
                        className="text-sm hover:opacity-70"
                        style={{ color: '#0089FF' }}
                      >
                        清空
                      </button>
                    )}
                  </div>
                  
                  {/* 已选成员列表 */}
                  {formData.members.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {formData.members.map((member, index) => (
                        <div
                          key={index}
                          className="inline-flex items-center gap-1 px-2 rounded-[5px] text-sm"
                          style={{
                            height: '32px',
                            border: '1px solid #0089FF',
                            color: '#0089FF',
                            backgroundColor: '#E6F7FF'
                          }}
                        >
                          <span className="text-[12px]">{member}</span>
                          <button
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                members: prev.members.filter((_, i) => i !== index)
                              }));
                            }}
                            className="hover:opacity-70"
                            style={{ color: '#0089FF' }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {validationErrors.members && (
                  <div className="mt-1" style={{ color: '#FF0000', fontSize: '14px' }}>请选择成员</div>
                )}
              </div>

              {/* 管理范围 */}
              <div>
                <label className="block text-sm mb-2 font-bold text-black">
                  <span className="text-red-500">*</span> 管理范围
                </label>
                <div className="p-4 rounded" style={{ backgroundColor: '#F5F5F5' }}>
                  <div className="space-y-3">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        value="0"
                        checked={formData.scope === '0'}
                        onChange={(e) => setFormData(prev => ({ ...prev, scope: e.target.value }))}
                        className="w-4 h-4"
                        style={{ accentColor: '#1890FF' }}
                      />
                      <span className="ml-2 text-sm">全公司</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        value="1"
                        checked={formData.scope === '1'}
                        onChange={(e) => setFormData(prev => ({ ...prev, scope: e.target.value }))}
                        className="w-4 h-4"
                        style={{ accentColor: '#1890FF' }}
                      />
                      <span className="ml-2 text-sm">在部门及下级部门</span>
                    </label>
                    <div>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          value="2"
                          checked={formData.scope === '2'}
                          onChange={(e) => setFormData(prev => ({ ...prev, scope: e.target.value }))}
                          className="w-4 h-4"
                          style={{ accentColor: '#1890FF' }}
                        />
                        <span className="ml-2 text-sm">指定部门</span>
                      </label>
                      {formData.scope === '2' && (
                        <div className="mt-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setShowDepartmentSelector(true)}
                              className="px-4 py-1.5 bg-white border border-gray-300 rounded text-sm hover:border-blue-500"
                            >
                              添加部门
                            </button>
                            {formData.selectedDepartments.length > 0 && (
                              <button
                                onClick={() => {
                                  setFormData(prev => ({
                                    ...prev,
                                    selectedDepartments: []
                                  }));
                                }}
                                className="text-sm hover:underline"
                                style={{ color: '#1890FF' }}
                              >
                                清空
                              </button>
                            )}
                          </div>
                          {formData.selectedDepartments.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {formData.selectedDepartments.map((dept) => (
                                <span
                                  key={dept.id}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs"
                                  style={{ backgroundColor: '#E6F7FF', color: '#1890FF', border: '1px solid #91D5FF' }}
                                >
                                  {dept.name}
                                  <button
                                    onClick={() => {
                                      setFormData(prev => ({
                                        ...prev,
                                        selectedDepartments: prev.selectedDepartments.filter(d => d.id !== dept.id)
                                      }));
                                    }}
                                    className="hover:opacity-70"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 分配权限 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-black">分配权限</label>
                  <label className="flex items-center cursor-pointer" onClick={handleAllPermissionsToggle}>
                    <CustomCheckbox
                      checked={formData.allPermissions}
                      onChange={handleAllPermissionsToggle}
                      className="w-4 h-4"
                      style={{ accentColor: '#1890FF' }}
                    />
                    <span className="ml-2 text-sm">全部权限</span>
                  </label>
                </div>

                {/* 权限列表 */}
                <div className="space-y-3">
                  {permissionCategories.map((category) => (
                    <div key={category.id} className="p-4 rounded" style={{ backgroundColor: '#F5F5F5' }}>
                      <h4 className="text-sm mb-3 font-bold text-black">{category.name}</h4>
                      <div className="flex flex-wrap gap-4">
                        {category.permissions.map((permission, index) => {
                          const isFirstPermission = index === 0;
                          const isChecked = formData.selectedPermissions.includes(permission.id);
                          
                          // 检查该分类下是否有其他权限被勾选
                          const otherPermissionsChecked = category.permissions
                            .slice(1)
                            .some(p => formData.selectedPermissions.includes(p.id));
                          
                          // 第一个权限在有其他权限被勾选时应该被禁用
                          const isDisabled = isFirstPermission && isChecked && otherPermissionsChecked;
                          
                          return (
                            <label key={permission.id} className="flex items-center cursor-pointer">
                              <CustomCheckbox
                                checked={isChecked}
                                onChange={() => handlePermissionToggle(permission.id)}
                                disabled={isDisabled}
                              />
                              <span 
                                className={`ml-2 text-sm whitespace-nowrap ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                onClick={isDisabled ? undefined : () => handlePermissionToggle(permission.id)}
                              >
                                {permission.name}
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

          {/* 底部按钮 */}
          <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-3 flex-shrink-0">
            <button
              onClick={handleCancel}
              className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50"
            >
              取 消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 text-white rounded text-sm"
              style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
            >
              保 存
            </button>
          </div>
        </div>
      </DrawerSidebar>

      {/* 成员选择器 */}
      <PersonRoleSelector
        isOpen={showMemberSelector}
        onClose={() => setShowMemberSelector(false)}
        onConfirm={handleMembersConfirm}
      />

      {/* 部门选择器 */}
      <DepartmentSelector
        isOpen={showDepartmentSelector}
        onClose={() => setShowDepartmentSelector(false)}
        onConfirm={handleDepartmentConfirm}
      />

      {/* 删除确认模态框 */}
      {showDeleteModal && (
        <>
          {/* 遮罩层 */}
          <div
            className="fixed inset-0 z-[1000]"
            style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)' }}
            onClick={() => setShowDeleteModal(false)}
          />
          
          {/* 弹窗 */}
          <div 
            className="fixed left-1/2 -translate-x-1/2 z-[1001] bg-white rounded-lg shadow-lg"
            style={{ top: '150px', width: '400px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗内容 */}
            <div className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base mb-2" style={{ color: '#333333' }}>确认删除</h3>
                  <p className="text-sm" style={{ color: '#666666' }}>
                    确定要删除权限"{deleteTarget?.name}"吗？
                  </p>
                </div>
              </div>
              
              {/* 按钮组 */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-1.5 border rounded text-sm hover:bg-gray-50"
                  style={{ borderColor: '#D9D9D9', color: '#666666' }}
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    if (deleteTarget) {
                      console.log('删除权限:', deleteTarget.id);
                      setPermissionsData(prev => prev.filter(p => p.id !== deleteTarget.id));
                    }
                    setShowDeleteModal(false);
                    setDeleteTarget(null);
                  }}
                  className="px-4 py-1.5 text-white rounded text-sm hover:opacity-90"
                  style={{ backgroundColor: '#1890FF' }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 权限详情浮窗 */}
      {hoveredPermission && (
        <div
          className="fixed z-[1002] rounded shadow-lg permission-tooltip"
          style={{
            backgroundColor: '#000000',
            color: '#FFFFFF',
            left: `${hoveredPermission.position.x}px`,
            top: `${hoveredPermission.position.y}px`,
            maxWidth: '550px',
            maxHeight: '393px',
            padding: '6px 8px',
            overflowY: 'auto',
            fontSize: '14px'
          }}
          onMouseEnter={() => {
            // 保持浮窗显示
            if (hideTooltipTimer.current) {
              clearTimeout(hideTooltipTimer.current);
              hideTooltipTimer.current = null;
            }
          }}
          onMouseLeave={() => {
            // 设置延迟隐藏
            hideTooltipTimer.current = setTimeout(() => {
              setHoveredPermission(null);
            }, 500);
          }}
        >
          <style>{`
            .permission-tooltip::-webkit-scrollbar {
              width: 6px;
            }
            .permission-tooltip::-webkit-scrollbar-track {
              background: #000000;
            }
            .permission-tooltip::-webkit-scrollbar-thumb {
              background: #666666;
              border-radius: 3px;
            }
            .permission-tooltip::-webkit-scrollbar-thumb:hover {
              background: #888888;
            }
          `}</style>
          <div className="space-y-2">
            {hoveredPermission.item.permissions.map((perm, index) => (
              <div key={index} className="flex items-start">
                <span className="font-bold whitespace-nowrap">{perm.category}：</span>
                <span className="flex-1">{perm.items.join('、')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}