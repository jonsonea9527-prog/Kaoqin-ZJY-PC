import { ChevronLeft, Search } from 'lucide-react';
import { Button } from '../../ui/button';
import { useState } from 'react';
import { AddHolidayRuleSheet } from './AddHolidayRuleSheet';
import { StandardTable } from '../../shared/StandardTable';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../ui/alert-dialog';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface HolidayRuleManagementProps {
  onBack: () => void;
}

// 规则数据类型
export interface HolidayRule {
  id: number;
  name: string;
  type: string;
  year: string;
  ruleLines: Array<{
    id: string;
    type: string;
    startDate: string;
    endDate: string;
  }>;
  scope: string;
  scopeType: 'attendanceGroup' | 'persons';
  attendanceGroups?: Array<{ id: string; name: string; }>;
  persons?: Array<{ id: string; name: string; avatar: string; avatarColor: string; }>;
}

export function HolidayRuleManagement({ onBack }: HolidayRuleManagementProps) {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<HolidayRule | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<{ id: number; name: string } | null>(null);

  // 规则数据状态管理
  const [rules, setRules] = useState<HolidayRule[]>([
    {
      id: 1,
      name: '测试1',
      type: '专用节日',
      year: '2025',
      ruleLines: [
        { id: '1', type: '休息日', startDate: '2025-09-19', endDate: '2025-09-19' }
      ],
      scope: '办公室计部门考勤组',
      scopeType: 'attendanceGroup',
      attendanceGroups: [{ id: '1', name: '办公室计部门考勤组' }],
    },
    {
      id: 2,
      name: '优秀书规则',
      type: '休秀节',
      year: '2025',
      ruleLines: [
        { id: '2', type: '节假日', startDate: '2025-10-01', endDate: '2025-10-17' },
        { id: '3', type: '节假日', startDate: '2025-08-19', endDate: '2025-08-21' }
      ],
      scope: '办公室计部门考勤组',
      scopeType: 'attendanceGroup',
      attendanceGroups: [{ id: '1', name: '办公室计部门考勤组' }],
    },
  ]);

  // 格式化规则内容显示
  const formatRuleContent = (ruleLines: HolidayRule['ruleLines']) => {
    return ruleLines.map(line => `${line.type}:${line.startDate} - ${line.endDate}`).join('\n');
  };

  // 定义表格列配置
  const columns = [
    {
      key: 'name',
      title: '名称',
      width: '15%',
    },
    {
      key: 'type',
      title: '类型',
      width: '15%',
    },
    {
      key: 'content',
      title: '规则内容',
      width: '35%',
      render: (_: any, row: HolidayRule) => (
        <span className="text-sm whitespace-pre-line">{formatRuleContent(row.ruleLines)}</span>
      ),
    },
    {
      key: 'scope',
      title: '应用范围',
      width: '20%',
    },
    {
      key: 'actions',
      title: '操作',
      width: '15%',
      align: 'left' as const,
      render: (_: any, row: HolidayRule) => (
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
            onClick={() => handleDelete(row)}
            className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
            style={{ color: '#1890FF' }}
          >
            删除
          </Button>
        </div>
      ),
    },
  ];

  // 处理保存（新增或编辑）
  const handleSave = (ruleData: Omit<HolidayRule, 'id'>) => {
    if (editingRule) {
      // 编辑模式：更新现有规则
      setRules(prevRules =>
        prevRules.map(rule =>
          rule.id === editingRule.id
            ? { ...ruleData, id: editingRule.id }
            : rule
        )
      );
      toast.success('规则更新成功');
    } else {
      // 新增模式：添加新规则到列表顶部
      const newRule: HolidayRule = {
        ...ruleData,
        id: Date.now(), // 使用时间戳作为临时ID
      };
      setRules(prevRules => [newRule, ...prevRules]);
      toast.success('规则添加成功');
    }
    
    // 关闭侧边栏并清空编辑状态
    setIsAddSheetOpen(false);
    setEditingRule(null);
  };

  const handleEdit = (rule: HolidayRule) => {
    setEditingRule(rule);
    setIsAddSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsAddSheetOpen(false);
    setEditingRule(null);
  };

  const handleDelete = (rule: HolidayRule) => {
    setRuleToDelete({ id: rule.id, name: rule.name });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (ruleToDelete) {
      setRules(prevRules => prevRules.filter(rule => rule.id !== ruleToDelete.id));
      toast.success('规则删除成功');
    }
    setDeleteDialogOpen(false);
    setRuleToDelete(null);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题区域 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-3 flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="rounded p-1 cursor-pointer">
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>节假日规则</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 筛选栏 - 距标题栏20px，高度32px */}
        <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '20px' }}>
          <div className="flex items-center justify-between h-[32px]">
            <Button 
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-[4px]"
              onClick={() => setIsAddSheetOpen(true)}
            >
              + 新增自定义节假日规则
            </Button>
            
            <div className="relative w-80">
              <input
                type="text"
                placeholder="请输入规则名称"
                className="w-full pl-3 pr-10 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
          </div>

          {/* 表格区域 - 距筛选栏13px */}
          <div style={{ paddingTop: '13px', paddingBottom: '24px' }}>
            <StandardTable
              columns={columns}
              data={rules}
              rowKey="id"
              emptyText="暂无节假日规则，请点击上方按钮新增"
            />

            {/* 分页 */}
            <div className="flex items-center justify-between pt-4">
              <div className="text-sm text-muted-foreground">共2项</div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1 text-sm text-muted-foreground hover:text-foreground">
                  &lt;
                </button>
                <button className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded">
                  1
                </button>
                <button className="px-3 py-1 text-sm text-muted-foreground hover:text-foreground">
                  &gt;
                </button>
              </div>
            </div>
          </div>
        </div>

          {/* 新增节假日规则弹窗 */}
          <AddHolidayRuleSheet 
            open={isAddSheetOpen}
            onOpenChange={setIsAddSheetOpen}
            onSave={handleSave}
            rule={editingRule}
          />
          
          {/* 删除规则确认弹窗 */}
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent className="sm:max-w-md" aria-describedby="delete-holiday-rule-description">
              <AlertDialogHeader>
                <AlertDialogTitle className="sr-only">删除确认</AlertDialogTitle>
              </AlertDialogHeader>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <AlertCircle className="w-6 h-6 text-orange-500" />
                </div>
                <div className="flex-1">
                  <AlertDialogDescription className="text-base text-foreground" id="delete-holiday-rule-description">
                    是否删除节假日规则"{ruleToDelete?.name}"？
                  </AlertDialogDescription>
                </div>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>取消</AlertDialogCancel>
                <AlertDialogAction 
                  className="bg-primary hover:bg-primary/90"
                  onClick={confirmDelete}
                >
                  确定
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
      </div>
    </div>
  );
}