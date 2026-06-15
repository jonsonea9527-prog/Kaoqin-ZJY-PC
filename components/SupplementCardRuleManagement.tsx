import { ArrowLeft, Search } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';

interface SupplementCardRuleManagementProps {
  onBack: () => void;
}

export function SupplementCardRuleManagement({ onBack }: SupplementCardRuleManagementProps) {
  const [selectedApprovalType, setSelectedApprovalType] = useState('supplement');
  
  const rules = [
    {
      name: '默认补卡规则',
      content: '不允许补卡',
      scope: '全公司（设置了其他补卡规则的除外）',
    },
    {
      name: '0821测试',
      content: '补卡次数：每个月可提交5次，每月的1日起算\n补卡时限：可申请最近31个自然日内的补卡\n补卡类型：缺卡、迟到、早退、正常',
      scope: '未使用',
    },
  ];

  return (
    <div className="p-6">
      {/* 标题区域 */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl">补卡规则</h1>
        <a href="#" className="text-sm text-blue-600 border border-blue-200 bg-blue-50 px-2 py-0.5 rounded">
          收藏规则
        </a>
      </div>

      {/* 操作栏 */}
      <div className="mb-6 flex items-center justify-between">
        <Button className="bg-blue-600 hover:bg-blue-700">+ 新增补卡规则</Button>
        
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
                    <button className="text-sm text-blue-600 hover:text-blue-700">编辑</button>
                    <button className="text-sm text-blue-600 hover:text-blue-700">删除</button>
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

      {/* 说明文字和单选框 */}
      <div className="mt-8 bg-gray-50 rounded-lg p-4">
        <div className="text-sm text-gray-700 mb-3">
          员工可以通过以下审批单提交补卡申请
        </div>
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="approvalType"
              value="supplement"
              checked={selectedApprovalType === 'supplement'}
              onChange={(e) => setSelectedApprovalType(e.target.value)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm text-gray-700">补卡</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="approvalType"
              value="supplement-test"
              checked={selectedApprovalType === 'supplement-test'}
              onChange={(e) => setSelectedApprovalType(e.target.value)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm text-gray-700">补卡（测试）</span>
          </label>
        </div>
      </div>
    </div>
  );
}
