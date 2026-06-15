import { X } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface LeaveUsageRecord {
  id: string;
  date: string; // 格式：YYYY-MM-DD HH:mm
  type: 'deduct' | 'grant' | 'manual'; // 预支扣减、预支发放、管理员操作
  amount: number; // 正数或负数
  unit: 'day' | 'hour'; // 天或小时
  remaining: number; // 剩余数量
  remainingUnit: 'day' | 'hour';
  description?: string; // 操作描述
  remark?: string; // 备注（管理员操作时）
  validityPeriod?: string; // 有效期（手动/自动发放时）
}

interface LeaveUsageRecordsSidebarProps {
  isOpen: boolean;
  employeeName: string;
  leaveTypes: Array<{ key: string; label: string; balance: number | string }>;
  onClose: () => void;
}

// 假期规则映射
const leaveRules: Record<string, string> = {
  leaveBalance: "每年自动发放,每年1月1日，共100小时",
  breastfeedingLeave: "不限制余额",
  compensatoryLeave: "加班时长自动计入调休余额",
  annualMaternityTest: "每年自动发放,每年1月1日，共100小时",
  personalLeave: "不限制余额",
  leaveExpiry123: "每年自动发放,每年1月1日，共6天",
  companyAnniversary: "每月自动发放,每月2号",
  leaveExpiry: "每年自动发放,每年1月1日，共6天",
  test21111: "不限制余额",
  cityQuota: "每年自动发放,每年1月1日，共6天",
  testParentalLeave: "不限制余额",
  compensatoryTestLeave: "加班时长自动计入调休余额",
};

// 模拟假期使用记录数据
const mockLeaveRecords: Record<string, LeaveUsageRecord[]> = {
  compensatoryLeave: [
    {
      id: '1',
      date: '2025-09-04 13:39',
      type: 'deduct',
      amount: -10,
      unit: 'hour',
      remaining: 78,
      remainingUnit: 'hour',
      description: '预支扣减-10小时',
    },
    {
      id: '2',
      date: '2025-08-15 10:20',
      type: 'grant',
      amount: 8,
      unit: 'hour',
      remaining: 88,
      remainingUnit: 'hour',
      description: '预支发放8小时',
    },
    {
      id: '3',
      date: '2025-07-22 14:30',
      type: 'deduct',
      amount: -5,
      unit: 'hour',
      remaining: 80,
      remainingUnit: 'hour',
      description: '预支扣减-5小时',
    },
    {
      id: '4',
      date: '2025-06-30 11:54',
      type: 'grant',
      amount: 10,
      unit: 'day',
      remaining: 11,
      remainingUnit: 'day',
      description: '预支发放10天',
    },
    {
      id: '5',
      date: '2025-06-30 11:53',
      type: 'deduct',
      amount: -10,
      unit: 'day',
      remaining: 1,
      remainingUnit: 'day',
      description: '预支扣减-10天',
    },
    {
      id: '6',
      date: '2025-06-27 14:17',
      type: 'manual',
      amount: 1,
      unit: 'day',
      remaining: 11,
      remainingUnit: 'day',
      description: '蔡英俊为{employeeName} 增加了1.0天调休假',
    },
    {
      id: '7',
      date: '2025-05-30 15:22',
      type: 'deduct',
      amount: -5,
      unit: 'day',
      remaining: 0,
      remainingUnit: 'day',
      description: '预支扣减-5天',
    },
    {
      id: '8',
      date: '2025-05-30 15:20',
      type: 'grant',
      amount: 5,
      unit: 'day',
      remaining: 5,
      remainingUnit: 'day',
      description: '预支发放5天',
    },
    {
      id: '9',
      date: '2025-05-29 11:42',
      type: 'deduct',
      amount: -10,
      unit: 'day',
      remaining: 0,
      remainingUnit: 'day',
      description: '预支扣减-10天',
    },
    {
      id: '10',
      date: '2025-05-29 11:25',
      type: 'grant',
      amount: 10,
      unit: 'day',
      remaining: 10,
      remainingUnit: 'day',
      description: '预支发放10天',
    },
    {
      id: '11',
      date: '2025-05-29 11:20',
      type: 'deduct',
      amount: -5,
      unit: 'day',
      remaining: 0,
      remainingUnit: 'day',
      description: '预支扣减-5天',
    },
    {
      id: '12',
      date: '2025-05-29 11:01',
      type: 'grant',
      amount: 5,
      unit: 'day',
      remaining: 5,
      remainingUnit: 'day',
      description: '预支发放5天',
    },
  ],
  leaveBalance: [
    {
      id: '1',
      date: '2025-12-20 09:15',
      type: 'deduct',
      amount: -24.0,
      unit: 'hour',
      remaining: 40.0,
      remainingUnit: 'hour',
      description: '使用年假24.0小时',
      validityPeriod: '2025-01-01至2025-12-31',
    },
    {
      id: '2',
      date: '2025-08-10 14:30',
      type: 'deduct',
      amount: -16.0,
      unit: 'hour',
      remaining: 64.0,
      remainingUnit: 'hour',
      description: '使用年假16.0小时',
      validityPeriod: '2025-01-01至2025-12-31',
    },
    {
      id: '3',
      date: '2025-06-05 10:00',
      type: 'manual',
      amount: 40.0,
      unit: 'hour',
      remaining: 80.0,
      remainingUnit: 'hour',
      description: '管理员手动增加40.0小时年假',
      validityPeriod: '2025-06-05至2026-06-05',
    },
    {
      id: '4',
      date: '2025-03-15 16:20',
      type: 'deduct',
      amount: -12.0,
      unit: 'hour',
      remaining: 40.0,
      remainingUnit: 'hour',
      description: '使用年假12.0小时',
      validityPeriod: '2025-01-01至2025-12-31',
    },
    {
      id: '5',
      date: '2025-01-01 00:00',
      type: 'grant',
      amount: 80.0,
      unit: 'hour',
      remaining: 80.0,
      remainingUnit: 'hour',
      description: '系统按照规则自动 增加80.0小时年假',
      validityPeriod: '2025-01-01至2025-12-31',
    },
    {
      id: '6',
      date: '2024-11-20 09:30',
      type: 'deduct',
      amount: -16.0,
      unit: 'hour',
      remaining: 24.0,
      remainingUnit: 'hour',
      description: '使用年假16.0小时',
      validityPeriod: '2024-01-01至2024-12-31',
    },
    {
      id: '7',
      date: '2024-08-10 14:00',
      type: 'deduct',
      amount: -24.0,
      unit: 'hour',
      remaining: 40.0,
      remainingUnit: 'hour',
      description: '使用年假24.0小时',
      validityPeriod: '2024-01-01至2024-12-31',
    },
    {
      id: '8',
      date: '2024-05-20 11:15',
      type: 'deduct',
      amount: -16.0,
      unit: 'hour',
      remaining: 64.0,
      remainingUnit: 'hour',
      description: '使用年假16.0小时',
      validityPeriod: '2024-01-01至2024-12-31',
    },
    {
      id: '9',
      date: '2024-01-01 00:00',
      type: 'grant',
      amount: 80.0,
      unit: 'hour',
      remaining: 80.0,
      remainingUnit: 'hour',
      description: '系统按照规则自动 增加80.0小时年假',
      validityPeriod: '2024-01-01至2024-12-31',
    },
  ],
};

// 去掉括号及括号内容
const removeParentheses = (text: string): string => {
  return text.replace(/[（(].*?[）)]/g, '').trim()
};

// Toast组件
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className="fixed left-1/2 transform -translate-x-1/2 bg-white text-black rounded flex items-center justify-center z-[200]"
      style={{
        marginTop: '85px',
        width: '168px',
        height: '42px',
        fontSize: '14px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      }}
    >
      {message}
    </div>
  );
}

// Toast管理
let toastCallback: ((message: string) => void) | null = null;

function showToast(message: string) {
  if (toastCallback) {
    toastCallback(message);
  }
}

// 修改假期额度弹窗
function ModifyLeaveBalanceModal({
  isOpen,
  leaveName,
  employeeName,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  leaveName: string;
  employeeName: string;
  onClose: () => void;
  onConfirm: (type: 'increase' | 'decrease', amount: number, reason: string) => void;
}) {
  const [modifyType, setModifyType] = useState<'increase' | 'decrease'>('increase');
  const [amount, setAmount] = useState('1');
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(false);

  const handleReasonChange = (value: string) => {
    setReason(value);
    setReasonError(value.length > 100);
  };

  const handleAmountBlur = () => {
    // 如果为空或者为0，则设置为默认值1
    if (!amount || parseFloat(amount) === 0) {
      setAmount('1');
    }
  };

  const handleConfirm = () => {
    // 验证理由
    if (!reason || reason.trim() === '') {
      showToast('理由不能为空');
      return;
    }
    
    if (!amount || reasonError) {
      return;
    }
    
    onConfirm(modifyType, parseFloat(amount), reason);
    // 重置表单
    setModifyType('increase');
    setAmount('1');
    setReason('');
    setReasonError(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[100]" style={{ backgroundColor: 'rgba(140, 140, 140, 0.5)' }}>
      <div
        className="bg-white rounded-lg shadow-xl flex flex-col"
        style={{ width: '520px', height: '328px' }}
      >
        {/* 标题栏 */}
        <div
          className="flex items-center justify-between border-b border-gray-200 flex-shrink-0"
          style={{ padding: '16px 24px' }}
        >
          <h3 className="font-bold" style={{ fontSize: '16px', color: '#000000' }}>
            修改"{leaveName}"假期额度
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto" style={{ padding: '24px' }}>
          <div className="space-y-4">
            {/* 修改假期字段 */}
            <div>
              <label className="block text-sm mb-2" style={{ color: '#333333' }}>
                <span className="text-red-500">* </span>修改"{leaveName}"
              </label>
              <div className="flex items-center gap-2">
                {/* 增加/减少选择框 */}
                <select
                  value={modifyType}
                  onChange={(e) => setModifyType(e.target.value as 'increase' | 'decrease')}
                  className="border border-gray-300 rounded px-3 text-sm focus:outline-none focus:border-blue-500"
                  style={{ width: '120px', height: '32px' }}
                >
                  <option value="increase">增加</option>
                  <option value="decrease">减少</option>
                </select>

                {/* 数字输入框 */}
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  onBlur={handleAmountBlur}
                  className="border border-gray-300 rounded px-3 text-sm focus:outline-none focus:border-blue-500"
                  style={{ width: '68px', height: '32px' }}
                  min="0"
                  step="1"
                />

                <span className="text-sm" style={{ color: '#333333' }}>
                  小时
                </span>
              </div>
            </div>

            {/* 理由字段 */}
            <div>
              <label className="block text-sm mb-2" style={{ color: '#333333' }}>
                <span className="text-red-500">* </span>理由
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => handleReasonChange(e.target.value)}
                  placeholder="输入修改理由（必填）"
                  className="w-full border border-gray-300 rounded px-3 pr-16 text-sm focus:outline-none focus:border-blue-500"
                  style={{ width: '472px', height: '32px' }}
                  maxLength={100}
                />
                <span
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
                  style={{ color: reasonError ? '#FF4D4F' : '#999999' }}
                >
                  {reason.length}/100
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div
          className="flex items-center justify-end gap-2 border-t border-gray-200 flex-shrink-0"
          style={{ padding: '12px 24px' }}
        >
          <button
            onClick={onClose}
            className="rounded text-sm transition-colors"
            style={{
              width: '64px',
              height: '30px',
              color: '#666666',
              border: '1px solid #D9D9D9',
              backgroundColor: '#FFFFFF',
            }}
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={!amount || reasonError}
            className="rounded text-sm text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              width: '64px',
              height: '30px',
              backgroundColor: '#1890FF',
            }}
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}

export function LeaveUsageRecordsSidebar({
  isOpen,
  employeeName,
  leaveTypes,
  onClose,
}: LeaveUsageRecordsSidebarProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [leaveRecords, setLeaveRecords] = useState<Record<string, LeaveUsageRecord[]>>(mockLeaveRecords);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // 设置Toast回调
  useEffect(() => {
    toastCallback = (message: string) => {
      setToastMessage(message);
    };
    return () => {
      toastCallback = null;
    };
  }, []);

  // 固定的前6个tab配置（key和自定义显示名称）
  const fixedTabs = [
    { key: 'breastfeedingLeave', displayName: '哺乳假' },
    { key: 'compensatoryLeave', displayName: '调休假' },
    { key: 'leaveBalance', displayName: '年假' },
    { key: 'annualMaternityTest', displayName: '产假' },
    { key: 'personalLeave', displayName: '事假' },
    { key: 'test21111', displayName: '测试' },
  ];

  // 从leaveTypes中查找固定tab的数据
  const visibleTabs = fixedTabs
    .map(({ key, displayName }) => {
      const leave = leaveTypes.find(l => l.key === key);
      return leave ? { ...leave, displayName } : null;
    })
    .filter(Boolean) as Array<{ key: string; label: string; balance: number | string; displayName: string }>;

  // 剩余的tab（排除固定的6个）
  const hiddenTabs = leaveTypes
    .filter(leave => !fixedTabs.some(tab => tab.key === leave.key))
    .map(leave => ({ ...leave, displayName: removeParentheses(leave.label) }));

  // 点击外部关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(event.target as Node) &&
        moreButtonRef.current &&
        !moreButtonRef.current.contains(event.target as Node)
      ) {
        setShowMoreMenu(false);
      }
    };

    if (showMoreMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMoreMenu]);

  if (!isOpen) return null;

  // 合并所有tab（visible + hidden）用于获取当前tab数据
  const allTabs = [...visibleTabs, ...hiddenTabs];
  const currentLeaveType = allTabs[activeTab];
  const currentRule = leaveRules[currentLeaveType?.key] || "不限制余额";
  const displayName = currentLeaveType?.displayName || "";
  const currentBalance = currentLeaveType?.balance;

  // 获取当前假期类型的使用记录
  const currentRecords = leaveRecords[currentLeaveType?.key] || [];

  // 判断余额状态
  const isBalanceNotSet = currentBalance === '未设置' || currentBalance === null || currentBalance === undefined;
  const isBalanceZero = currentBalance === 0 || currentBalance === '0天' || currentBalance === '0小时';
  const hasBalance = !isBalanceNotSet && !isBalanceZero;

  // 处理修改假期确认
  const handleModifyConfirm = (type: 'increase' | 'decrease', amount: number, reason: string) => {
    const leaveKey = currentLeaveType?.key;
    if (!leaveKey) return;

    // 获取当前时间
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // 获取当前余额（解析数字）
    let currentBalanceNum = 0;
    if (typeof currentBalance === 'number') {
      currentBalanceNum = currentBalance;
    } else if (typeof currentBalance === 'string') {
      const match = currentBalance.match(/[\d.]+/);
      if (match) {
        currentBalanceNum = parseFloat(match[0]);
      }
    }

    // 计算新余额
    const changeAmount = type === 'increase' ? amount : -amount;
    const newBalance = currentBalanceNum + changeAmount;

    // 创建新记录
    const newRecord: LeaveUsageRecord = {
      id: `manual_${Date.now()}`,
      date: dateStr,
      type: 'manual',
      amount: changeAmount,
      unit: 'hour',
      remaining: newBalance,
      remainingUnit: 'hour',
      description: `管理员为{employeeName} ${type === 'increase' ? '增加' : '减少'}了${amount.toFixed(1)}小时${displayName}`,
      remark: `理由：${reason}`,
    };

    // 更新记录列表（插入到最前面）
    setLeaveRecords(prev => ({
      ...prev,
      [leaveKey]: [newRecord, ...(prev[leaveKey] || [])]
    }));

    setShowModifyModal(false);
  };

  return (
    <>
      {/* 侧边栏 */}
      <div
        className="fixed right-0 bg-white shadow-lg z-50 flex flex-col"
        style={{
          top: "113px",
          bottom: 0,
          width: "600px",
        }}
      >
        {/* 标题栏 - 侧边栏标准二规范 */}
        <div
          className="flex items-center justify-between border-b border-gray-200"
          style={{ padding: "16px 20px" }}
        >
          <h2
            className="font-bold"
            style={{ fontSize: "16px", color: "#000000" }}
          >
            {employeeName}的假期使用记录
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab 标签栏 */}
        <div className="border-b border-gray-200 bg-white" style={{ padding: "0 20px" }}>
          <div className="flex items-center gap-0">
            {/* 显示的前6个tab */}
            {visibleTabs.map((leave, index) => {
              const tabName = leave.displayName;
              return (
                <button
                  key={leave.key}
                  onClick={() => setActiveTab(index)}
                  className="relative px-4 py-3 text-sm transition-colors whitespace-nowrap"
                  style={{
                    color: activeTab === index ? "#0089FF" : "#666666",
                    fontWeight: activeTab === index ? "500" : "normal",
                  }}
                >
                  {tabName}
                  {/* 底部蓝色指示条 */}
                  {activeTab === index && (
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-[#0089FF]"
                      style={{ height: "2px" }}
                    />
                  )}
                </button>
              );
            })}

            {/* 更多按钮 */}
            {hiddenTabs.length > 0 && (
              <div className="relative">
                <button
                  ref={moreButtonRef}
                  onClick={() => setShowMoreMenu(!showMoreMenu)}
                  className="relative px-4 py-3 text-sm transition-colors"
                  style={{
                    color: activeTab >= 6 ? "#0089FF" : "#666666",
                    fontWeight: activeTab >= 6 ? "500" : "normal",
                  }}
                >
                  <span>...</span>
                  {/* 底部蓝色指示条 */}
                  {activeTab >= 6 && (
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-[#0089FF]"
                      style={{ height: "2px" }}
                    />
                  )}
                </button>

                {/* 下拉菜单 */}
                {showMoreMenu && (
                  <div
                    ref={moreMenuRef}
                    className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-50 overflow-hidden"
                    style={{ minWidth: "150px" }}
                  >
                    {hiddenTabs.map((leave, index) => {
                      const tabIndex = index + 6;
                      const tabName = leave.displayName;
                      return (
                        <button
                          key={leave.key}
                          onClick={() => {
                            setActiveTab(tabIndex);
                            setShowMoreMenu(false);
                          }}
                          className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors"
                          style={{
                            color: activeTab === tabIndex ? "#0089FF" : "#666666",
                            backgroundColor: activeTab === tabIndex ? "#F0F9FF" : "transparent",
                          }}
                        >
                          {tabName}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto" style={{ padding: "20px" }}>
          <div className="space-y-6">
            {/* 假期规则描述 */}
            <div className="text-sm" style={{ color: "#666666" }}>
              {displayName}规则：{currentRule}
            </div>

            {/* 当前假期余额信息 */}
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-bold" style={{ color: "#000000" }}>
                  当前{displayName}余额：
                </span>

                {/* 未设置状态 */}
                {isBalanceNotSet && (
                  <span className="font-bold" style={{ fontSize: '14px', color: '#999999' }}>
                    未设置
                  </span>
                )}

                {/* 余额为0或有余额 */}
                {!isBalanceNotSet && (
                  <>
                    <span className="font-bold" style={{ fontSize: '18px', color: '#000000' }}>
                      {currentBalance}
                    </span>
                    <button
                      onClick={() => setShowModifyModal(true)}
                      className="font-bold text-sm hover:opacity-80 transition-opacity"
                      style={{ color: '#1890FF' }}
                    >
                      修改假期
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* 使用记录时间线 */}
            {currentRecords.length > 0 && (
              <div className="relative">
                {currentRecords.map((record, index) => {
                  const isLast = index === currentRecords.length - 1;
                  const isDeduct = record.type === 'deduct' || record.amount < 0;
                  const isGrant = record.type === 'grant' || record.amount > 0;
                  
                  // 动态替换描述中的员工姓名占位符
                  const description = record.description?.replace('{employeeName}', employeeName) || '';
                  
                  // 格式化数字为1位小数
                  const formattedAmount = Math.abs(record.amount).toFixed(1);
                  const formattedRemaining = record.remaining.toFixed(1);

                  return (
                    <div key={record.id} className="relative flex gap-3 pb-6">
                      {/* 左侧时间线 */}
                      <div className="flex flex-col items-center" style={{ width: '10px' }}>
                        {/* 圆形图标 */}
                        <div
                          className="rounded-full bg-gray-400 flex-shrink-0"
                          style={{ width: '10px', height: '10px' }}
                        />
                        {/* 连接线 */}
                        {!isLast && (
                          <div
                            className="w-px bg-gray-300 flex-1"
                            style={{ marginTop: '4px', marginBottom: '4px' }}
                          />
                        )}
                      </div>

                      {/* 右侧内容 */}
                      <div className="flex-1">
                        {/* 日期 - 12px字体 */}
                        <div className="mb-2" style={{ fontSize: '12px', color: '#666666' }}>
                          {record.date}
                        </div>

                        {/* 操作内容 */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            {/* 金额变化 - 保留减号，格式化为1位小数 */}
                            <span
                              className="text-sm"
                              style={{
                                color: isDeduct ? '#FE8900' : isGrant ? '#00AD28' : '#333333'
                              }}
                            >
                              {record.amount > 0 ? '+' : ''}{record.amount < 0 ? '-' : ''}{formattedAmount}{record.unit === 'hour' ? '小时' : '天'}
                            </span>

                            {/* 操作描述 - 黑色加粗 */}
                            <span className="text-sm font-bold" style={{ color: '#000000' }}>
                              {description}
                            </span>

                            {/* 剩余数量 - 黑色加粗，格式化为1位小数 */}
                            <span className="text-sm font-bold" style={{ color: '#000000' }}>
                              剩余{record.remainingUnit === 'hour' ? '小时数' : '天数'}{formattedRemaining}{record.remainingUnit === 'hour' ? '小时' : '天'}
                            </span>
                          </div>

                          {/* 有效期 - 12px灰色文本 */}
                          {record.validityPeriod && (
                            <div style={{ fontSize: '12px', color: '#999999' }}>
                              {record.validityPeriod}有效
                            </div>
                          )}

                          {/* 备注（管理员操作时的额外信息） */}
                          {record.remark && !record.validityPeriod && (
                            <div style={{ fontSize: '12px', color: '#999999' }}>
                              {record.remark}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 修改假期额度弹窗 */}
      <ModifyLeaveBalanceModal
        isOpen={showModifyModal}
        leaveName={displayName}
        employeeName={employeeName}
        onClose={() => setShowModifyModal(false)}
        onConfirm={handleModifyConfirm}
      />

      {/* Toast提示 */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          onClose={() => setToastMessage('')}
        />
      )}
    </>
  );
}