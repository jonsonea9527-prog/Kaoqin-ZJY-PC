import { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from './ui/sheet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface MoreRulesSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MoreRulesSheet({ isOpen, onClose }: MoreRulesSheetProps) {
  const [syncToDingTalk, setSyncToDingTalk] = useState(false);
  const [autoCalculateWorkHours, setAutoCalculateWorkHours] = useState(true);
  const [allowFlexibleTime, setAllowFlexibleTime] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-[560px] p-0 flex flex-col sm:max-w-[560px]">
        <SheetHeader className="px-6 py-4 border-b border-gray-200">
          <SheetTitle>更多规则</SheetTitle>
          <SheetDescription className="sr-only">配置更多考勤规则</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="space-y-4">
            {/* 同步到钉钉 */}
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-900">同步考勤数据到钉钉</span>
                <HelpCircle className="w-4 h-4 text-gray-400" />
              </div>
              <Switch
                checked={syncToDingTalk}
                onCheckedChange={setSyncToDingTalk}
              />
            </div>

            {/* 自动计算工时 */}
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-900">自动计算工时</span>
                <HelpCircle className="w-4 h-4 text-gray-400" />
              </div>
              <Switch
                checked={autoCalculateWorkHours}
                onCheckedChange={setAutoCalculateWorkHours}
              />
            </div>

            {/* 允许弹性时间 */}
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-900">允许弹性打卡时间</span>
                <HelpCircle className="w-4 h-4 text-gray-400" />
              </div>
              <Switch
                checked={allowFlexibleTime}
                onCheckedChange={setAllowFlexibleTime}
              />
            </div>

            {/* 迟到早退规则 */}
            <div className="space-y-3">
              <label className="text-sm text-gray-900 flex items-center gap-2">
                迟到早退规则
                <HelpCircle className="w-4 h-4 text-gray-400" />
              </label>
              <Select defaultValue="strict">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="strict">严格模式</SelectItem>
                  <SelectItem value="normal">普通模式</SelectItem>
                  <SelectItem value="flexible">弹性模式</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 缺卡处理 */}
            <div className="space-y-3">
              <label className="text-sm text-gray-900 flex items-center gap-2">
                缺卡处理方式
                <HelpCircle className="w-4 h-4 text-gray-400" />
              </label>
              <Select defaultValue="abnormal">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="abnormal">标记为异常</SelectItem>
                  <SelectItem value="absent">标记为缺勤</SelectItem>
                  <SelectItem value="ignore">忽略</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            >
              取消
            </Button>
            <Button
              onClick={() => {
                onClose();
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
            >
              确定
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
