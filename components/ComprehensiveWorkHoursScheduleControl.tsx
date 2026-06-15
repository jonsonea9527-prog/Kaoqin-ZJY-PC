import { ArrowLeft, Search, Plus, ChevronDown } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Pagination } from './schedule-enhanced/shared/Pagination';
import { DrawerSidebar } from './schedule-enhanced/shared/DrawerSidebar';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from './schedule-enhanced/shared/AttendanceGroupSelector';
import { toast } from 'sonner@2.0.3';

interface ComprehensiveWorkHoursScheduleControlProps {
  onBack: () => void;
}

interface WorkHourLimit {
  id: string;
  month: string;
  quota: number | string;
}

interface WorkHourRule {
  id: string;
  ruleName: string;
  controlDimension: string;
  applicableScope: string;
  timeSpec: string;
  controlMethod: string;
  limits: WorkHourLimit[];
  selectedGroups: SelectedAttendanceGroup[];
}

export function ComprehensiveWorkHoursScheduleControl({ onBack }: ComprehensiveWorkHoursScheduleControlProps) {
  const [showAddRuleDrawer, setShowAddRuleDrawer] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [ruleNameError, setRuleNameError] = useState(false);
  const [applicableScopeError, setApplicableScopeError] = useState(false);
  
  // 规则列表数据
  const [rules, setRules] = useState<WorkHourRule[]>([
    {
      id: '1',
      ruleName: '测试',
      controlDimension: '员工总工时上限',
      applicableScope: '人员：刘露露',
      timeSpec: '月度',
      controlMethod: '超出仅提示',
      limits: [
        { id: '1-1', month: '十二月', quota: 110 },
        { id: '1-2', month: '其他月份', quota: 160 }
      ],
      selectedGroups: []
    },
    {
      id: '2',
      ruleName: '综合工时测试(勿删)',
      controlDimension: '员工总工时上限',
      applicableScope: '人员：平亚门(企业姓名)',
      timeSpec: '月度',
      controlMethod: '超出提示且禁止保存',
      limits: [
        { id: '2-1', month: '十月', quota: 100 },
        { id: '2-2', month: '其他月份', quota: 150 }
      ],
      selectedGroups: []
    }
  ]);
  
  // 表单状态
  const [ruleName, setRuleName] = useState('');
  const [controlDimension, setControlDimension] = useState('考勤组总工时上限');
  const [applicableScope, setApplicableScope] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [isGroupSelectorOpen, setIsGroupSelectorOpen] = useState(false);
  const [controlMethod, setControlMethod] = useState('超出提示且禁止保存');
  const [timeSpec, setTimeSpec] = useState('月度');
  const [workHourLimits, setWorkHourLimits] = useState<WorkHourLimit[]>([
    { id: '1', month: '其他月份', quota: '' }
  ]);
  
  // 编辑模式的初始表单数据（用于dirty tracking）
  const [initialFormData, setInitialFormData] = useState<{
    ruleName: string;
    controlDimension: string;
    applicableScope: string;
    selectedGroups: SelectedAttendanceGroup[];
    controlMethod: string;
    timeSpec: string;
    workHourLimits: WorkHourLimit[];
  } | null>(null);
  
  // ===== 侧边栏关闭确认弹窗 - Dirty Tracking =====
  const CONFIRM_CLOSE_MESSAGE = '你修改的设置尚未保存，确定要离开吗？';

  // 新增/编辑管控规则 dirty check
  const isRuleDirty = useMemo(() => {
    if (editingRuleId === null) {
      // 新增模式：与空值比较
      if (ruleName.trim() !== '') return true;
      if (controlDimension !== '考勤组总工时上限') return true;
      if (applicableScope.trim() !== '') return true;
      if (selectedGroups.length > 0) return true;
      if (controlMethod !== '超出提示且禁止保存') return true;
      if (timeSpec !== '月度') return true;
      
      // 检查workHourLimits是否有变化
      if (workHourLimits.length !== 1) return true;
      const firstLimit = workHourLimits[0];
      if (firstLimit.month !== '其他月份' || firstLimit.quota !== '') return true;
      
      return false;
    } else {
      // 编辑模式：与初始值比较
      if (!initialFormData) return false;
      
      if (ruleName !== initialFormData.ruleName) return true;
      if (controlDimension !== initialFormData.controlDimension) return true;
      if (applicableScope !== initialFormData.applicableScope) return true;
      if (controlMethod !== initialFormData.controlMethod) return true;
      if (timeSpec !== initialFormData.timeSpec) return true;
      
      // 比较selectedGroups（通过长度和id）
      if (selectedGroups.length !== initialFormData.selectedGroups.length) return true;
      const selectedGroupIds = selectedGroups.map(g => g.id).sort().join(',');
      const initialGroupIds = initialFormData.selectedGroups.map(g => g.id).sort().join(',');
      if (selectedGroupIds !== initialGroupIds) return true;
      
      // 比较workHourLimits
      if (workHourLimits.length !== initialFormData.workHourLimits.length) return true;
      for (let i = 0; i < workHourLimits.length; i++) {
        const current = workHourLimits[i];
        const initial = initialFormData.workHourLimits.find(l => l.id === current.id);
        if (!initial) return true;
        if (current.month !== initial.month || current.quota !== initial.quota) return true;
      }
      
      return false;
    }
  }, [editingRuleId, ruleName, controlDimension, applicableScope, selectedGroups, controlMethod, timeSpec, workHourLimits, initialFormData]);

  const totalRecords = rules.length;

  // 重置表单
  const resetForm = () => {
    setRuleName('');
    setControlDimension('考勤组总工时上限');
    setApplicableScope('');
    setSelectedGroups([]);
    setControlMethod('超出提示且禁止保存');
    setTimeSpec('月度');
    setWorkHourLimits([{ id: '1', month: '其他月份', quota: '' }]);
    setEditingRuleId(null);
    setRuleNameError(false);
    setApplicableScopeError(false);
    setInitialFormData(null);
  };

  // 打开新增侧边栏
  const handleAddRule = () => {
    resetForm();
    setShowAddRuleDrawer(true);
  };

  // 打开编辑侧边栏
  const handleEditRule = (rule: WorkHourRule) => {
    setEditingRuleId(rule.id);
    setRuleName(rule.ruleName);
    setControlDimension(rule.controlDimension);
    setApplicableScope(rule.applicableScope);
    setSelectedGroups(rule.selectedGroups);
    setControlMethod(rule.controlMethod);
    setTimeSpec(rule.timeSpec);
    setWorkHourLimits(rule.limits);
    setInitialFormData({
      ruleName: rule.ruleName,
      controlDimension: rule.controlDimension,
      applicableScope: rule.applicableScope,
      selectedGroups: rule.selectedGroups,
      controlMethod: rule.controlMethod,
      timeSpec: rule.timeSpec,
      workHourLimits: rule.limits
    });
    setShowAddRuleDrawer(true);
  };

  // 保存规则
  const handleSaveRule = () => {
    // 一次性检查所有必填项
    let hasError = false;

    // 验证规则名称
    if (ruleName.trim() === '') {
      setRuleNameError(true);
      hasError = true;
    } else {
      setRuleNameError(false);
    }

    // 验证适用范围
    if (applicableScope.trim() === '') {
      setApplicableScopeError(true);
      hasError = true;
    } else {
      setApplicableScopeError(false);
    }

    // 验证工时限制表格第一行（最新添加的一行）
    const firstLimit = workHourLimits[0];
    const hasWorkHourError = firstLimit.month === '' || firstLimit.quota === '' || firstLimit.quota === null || firstLimit.quota === undefined;
    
    if (hasWorkHourError) {
      hasError = true;
    }

    // 如果有任何错误，显示提示并返回
    if (hasError) {
      toast.error('请输入必填项');
      return;
    }

    const newRule: WorkHourRule = {
      id: editingRuleId || Date.now().toString(),
      ruleName,
      controlDimension,
      applicableScope,
      timeSpec,
      controlMethod,
      limits: workHourLimits,
      selectedGroups
    };

    if (editingRuleId) {
      // 编辑模式
      setRules(rules.map(rule => rule.id === editingRuleId ? newRule : rule));
    } else {
      // 新增模式
      setRules([...rules, newRule]);
    }

    setShowAddRuleDrawer(false);
    resetForm();
    toast.success('规则保存成功');
  };

  // 删除规则
  const handleDeleteRule = (id: string) => {
    setRules(rules.filter(rule => rule.id !== id));
    setDeleteConfirmId(null);
    toast.success('规则删除成功');
  };

  // 获取可用的月份选项（排除已选择的月份）
  const getAvailableMonths = (currentLimitId: string) => {
    const allMonths = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
    const selectedMonths = workHourLimits
      .filter(limit => limit.id !== currentLimitId && limit.month !== '其他月份')
      .map(limit => limit.month);
    return allMonths.filter(month => !selectedMonths.includes(month));
  };

  // 添加工时限制行
  const handleAddLimit = () => {
    const newLimit = { 
      id: Date.now().toString(), 
      month: '', 
      quota: '' 
    };
    setWorkHourLimits([newLimit, ...workHourLimits]);
  };

  // 移除工时限制行
  const handleRemoveLimit = (id: string) => {
    if (workHourLimits.length > 1) {
      setWorkHourLimits(workHourLimits.filter(item => item.id !== id));
    }
  };

  // 更新工时限制
  const handleUpdateLimit = (id: string, field: 'month' | 'quota', value: string | number) => {
    setWorkHourLimits(workHourLimits.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 - 高度48px，左右内边距24px，元素间距4px，标题16px粗体 */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <button onClick={onBack} className="p-1 rounded cursor-pointer" style={{ marginRight: '4px' }}>
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>综合工时排班管控</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto bg-white">
        <div style={{ paddingLeft: '24px', paddingRight: '24px' }}>
          {/* 顶部操作栏 - 距标题栏20px，高度32px */}
          <div className="flex items-center justify-between h-[32px]" style={{ marginTop: '20px' }}>
            {/* 新增规则按钮 */}
            <button 
              onClick={handleAddRule}
              className="flex items-center gap-2 px-4 h-[32px] bg-[#0089FF] text-white hover:bg-[#40A9FF] transition-colors cursor-pointer"
              style={{ 
                borderRadius: '5px',
                fontSize: '14px',
                border: 'none'
              }}
            >
              <Plus className="w-4 h-4" />
              <span>新增规则</span>
            </button>

            {/* 搜索框 */}
            <div className="flex items-center border border-gray-300 rounded overflow-hidden h-[32px]" style={{ width: '240px' }}>
              <input 
                type="text"
                placeholder="请输入关键字"
                className="flex-1 px-3 text-sm outline-none h-full"
                style={{ color: '#333333' }}
              />
              <button className="px-3 bg-gray-50 border-l border-gray-300 hover:bg-gray-100 h-full flex items-center justify-center">
                <Search className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>

          {/* 规则列表表格 - 距顶部操作栏13px */}
          <div className="overflow-hidden" style={{ marginTop: '13px' }}>
            <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr className="bg-gray-50" style={{ height: '48px' }}>
                  <th className="px-4 text-left border-b border-gray-200 font-normal" style={{ width: '180px', color: '#666666' }}>
                    规则名称
                  </th>
                  <th className="px-4 text-left border-b border-gray-200 font-normal" style={{ width: '140px', color: '#666666' }}>
                    管控维度
                  </th>
                  <th className="px-4 text-left border-b border-gray-200 font-normal" style={{ width: '160px', color: '#666666' }}>
                    适用范围
                  </th>
                  <th className="px-4 text-left border-b border-gray-200 font-normal" style={{ width: '100px', color: '#666666' }}>
                    时间规格
                  </th>
                  <th className="px-4 text-left border-b border-gray-200 font-normal" style={{ width: '120px', color: '#666666' }}>
                    管控方式
                  </th>
                  <th className="px-4 text-left border-b border-gray-200 font-normal" style={{ width: '180px', color: '#666666' }}>
                    额度控制明细(小时)
                  </th>
                  <th className="px-4 text-right border-b border-gray-200 font-normal" style={{ width: '120px', color: '#666666' }}>
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {rules.map(rule => (
                  <tr 
                    key={rule.id}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                    style={{ height: '52px' }}
                  >
                    <td className="px-4 border-b border-gray-200" style={{ color: '#333333' }}>
                      {rule.ruleName}
                    </td>
                    <td className="px-4 border-b border-gray-200" style={{ color: '#333333' }}>
                      {rule.controlDimension}
                    </td>
                    <td className="px-4 border-b border-gray-200" style={{ color: '#333333' }}>
                      {rule.applicableScope}
                    </td>
                    <td className="px-4 border-b border-gray-200" style={{ color: '#333333' }}>
                      {rule.timeSpec}
                    </td>
                    <td className="px-4 border-b border-gray-200" style={{ color: '#333333' }}>
                      {rule.controlMethod}
                    </td>
                    <td className="px-4 border-b border-gray-200" style={{ color: '#333333' }}>
                      {rule.limits.map(limit => (
                        <div key={limit.id}>{limit.month}：{limit.quota}</div>
                      ))}
                    </td>
                    <td className="px-4 border-b border-gray-200 text-right">
                      <button
                        onClick={() => handleEditRule(rule)}
                        className="text-blue-600 hover:underline transition-colors mr-4"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }}
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(rule.id)}
                        className="text-blue-600 hover:underline transition-colors"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }}
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* 分页器 */}
            <div className="border-t border-gray-200">
              <Pagination
                totalRecords={totalRecords}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            </div>
          </div>
          
          {/* 底部padding */}
          <div className="h-6"></div>
        </div>
      </div>

      {/* 新增管控规则侧边栏 */}
      <DrawerSidebar
        isOpen={showAddRuleDrawer}
        onClose={() => {
          setShowAddRuleDrawer(false);
          resetForm();
        }}
        title={editingRuleId ? '编辑管控规则' : '新增管控规则'}
        hasUnsavedChanges={isRuleDirty}
        confirmMessage={CONFIRM_CLOSE_MESSAGE}
        footer={
          <div className="flex gap-3 justify-end">
            <button
              onClick={() => {
                setShowAddRuleDrawer(false);
                resetForm();
              }}
              className="px-6 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              style={{ borderRadius: '4px' }}
            >
              取消
            </button>
            <button
              onClick={handleSaveRule}
              className="px-6 py-2 bg-[#1890FF] text-white rounded text-sm hover:bg-[#40A9FF] transition-colors"
              style={{ borderRadius: '4px' }}
            >
              保存
            </button>
          </div>
        }
      >
        <div style={{ padding: '24px' }}>
          <form className="space-y-6">
            {/* 规则名称 */}
            <div className="space-y-2">
              <label className="block text-sm" style={{ color: '#262626', marginBottom: '8px' }}>
                规则名
              </label>
              <input
                type="text"
                maxLength={50}
                value={ruleName}
                onChange={(e) => {
                  setRuleName(e.target.value);
                  if (ruleNameError) setRuleNameError(false);
                }}
                className={`w-full px-3 border ${ruleNameError ? 'border-red-500' : 'border-[#D9D9D9]'} focus:border-[#1890FF] focus:outline-none transition-colors`}
                style={{ 
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#333333',
                  height: '32px',
                  lineHeight: '32px',
                  padding: '0 11px',
                  borderColor: ruleNameError ? '#ff4d4f' : undefined
                }}
              />
              {ruleNameError && (
                <div className="text-xs" style={{ color: '#ff4d4f', marginTop: '4px' }}>请填写名称</div>
              )}
              <div className="text-xs" style={{ color: '#8C8C8C', marginTop: '4px' }}>最多50个字符（中英文或数字）</div>
            </div>

            {/* 管控维度 */}
            <div className="space-y-2">
              <label className="block text-sm" style={{ color: '#262626', marginBottom: '8px' }}>管控维度</label>
              <div className="relative">
                <select
                  value={controlDimension}
                  onChange={(e) => setControlDimension(e.target.value)}
                  className="w-full border border-[#D9D9D9] focus:border-[#1890FF] focus:outline-none transition-colors appearance-none bg-white"
                  style={{ 
                    borderRadius: '4px',
                    fontSize: '14px',
                    color: '#333333',
                    height: '32px',
                    lineHeight: '32px',
                    padding: '0 11px',
                    paddingRight: '30px'
                  }}
                >
                  <option value="考勤组总工时上限">考勤组总工时上限</option>
                  <option value="员总工时上限">员工总工时上限</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* 适用范围 */}
            <div className="space-y-2">
              <label className="block text-sm" style={{ color: '#262626', marginBottom: '8px' }}>适用范围</label>
              <input
                type="text"
                readOnly
                value={applicableScope}
                placeholder="请选择适用范围"
                onClick={() => {
                  setIsGroupSelectorOpen(true);
                  if (applicableScopeError) setApplicableScopeError(false);
                }}
                className={`w-full border ${applicableScopeError ? 'border-red-500' : 'border-[#D9D9D9]'} focus:border-[#1890FF] focus:outline-none transition-colors bg-white cursor-pointer`}
                style={{ 
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#333333',
                  height: '32px',
                  lineHeight: '32px',
                  padding: '0 11px',
                  borderColor: applicableScopeError ? '#ff4d4f' : undefined
                }}
              />
              {applicableScopeError && (
                <div className="text-xs" style={{ color: '#ff4d4f', marginTop: '4px' }}>请选择适用范围</div>
              )}
            </div>

            {/* 管控方式 */}
            <div className="space-y-2">
              <label className="block text-sm" style={{ color: '#262626', marginBottom: '8px' }}>管控方式</label>
              <div className="relative">
                <select
                  value={controlMethod}
                  onChange={(e) => setControlMethod(e.target.value)}
                  className="w-full border border-[#D9D9D9] focus:border-[#1890FF] focus:outline-none transition-colors appearance-none bg-white"
                  style={{ 
                    borderRadius: '4px',
                    fontSize: '14px',
                    color: '#333333',
                    height: '32px',
                    lineHeight: '32px',
                    padding: '0 11px',
                    paddingRight: '30px'
                  }}
                >
                  <option value="超出提示且禁止保存">超出提示且禁止保存</option>
                  <option value="超出仅提示">超出仅提示</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* 工时制规格 */}
            <div className="space-y-2">
              <label className="block text-sm" style={{ color: '#262626', marginBottom: '8px' }}>工时制规格</label>
              <div className="relative">
                <select
                  value={timeSpec}
                  onChange={(e) => setTimeSpec(e.target.value)}
                  className="w-full border border-[#D9D9D9] focus:border-[#1890FF] focus:outline-none transition-colors appearance-none bg-white"
                  style={{ 
                    borderRadius: '4px',
                    fontSize: '14px',
                    color: '#333333',
                    height: '32px',
                    lineHeight: '32px',
                    padding: '0 11px',
                    paddingRight: '30px'
                  }}
                >
                  <option value="月度">月度</option>
                  <option value="季度">季度</option>
                  <option value="年度">年度</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* 工时限制（小时） */}
            <div className="space-y-2">
              <label className="block text-sm" style={{ color: '#262626', marginBottom: '8px' }}>工时限制（小时）</label>
              <div className="border border-[#F0F0F0]" style={{ borderRadius: '4px' }}>
                <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#FAFAFA', height: '40px' }}>
                      <th className="px-3 text-left border-b border-[#F0F0F0]" style={{ fontSize: '14px', fontWeight: 500, color: '#262626' }}>
                        月度
                      </th>
                      <th className="px-3 text-left border-b border-[#F0F0F0]" style={{ fontSize: '14px', fontWeight: 500, color: '#262626' }}>
                        额度
                      </th>
                      <th className="px-3 text-left border-b border-[#F0F0F0]" style={{ fontSize: '14px', fontWeight: 500, color: '#262626', width: '80px' }}>
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {workHourLimits.map((limit, index) => {
                      const isFirstRow = index === 0;
                      const showMonthError = isFirstRow && limit.month === '' && limit.month !== '其他月份';
                      const showQuotaError = isFirstRow && (limit.quota === '' || limit.quota === null || limit.quota === undefined);
                      
                      return (
                        <tr key={limit.id} style={{ height: showMonthError || showQuotaError ? 'auto' : '48px' }}>
                          <td className="px-3 border-b border-[#F0F0F0]" style={{ paddingTop: '8px', paddingBottom: '8px' }}>
                            <div className="relative">
                              <select
                                value={limit.month}
                                onChange={(e) => handleUpdateLimit(limit.id, 'month', e.target.value)}
                                disabled={limit.month === '其他月份'}
                                className={`border ${showMonthError ? 'border-red-500' : 'border-[#D9D9D9]'} focus:border-[#1890FF] focus:outline-none transition-colors appearance-none bg-white disabled:bg-gray-50 disabled:cursor-not-allowed`}
                                style={{ 
                                  width: '215px',
                                  borderRadius: '4px',
                                  fontSize: '14px',
                                  color: '#333333',
                                  height: '32px',
                                  lineHeight: '32px',
                                  padding: '0 8px',
                                  paddingRight: '28px',
                                  borderColor: showMonthError ? '#ff4d4f' : undefined
                                }}
                              >
                                {limit.month === '其他月份' ? (
                                  <option value="其他月份">其他月份</option>
                                ) : (
                                  <>
                                    <option value="" disabled hidden></option>
                                    {getAvailableMonths(limit.id).map(month => (
                                      <option key={month} value={month}>{month}</option>
                                    ))}
                                  </>
                                )}
                              </select>
                              <ChevronDown className="absolute right-2 w-4 h-4 text-gray-400 pointer-events-none" style={{ top: '8px' }} />
                            </div>
                            {showMonthError && (
                              <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px' }}>
                                请选择
                              </div>
                            )}
                          </td>
                          <td className="px-3 border-b border-[#F0F0F0]" style={{ paddingTop: '8px', paddingBottom: '8px' }}>
                            <input
                              type="number"
                              min={0}
                              value={limit.quota}
                              onChange={(e) => handleUpdateLimit(limit.id, 'quota', e.target.value)}
                              className={`border ${showQuotaError ? 'border-red-500' : 'border-[#D9D9D9]'} focus:border-[#1890FF] focus:outline-none transition-colors`}
                              style={{ 
                                width: '215px',
                                borderRadius: '4px',
                                fontSize: '14px',
                                color: '#333333',
                                height: '32px',
                                lineHeight: '32px',
                                padding: '0 8px',
                                borderColor: showQuotaError ? '#ff4d4f' : undefined
                              }}
                            />
                            {showQuotaError && (
                              <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px' }}>
                                请填写额度
                              </div>
                            )}
                          </td>
                          <td className="px-3 border-b border-[#F0F0F0]" style={{ paddingTop: '8px', paddingBottom: '8px' }}>
                            <button
                              type="button"
                              onClick={() => handleRemoveLimit(limit.id)}
                              disabled={limit.month === '其他月份'}
                              className="text-[#1890FF] hover:text-[#096DD9] transition-colors text-sm disabled:text-gray-400 disabled:cursor-not-allowed"
                              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                            >
                              移除
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="text-center" style={{ marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={handleAddLimit}
                  className="text-[#1890FF] hover:text-[#096DD9] transition-colors text-sm"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
                >
                  新增一条
                </button>
              </div>
            </div>
          </form>
        </div>
      </DrawerSidebar>

      {/* 删除确认弹窗 */}
      {deleteConfirmId && (
        <div
          className="fixed inset-0 flex items-start justify-center z-50"
          style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)', paddingTop: '150px' }}
          onClick={() => setDeleteConfirmId(null)}
        >
          <div
            className="bg-white rounded shadow-lg"
            style={{ width: '416px', borderRadius: '8px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 标题 */}
            <div className="px-6 pt-6 pb-6 flex items-center gap-3">
              <div 
                className="flex-shrink-0 flex items-center justify-center"
                style={{ 
                  width: '22px', 
                  height: '22px', 
                  backgroundColor: '#FAAD14', 
                  borderRadius: '50%' 
                }}
              >
                <span style={{ color: 'white', fontSize: '14px', fontWeight: 'bold' }}>!</span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 500, color: '#262626' }}>
                确定删除当前规则？
              </h3>
            </div>

            {/* 按钮 */}
            <div className="px-6 pb-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 border border-[#D9D9D9] hover:border-[#40A9FF] hover:text-[#40A9FF] transition-colors"
                style={{
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#262626',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                取消
              </button>
              <button
                onClick={() => handleDeleteRule(deleteConfirmId)}
                className="px-4 py-2 bg-[#1890FF] hover:bg-[#40A9FF] transition-colors"
                style={{
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 考勤组选择 */}
      <AttendanceGroupSelector
        isOpen={isGroupSelectorOpen}
        onClose={() => setIsGroupSelectorOpen(false)}
        onConfirm={(groups) => {
          setSelectedGroups(groups);
          const groupNames = groups.map(g => g.name).join('、');
          setApplicableScope(groupNames);
          if (applicableScopeError) setApplicableScopeError(false);
          setIsGroupSelectorOpen(false);
        }}
        title="选择考勤组"
        initialSelected={selectedGroups}
      />
    </div>
  );
}