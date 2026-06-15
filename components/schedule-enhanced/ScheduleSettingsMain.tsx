import { ArrowLeft, Search, Plus, X } from 'lucide-react';
import { useState, useEffect, useRef, useMemo } from 'react';
import { Pagination } from './shared/Pagination';
import { DrawerSidebar } from './shared/DrawerSidebar';
import { ComplianceSettingsModal } from '../ComplianceSettingsModal';
import { AutoBreakTimeModal } from './AutoBreakTimeModal';
import { NumberSelectDropdown } from './NumberSelectDropdown';
import { TimeSelectDropdown } from './TimeSelectDropdown';
import { SchedulePersonSelector, SelectedItem } from './shared/SchedulePersonSelector';
import { MemberOnlySelector } from './shared/MemberOnlySelector';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from './shared/AttendanceGroupSelector';
import { TeamMemberSelector, SelectedMember } from './shared/TeamMemberSelector';
import { ApprovalProcessPage } from './ApprovalProcessPage';
import { toast } from 'sonner';
import autoSkipImage from 'figma:asset/c7d76ca193ca05e44f67b7784c7cddc44e466ad0.png';

interface ScheduleSettingsMainProps {
  onBack: () => void;
}

// 排班规则数据类型
interface ScheduleRule {
  id: number;
  name: string;
  rules: {
    title: string;
    content: string;
  }[];
  scope: string;
  totalRules: number;
}

// 排班人数据类型
interface SchedulePerson {
  id: number;
  person: string;
  scope: string;
}

// 班组设置数据类型
interface TeamSetting {
  id: number;
  name: string;
  members: string;
  scope: string;
}

// 周期排班数据类型
interface CycleSchedule {
  id: number;
  name: string;
  cycleDays: number;
  daySchedules: string[];
  scope: string;
  attendanceGroup: string;
  autoSkipEnabled: boolean;
  skipOptions: string[];
}

// 合规性设置数据类型
export interface ComplianceSettings {
  dailyWorkday: { enabled: boolean; hours: string };
  dailyRestday: { enabled: boolean; hours: string };
  dailyHoliday: { enabled: boolean; hours: string };
  weeklyWorkday: { enabled: boolean; hours: string };
  monthlyWorkday: { enabled: boolean; hours: string };
  consecutiveLimitType: string;
  consecutiveDays: string;
  monthlyVacationType: string;
  vacationMinDays: string;
  vacationMaxDays: string;
  warnings: Array<{ id: number; period: string; hours: number }>;
}

export function ScheduleSettingsMain({ onBack }: ScheduleSettingsMainProps) {
  // 页面切换状态
  const [showApprovalProcess, setShowApprovalProcess] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'rules' | 'schedulers' | 'teams' | 'cycle'>('rules');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ScheduleRule | null>(null);
  const [isSchedulerDrawerOpen, setIsSchedulerDrawerOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingRule, setDeletingRule] = useState<ScheduleRule | null>(null);
  const [isComplianceModalOpen, setIsComplianceModalOpen] = useState(false);
  const [isAutoBreakTimeModalOpen, setIsAutoBreakTimeModalOpen] = useState(false);
  
  // 排班人编辑和删除状态
  const [isEditSchedulerDrawerOpen, setIsEditSchedulerDrawerOpen] = useState(false);
  const [editingScheduler, setEditingScheduler] = useState<SchedulePerson | null>(null);
  const [isDeleteSchedulerModalOpen, setIsDeleteSchedulerModalOpen] = useState(false);
  const [deletingScheduler, setDeletingScheduler] = useState<SchedulePerson | null>(null);
  
  // 班组相关状态
  const [isTeamDrawerOpen, setIsTeamDrawerOpen] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [selectedAttendanceGroup, setSelectedAttendanceGroup] = useState('');
  const [selectedTeamMembers, setSelectedTeamMembers] = useState<Array<{id: string, name: string}>>([]);
  const [isSelectTeamMemberModalOpen, setIsSelectTeamMemberModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamSetting | null>(null);
  const [isDeleteTeamModalOpen, setIsDeleteTeamModalOpen] = useState(false);
  const [deletingTeam, setDeletingTeam] = useState<TeamSetting | null>(null);
  
  // 班组表单验证状态
  const [teamNameTouched, setTeamNameTouched] = useState(false);
  const [attendanceGroupTouched, setAttendanceGroupTouched] = useState(false);
  const [teamNameError, setTeamNameError] = useState(false);
  const [attendanceGroupError, setAttendanceGroupError] = useState(false);
  
  // 周期排班相关状态
  const [isCycleDrawerOpen, setIsCycleDrawerOpen] = useState(false);
  const [cycleName, setCycleName] = useState('');
  const [cycleDays, setCycleDays] = useState(2);
  const [cycleAttendanceGroup, setCycleAttendanceGroup] = useState('');
  const [autoSkipEnabled, setAutoSkipEnabled] = useState(false);
  const [skipOptions, setSkipOptions] = useState<string[]>([]);
  const [dayShifts, setDayShifts] = useState<{[key: number]: string[]}>({
    1: [],
    2: []
  });
  const [openDropdownDay, setOpenDropdownDay] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [editingCycle, setEditingCycle] = useState<CycleSchedule | null>(null);
  const [isDeleteCycleModalOpen, setIsDeleteCycleModalOpen] = useState(false);
  const [deletingCycle, setDeletingCycle] = useState<CycleSchedule | null>(null);
  
  // 周期排班验证状态
  const [cycleNameError, setCycleNameError] = useState(false);
  const [cycleAttendanceGroupError, setCycleAttendanceGroupError] = useState(false);
  const [dayShiftsErrors, setDayShiftsErrors] = useState<{[key: number]: boolean}>({});
  const [skipOptionsError, setSkipOptionsError] = useState(false);
  
  // 合规性设置状态
  const [complianceSettings, setComplianceSettings] = useState<ComplianceSettings>({
    dailyWorkday: { enabled: true, hours: '' },
    dailyRestday: { enabled: true, hours: '' },
    dailyHoliday: { enabled: false, hours: '' },
    weeklyWorkday: { enabled: false, hours: '' },
    monthlyWorkday: { enabled: false, hours: '' },
    consecutiveLimitType: '不限制',
    consecutiveDays: '',
    monthlyVacationType: '不限制',
    vacationMinDays: '',
    vacationMaxDays: '',
    warnings: []
  });
  
  // 侧边栏表单状态
  const [scheduleCycleType, setScheduleCycleType] = useState('当月');
  const [scheduleCycleDay, setScheduleCycleDay] = useState('2');
  const [enableMultipleShifts, setEnableMultipleShifts] = useState(true);
  const [enableNoPunchBetweenShifts, setEnableNoPunchBetweenShifts] = useState(true);
  const [enablePreEntryRestriction, setEnablePreEntryRestriction] = useState(true);
  const [enableTemporarySchedule, setEnableTemporarySchedule] = useState(true);
  const [temporaryShiftName, setTemporaryShiftName] = useState('系统默认班次名称');
  const [requireBreakTime, setRequireBreakTime] = useState(false);
  const [breakTimeThreshold, setBreakTimeThreshold] = useState(0);
  const [autoSetBreakTime, setAutoSetBreakTime] = useState(false);
  const [allowBreakTimeModify, setAllowBreakTimeModify] = useState(false);
  const [hasAutoBreakTimeConfig, setHasAutoBreakTimeConfig] = useState(false);
  const [attendanceConversionRule, setAttendanceConversionRule] = useState('默认折算');
  const [attendanceDays, setAttendanceDays] = useState(1);
  const [defaultAttendanceDays, setDefaultAttendanceDays] = useState(1.00);
  
  // 生成排班上限设置显示内容
  const generateLimitTexts = () => {
    const texts: string[] = [];
    
    // 每日工作日
    if (complianceSettings.dailyWorkday.enabled && complianceSettings.dailyWorkday.hours) {
      texts.push(`工作日可排班，排班累计超过${complianceSettings.dailyWorkday.hours}小时，不允许再排班`);
    } else if (complianceSettings.dailyWorkday.enabled) {
      texts.push('工作日可排班，排班无上限');
    }
    
    // 每日休息日
    if (complianceSettings.dailyRestday.enabled && complianceSettings.dailyRestday.hours) {
      texts.push(`休息日可排班，排班累计超过${complianceSettings.dailyRestday.hours}小时，不允许再排班`);
    } else if (complianceSettings.dailyRestday.enabled) {
      texts.push('休息日可排班，排班无上限');
    }
    
    // 每日节假日
    if (complianceSettings.dailyHoliday.enabled && complianceSettings.dailyHoliday.hours) {
      texts.push(`节假日可排班，排班累计超过${complianceSettings.dailyHoliday.hours}小时，不允许再排班`);
    } else if (complianceSettings.dailyHoliday.enabled) {
      texts.push('节假日可排班，排班无上���');
    } else {
      texts.push('不可排班');
    }
    
    // 每周排班
    if (complianceSettings.weeklyWorkday.enabled && complianceSettings.weeklyWorkday.hours) {
      texts.push(`每周排班累计超过${complianceSettings.weeklyWorkday.hours}小时，不允许再排班`);
    }
    
    // 每月排班
    if (complianceSettings.monthlyWorkday.enabled && complianceSettings.monthlyWorkday.hours) {
      texts.push(`每月排班累计超过${complianceSettings.monthlyWorkday.hours}小时，不允许再排班`);
    }
    
    // 连续排班限制 - 只在设置了上限时显示
    if (complianceSettings.consecutiveLimitType === '设置连续排班上限') {
      texts.push(`连续排班限制：同一个人最多连续排${complianceSettings.consecutiveDays}天班`);
    }
    
    // 月排休限制 - 只在设置了区间时显示
    if (complianceSettings.monthlyVacationType === '设置每月排休区间') {
      texts.push(`月排休限制：每月排休${complianceSettings.vacationMinDays}天<=排休天数<=${complianceSettings.vacationMaxDays}天`);
    }
    
    return texts;
  };
  
  // 生成风险预警显示内容
  const generateWarningTexts = () => {
    if (complianceSettings.warnings.length === 0) {
      return ['未设置风险预警'];
    }
    return complianceSettings.warnings.map(w => 
      `${w.period}排班累计超过${w.hours}小时后，提醒主管或排班人员`
    );
  };
  const [autoHoursPerDay, setAutoHoursPerDay] = useState(8);
  const [autoBreakMinDuration, setAutoBreakMinDuration] = useState<number | null>(null);
  const [autoBreakWorkHours, setAutoBreakWorkHours] = useState<number | null>(null);
  const [autoBreakMinutes, setAutoBreakMinutes] = useState<number | null>(null);
  const [scheduleModifyRule, setScheduleModifyRule] = useState('0');
  const [enableVacationModifyRule, setEnableVacationModifyRule] = useState(false);
  const [vacationModifyRestrictions, setVacationModifyRestrictions] = useState<string[]>([]);
  
  // 新增排班人表单状态
  const [schedulerMemberType, setSchedulerMemberType] = useState('specified');
  const [schedulerScope, setSchedulerScope] = useState('company');
  const [selectedMembers, setSelectedMembers] = useState<Array<{id: string, name: string}>>([]);
  const [selectedRoles, setSelectedRoles] = useState<Array<{id: string, name: string}>>([]);
  const [isSelectMemberModalOpen, setIsSelectMemberModalOpen] = useState(false);
  const [isSelectDeptMemberModalOpen, setIsSelectDeptMemberModalOpen] = useState(false);
  const [selectedDeptMembers, setSelectedDeptMembers] = useState<Array<{id: string, name: string, type: 'dept' | 'member'}>>([]);
  const [enableLeaveModifyRule, setEnableLeaveModifyRule] = useState(false);
  const [leaveModifyRestrictions, setLeaveModifyRestrictions] = useState<string[]>([]);
  const [publishRule, setPublishRule] = useState('0');
  const [enableUnscheduledReminder, setEnableUnscheduledReminder] = useState(true);
  const [unscheduledDaysAhead, setUnscheduledDaysAhead] = useState('1');
  const [unscheduledDaysThreshold, setUnscheduledDaysThreshold] = useState('1');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderScope, setReminderScope] = useState(['0', '1', '2']);
  const [allowShiftSelectWhenUnscheduled, setAllowShiftSelectWhenUnscheduled] = useState(false);
  const [allowPunchWhenUnscheduled, setAllowPunchWhenUnscheduled] = useState(false);
  
  // 排班规则名称和适用范围
  const [scheduleRuleName, setScheduleRuleName] = useState('');
  const [scheduleRuleNameError, setScheduleRuleNameError] = useState(false);
  const [selectedApplicableGroups, setSelectedApplicableGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [isAttendanceGroupSelectorOpen, setIsAttendanceGroupSelectorOpen] = useState(false);
  const [applicableGroupsError, setApplicableGroupsError] = useState(false);
  const [autoBreakTimeConfigError, setAutoBreakTimeConfigError] = useState(false);
  const [attendanceConversionRuleError, setAttendanceConversionRuleError] = useState(false);
  const [vacationModifyRestrictionsError, setVacationModifyRestrictionsError] = useState(false);
  const [leaveModifyRestrictionsError, setLeaveModifyRestrictionsError] = useState(false);

  // ===== 侧边栏关闭确认弹窗 - Dirty Tracking =====
  const CONFIRM_CLOSE_MESSAGE = '你修改的设置尚未保存，确定要离开吗？';

  // 新增排班规则 dirty check
  const isNewRuleDirty = useMemo(() => {
    if (scheduleRuleName.trim() !== '') return true;
    if (selectedApplicableGroups.length > 0) return true;
    if (scheduleCycleType !== '当月') return true;
    if (!enableMultipleShifts || !enableNoPunchBetweenShifts || !enablePreEntryRestriction || !enableTemporarySchedule) return true;
    if (requireBreakTime || autoSetBreakTime || allowBreakTimeModify) return true;
    if (scheduleModifyRule !== '0') return true;
    if (enableVacationModifyRule || enableLeaveModifyRule) return true;
    return false;
  }, [scheduleRuleName, selectedApplicableGroups, scheduleCycleType, enableMultipleShifts, enableNoPunchBetweenShifts, enablePreEntryRestriction, enableTemporarySchedule, requireBreakTime, autoSetBreakTime, allowBreakTimeModify, scheduleModifyRule, enableVacationModifyRule, enableLeaveModifyRule]);

  // 编辑排班规则 dirty check（编辑时表单已填充，始终视为有数据）
  const isEditRuleDirty = useMemo(() => {
    if (!editingRule) return false;
    return scheduleRuleName.trim() !== '' || selectedApplicableGroups.length > 0;
  }, [editingRule, scheduleRuleName, selectedApplicableGroups]);

  // 新增排班人 dirty check
  const isNewSchedulerDirty = useMemo(() => {
    if (selectedMembers.length > 0) return true;
    if (selectedRoles.length > 0) return true;
    if (selectedDeptMembers.length > 0) return true;
    if (schedulerMemberType !== 'specified') return true;
    if (schedulerScope !== 'company') return true;
    return false;
  }, [selectedMembers, selectedRoles, selectedDeptMembers, schedulerMemberType, schedulerScope]);

  // 编辑排班人 dirty check
  const isEditSchedulerDirty = useMemo(() => {
    if (!editingScheduler) return false;
    return true; // 编辑模式下始终有数据
  }, [editingScheduler]);

  // 班组 dirty check（新增 + 编辑共用）
  const isTeamDirty = useMemo(() => {
    if (teamName.trim() !== '') return true;
    if (selectedAttendanceGroup !== '') return true;
    if (selectedTeamMembers.length > 0) return true;
    return false;
  }, [teamName, selectedAttendanceGroup, selectedTeamMembers]);

  // 周期排班 dirty check（新增 + 编辑共用）
  const isCycleDirty = useMemo(() => {
    if (cycleName.trim() !== '') return true;
    if (cycleAttendanceGroup !== '') return true;
    if (autoSkipEnabled) return true;
    if (Object.values(dayShifts).some(shifts => shifts.length > 0)) return true;
    return false;
  }, [cycleName, cycleAttendanceGroup, autoSkipEnabled, dayShifts]);

  // 排班规则模拟数据
  const [scheduleRulesData, setScheduleRulesData] = useState<ScheduleRule[]>([
    {
      id: 14294,
      name: '人事',
      rules: [
        {
          title: '排班合规性：',
          content: '工作日可排班，排班累计超过60小时，不允许再排班；休息日可排班，排班累计超过60小时，不允许再排班；节假日不可排班',
        },
        {
          title: '排班修改规则：',
          content: '可修改6个月内已经打过卡、逾时未排班的排班',
        },
        {
          title: '打卡限制：',
          content: '未排班时，员工可以选择班次打卡或直接打卡',
        },
      ],
      scope: '人事',
      totalRules: 8,
    },
    {
      id: 13463,
      name: '测试-晨',
      rules: [
        {
          title: '排班合规性：',
          content: '工作日可排班，排班无上限；休息日可排班，排班无上限；节假日可排班，排班无上限',
        },
        {
          title: '排班修改规则：',
          content: '可修改6个月内已经打过卡、逾时未排班的排班',
        },
        {
          title: '打卡限制：',
          content: '未排班时，员工可以选择班次打卡或直接打卡',
        },
      ],
      scope: '测试-晨',
      totalRules: 8,
    },
    {
      id: 11067,
      name: '测试 黄',
      rules: [
        {
          title: '排班合规性：',
          content: '工作日可排班，排班无上限；休息日可排班，排班无上限；节假日可排班，排班无上限',
        },
        {
          title: '排班风险预警：',
          content: '每日排班累计超过1小时，将提醒主管或排班人员；每周排班累计超过1小时，将提醒主管或排班人员；每月排班累计超过1小时，将醒主管或排班人���',
        },
        {
          title: '��班修改规则：',
          content: '可修改6个月内已经打过卡、逾时未排班的排班',
        },
      ],
      scope: '排班组-未排班-s、排班组-对班打卡、排班-对班未打卡111、测试-黄玲玲',
      totalRules: 9,
    },
  ]);

  const totalRecords = scheduleRulesData.length;

  // 排班人模拟数据
  const [schedulePersonData, setSchedulePersonData] = useState<SchedulePerson[]>([
    { id: 1031, person: '指定成员：董绍硕', scope: '所在部门' },
    { id: 984, person: '指定成员：韦小宝、候龙龙', scope: '所在部门' },
    { id: 815, person: '按角色：子管理员', scope: '全公司' },
  ]);

  // 考勤组及人员数据
  const attendanceGroupsData = [
    { 
      id: 'group1', 
      name: '办公室it部门考勤组',
      members: [
        { id: 'm1', name: '孙成' },
        { id: 'm2', name: '孙苑馨' },
        { id: 'm3', name: '董绍硕' },
      ]
    },
    { 
      id: 'group2', 
      name: '运营测试',
      members: [
        { id: 'm4', name: '樊蓉' },
        { id: 'm5', name: '刘欣欣' },
        { id: 'm6', name: '韦小宝' },
        { id: 'm7', name: '候龙龙' },
      ]
    },
    { 
      id: 'group3', 
      name: '人事',
      members: [
        { id: 'm8', name: '张三' },
        { id: 'm9', name: '李四' },
      ]
    },
    { 
      id: 'group4', 
      name: '���宇测试考勤组',
      members: [
        { id: 'm10', name: '王五' },
        { id: 'm11', name: '赵六' },
      ]
    },
  ];

  // 班组设置模拟据
  const [teamSettingData, setTeamSettingData] = useState<TeamSetting[]>([
    { id: 5945, name: '测试排班报表', members: '孙成、孙苑馨', scope: '办公室it部门考勤组' },
    { id: 8670, name: '樊蓉测试', members: '樊蓉、刘欣欣', scope: '运营测试' },
  ]);

  // 周期排班模拟数据
  const [cycleScheduleData, setCycleScheduleData] = useState<CycleSchedule[]>([
    { 
      id: 42176, 
      name: '3天周期', 
      cycleDays: 3, 
      daySchedules: ['上午911', '中午1214', '下午1418'], 
      scope: '佳宇测试考勤组',
      attendanceGroup: '佳宇测试考勤组',
      autoSkipEnabled: false,
      skipOptions: []
    },
    { 
      id: 34870, 
      name: '12', 
      cycleDays: 2, 
      daySchedules: ['测试班次SC009', '测试班次SC009'], 
      scope: '办公室it部门考勤组',
      attendanceGroup: '办公室it部门考勤组',
      autoSkipEnabled: false,
      skipOptions: []
    },
    { 
      id: 29306, 
      name: '测试01', 
      cycleDays: 2, 
      daySchedules: ['测试班次SC009', '测试班次SC009'], 
      scope: '办公室it部门考勤组',
      attendanceGroup: '办公室it部门考勤组',
      autoSkipEnabled: false,
      skipOptions: []
    },
  ]);

  const getCurrentData = () => {
    if (activeTab === 'rules') return scheduleRulesData;
    if (activeTab === 'schedulers') return schedulePersonData;
    if (activeTab === 'teams') return teamSettingData;
    if (activeTab === 'cycle') return cycleScheduleData;
    return [];
  };

  const currentTotalRecords = getCurrentData().length;

  // 验证表单
  const validateForm = (): boolean => {
    let isValid = true;

    // 重置所有错误状态
    setScheduleRuleNameError(false);
    setApplicableGroupsError(false);
    setAutoBreakTimeConfigError(false);
    setAttendanceConversionRuleError(false);
    setVacationModifyRestrictionsError(false);
    setLeaveModifyRestrictionsError(false);

    // 1. 必填：排班规则名称
    if (!scheduleRuleName.trim()) {
      setScheduleRuleNameError(true);
      isValid = false;
    }

    // 2. 必填：适用范围
    if (selectedApplicableGroups.length === 0) {
      setApplicableGroupsError(true);
      isValid = false;
    }

    // 3. 如果开启临时排班且选择了系统默认班次名称，需要验证出勤天数折算规则
    if (enableTemporarySchedule && temporaryShiftName === '系统默认班次名称') {
      if (!attendanceConversionRule || attendanceConversionRule === '') {
        setAttendanceConversionRuleError(true);
        isValid = false;
      }
    }

    // 4. 排休修改规则开启后，至少勾选一项
    if (enableVacationModifyRule && vacationModifyRestrictions.length === 0) {
      setVacationModifyRestrictionsError(true);
      isValid = false;
    }

    // 5. 请假后排班修改规则，至少勾选一项
    if (enableLeaveModifyRule && leaveModifyRestrictions.length === 0) {
      setLeaveModifyRestrictionsError(true);
      isValid = false;
    }

    return isValid;
  };

  // 保存排班规则
  const handleSaveScheduleRule = () => {
    // 验证表单
    if (!validateForm()) {
      toast.error('请输入必填项');
      return;
    }

    // 生成规则内容
    const rules: { title: string; content: string }[] = [];

    // 排班合规性
    const limitTexts = generateLimitTexts();
    if (limitTexts.length > 0) {
      rules.push({
        title: '排班合规性：',
        content: limitTexts.join('；')
      });
    }

    // 风险预警
    const warningTexts = generateWarningTexts();
    if (warningTexts.length > 0 && warningTexts[0] !== '未设置风险预警') {
      rules.push({
        title: '排班风险预警：',
        content: warningTexts.join('；')
      });
    }

    // 排班修改规则
    if (scheduleModifyRule) {
      const modifyRuleText = scheduleModifyRule === '0' 
        ? '可修改6个月内已经打过卡、逾时未排班的排班' 
        : scheduleModifyRule === '1' 
        ? '可修改所有排班' 
        : '不可修改排班';
      rules.push({
        title: '排班修改规则：',
        content: modifyRuleText
      });
    }

    // 打卡限制
    if (allowShiftSelectWhenUnscheduled || allowPunchWhenUnscheduled) {
      const restrictions = [];
      if (allowShiftSelectWhenUnscheduled) restrictions.push('选择班次打卡');
      if (allowPunchWhenUnscheduled) restrictions.push('直接打卡');
      rules.push({
        title: '打卡限制：',
        content: `未排班时，员工可以${restrictions.join('或')}`
      });
    }

    // 创建新规则
    const newRule: ScheduleRule = {
      id: Date.now(),
      name: scheduleRuleName,
      rules: rules,
      scope: selectedApplicableGroups.map(g => g.name).join('、'),
      totalRules: rules.length
    };

    // 添加到表格数据
    setScheduleRulesData([newRule, ...scheduleRulesData]);

    // 清空表单
    resetForm();

    // 关闭侧边栏
    setIsDrawerOpen(false);

    // 显示成功提示
    toast.success('保存成功');
  };

  // 编辑保存排班规则
  const handleEditScheduleRule = () => {
    // 验证表单
    if (!validateForm()) {
      toast.error('请输入必填项');
      return;
    }

    if (!editingRule) return;

    // 生成规则内容（与新增相同的逻辑）
    const rules: { title: string; content: string }[] = [];

    const limitTexts = generateLimitTexts();
    if (limitTexts.length > 0) {
      rules.push({
        title: '排班合规性：',
        content: limitTexts.join('；')
      });
    }

    const warningTexts = generateWarningTexts();
    if (warningTexts.length > 0 && warningTexts[0] !== '未设置风险预警') {
      rules.push({
        title: '排班风险预警：',
        content: warningTexts.join('；')
      });
    }

    if (scheduleModifyRule) {
      const modifyRuleText = scheduleModifyRule === '0' 
        ? '可修改6个月内已经打过卡、逾时未排班的排班' 
        : scheduleModifyRule === '1' 
        ? '可修改所有排班' 
        : '不可修改排班';
      rules.push({
        title: '排班修改规则：',
        content: modifyRuleText
      });
    }

    if (allowShiftSelectWhenUnscheduled || allowPunchWhenUnscheduled) {
      const restrictions = [];
      if (allowShiftSelectWhenUnscheduled) restrictions.push('选择班次打卡');
      if (allowPunchWhenUnscheduled) restrictions.push('直接打卡');
      rules.push({
        title: '打卡限制：',
        content: `未排班时，员工可以${restrictions.join('或')}`
      });
    }

    // 更新规则
    const updatedRule: ScheduleRule = {
      id: editingRule.id,
      name: scheduleRuleName,
      rules: rules,
      scope: selectedApplicableGroups.map(g => g.name).join('、'),
      totalRules: rules.length
    };

    // 更新表格数据
    setScheduleRulesData(prevData => prevData.map(rule => 
      rule.id === editingRule.id ? updatedRule : rule
    ));

    // 清空表单和编辑状态
    resetForm();
    setEditingRule(null);
    setIsEditDrawerOpen(false);

    // 显示成功提示
    toast.success('保存成功');
  };

  // 辅助函数：更新排休修改限制并清除错误
  const updateVacationRestrictions = (restriction: string, checked: boolean) => {
    if (checked) {
      setVacationModifyRestrictions([...vacationModifyRestrictions, restriction]);
    } else {
      setVacationModifyRestrictions(vacationModifyRestrictions.filter(r => r !== restriction));
    }
    setVacationModifyRestrictionsError(false);
  };

  // 辅助函数：更新请假后排班修改限制并清除错误
  const updateLeaveRestrictions = (restriction: string, checked: boolean) => {
    if (checked) {
      setLeaveModifyRestrictions([...leaveModifyRestrictions, restriction]);
    } else {
      setLeaveModifyRestrictions(leaveModifyRestrictions.filter(r => r !== restriction));
    }
    setLeaveModifyRestrictionsError(false);
  };

  // 重置表单
  const resetForm = () => {
    setScheduleRuleName('');
    setSelectedApplicableGroups([]);
    setScheduleCycleType('当月');
    setScheduleCycleDay('2');
    setEnableMultipleShifts(true);
    setEnableNoPunchBetweenShifts(true);
    setEnablePreEntryRestriction(true);
    setEnableTemporarySchedule(true);
    setTemporaryShiftName('系统默认班次名称');
    setRequireBreakTime(false);
    setBreakTimeThreshold(0);
    setAutoSetBreakTime(false);
    setAllowBreakTimeModify(false);
    setHasAutoBreakTimeConfig(false);
    setAttendanceConversionRule('默认折算');
    setScheduleModifyRule('0');
    setEnableVacationModifyRule(false);
    setVacationModifyRestrictions([]);
    setEnableLeaveModifyRule(false);
    setLeaveModifyRestrictions([]);
    setPublishRule('0');
    setEnableUnscheduledReminder(true);
    setUnscheduledDaysAhead('1');
    setUnscheduledDaysThreshold('1');
    setReminderTime('');
    setReminderScope(['0', '1', '2']);
    setAllowShiftSelectWhenUnscheduled(false);
    setAllowPunchWhenUnscheduled(false);
    // 重置错误状态
    setScheduleRuleNameError(false);
    setApplicableGroupsError(false);
    setAutoBreakTimeConfigError(false);
    setAttendanceConversionRuleError(false);
    setVacationModifyRestrictionsError(false);
    setLeaveModifyRestrictionsError(false);
  };

  // 重置排班人表单
  const resetSchedulerForm = () => {
    setSchedulerMemberType('specified');
    setSchedulerScope('company');
    setSelectedMembers([]);
    setSelectedRoles([]);
    setSelectedDeptMembers([]);
  };

  // 保存新增排班人
  const handleSaveScheduler = () => {
    // 根据成员类型生成显示文本
    let personText = '';
    if (schedulerMemberType === 'specified') {
      personText = '指定成员：' + selectedMembers.map(m => m.name).join('、');
    } else if (schedulerMemberType === 'manager') {
      personText = '主管';
    } else if (schedulerMemberType === 'role') {
      personText = '按角色：' + selectedRoles.map(r => r.name).join('、');
    }

    // 根据范围类型生成显示文本
    let scopeText = '';
    if (schedulerScope === 'company') {
      scopeText = '全公司';
    } else if (schedulerScope === 'department') {
      scopeText = '所在部门';
    } else if (schedulerScope === 'custom') {
      const depts = selectedDeptMembers.filter(item => item.type === 'dept');
      const members = selectedDeptMembers.filter(item => item.type === 'member');
      const deptNames = depts.map(d => d.name).join('、');
      const memberNames = members.map(m => m.name).join('、');
      if (deptNames && memberNames) {
        scopeText = `${deptNames}、${memberNames}`;
      } else if (deptNames) {
        scopeText = deptNames;
      } else {
        scopeText = memberNames;
      }
    }

    // 创建新排班人
    const newScheduler: SchedulePerson = {
      id: Date.now(),
      person: personText,
      scope: scopeText
    };

    // 添加到表格数据
    setSchedulePersonData([newScheduler, ...schedulePersonData]);

    // 清空表单并关闭侧边栏
    resetSchedulerForm();
    setIsSchedulerDrawerOpen(false);

    // 显示成功提示
    toast.success('保存成功');
  };

  // 编辑保存排班人
  const handleEditScheduler = () => {
    if (!editingScheduler) return;

    // 根据成员类型生成显示文本
    let personText = '';
    if (schedulerMemberType === 'specified') {
      personText = '指定成员：' + selectedMembers.map(m => m.name).join('、');
    } else if (schedulerMemberType === 'manager') {
      personText = '主管';
    } else if (schedulerMemberType === 'role') {
      personText = '按角色：' + selectedRoles.map(r => r.name).join('、');
    }

    // 根据范围类型生成显示文本
    let scopeText = '';
    if (schedulerScope === 'company') {
      scopeText = '全公司';
    } else if (schedulerScope === 'department') {
      scopeText = '所在部门';
    } else if (schedulerScope === 'custom') {
      const depts = selectedDeptMembers.filter(item => item.type === 'dept');
      const members = selectedDeptMembers.filter(item => item.type === 'member');
      const deptNames = depts.map(d => d.name).join('、');
      const memberNames = members.map(m => m.name).join('、');
      if (deptNames && memberNames) {
        scopeText = `${deptNames}、${memberNames}`;
      } else if (deptNames) {
        scopeText = deptNames;
      } else {
        scopeText = memberNames;
      }
    }

    // 更新排班人
    const updatedScheduler: SchedulePerson = {
      id: editingScheduler.id,
      person: personText,
      scope: scopeText
    };

    // 更新表格数据
    setSchedulePersonData(prevData => prevData.map(scheduler => 
      scheduler.id === editingScheduler.id ? updatedScheduler : scheduler
    ));

    // 清空表单并关闭侧边栏
    resetSchedulerForm();
    setIsEditSchedulerDrawerOpen(false);
    setEditingScheduler(null);

    // 显示成功提示
    toast.success('保存成功');
  };

  // 删除排班人
  const handleDeleteScheduler = () => {
    if (!deletingScheduler) return;

    // 从表格数据中移除
    setSchedulePersonData(prevData => prevData.filter(scheduler => 
      scheduler.id !== deletingScheduler.id
    ));

    // 关闭弹窗并重置状态
    setIsDeleteSchedulerModalOpen(false);
    setDeletingScheduler(null);

    // 显示成功提示
    toast.success('删除成功');
  };

  // 点击外部关闭下拉框
  useEffect(() => {
    if (openDropdownDay !== null) {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setOpenDropdownDay(null);
        }
      };
      
      // 延迟添加监听器，避免立即触发
      const timer = setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
      }, 0);
      
      return () => {
        clearTimeout(timer);
        document.removeEventListener('click', handleClickOutside);
      };
    }
  }, [openDropdownDay]);

  const tabItems = [
    { key: 'rules' as const, label: '排班规则' },
    { key: 'schedulers' as const, label: '排班人' },
    { key: 'teams' as const, label: '班组设置' },
    { key: 'cycle' as const, label: '周期排班' },
  ];

  // 如果显示审批流程页面，则渲染审批流程组件
  if (showApprovalProcess) {
    return <ApprovalProcessPage onBack={() => setShowApprovalProcess(false)} />;
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-[4px] flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>排班设置</h1>
      </div>

      {/* Tab导航 */}
      <div className="bg-white border-b border-gray-200 flex pr-6 h-[49px] items-center">
        {tabItems.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 h-full text-sm relative flex items-center ${
              activeTab === tab.key ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
            {activeTab === tab.key && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
        ))}
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto bg-white">
        {/* 操作栏筛选栏区域 - 距Tab栏20px，左右内边距24px */}
        <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '20px' }}>
          {/* 操作栏 - 高度32px */}
          <div className="flex items-center justify-between h-[32px]">
            {/* 左侧按钮 */}
            <div className="flex items-center gap-3">
              <button 
                className="px-4 text-white rounded flex items-center gap-2 h-[32px]" 
                style={{ backgroundColor: '#0089FF', borderRadius: '5px', fontSize: '14px' }}
                onClick={() => {
                      if (activeTab === 'rules') {
                        resetForm();
                        setIsDrawerOpen(true);
                      } else if (activeTab === 'schedulers') {
                        // 清空排班人表单状态
                        resetSchedulerForm();
                        setIsSchedulerDrawerOpen(true);
                      } else if (activeTab === 'teams') {
                        // 清空���辑状态，确保是新增模式
                        setEditingTeam(null);
                        setTeamName('');
                        setSelectedAttendanceGroup('');
                        setSelectedTeamMembers([]);
                        // 重置验证状态
                        setTeamNameTouched(false);
                        setAttendanceGroupTouched(false);
                        setTeamNameError(false);
                        setAttendanceGroupError(false);
                        setIsTeamDrawerOpen(true);
                      } else if (activeTab === 'cycle') {
                        // 清空周期排班状态
                        setCycleName('');
                        setCycleDays(2);
                        setCycleAttendanceGroup('');
                        setAutoSkipEnabled(false);
                        setSkipOptions([]);
                        const initialShifts: {[key: number]: string[]} = {};
                        for (let i = 1; i <= 2; i++) {
                          initialShifts[i] = [];
                        }
                        setDayShifts(initialShifts);
                        // 重置验证状态
                        setCycleNameError(false);
                        setCycleAttendanceGroupError(false);
                        setDayShiftsErrors({});
                        setSkipOptionsError(false);
                        setIsCycleDrawerOpen(true);
                      }
                }}
              >
                <Plus className="w-4 h-4" />
                <span>
                  {activeTab === 'rules' && '新增排班规则'}
                  {activeTab === 'schedulers' && '新增排班人'}
                  {activeTab === 'teams' && '新增班组'}
                  {activeTab === 'cycle' && '新增周期排班'}
                </span>
              </button>
              </div>

              {/* 右侧搜索 */}
              <div className="flex items-center gap-2">
                <div className="flex items-center px-3 border border-gray-300 rounded h-[32px]" style={{ borderRadius: '5px', width: '240px' }}>
                  <input
                    type="text"
                    placeholder="请输入关键字"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="flex-1 outline-none"
                    style={{ fontSize: '14px', color: '#333333' }}
                  />
                  <Search className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

          {/* 表格区域 - 距筛选栏13px */}
          <div style={{ paddingTop: '13px', paddingBottom: '24px' }}>
            {/* 表格 */}
            <div className="bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead style={{ backgroundColor: '#F8F8F9' }}>
                    {activeTab === 'rules' ? (
                      <tr>
                        <th className="px-4 py-3 text-left" style={{ width: '200px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          排班规则名称
                        </th>
                        <th className="px-4 py-3 text-left" style={{ width: '600px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          规则内容
                        </th>
                        <th className="px-4 py-3 text-left" style={{ width: '200px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          适用范围
                        </th>
                        <th className="px-4 py-3 text-center" style={{ width: '120px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          操作
                        </th>
                      </tr>
                    ) : activeTab === 'schedulers' ? (
                      <tr>
                        <th className="px-4 py-3 text-left" style={{ width: '344px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          排班人
                        </th>
                        <th className="px-4 py-3 text-left" style={{ width: '344px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          排班范围
                        </th>
                        <th className="px-4 py-3 text-center" style={{ width: '264px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          操作
                        </th>
                      </tr>
                    ) : activeTab === 'teams' ? (
                      <tr>
                        <th className="px-4 py-3 text-left" style={{ width: '232px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          班组名称
                        </th>
                        <th className="px-4 py-3 text-left" style={{ width: '333px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          班组人员
                        </th>
                        <th className="px-4 py-3 text-left" style={{ width: '233px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          适用范围
                        </th>
                        <th className="px-4 py-3 text-center" style={{ width: '153px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          操作
                        </th>
                      </tr>
                    ) : activeTab === 'cycle' ? (
                      <tr>
                        <th className="px-4 py-3 text-left" style={{ width: '200px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          周期名称
                        </th>
                        <th className="px-4 py-3 text-left" style={{ width: '450px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          周期内容
                        </th>
                        <th className="px-4 py-3 text-left" style={{ width: '200px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          适用范围
                        </th>
                        <th className="px-4 py-3 text-center" style={{ width: '120px', fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                          操作
                        </th>
                      </tr>
                    ) : null}
                  </thead>
                  <tbody>
                    {activeTab === 'rules'
                      ? scheduleRulesData.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((rule) => (
                          <tr key={rule.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {rule.name}
                            </td>
                            <td className="px-4 py-3 text-left text-sm text-gray-700 relative group">
                              <div className="space-y-2">
                                {rule.rules.map((item, index) => (
                                  <div key={index} className="text-sm">
                                    <div className="text-gray-900">{item.title}</div>
                                    <div className="text-gray-600">{item.content}</div>
                                  </div>
                                ))}
                                <div className="text-gray-500">...等{rule.totalRules}项规则</div>
                              </div>
                              
                              {/* 悬浮提示框 */}
                              <div className="invisible group-hover:visible absolute left-0 bottom-full mb-2 bg-black text-white text-sm rounded px-3 py-2 z-50 w-max max-w-2xl shadow-lg">
                                {rule.rules.map((item, index) => (
                                  <div key={index} className="mb-2 last:mb-0">
                                    <span className="font-semibold">{item.title}</span>
                                    <span>{item.content}</span>
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {rule.scope}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-3">
                                <button 
                                  className="text-blue-600 text-sm hover:underline"
                                  onClick={() => {
                                    // 填充编辑表单数据
                                    setScheduleRuleName(rule.name);
                                    // 解析适用范围
                                    const groups = rule.scope.split('、').map((name, index) => ({
                                      id: `group-${index}`,
                                      name: name,
                                      type: 'group' as const
                                    }));
                                    setSelectedApplicableGroups(groups);
                                    
                                    // 设置其他默认值（因为模拟数据中没有保存这些详细信息，使用默认值）
                                    setScheduleCycleType('当月');
                                    setScheduleCycleDay('2');
                                    setEnableMultipleShifts(true);
                                    setEnableNoPunchBetweenShifts(true);
                                    setEnablePreEntryRestriction(true);
                                    setEnableTemporarySchedule(true);
                                    setTemporaryShiftName('系统默认班次名称');
                                    setAttendanceConversionRule('默认折算');
                                    setDefaultAttendanceDays(1.00);
                                    
                                    // 从 rules 中解析排班修改规则
                                    const modifyRule = rule.rules.find(r => r.title === '排班修改规则：');
                                    if (modifyRule) {
                                      if (modifyRule.content.includes('可修改6个月内')) {
                                        setScheduleModifyRule('0');
                                      } else if (modifyRule.content.includes('可修改所有排班')) {
                                        setScheduleModifyRule('1');
                                      } else {
                                        setScheduleModifyRule('2');
                                      }
                                    }
                                    
                                    // 从 rules 中解析打卡限制
                                    const punchRule = rule.rules.find(r => r.title === '打卡限制：');
                                    if (punchRule) {
                                      setAllowShiftSelectWhenUnscheduled(punchRule.content.includes('选择班次打卡'));
                                      setAllowPunchWhenUnscheduled(punchRule.content.includes('直接打卡'));
                                    }
                                    
                                    setEditingRule(rule);
                                    setIsEditDrawerOpen(true);
                                  }}
                                >
                                  编辑
                                </button>
                                <button 
                                  className="text-blue-600 text-sm hover:underline"
                                  onClick={() => {
                                    setDeletingRule(rule);
                                    setIsDeleteModalOpen(true);
                                  }}
                                >
                                  删除
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      : activeTab === 'schedulers'
                      ? schedulePersonData.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((person) => (
                          <tr key={person.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {person.person}
                            </td>
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {person.scope}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-3">
                                <button 
                                  className="text-blue-600 text-sm hover:underline"
                                  onClick={() => {
                                    // 解析排班人数据
                                    if (person.person === '主管') {
                                      setSchedulerMemberType('manager');
                                      setSelectedMembers([]);
                                      setSelectedRoles([]);
                                    } else if (person.person.startsWith('指定成员：')) {
                                      setSchedulerMemberType('specified');
                                      const names = person.person.replace('指定成员：', '').split('、');
                                      const members = names.map((name, index) => ({
                                        id: `member-${index}`,
                                        name: name
                                      }));
                                      setSelectedMembers(members);
                                      setSelectedRoles([]);
                                    } else if (person.person.startsWith('按角色：')) {
                                      setSchedulerMemberType('role');
                                      const names = person.person.replace('按角色：', '').split('、');
                                      const roles = names.map((name, index) => ({
                                        id: `role-${index}`,
                                        name: name
                                      }));
                                      setSelectedRoles(roles);
                                      setSelectedMembers([]);
                                    }

                                    // 解析排班范围
                                    if (person.scope === '全公司') {
                                      setSchedulerScope('company');
                                      setSelectedDeptMembers([]);
                                    } else if (person.scope === '所在部门') {
                                      setSchedulerScope('department');
                                      setSelectedDeptMembers([]);
                                    } else {
                                      setSchedulerScope('custom');
                                      // 简化处理：将范围解析为部门/成员
                                      const items = person.scope.split('、');
                                      const deptMembers = items.map((name, index) => ({
                                        id: `item-${index}`,
                                        name: name,
                                        type: 'member' as const
                                      }));
                                      setSelectedDeptMembers(deptMembers);
                                    }

                                    setEditingScheduler(person);
                                    setIsEditSchedulerDrawerOpen(true);
                                  }}
                                >
                                  编辑
                                </button>
                                <button 
                                  className="text-blue-600 text-sm hover:underline"
                                  onClick={() => {
                                    setDeletingScheduler(person);
                                    setIsDeleteSchedulerModalOpen(true);
                                  }}
                                >
                                  删除
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      : activeTab === 'teams'
                      ? teamSettingData.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((team) => (
                          <tr key={team.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {team.name}
                            </td>
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {team.members || '未设置'}
                            </td>
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {team.scope}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-3">
                                <button 
                                  className="text-blue-600 text-sm hover:underline"
                                  onClick={() => {
                                    // 设置编辑���式
                                    setEditingTeam(team);
                                    setTeamName(team.name);
                                    setSelectedAttendanceGroup(
                                      attendanceGroupsData.find(g => g.name === team.scope)?.id || ''
                                    );
                                    // 从字符串解析成员
                                    const memberNames = team.members.split('、');
                                    const attendanceGroup = attendanceGroupsData.find(g => g.name === team.scope);
                                    if (attendanceGroup) {
                                      const members = attendanceGroup.members.filter(m => 
                                        memberNames.includes(m.name)
                                      );
                                      setSelectedTeamMembers(members);
                                    }
                                    // 重置验证状态（编辑时不显示错误）
                                    setTeamNameTouched(false);
                                    setAttendanceGroupTouched(false);
                                    setTeamNameError(false);
                                    setAttendanceGroupError(false);
                                    setIsTeamDrawerOpen(true);
                                  }}
                                >
                                  编辑
                                </button>
                                <button 
                                  className="text-blue-600 text-sm hover:underline"
                                  onClick={() => {
                                    setDeletingTeam(team);
                                    setIsDeleteTeamModalOpen(true);
                                  }}
                                >
                                  删除
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      : activeTab === 'cycle'
                      ? cycleScheduleData.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((cycle) => (
                          <tr key={cycle.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {cycle.name}
                            </td>
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              <div className="text-sm">
                                <div>周期天数：{cycle.cycleDays}</div>
                                {cycle.daySchedules.map((schedule, index) => (
                                  <div key={index}>第{index + 1}天：{schedule}</div>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {cycle.scope}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-3">
                                <button 
                                  className="text-blue-600 text-sm hover:underline"
                                  onClick={() => {
                                    setEditingCycle(cycle);
                                    setCycleName(cycle.name);
                                    setCycleDays(cycle.cycleDays);
                                    setCycleAttendanceGroup(cycle.attendanceGroup || '');
                                    setAutoSkipEnabled(cycle.autoSkipEnabled || false);
                                    setSkipOptions(cycle.skipOptions || []);
                                    // 初始化dayShifts
                                    const newDayShifts: {[key: number]: string[]} = {};
                                    for (let i = 1; i <= cycle.cycleDays; i++) {
                                      const scheduleStr = cycle.daySchedules[i - 1];
                                      if (scheduleStr && scheduleStr !== '休息') {
                                        newDayShifts[i] = scheduleStr.split('、');
                                      } else {
                                        newDayShifts[i] = [];
                                      }
                                    }
                                    setDayShifts(newDayShifts);
                                    // 重置验证状态（编辑时不显示错误）
                                    setCycleNameError(false);
                                    setCycleAttendanceGroupError(false);
                                    setDayShiftsErrors({});
                                    setSkipOptionsError(false);
                                    setIsCycleDrawerOpen(true);
                                  }}
                                >
                                  编辑
                                </button>
                                <button 
                                  className="text-blue-600 text-sm hover:underline"
                                  onClick={() => {
                                    setDeletingCycle(cycle);
                                    setIsDeleteCycleModalOpen(true);
                                  }}
                                >
                                  删除
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      : null}
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
              <div className="border-t border-gray-200">
                <Pagination
                  totalRecords={currentTotalRecords}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                />
              </div>
            </div>
          </div>
          
          {/* 底部空白区域 */}
          <div style={{ height: '100px' }}></div>
        </div>
      </div>

      {/* 新增排班规则侧边栏 */}
      <DrawerSidebar
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="新增排班规则"
        width={600}
        hasUnsavedChanges={isNewRuleDirty}
        confirmMessage={CONFIRM_CLOSE_MESSAGE}
      >
        <div className="flex flex-col h-full">
          {/* 表单内容区 - 完整内容与DefaultRules.tsx相同 */}
          <div className="flex-1 overflow-auto px-6 py-4">
            <div className="space-y-6">
              {/* 排班规则名称 */}
              <div>
                <label className="block text-sm text-black mb-2 font-semibold">排班规则名称</label>
                <input
                  type="text"
                  value={scheduleRuleName}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 30) {
                      setScheduleRuleName(value);
                      if (scheduleRuleNameError && value.trim()) {
                        setScheduleRuleNameError(false);
                      }
                    }
                  }}
                  onBlur={() => {
                    if (!scheduleRuleName.trim()) {
                      setScheduleRuleNameError(true);
                    }
                  }}
                  className={`w-full px-3 border rounded text-sm outline-none ${
                    scheduleRuleNameError ? 'border-red-500' : 'border-gray-300'
                  }`}
                  style={{ width: '552px', height: '32px' }}
                  placeholder=""
                />
                {scheduleRuleNameError && (
                  <p className="text-xs text-red-500 mt-1">请输入名称</p>
                )}
                <p className="text-xs text-gray-400 mt-1">最多30个字符（中英文或数字）</p>
              </div>

              {/* 适用范围 */}
              <div>
                <label className="block text-sm text-black mb-2 font-semibold">适用范围</label>
                <div
                  onClick={() => setIsAttendanceGroupSelectorOpen(true)}
                  className={`border rounded text-sm cursor-pointer group relative ${
                    applicableGroupsError ? 'border-red-500' : 'border-gray-300'
                  }`}
                  style={{
                    width: '552px',
                    minHeight: '32px',
                    paddingTop: '0',
                    paddingBottom: selectedApplicableGroups.length > 0 ? '3px' : '0',
                    paddingLeft: selectedApplicableGroups.length > 0 ? '0' : '12px',
                    paddingRight: '32px',
                    display: 'flex',
                    alignItems: selectedApplicableGroups.length > 0 ? 'flex-start' : 'center',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}
                >
                  {selectedApplicableGroups.length === 0 ? (
                    <span className="text-gray-400" style={{ lineHeight: '32px' }}>请选择</span>
                  ) : (
                    <div className="flex flex-wrap gap-2" style={{ padding: '6px 8px 0' }}>
                      {selectedApplicableGroups.map((group) => (
                        <div
                          key={group.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs"
                          style={{ height: '24px', backgroundColor: '#FAFAFA', color: '#000000' }}
                        >
                          <span>{group.name}</span>
                          <X
                            className="w-3 h-3 cursor-pointer hover:opacity-70"
                            style={{ color: '#000000' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedApplicableGroups(
                                selectedApplicableGroups.filter((g) => g.id !== group.id)
                              );
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  {/* 右侧按钮区域 - 始终显示 */}
                  <div className="absolute right-2 top-2 flex items-center justify-center" style={{ width: '20px', height: '20px' }}>
                    {/* 下拉箭头 - 默认显示 */}
                    <svg
                      className="group-hover:hidden"
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                    >
                      <path
                        d="M2.5 4.5L6 8L9.5 4.5"
                        stroke="#999999"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {/* 删除按钮 - hover时显示 */}
                    <X
                      className="hidden group-hover:block w-4 h-4 cursor-pointer hover:opacity-70"
                      style={{ color: '#999999' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedApplicableGroups([]);
                      }}
                    />
                  </div>
                </div>
                {applicableGroupsError && (
                  <p className="text-xs text-red-500 mt-1">请选择适用范围</p>
                )}
              </div>

              {/* 排班周期 */}
              <div>
                <label className="block text-sm text-black mb-2 font-semibold">排班周期</label>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <select 
                      value={scheduleCycleType}
                      onChange={(e) => setScheduleCycleType(e.target.value)}
                      className="bg-white border border-gray-300 rounded text-sm outline-none appearance-none"
                      style={{ width: '65px', height: '32px', paddingLeft: '8px', paddingRight: '24px' }}
                    >
                      <option value="当月">当月</option>
                      <option value="自定义">自定义</option>
                    </select>
                    <svg
                      className="absolute pointer-events-none"
                      style={{ right: '12px', top: '50%', transform: 'translateY(-50%)' }}
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                    >
                      <path
                        d="M2.5 4.5L6 8L9.5 4.5"
                        stroke="#999999"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <NumberSelectDropdown
                    value={scheduleCycleDay}
                    onChange={(value) => setScheduleCycleDay(value)}
                    min={1}
                    max={28}
                    width="65px"
                    height="32px"
                  />
                  <span className="text-sm text-gray-700">日至次月1日</span>
                </div>
              </div>

              {/* 排班合规性设置 */}
              <div>
                <label className="block text-sm text-black mb-2 font-semibold">
                  排班合规性设置
                </label>
                <div className="bg-[rgb(245,245,245)] rounded p-4" style={{ width: '552px' }}>
                  <button
                    onClick={() => setIsComplianceModalOpen(true)}
                    className="mb-3 px-4 py-1.5 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
                  >
                    修 改
                  </button>
                  <div className="space-y-3 text-sm">
                    <div>
                      <div className="font-bold text-black mb-2">排班上限设置</div>
                      <div className="bg-white rounded p-3 text-gray-600 space-y-1">
                        {generateLimitTexts().map((text, index) => (
                          <div key={index}>{text}</div>
                        ))}
                      </div>
                    </div>
                    {complianceSettings.warnings.length > 0 && (
                      <div>
                        <div className="font-bold text-black mb-2">排班风险预警</div>
                        <div className="bg-white rounded p-3 text-gray-600 space-y-1">
                          {generateWarningTexts().map((text, index) => (
                            <div key={index}>{text}</div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 开启一天多班次 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-black font-semibold">开启一天多班次</span>
                  <button
                    onClick={() => setEnableMultipleShifts(!enableMultipleShifts)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableMultipleShifts ? '' : 'bg-gray-300'
                    }`}
                    style={enableMultipleShifts ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableMultipleShifts ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500">开启后，一天可以排多个班次；不开启一天只能排一个班次</p>
              </div>

              {/* 开启班次之间不允许打卡 - 仅在开启一天多班次时显示 */}
              {enableMultipleShifts && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-black font-semibold">两个班次之间连班时，中间无需打卡</span>
                    <button
                      onClick={() => setEnableNoPunchBetweenShifts(!enableNoPunchBetweenShifts)}
                      className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                        enableNoPunchBetweenShifts ? '' : 'bg-gray-300'
                      }`}
                      style={enableNoPunchBetweenShifts ? { backgroundColor: '#0089FF' } : undefined}
                    >
                      <span
                        className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                          enableNoPunchBetweenShifts ? 'translate-x-[16px]' : 'translate-x-[2px]'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-sm text-gray-500">开启后，两个班次之间连班时，中间无打卡</p>
                </div>
              )}

              {/* 开启入职前日期不允许排班 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-black font-semibold">开启入职日期不允许排班</span>
                  <button
                    onClick={() => setEnablePreEntryRestriction(!enablePreEntryRestriction)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enablePreEntryRestriction ? '' : 'bg-gray-300'
                    }`}
                    style={enablePreEntryRestriction ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enablePreEntryRestriction ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500">开启后，新入职员工入职前日期不允许在排班</p>
              </div>

              {/* 开启临时排班 */}
              <div className="bg-[rgb(245,245,245)] rounded p-4" style={{ width: '552px' }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-black font-semibold">开启临时排班</span>
                  <button
                    onClick={() => setEnableTemporarySchedule(!enableTemporarySchedule)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableTemporarySchedule ? '' : 'bg-gray-300'
                    }`}
                    style={enableTemporarySchedule ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableTemporarySchedule ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                
                {enableTemporarySchedule && (
                  <div className="space-y-3 mt-3">
                    <p className="text-sm text-gray-500">开启后，针对临时班次可以直接划线排班，不需要再去添加班次信息</p>
                    
                    <select
                      value={temporaryShiftName}
                      onChange={(e) => setTemporaryShiftName(e.target.value)}
                      className={`bg-white w-full px-3 py-1.5 border rounded text-sm outline-none ${
                        attendanceConversionRuleError ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="系统默认班次名称">系统默认班次名称</option>
                      <option value="自定义班次名称">自定义班次名称</option>
                    </select>
                    
                    <p className="text-sm text-gray-500">系统默认临时班次的名称都叫"临时班次"</p>
                    
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={requireBreakTime}
                        onChange={(e) => setRequireBreakTime(e.target.checked)}
                        className="w-4 h-4"
                        style={{ accentColor: '#0089FF' }}
                      />
                      <div className="flex items-center gap-2 text-sm">
                        <span>当临时排班时长超过</span>
                        <input
                          type="number"
                          value={breakTimeThreshold}
                          onChange={(e) => setBreakTimeThreshold(parseFloat(e.target.value))}
                          step="0.5"
                          min="0"
                          className="bg-white w-16 px-2 py-1 border border-gray-300 rounded text-sm outline-none"
                        />
                        <span>小时，必须设置休息时长</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm">是否自动设置休息时长</span>
                      <button
                        onClick={() => setAutoSetBreakTime(!autoSetBreakTime)}
                        className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                          autoSetBreakTime ? '' : 'bg-gray-300'
                        }`}
                        style={autoSetBreakTime ? { backgroundColor: '#0089FF' } : undefined}
                      >
                        <span
                          className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                            autoSetBreakTime ? 'translate-x-[16px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </button>
                    </div>
                    
                    {autoSetBreakTime && (
                      <div className="bg-white border border-gray-200 rounded p-3">
                        {hasAutoBreakTimeConfig && (
                          <div className="text-sm text-gray-600 mb-2">
                            时长≧{autoBreakMinDuration}小时的临时班次，上班{autoBreakWorkHours}小时后，需休息{autoBreakMinutes}分钟
                          </div>
                        )}
                        <button 
                          className="mb-2 px-4 py-1.5 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
                          onClick={() => setIsAutoBreakTimeModalOpen(true)}
                        >
                          {hasAutoBreakTimeConfig ? '修 改' : '添 加'}
                        </button>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={allowBreakTimeModify}
                            onChange={(e) => setAllowBreakTimeModify(e.target.checked)}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">系统自动设置休息时间后，允许排班人进行修改</span>
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <div className="text-sm text-black mb-2 font-semibold">出勤天数折算规则</div>
                      <div className="bg-white border border-gray-200 rounded p-3 space-y-3">
                        <select
                          value={attendanceConversionRule}
                          onChange={(e) => setAttendanceConversionRule(e.target.value)}
                          className={`bg-white px-3 py-1.5 border rounded text-sm outline-none ${
                            attendanceConversionRuleError ? 'border-red-500' : 'border-gray-300'
                          }`}
                          style={{ width: '494px' }}
                        >
                          <option value="默认折算">默认折算</option>
                          <option value="排班时手动填写">排班时手动填写</option>
                          <option value="系统按规则自动折算">系统按规则自动折算</option>
                          <option value="不计为出勤">不计为出勤</option>
                        </select>
                        
                        {attendanceConversionRule === '默认折算' && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <span>排的临时班次默认记为</span>
                              <input
                                type="number"
                                value={defaultAttendanceDays}
                                onChange={(e) => setDefaultAttendanceDays(parseFloat(e.target.value) || 0.05)}
                                step="0.05"
                                min="0.05"
                                className="bg-white w-20 px-2 py-1 border border-gray-300 rounded text-sm outline-none"
                              />
                              <span>天</span>
                            </div>
                            <div className="text-sm text-gray-500">例如排一个时长为5小时的临时班次，则折算为1天出勤</div>
                          </div>
                        )}
                        
                        {attendanceConversionRule === '系统按规则自动折算' && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <span>按照</span>
                              <input
                                type="number"
                                value={autoHoursPerDay}
                                onChange={(e) => setAutoHoursPerDay(parseFloat(e.target.value) || 8)}
                                step="0.5"
                                min="1"
                                max="24"
                                className="bg-white w-20 px-2 py-1 border border-gray-300 rounded text-sm outline-none"
                              />
                              <span>小时=1天进行折算</span>
                            </div>
                            <div className="text-sm text-gray-500">
                              例如按8小时=1天折算，排一个时长为2小时的临时班次，则折算为0.25天出勤
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 打卡限制 */}
              <div>
                <label className="block text-sm text-black mb-2 font-semibold">
                  打卡限制
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={allowShiftSelectWhenUnscheduled}
                      onChange={(e) => setAllowShiftSelectWhenUnscheduled(e.target.checked)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">未排班时，员工可以选择班次打卡</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={allowPunchWhenUnscheduled}
                      onChange={(e) => setAllowPunchWhenUnscheduled(e.target.checked)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">未排班时，员工可以打卡</span>
                  </label>
                </div>
              </div>

              {/* 排班修改规则 */}
              <div>
                <label className="block text-sm text-black mb-2 font-semibold">
                  排班修改规则
                </label>
                <div className="space-y-3">
                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="0"
                        checked={scheduleModifyRule === '0'}
                        onChange={(e) => setScheduleModifyRule(e.target.value)}
                        className="w-4 h-4"
                        style={{ accentColor: '#0089FF' }}
                      />
                      <span className="text-sm">可修改已发生排班</span>
                    </label>
                    <p className="text-sm text-gray-500 ml-6">可修改6个月内已经打过卡、逾时未排班的排班</p>
                  </div>
                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="1"
                        checked={scheduleModifyRule === '1'}
                        onChange={(e) => setScheduleModifyRule(e.target.value)}
                        className="w-4 h-4"
                        style={{ accentColor: '#0089FF' }}
                      />
                      <span className="text-sm">不可修改已发生排班</span>
                    </label>
                    <p className="text-sm text-gray-500 ml-6">不可修改昨天及昨天以前的排班</p>
                  </div>
                </div>
              </div>

              {/* 排休修改规则 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-black font-semibold">排休修改规则</span>
                  <button
                    onClick={() => setEnableVacationModifyRule(!enableVacationModifyRule)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableVacationModifyRule ? '' : 'bg-gray-300'
                    }`}
                    style={enableVacationModifyRule ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableVacationModifyRule ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                
                {enableVacationModifyRule && (
                  <div className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('mainAdmin')}
                          onChange={(e) => updateVacationRestrictions('mainAdmin', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">考勤组主负责人不能修改排休</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('subAdmin')}
                          onChange={(e) => updateVacationRestrictions('subAdmin', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">考勤组子负责人不能修改排休</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('scheduler')}
                          onChange={(e) => updateVacationRestrictions('scheduler', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">排班子管理员不能修改排休（同号提示：在排班管理权限设置中添加���排班人员）</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('person')}
                          onChange={(e) => updateVacationRestrictions('person', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">排班人不能修改排休（同号提示：在排班人中添加的有排班权限的人员）</span>
                      </label>
                    </div>
                    {vacationModifyRestrictionsError && (
                      <p className="text-xs text-red-500">请至少选择一项排休修改规则</p>
                    )}
                  </div>
                )}
              </div>

              {/* 请假后排班修改规则 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-black font-semibold">请假后排班修改规则</span>
                  <button
                    onClick={() => setEnableLeaveModifyRule(!enableLeaveModifyRule)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableLeaveModifyRule ? '' : 'bg-gray-300'
                    }`}
                    style={enableLeaveModifyRule ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableLeaveModifyRule ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                
                {enableLeaveModifyRule && (
                  <div className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={leaveModifyRestrictions.includes('noScheduleNoAdd')}
                          onChange={(e) => updateLeaveRestrictions('noScheduleNoAdd', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">员工未排班已进行了请假，不允许再排班</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={leaveModifyRestrictions.includes('hasScheduleNoModify')}
                          onChange={(e) => updateLeaveRestrictions('hasScheduleNoModify', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">员工已排班已进行了请假，不允许再修改排班</span>
                      </label>
                    </div>
                    {leaveModifyRestrictionsError && (
                      <p className="text-xs text-red-500">请至少选择一项请假后排班修改规则</p>
                    )}
                  </div>
                )}
              </div>

              {/* 排班发布规则 */}
              <div>
                <label className="block text-sm text-black mb-2 font-semibold">
                  排班发布规则
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="0"
                      checked={publishRule === '0'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">保存即自动发布</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="1"
                      checked={publishRule === '1'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">手动发布</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="2"
                      checked={publishRule === '2'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">审批通过后自动发布</span>
                    <button 
                      className="text-blue-600 text-sm hover:underline"
                      onClick={() => setShowApprovalProcess(true)}
                    >
                      设置审批流程
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="3"
                      checked={publishRule === '3'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">审批通过后手动发布</span>
                    <button 
                      className="text-blue-600 text-sm hover:underline"
                      onClick={() => setShowApprovalProcess(true)}
                    >
                      设置审批流程
                    </button>
                  </div>
                </div>
              </div>

              {/* 未排班提醒 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-black font-semibold">未排班提醒</span>
                  <button
                    onClick={() => setEnableUnscheduledReminder(!enableUnscheduledReminder)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableUnscheduledReminder ? '' : 'bg-gray-300'
                    }`}
                    style={enableUnscheduledReminder ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableUnscheduledReminder ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500 mb-3">开启后，未进行排班或排休时都会进行提醒</p>
                
                {enableUnscheduledReminder && (
                  <div className="bg-[rgb(245,245,245)] border border-gray-200 rounded p-4 space-y-4">
                    {/* 未排班规则 */}
                    <div>
                      <label className="block text-sm text-black mb-2 font-semibold">未排班规则</label>
                      <div className="flex items-center gap-2 flex-wrap text-sm">
                        <span>今天至</span>
                        <NumberSelectDropdown
                          value={unscheduledDaysAhead}
                          onChange={setUnscheduledDaysAhead}
                          min={1}
                          max={30}
                        />
                        <span>天内，未排班天数超过</span>
                        <NumberSelectDropdown
                          value={unscheduledDaysThreshold}
                          onChange={setUnscheduledDaysThreshold}
                          min={1}
                          max={30}
                        />
                        <span>天则提醒</span>
                      </div>
                    </div>
                    
                    {/* 提醒时间 */}
                    <div>
                      <label className="block text-sm text-black mb-2 font-semibold">
                        提醒时间
                      </label>
                      <div className="flex items-center gap-2 text-sm">
                        <span>每天</span>
                        <TimeSelectDropdown
                          value={reminderTime}
                          onChange={setReminderTime}
                        />
                        <span>提醒</span>
                      </div>
                    </div>
                    
                    {/* 提醒范围 */}
                    <div>
                      <label className="block text-sm text-black mb-2 font-semibold">
                        提醒范围
                      </label>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value="0"
                            checked={reminderScope.includes('0')}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setReminderScope([...reminderScope, '0']);
                              } else {
                                setReminderScope(reminderScope.filter(s => s !== '0'));
                              }
                            }}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">考勤组主负责人</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value="1"
                            checked={reminderScope.includes('1')}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setReminderScope([...reminderScope, '1']);
                              } else {
                                setReminderScope(reminderScope.filter(s => s !== '1'));
                              }
                            }}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">考勤组子���责人</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value="2"
                            checked={reminderScope.includes('2')}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setReminderScope([...reminderScope, '2']);
                              } else {
                                setReminderScope(reminderScope.filter(s => s !== '2'));
                              }
                            }}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">未被排班人员</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-2 flex-shrink-0">
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50"
            >
              取 消
            </button>
            <button
              onClick={handleSaveScheduleRule}
              className="px-4 py-1.5 text-white rounded text-sm"
              style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
            >
              保 存
            </button>
          </div>
        </div>
      </DrawerSidebar>

      {/* 编辑排班规则侧边栏 */}
      <DrawerSidebar
        isOpen={isEditDrawerOpen}
        onClose={() => {
          setIsEditDrawerOpen(false);
          setEditingRule(null);
        }}
        title="编辑排班规则"
        width={600}
        hasUnsavedChanges={isEditRuleDirty}
        confirmMessage={CONFIRM_CLOSE_MESSAGE}
      >
        <div className="flex flex-col h-full">
          {/* 表单内容区 - 与新增排班规则相同 */}
          <div className="flex-1 overflow-auto px-6 py-4">
            <div className="space-y-6">
              {/* 排班规则名称 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">
                  排班规则名称<span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  defaultValue={editingRule?.name || ''}
                  placeholder="请输入排班规则名称"
                  className="bg-white w-full px-3 py-1.5 border border-gray-300 rounded text-sm outline-none"
                />
              </div>

              {/* 排班周期 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">排班周期</label>
                <div className="flex items-center gap-2">
                  <select 
                    value={scheduleCycleType}
                    onChange={(e) => setScheduleCycleType(e.target.value)}
                    className="bg-white px-3 py-1.5 border border-gray-300 rounded text-sm outline-none"
                  >
                    <option value="当月">当月</option>
                    <option value="自定义">自定义</option>
                  </select>
                  <select
                    value={scheduleCycleDay}
                    onChange={(e) => setScheduleCycleDay(e.target.value)}
                    className="bg-white px-3 py-1.5 border border-gray-300 rounded text-sm outline-none w-20"
                  >
                    {Array.from({ length: 28 }, (_, i) => i + 1).map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                  <span className="text-sm text-gray-700">日至次月1日</span>
                </div>
              </div>

              {/* 排班合规性设置 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">
                  排班合规性设置
                </label>
                <div className="bg-gray-50 rounded p-4">
                  <button
                    onClick={() => setIsComplianceModalOpen(true)}
                    className="mb-3 px-4 py-1.5 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
                  >
                    修 改
                  </button>
                  <div className="space-y-3 text-sm">
                    <div>
                      <div className="font-bold text-black mb-2">排班上限设置</div>
                      <div className="bg-white rounded p-3 text-gray-600 space-y-1">
                        {generateLimitTexts().map((text, index) => (
                          <div key={index}>{text}</div>
                        ))}
                      </div>
                    </div>
                    {complianceSettings.warnings.length > 0 && (
                      <div>
                        <div className="font-bold text-black mb-2">排班风险预警</div>
                        <div className="bg-white rounded p-3 text-gray-600 space-y-1">
                          {generateWarningTexts().map((text, index) => (
                            <div key={index}>{text}</div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 开启一天多班次 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">开启一天多班次</span>
                  <button
                    onClick={() => setEnableMultipleShifts(!enableMultipleShifts)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableMultipleShifts ? '' : 'bg-gray-300'
                    }`}
                    style={enableMultipleShifts ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableMultipleShifts ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500">开启后，一天可以排多个班次；不开启一天只能排一个班次</p>
              </div>

              {/* 开启班次之间不允许打卡 - 仅在开启一天多班次时显示 */}
              {enableMultipleShifts && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-gray-700 font-semibold">两个班次之间连班时，中间无需打卡</span>
                    <button
                      onClick={() => setEnableNoPunchBetweenShifts(!enableNoPunchBetweenShifts)}
                      className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                        enableNoPunchBetweenShifts ? '' : 'bg-gray-300'
                      }`}
                      style={enableNoPunchBetweenShifts ? { backgroundColor: '#0089FF' } : undefined}
                    >
                      <span
                        className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                          enableNoPunchBetweenShifts ? 'translate-x-[16px]' : 'translate-x-[2px]'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-sm text-gray-500">开启后，两个班次之间连班时，中间无打卡</p>
                </div>
              )}

              {/* 开启入职前日期不允许排班 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">开启入职日期不允许排班</span>
                  <button
                    onClick={() => setEnablePreEntryRestriction(!enablePreEntryRestriction)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enablePreEntryRestriction ? '' : 'bg-gray-300'
                    }`}
                    style={enablePreEntryRestriction ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enablePreEntryRestriction ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500">开启后，新入职员工入职前日期不允许在排班</p>
              </div>

              {/* 开启临时排班 */}
              <div className="bg-gray-50 border border-gray-200 rounded p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">开启临时排班</span>
                  <button
                    onClick={() => setEnableTemporarySchedule(!enableTemporarySchedule)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableTemporarySchedule ? '' : 'bg-gray-300'
                    }`}
                    style={enableTemporarySchedule ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableTemporarySchedule ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                
                {enableTemporarySchedule && (
                  <div className="space-y-3 mt-3">
                    <p className="text-sm text-gray-500">开启后，针对临时班次可以直接划线排班，不需要再去添加班次信息</p>
                    
                    <select
                      value={temporaryShiftName}
                      onChange={(e) => setTemporaryShiftName(e.target.value)}
                      className={`bg-white w-full px-3 py-1.5 border rounded text-sm outline-none ${
                        attendanceConversionRuleError ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="系统默认班次名称">系统默认班次名称</option>
                      <option value="自定义班次名称">自定义班次名称</option>
                    </select>
                    
                    <p className="text-sm text-gray-500">系统默认临时班次的名称都叫"临时班次"</p>
                    
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={requireBreakTime}
                        onChange={(e) => setRequireBreakTime(e.target.checked)}
                        className="w-4 h-4"
                        style={{ accentColor: '#0089FF' }}
                      />
                      <div className="flex items-center gap-2 text-sm">
                        <span>当临时排班时长超过</span>
                        <input
                          type="number"
                          value={breakTimeThreshold}
                          onChange={(e) => setBreakTimeThreshold(parseFloat(e.target.value))}
                          step="0.5"
                          min="0"
                          className="bg-white w-16 px-2 py-1 border border-gray-300 rounded text-sm outline-none"
                        />
                        <span>小时，必须设置休息时长</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm">是否自动设置休息时长</span>
                      <button
                        onClick={() => setAutoSetBreakTime(!autoSetBreakTime)}
                        className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                          autoSetBreakTime ? '' : 'bg-gray-300'
                        }`}
                        style={autoSetBreakTime ? { backgroundColor: '#0089FF' } : undefined}
                      >
                        <span
                          className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                            autoSetBreakTime ? 'translate-x-[16px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </button>
                    </div>
                    
                    {autoSetBreakTime && (
                      <div className="bg-white border border-gray-200 rounded p-3">
                        {hasAutoBreakTimeConfig && (
                          <div className="text-sm text-gray-600 mb-2">
                            时长≧{autoBreakMinDuration}小时的临时班次，上班{autoBreakWorkHours}小时后，需休息{autoBreakMinutes}分钟
                          </div>
                        )}
                        <button className="mb-2 px-4 py-1.5 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
                          onClick={() => setIsAutoBreakTimeModalOpen(true)}
                        >
                          {hasAutoBreakTimeConfig ? '修 改' : '添 加'}
                        </button>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={allowBreakTimeModify}
                            onChange={(e) => setAllowBreakTimeModify(e.target.checked)}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">系统自动设置休息时间后，允许排班人进行修改</span>
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <div className="text-sm text-gray-700 mb-2 font-semibold">出勤天数折算规则</div>
                      <div className="bg-white border border-gray-200 rounded p-3 space-y-3">
                        <select
                          value={attendanceConversionRule}
                          onChange={(e) => setAttendanceConversionRule(e.target.value)}
                          className={`bg-white px-3 py-1.5 border rounded text-sm outline-none ${
                            attendanceConversionRuleError ? 'border-red-500' : 'border-gray-300'
                          }`}
                          style={{ width: '494px' }}
                        >
                          <option value="默认折算">默认折算</option>
                          <option value="排班时手动填写">排班时手动填写</option>
                          <option value="系统按规则自动折算">系统按规则自动折算</option>
                          <option value="不计为出勤">不计为出勤</option>
                        </select>
                        
                        {attendanceConversionRule === '默认折算' && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <span>排的临时班次默认记为</span>
                              <input
                                type="number"
                                value={defaultAttendanceDays}
                                onChange={(e) => setDefaultAttendanceDays(parseFloat(e.target.value) || 0.05)}
                                step="0.05"
                                min="0.05"
                                className="bg-white w-20 px-2 py-1 border border-gray-300 rounded text-sm outline-none"
                              />
                              <span>天</span>
                            </div>
                            <div className="text-sm text-gray-500">例如排一个时长为5小时的临时班次，则折算为1天出勤</div>
                          </div>
                        )}
                        
                        {attendanceConversionRule === '系统按规则自动折算' && (
                          <div className="space-y-2">
                            <div className="text-sm text-gray-600">按统一设置的X小时对应一天规则折算</div>
                            <div className="flex items-center gap-2 text-sm text-gray-600 mt-2">
                              <span>每</span>
                              <input
                                type="number"
                                value={autoHoursPerDay}
                                onChange={(e) => setAutoHoursPerDay(parseFloat(e.target.value) || 8)}
                                step="0.5"
                                min="1"
                                max="24"
                                className="bg-white w-16 px-2 py-1 border border-gray-300 rounded text-sm outline-none"
                              />
                              <span>小时折算为1天</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 打卡限制 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">
                  打卡限制
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={allowShiftSelectWhenUnscheduled}
                      onChange={(e) => setAllowShiftSelectWhenUnscheduled(e.target.checked)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">未排班时，员工可以选择班次打卡</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={allowPunchWhenUnscheduled}
                      onChange={(e) => setAllowPunchWhenUnscheduled(e.target.checked)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">未排班时，员工可以打卡</span>
                  </label>
                </div>
              </div>

              {/* 排班修改规则 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">
                  排班修改规则<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="space-y-3">
                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="0"
                        checked={scheduleModifyRule === '0'}
                        onChange={(e) => setScheduleModifyRule(e.target.value)}
                        className="w-4 h-4"
                        style={{ accentColor: '#0089FF' }}
                      />
                      <span className="text-sm">可修改已发生排班</span>
                    </label>
                    <p className="text-sm text-gray-500 ml-6">可修改6个月内已经打过卡、逾时未排班的排班</p>
                  </div>
                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="1"
                        checked={scheduleModifyRule === '1'}
                        onChange={(e) => setScheduleModifyRule(e.target.value)}
                        className="w-4 h-4"
                        style={{ accentColor: '#0089FF' }}
                      />
                      <span className="text-sm">不可修改已发生排班</span>
                    </label>
                    <p className="text-sm text-gray-500 ml-6">不可修改昨天及昨天以前的排班</p>
                  </div>
                </div>
              </div>

              {/* 排休修改规则 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">排休修改规则</span>
                  <button
                    onClick={() => setEnableVacationModifyRule(!enableVacationModifyRule)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableVacationModifyRule ? '' : 'bg-gray-300'
                    }`}
                    style={enableVacationModifyRule ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableVacationModifyRule ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                
                {enableVacationModifyRule && (
                  <div className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('mainAdmin')}
                          onChange={(e) => updateVacationRestrictions('mainAdmin', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">考勤组主负责人不能修改排休</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('subAdmin')}
                          onChange={(e) => updateVacationRestrictions('subAdmin', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">考勤组子负责人不能修改排休</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('scheduler')}
                          onChange={(e) => updateVacationRestrictions('scheduler', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">排班子管理员不能修改排休（同号提示：在排班管理权限设置中添加的排班人员）</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('person')}
                          onChange={(e) => updateVacationRestrictions('person', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">排班人不能修改排休（同号提示：在排班人中添加的有排班权限的人员）</span>
                      </label>
                    </div>
                    {vacationModifyRestrictionsError && (
                      <p className="text-xs text-red-500">请至少选择一项排休修改规则</p>
                    )}
                  </div>
                )}
              </div>

              {/* 请假后排班��改规则 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">请假后排班修改规则</span>
                  <button
                    onClick={() => setEnableLeaveModifyRule(!enableLeaveModifyRule)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableLeaveModifyRule ? '' : 'bg-gray-300'
                    }`}
                    style={enableLeaveModifyRule ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableLeaveModifyRule ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                
                {enableLeaveModifyRule && (
                  <div className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={leaveModifyRestrictions.includes('noScheduleNoAdd')}
                          onChange={(e) => updateLeaveRestrictions('noScheduleNoAdd', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">员工未排班已进行了请假，不允许再排班</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={leaveModifyRestrictions.includes('hasScheduleNoModify')}
                          onChange={(e) => updateLeaveRestrictions('hasScheduleNoModify', e.target.checked)}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">员工已排班且进行了请假，不允许再修改排班</span>
                      </label>
                    </div>
                    {leaveModifyRestrictionsError && (
                      <p className="text-xs text-red-500">请至少选择一项请假后排班修改规则</p>
                    )}
                  </div>
                )}
              </div>

              {/* 排班发布规则 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">
                  排班发布规则<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="0"
                      checked={publishRule === '0'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">保存即自动发布</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="1"
                      checked={publishRule === '1'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">手动发布</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="2"
                      checked={publishRule === '2'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">审批通过后自动发布</span>
                    <button 
                      className="text-blue-600 text-sm hover:underline"
                      onClick={() => setShowApprovalProcess(true)}
                    >
                      设置审批流程
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="3"
                      checked={publishRule === '3'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">审批通过后手动发布</span>
                    <button 
                      className="text-blue-600 text-sm hover:underline"
                      onClick={() => setShowApprovalProcess(true)}
                    >
                      设置审批流程
                    </button>
                  </div>
                </div>
              </div>

              {/* 未排班提醒 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">未排班提醒</span>
                  <button
                    onClick={() => setEnableUnscheduledReminder(!enableUnscheduledReminder)}
                    className={`relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ${
                      enableUnscheduledReminder ? '' : 'bg-gray-300'
                    }`}
                    style={enableUnscheduledReminder ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform ${
                        enableUnscheduledReminder ? 'translate-x-[16px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500 mb-3">开启后，未进行排班或排休时都会进行提醒</p>
                
                {enableUnscheduledReminder && (
                  <div className="bg-gray-50 border border-gray-200 rounded p-4 space-y-4">
                    {/* 未排班规则 */}
                    <div>
                      <label className="block text-sm text-gray-700 mb-2 font-semibold">未排班规则</label>
                      <div className="flex items-center gap-2 flex-wrap text-sm">
                        <span>今天至</span>
                        <NumberSelectDropdown
                          value={unscheduledDaysAhead}
                          onChange={setUnscheduledDaysAhead}
                          min={1}
                          max={30}
                        />
                        <span>天内，</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap text-sm mt-2">
                        <span>未排班天数超过</span>
                        <NumberSelectDropdown
                          value={unscheduledDaysThreshold}
                          onChange={setUnscheduledDaysThreshold}
                          min={1}
                          max={30}
                        />
                        <span>天则提醒</span>
                      </div>
                    </div>
                    
                    {/* 提醒��间 */}
                    <div>
                      <label className="block text-sm text-gray-700 mb-2 font-semibold">
                        提醒时间<span className="text-red-500 ml-1">*</span>
                      </label>
                      <div className="flex items-center gap-2 text-sm">
                        <span>每天</span>
                        <TimeSelectDropdown
                          value={reminderTime}
                          onChange={setReminderTime}
                        />
                        <span>提醒</span>
                      </div>
                    </div>
                    
                    {/* 提醒范围 */}
                    <div>
                      <label className="block text-sm text-gray-700 mb-2 font-semibold">
                        提醒范围<span className="text-red-500 ml-1">*</span>
                      </label>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value="0"
                            checked={reminderScope.includes('0')}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setReminderScope([...reminderScope, '0']);
                              } else {
                                setReminderScope(reminderScope.filter(s => s !== '0'));
                              }
                            }}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">考勤组主负责人</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value="1"
                            checked={reminderScope.includes('1')}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setReminderScope([...reminderScope, '1']);
                              } else {
                                setReminderScope(reminderScope.filter(s => s !== '1'));
                              }
                            }}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">考勤组子负责人</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value="2"
                            checked={reminderScope.includes('2')}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setReminderScope([...reminderScope, '2']);
                              } else {
                                setReminderScope(reminderScope.filter(s => s !== '2'));
                              }
                            }}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">未被排班人员</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-2 flex-shrink-0">
            <button
              onClick={() => {
                resetForm();
                setIsEditDrawerOpen(false);
                setEditingRule(null);
              }}
              className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50"
            >
              取 消
            </button>
            <button
              onClick={handleEditScheduleRule}
              className="px-4 py-1.5 text-white rounded text-sm"
              style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
            >
              保 存
            </button>
          </div>
        </div>
      </DrawerSidebar>

      {/* 排班合规性设置模态框 */}
      <ComplianceSettingsModal
        isOpen={isComplianceModalOpen}
        onClose={() => setIsComplianceModalOpen(false)}
        initialSettings={complianceSettings}
        onSave={(settings) => setComplianceSettings(settings)}
      />

      {/* 自动设置休息时间模态框 */}
      <AutoBreakTimeModal
        isOpen={isAutoBreakTimeModalOpen}
        onClose={() => setIsAutoBreakTimeModalOpen(false)}
        onSave={(minDuration, workHours, breakMinutes) => {
          setAutoBreakMinDuration(minDuration);
          setAutoBreakWorkHours(workHours);
          setAutoBreakMinutes(breakMinutes);
          setHasAutoBreakTimeConfig(true);
          setAutoBreakTimeConfigError(false);
        }}
        initialValues={{
          minDuration: autoBreakMinDuration,
          workHours: autoBreakWorkHours,
          breakMinutes: autoBreakMinutes
        }}
      />

      {/* 考勤组选择器 */}
      <AttendanceGroupSelector
        isOpen={isAttendanceGroupSelectorOpen}
        onClose={() => setIsAttendanceGroupSelectorOpen(false)}
        onConfirm={(groups) => {
          setSelectedApplicableGroups(groups);
          if (groups.length > 0) {
            setApplicableGroupsError(false);
          }
          setIsAttendanceGroupSelectorOpen(false);
        }}
        title="选择考勤组"
        initialSelected={selectedApplicableGroups}
      />

      {/* 删除确认弹窗 */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.16)] bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-96">
            <div className="p-6">
              <div className="text-base text-gray-800 mb-6">
                确定删除当前排班规则？
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setDeletingRule(null);
                  }}
                  className="px-6 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    if (deletingRule) {
                      // 从列表中删除规则
                      setScheduleRulesData(prevData => prevData.filter(rule => rule.id !== deletingRule.id));
                      toast.success('删除成功');
                    }
                    setIsDeleteModalOpen(false);
                    setDeletingRule(null);
                  }}
                  className="px-6 py-1.5 text-white rounded text-sm"
                  style={{ backgroundColor: '#0089FF' }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 新增排班人侧边栏 */}
      <DrawerSidebar
        isOpen={isSchedulerDrawerOpen}
        onClose={() => setIsSchedulerDrawerOpen(false)}
        title="设置排班人"
        width={600}
        hasUnsavedChanges={isNewSchedulerDirty}
        confirmMessage={CONFIRM_CLOSE_MESSAGE}
      >
        <div className="flex flex-col h-full">
          {/* 表单内容区 */}
          <div className="flex-1 overflow-auto px-6 py-4">
            <div className="space-y-4">
              {/* 第一个卡片：设置排班人 */}
              <div>
                <h3 className="text-sm text-gray-800 mb-2 font-bold">设置排班人</h3>
                <div className="border border-gray-200 rounded-[5px] p-4" style={{ backgroundColor: '#F5F5F5' }}>
                  <div className="space-y-3">
                  {/* 指定成员 */}
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="schedulerMemberType"
                      value="specified"
                      checked={schedulerMemberType === 'specified'}
                      onChange={(e) => setSchedulerMemberType(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">指定成员</span>
                  </label>
                  
                  {/* 主管 */}
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="schedulerMemberType"
                      value="manager"
                      checked={schedulerMemberType === 'manager'}
                      onChange={(e) => setSchedulerMemberType(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">主管</span>
                  </label>
                  
                  {/* 按角色 */}
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="schedulerMemberType"
                      value="role"
                      checked={schedulerMemberType === 'role'}
                      onChange={(e) => setSchedulerMemberType(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">按角色</span>
                  </label>
                  
                  {/* 统一操作区 - 根据选择类型显示不同内容 */}
                  {schedulerMemberType === 'specified' && (
                    <div className="mt-3">
                      {/* 操作按钮 */}
                      <div className="flex items-center gap-3 mb-2">
                        <button 
                          className="px-4 py-1.5 border border-gray-300 rounded-[5px] text-sm hover:bg-gray-50 bg-white"
                          onClick={() => setIsSelectMemberModalOpen(true)}
                        >
                          {selectedMembers.length > 0 ? '修改成员' : '添加成员'}
                        </button>
                        {selectedMembers.length > 0 && (
                          <button 
                            className="text-sm hover:opacity-70"
                            style={{ color: '#0089FF' }}
                            onClick={() => setSelectedMembers([])}
                          >
                            清空
                          </button>
                        )}
                      </div>
                      
                      {/* 红色提示文字 */}
                      {selectedMembers.length === 0 && (
                        <div className="text-red-500 text-sm mb-2">请选择排班人</div>
                      )}
                      
                      {/* 已选成员列表 */}
                      {selectedMembers.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {selectedMembers.map(member => (
                            <div 
                              key={member.id}
                              className="inline-flex items-center gap-1 px-2 rounded-[5px] text-sm"
                              style={{ 
                                height: '32px',
                                border: '1px solid #0089FF',
                                color: '#0089FF',
                                backgroundColor: '#E6F7FF'
                              }}
                            >
                              <span className="text-[12px]">{member.name}</span>
                              <button
                                onClick={() => {
                                  setSelectedMembers(selectedMembers.filter(m => m.id !== member.id));
                                }}
                                className="hover:opacity-70"
                                style={{ color: '#0089FF' }}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {schedulerMemberType === 'role' && (
                    <div className="mt-3">
                      {/* 操作按钮 */}
                      <div className="flex items-center gap-3 mb-2">
                        <button 
                          className="px-4 py-1.5 border border-gray-300 rounded-[5px] text-sm hover:bg-gray-50 bg-white"
                          onClick={() => setIsSelectMemberModalOpen(true)}
                        >
                          {selectedRoles.length > 0 ? '修改角色' : '添加角色'}
                        </button>
                        {selectedRoles.length > 0 && (
                          <button 
                            className="text-sm hover:opacity-70"
                            style={{ color: '#0089FF' }}
                            onClick={() => setSelectedRoles([])}
                          >
                            清空
                          </button>
                        )}
                      </div>
                      
                      {/* 红色提示文字 */}
                      {selectedRoles.length === 0 && (
                        <div className="text-red-500 text-sm mb-2">请选择排班人</div>
                      )}
                      
                      {/* 已选角色列表 */}
                      {selectedRoles.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {selectedRoles.map(role => (
                            <div 
                              key={role.id}
                              className="inline-flex items-center gap-1 px-2 rounded-[5px] text-sm"
                              style={{ 
                                height: '32px',
                                border: '1px solid #0089FF',
                                color: '#0089FF',
                                backgroundColor: '#E6F7FF'
                              }}
                            >
                              <span className="text-[12px]">{role.name}</span>
                              <button
                                onClick={() => {
                                  setSelectedRoles(selectedRoles.filter(r => r.id !== role.id));
                                }}
                                className="hover:opacity-70"
                                style={{ color: '#0089FF' }}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  </div>
                </div>
              </div>

              {/* 第二个卡片：排班范围 */}
              <div>
                <h3 className="text-sm text-gray-800 mb-2 font-bold">排班范围</h3>
                <div className="border border-gray-200 rounded-lg p-4" style={{ backgroundColor: '#F5F5F5' }}>
                  <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="schedulerScope"
                      value="company"
                      checked={schedulerScope === 'company'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">全公司</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="schedulerScope"
                      value="department"
                      checked={schedulerScope === 'department'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">所在部门</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="schedulerScope"
                      value="subDepartment"
                      checked={schedulerScope === 'subDepartment'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">下级部门</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="schedulerScope"
                      value="departmentAndSub"
                      checked={schedulerScope === 'departmentAndSub'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">所在部门及下级部门</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="schedulerScope"
                      value="specifiedDepartmentAndMembers"
                      checked={schedulerScope === 'specifiedDepartmentAndMembers'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">指定部门和成员</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="schedulerScope"
                      value="self"
                      checked={schedulerScope === 'self'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">仅自己</span>
                  </label>
                  
                  {/* 指定部门和成员选中时���示的内容 */}
                  {schedulerScope === 'specifiedDepartmentAndMembers' && (
                    <div className="mt-3">
                      {/* 按钮区 */}
                      <div className="flex items-center gap-2 mb-3">
                        <button 
                          className="px-4 py-1.5 border border-gray-300 rounded-[5px] text-sm hover:bg-gray-50 bg-white"
                          onClick={() => setIsSelectDeptMemberModalOpen(true)}
                        >
                          添加部门或成员
                        </button>
                        {selectedDeptMembers.length > 0 && (
                          <button 
                            className="text-sm hover:opacity-70"
                            style={{ color: '#0089FF' }}
                            onClick={() => setSelectedDeptMembers([])}
                          >
                            清空
                          </button>
                        )}
                      </div>
                      
                      {/* 已选部门和成员列表 */}
                      {selectedDeptMembers.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {selectedDeptMembers.map(item => (
                            <div 
                              key={item.id}
                              className="inline-flex items-center gap-1 px-2 rounded text-sm"
                              style={{ 
                                height: '32px',
                                backgroundColor: '#E6F4FF',
                                color: '#0089FF',
                                border: '1px solid #91D5FF'
                              }}
                            >
                              <span className="text-[12px]">{item.name}</span>
                              <button
                                onClick={() => {
                                  setSelectedDeptMembers(selectedDeptMembers.filter(i => i.id !== item.id));
                                }}
                                className="hover:opacity-70"
                                style={{ color: '#0089FF' }}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 底部按钮区 */}
          <div className="border-t border-gray-200 px-6 py-4 flex justify-end">
            <button 
              className="px-8 py-1.5 text-white text-sm"
              style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
              onClick={handleSaveScheduler}
            >
              保 存
            </button>
          </div>
        </div>
      </DrawerSidebar>

      {/* 选择部门与人员弹窗 */}
      <SchedulePersonSelector
        isOpen={isSelectDeptMemberModalOpen}
        onClose={() => setIsSelectDeptMemberModalOpen(false)}
        onConfirm={(items: SelectedItem[]) => {
          const newItems = items.map(item => ({
            id: item.id,
            name: item.name,
            type: item.type
          }));
          setSelectedDeptMembers(newItems);
          setIsSelectDeptMemberModalOpen(false);
        }}
        showSchedulerTip={true}
      />

      {/* 添加成员弹窗 */}
      <MemberOnlySelector
        isOpen={isSelectMemberModalOpen}
        onClose={() => setIsSelectMemberModalOpen(false)}
        onConfirm={(items: SelectedItem[]) => {
          const newItems = items.map(item => ({
            id: item.id,
            name: item.name
          }));
          // 根据模式保存到不同的状态
          if (schedulerMemberType === 'role') {
            setSelectedRoles(newItems);
          } else {
            setSelectedMembers(newItems);
          }
          setIsSelectMemberModalOpen(false);
        }}
        title={schedulerMemberType === 'role' ? '添加角色' : '添加成员'}
        mode={schedulerMemberType === 'role' ? 'role' : 'member'}
        showAlert={true}
        alertText="排班人需要是考勤组主负责人，或者是有排班权限的考勤组子负责人，有考勤打卡应用权限的钉钉子管理员"
      />

      {/* 删除排班人确认弹窗 */}
      {isDeleteSchedulerModalOpen && (
        <div 
          className="fixed inset-0 flex items-start justify-center z-50" 
          style={{ 
            backgroundColor: 'rgba(140, 140, 140, 0.3)',
            paddingTop: '150px'
          }}
        >
          <div className="bg-white rounded-lg shadow-xl w-96">
            <div className="p-6">
              <div className="text-base text-gray-800 mb-6">
                确定删除该排班人？
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setIsDeleteSchedulerModalOpen(false);
                    setDeletingScheduler(null);
                  }}
                  className="px-6 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50 bg-white"
                >
                  取消
                </button>
                <button
                  onClick={handleDeleteScheduler}
                  className="px-6 py-1.5 text-white rounded text-sm"
                  style={{ backgroundColor: '#0089FF' }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 编辑排班人侧边栏 */}
      <DrawerSidebar
        isOpen={isEditSchedulerDrawerOpen}
        onClose={() => {
          setIsEditSchedulerDrawerOpen(false);
          setEditingScheduler(null);
        }}
        title="编辑排班人"
        hasUnsavedChanges={isEditSchedulerDirty}
        confirmMessage={CONFIRM_CLOSE_MESSAGE}
      >
        <div className="flex flex-col h-full">
          {/* 内容区 */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <div className="space-y-5">
              {/* 排班人 */}
              <div>
                <div className="flex items-center gap-1 mb-2">
                  <span className="text-red-500">*</span>
                  <span className="text-sm text-gray-700">排班人</span>
                </div>
                <div className="border border-gray-200 rounded-lg p-4" style={{ backgroundColor: '#F5F5F5' }}>
                  <div className="space-y-3">
                  {/* 指定成员 */}
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="editSchedulerMemberType"
                      value="specified"
                      checked={schedulerMemberType === 'specified'}
                      onChange={(e) => setSchedulerMemberType(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">指定成员</span>
                  </label>
                  
                  {/* 主管 */}
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="editSchedulerMemberType"
                      value="manager"
                      checked={schedulerMemberType === 'manager'}
                      onChange={(e) => setSchedulerMemberType(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">主管</span>
                  </label>
                  
                  {/* 按角色 */}
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="editSchedulerMemberType"
                      value="role"
                      checked={schedulerMemberType === 'role'}
                      onChange={(e) => setSchedulerMemberType(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">按角色</span>
                  </label>
                  
                  {/* 统一操作区 - 根据选择类型显示不同内容 */}
                  {schedulerMemberType === 'specified' && (
                    <div className="mt-3">
                      {/* 操作按钮 */}
                      <div className="flex items-center gap-3 mb-2">
                        <button 
                          className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50 bg-white"
                          onClick={() => setIsSelectMemberModalOpen(true)}
                        >
                          {selectedMembers.length > 0 ? '修改成员' : '添加成员'}
                        </button>
                        {selectedMembers.length > 0 && (
                          <button 
                            className="text-sm hover:opacity-70"
                            style={{ color: '#0089FF' }}
                            onClick={() => setSelectedMembers([])}
                          >
                            清空
                          </button>
                        )}
                      </div>
                      
                      {/* 已选成员列表 */}
                      {selectedMembers.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {selectedMembers.map(member => (
                            <div 
                              key={member.id}
                              className="inline-flex items-center gap-1 px-2 rounded-[5px] text-sm"
                              style={{ 
                                height: '32px',
                                border: '1px solid #0089FF',
                                color: '#0089FF',
                                backgroundColor: '#E6F7FF'
                              }}
                            >
                              <span className="text-[12px]">{member.name}</span>
                              <button
                                onClick={() => {
                                  setSelectedMembers(selectedMembers.filter(m => m.id !== member.id));
                                }}
                                className="hover:opacity-70"
                                style={{ color: '#0089FF' }}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {schedulerMemberType === 'role' && (
                    <div className="mt-3">
                      {/* 操作按钮 */}
                      <div className="flex items-center gap-3 mb-2">
                        <button 
                          className="px-4 py-1.5 border border-gray-300 rounded-[5px] text-sm hover:bg-gray-50 bg-white"
                          onClick={() => setIsSelectMemberModalOpen(true)}
                        >
                          {selectedRoles.length > 0 ? '修改角色' : '添加角色'}
                        </button>
                        {selectedRoles.length > 0 && (
                          <button 
                            className="text-sm hover:opacity-70"
                            style={{ color: '#0089FF' }}
                            onClick={() => setSelectedRoles([])}
                          >
                            清空
                          </button>
                        )}
                      </div>
                      
                      {/* 红色提示文字 */}
                      {selectedRoles.length === 0 && (
                        <div className="text-red-500 text-sm mb-2">请选择排班人</div>
                      )}
                      
                      {/* 已选角色列表 */}
                      {selectedRoles.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {selectedRoles.map(role => (
                            <div 
                              key={role.id}
                              className="inline-flex items-center gap-1 px-2 rounded-[5px] text-sm"
                              style={{ 
                                height: '32px',
                                border: '1px solid #0089FF',
                                color: '#0089FF',
                                backgroundColor: '#E6F7FF'
                              }}
                            >
                              <span className="text-[12px]">{role.name}</span>
                              <button
                                onClick={() => {
                                  setSelectedRoles(selectedRoles.filter(r => r.id !== role.id));
                                }}
                                className="hover:opacity-70"
                                style={{ color: '#0089FF' }}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  </div>
                </div>
              </div>

              {/* 排班范围 */}
              <div>
                <div className="flex items-center gap-1 mb-2">
                  <span className="text-red-500">*</span>
                  <span className="text-sm text-gray-700">排班范围</span>
                </div>
                <div className="border border-gray-200 rounded-lg p-4" style={{ backgroundColor: '#F5F5F5' }}>
                  <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="editSchedulerScope"
                      value="company"
                      checked={schedulerScope === 'company'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">全公司</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="editSchedulerScope"
                      value="department"
                      checked={schedulerScope === 'department'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">所在部门</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="editSchedulerScope"
                      value="subDepartment"
                      checked={schedulerScope === 'subDepartment'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">下级部门</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="editSchedulerScope"
                      value="departmentAndSub"
                      checked={schedulerScope === 'departmentAndSub'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">所在部门及下级部门</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="editSchedulerScope"
                      value="specifiedDepartmentAndMembers"
                      checked={schedulerScope === 'specifiedDepartmentAndMembers'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">指定部门和成员</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="editSchedulerScope"
                      value="self"
                      checked={schedulerScope === 'self'}
                      onChange={(e) => setSchedulerScope(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                      style={{
                        accentColor: '#0089FF'
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">仅自己</span>
                  </label>
                  
                  {/* 指定部门和成员选中时���示的内容 */}
                  {schedulerScope === 'specifiedDepartmentAndMembers' && (
                    <div className="mt-3">
                      {/* 已选部���和成员列表 */}
                      {selectedDeptMembers.length > 0 && (
                        <div className="mb-3 flex flex-wrap gap-2">
                          {selectedDeptMembers.map(item => (
                            <div 
                              key={item.id}
                              className="inline-flex items-center gap-1 px-3 py-1 bg-white rounded text-sm"
                            >
                              <span>{item.type === 'dept' ? '📁 ' : ''}{item.name}</span>
                              <button
                                onClick={() => {
                                  setSelectedDeptMembers(selectedDeptMembers.filter(i => i.id !== item.id));
                                }}
                                className="ml-1 text-gray-500 hover:text-gray-700"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {/* 按钮区 */}
                      <div className="flex items-center gap-2">
                        <button 
                          className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50 bg-white"
                          onClick={() => setIsSelectDeptMemberModalOpen(true)}
                        >
                          添加部门或成员
                        </button>
                        {selectedDeptMembers.length > 0 && (
                          <button 
                            className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50 bg-white"
                            onClick={() => setSelectedDeptMembers([])}
                          >
                            清空
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 底部按钮区 */}
          <div className="border-t border-gray-200 px-6 py-4 flex justify-end">
            <button 
              className="px-8 py-1.5 text-white text-sm"
              style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
              onClick={handleEditScheduler}
            >
              保 存
            </button>
          </div>
        </div>
      </DrawerSidebar>

      {/* 新增班组侧边栏 */}
      <DrawerSidebar
        isOpen={isTeamDrawerOpen}
        onClose={() => {
          setIsTeamDrawerOpen(false);
          setTeamName('');
          setSelectedAttendanceGroup('');
          setSelectedTeamMembers([]);
          setEditingTeam(null);
          // 重置验证状态
          setTeamNameTouched(false);
          setAttendanceGroupTouched(false);
          setTeamNameError(false);
          setAttendanceGroupError(false);
        }}
        title={editingTeam ? "编辑班组" : "新增班组"}
        hasUnsavedChanges={isTeamDirty}
        confirmMessage={CONFIRM_CLOSE_MESSAGE}
      >
        <div className="flex flex-col h-full">
          {/* 内容区 */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <div className="space-y-5">
              {/* 班组名称 */}
              <div>
                <div className="mb-2">
                  <span className="text-sm font-bold text-black">班组名称</span>
                </div>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => {
                    if (e.target.value.length <= 30) {
                      setTeamName(e.target.value);
                      if (teamNameTouched && e.target.value.trim()) {
                        setTeamNameError(false);
                      }
                    }
                  }}
                  onBlur={() => {
                    setTeamNameTouched(true);
                    if (!teamName.trim()) {
                      setTeamNameError(true);
                    }
                  }}
                  onFocus={() => {
                    if (teamNameTouched && !teamName.trim()) {
                      setTeamNameError(false);
                    }
                  }}
                  className="text-sm rounded-[5px]"
                  style={{ 
                    width: '560px',
                    height: '32px',
                    padding: '4px 11px',
                    border: teamNameError ? '1px solid #FF0000' : '1px solid #D9D9D9',
                    outline: 'none'
                  }}
                />
                <div className="mt-1">
                  {teamNameError ? (
                    <div className="text-xs text-red-500">请输入名称</div>
                  ) : (
                    <div className="text-xs text-gray-400">最多30个字符（中英文或数字）</div>
                  )}
                </div>
              </div>

              {/* 适用考勤组 */}
              <div>
                <div className="mb-2">
                  <span className="text-sm font-bold text-black">适用考勤组</span>
                </div>
                <select
                  value={selectedAttendanceGroup}
                  onChange={(e) => {
                    setSelectedAttendanceGroup(e.target.value);
                    // 切换考勤组时清空已选成员
                    setSelectedTeamMembers([]);
                    if (attendanceGroupTouched && e.target.value) {
                      setAttendanceGroupError(false);
                    }
                  }}
                  onBlur={() => {
                    setAttendanceGroupTouched(true);
                    if (!selectedAttendanceGroup) {
                      setAttendanceGroupError(true);
                    }
                  }}
                  onFocus={() => {
                    if (attendanceGroupTouched && !selectedAttendanceGroup) {
                      setAttendanceGroupError(false);
                    }
                  }}
                  className="text-sm rounded-[5px]"
                  style={{ 
                    width: '560px',
                    height: '32px',
                    padding: '4px 11px',
                    border: attendanceGroupError ? '1px solid #FF0000' : '1px solid #D9D9D9',
                    outline: 'none',
                    color: selectedAttendanceGroup ? '#000000' : '#BFBFBF'
                  }}
                >
                  <option value="" style={{ color: '#BFBFBF' }}>请选择</option>
                  {attendanceGroupsData.map(group => (
                    <option key={group.id} value={group.id} style={{ color: '#000000' }}>
                      {group.name}
                    </option>
                  ))}
                </select>
                {attendanceGroupError && (
                  <div className="text-xs text-red-500 mt-1">请选择考勤组</div>
                )}
              </div>

              {/* 班组人员 */}
              <div>
                <div className="mb-2">
                  <span className="text-sm font-bold text-black">班组人员</span>
                </div>
                <div>
                  {/* 选择框样式 - 内嵌标签 */}
                  <div 
                    className="text-sm rounded-[5px] flex items-center flex-wrap cursor-pointer"
                    style={{ 
                      width: '560px',
                      minHeight: '32px',
                      padding: '3px',
                      gap: '0',
                      border: '1px solid #D9D9D9',
                      backgroundColor: !selectedAttendanceGroup ? '#F5F5F5' : '#FFFFFF',
                      cursor: !selectedAttendanceGroup ? 'not-allowed' : 'pointer'
                    }}
                    onClick={() => {
                      if (selectedAttendanceGroup) {
                        setIsSelectTeamMemberModalOpen(true);
                      }
                    }}
                  >
                    {selectedTeamMembers.length > 0 ? (
                      selectedTeamMembers.map(member => (
                        <div 
                          key={member.id}
                          className="inline-flex items-center gap-1 rounded-[2px]"
                          style={{ 
                            height: '24px',
                            border: '1px solid #D9D9D9',
                            color: '#000000',
                            backgroundColor: '#FAFAFA',
                            fontSize: '14px',
                            margin: '1px 4px 1px 0px',
                            padding: '0px 6px 0px 10px'
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span>{member.name}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTeamMembers(selectedTeamMembers.filter(m => m.id !== member.id));
                            }}
                            className="hover:opacity-70"
                            style={{ 
                              color: '#000000',
                              fontSize: '14px',
                              lineHeight: '1',
                              paddingTop: '1px'
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))
                    ) : (
                      <span style={{ color: '#BFBFBF', paddingLeft: '8px' }}>请选择</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 底部按钮区 */}
          <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
            <button 
              className="px-6 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50 bg-white"
              onClick={() => {
                setIsTeamDrawerOpen(false);
                setTeamName('');
                setSelectedAttendanceGroup('');
                setSelectedTeamMembers([]);
              }}
            >
              取 消
            </button>
            <button 
              className="px-6 py-1.5 text-white text-sm"
              style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
              onClick={() => {
                // 表单验证
                let hasError = false;
                
                if (!teamName.trim()) {
                  setTeamNameError(true);
                  setTeamNameTouched(true);
                  hasError = true;
                }
                
                if (!selectedAttendanceGroup) {
                  setAttendanceGroupError(true);
                  setAttendanceGroupTouched(true);
                  hasError = true;
                }
                
                if (hasError) {
                  return;
                }
                
                // 获取考勤组名称
                const groupName = attendanceGroupsData.find(g => g.id === selectedAttendanceGroup)?.name || '';
                // 获取成员名称字符串
                const membersStr = selectedTeamMembers.map(m => m.name).join('、');
                
                if (editingTeam) {
                  // 编辑模式：更新现有班组
                  setTeamSettingData(teamSettingData.map(team => 
                    team.id === editingTeam.id
                      ? { ...team, name: teamName, members: membersStr, scope: groupName }
                      : team
                  ));
                  toast.success('班组编辑成功');
                } else {
                  // 新增模式：添加新班组
                  const newTeam: TeamSetting = {
                    id: Date.now(), // 使用时间戳作为临时ID
                    name: teamName,
                    members: membersStr,
                    scope: groupName,
                  };
                  setTeamSettingData([...teamSettingData, newTeam]);
                  toast.success('班组新增成功');
                }
                
                // 关闭侧边栏并重置表单
                setIsTeamDrawerOpen(false);
                setTeamName('');
                setSelectedAttendanceGroup('');
                setSelectedTeamMembers([]);
                setEditingTeam(null);
                // 重置验证状态
                setTeamNameTouched(false);
                setAttendanceGroupTouched(false);
                setTeamNameError(false);
                setAttendanceGroupError(false);
              }}
            >
              保 存
            </button>
          </div>
        </div>
      </DrawerSidebar>

      {/* 选择班组成员弹窗 */}
      {isSelectTeamMemberModalOpen && (
        <div 
          className="fixed inset-0 z-[1002]"
          onClick={() => setIsSelectTeamMemberModalOpen(false)}
        >
          <div 
            className="fixed top-1/2 left-1/2 -translate-x-[2px]/2 -translate-y-1/2 bg-white rounded-lg w-[500px] max-h-[600px] flex flex-col shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗头部 */}
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-lg">选择班组成员</h3>
              <button
                onClick={() => setIsSelectTeamMemberModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 人员列表 */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {(() => {
                const currentGroup = attendanceGroupsData.find(g => g.id === selectedAttendanceGroup);
                if (!currentGroup || currentGroup.members.length === 0) {
                  return (
                    <div className="text-center text-gray-400 py-8">
                      该考勤组暂无人员
                    </div>
                  );
                }

                return (
                  <div className="space-y-2">
                    {currentGroup.members.map(member => {
                      const isSelected = selectedTeamMembers.some(m => m.id === member.id);
                      return (
                        <div
                          key={member.id}
                          className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer"
                          onClick={() => {
                            if (isSelected) {
                              setSelectedTeamMembers(selectedTeamMembers.filter(m => m.id !== member.id));
                            } else {
                              setSelectedTeamMembers([...selectedTeamMembers, member]);
                            }
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">{member.name}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* 底部按钮 */}
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <div className="text-sm text-gray-500">
                已选 {selectedTeamMembers.length} 人
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setIsSelectTeamMemberModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={() => setIsSelectTeamMemberModalOpen(false)}
                  className="px-4 py-2 rounded text-sm text-white"
                  style={{ backgroundColor: '#0089FF' }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 删除班组确认弹窗 */}
      {isDeleteTeamModalOpen && deletingTeam && (
        <div 
          className="fixed inset-0 flex items-start justify-center z-[1100]"
          style={{ 
            backgroundColor: 'rgba(140, 140, 140, 0.3)',
            paddingTop: '150px'
          }}
          onClick={() => setIsDeleteTeamModalOpen(false)}
        >
          <div 
            className="bg-white rounded-lg shadow-lg"
            style={{ width: '400px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="#FAAD14" strokeWidth="2" fill="none"/>
                    <path d="M12 7v6M12 16h.01" stroke="#FAAD14" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <div className="flex-1 pt-0.5">
                  <span className="text-sm text-gray-800">
                    确定删除当前班组？
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 px-6 pb-6">
              <button
                onClick={() => {
                  setIsDeleteTeamModalOpen(false);
                  setDeletingTeam(null);
                }}
                className="px-4 py-1.5 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50"
                style={{ borderRadius: '5px' }}
              >
                取消
              </button>
              <button
                onClick={() => {
                  setTeamSettingData(teamSettingData.filter(t => t.id !== deletingTeam.id));
                  setIsDeleteTeamModalOpen(false);
                  setDeletingTeam(null);
                  toast.success('班组删除成功');
                }}
                className="px-4 py-1.5 text-white text-sm rounded"
                style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 班组人员选择弹窗 */}
      <TeamMemberSelector
        isOpen={isSelectTeamMemberModalOpen}
        onClose={() => setIsSelectTeamMemberModalOpen(false)}
        onConfirm={(members) => {
          setSelectedTeamMembers(members);
          setIsSelectTeamMemberModalOpen(false);
        }}
        attendanceGroupId={selectedAttendanceGroup}
        initialSelected={selectedTeamMembers}
        availableMembers={
          selectedAttendanceGroup
            ? attendanceGroupsData.find(g => g.id === selectedAttendanceGroup)?.members || []
            : []
        }
      />

      {/* 周期排班侧边栏 */}
      <DrawerSidebar
        isOpen={isCycleDrawerOpen}
        onClose={() => {
          setIsCycleDrawerOpen(false);
          setEditingCycle(null);
          setCycleName('');
          setCycleDays(2);
          setCycleAttendanceGroup('');
          setAutoSkipEnabled(false);
          setSkipOptions([]);
          setDayShifts({ 1: [], 2: [] });
          // 重置验证状态
          setCycleNameError(false);
          setCycleAttendanceGroupError(false);
          setDayShiftsErrors({});
          setSkipOptionsError(false);
        }}
        title={editingCycle ? "编辑周期排班" : "新增周期排班"}
      >
        <div className="flex flex-col h-full">
          {/* 表单内容 */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {/* 周期��称 */}
            <div className="mb-6">
              <label className="block text-sm font-bold text-black mb-2">
                周期名称
              </label>
              <input
                type="text"
                maxLength={30}
                value={cycleName}
                onChange={(e) => {
                  setCycleName(e.target.value);
                  if (e.target.value.trim()) {
                    setCycleNameError(false);
                  }
                }}
                className={`w-full px-3 py-2 border rounded text-sm ${cycleNameError ? 'border-red-500' : 'border-gray-300'}`}
                placeholder=""
              />
              {cycleNameError ? (
                <div className="text-sm text-red-500 mt-1">请输入周期名称</div>
              ) : (
                <div className="text-sm text-gray-500 mt-1">最多30个字符（中英文或数字）</div>
              )}
            </div>

            {/* 每个周期天数 */}
            <div className="mb-6">
              <label className="block text-sm font-bold text-black mb-2">
                每个周期天数
              </label>
              <input
                type="text"
                value={cycleDays}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  if (val === '') {
                    setCycleDays(2);
                    return;
                  }
                  const numVal = parseInt(val);
                  const newDays = Math.max(2, Math.min(31, numVal));
                  setCycleDays(newDays);
                  
                  // 更新天数时重新初始化dayShifts
                  const newShifts: {[key: number]: string[]} = {};
                  for (let i = 1; i <= newDays; i++) {
                    newShifts[i] = dayShifts[i] || [];
                  }
                  setDayShifts(newShifts);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                placeholder="请输入"
              />
              
              {/* 自动跳过设置 */}
              <div className="mt-4 p-4 rounded" style={{ backgroundColor: '#FAFAFA' }}>
                <div className="text-sm text-gray-600 mb-3">周期天数为2-31天</div>
                
                <div className="flex items-start mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-black">当碰到不可排班的情况时自动跳过，顺延排班</span>
                    <div className="relative group cursor-pointer">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="#2DB7F5" className="inline">
                        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1" fill="none"/>
                        <text x="8" y="11" fontSize="10" fill="currentColor" textAnchor="middle">?</text>
                      </svg>
                      {/* 悬浮图片提示 */}
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block z-[9999] bg-white shadow-lg rounded border border-gray-200" style={{ width: '400px', height: '190px', padding: '12px 16px' }}>
                        <img 
                          src={autoSkipImage} 
                          alt="自动跳过说明" 
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => setAutoSkipEnabled(!autoSkipEnabled)}
                      className="relative inline-flex h-[18px] w-[32px] items-center rounded-full transition-colors ml-2"
                      style={{ backgroundColor: autoSkipEnabled ? '#0089FF' : '#BFBFBF' }}
                    >
                      <span
                        className="inline-block h-[14px] w-[14px] transform rounded-full bg-white transition-transform"
                        style={{ transform: autoSkipEnabled ? 'translateX(16px)' : 'translateX(2px)' }}
                      />
                    </button>
                  </div>
                </div>

                {autoSkipEnabled && (
                  <div>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { value: '0', label: '员工请假' },
                        { value: '1', label: '封账期间' },
                        { value: '2', label: '设置不可修改排休' },
                        { value: '3', label: '员工在调度期间' },
                        { value: '4', label: '排班合规性设置了不可排班' },
                      ].map((option) => (
                      <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={skipOptions.includes(option.value)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSkipOptions([...skipOptions, option.value]);
                                setSkipOptionsError(false);
                              } else {
                                setSkipOptions(skipOptions.filter(v => v !== option.value));
                              }
                            }}
                            className="peer sr-only"
                          />
                          <div className="w-4 h-4 border border-gray-300 rounded peer-checked:bg-blue-500 peer-checked:border-blue-500 flex items-center justify-center">
                            {skipOptions.includes(option.value) && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="white">
                                <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                        </div>
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                    </div>
                    {skipOptionsError && (
                      <div className="text-sm text-red-500 mt-2">请选择</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 适用考勤组 */}
            <div className="mb-6">
              <label className="block text-sm font-bold text-black mb-2">
                适用考勤组
              </label>
              <select
                value={cycleAttendanceGroup}
                onChange={(e) => {
                  setCycleAttendanceGroup(e.target.value);
                  if (e.target.value) {
                    setCycleAttendanceGroupError(false);
                  }
                }}
                className={`w-full px-3 py-2 border rounded text-sm bg-white ${cycleAttendanceGroupError ? 'border-red-500' : 'border-gray-300'}`}
                style={{ color: cycleAttendanceGroup === '' ? '#BFBFBF' : '#333333' }}
              >
                <option value="" disabled hidden></option>
                {attendanceGroupsData.map(group => (
                  <option key={group.id} value={group.name} style={{ color: '#333333' }}>{group.name}</option>
                ))}
              </select>
              {cycleAttendanceGroupError && (
                <div className="text-sm text-red-500 mt-1">请选择适用考勤组</div>
              )}
            </div>

            {/* 每天班次选择 */}
            <div className="p-4 rounded" style={{ backgroundColor: '#FAFAFA' }}>
              {Array.from({ length: cycleDays }, (_, i) => i + 1).map((day) => {
                const availableShifts = [
                  '上午911(09:00-11:00)',
                  '中午1214(12:00-14:00)',
                  '下午1418(14:00-18:00)',
                  '晚上2022(20:00-22:00)'
                ];
                
                return (
                  <div key={day} className="mb-4 last:mb-0">
                    <label className="block text-sm font-bold text-black mb-2">第{day}天</label>
                    <div className="relative" ref={openDropdownDay === day ? dropdownRef : null}>
                      {/* 自定义多选输入框 */}
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenDropdownDay(openDropdownDay === day ? null : day);
                        }}
                        className={`w-full min-h-[40px] px-3 py-2 border rounded text-sm bg-white cursor-pointer ${dayShiftsErrors[day] ? 'border-red-500' : 'border-gray-300'}`}
                      >
                        {dayShifts[day] && dayShifts[day].length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {dayShifts[day].map((shift, idx) => (
                              <div 
                                key={idx} 
                                className="inline-flex items-center gap-1 px-2 py-1 rounded text-sm"
                                style={{ 
                                  backgroundColor: '#FAFAFA',
                                  color: '#000000',
                                  border: '1px solid #D9D9D9'
                                }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span>{shift}</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const newShifts = dayShifts[day].filter((_, i) => i !== idx);
                                    setDayShifts({
                                      ...dayShifts,
                                      [day]: newShifts
                                    });
                                    // 如果删除后没有班次了，标记错误
                                    if (newShifts.length === 0) {
                                      setDayShiftsErrors({
                                        ...dayShiftsErrors,
                                        [day]: true
                                      });
                                    }
                                  }}
                                  className="hover:opacity-70"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: '#BFBFBF' }}>请选择</span>
                        )}
                      </div>
                      
                      {/* 下拉选项列表 */}
                      {openDropdownDay === day && (
                        <div 
                          className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded shadow-lg max-h-48 overflow-y-auto"
                        >
                          {availableShifts.map((shift) => (
                            <div
                              key={shift}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!dayShifts[day]?.includes(shift)) {
                                  const newDayShifts = {
                                    ...dayShifts,
                                    [day]: [...(dayShifts[day] || []), shift]
                                  };
                                  setDayShifts(newDayShifts);
                                  // 清除该天的错误状态
                                  if (dayShiftsErrors[day]) {
                                    setDayShiftsErrors({
                                      ...dayShiftsErrors,
                                      [day]: false
                                    });
                                  }
                                }
                              }}
                              className="px-3 py-2 text-sm cursor-pointer hover:bg-gray-100"
                              style={{ 
                                color: '#333333',
                                backgroundColor: dayShifts[day]?.includes(shift) ? '#F5F5F5' : 'white'
                              }}
                            >
                              <div className="flex items-center justify-between">
                                <span>{shift}</span>
                                {dayShifts[day]?.includes(shift) && (
                                  <span style={{ color: '#0089FF' }}>✓</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {dayShiftsErrors[day] && (
                      <div className="text-sm text-red-500 mt-1">请选择班次</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="border-t px-6 py-4 flex justify-end gap-3">
            <button
              onClick={() => {
                setIsCycleDrawerOpen(false);
                setEditingCycle(null);
                setCycleName('');
                setCycleDays(2);
                setCycleAttendanceGroup('');
                setAutoSkipEnabled(false);
                setSkipOptions([]);
                setDayShifts({ 1: [], 2: [] });
                // 重置验证状态
                setCycleNameError(false);
                setCycleAttendanceGroupError(false);
                setDayShiftsErrors({});
                setSkipOptionsError(false);
              }}
              className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50"
            >
              取消
            </button>
            <button
              onClick={() => {
                // 验证表单
                let hasError = false;
                
                // 验证周期名称
                if (!cycleName.trim()) {
                  setCycleNameError(true);
                  hasError = true;
                } else {
                  setCycleNameError(false);
                }
                
                // 验证适用考勤组
                if (!cycleAttendanceGroup) {
                  setCycleAttendanceGroupError(true);
                  hasError = true;
                } else {
                  setCycleAttendanceGroupError(false);
                }
                
                // 验证每天的班次
                const shiftsErrors: {[key: number]: boolean} = {};
                for (let i = 1; i <= cycleDays; i++) {
                  if (!dayShifts[i] || dayShifts[i].length === 0) {
                    shiftsErrors[i] = true;
                    hasError = true;
                  }
                }
                setDayShiftsErrors(shiftsErrors);
                
                // 验证自动跳过选项
                if (autoSkipEnabled && skipOptions.length === 0) {
                  setSkipOptionsError(true);
                  hasError = true;
                } else {
                  setSkipOptionsError(false);
                }
                
                // 如果有错误，不提交
                if (hasError) {
                  return;
                }
                
                // 格式化daySchedules
                const daySchedules = [];
                for (let i = 1; i <= cycleDays; i++) {
                  const shifts = dayShifts[i] || [];
                  daySchedules.push(shifts.join('、') || '休息');
                }

                if (editingCycle) {
                  // 编辑模式：更新现有周期排班
                  setCycleScheduleData(cycleScheduleData.map(cycle => 
                    cycle.id === editingCycle.id
                      ? { 
                          ...cycle, 
                          name: cycleName, 
                          cycleDays: cycleDays,
                          daySchedules: daySchedules,
                          attendanceGroup: cycleAttendanceGroup,
                          scope: cycleAttendanceGroup,
                          autoSkipEnabled: autoSkipEnabled,
                          skipOptions: skipOptions
                        }
                      : cycle
                  ));
                  toast.success('周期排班编辑成功');
                } else {
                  // 新增模式：添加新周期排班
                  const newCycle: CycleSchedule = {
                    id: Date.now(),
                    name: cycleName,
                    cycleDays: cycleDays,
                    daySchedules: daySchedules,
                    attendanceGroup: cycleAttendanceGroup,
                    scope: cycleAttendanceGroup,
                    autoSkipEnabled: autoSkipEnabled,
                    skipOptions: skipOptions
                  };
                  setCycleScheduleData([...cycleScheduleData, newCycle]);
                  toast.success('周期排班新增成功');
                }

                setIsCycleDrawerOpen(false);
                setEditingCycle(null);
                setCycleName('');
                setCycleDays(2);
                setCycleAttendanceGroup('');
                setAutoSkipEnabled(false);
                setSkipOptions([]);
                setDayShifts({ 1: [], 2: [] });
                // 重置验证状态
                setCycleNameError(false);
                setCycleAttendanceGroupError(false);
                setDayShiftsErrors({});
                setSkipOptionsError(false);
              }}
              className="px-4 py-2 text-white text-sm rounded"
              style={{ backgroundColor: '#0089FF' }}
            >
              保存
            </button>
          </div>
        </div>
      </DrawerSidebar>

      {/* 删除周期排班确认弹窗 */}
      {isDeleteCycleModalOpen && deletingCycle && (
        <div 
          className="fixed inset-0 flex items-start justify-center z-[1100]"
          style={{ 
            backgroundColor: 'rgba(140, 140, 140, 0.3)',
            paddingTop: '150px'
          }}
          onClick={() => setIsDeleteCycleModalOpen(false)}
        >
          <div 
            className="bg-white rounded-lg shadow-lg"
            style={{ width: '400px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="#FAAD14" strokeWidth="2" fill="none"/>
                    <path d="M12 7v6M12 16h.01" stroke="#FAAD14" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <div className="flex-1 pt-0.5">
                  <span className="text-sm text-gray-800">
                    确定删除当前周期排班？
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 px-6 pb-6">
              <button
                onClick={() => {
                  setIsDeleteCycleModalOpen(false);
                  setDeletingCycle(null);
                }}
                className="px-4 py-1.5 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50"
                style={{ borderRadius: '5px' }}
              >
                取消
              </button>
              <button
                onClick={() => {
                  setCycleScheduleData(cycleScheduleData.filter(c => c.id !== deletingCycle.id));
                  setIsDeleteCycleModalOpen(false);
                  setDeletingCycle(null);
                  toast.success('周期排班删除成功');
                }}
                className="px-4 py-1.5 text-white text-sm rounded"
                style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}