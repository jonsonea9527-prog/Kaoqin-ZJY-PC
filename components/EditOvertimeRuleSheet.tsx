import { X, User, ChevronDown, HelpCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Checkbox } from './ui/checkbox';
import { useState } from 'react';
import { toast } from 'sonner@2.0.3';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface EditOvertimeRuleSheetProps {
  isOpen: boolean;
  onClose: () => void;
  ruleName: string | null;
  onOpenMoreRules?: () => void;
}

export function EditOvertimeRuleSheet({ isOpen, onClose, ruleName: initialRuleName, onOpenMoreRules }: EditOvertimeRuleSheetProps) {
  const [activeTab, setActiveTab] = useState<'workday' | 'restday' | 'holiday'>('workday');
  const [ruleName, setRuleName] = useState(initialRuleName || '');
  
  // 工作日状态
  const [workdayAllowOvertime, setWorkdayAllowOvertime] = useState(true);
  const [workdayDeductRest, setWorkdayDeductRest] = useState(true);
  const [workdayCountAsLeaveOrPay, setWorkdayCountAsLeaveOrPay] = useState(true);
  
  // 休息日状态
  const [restdayAllowOvertime, setRestdayAllowOvertime] = useState(true);
  const [restdayDeductRest, setRestdayDeductRest] = useState(true);
  const [restdayCountAsLeaveOrPay, setRestdayCountAsLeaveOrPay] = useState(true);
  
  // 节假日状态
  const [holidayAllowOvertime, setHolidayAllowOvertime] = useState(true);
  const [holidayDeductRest, setHolidayDeductRest] = useState(true);
  const [holidayCountAsLeaveOrPay, setHolidayCountAsLeaveOrPay] = useState(true);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-[560px] p-0 flex flex-col sm:max-w-[560px]">
        <SheetHeader className="px-6 py-4 border-b border-gray-200">
          <SheetTitle>编辑加班规则</SheetTitle>
          <SheetDescription className="sr-only">编辑现有的加班规则</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* 规则名称 */}
          <div className="mb-6">
            <label className="block text-sm text-gray-900 mb-2">
              <span className="text-red-500">*</span> 规则名称
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="请输入"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                maxLength={20}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
              />
              <span className="absolute right-3 top-2 text-xs text-gray-400">
                {ruleName.length}/20
              </span>
            </div>
          </div>

          {/* Tab 切换 */}
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'workday' | 'restday' | 'holiday')} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="workday">工作日</TabsTrigger>
              <TabsTrigger value="restday">休息日</TabsTrigger>
              <TabsTrigger value="holiday">节假日</TabsTrigger>
            </TabsList>

            {/* 工作日 Tab */}
            <TabsContent value="workday" className="space-y-6 mt-0">
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">允许加班</span>
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </div>
                  <Switch checked={workdayAllowOvertime} onCheckedChange={setWorkdayAllowOvertime} />
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">扣除休息时间</span>
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </div>
                  <Switch checked={workdayDeductRest} onCheckedChange={setWorkdayDeductRest} />
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">计为调休/加班费</span>
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </div>
                  <Switch checked={workdayCountAsLeaveOrPay} onCheckedChange={setWorkdayCountAsLeaveOrPay} />
                </div>
                <div className="space-y-3">
                  <label className="text-sm text-gray-900">加班时长计算方式</label>
                  <Select defaultValue="actual">
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="actual">按实际加班时长</SelectItem>
                      <SelectItem value="fixed">按固定时长</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <label className="text-sm text-gray-900">加班申请</label>
                  <Select defaultValue="before">
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="before">需要提前申请</SelectItem>
                      <SelectItem value="after">可以事后补申请</SelectItem>
                      <SelectItem value="none">不需要申请</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            {/* 休息日 Tab */}
            <TabsContent value="restday" className="space-y-6 mt-0">
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">允许加班</span>
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </div>
                  <Switch checked={restdayAllowOvertime} onCheckedChange={setRestdayAllowOvertime} />
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">扣除休息时间</span>
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </div>
                  <Switch checked={restdayDeductRest} onCheckedChange={setRestdayDeductRest} />
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">计为调休/加班费</span>
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </div>
                  <Switch checked={restdayCountAsLeaveOrPay} onCheckedChange={setRestdayCountAsLeaveOrPay} />
                </div>
              </div>
            </TabsContent>

            {/* 节假日 Tab */}
            <TabsContent value="holiday" className="space-y-6 mt-0">
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">允许加班</span>
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </div>
                  <Switch checked={holidayAllowOvertime} onCheckedChange={setHolidayAllowOvertime} />
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">扣除休息时间</span>
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </div>
                  <Switch checked={holidayDeductRest} onCheckedChange={setHolidayDeductRest} />
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">计为调休/加班费</span>
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </div>
                  <Switch checked={holidayCountAsLeaveOrPay} onCheckedChange={setHolidayCountAsLeaveOrPay} />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* 更多设置 */}
          {onOpenMoreRules && (
            <div className="mt-6">
              <Button variant="outline" onClick={onOpenMoreRules} className="w-full border-gray-300 text-gray-700 hover:bg-gray-50">
                更多规则设置
              </Button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
          <div className="flex items-center justify-end gap-3">
            <Button variant="outline" onClick={onClose} className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50">
              取消
            </Button>
            <Button
              onClick={() => {
                if (!ruleName.trim()) {
                  toast.error('请输入规则名称');
                  return;
                }
                toast.success('加班规则更新成功');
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
