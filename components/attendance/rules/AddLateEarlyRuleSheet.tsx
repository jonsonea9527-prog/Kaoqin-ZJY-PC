import { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { Button } from '../../ui/button';
import { Switch } from '../../ui/switch';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../ui/select';

interface AddLateEarlyRuleSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddLateEarlyRuleSheet({ isOpen, onClose }: AddLateEarlyRuleSheetProps) {
  const [ruleName, setRuleName] = useState('');
  const [lateThreshold, setLateThreshold] = useState('5');
  const [earlyThreshold, setEarlyThreshold] = useState('5');
  const [penaltyType, setPenaltyType] = useState('deduct');
  const [enableLateRule, setEnableLateRule] = useState(true);
  const [enableEarlyRule, setEnableEarlyRule] = useState(true);
  const [description, setDescription] = useState('');

  const handleSave = () => {
    if (!ruleName.trim()) {
      toast.error('请输入规则名称');
      return;
    }
    toast.success('迟到早退规则创建成功');
    // 重置表单
    setRuleName('');
    setDescription('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* 背景遮罩 */}
      <div className="fixed inset-0 bg-black/20 z-[100]" onClick={onClose} />
      
      {/* 侧边抽屉 */}
      <div className="fixed right-0 top-0 bottom-0 w-[560px] bg-background shadow-xl z-[101] flex flex-col">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-lg">新增迟到早退规则</h2>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* 规则名称 */}
          <div className="mb-6">
            <label className="block text-sm text-foreground mb-2">
              <span className="text-destructive">*</span> 规则名称
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="请输入规则名称"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                maxLength={20}
                className="w-full px-3 py-2 border border-input rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-background"
              />
              <span className="absolute right-3 top-2 text-xs text-muted-foreground">
                {ruleName.length}/20
              </span>
            </div>
          </div>

          <div className="space-y-6">
            {/* 启用迟到规则 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-foreground">启用迟到规则</span>
                  <HelpCircle className="w-4 h-4 text-muted-foreground" />
                </div>
                <Switch
                  checked={enableLateRule}
                  onCheckedChange={setEnableLateRule}
                />
              </div>

              {/* 迟到阈值 */}
              {enableLateRule && (
                <div className="space-y-3 pl-4">
                  <label className="text-sm text-foreground flex items-center gap-2">
                    迟到阈值（分钟）
                    <HelpCircle className="w-4 h-4 text-muted-foreground" />
                  </label>
                  <Select value={lateThreshold} onValueChange={setLateThreshold}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1分钟</SelectItem>
                      <SelectItem value="5">5分钟</SelectItem>
                      <SelectItem value="10">10分钟</SelectItem>
                      <SelectItem value="15">15分钟</SelectItem>
                      <SelectItem value="30">30分钟</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    超过上班时间{lateThreshold}分钟将被记为迟到
                  </p>
                </div>
              )}
            </div>

            {/* 启用早退规则 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-foreground">启用早退规则</span>
                  <HelpCircle className="w-4 h-4 text-muted-foreground" />
                </div>
                <Switch
                  checked={enableEarlyRule}
                  onCheckedChange={setEnableEarlyRule}
                />
              </div>

              {/* 早退阈值 */}
              {enableEarlyRule && (
                <div className="space-y-3 pl-4">
                  <label className="text-sm text-foreground flex items-center gap-2">
                    早退阈值（分钟）
                    <HelpCircle className="w-4 h-4 text-muted-foreground" />
                  </label>
                  <Select value={earlyThreshold} onValueChange={setEarlyThreshold}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1分钟</SelectItem>
                      <SelectItem value="5">5分钟</SelectItem>
                      <SelectItem value="10">10分钟</SelectItem>
                      <SelectItem value="15">15分钟</SelectItem>
                      <SelectItem value="30">30分钟</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    提前下班{earlyThreshold}分钟以上将被记为早退
                  </p>
                </div>
              )}
            </div>

            {/* 处罚方式 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                处罚方式
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <Select value={penaltyType} onValueChange={setPenaltyType}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="deduct">按分钟扣款</SelectItem>
                  <SelectItem value="warning">警告</SelectItem>
                  <SelectItem value="absence-half">记为旷工半天</SelectItem>
                  <SelectItem value="absence-full">记为旷工全天</SelectItem>
                  <SelectItem value="none">不处罚</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {penaltyType === 'deduct' && '每迟到/早退1分钟扣除相应工资'}
                {penaltyType === 'warning' && '仅发出警告通知，不扣除工资'}
                {penaltyType === 'absence-half' && '计入考勤异常，按旷工半天处理'}
                {penaltyType === 'absence-full' && '计入考勤异常，按旷工全天处理'}
                {penaltyType === 'none' && '仅记录迟到/早退时间，不进行处罚'}
              </p>
            </div>

            {/* 应用范围 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                应用范围
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <Select defaultValue="all">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全公司</SelectItem>
                  <SelectItem value="dept">指定部门</SelectItem>
                  <SelectItem value="group">指定考勤组</SelectItem>
                  <SelectItem value="person">指定人员</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 备注说明 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground">规则说明（选填）</label>
              <textarea
                placeholder="请输入规则说明，如特殊情况、例外条款等"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none bg-background"
              />
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex-shrink-0 border-t border-border px-6 py-4 bg-background">
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="px-5 py-2"
            >
              取消
            </Button>
            <Button
              onClick={handleSave}
              className="px-5 py-2 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              确定
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
