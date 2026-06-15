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

interface AddLeaveRuleSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddLeaveRuleSheet({ isOpen, onClose }: AddLeaveRuleSheetProps) {
  const [ruleName, setRuleName] = useState('');
  const [leaveType, setLeaveType] = useState('annual');
  const [maxDays, setMaxDays] = useState('10');
  const [requireApproval, setRequireApproval] = useState(true);
  const [requireProof, setRequireProof] = useState(false);
  const [advanceNotice, setAdvanceNotice] = useState('1');
  const [description, setDescription] = useState('');

  const handleSave = () => {
    if (!ruleName.trim()) {
      toast.error('请输入规则名称');
      return;
    }
    toast.success('请假规则创建成功');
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
          <h2 className="text-lg">新增请假规则</h2>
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
            {/* 请假类型 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                <span className="text-destructive">*</span>
                请假类型
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <Select value={leaveType} onValueChange={setLeaveType}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="annual">年假</SelectItem>
                  <SelectItem value="sick">病假</SelectItem>
                  <SelectItem value="personal">事假</SelectItem>
                  <SelectItem value="marriage">婚假</SelectItem>
                  <SelectItem value="maternity">产假</SelectItem>
                  <SelectItem value="paternity">陪产假</SelectItem>
                  <SelectItem value="bereavement">丧假</SelectItem>
                  <SelectItem value="other">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 最大天数 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                每年最大天数
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={maxDays}
                  onChange={(e) => setMaxDays(e.target.value)}
                  className="w-24 px-3 py-2 border border-input rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                />
                <span className="text-sm text-muted-foreground">天</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {leaveType === 'annual' && '员工每年可使用的年假天数，根据工龄自动增加'}
                {leaveType === 'sick' && '员工每年可使用的病假天数，超出部分按事假处理'}
                {leaveType === 'personal' && '员工每年可使用的事假天数'}
                {leaveType === 'marriage' && '员工可使用的婚假天数，法定3天'}
                {leaveType === 'maternity' && '女员工可使用的产假天数，法定98天'}
                {leaveType === 'paternity' && '男员工可使用的陪产假天数，各地规定不同'}
                {leaveType === 'bereavement' && '员工可使用的丧假天数，根据关系远近'}
              </p>
            </div>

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
                </div>
              )}
            </div>

            {/* 提前通知时间 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                提前通知时间
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <Select value={advanceNotice} onValueChange={setAdvanceNotice}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">无需提前</SelectItem>
                  <SelectItem value="1">提前1天</SelectItem>
                  <SelectItem value="3">提前3天</SelectItem>
                  <SelectItem value="7">提前7天</SelectItem>
                  <SelectItem value="15">提前15天</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                员工需要提前多久申请请假
              </p>
            </div>

            {/* 需要证明材料 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-foreground">需要证明材料</span>
                  <HelpCircle className="w-4 h-4 text-muted-foreground" />
                </div>
                <Switch
                  checked={requireProof}
                  onCheckedChange={setRequireProof}
                />
              </div>

              {requireProof && (
                <div className="pl-4">
                  <p className="text-xs text-muted-foreground">
                    {leaveType === 'sick' && '需要上传医院开具的病假证明'}
                    {leaveType === 'marriage' && '需要上传结婚证复印件'}
                    {leaveType === 'maternity' && '需要上传生育证明'}
                    {leaveType === 'bereavement' && '需要上传相关证明材料'}
                    {!['sick', 'marriage', 'maternity', 'bereavement'].includes(leaveType) && '需要上传相关证明材料'}
                  </p>
                </div>
              )}
            </div>

            {/* 是否扣薪 */}
            <div className="space-y-3">
              <label className="text-sm text-foreground flex items-center gap-2">
                薪资处理
                <HelpCircle className="w-4 h-4 text-muted-foreground" />
              </label>
              <Select defaultValue="paid">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="paid">带薪</SelectItem>
                  <SelectItem value="unpaid">不带薪</SelectItem>
                  <SelectItem value="partial">部分带薪</SelectItem>
                </SelectContent>
              </Select>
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
