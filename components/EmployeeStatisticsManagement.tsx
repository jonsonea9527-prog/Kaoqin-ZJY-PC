import { ChevronLeft, Plus, Search, X, AlertTriangle } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { PersonRoleSelector, SelectedItem } from './schedule-enhanced/shared/PersonRoleSelector';
import { StandardDrawer } from './shared/StandardDrawer';
import { toast } from 'sonner@2.0.3';

interface EmployeeStatisticsManagementProps {
  onBack: () => void;
}

interface EmployeeRuleData {
  id: number;
  name: string;
  timeDisplay: string;
  notifications: string;
  dateRange: string;
  dailyRecord: string;
  monthlySummary: string;
  applyScope: string;
  isDefault: boolean;
}

export function EmployeeStatisticsManagement({ onBack }: EmployeeStatisticsManagementProps) {
  const [searchValue, setSearchValue] = useState('');
  const [showDrawer, setShowDrawer] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  // 监听表单变化状态
  const [formChanged, setFormChanged] = useState(false);

  // 悬浮提示状态
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [tooltipContent, setTooltipContent] = useState('');
  const tooltipTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 规则数据列表 - 改为状态管理
  const [rulesData, setRulesData] = useState<EmployeeRuleData[]>([
    {
      id: -1,
      name: '默认规则',
      timeDisplay: '打卡按钮显示时间、打卡流水显示时间、打卡成功页显示时间、统计页面显示时间、班次显示上下班时间',
      notifications: '打卡提醒类通知、打卡结果类通知、规则变更类通知',
      dateRange: '当前月+前3个月',
      dailyRecord: '日统计',
      monthlySummary: '平均工时、出勤天数、出勤班次、休息天数、迟到、早退、缺卡、旷工、外勤、加班、补卡申请',
      applyScope: '全公司（设置了其他规则的除外）',
      isDefault: true,
    },
  ]);

  // 表单状态
  const [ruleName, setRuleName] = useState('');
  const [scopeType, setScopeType] = useState('部门/人员');
  const [dateRange, setDateRange] = useState('不限制');

  // 部门人员选择相关状态
  const [showPersonRoleSelector, setShowPersonRoleSelector] = useState(false);
  const [selectedDepartmentPersons, setSelectedDepartmentPersons] = useState<SelectedItem[]>([]);

  // 时间显示 - 多选
  const [timeDisplay, setTimeDisplay] = useState({
    punchButton: true,
    punchFlow: true,
    punchSuccess: true,
    statisticsPage: true,
    shiftTime: true,
  });

  // 员工接收的通知 - 多选
  const [notifications, setNotifications] = useState({
    punchReminder: true,
    punchResult: true,
    ruleChange: true,
  });

  // 每日记录 - 多选
  const [dailyRecord, setDailyRecord] = useState({
    dailyStats: true,
  });

  // 周月统计 - 多选
  const [monthlyStats, setMonthlyStats] = useState({
    avgWorkTime: true,
    attendanceDays: true,
    attendanceShifts: true,
    restDays: true,
    late: true,
    earlyLeave: true,
    missedPunch: true,
    absent: true,
    fieldWork: true,
    overtime: true,
    punchSupplementRequest: true,
  });

  // 根据搜索值过滤数据
  const filteredRulesData = rulesData.filter((rule) =>
    rule.name.toLowerCase().includes(searchValue.toLowerCase())
  );

  const clearSearch = () => {
    setSearchValue('');
  };

  // 重置表单
  const resetForm = () => {
    setRuleName('');
    setScopeType('部门/人员');
    setDateRange('不限制');
    setSelectedDepartmentPersons([]);
    setTimeDisplay({
      punchButton: true,
      punchFlow: true,
      punchSuccess: true,
      statisticsPage: true,
      shiftTime: true,
    });
    setNotifications({
      punchReminder: true,
      punchResult: true,
      ruleChange: true,
    });
    setDailyRecord({
      dailyStats: true,
    });
    setMonthlyStats({
      avgWorkTime: true,
      attendanceDays: true,
      attendanceShifts: true,
      restDays: true,
      late: true,
      earlyLeave: true,
      missedPunch: true,
      absent: true,
      fieldWork: true,
      overtime: true,
      punchSupplementRequest: true,
    });
    setFormChanged(false);
  };

  // 打开新增抽屉
  const handleAddNew = () => {
    resetForm();
    setEditingRuleId(null);
    setShowDrawer(true);
  };

  // 打开编辑抽屉
  const handleEdit = (rule: EmployeeRuleData) => {
    setEditingRuleId(rule.id);
    setRuleName(rule.name);
    setScopeType('部门/人员');
    setDateRange(rule.dateRange);
    // TODO: 根据实际存储的数据结构加载部门人员、checkbox状态等
    setShowDrawer(true);
  };

  // 渲染部门人员标签
  const renderDepartmentPersonTags = () => {
    const totalCount = selectedDepartmentPersons.length;
    
    if (totalCount === 0) return null;
    
    // 大于4个人员时的显示逻辑
    if (totalCount > 4) {
      const displayPersons = selectedDepartmentPersons.slice(0, 4);
      const remainingCount = totalCount - 4;
      
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayPersons.map(person => (
            <div 
              key={person.id}
              className="flex items-center rounded"
              style={{ 
                backgroundColor: '#EEEFF0', 
                padding: '2px 8px',
                fontSize: '14px',
                height: '24px',
                lineHeight: '24px',
                gap: '4px',
                flexShrink: 1,
                minWidth: 0
              }}
            >
              {person.type === 'department' ? (
                <svg t="1769742971761" className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                  <path d="M882.377 667.32h-59.739V512c0-19.775-16.067-35.843-35.842-35.843h-250.9V356.681h59.737c19.776 0 35.843-16.068 35.843-35.843V153.57c0-19.775-16.067-35.843-35.843-35.843H428.367c-19.776 0-35.843 16.068-35.843 35.843v167.267c0 19.775 16.067 35.843 35.843 35.843h59.738v119.476h-250.9c-19.776 0-35.843 16.068-35.843 35.843v155.32h-59.739c-19.775 0-35.842 16.067-35.842 35.842V870.43c0 19.775 16.067 35.843 35.842 35.843H308.89c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371h-59.738c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.266c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371H715.11c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.267c19.775 0 35.842-16.068 35.842-35.843V703.162c0-19.775-16.067-35.843-35.842-35.843zM440.314 165.518h143.372V308.89H440.314V165.52z m-143.371 549.59v143.372H153.57V715.11h143.372z m286.743 143.372H440.314V715.11h143.372V858.48z m286.743 0H727.057V715.11H870.43V858.48z" fill="#333333"></path>
                </svg>
              ) : (
                <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                  <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
                </svg>
              )}
              <span 
                style={{ 
                  color: '#333333',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0
                }}
              >
                {person.name}
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: '24px',
              padding: '0 8px',
              backgroundColor: '#EEEFF0',
              borderRadius: '2px',
              fontSize: '14px',
              color: '#333333',
              flexShrink: 0
            }}
          >
            +{remainingCount}个...
          </div>
        </div>
      );
    }
    
    // ≤4个人员时的显示逻辑
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedDepartmentPersons.map(person => (
          <div 
            key={person.id}
            className="flex items-center rounded"
            style={{ 
              backgroundColor: '#EEEFF0', 
              padding: '2px 8px',
              fontSize: '14px',
              height: '24px',
              lineHeight: '24px',
              gap: '4px',
              flexShrink: 1,
              minWidth: 0
            }}
          >
            {person.type === 'department' ? (
              <svg t="1769742971761" className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M882.377 667.32h-59.739V512c0-19.775-16.067-35.843-35.842-35.843h-250.9V356.681h59.737c19.776 0 35.843-16.068 35.843-35.843V153.57c0-19.775-16.067-35.843-35.843-35.843H428.367c-19.776 0-35.843 16.068-35.843 35.843v167.267c0 19.775 16.067 35.843 35.843 35.843h59.738v119.476h-250.9c-19.776 0-35.843 16.068-35.843 35.843v155.32h-59.739c-19.775 0-35.842 16.067-35.842 35.842V870.43c0 19.775 16.067 35.843 35.842 35.843H308.89c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371h-59.738c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.266c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371H715.11c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.267c19.775 0 35.842-16.068 35.842-35.843V703.162c0-19.775-16.067-35.843-35.842-35.843zM440.314 165.518h143.372V308.89H440.314V165.52z m-143.371 549.59v143.372H153.57V715.11h143.372z m286.743 143.372H440.314V715.11h143.372V858.48z m286.743 0H727.057V715.11H870.43V858.48z" fill="#333333"></path>
              </svg>
            ) : (
              <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
              </svg>
            )}
            <span 
              style={{ 
                color: '#333333',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                minWidth: 0
              }}
            >
              {person.name}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // 保存规则
  const handleSave = () => {
    if (!ruleName.trim()) {
      toast.error('规则名称不能为空');
      return;
    }

    // 生成规则内容文本
    const timeDisplayText = Object.entries(timeDisplay)
      .filter(([_, checked]) => checked)
      .map(([key]) => {
        const labels: { [key: string]: string } = {
          punchButton: '打卡按钮显示时间',
          punchFlow: '卡流水显示时间',
          punchSuccess: '打卡成功页显示时间',
          statisticsPage: '统计页面显示时间',
          shiftTime: '班次显示上下班时间',
        };
        return labels[key];
      })
      .join('、');

    const notificationsText = Object.entries(notifications)
      .filter(([_, checked]) => checked)
      .map(([key]) => {
        const labels: { [key: string]: string } = {
          punchReminder: '打卡提醒类通知',
          punchResult: '打卡结果类通知',
          ruleChange: '规则变更类通知',
        };
        return labels[key];
      })
      .join('、');

    const dailyRecordText = dailyRecord.dailyStats ? '日统计' : '';

    const monthlyStatsText = Object.entries(monthlyStats)
      .filter(([_, checked]) => checked)
      .map(([key]) => {
        const labels: { [key: string]: string } = {
          avgWorkTime: '平均工时',
          attendanceDays: '出勤天数',
          attendanceShifts: '出勤班次',
          restDays: '休息天数',
          late: '迟到',
          earlyLeave: '早退',
          missedPunch: '缺卡',
          absent: '旷工',
          fieldWork: '外勤',
          overtime: '加班',
          punchSupplementRequest: '补卡申请',
        };
        return labels[key];
      })
      .join('、');

    const applyScopeText = selectedDepartmentPersons.length > 0
      ? selectedDepartmentPersons.map(item => item.name).join('、')
      : '全公司';

    if (editingRuleId !== null) {
      // 编辑模式
      setRulesData(rulesData.map(rule =>
        rule.id === editingRuleId
          ? {
              ...rule,
              name: ruleName,
              timeDisplay: timeDisplayText,
              notifications: notificationsText,
              dateRange,
              dailyRecord: dailyRecordText,
              monthlySummary: monthlyStatsText,
              applyScope: applyScopeText,
            }
          : rule
      ));
    } else {
      // 新增模式
      const newRule: EmployeeRuleData = {
        id: Date.now(),
        name: ruleName,
        timeDisplay: timeDisplayText,
        notifications: notificationsText,
        dateRange,
        dailyRecord: dailyRecordText,
        monthlySummary: monthlyStatsText,
        applyScope: applyScopeText,
        isDefault: false,
      };
      setRulesData([...rulesData, newRule]);
    }

    setShowDrawer(false);
    resetForm();
    toast.success('规则保存成功');
  };

  // 显示删除确认弹窗
  const handleDeleteClick = (id: number) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  // 执行删除
  const handleConfirmDelete = () => {
    if (deleteTargetId !== null) {
      setRulesData(rulesData.filter(rule => rule.id !== deleteTargetId));
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
      toast.success('规则删除成功');
    }
  };

  // 处理悬浮提示显示
  const handleTooltipMouseEnter = (e: React.MouseEvent<HTMLDivElement>, rule: EmployeeRuleData) => {
    const content = `时间显示: ${rule.timeDisplay}
员工接收的通知: ${rule.notifications}
我的统计-可查看日期范围: ${rule.dateRange}
我的统计-每日记录: ${rule.dailyRecord}
我的统计-月度汇总: ${rule.monthlySummary}`;
    
    // 保存对当前元素的引用，避免在 setTimeout 回调中丢失
    const targetElement = e.currentTarget;
    
    tooltipTimeoutRef.current = setTimeout(() => {
      if (!targetElement) return;
      
      const rect = targetElement.getBoundingClientRect();
      const scrollX = window.scrollX || window.pageXOffset;
      const scrollY = window.scrollY || window.pageYOffset;
      
      setTooltipPosition({
        top: rect.top + scrollY - 10,
        left: rect.left + scrollX + rect.width / 2,
      });
      setTooltipContent(content);
      setTooltipVisible(true);
    }, 300);
  };

  // 处理悬浮提示隐藏
  const handleTooltipMouseLeave = () => {
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current);
    }
    setTooltipVisible(false);
  };

  // 清理定时器
  useEffect(() => {
    return () => {
      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="h-full w-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px，左右padding 24px */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>员工统计管理</h1>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-auto">
        <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '20px', paddingBottom: '250px' }}>
          {/* 操作栏 - 页面标准一规范 */}
          <div className="flex items-center justify-between" style={{ height: '32px', marginBottom: '16px' }}>
            {/* 新增按钮 */}
            <button 
              className="px-4 py-1.5 bg-[#0089FF] hover:bg-[#0077DD] text-white rounded flex items-center gap-1.5 transition-colors"
              onClick={handleAddNew}
              style={{ height: '32px' }}
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm">新增员工统计查看规则</span>
            </button>

            {/* 搜索框 */}
            <div className="relative w-64">
              <input
                type="text"
                placeholder="请输入规则名称"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-full px-3 py-1.5 pr-20 border border-gray-300 rounded text-sm focus:outline-none focus:border-[#0089FF] transition-colors"
              />
              {searchValue && (
                <button
                  onClick={clearSearch}
                  className="absolute right-10 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button className="absolute right-0 top-0 bottom-0 px-3 bg-gray-100 border border-l-0 border-gray-300 rounded-r hover:bg-gray-200 transition-colors">
                <Search className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>

          {/* 表格 - 距操作栏13px */}
          <div className="rounded overflow-hidden" style={{ marginTop: '13px', borderTop: '1px solid #E5E5E5', borderBottom: '1px solid #E5E5E5' }}>
            <div className="overflow-x-auto">
              <table className="w-full" style={{ minWidth: '100%', tableLayout: 'auto', borderCollapse: 'collapse' }}>
                <colgroup>
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '280px' }} />
                  <col />
                  <col style={{ width: '132px' }} />
                </colgroup>
                <thead style={{ backgroundColor: '#F1F2F3' }}>
                  <tr>
                    <th 
                      className="text-left text-sm sticky left-0 z-10"
                      style={{ 
                        color: '#171A1D99', 
                        fontWeight: 500,
                        height: '42px',
                        padding: '0 16px',
                        borderBottom: '1px solid #F0F0F0',
                        backgroundColor: '#F1F2F3'
                      }}
                    >
                      名称
                    </th>
                    <th 
                      className="text-left text-sm"
                      style={{ 
                        color: '#171A1D99', 
                        fontWeight: 500,
                        height: '42px',
                        padding: '0 16px',
                        borderBottom: '1px solid #F0F0F0'
                      }}
                    >
                      规则内容
                    </th>
                    <th 
                      className="text-left text-sm"
                      style={{ 
                        color: '#171A1D99', 
                        fontWeight: 500,
                        height: '42px',
                        padding: '0 16px',
                        borderBottom: '1px solid #F0F0F0'
                      }}
                    >
                      应用范围
                    </th>
                    <th 
                      className="text-left text-sm sticky right-0 z-10"
                      style={{ 
                        color: '#171A1D99', 
                        fontWeight: 500,
                        height: '42px',
                        padding: '0 16px',
                        borderBottom: '1px solid #F0F0F0',
                        backgroundColor: '#F1F2F3'
                      }}
                    >
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {filteredRulesData.map((rule) => (
                    <tr 
                      key={rule.id} 
                      className="transition-colors cursor-pointer"
                      style={{ borderBottom: '1px solid #F0F0F0' }}
                      onClick={() => handleEdit(rule)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#EAEBED';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'white';
                      }}
                    >
                      <td 
                        className="text-sm sticky left-0 z-10"
                        style={{ color: '#262626', verticalAlign: 'middle', backgroundColor: 'inherit', padding: '16px' }}
                      >
                        {rule.name}
                      </td>
                      <td 
                        className="text-sm"
                        style={{ color: '#595959', verticalAlign: 'middle', padding: '16px' }}
                      >
                        <div 
                          className="space-y-1 cursor-help"
                          onMouseEnter={(e) => handleTooltipMouseEnter(e, rule)}
                          onMouseLeave={handleTooltipMouseLeave}
                        >
                          <div>时间显示: {rule.timeDisplay}</div>
                          <div>员工接收的通知: {rule.notifications}</div>
                          <div>我的统计-可查看日期范围: {rule.dateRange}</div>
                          <div>我的统计-每日记录: {rule.dailyRecord}</div>
                          <div>我的统计-月度汇总: {rule.monthlySummary}</div>
                        </div>
                      </td>
                      <td 
                        className="text-sm"
                        style={{ color: '#595959', verticalAlign: 'middle', padding: '16px' }}
                      >
                        {rule.applyScope}
                      </td>
                      <td 
                        className="text-sm sticky right-0 z-10"
                        style={{ verticalAlign: 'middle', backgroundColor: 'inherit', padding: '16px' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center gap-3 flex-nowrap">
                          <button 
                            className="hover:underline"
                            style={{ color: '#1890FF', fontSize: '14px', background: 'none', border: 'none', cursor: 'pointer', padding: 0, whiteSpace: 'nowrap' }}
                            onClick={() => handleEdit(rule)}
                          >
                            编辑
                          </button>
                          <button
                            className={rule.isDefault ? '' : 'hover:underline'}
                            style={{ 
                              color: rule.isDefault ? '#D9D9D9' : '#1890FF',
                              fontSize: '14px',
                              background: 'none',
                              border: 'none',
                              cursor: rule.isDefault ? 'not-allowed' : 'pointer',
                              padding: 0,
                              whiteSpace: 'nowrap'
                            }}
                            disabled={rule.isDefault}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteClick(rule.id);
                            }}
                          >
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 分页器 */}
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-gray-600">共{filteredRulesData.length}项</span>
            <div className="flex items-center gap-1">
              <button
                disabled
                className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded bg-white text-gray-300 cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-[#0089FF] rounded bg-white text-[#0089FF] text-sm">
                1
              </button>
              <button
                disabled
                className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded bg-white text-gray-300 cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4 rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 右侧抽屉弹窗 - 使用StandardDrawer */}
      <StandardDrawer
        open={showDrawer}
        onOpenChange={setShowDrawer}
        title={editingRuleId !== null ? '编辑员工统计查看规则' : '新增员工统计查看规则'}
        width="610px"
        showFooter={true}
        onConfirm={handleSave}
        onCancel={() => {
          setShowDrawer(false);
          resetForm();
        }}
        confirmText="保存"
        cancelText="取消"
        shouldConfirmClose={formChanged}
        closeConfirmText="你修改的设置尚未保存，确定要离开吗？"
        contentClassName="bg-white"
      >
        <div className="px-6 py-6">
          {/* 规则名称 */}
          <div className="mb-6">
            <label className="block mb-2">
              <span className="text-red-500">*</span>
              <span className="text-sm text-gray-900"> 规则名称</span>
            </label>
            <div className="relative w-[200px]">
              <input
                type="text"
                value={ruleName}
                onChange={(e) => {
                  setRuleName(e.target.value);
                  setFormChanged(true);
                }}
                placeholder="请输入"
                maxLength={30}
                className="w-full px-3 border border-gray-300 rounded focus:outline-none focus:border-blue-400 text-sm"
                style={{ height: '32px' }}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                {ruleName.length}/30
              </span>
            </div>
          </div>

          {/* 应用范围 */}
          <div className="mb-6">
            <label className="block mb-2 text-sm text-gray-900">应用范围</label>
            <div className="flex gap-3">
              {/* 选择框 - 120px */}
              <select
                value={scopeType}
                onChange={(e) => {
                  setScopeType(e.target.value);
                  setFormChanged(true);
                }}
                className="px-3 border border-gray-300 rounded bg-white focus:outline-none focus:border-blue-400 text-sm appearance-none cursor-pointer"
                style={{
                  width: '120px',
                  height: '32px',
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundSize: '1.5em 1.5em',
                  backgroundRepeat: 'no-repeat'
                }}
              >
                <option>部门/人员</option>
              </select>

              {/* 输入框 - 432px */}
              <button
                onClick={() => setShowPersonRoleSelector(true)}
                className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm"
                style={{ width: '432px', height: '32px' }}
              >
                {selectedDepartmentPersons.length > 0 ? (
                  renderDepartmentPersonTags()
                ) : (
                  <span className="text-gray-400">请选择</span>
                )}
              </button>
            </div>
          </div>

          {/* 时间显示 */}
          <div className="mb-6">
            <label className="block mb-3 text-sm text-gray-900">时间显示</label>
            <div className="grid grid-cols-3 gap-3">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={timeDisplay.punchButton}
                  onChange={(e) => {
                    setTimeDisplay({ ...timeDisplay, punchButton: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">打卡按钮显示时间</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={timeDisplay.punchFlow}
                  onChange={(e) => {
                    setTimeDisplay({ ...timeDisplay, punchFlow: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">打卡流水显示时间</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={timeDisplay.punchSuccess}
                  onChange={(e) => {
                    setTimeDisplay({ ...timeDisplay, punchSuccess: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">打卡成功页显示时间</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={timeDisplay.statisticsPage}
                  onChange={(e) => {
                    setTimeDisplay({ ...timeDisplay, statisticsPage: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">统计页面显示时间</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={timeDisplay.shiftTime}
                  onChange={(e) => {
                    setTimeDisplay({ ...timeDisplay, shiftTime: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">班次显��上下班时间</span>
              </label>
            </div>
          </div>

          {/* 员工接收的通知 */}
          <div className="mb-6">
            <label className="block mb-3 text-sm text-gray-900">员工接收的通知</label>
            <div className="grid grid-cols-3 gap-3">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.punchReminder}
                  onChange={(e) => {
                    setNotifications({ ...notifications, punchReminder: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">打卡提醒类通知</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.punchResult}
                  onChange={(e) => {
                    setNotifications({ ...notifications, punchResult: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">打卡结果类通知</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.ruleChange}
                  onChange={(e) => {
                    setNotifications({ ...notifications, ruleChange: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">规则变更类通知</span>
              </label>
            </div>
          </div>

          {/* 可查看日期范围 */}
          <div className="mb-6">
            <label className="block mb-2 text-sm text-gray-900">可查看日期范围</label>
            <select
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.target.value);
                setFormChanged(true);
              }}
              className="w-full px-3 border border-gray-300 rounded bg-white focus:outline-none focus:border-blue-400 text-sm appearance-none cursor-pointer"
              style={{
                height: '32px',
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundSize: '1.5em 1.5em',
                backgroundRepeat: 'no-repeat'
              }}
            >
              <option>不限制</option>
              <option>当前月</option>
              <option>当前月+前1个月</option>
              <option>当前月+前3个月</option>
              <option>当前月+前5个月</option>
            </select>
          </div>

          {/* 日统计 */}
          <div className="mb-6">
            <label className="block mb-3 text-sm text-gray-900">日统计</label>
            <div className="grid grid-cols-4 gap-3">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={dailyRecord.dailyStats}
                  onChange={(e) => {
                    setDailyRecord({ ...dailyRecord, dailyStats: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">有效打卡记录</span>
              </label>
            </div>
          </div>

          {/* 周月统计 */}
          <div className="mb-6">
            <label className="block mb-3 text-sm text-gray-900">周月统计</label>
            <div className="grid grid-cols-4 gap-3">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.avgWorkTime}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, avgWorkTime: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">平均工时</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.attendanceDays}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, attendanceDays: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">出勤天数</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.attendanceShifts}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, attendanceShifts: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">出勤班次</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.restDays}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, restDays: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">休息天数</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.late}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, late: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">迟到</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.earlyLeave}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, earlyLeave: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">早退</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.missedPunch}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, missedPunch: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">缺卡</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.absent}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, absent: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">旷工</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.fieldWork}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, fieldWork: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">外勤</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.overtime}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, overtime: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">加班</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={monthlyStats.punchSupplementRequest}
                  onChange={(e) => {
                    setMonthlyStats({ ...monthlyStats, punchSupplementRequest: e.target.checked });
                    setFormChanged(true);
                  }}
                  className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  style={{ accentColor: '#1890FF' }}
                />
                <span className="ml-2 text-sm text-gray-900">补卡申请</span>
              </label>
            </div>
          </div>
        </div>
      </StandardDrawer>

      {/* 部门人员选择器 */}
      {showPersonRoleSelector && (
        <PersonRoleSelector
          isOpen={showPersonRoleSelector}
          onClose={() => setShowPersonRoleSelector(false)}
          onConfirm={(items) => {
            setSelectedDepartmentPersons(items);
            setShowPersonRoleSelector(false);
            setFormChanged(true);
          }}
          title="选择部门/人员"
          initialSelected={selectedDepartmentPersons}
          allowSelectDepartment={true}
        />
      )}

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(86,85,85,0.15)] bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl w-[400px]">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <AlertTriangle className="w-6 h-6 text-orange-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">确定要删除此规则吗？</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 rounded-b-lg">
              <button
                className="px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-200 rounded transition-colors"
                onClick={() => setShowDeleteConfirm(false)}
              >
                取消
              </button>
              <button
                className="px-4 py-1.5 text-sm text-white bg-red-500 hover:bg-red-600 rounded transition-colors"
                onClick={handleConfirmDelete}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 黑底白字悬浮提示 */}
      {tooltipVisible && (
        <div
          className="fixed z-[1000] transition-opacity duration-200"
          style={{
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left}px`,
            transform: 'translate(-50%, -100%)',
            pointerEvents: 'none',
          }}
        >
          {/* 提示框主体 */}
          <div
            className="bg-[#000000] text-white rounded shadow-lg"
            style={{
              padding: '8px 12px',
              fontSize: '12px',
              lineHeight: '1.5',
              maxWidth: '400px',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {tooltipContent}
          </div>
          
          {/* 小三角箭头 */}
          <div
            style={{
              position: 'absolute',
              bottom: '-6px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 0,
              height: 0,
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent',
              borderTop: '6px solid #000000',
            }}
          />
        </div>
      )}
    </div>
  );
}