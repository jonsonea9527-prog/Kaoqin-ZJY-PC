import { X, HelpCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { useState } from 'react';

interface EditBusinessTripRuleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rule?: {
    name: string;
    content: string;
    scope: string;
  };
}

export function EditBusinessTripRuleSheet({ open, onOpenChange, rule }: EditBusinessTripRuleSheetProps) {
  const [ruleName, setRuleName] = useState(rule?.name || '');
  const [needCheckIn, setNeedCheckIn] = useState(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[500px] p-0 flex flex-col">
        {/* 标题栏 */}
        <SheetHeader className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <SheetTitle>编辑外出、出差规则</SheetTitle>
            <button
              onClick={() => onOpenChange(false)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </SheetHeader>

        {/* 表单内容 */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* 规则名称 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-700 mb-2">
              <span className="text-red-500">* </span>
              规则名称
            </label>
            <div className="relative">
              <Input
                placeholder="请输入"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                maxLength={30}
                className="pr-16"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                {ruleName.length}/30
              </span>
            </div>
          </div>

          {/* 应用范围 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-700 mb-2">应用范围</label>
            <Select defaultValue="all">
              <SelectTrigger>
                <SelectValue placeholder="全公司" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全公司</SelectItem>
                <SelectItem value="group1">考勤组1</SelectItem>
                <SelectItem value="group2">考勤组2</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 负责人 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-700 mb-2">
              <span className="text-red-500">* </span>
              负责人
              <HelpCircle className="inline-block w-4 h-4 ml-1 text-gray-400" />
            </label>
            <Select defaultValue="suncheng">
              <SelectTrigger>
                <SelectValue placeholder="孙成" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="suncheng">孙成</SelectItem>
                <SelectItem value="person1">负责人1</SelectItem>
                <SelectItem value="person2">负责人2</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 外出、出差需打卡 */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">
                外出、出差需打卡
                <HelpCircle className="inline-block w-4 h-4 ml-1 text-gray-400" />
              </label>
              <Switch
                checked={needCheckIn}
                onCheckedChange={setNeedCheckIn}
              />
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            取消
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            保存
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
