import { ChevronLeft, Plus, Search, X, Info, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { PersonRoleSelector, SelectedItem } from './schedule-enhanced/shared/PersonRoleSelector';
import { PersonSelectorModal } from './schedule-enhanced/PersonSelectorModal';
import { StandardDrawer } from './shared/StandardDrawer';
import { InfoTooltip } from './ui/info-tooltip';
import { toast } from 'sonner@2.0.3';

interface TeamStatisticsManagementProps {
  onBack: () => void;
}

interface TeamRuleData {
  id: number;
  name: string;
  viewRoles: string;
  dateRange: string;
  statisticsCycle: string;
  dailyStats: string;
  monthlyStats: string;
  applyScope: string;
  isDefault: boolean;
}

// 人员类型定义
interface Person {
  id: string;
  name: string;
  avatar: string;
  avatarColor?: string;
}

export function TeamStatisticsManagement({ onBack }: TeamStatisticsManagementProps) {
  const [searchValue, setSearchValue] = useState('');
  const [showDrawer, setShowDrawer] = useState(false);
  const [showPersonRoleSelector, setShowPersonRoleSelector] = useState(false);
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteRuleId, setDeleteRuleId] = useState<number | null>(null);
  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);
  const [showViewDrawer, setShowViewDrawer] = useState(false);
  const [viewingRule, setViewingRule] = useState<TeamRuleData | null>(null);

  // 监听表单变化状态
  const [ruleFormChanged, setRuleFormChanged] = useState(false);

  // 表格数据 - 改为状态管理
  const [rulesData, setRulesData] = useState<TeamRuleData[]>([
    {
      id: -1,
      name: '团队统计字段默认规则',
      viewRoles: '主管理员、子管理员、考勤组子负责人、主管',
      dateRange: '当前月+前1个月',
      statisticsCycle: '统计周期:1',
      dailyStats: '平均工时、加班',
      monthlyStats: '平均工时、迟到、早退、缺卡、旷工、外勤、加班、假期、出差、外出、导出',
      applyScope: '全公司（设置了其他规则的除外）',
      isDefault: true,
    },
  ]);

  // 表单状态
  const [ruleName, setRuleName] = useState('');
  const [scopeType, setScopeType] = useState('部门/人员');
  const [scopeValue, setScopeValue] = useState('未设置');
  const [responsible, setResponsible] = useState('孙成');
  const [dateRange, setDateRange] = useState('不限制');

  // 部门人员选择相关状态
  const [selectedDepartmentPersons, setSelectedDepartmentPersons] = useState<SelectedItem[]>([]);
  
  // 负责人选择相关状态 - 默认选择"赵佳宇"
  const [selectedPersons, setSelectedPersons] = useState<Person[]>([
    { id: '6', name: '赵佳宇', avatar: '赵', avatarColor: '#FF6B4A' }
  ]);

  // 可查看角色 - 多选
  const [viewRoles, setViewRoles] = useState({
    mainAdmin: true,  // 主管理员默认勾选
    subAdmin: true,
    groupLeader: true,
    supervisor: true,
  });

  // 每日统计 - 多选
  const [dailyStats, setDailyStats] = useState({
    avgWorkTime: true,
    overtime: true,
  });

  // 月度汇总 - 多选
  const [monthlyStats, setMonthlyStats] = useState({
    avgWorkTime: true,
    late: true,
    earlyLeave: true,
    missedPunch: true,
    absent: true,
    fieldWork: true,
    overtime: true,
    leave: true,
    businessTrip: true,
    goOut: true,
    export: true,
  });

  // 监听表单变化
  useEffect(() => {
    const hasChange = 
      ruleName !== '' || 
      selectedDepartmentPersons.length > 0 ||
      selectedPersons.length > 0 ||
      !viewRoles.subAdmin ||
      !viewRoles.groupLeader ||
      !viewRoles.supervisor ||
      dateRange !== '不限制';
    
    setRuleFormChanged(hasChange);
  }, [ruleName, selectedDepartmentPersons, selectedPersons, viewRoles, dateRange]);

  const clearSearch = () => {
    setSearchValue('');
  };

  // 重置表单数据
  const resetForm = () => {
    setRuleName('');
    setSelectedDepartmentPersons([]);
    setSelectedPersons([]);
    setViewRoles({
      mainAdmin: true,
      subAdmin: true,
      groupLeader: true,
      supervisor: true,
    });
    setDateRange('不限制');
    setDailyStats({
      avgWorkTime: true,
      overtime: true,
    });
    setMonthlyStats({
      avgWorkTime: true,
      late: true,
      earlyLeave: true,
      missedPunch: true,
      absent: true,
      fieldWork: true,
      overtime: true,
      leave: true,
      businessTrip: true,
      goOut: true,
      export: true,
    });
    setEditingRuleId(null);
  };

  // 打开新增/编辑抽屉
  const handleOpenDrawer = (ruleId: number | null = null) => {
    if (ruleId !== null) {
      // 编辑模式 - 加载数据
      const rule = rulesData.find(r => r.id === ruleId);
      if (rule) {
        setRuleName(rule.name);
        // 这里可以加载其他字段数
        setEditingRuleId(ruleId);
      }
    } else {
      // 新增模式 - 重置表单
      resetForm();
    }
    setShowDrawer(true);
  };

  // 关闭抽屉
  const handleCloseDrawer = () => {
    setShowDrawer(false);
    resetForm();
  };

  // 保存规则
  const handleSaveRule = () => {
    // 验证规则名称
    if (!ruleName.trim()) {
      toast.error('规则名称不能为空');
      return;
    }

    // 构建可查看角色文本
    const viewRolesText = [
      viewRoles.mainAdmin ? '主管理员' : null,
      viewRoles.subAdmin ? '子管理员' : null,
      viewRoles.groupLeader ? '考勤组子负责人' : null,
      viewRoles.supervisor ? '主管' : null,
    ].filter(Boolean).join('、');

    // 构建每日统计文本
    const dailyStatsText = [
      dailyStats.avgWorkTime ? '平均工时' : null,
      dailyStats.overtime ? '加班' : null,
    ].filter(Boolean).join('、');

    // 构建月度汇总文本
    const monthlyStatsText = [
      monthlyStats.avgWorkTime ? '平均工时' : null,
      monthlyStats.late ? '迟到' : null,
      monthlyStats.earlyLeave ? '早退' : null,
      monthlyStats.missedPunch ? '缺卡' : null,
      monthlyStats.absent ? '旷工' : null,
      monthlyStats.fieldWork ? '外勤' : null,
      monthlyStats.overtime ? '加班' : null,
      monthlyStats.leave ? '假期' : null,
      monthlyStats.businessTrip ? '出差' : null,
      monthlyStats.goOut ? '外出' : null,
      monthlyStats.export ? '导出' : null,
    ].filter(Boolean).join('、');

    // 构建应用范围文本
    const applyScopeText = selectedDepartmentPersons.length > 0
      ? selectedDepartmentPersons.map(item => item.name).join('、')
      : '全公司';

    if (editingRuleId !== null) {
      // 编辑模式 - 更新数据
      setRulesData(rulesData.map(rule => 
        rule.id === editingRuleId
          ? {
              ...rule,
              name: ruleName,
              viewRoles: viewRolesText,
              dateRange: dateRange,
              statisticsCycle: '统计周期:1',
              dailyStats: dailyStatsText,
              monthlyStats: monthlyStatsText,
              applyScope: applyScopeText,
            }
          : rule
      ));
    } else {
      // 新增模式 - 添加数据
      const newRule: TeamRuleData = {
        id: Date.now(), // 使用时间戳作为临时ID
        name: ruleName,
        viewRoles: viewRolesText,
        dateRange: dateRange,
        statisticsCycle: '统计周期:1',
        dailyStats: dailyStatsText,
        monthlyStats: monthlyStatsText,
        applyScope: applyScopeText,
        isDefault: false,
      };
      setRulesData([...rulesData, newRule]);
    }

    handleCloseDrawer();
  };

  // 根据搜索值过滤数据
  const filteredRulesData = rulesData.filter((rule) =>
    rule.name.toLowerCase().includes(searchValue.toLowerCase())
  );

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

  // 渲染负责人标签（复刻 AddHolidayCalendarRuleDialog.tsx 的样式）
  const renderPersonTags = () => {
    const totalCount = selectedPersons.length;
    
    // 大于5个人员时的显示逻辑
    if (totalCount > 5) {
      const displayPersons = selectedPersons.slice(0, 4);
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
              <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
              </svg>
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
            +{remainingCount}个人员
          </div>
        </div>
      );
    }
    
    // ≤5个人员时的显示逻辑
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedPersons.map(person => (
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
            <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
              <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
            </svg>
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
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>团队统计管理</h1>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 内容区 - 页面标准一规范：距标题栏20px，左右padding 24px */}
        <div style={{ marginTop: '20px', paddingLeft: '24px', paddingRight: '24px', paddingBottom: '24px' }}>
          {/* 操作栏 - 高度32px */}
          <div className="flex items-center justify-between h-[32px]">
            {/* 新增按钮 */}
            <button 
              className="px-4 py-1.5 bg-[#0089FF] hover:bg-[#0077DD] text-white rounded flex items-center gap-1.5 transition-colors"
              onClick={() => handleOpenDrawer()}
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm">新增团队统计查看规则</span>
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
                      onClick={() => handleOpenDrawer(rule.id)}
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
                        <div className="space-y-1">
                          <div>可查看角色: {rule.viewRoles}</div>
                          <div>可查看期范围: {rule.dateRange}</div>
                          <div>统计周期: {rule.statisticsCycle}</div>
                          <div>每日统计: {rule.dailyStats}</div>
                          <div>月度汇总: {rule.monthlyStats}</div>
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
                            onClick={() => handleOpenDrawer(rule.id)}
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
                            onClick={() => {
                              setDeleteRuleId(rule.id);
                              setShowDeleteModal(true);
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
        onOpenChange={(open) => {
          if (!open) {
            handleCloseDrawer();
          }
        }}
        title={editingRuleId !== null ? '编辑团队统计查看规则' : '新增团队统计查看规则'}
        showFooter={true}
        onConfirm={handleSaveRule}
        onCancel={handleCloseDrawer}
        confirmText="保存"
        cancelText="取消"
        shouldConfirmClose={ruleFormChanged}
        closeConfirmText="你修改的设置尚未保存，确定要离开吗？"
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
              onChange={(e) => setRuleName(e.target.value)}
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
              onChange={(e) => setScopeType(e.target.value)}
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

        {/* 可查看角色 */}
        <div className="mb-6">
          <label className="block mb-3 text-sm text-gray-900">可查看角色</label>
          <div className="flex gap-6">
            <label className="flex items-center cursor-not-allowed opacity-50">
              <input
                type="checkbox"
                checked={viewRoles.mainAdmin}
                disabled
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-not-allowed"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">主管理员</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={viewRoles.subAdmin}
                onChange={(e) => setViewRoles({ ...viewRoles, subAdmin: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">子管理员</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={viewRoles.groupLeader}
                onChange={(e) => setViewRoles({ ...viewRoles, groupLeader: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">考勤组子负责人</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={viewRoles.supervisor}
                onChange={(e) => setViewRoles({ ...viewRoles, supervisor: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">主管</span>
            </label>
          </div>
        </div>

        {/* 负责人 */}
        <div className="mb-6">
          <label className="block mb-2 text-sm text-gray-900 flex items-center gap-1">
            负责人
            <InfoTooltip content="负责人可以删除修改规则并设置应用范围，默认为规则的创建者，也可以添加其他的管理者协同管理" />
          </label>
          <div
            onClick={() => setShowPersonSelector(true)}
            className="w-full border border-gray-300 rounded bg-white hover:bg-gray-50 cursor-pointer transition-colors flex items-center"
            style={{ height: '32px', padding: '0 11px' }}
          >
            {selectedPersons.length > 0 ? (
              renderPersonTags()
            ) : (
              <span className="text-gray-400">未设置</span>
            )}
          </div>
        </div>

        {/* 可查看日期范围 */}
        <div className="mb-6">
          <label className="block mb-2 text-sm text-gray-900">可查看日期范围</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 border border-gray-300 rounded bg-white focus:outline-none focus:border-blue-400 text-sm appearance-none cursor-pointer"
            style={{
              width: '160px',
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

        {/* 每日统计 */}
        <div className="mb-6">
          <label className="block mb-3 text-sm text-gray-900">每日统计</label>
          <div className="grid grid-cols-4 gap-3">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={dailyStats.avgWorkTime}
                onChange={(e) => setDailyStats({ ...dailyStats, avgWorkTime: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">平均工时</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={dailyStats.overtime}
                onChange={(e) => setDailyStats({ ...dailyStats, overtime: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">加班</span>
            </label>
          </div>
        </div>

        {/* 月度汇总 */}
        <div className="mb-6">
          <label className="block mb-3 text-sm text-gray-900">月度汇总</label>
          <div className="grid grid-cols-4 gap-3">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.avgWorkTime}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, avgWorkTime: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">平均工时</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.late}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, late: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">迟到</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.earlyLeave}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, earlyLeave: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">早退</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.missedPunch}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, missedPunch: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">缺卡</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.absent}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, absent: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">旷工</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.fieldWork}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, fieldWork: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">外勤</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.overtime}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, overtime: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">加班</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.leave}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, leave: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">假期</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.businessTrip}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, businessTrip: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">出差</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.goOut}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, goOut: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">外出</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={monthlyStats.export}
                onChange={(e) => setMonthlyStats({ ...monthlyStats, export: e.target.checked })}
                className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                style={{ accentColor: '#1890FF' }}
              />
              <span className="ml-2 text-sm text-gray-900">导出</span>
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
          }}
          title="选择部门/人员"
          showTabs={true}
          allowSelectDepartment={true}
          defaultTab="org"
          initialSelected={selectedDepartmentPersons}
        />
      )}

      {/* 负责人选择器 */}
      {showPersonSelector && (
        <PersonSelectorModal
          isOpen={showPersonSelector}
          onClose={() => setShowPersonSelector(false)}
          selectedPersons={selectedPersons}
          onConfirm={(persons) => {
            setSelectedPersons(persons);
            setShowPersonSelector(false);
          }}
          minSelection={1}
        />
      )}

      {/* 查看规则侧边栏 - 使用 StandardDrawer */}
      <StandardDrawer
        open={showViewDrawer}
        onOpenChange={(open) => {
          if (!open) {
            setShowViewDrawer(false);
            setViewingRule(null);
          }
        }}
        title="查看团队统计规则"
        showFooter={false}
      >
        <div className="px-6 py-6">
        {viewingRule && (
          <div className="space-y-6">
            {/* 规则名称 */}
            <div>
              <label className="block mb-2 text-sm text-gray-700">规则名称</label>
              <div className="text-sm text-gray-900">{viewingRule.name}</div>
            </div>

            {/* 应用范围 */}
            <div>
              <label className="block mb-2 text-sm text-gray-700">应用范围</label>
              <div className="text-sm text-gray-900">{viewingRule.applyScope}</div>
            </div>

            {/* 可查看角色 */}
            <div>
              <label className="block mb-2 text-sm text-gray-700">可查看角色</label>
              <div className="text-sm text-gray-900">{viewingRule.viewRoles}</div>
            </div>

            {/* 可查看日期范围 */}
            <div>
              <label className="block mb-2 text-sm text-gray-700">可查看日期范围</label>
              <div className="text-sm text-gray-900">{viewingRule.dateRange}</div>
            </div>

            {/* 统计周期 */}
            <div>
              <label className="block mb-2 text-sm text-gray-700">统计周期</label>
              <div className="text-sm text-gray-900">{viewingRule.statisticsCycle}</div>
            </div>

            {/* 每日统计 */}
            <div>
              <label className="block mb-2 text-sm text-gray-700">每日统计</label>
              <div className="text-sm text-gray-900">{viewingRule.dailyStats}</div>
            </div>

            {/* 月度汇总 */}
            <div>
              <label className="block mb-2 text-sm text-gray-700">月度汇总</label>
              <div className="text-sm text-gray-900">{viewingRule.monthlyStats}</div>
            </div>
          </div>
        )}
        </div>
      </StandardDrawer>

      {/* 删除确认弹窗 - 标准样式 */}
      {showDeleteModal && (
        <>
          {/* 遮罩层 */}
          <div 
            className="fixed inset-0 bg-[rgba(0,0,0,0.18)] bg-opacity-50 z-[60]"
            onClick={() => setShowDeleteModal(false)}
          />
          
          {/* 弹窗 */}
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl z-[61] w-[400px]">
            <div className="p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-gray-900">确定要删除此团队统计查规则吗？</p>
                </div>
              </div>
              
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-1.5 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    if (deleteRuleId !== null) {
                      setRulesData(rulesData.filter(rule => rule.id !== deleteRuleId));
                    }
                    setShowDeleteModal(false);
                  }}
                  className="px-4 py-1.5 bg-[#1677ff] text-white rounded text-sm hover:bg-[#0f6edb] transition-colors"
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}