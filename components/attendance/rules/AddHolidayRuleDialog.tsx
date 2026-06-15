import { X, HelpCircle, User } from 'lucide-react';
import { Button } from '../../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Input } from '../../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { useState } from 'react';

interface AddHolidayRuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddHolidayRuleDialog({ open, onOpenChange }: AddHolidayRuleDialogProps) {
  const [ruleName, setRuleName] = useState('');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[720px] p-0 gap-0" aria-describedby="add-holiday-rule-description">
        <DialogTitle className="sr-only">新增节假日规则</DialogTitle>
        <DialogDescription className="sr-only" id="add-holiday-rule-description">
          创建新的节假日规则并设置应用范围
        </DialogDescription>
        
        {/* 标题栏 */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-normal">新增节假日规则</h2>
          </div>
        </div>

        {/* 表单内容 */}
        <div className="px-6 py-6">
          {/* 规则名称 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-900 mb-2">
              <span className="text-red-500">*</span> 规则名称
            </label>
            <div className="relative">
              <Input
                placeholder="请输入"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                maxLength={50}
                className="pr-16 border-gray-200 focus:ring-2 focus:ring-blue-500"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                {ruleName.length}/50
              </span>
            </div>
          </div>

          {/* 应用范围 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-900 mb-2">应用范围</label>
            <div className="grid grid-cols-2 gap-3">
              <Select defaultValue="attendance-group">
                <SelectTrigger>
                  <SelectValue placeholder="考勤组" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="attendance-group">考勤组</SelectItem>
                  <SelectItem value="group1">考勤组1</SelectItem>
                  <SelectItem value="group2">考勤组2</SelectItem>
                </SelectContent>
              </Select>
              
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dept1">部门1</SelectItem>
                  <SelectItem value="dept2">部门2</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 负责人 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-900 mb-2">
              <span className="text-red-500">*</span> 负责人
              <HelpCircle className="inline-block w-4 h-4 ml-1 text-gray-400" />
            </label>
            <Select defaultValue="sunyuanxin">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sunyuanxin">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>孙宛馨</span>
                  </div>
                </SelectItem>
                <SelectItem value="person1">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>负责人1</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            取消
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            新增
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}