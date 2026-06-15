import { ArrowLeft, Search, Star, FileText, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';
import { AddBusinessTripRuleSheet } from './AddBusinessTripRuleSheet';
import { EditBusinessTripRuleSheet } from './EditBusinessTripRuleSheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';

interface BusinessTripRuleManagementProps {
  onBack: () => void;
}

export function BusinessTripRuleManagement({ onBack }: BusinessTripRuleManagementProps) {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState<any>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<any>(null);
  
  const rules = [
    {
      name: '外出出差默认规则',
      content: '外出、出差无需打卡',
      scope: '全公司（设置了其他规则的除外）',
    },
    {
      name: '0821',
      content: '外出、出差需打卡\n需以或到规避卡\n外出、出差打卡时间范围：开始前1小时30分内，结束后1小时30分钟',
      scope: '未使用',
    },
    {
      name: '规则3',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      name: '规则4',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      name: '规则5',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      name: '规则6',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      name: '规则7',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      name: '规则8',
      content: '测试规则内容',
      scope: '全公司',
    }
  ];

  const approvalTypes = [
    { label: '出差' },
    { label: '出差c' },
    { label: '出差0324' },
    { label: '外出' },
    { label: '外出C' },
  ];

  return (
    <div className="p-6">
      {/* 标题区域 */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl">外出、出差规则</h1>
        <a href="#" className="text-sm text-blue-600 border border-blue-200 bg-blue-50 px-2 py-0.5 rounded">
          收藏规则
        </a>
      </div>

      {/* 操作栏 */}
      <div className="mb-6 flex items-center justify-between">
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setIsAddSheetOpen(true)}>+ 新增外出、出差规则</Button>
        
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
              <th className="px-6 py-3 text-left text-sm text-gray-600">名称</th>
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
                    <button className="text-sm text-blue-600 hover:text-blue-700" onClick={() => {
                      setSelectedRule(rule);
                      setIsEditSheetOpen(true);
                    }}>编辑</button>
                    <button className="text-sm text-blue-600 hover:text-blue-700" onClick={() => {
                      setRuleToDelete(rule);
                      setIsDeleteDialogOpen(true);
                    }}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">共2项</div>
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

      {/* 说明文字 */}
      <div className="mt-8 bg-gray-50 rounded-lg p-4 mb-6">
        <div className="text-sm text-gray-700 mb-3">
          员工可以通过以下审批单提交外出、出差申请
        </div>
        <div className="flex flex-wrap gap-2">
          {approvalTypes.map((type, index) => (
            <div key={index} className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded text-sm text-gray-600">
              <FileText className="w-4 h-4 text-gray-500" />
              <span>{type.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 新增规则弹窗 */}
      <AddBusinessTripRuleSheet open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen} />
      {/* 编辑规则弹窗 */}
      <EditBusinessTripRuleSheet open={isEditSheetOpen} onOpenChange={setIsEditSheetOpen} rule={selectedRule} />
      {/* 删除规则弹窗 */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="sm:max-w-md" aria-describedby="delete-trip-rule-description">
          <AlertDialogHeader>
            <AlertDialogTitle>删除确认</AlertDialogTitle>
            <AlertDialogDescription className="sr-only" id="delete-trip-rule-description">
              删除外出/出差规则确认对话框
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <AlertCircle className="w-6 h-6 text-orange-500" />
            </div>
            <div className="flex-1">
              <p className="text-base text-gray-700">
                是否删除规则"{ruleToDelete?.name}"
              </p>
            </div>
          </div>
          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel onClick={() => setIsDeleteDialogOpen(false)}>取消</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                // 这里添加实际的删除逻辑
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