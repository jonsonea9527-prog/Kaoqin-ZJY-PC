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

interface AddShiftChangeRuleSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddShiftChangeRuleSheet({ isOpen, onClose }: AddShiftChangeRuleSheetProps) {
  const [ruleName, setRuleName] = useState('');
  const [requireApproval, setRequireApproval] = useState(true);
  const [advanceNotice, setAdvanceNotice] = useState('1');
  const [maxTimesPerMonth, setMaxTimesPerMonth] = useState('3');
  const [requireBothAgree, setRequireBothAgree] = useState(true);
  const [allowCrossMonth, setAllowCrossMonth] = useState(false);
  const [description, setDescription] = useState('');

  const handleSave = () => {
    if (!ruleName.trim()) {
      toast.error('请输入规则名称');
      return;
    }
    toast.success('换班规则创建成功');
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
          <h2 className="text-lg">新增换班规则</h2>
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
            {/* 需要审批 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-foreground">需要审批</span>
                  <HelpCircle className="w-4 h-4 text-muted-foreground" />
                </div>
                <Switch
                  checked={requireApproval}
                  onCheckedChange={setRequireApproval}
                />
              </div>

              {/* 审批人设置 */}
              {requireApproval && (
                <div className="space-y-3 pl-4">
                  <label className="text-sm text-foreground">审批人</label>
                  <Select defaultValue="leader">
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="leader">直属领导</SelectItem>
                      <SelectItem value="hr">人事部门</SelectItem>
                      <SelectItem value="both">直属领导+人事部门</SelectItem>
                      <SelectItem value="custom">自定义</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    换班申请需要经过指定审批人同意
                  </p>
                </div>
              )}
            </div>

            {/* 提前通知时间 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                <span className="text-destructive">*</span>
                提前通知时间
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <Select value={advanceNotice} onValueChange={setAdvanceNotice}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2h">提前2小时</SelectItem>
                  <SelectItem value="4h">提前4小时</SelectItem>
                  <SelectItem value="12h">提前12小时</SelectItem>
                  <SelectItem value="1">提前1天</SelectItem>
                  <SelectItem value="3">提前3天</SelectItem>
                  <SelectItem value="7">提前7天</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                员工需要提前多久申请换班，给双方和管理者留出足够的准备时间
              </p>
            </div>

            {/* 每月最大次数 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                每月最大换班次数
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={maxTimesPerMonth}
                  onChange={(e) => setMaxTimesPerMonth(e.target.value)}
                  className="w-24 px-3 py-2 border border-input rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                />
                <span className="text-sm text-muted-foreground">次</span>
              </div>
              <p className="text-xs text-muted-foreground">
                限制员工每月可以发起的换班次数，防止过度换班影响工作安排
              </p>
            </div>

            {/* 需要双方同意 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-foreground">需要双方员工同意</span>
                  <HelpCircle className="w-4 h-4 text-muted-foreground" />
                </div>
                <Switch
                  checked={requireBothAgree}
                  onCheckedChange={setRequireBothAgree}
                />
              </div>

              {requireBothAgree && (
                <div className="pl-4">
                  <p className="text-xs text-muted-foreground">
                    换班双方都需要确认同意后才能提交审批
                  </p>
                </div>
              )}
            </div>

            {/* 允许跨月换班 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-foreground">允许跨月换班</span>
                  <HelpCircle className="w-4 h-4 text-muted-foreground" />
                </div>
                <Switch
                  checked={allowCrossMonth}
                  onCheckedChange={setAllowCrossMonth}
                />
              </div>

              <div className="pl-4">
                <p className="text-xs text-muted-foreground">
                  {allowCrossMonth 
                    ? '允许员工将本月的班次与下月的班次互换' 
                    : '仅允许在当月内换班，不能跨月'}
                </p>
              </div>
            </div>

            {/* 换班类型限制 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                换班类型限制
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <Select defaultValue="all">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">不限制</SelectItem>
                  <SelectItem value="same-shift">仅允许相同班次</SelectItem>
                  <SelectItem value="same-duration">仅允许相同时长</SelectItem>
                  <SelectItem value="same-type">仅允许相同类型</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                限制可以互换的班次类型，确保换班的公平性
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
