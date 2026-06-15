import { ChevronLeft, Search, Star, AlertCircle, Play } from 'lucide-react';
import { Button } from '../../ui/button';
import { useState } from 'react';
import { AddOvertimeRuleSheet } from '../groups/AddOvertimeRuleSheet';
import { MoreRulesSheet } from './MoreRulesSheet';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../../ui/dialog';
import { StandardTable } from '../../shared/StandardTable';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../ui/alert-dialog';
import { OvertimeRuleVideoExplanation } from './OvertimeRuleVideoExplanation';
import videoButtonImg from "/assets/video-help-badge.png";
import { QuickApprovalEntry } from '../shared/QuickApprovalEntry';

interface OvertimeRuleManagementProps {
  onBack: () => void;
}

export function OvertimeRuleManagement({ onBack }: OvertimeRuleManagementProps) {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<any>(null);
  const [deletingRule, setDeletingRule] = useState<string | null>(null);
  const [showVideoPage, setShowVideoPage] = useState(false);
  const [isMoreRulesOpen, setIsMoreRulesOpen] = useState(false);

  const rules = [
    {
      id: 1,
      name: '以审批为打卡',
      content: '工作日: 加班必须审批，以打卡为准，但不能超过审批单时长\n休息日: 加班必须审批，以打卡为准，但不能超过审批单时长\n节假日: 加班必须审批，加班时长以审批单为准',
      scope: '全公司（设置了其他加班规则的除外）',
      status: 'active'
    },
    {
      id: 2,
      name: '测试黄',
      content: '工作日: 加班必须审批，以打卡为准，但不能超过审批单时长\n休息日: 加班必须审批，加班时长以审批单为准\n节假日: 加班必须审批，加班时长以审批单为准',
      scope: '办公室(南门)等勤组等16个考勤组',
      status: 'active'
    },
    {
      id: 3,
      name: '加班规则1',
      content: '工作日: 加班必须审批，加班时长以审批单为准\n休息日: 加班必须审批，加班时长以审批单为准\n节假日: 加班必须审批，加班时长以审批单为准',
      scope: '未使用',
      status: 'inactive'
    },
    {
      id: 4,
      name: '加班规则C',
      content: '工作日: 加班必须审批，加班时长以审批单为准\n休息日: 加班必须审批，加班时长以审批单为准\n节假日: 加班必须审批，加班时长以审批单为准',
      scope: '未使用',
      status: 'inactive'
    }
  ];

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
            onClick={() => setEditingRule(row)}
            className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
            style={{ color: '#1890FF' }}
          >
            编辑
          </Button>
          <Button
            variant="ghost"
            onClick={() => setDeletingRule(row.name)}
            className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
            style={{ color: '#1890FF' }}
          >
            删除
          </Button>
        </div>
      ),
    },
  ];

  // 如果显示视频页面，渲染视频页面组件
  if (showVideoPage) {
    return <OvertimeRuleVideoExplanation onBack={() => setShowVideoPage(false)} />;
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题区域 */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '20px', paddingRight: '24px', gap: '4px' }}>
        <button onClick={onBack} className="rounded p-1 cursor-pointer">
          <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>加班规则</h1>
        <img 
          src={videoButtonImg}
          alt="视频说明"
          className="cursor-pointer"
          style={{ width: '58px', height: '16px', objectFit: 'cover' }}
          onClick={() => window.open('https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L7e3RmQ63ED5K8PGaP', '_blank')}
        />
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-y-auto">
        {/* 操作栏 */}
        <div className="px-6 flex items-center justify-between" style={{ marginTop: '20px', marginBottom: '13px', height: '32px' }}>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-[4px]" style={{ width: '138px', height: '32px' }} onClick={() => setIsAddSheetOpen(true)}>+ 新增加班规则</Button>
          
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
            emptyText="暂无加班规则，请点击上方按钮新增"
          />
        </div>

        {/* 分页 */}
        <div className="py-4 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-sm text-foreground">共4项</div>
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

        {/* 快速审批入口 */}
        <QuickApprovalEntry />

        {/* 新增加班规则弹窗 */}
        <AddOvertimeRuleSheet 
          isOpen={isAddSheetOpen} 
          onClose={() => setIsAddSheetOpen(false)}
          onOpenMoreRules={() => setIsMoreRulesOpen(true)}
        />
        
        {/* 编辑加班规则弹窗 - 使用同一个组件 */}
        <AddOvertimeRuleSheet 
          isOpen={editingRule !== null} 
          onClose={() => setEditingRule(null)}
          onOpenMoreRules={() => setIsMoreRulesOpen(true)}
          editData={editingRule ? {
            ruleKey: editingRule.id.toString(),
            ruleName: editingRule.name,
            workdayCalcMethod: '以审批为准',
            restdayCalcMethod: '以审批为准',
            holidayCalcMethod: '以审批为准'
          } : undefined}
        />
        
        {/* 更多规则设置弹窗 */}
        <MoreRulesSheet isOpen={isMoreRulesOpen} onClose={() => setIsMoreRulesOpen(false)} />
        
        {/* 删除加班规则弹窗 */}
        <AlertDialog open={deletingRule !== null} onOpenChange={() => setDeletingRule(null)}>
          <AlertDialogContent className="max-w-md" aria-describedby="delete-overtime-rule-dialog-description">
            <AlertDialogHeader>
              <AlertDialogTitle className="sr-only">删除确认</AlertDialogTitle>
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                <div className="flex-1">
                  <AlertDialogDescription id="delete-overtime-rule-dialog-description" className="text-foreground text-sm">
                    是否删除加班规则"{deletingRule}"
                  </AlertDialogDescription>
                </div>
              </div>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-6">
              <AlertDialogCancel onClick={() => setDeletingRule(null)}>取消</AlertDialogCancel>
              <AlertDialogAction 
                className="bg-primary hover:bg-primary/90"
                onClick={() => {
                  // 这里可以添加实际的删除逻辑
                  setDeletingRule(null);
                }}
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