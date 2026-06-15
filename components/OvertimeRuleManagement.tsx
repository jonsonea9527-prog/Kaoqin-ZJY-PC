import { ArrowLeft, Search, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';
import { AddOvertimeRuleSheet } from './attendance/groups/AddOvertimeRuleSheet';
import { EditOvertimeRuleSheet } from './EditOvertimeRuleSheet';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface OvertimeRuleManagementProps {
  onBack: () => void;
}

export function OvertimeRuleManagement({ onBack }: OvertimeRuleManagementProps) {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<string | null>(null);
  const [deletingRule, setDeletingRule] = useState<string | null>(null);

  const rules = [
    {
      name: '以审批为打卡',
      content: '工作日: 加班必须审批，以打卡为准，但不能超过审批单时长\n休息日: 加班必须审批，以打卡为准，但不能超过审批单时长\n节假日: 加班必须审批，加班时长以审批单为准',
      scope: '全公司（设置了其他加班规则的除外）',
      status: 'active'
    },
    {
      name: '测试黄',
      content: '工作日: 加班必须审批，以打卡为准，但不能超过审批单时长\n休息日: 加班必须审批，加班时长以审批单为准\n节假日: 加班必须审批，加班时长以审批单为准',
      scope: '办公室(南门)等勤组等16个考勤组',
      status: 'active'
    },
    {
      name: '加班规则1',
      content: '工作日: 加班必须审批，加班时长以审批单为准\n休息日: 加班必须审批，加班时长以审批单为准\n节假日: 加班必须审批，加班时长以审批单为准',
      scope: '未使用',
      status: 'inactive'
    },
    {
      name: '加班规则C',
      content: '工作日: 加班必须审批，加班时长以审批单为准\n休息日: 加班必须审批，加班时长以审批单为准\n节假日: 加班必须审批，加班时长以审批单为准',
      scope: '未使用',
      status: 'inactive'
    }
  ];

  return (
    <div className="p-6">
      {/* 标题区域 */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl">加班规则</h1>
        <a href="#" className="text-sm text-blue-600 border border-blue-200 bg-blue-50 px-2 py-0.5 rounded">
          查看规则说明
        </a>
      </div>

      {/* 操作栏 */}
      <div className="mb-6 flex items-center justify-between">
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setIsAddSheetOpen(true)}>+ 新增加班规则</Button>
        
        <div className="relative w-80">
          <input
            type="text"
            placeholder="请输入规则名称"
            className="w-full pl-3 pr-10 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* 表格 */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm text-gray-600">规则名称</th>
              <th className="px-6 py-3 text-left text-sm text-gray-600">规则内容</th>
              <th className="px-6 py-3 text-left text-sm text-gray-600">应用范围</th>
              <th className="px-6 py-3 text-left text-sm text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule, index) => (
              <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900">{rule.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600 whitespace-pre-line">{rule.content}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{rule.scope}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-3">
                    <button className="text-sm text-blue-600 hover:text-blue-700" onClick={() => setEditingRule(rule.name)}>编辑</button>
                    <button className="text-sm text-blue-600 hover:text-blue-700" onClick={() => setDeletingRule(rule.name)}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">共4页</div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 text-sm text-gray-400 hover:text-gray-600">
            {'<'}
          </button>
          <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded">
            1
          </button>
          <button className="px-3 py-1 text-sm text-gray-400 hover:text-gray-600">
            {'>'}
          </button>
        </div>
      </div>

      {/* 新增加班规则弹窗 */}
      <AddOvertimeRuleSheet isOpen={isAddSheetOpen} onClose={() => setIsAddSheetOpen(false)} />
      {/* 编辑加班规则弹窗 */}
      <EditOvertimeRuleSheet isOpen={editingRule !== null} onClose={() => setEditingRule(null)} ruleName={editingRule} />
      {/* 删除加班规则弹窗 */}
      <AlertDialog open={deletingRule !== null} onOpenChange={() => setDeletingRule(null)}>
        <AlertDialogContent className="max-w-md" aria-describedby="delete-overtime-rule-description">
          <AlertDialogHeader>
            <AlertDialogTitle>删除确认</AlertDialogTitle>
            <AlertDialogDescription className="sr-only" id="delete-overtime-rule-description">
              删除加班规则确认对话框
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
            <div className="flex-1">
              <p className="text-gray-900 text-sm">
                是否删除加班规则"{deletingRule}"
              </p>
            </div>
          </div>
          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel onClick={() => setDeletingRule(null)}>取消</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-blue-600 hover:bg-blue-700"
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
  );
}