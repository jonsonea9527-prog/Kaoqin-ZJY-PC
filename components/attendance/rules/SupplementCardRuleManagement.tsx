import { ChevronLeft, Search, Clock, AlertCircle } from 'lucide-react';
import { Button } from '../../ui/button';
import { useState } from 'react';
import { AddSupplementCardRuleSheet, SupplementCardRuleData } from '../groups/AddSupplementCardRuleSheet';
import { EditSupplementCardRuleSheet } from './EditSupplementCardRuleSheet';
import { StandardTable } from '../../shared/StandardTable';
import { DeleteConfirmationDialog } from '../../ui/delete-confirmation-dialog';
import videoButtonImg from "/assets/video-help-badge.png";
import { QuickApprovalEntry } from '../shared/QuickApprovalEntry';

interface SupplementCardRuleManagementProps {
  onBack: () => void;
}

export function SupplementCardRuleManagement({ onBack }: SupplementCardRuleManagementProps) {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<SupplementCardRuleData | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<number | null>(null);
  const [ruleNameToDelete, setRuleNameToDelete] = useState<string>('');

  // 将 rules 改为状态
  const [rules, setRules] = useState<SupplementCardRuleData[]>([
    {
      id: 1,
      name: '默认补卡规则',
      content: '不允许补卡',
      scope: '全公司（设置了其他补卡规则的除外）',
      allowSupplement: false,
      monthlyCount: '5',
      resetDay: '1日',
      dailyLimit: '不限制',
      timeLimit: '31',
      timeLimitType: '自然日',
      missingCard: true,
      late: true,
      earlyLeave: true,
      normal: true,
      selectedAttendanceGroups: [],
      selectedPersons: []
    },
    {
      id: 2,
      name: '0821测试',
      content: '补卡次数：每个月可提交5次，每月的1日起算\n补卡时限：可申请最近31个自然日内的补卡\n补卡类型：缺卡、迟到、早退、正常',
      scope: '未使用',
      allowSupplement: true,
      monthlyCount: '5',
      resetDay: '1日',
      dailyLimit: '不限制',
      timeLimit: '31',
      timeLimitType: '自然日',
      missingCard: true,
      late: true,
      earlyLeave: true,
      normal: true,
      selectedAttendanceGroups: [],
      selectedPersons: []
    },
    {
      id: 3,
      name: '销售部门补卡规则',
      content: '补卡次数：每个月可提交3次，每月的1日起算\n补卡时限：可申请最近15个自然日内的补卡\n补卡类型：缺卡、迟到、早退',
      scope: '销售部（共12人）',
      allowSupplement: true,
      monthlyCount: '3',
      resetDay: '1日',
      dailyLimit: '不限制',
      timeLimit: '15',
      timeLimitType: '自然日',
      missingCard: true,
      late: true,
      earlyLeave: true,
      normal: false,
      selectedAttendanceGroups: [],
      selectedPersons: []
    },
  ]);

  // 补卡专用审批按钮配置
  const supplementCardButtons = [
    {
      id: 0,
      label: '补卡',
      icon: <Clock className="w-4 h-4 mr-1.5 text-gray-500" style={{ flexShrink: 0 }} />
    },
    {
      id: 1,
      label: '补卡（测试）',
      icon: <Clock className="w-4 h-4 mr-1.5 text-gray-500" style={{ flexShrink: 0 }} />
    }
  ];

  // 生成规则内容描述的辅助函数
  const generateRuleContent = (data: Omit<SupplementCardRuleData, 'id'>) => {
    if (!data.allowSupplement) {
      return '不允许补卡';
    }
    
    const types: string[] = [];
    if (data.missingCard) types.push('缺卡');
    if (data.late) types.push('迟到');
    if (data.earlyLeave) types.push('早退');
    if (data.normal) types.push('正常');
    
    return `补卡次数：每个月可提交${data.monthlyCount}次，每月的${data.resetDay}起算\n补卡时限：可申请最近${data.timeLimit}个${data.timeLimitType}内的补卡\n补卡类型：${types.join('、')}`;
  };

  // 生成应用范围描述的辅助函数
  const generateScopeDescription = (data: Omit<SupplementCardRuleData, 'id'>) => {
    if (data.selectedAttendanceGroups.length === 0) {
      return '未使用';
    } else if (data.selectedAttendanceGroups.length === 1) {
      return data.selectedAttendanceGroups[0].name;
    } else {
      return `${data.selectedAttendanceGroups.length}个考勤组`;
    }
  };

  // 处理新增保存
  const handleAddSave = (data: Omit<SupplementCardRuleData, 'id'>) => {
    const newId = Math.max(...rules.map(r => r.id || 0), 0) + 1;
    const newRule: SupplementCardRuleData = {
      ...data,
      id: newId,
      content: generateRuleContent(data),
      scope: generateScopeDescription(data)
    };
    // 添加到数组开头
    setRules([newRule, ...rules]);
  };

  // 处理编辑保存
  const handleEditSave = (data: Omit<SupplementCardRuleData, 'id'>) => {
    if (editingRule && editingRule.id) {
      const updatedRule: SupplementCardRuleData = {
        ...data,
        id: editingRule.id,
        content: generateRuleContent(data),
        scope: generateScopeDescription(data)
      };
      setRules(rules.map(rule => rule.id === editingRule.id ? updatedRule : rule));
    }
  };

  // 定义表格列配置
  const columns = [
    {
      key: 'name',
      title: '规则名称',
      width: '180px',
    },
    {
      key: 'content',
      title: '规则内容',
      width: 'auto',
      render: (value: string) => (
        <span className="text-sm whitespace-pre-line">{value}</span>
      ),
    },
    {
      key: 'scope',
      title: '应用范围',
      width: '280px',
      render: (value: string) => (
        <span className={`text-sm ${value === '未使用' ? 'text-muted-foreground' : ''}`}>{value}</span>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: '132px',
      align: 'left' as const,
      render: (_: any, row: any) => (
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={() => handleEdit(row)}
            className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
            style={{ color: '#1890FF' }}
          >
            编辑
          </Button>
          <Button
            variant="ghost"
            onClick={() => handleDelete(row.name, row.id)}
            className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
            style={{ color: '#1890FF' }}
          >
            删除
          </Button>
        </div>
      ),
    },
  ];

  const handleEdit = (rule: SupplementCardRuleData) => {
    setEditingRule(rule);
    setIsEditSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsAddSheetOpen(false);
    setIsEditSheetOpen(false);
    setEditingRule(null);
  };

  const handleDelete = (ruleName: string, ruleId: number) => {
    setRuleToDelete(ruleId);
    setRuleNameToDelete(ruleName);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    // 这里可以添加删除规则的逻辑
    if (ruleToDelete !== null) {
      setRules(rules.filter(rule => rule.id !== ruleToDelete));
    }
    setDeleteDialogOpen(false);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题区域 - 标准标题栏 */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '20px', paddingRight: '24px', gap: '4px' }}>
        <button onClick={onBack} className="rounded p-1 cursor-pointer">
          <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>补卡规则</h1>
        <img 
          src={videoButtonImg}
          alt="视频说明"
          className="cursor-pointer"
          style={{ width: '58px', height: '16px', objectFit: 'cover' }}
          onClick={() => window.open('https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L7e3RmQ6NlegQJ2GaP', '_blank')}
        />
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-y-auto">
        {/* 操作栏 - 页面标准一规范 */}
        <div className="px-6 flex items-center justify-between" style={{ marginTop: '20px', marginBottom: '13px', height: '32px' }}>
          <Button 
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-[4px]" 
            style={{ width: '138px', height: '32px' }}
            onClick={() => setIsAddSheetOpen(true)}
          >
            + 新增补卡规则
          </Button>
          
          <div className="relative w-80">
            <input
              type="text"
              placeholder="请输入规则名称"
              className="w-full pl-3 pr-10 border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary h-8"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* 表格 */}
        <div className="mb-4 px-6">
          <StandardTable
            columns={columns}
            data={rules}
            rowKey="id"
            emptyText="暂无补卡规则，请点击上方按钮新增"
          />
        </div>

        {/* 分页 */}
        <div className="py-4 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-sm text-foreground">共3项</div>
          </div>
          <div className="flex items-center gap-1">
            <button className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted rounded">
              &lt;
            </button>
            <button className="w-8 h-8 flex items-center justify-center bg-primary text-primary-foreground rounded">
              1
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted rounded">
              &gt;
            </button>
          </div>
        </div>

        {/* 快速审批入口 - 标准化设计 */}
        <QuickApprovalEntry 
          title="员工可以通过以下审批单提交补卡申请"
          buttons={supplementCardButtons}
        />
      </div>

      {/* 新增补卡规则弹窗 */}
      <AddSupplementCardRuleSheet 
        open={isAddSheetOpen}
        onOpenChange={setIsAddSheetOpen}
        onSave={handleAddSave}
      />
      
      {/* 编辑补卡规则弹窗 */}
      <EditSupplementCardRuleSheet 
        open={isEditSheetOpen}
        onOpenChange={setIsEditSheetOpen}
        rule={editingRule}
        onSave={handleEditSave}
      />

      {/* 删除规则确认弹窗 */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="是否删除补卡规则"
        itemName={ruleNameToDelete}
        onConfirm={confirmDelete}
      />
    </div>
  );
}