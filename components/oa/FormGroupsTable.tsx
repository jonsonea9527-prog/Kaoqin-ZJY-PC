import { ChevronDown, FileText, Settings, ArrowUpDown, Edit, Book } from "lucide-react";
import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import { Checkbox } from "../ui/checkbox";
import { toast } from "sonner@2.0.3";
import { CheckCircle2 } from "lucide-react";

interface FormGroupsTableProps {
  onActiveGroupChange?: (groupIndex: number) => void;
  batchDisableMode?: boolean;
  selectedForms?: Set<string>;
  onFormSelect?: (formId: string, checked: boolean) => void;
  onPersonSelectorOpen?: (groupIndex: number, formIndex: number) => void;
  onEditForm?: (formData: any) => void;
}

export interface FormGroupsTableRef {
  scrollToGroup: (groupIndex: number) => void;
  addNewForm: (formData: any) => void;
  updateForm: (groupIndex: number, formIndex: number, formData: any) => void;
}

export const FormGroupsTable = forwardRef<FormGroupsTableRef, FormGroupsTableProps>(({ 
  onActiveGroupChange, 
  batchDisableMode = false,
  selectedForms = new Set(),
  onFormSelect,
  onPersonSelectorOpen,
  onEditForm
}, ref) => {
  // 状态管理:跟踪每个分组的展开/收起状态,默认全部展开
  const [expandedGroups, setExpandedGroups] = useState<Record<number, boolean>>({});
  const groupRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isScrollingProgrammatically = useRef(false);
  const [editingFormId, setEditingFormId] = useState<string | null>(null);
  const [editingFormName, setEditingFormName] = useState<string>("");
  const [editingPosition, setEditingPosition] = useState<{groupIndex: number, formIndex: number} | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 切换分组展开/收起状态
  const toggleGroup = (groupIndex: number) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupIndex]: !prev[groupIndex]
    }));
  };

  // 检查分组是否全选
  const isGroupFullySelected = (group: any, groupIndex: number) => {
    const isDisabledGroup = group.name === "已停用";
    if (isDisabledGroup) return false;
    
    return group.forms.every((_: any, formIndex: number) => {
      const formId = `${group.name}-${formIndex}`;
      return selectedForms.has(formId);
    });
  };

  // 检查分组是否部分选中
  const isGroupPartiallySelected = (group: any, groupIndex: number) => {
    const isDisabledGroup = group.name === "已停用";
    if (isDisabledGroup) return false;
    
    const selectedCount = group.forms.filter((_: any, formIndex: number) => {
      const formId = `${group.name}-${formIndex}`;
      return selectedForms.has(formId);
    }).length;
    
    return selectedCount > 0 && selectedCount < group.forms.length;
  };

  // 切换分组全选
  const toggleGroupSelection = (group: any, groupIndex: number) => {
    const isDisabledGroup = group.name === "已停用";
    if (isDisabledGroup || !onFormSelect) return;
    
    const isFullySelected = isGroupFullySelected(group, groupIndex);
    
    group.forms.forEach((_: any, formIndex: number) => {
      const formId = `${group.name}-${formIndex}`;
      onFormSelect(formId, !isFullySelected);
    });
  };

  // 开始编辑表单名称
  const handleStartEdit = (formId: string, currentName: string, groupIndex: number, formIndex: number) => {
    setEditingFormId(formId);
    setEditingFormName(currentName);
    setEditingPosition({groupIndex, formIndex});
  };

  // 保存编辑
  const handleSaveEdit = () => {
    if (editingPosition && editingFormName.trim()) {
      // 更新表单数据
      setGroupsData(prevData => {
        const newData = [...prevData];
        newData[editingPosition.groupIndex] = {
          ...newData[editingPosition.groupIndex],
          forms: [...newData[editingPosition.groupIndex].forms]
        };
        newData[editingPosition.groupIndex].forms[editingPosition.formIndex] = {
          ...newData[editingPosition.groupIndex].forms[editingPosition.formIndex],
          name: editingFormName
        };
        return newData;
      });
    }
    
    // 显示Toast提示
    toast(
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-green-500" />
        <span>修改完成</span>
      </div>,
      {
        style: {
          background: '#FFFFFF',
          color: '#333333',
          border: '1px solid #E5E5E5',
        },
      }
    );
    
    // 退出编辑模式
    setEditingFormId(null);
    setEditingFormName("");
    setEditingPosition(null);
  };

  // 自动聚焦输入框
  useEffect(() => {
    if (editingFormId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingFormId]);

  // 打开人员选择器
  const handleOpenPersonSelector = (groupIndex: number, formIndex: number) => {
    if (onPersonSelectorOpen) {
      onPersonSelectorOpen(groupIndex, formIndex);
    }
  };

  // 获取人员/部门/角色的显示名称
  const getPersonDisplayName = (id: string): string => {
    // 这里简化处理,实际应该根据id查询对应的名称
    const nameMap: Record<string, string> = {
      'deff': '得尔夫集团',
      'ceo': '董事长',
      'zc': '总裁',
      'strategy': '战略决策委员会',
      'zcb': '总裁办',
      'finance': '财务管理中心',
      'hr': '人力资源中心',
      'admin': '系统管理员',
      'manager': '部门经理',
      'employee': '普通员工',
    };
    return nameMap[id] || id;
  };

  // ��义26个分组及其表单数据
  const [groupsData, setGroupsData] = useState([
    {
      name: "薪酬",
      count: 1,
      forms: [
        { name: "入职坐新（左某测试）", initiator: "全部可见", updater: "左某", updateTime: "2025-11-18 16:04:51", bgColor: "bg-green-100", iconColor: "text-green-600" }
      ]
    },
    {
      name: "25年11月",
      count: 9,
      forms: [
        { name: "测试数据1", initiator: "赵某等6人", updater: "杯健", updateTime: "2025-11-07 13:40:06", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "明细", initiator: "人力资源中心...", updater: "林健", updateTime: "2025-11-06 11:03:23", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "拉件集合2", initiator: "人力资源中心...", updater: "林健", updateTime: "2025-11-14 18:01:41", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "平亚门", initiator: "全部可见", updater: "孙宛铃", updateTime: "2025-12-03 10:37:29", bgColor: "bg-purple-100", iconColor: "text-purple-600" },
        { name: "附件查真真", initiator: "全部可见", updater: "黄玲玲", updateTime: "2025-11-06 15:50:18", bgColor: "bg-orange-100", iconColor: "text-orange-600" },
        { name: "识别控件", initiator: "全部可见", updater: "林健", updateTime: "2025-11-11 13:36:17", bgColor: "bg-pink-100", iconColor: "text-pink-600" },
        { name: "文本识别", initiator: "全部可见", updater: "林健", updateTime: "2025-11-10 15:13:08", bgColor: "bg-indigo-100", iconColor: "text-indigo-600" },
        { name: "数据导入", initiator: "张三等3人", updater: "王五", updateTime: "2025-11-15 09:22:11", bgColor: "bg-teal-100", iconColor: "text-teal-600" },
        { name: "流程测试", initiator: "全部可见", updater: "赵六", updateTime: "2025-11-20 14:30:05", bgColor: "bg-cyan-100", iconColor: "text-cyan-600" }
      ]
    },
    {
      name: "25年9月版本",
      count: 3,
      forms: [
        { name: "版本更新申请", initiator: "技术部", updater: "李四", updateTime: "2025-09-15 10:20:30", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "功能测试", initiator: "全部可见", updater: "张三", updateTime: "2025-09-20 16:45:12", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "Bug修复", initiator: "开发组", updater: "王五", updateTime: "2025-09-25 11:30:00", bgColor: "bg-red-100", iconColor: "text-red-600" }
      ]
    },
    {
      name: "测试组事",
      count: 2,
      forms: [
        { name: "测试任务A", initiator: "��试组", updater: "测试员A", updateTime: "2025-10-01 09:00:00", bgColor: "bg-yellow-100", iconColor: "text-yellow-600" },
        { name: "测试任务B", initiator: "全部可见", updater: "测试员B", updateTime: "2025-10-05 14:20:00", bgColor: "bg-amber-100", iconColor: "text-amber-600" }
      ]
    },
    {
      name: "25年5月",
      count: 1,
      forms: [
        { name: "五月活动", initiator: "市场部", updater: "李", updateTime: "2025-05-10 10:00:00", bgColor: "bg-lime-100", iconColor: "text-lime-600" }
      ]
    },
    {
      name: "IPO公司",
      count: 4,
      forms: [
        { name: "上市材料准备", initiator: "财务部", updater: "财务总监", updateTime: "2025-11-01 09:30:00", bgColor: "bg-emerald-100", iconColor: "text-emerald-600" },
        { name: "合规调查", initiator: "法务部", updater: "法务经理", updateTime: "2025-11-05 11:00:00", bgColor: "bg-teal-100", iconColor: "text-teal-600" },
        { name: "投资者关系", initiator: "全部可见", updater: "IR经理", updateTime: "2025-11-10 15:20:00", bgColor: "bg-cyan-100", iconColor: "text-cyan-600" },
        { name: "路演安排", initiator: "管理层", updater: "CEO助理", updateTime: "2025-11-15 16:00:00", bgColor: "bg-sky-100", iconColor: "text-sky-600" }
      ]
    },
    {
      name: "门店巡检理",
      count: 2,
      forms: [
        { name: "日常巡检", initiator: "运营部", updater: "巡检员", updateTime: "2025-12-01 08:00:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "安全检查", initiator: "全部可见", updater: "安全主管", updateTime: "2025-12-02 09:30:00", bgColor: "bg-red-100", iconColor: "text-red-600" }
      ]
    },
    {
      name: "办测试...",
      count: 1,
      forms: [
        { name: "办事流程", initiator: "全部可见", updater: "流程管理员", updateTime: "2025-11-25 10:00:00", bgColor: "bg-indigo-100", iconColor: "text-indigo-600" }
      ]
    },
    {
      name: "云计",
      count: 5,
      forms: [
        { name: "云服务采购", initiator: "IT部", updater: "IT经理", updateTime: "2025-11-10 09:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" },
        { name: "资源配置", initiator: "技术部", updater: "运维工程师", updateTime: "2025-11-12 10:30:00", bgColor: "bg-violet-100", iconColor: "text-violet-600" },
        { name: "成本分析", initiator: "财务部", updater: "成本分析师", updateTime: "2025-11-15 11:00:00", bgColor: "bg-fuchsia-100", iconColor: "text-fuchsia-600" },
        { name: "迁移方案", initiator: "全部可见", updater: "架构师", updateTime: "2025-11-18 14:00:00", bgColor: "bg-pink-100", iconColor: "text-pink-600" },
        { name: "安全审计", initiator: "安全部", updater: "安全专家", updateTime: "2025-11-20 15:30:00", bgColor: "bg-rose-100", iconColor: "text-rose-600" }
      ]
    },
    {
      name: "人事行政",
      count: 6,
      forms: [
        { name: "请假申请", initiator: "全部可见", updater: "张三", updateTime: "2024-01-15 10:30:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "出差申请", initiator: "全部可见", updater: "赵六", updateTime: "2024-01-05 16:45:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "加班申请", initiator: "全部可见", updater: "张三", updateTime: "2024-01-03 11:20:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" },
        { name: "转正申请", initiator: "全部可见", updater: "赵六", updateTime: "2023-12-20 14:15:00", bgColor: "bg-orange-100", iconColor: "text-orange-600" },
        { name: "离职申请", initiator: "全部可见", updater: "李四", updateTime: "2024-01-20 09:00:00", bgColor: "bg-red-100", iconColor: "text-red-600" },
        { name: "调岗申请", initiator: "人事部", updater: "HR经理", updateTime: "2024-01-22 10:30:00", bgColor: "bg-indigo-100", iconColor: "text-indigo-600" }
      ]
    },
    {
      name: "财务管理",
      count: 4,
      forms: [
        { name: "报销申请", initiator: "全部可见", updater: "李四", updateTime: "2024-01-10 14:20:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "借款申请", initiator: "全部可见", updater: "王五", updateTime: "2024-01-08 09:15:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "付款申请", initiator: "财务部", updater: "财务主管", updateTime: "2024-01-12 11:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" },
        { name: "预算申请", initiator: "各部门", updater: "财务经理", updateTime: "2024-01-18 15:30:00", bgColor: "bg-orange-100", iconColor: "text-orange-600" }
      ]
    },
    {
      name: "采购管理",
      count: 3,
      forms: [
        { name: "采购申请", initiator: "全部可见", updater: "王五", updateTime: "2024-01-08 09:15:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "供应商评估", initiator: "采部", updater: "采购经理", updateTime: "2024-01-15 10:00:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "合同审批", initiator: "采购部", updater: "采购主管", updateTime: "2024-01-20 14:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" }
      ]
    },
    {
      name: "行政管理",
      count: 2,
      forms: [
        { name: "用章申请", initiator: "全部可见", updater: "李四", updateTime: "2023-12-28 15:30:00", bgColor: "bg-red-100", iconColor: "text-red-600" },
        { name: "会议室预订", initiator: "全部可见", updater: "行政助理", updateTime: "2024-01-10 09:00:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" }
      ]
    },
    {
      name: "法务管理",
      count: 3,
      forms: [
        { name: "合同审批", initiator: "全部可见", updater: "王五", updateTime: "2023-12-25 10:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" },
        { name: "法律咨询", initiator: "各部门", updater: "法务顾问", updateTime: "2024-01-05 11:30:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "诉讼申请", initiator: "法务部", updater: "法务经理", updateTime: "2024-01-15 14:00:00", bgColor: "bg-red-100", iconColor: "text-red-600" }
      ]
    },
    {
      name: "项目理",
      count: 5,
      forms: [
        { name: "项目立项", initiator: "全部可见", updater: "项目经理A", updateTime: "2024-01-05 09:00:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "项目变更", initiator: "项目组", updater: "项目经理B", updateTime: "2024-01-10 10:30:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "项目结项", initiator: "项目组", updater: "项目总监", updateTime: "2024-01-15 14:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" },
        { name: "资源申请", initiator: "全部可见", updater: "资源管理员", updateTime: "2024-01-18 11:00:00", bgColor: "bg-orange-100", iconColor: "text-orange-600" },
        { name: "风险上报", initiator: "项目组", updater: "风险管理员", updateTime: "2024-01-20 15:30:00", bgColor: "bg-red-100", iconColor: "text-red-600" }
      ]
    },
    {
      name: "客户管理",
      count: 2,
      forms: [
        { name: "客户信息", initiator: "销售部", updater: "销售代表", updateTime: "2024-01-08 09:30:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "客户投诉处理", initiator: "全部可见", updater: "客服主管", updateTime: "2024-01-12 14:00:00", bgColor: "bg-red-100", iconColor: "text-red-600" }
      ]
    },
    {
      name: "销售管理",
      count: 4,
      forms: [
        { name: "销售机会", initiator: "销售部", updater: "销售经理", updateTime: "2024-01-05 10:00:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "报价申请", initiator: "销售部", updater: "售代表", updateTime: "2024-01-10 11:30:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "折扣审批", initiator: "销售部", updater: "销售总监", updateTime: "2024-01-15 14:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" },
        { name: "合同签订", initiator: "销售部", updater: "销售经理", updateTime: "2024-01-20 16:00:00", bgColor: "bg-orange-100", iconColor: "text-orange-600" }
      ]
    },
    {
      name: "市场活动",
      count: 1,
      forms: [
        { name: "活动申请", initiator: "市场部", updater: "市场经理", updateTime: "2024-01-10 10:00:00", bgColor: "bg-pink-100", iconColor: "text-pink-600" }
      ]
    },
    {
      name: "产品研发",
      count: 6,
      forms: [
        { name: "需求评审", initiator: "产品部", updater: "产品经理", updateTime: "2024-01-05 09:30:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "技术方案", initiator: "技术部", updater: "技术经理", updateTime: "2024-01-08 10:00:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "开发排期", initiator: "研发部", updater: "研发经理", updateTime: "2024-01-10 11:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" },
        { name: "测试计划", initiator: "测试部", updater: "测试经理", updateTime: "2024-01-12 14:00:00", bgColor: "bg-orange-100", iconColor: "text-orange-600" },
        { name: "上线申请", initiator: "全部可见", updater: "技术总监", updateTime: "2024-01-15 16:00:00", bgColor: "bg-red-100", iconColor: "text-red-600" },
        { name: "版本发布", initiator: "研发部", updater: "发布管理员", updateTime: "2024-01-18 09:00:00", bgColor: "bg-indigo-100", iconColor: "text-indigo-600" }
      ]
    },
    {
      name: "质量管理",
      count: 2,
      forms: [
        { name: "质量检查", initiator: "质量部", updater: "质检员", updateTime: "2024-01-10 09:00:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "不合格品处理", initiator: "质量部", updater: "质量经理", updateTime: "2024-01-15 14:00:00", bgColor: "bg-red-100", iconColor: "text-red-600" }
      ]
    },
    {
      name: "供应链管理",
      count: 3,
      forms: [
        { name: "库存盘点", initiator: "仓储部", updater: "仓库管理员", updateTime: "2024-01-08 09:00:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "物料需求", initiator: "生产部", updater: "计划员", updateTime: "2024-01-12 10:30:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "配送计划", initiator: "物流部", updater: "物流管", updateTime: "2024-01-16 14:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" }
      ]
    },
    {
      name: "仓物流",
      count: 2,
      forms: [
        { name: "入库申请", initiator: "储部", updater: "仓库管理员", updateTime: "2024-01-10 08:30:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "出库申请", initiator: "仓储部", updater: "仓库管理员", updateTime: "2024-01-12 09:00:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" }
      ]
    },
    {
      name: "资产管理",
      count: 1,
      forms: [
        { name: "资产盘点", initiator: "行政部", updater: "资产管理员", updateTime: "2024-01-15 10:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" }
      ]
    },
    {
      name: "IT运维",
      count: 3,
      forms: [
        { name: "设备请", initiator: "全部可见", updater: "IT管理员", updateTime: "2024-01-08 09:30:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "系统维护", initiator: "IT部", updater: "运工程师", updateTime: "2024-01-12 14:00:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "故障报修", initiator: "全部可见", updater: "技术支持", updateTime: "2024-01-16 11:00:00", bgColor: "bg-red-100", iconColor: "text-red-600" }
      ]
    },
    {
      name: "其他",
      count: 4,
      forms: [
        { name: "临时申请A", initiator: "全部可见", updater: "管理员", updateTime: "2024-01-10 10:00:00", bgColor: "bg-blue-100", iconColor: "text-blue-600" },
        { name: "临时申请B", initiator: "全部可见", updater: "管理员", updateTime: "2024-01-12 11:00:00", bgColor: "bg-green-100", iconColor: "text-green-600" },
        { name: "其他事项C", initiator: "全部可见", updater: "管理员", updateTime: "2024-01-14 14:00:00", bgColor: "bg-purple-100", iconColor: "text-purple-600" },
        { name: "杂项D", initiator: "全部可见", updater: "管理员", updateTime: "2024-01-16 15:00:00", bgColor: "bg-orange-100", iconColor: "text-orange-600" }
      ]
    },
    {
      name: "已停用",
      count: 2,
      forms: [
        { name: "旧版审批流程", initiator: "全部可见", updater: "系统管理员", updateTime: "2023-12-01 10:00:00", bgColor: "bg-gray-100", iconColor: "text-gray-600" },
        { name: "废弃表单", initiator: "全部可见", updater: "系统理员", updateTime: "2023-12-15 11:00:00", bgColor: "bg-gray-100", iconColor: "text-gray-600" }
      ]
    }
  ]);

  // 滚动到指定分组
  const scrollToGroup = (groupIndex: number) => {
    const groupRef = groupRefs.current[groupIndex];
    if (groupRef) {
      isScrollingProgrammatically.current = true;
      groupRef.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // 添加新表单到指定分组
  const addNewForm = (formData: any) => {
    const groupName = (formData.group && formData.group.trim() !== '') ? formData.group : '其他';
    
    console.log('addNewForm调用 - 原始分组:', formData.group);
    console.log('addNewForm调用 - 目标分组:', groupName);
    console.log('当前所有分组:', groupsData.map(g => g.name));
    
    // 查找对应的分组索引
    const groupIndex = groupsData.findIndex(g => g.name === groupName);
    
    console.log('找到的分组索引:', groupIndex);
    
    if (groupIndex !== -1) {
      // 分组存在，添加表单到该分组
      setGroupsData(prevData => {
        const newData = [...prevData];
        const targetGroup = { ...newData[groupIndex] };
        
        // 创建新表单对象
        const newForm = {
          name: formData.name,
          initiator: formData.whoCanInitiate === 'all' ? '全部可见' : '指定人员',
          updater: '���好',
          updateTime: formData.createTime,
          bgColor: formData.iconBg || 'bg-blue-100',
          iconColor: 'text-blue-600'
        };
        
        // 将新表单添加到分组的开头
        targetGroup.forms = [newForm, ...targetGroup.forms];
        targetGroup.count = targetGroup.forms.length;
        
        newData[groupIndex] = targetGroup;
        return newData;
      });
    } else {
      // 分组不存在，添加到"其他"分组
      const otherGroupIndex = groupsData.findIndex(g => g.name === '其他');
      if (otherGroupIndex !== -1) {
        setGroupsData(prevData => {
          const newData = [...prevData];
          const targetGroup = { ...newData[otherGroupIndex] };
          
          const newForm = {
            name: formData.name,
            initiator: formData.whoCanInitiate === 'all' ? '全部可见' : '指定人员',
            updater: '李好',
            updateTime: formData.createTime,
            bgColor: formData.iconBg || 'bg-blue-100',
            iconColor: 'text-blue-600'
          };
          
          targetGroup.forms = [newForm, ...targetGroup.forms];
          targetGroup.count = targetGroup.forms.length;
          
          newData[otherGroupIndex] = targetGroup;
          return newData;
        });
      }
    }
  };

  // 更新表单信息
  const updateForm = (groupIndex: number, formIndex: number, formData: any) => {
    setGroupsData(prevData => {
      const newData = [...prevData];
      const targetGroup = { ...newData[groupIndex] };
      
      // 生成当前时间
      const now = new Date();
      const currentTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      
      // 更新表单对象
      const updatedForm = {
        name: formData.name,
        initiator: formData.whoCanInitiate === 'all' ? '全部可见' : '指定人员',
        updater: '李好',
        updateTime: currentTime,
        bgColor: formData.iconBg || 'bg-blue-100',
        iconColor: 'text-blue-600'
      };
      
      targetGroup.forms = [...targetGroup.forms];
      targetGroup.forms[formIndex] = updatedForm;
      targetGroup.count = targetGroup.forms.length;
      
      newData[groupIndex] = targetGroup;
      return newData;
    });
    
    // 显示更新成功的Toast
    toast(
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-green-500" />
        <span>表单更新成功</span>
      </div>,
      {
        style: {
          background: '#FFFFFF',
          color: '#333333',
          border: '1px solid #E5E5E5',
        },
      }
    );
  };

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    scrollToGroup,
    addNewForm,
    updateForm
  }));

  // 监听滚动事件
  useEffect(() => {
    const currentRef = scrollContainerRef.current;
    if (currentRef) {
      const handleScroll = () => {
        if (isScrollingProgrammatically.current) {
          // 延迟重置标志，确保程序化滚动完成
          setTimeout(() => {
            isScrollingProgrammatically.current = false;
          }, 100);
          return;
        }
        
        // 找到当前可见的第一个分组
        const containerRect = currentRef.getBoundingClientRect();
        const groups = groupRefs.current;
        
        for (let i = 0; i < groups.length; i++) {
          const groupRef = groups[i];
          if (groupRef) {
            const rect = groupRef.getBoundingClientRect();
            // 分组的顶部在容器顶部附近（允许一些误差）
            if (rect.top >= containerRect.top - 10 && rect.top <= containerRect.top + 50) {
              onActiveGroupChange?.(i);
              break;
            }
          }
        }
      };
      
      currentRef.addEventListener('scroll', handleScroll);
      return () => {
        currentRef.removeEventListener('scroll', handleScroll);
      };
    }
  }, [onActiveGroupChange]);

  return (
    <>
      <div className="flex-1 overflow-auto pb-4" ref={scrollContainerRef}>
        {groupsData.map((group, groupIndex) => {
          const isExpanded = expandedGroups[groupIndex] !== false; // 默认展开
          
          return (
            <div key={groupIndex} className="mb-4 px-6" ref={el => groupRefs.current[groupIndex] = el}>
              {/* Group Header - 在圆角矩形外 */}
              <div className="px-6 py-3 flex items-center justify-between bg-white mb-2">
                <div 
                  className="flex items-center gap-2 cursor-pointer flex-1"
                  onClick={() => toggleGroup(groupIndex)}
                >
                  <ChevronDown 
                    className={`h-4 w-4 text-gray-400 transition-transform ${isExpanded ? '' : '-rotate-90'}`} 
                  />
                  <span className="text-sm">{group.name} <span className="text-[#666666]">({group.count})</span></span>
                </div>
                {group.count === 1 ? (
                  <button 
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Settings className="h-4 w-4" />
                    分组设置
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <button 
                      className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ArrowUpDown className="h-4 w-4" />
                      表单排序
                    </button>
                    <button 
                      className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Settings className="h-4 w-4" />
                      分组设置
                    </button>
                  </div>
                )}
              </div>
              
              {/* Group Table - 仅表格在圆角矩形内 */}
              {isExpanded && (
                <div className="border border-gray-200 rounded-lg bg-white overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0, minWidth: '800px' }}>
                      {!batchDisableMode ? (
                        <>
                          <thead className="sticky z-10 bg-[#F5F5F6]" style={{ top: '0px' }}>
                            <tr>
                              <th className="text-left py-3 px-6 text-sm bg-[#F5F5F6] text-[#666666] font-normal first:rounded-tl-lg" style={{ width: '280px' }}>表单</th>
                              <th className="text-left py-3 px-6 text-sm bg-[#F5F5F6] text-[#666666] font-normal" style={{ width: '160px' }}>谁可以发起</th>
                              <th className="text-left py-3 px-6 text-sm bg-[#F5F5F6] text-[#666666] font-normal" style={{ width: '240px' }}>最后更新</th>
                              <th className="text-left py-3 px-6 text-sm bg-[#F5F5F6] text-[#666666] font-normal last:rounded-tr-lg" style={{ width: '120px' }}>操作</th>
                            </tr>
                          </thead>
                          <tbody>
                            {group.forms.map((form, formIndex) => {
                              const formId = `${group.name}-${formIndex}`;
                              return (
                                <tr key={formIndex} className="border-t border-gray-100 hover:bg-gray-50 group/row">
                                  <td className="py-3 px-6">
                                    <div className="flex items-center gap-2">
                                      <div className={`w-8 h-8 ${form.bgColor} rounded flex items-center justify-center flex-shrink-0`}>
                                        <FileText className={`h-4 w-4 ${form.iconColor}`} />
                                      </div>
                                      {editingFormId === formId ? (
                                        <>
                                          <input
                                            ref={inputRef}
                                            type="text"
                                            value={editingFormName}
                                            onChange={(e) => setEditingFormName(e.target.value)}
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') {
                                                handleSaveEdit();
                                              }
                                            }}
                                            className="text-sm border border-blue-500 rounded px-2 py-1 outline-none"
                                          />
                                          <button
                                            onClick={handleSaveEdit}
                                            className="text-sm text-blue-500 hover:text-blue-600"
                                          >
                                            保存
                                          </button>
                                        </>
                                      ) : (
                                        <>
                                          <span className="text-sm">{form.name}</span>
                                          <Edit 
                                            className="h-4 w-4 text-gray-400 opacity-0 group-hover/row:opacity-100 transition-opacity cursor-pointer hover:text-gray-600" 
                                            onClick={() => handleStartEdit(formId, form.name, groupIndex, formIndex)}
                                          />
                                          <Book className="h-4 w-4 text-gray-400 opacity-0 group-hover/row:opacity-100 transition-opacity cursor-pointer hover:text-gray-600" />
                                        </>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-3 px-6 text-sm text-gray-600">
                                    <div className="flex items-center gap-2">
                                      <span>{form.initiator}</span>
                                      <Edit 
                                        className="h-4 w-4 text-gray-400 opacity-0 group-hover/row:opacity-100 transition-opacity cursor-pointer hover:text-gray-600" 
                                        onClick={() => handleOpenPersonSelector(groupIndex, formIndex)}
                                      />
                                    </div>
                                  </td>
                                  <td className="py-3 px-6 text-sm text-gray-600">{form.updater} 更新于 {form.updateTime}</td>
                                  <td className="py-3 px-6">
                                    <div className="flex items-center gap-2">
                                      <button 
                                        className="text-sm text-blue-500 hover:text-blue-600"
                                        onClick={() => {
                                          // 构造完整的表单数据
                                          const fullFormData = {
                                            name: form.name,
                                            group: group.name,
                                            whoCanInitiate: form.initiator === '全部可见' ? 'all' : 'specific',
                                            icon: form.iconColor,
                                            iconBg: form.bgColor,
                                            description: '',
                                            // 其他字段可以从form对象中获取
                                            formId: formId,
                                            groupIndex: groupIndex,
                                            formIndex: formIndex
                                          };
                                          onEditForm?.(fullFormData);
                                        }}
                                      >
                                        编辑
                                      </button>
                                      <button className="text-sm text-blue-500 hover:text-blue-600">导出</button>
                                      <button className="text-sm text-blue-500 hover:text-blue-600">更多</button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </>
                      ) : (
                        <>
                          <thead className="sticky z-10 bg-[#F5F5F6]" style={{ top: '0px' }}>
                            <tr>
                              <th className="text-left py-3 px-6 text-sm bg-[#F5F5F6] text-[#666666] font-normal first:rounded-tl-lg last:rounded-tr-lg">
                                <div className="flex items-center gap-3">
                                  {group.name !== "已停用" && (
                                    <Checkbox 
                                      checked={isGroupFullySelected(group, groupIndex)}
                                      onCheckedChange={() => toggleGroupSelection(group, groupIndex)}
                                      className="bg-white data-[state=checked]:bg-[#0066FF] data-[state=checked]:border-[#0066FF]"
                                    />
                                  )}
                                  <span>表单</span>
                                </div>
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {group.forms.map((form, formIndex) => {
                              const formId = `${group.name}-${formIndex}`;
                              const isDisabledGroup = group.name === "已停用";
                              const isChecked = selectedForms.has(formId);
                              
                              return (
                                <tr key={formIndex} className="border-t border-gray-100 hover:bg-gray-50">
                                  <td className={`py-3 px-6 ${isDisabledGroup ? 'relative group/cell' : ''}`}>
                                    <div className="flex items-center gap-3">
                                      <Checkbox 
                                        checked={isChecked}
                                        disabled={isDisabledGroup}
                                        onCheckedChange={(checked) => {
                                          if (!isDisabledGroup && onFormSelect) {
                                            onFormSelect(formId, checked as boolean);
                                          }
                                        }}
                                        className={isDisabledGroup ? "cursor-not-allowed" : "bg-white data-[state=checked]:bg-[#0066FF] data-[state=checked]:border-[#0066FF]"}
                                      />
                                      <div className={`w-8 h-8 ${form.bgColor} rounded flex items-center justify-center flex-shrink-0`}>
                                        <FileText className={`h-4 w-4 ${form.iconColor}`} />
                                      </div>
                                      <span className={`text-sm ${isDisabledGroup ? "text-gray-400" : ""}`}>{form.name}</span>
                                    </div>
                                    {isDisabledGroup && (
                                      <div className="absolute left-6 bottom-full mb-2 hidden group-hover/cell:block bg-[#45484A] text-white text-xs px-2 py-1 rounded whitespace-nowrap z-50">
                                        无权限停用
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </>
                      )}
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
});

FormGroupsTable.displayName = 'FormGroupsTable';