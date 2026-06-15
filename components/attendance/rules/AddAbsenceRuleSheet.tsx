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

interface AddAbsenceRuleSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddAbsenceRuleSheet({ isOpen, onClose }: AddAbsenceRuleSheetProps) {
  const [ruleName, setRuleName] = useState('');
  const [handleType, setHandleType] = useState('abnormal');
  const [allowSupplement, setAllowSupplement] = useState(true);
  const [supplementDeadline, setSupplementDeadline] = useState('7');
  const [autoNotify, setAutoNotify] = useState(true);
  const [description, setDescription] = useState('');

  const handleSave = () => {
    if (!ruleName.trim()) {
      toast.error('请输入规则名称');
      return;
    }
    toast.success('缺卡处理规则创建成功');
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
          <h2 className="text-lg">新增缺卡处理规则</h2>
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
            {/* 处理方式 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                <span className="text-destructive">*</span>
                缺卡处理方式
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <Select value={handleType} onValueChange={setHandleType}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="abnormal">标记为异常</SelectItem>
                  <SelectItem value="absence">记为旷工</SelectItem>
                  <SelectItem value="warning">警告提醒</SelectItem>
                  <SelectItem value="ignore">忽略</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {handleType === 'abnormal' && '缺卡将在考勤报表中标记为异常，需要后续处理'}
                {handleType === 'absence' && '直接记为旷工，影响工资和绩效'}
                {handleType === 'warning' && '仅发送警告提醒，不影响考勤结果'}
                {handleType === 'ignore' && '忽略缺卡，不做任何处理'}
              </p>
            </div>

            {/* 允许补卡 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-foreground">允许补卡</span>
                  <HelpCircle className="w-4 h-4 text-muted-foreground" />
                </div>
                <Switch
                  checked={allowSupplement}
                  onCheckedChange={setAllowSupplement}
                />
              </div>

              {/* 补卡时限 */}
              {allowSupplement && (
                <div className="space-y-3 pl-4">
                  <label className="text-sm text-foreground flex items-center gap-2">
                    补卡时限
                    <HelpCircle className="w-4 h-4 text-muted-foreground" />
                  </label>
                  <Select value={supplementDeadline} onValueChange={setSupplementDeadline}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1天内</SelectItem>
                      <SelectItem value="3">3天内</SelectItem>
                      <SelectItem value="7">7天内</SelectItem>
                      <SelectItem value="15">15天内</SelectItem>
                      <SelectItem value="30">30天内</SelectItem>
                      <SelectItem value="unlimited">不限制</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    员工可在缺卡后{supplementDeadline === 'unlimited' ? '任意时间' : `${supplementDeadline}天`}内提交补卡申请
                  </p>
                </div>
              )}
            </div>

            {/* 自动通知 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-foreground">自动通知员工</span>
                  <HelpCircle className="w-4 h-4 text-muted-foreground" />
                </div>
                <Switch
                  checked={autoNotify}
                  onCheckedChange={setAutoNotify}
                />
              </div>

              {autoNotify && (
                <div className="pl-4">
                  <p className="text-xs text-muted-foreground">
                    发现缺卡后将自动通过钉钉消息提醒员工及时处理
                  </p>
                </div>
              )}
            </div>

            {/* 补卡次数限制 */}
            {allowSupplement && (
              <div className="space-y-3">
                <label className="text-sm text-foreground flex items-center gap-2">
                  每月补卡次数限制
                  <HelpCircle className="w-4 h-4 text-muted-foreground" />
                </label>
                <Select defaultValue="unlimited">
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1次</SelectItem>
                    <SelectItem value="3">3次</SelectItem>
                    <SelectItem value="5">5次</SelectItem>
                    <SelectItem value="10">10次</SelectItem>
                    <SelectItem value="unlimited">不限制</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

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
