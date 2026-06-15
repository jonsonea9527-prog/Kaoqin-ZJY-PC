import { X, Info, Plus, Trash2, ChevronDown, Search } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { DatePicker } from "../shared/DatePicker";
import { MultiSelect, MultiSelectOption } from "../shared/MultiSelect";
import { FormSelect, FIELD_CONTROL, FIELD_NUMBER, FIELD_DISABLED, FIELD_UNIT_SELECT, FIELD_UNIT_SELECT_WRAPPER } from "../shared/FormSelect";
import { SecondarySheet } from "../shared/SecondarySheet";
import { PersonRoleSelector, SelectedItem } from "../../schedule-enhanced/shared/PersonRoleSelector";
import { InfoTooltip } from "../../ui/info-tooltip";
import { toast } from "sonner";

interface AddLeaveSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  editingRule?: any;
  onSave?: (data: any) => void;
  existingRules?: any[]; // 现有假期规则列表，用于验证重名
}

interface TenureRule {
  id: string;
  minYears: string;
  maxYears: string;
  days: string;
  error?: string;
}

interface ExpiryReminderTimeItem {
  id: string;
  days: string;
  unit: string;
}

// 育儿假字段选项列表（通用）
/** 育儿假配置弹窗必填项默认映射 */
const CHILDCARE_FIELD_DEFAULTS = {
  name: "姓名",
  relation: "关系",
  birthday: "生日",
} as const;

const CHILDCARE_FIELD_OPTIONS = [
  { value: "姓名", fieldName: "姓名", fieldType: "文本" },
  { value: "生日", fieldName: "生日", fieldType: "时间" },
  { value: "关系", fieldName: "关系", fieldType: "选项" },
  { value: "关系(家人)", fieldName: "关系(家人)", fieldType: "选项" },
  { value: "生日(家人)", fieldName: "生日(家人)", fieldType: "时间" },
  { value: "性别", fieldName: "性别", fieldType: "选项" },
  { value: "出生日期", fieldName: "出生日期", fieldType: "时间" },
  { value: "身份证号", fieldName: "身份证号", fieldType: "文本" },
  { value: "证件号码", fieldName: "证件号码", fieldType: "文本" }
];

// 获取字段类型的辅助函数
const getFieldType = (value: string): string => {
  const option = CHILDCARE_FIELD_OPTIONS.find(opt => opt.value === value);
  return option ? option.fieldType : "";
};

/** 额度天数（最小 0.5）：加：0.5→1.5→2→3…；减：…→2→1→0.5 */
function stepQuotaDaysWithMinHalf(current: number, direction: 1 | -1): number {
  if (direction > 0) {
    if (current < 0.5) return 0.5;
    if (Math.abs(current - 0.5) < 0.001) return 1.5;
    return Math.floor(current) + 1;
  }
  if (current <= 1) return 0.5;
  return Math.ceil(current) - 1;
}

function applyQuotaDaysWithMinHalfInput(
  prev: number,
  raw: string,
  setValue: (v: number) => void
): boolean {
  const v = parseFloat(raw);
  if (Number.isNaN(v)) return false;
  const diff = v - prev;
  const isStepClick =
    Math.abs(Math.abs(diff) - 1) < 0.001 ||
    Math.abs(Math.abs(diff) - 0.5) < 0.001;
  if (isStepClick && Math.abs(diff) > 0.001) {
    setValue(stepQuotaDaysWithMinHalf(prev, diff > 0 ? 1 : -1));
  } else {
    setValue(Math.max(0.5, v));
  }
  return true;
}

const CHILDCARE_LABEL_WIDTH = 171;

/** 育儿假配置行：报错绝对定位，与选择框左对齐，不撑开字段间距 */
function ChildcareFieldRow({
  label,
  required = false,
  errorMessage,
  showError = false,
  children,
}: {
  label: string;
  required?: boolean;
  errorMessage?: string;
  showError?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative h-[30px]">
      <div className="flex h-[30px] items-center">
        <div
          className="shrink-0 text-sm"
          style={{
            width: CHILDCARE_LABEL_WIDTH,
            color: "#333333",
            textAlign: "right",
            paddingRight: "12px",
          }}
        >
          {required && <span className="text-red-500">*</span>} {label}
        </div>
        <div className="relative min-w-0">
          {children}
          {showError && errorMessage ? (
            <div className="pointer-events-none absolute left-0 top-[30px] z-10">
              <span className="whitespace-nowrap text-xs text-red-500">{errorMessage}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// 自定义下拉选择器组件
interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; fieldName: string; fieldType: string }[];
  placeholder?: string;
  allowClear?: boolean;
}

function CustomSelect({ value, onChange, options, placeholder = "请选择", allowClear = true }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isInputHovered, setIsInputHovered] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 计算下拉框位置
  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom,
        left: rect.left,
        width: rect.width
      });
    }
  }, [isOpen]);

  // 处理点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current && 
        !containerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const handleInputClick = () => {
    // 点击输入框只切换展开/收起状态
    setIsOpen(!isOpen);
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  // 查找当前选中的选项
  const selectedOption = options.find(opt => opt.value === value);
  const displayValue = selectedOption 
    ? selectedOption.fieldName
    : "";
  const isPlaceholder = !value;

  // 决定显示哪个icon
  let iconToShow;
  if (isInputHovered && allowClear && value) {
    // 鼠标悬浮且有值：显示×，需要绑定点击事件
    iconToShow = (
      <X 
        className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-pointer" 
        onClick={handleClear}
      />
    );
  } else if (isOpen) {
    // 展开时：显示收起icon（向上箭头）
    iconToShow = <ChevronDown className="w-4 h-4 text-gray-400 rotate-180 transition-transform" strokeWidth={2} />;
  } else {
    // 默认：显示展开icon（向下箭头）
    iconToShow = <ChevronDown className="w-4 h-4 text-gray-400 transition-transform" strokeWidth={2} />;
  }

  return (
    <div ref={containerRef} className="relative" style={{ width: "250px" }}>
      {/* 输入框区域 */}
      <div
        onClick={handleInputClick}
        onMouseEnter={() => setIsInputHovered(true)}
        onMouseLeave={() => setIsInputHovered(false)}
        className={`flex items-center justify-between border rounded px-3 bg-white cursor-pointer transition-colors ${
          isOpen ? "border-2 border-[#E6F7FF]" : "border border-gray-300"
        }`}
        style={{ height: "30px" }}
      >
        <span className={`text-sm ${isPlaceholder ? "text-gray-400" : "text-[#333333]"}`}>
          {displayValue}
        </span>
        {iconToShow}
      </div>

      {/* 选项列表区域 - 使用 Portal */}
      {isOpen && createPortal(
        <div
          ref={dropdownRef}
          className="fixed bg-white border border-gray-200 rounded shadow-lg overflow-y-auto"
          style={{ 
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            width: `${dropdownPosition.width}px`,
            maxHeight: "200px",
            zIndex: 9999
          }}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={index}
                onClick={() => handleSelect(option.value)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer transition-colors"
                style={{
                  height: "36px",
                  padding: "8px 12px",
                  backgroundColor: isSelected || isHovered ? "#E6F7FF" : "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span style={{ color: "#000000", fontSize: "14px", fontWeight: 400 }}>
                  {option.fieldName}
                </span>
                <span style={{ color: "#999999", fontSize: "12px", fontWeight: 400 }}>
                  -
                </span>
                <span style={{ color: "#999999", fontSize: "12px", fontWeight: 400 }}>
                  {option.fieldType}
                </span>
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </div>
  );
}

export function AddLeaveSidebar({ isOpen, onClose, editingRule, onSave, existingRules = [] }: AddLeaveSidebarProps) {
  const [hasChanges, setHasChanges] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // 基础信息
  const [leaveCategory, setLeaveCategory] = useState("普通假期");
  const isNursingLeaveCategory = leaveCategory === "哺乳假";
  const isChildcareLeaveCategory = leaveCategory === "育儿假";
  const isLockedLeaveTypeCategory = isNursingLeaveCategory || isChildcareLeaveCategory;
  const CHILDCARE_ISSUE_DATE = "子女出生日期";
  const sidebarSelectClass = (locked = false) =>
    locked ? `w-full ${FIELD_DISABLED}` : `w-full ${FIELD_CONTROL}`;
  const [leaveName, setLeaveName] = useState("");
  const [newEmployeeRule, setNewEmployeeRule] = useState("入职可使用");
  const [applicableScope, setApplicableScope] = useState("全公司");
  const [leaveType, setLeaveType] = useState("带薪假");

  useEffect(() => {
    if (leaveCategory === "哺乳假" || leaveCategory === "育儿假") {
      setLeaveType("带薪假");
    }
    if (leaveCategory === "育儿假") {
      setIssueMethod("每年自动发放");
      setIssueDate(CHILDCARE_ISSUE_DATE);
      setQuotaRule("固定额度");
    }
  }, [leaveCategory]);

  // 请假规则
  const [minLeaveUnit, setMinLeaveUnit] = useState("按天请假");
  const [hoursPerDay, setHoursPerDay] = useState(8);
  const [minLeaveHoursEnabled, setMinLeaveHoursEnabled] = useState(false);
  const [minLeaveHours, setMinLeaveHours] = useState("0.5");
  const [leaveRoundingEnabled, setLeaveRoundingEnabled] = useState(false);
  const [leaveRoundingMethod, setLeaveRoundingMethod] = useState("不取整");
  const [leaveRoundingUnit, setLeaveRoundingUnit] = useState("按半小时取整");
  const [maxSingleLeaveEnabled, setMaxSingleLeaveEnabled] = useState(false);
  const [maxSingleLeaveValue, setMaxSingleLeaveValue] = useState("1");
  const [maxTotalLeaveEnabled, setMaxTotalLeaveEnabled] = useState(false);
  const [maxTotalLeavePeriod, setMaxTotalLeavePeriod] = useState("自然月");
  const [maxTotalLeaveValue, setMaxTotalLeaveValue] = useState("40");
  const [submitTimeLimitEnabled, setSubmitTimeLimitEnabled] = useState(false);
  const [submitTimeType, setSubmitTimeType] = useState("提前");
  const [submitTimeLimitValue, setSubmitTimeLimitValue] = useState("1");
  const [submitTimeLimitUnit, setSubmitTimeLimitUnit] = useState("天");
  const [leaveCalculation, setLeaveCalculation] = useState("workday");
  const [leaveCertificateEnabled, setLeaveCertificateEnabled] = useState(false);
  const [leaveCertificateDays, setLeaveCertificateDays] = useState("1.0");
  const [leaveCertificateHint, setLeaveCertificateHint] = useState("");
  const [leavePriorityEnabled, setLeavePriorityEnabled] = useState(false);
  const [leavePriorityLeaves, setLeavePriorityLeaves] = useState<string[]>([]);

  // 预支假期
  const [allowAdvance, setAllowAdvance] = useState(false);
  const [maxAdvanceDays, setMaxAdvanceDays] = useState("");

  // 设置员工假期余额
  const [enableBalance, setEnableBalance] = useState(true);
  const [issueMethod, setIssueMethod] = useState("每年自动发放");
  const [monthDay, setMonthDay] = useState("1");
  const [issueDate, setIssueDate] = useState("每年1月1日");
  const [useAnniversary, setUseAnniversary] = useState(false);
  const [fixedDate, setFixedDate] = useState("");
  const [issueTarget, setIssueTarget] = useState("试用期及正式员工");
  const [selectedEmployeeTypes, setSelectedEmployeeTypes] = useState<string[]>(["fulltime"]);
  const [genderFilterEnabled, setGenderFilterEnabled] = useState(true);
  const [genderFilter, setGenderFilter] = useState("男");
  const [ageFilterEnabled, setAgeFilterEnabled] = useState(true);
  const [minAge, setMinAge] = useState("20");
  const [maxAge, setMaxAge] = useState("28");
  
  // 额度配置规则
  const [quotaRule, setQuotaRule] = useState("固定额度");
  const [fixedQuota, setFixedQuota] = useState(5);
  const [childcareMaxChildAge, setChildcareMaxChildAge] = useState(3);
  const [childcareQuotaDays, setChildcareQuotaDays] = useState(5);
  const [notProrata, setNotProrata] = useState("不按实际工作时长发放余额");
  const [actualWorkCalcMethod, setActualWorkCalcMethod] = useState("按入职日期计算实际工作时长");
  
  // 按照司龄配置
  const [tenureRules, setTenureRules] = useState<TenureRule[]>([
    { id: '1', minYears: '0', maxYears: '1', days: '5' }
  ]);
  
  // 社会工龄配置
  const [workAgeCalculation, setWorkAgeCalculation] = useState("以首次工作日计算");
  const [activeTab, setActiveTab] = useState("workAge"); // workAge, tenure
  const [workAgeRules, setWorkAgeRules] = useState<TenureRule[]>([
    { id: '1', minYears: '0', maxYears: '1', days: '5.0' }
  ]);
  const [enableTotalLimit, setEnableTotalLimit] = useState(false);
  const [totalLimitDays, setTotalLimitDays] = useState("15");
  const [totalLimitRule, setTotalLimitRule] = useState("系统默认");
  
  // 自定义字段配置弹窗
  const [showCustomFieldDialog, setShowCustomFieldDialog] = useState(false);
  const [socialSecurityField, setSocialSecurityField] = useState("工号");
  
  // 育儿假自定义字段配置
  const [showChildcareFieldDialog, setShowChildcareFieldDialog] = useState(false);
  const [childNameField, setChildNameField] = useState(CHILDCARE_FIELD_DEFAULTS.name);
  const [childRelationField, setChildRelationField] = useState(CHILDCARE_FIELD_DEFAULTS.relation);
  const [childGenderField, setChildGenderField] = useState("");
  const [childBirthdayField, setChildBirthdayField] = useState(CHILDCARE_FIELD_DEFAULTS.birthday);
  const [childIdCardField, setChildIdCardField] = useState("");

  const openChildcareFieldDialog = () => {
    setChildNameField((v) => v || CHILDCARE_FIELD_DEFAULTS.name);
    setChildRelationField((v) => v || CHILDCARE_FIELD_DEFAULTS.relation);
    setChildBirthdayField((v) => v || CHILDCARE_FIELD_DEFAULTS.birthday);
    setShowChildcareFieldDialog(true);
  };
  
  // 城市配额配置
  const [cityQuotaRule, setCityQuotaRule] = useState("");
  const [cityIssueRule, setCityIssueRule] = useState("不按实际工作时长发放余额");
  const [cityCalculationBasis, setCityCalculationBasis] = useState({ entry: true, regular: false });
  
  // 跨区间折算
  const [crossIntervalConversion, setCrossIntervalConversion] = useState("折算");
  const [conversionMethod, setConversionMethod] = useState("按天折算");
  const [crossMonthUsage, setCrossMonthUsage] = useState("后一区间");
  
  // 发放余额
  const [issueBalanceRule, setIssueBalanceRule] = useState("不按实际工作时长发放余额");
  const [issueCalculationBasis, setIssueCalculationBasis] = useState({ entry: true, regular: false });
  
  // 平均发放假期余额
  const [averageIssue, setAverageIssue] = useState("不启用");
  
  // 应发额度计算规则
  const [quotaCalculationRule, setQuotaCalculationRule] = useState("按初次发放日期计算");
  
  // 额度取整
  const [roundingRule, setRoundingRule] = useState("不取整");
  const [roundingStep, setRoundingStep] = useState("0.5");
  
  // 发放日期补发选项
  const [allowRetroactive, setAllowRetroactive] = useState(false);
  
  // 有效期设置
  const [validityType, setValidityType] = useState("自发放日起1周年");
  const [validityDays, setValidityDays] = useState("1");
  const [validityUnit, setValidityUnit] = useState("天");
  const [allowExtension, setAllowExtension] = useState(false);
  const [extensionDays, setExtensionDays] = useState("1");
  const [extensionUnit, setExtensionUnit] = useState("天");
  const [nextMonthCount, setNextMonthCount] = useState("1");
  const [fixedValidityStartDate, setFixedValidityStartDate] = useState("");
  const [fixedValidityEndDate, setFixedValidityEndDate] = useState("");
  const [yearlyExpiryMonth, setYearlyExpiryMonth] = useState("12");
  const [yearlyExpiryDay, setYearlyExpiryDay] = useState("31");
  const [yearlyExpiryDate, setYearlyExpiryDate] = useState("");
  
  // 假期过期提醒
  const [expiryReminderEnabled, setExpiryReminderEnabled] = useState(false);
  const [reminderTimeList, setReminderTimeList] = useState<ExpiryReminderTimeItem[]>([
    { id: "1", days: "7", unit: "天" },
  ]);
  const [reminderScope, setReminderScope] = useState(["通知员工"]);
  const [expiryHandling, setExpiryHandling] = useState("过期清零");
  const [overtimeType, setOvertimeType] = useState("工作日");
  const [hoursPerDayForOvertime, setHoursPerDayForOvertime] = useState("8.0");
  
  // 人员与角色选择弹窗
  const [showPersonRoleDialog, setShowPersonRoleDialog] = useState(false);
  const [selectedPersonRoles, setSelectedPersonRoles] = useState<SelectedItem[]>([]);

  // 哺乳假特有字段
  const [nursingLeaveMethod, setNursingLeaveMethod] = useState("第一次上班、最后一次下班");
  const [nursingLeaveDurations, setNursingLeaveDurations] = useState<string[]>([]);
  const [nursingLeavePriority, setNursingLeavePriority] = useState("");

  const markAsChanged = () => {
    if (!hasChanges) {
      setHasChanges(true);
    }
  };

  // 员工类型选项
  const employeeTypeOptions: MultiSelectOption[] = [
    { value: 'none', label: '无类型' },
    { value: 'fulltime', label: '全职' },
    { value: 'parttime', label: '兼职' },
    { value: 'intern', label: '实习' },
    { value: 'dispatch', label: '劳务派遣' },
    { value: 'retire', label: '退休返聘' },
    { value: 'outsource', label: '劳务外包' },
  ];

  const leavePriorityOptions: MultiSelectOption[] = [
    { value: "年假", label: "年假" },
    { value: "调休假", label: "调休假" },
    { value: "产假", label: "产假" },
    { value: "病假", label: "病假" },
    { value: "事假", label: "事假" },
    { value: "婚假", label: "婚假" },
    { value: "丧假", label: "丧假" },
    { value: "产检假", label: "产检假" },
    { value: "陪产假", label: "陪产假" },
  ];

  const handleSave = () => {
    // 验证假期名称
    if (!leaveName.trim()) {
      toast("假期名称不能为空", {
        duration: 3000,
      });
      return;
    }

    // 验证假期名称是否已存在（编辑模式下排除自己）
    const isDuplicate = existingRules.some(
      (rule) => rule.name === leaveName.trim() && rule.id !== editingRule?.id
    );
    
    if (isDuplicate) {
      setErrorMessage(`假期【${leaveName.trim()}】已经存在`);
      setShowErrorDialog(true);
      return;
    }
    
    // 验证司龄规则
    if (quotaRule === "按照司龄（本公司服务年限）") {
      for (let i = 0; i < tenureRules.length; i++) {
        const rule = tenureRules[i];
        if (!rule.minYears || !rule.maxYears || !rule.days) {
          alert("请完善司龄配额规则");
          return;
        }
        if (Number(rule.maxYears) <= Number(rule.minYears)) {
          alert(`第${i + 1}条规则：最大年限必须大于最小年限`);
          return;
        }
        if (i > 0) {
          const prevRule = tenureRules[i - 1];
          if (Number(rule.minYears) < Number(prevRule.maxYears)) {
            alert(`第${i + 1}条规则：最小年限必须大于等于上一条规则的最大年限`);
            return;
          }
        }
      }
    }
    
    // 构建保存数据
    const ruleData = {
      name: leaveName,
      unit: minLeaveUnit,
      calculation: leaveCalculation === "workday" ? "按工作日计算" : "按自然日计算",
      balanceRule: getBalanceRuleText(),
      canView: leaveType === "带薪假" ? "是" : "否",
      scope: getApplicableScopeText(),
    };
    
    // 显示保存成功的toast
    toast.success("保存成功", {
      duration: 3000,
    });

    // 显示通知弹窗
    setShowSuccessDialog(true);
    
    // 调用父组件的onSave回调
    if (onSave) {
      onSave(ruleData);
    }
    
    setHasChanges(false);
    onClose();
  };
  
  // 获取余额规则显示文本
  const getBalanceRuleText = () => {
    if (!enableBalance) return "不设置余额";
    if (issueMethod === "手动发放") return "手动发放";
    if (issueMethod === "每月自动发放") return `每月自动发放-每月${monthDay}号`;
    if (issueMethod === "每年自动发放") {
      if (issueDate === "每年1月1日") return "每年自动发放-每年1月1日";
      if (issueDate === "每年员工入职日") return "每年自动发放-员工入职日";
      if (issueDate === "每年固定日期") return `每年自动发放-${fixedDate}`;
    }
    return "未配置";
  };

  // 司龄规则管理
  const addTenureRule = () => {
    const lastRule = tenureRules[tenureRules.length - 1];
    const newId = String(Number(lastRule.id) + 1);
    setTenureRules([
      ...tenureRules,
      { id: newId, minYears: lastRule.maxYears, maxYears: String(Number(lastRule.maxYears) + 1), days: '5' }
    ]);
    markAsChanged();
  };

  const removeTenureRule = (id: string) => {
    if (tenureRules.length > 1) {
      setTenureRules(tenureRules.filter(r => r.id !== id));
      markAsChanged();
    }
  };

  const updateTenureRule = (id: string, field: keyof TenureRule, value: string) => {
    setTenureRules(tenureRules.map(r => {
      if (r.id === id) {
        return { ...r, [field]: value };
      }
      return r;
    }));
    markAsChanged();
  };

  // 工龄配额规则管理
  const addWorkAgeRule = () => {
    const lastRule = workAgeRules[workAgeRules.length - 1];
    const newId = String(Number(lastRule.id) + 1);
    setWorkAgeRules([
      ...workAgeRules,
      { id: newId, minYears: lastRule.maxYears, maxYears: String(Number(lastRule.maxYears) + 1), days: '5.0' }
    ]);
    markAsChanged();
  };

  const removeWorkAgeRule = (id: string) => {
    if (workAgeRules.length > 1) {
      setWorkAgeRules(workAgeRules.filter(r => r.id !== id));
      markAsChanged();
    }
  };

  const updateWorkAgeRule = (id: string, field: keyof TenureRule, value: string) => {
    setWorkAgeRules(workAgeRules.map(r => {
      if (r.id === id) {
        return { ...r, [field]: value };
      }
      return r;
    }));
    markAsChanged();
  };

  // 判断是否显示跨区间折算
  const showCrossIntervalConversion = () => {
    // 手动发放时不显示
    if (issueMethod === "手动发放") return false;
    return quotaRule !== "固定额度" && quotaRule !== "按城市配额";
  };

  // 处理提醒范围的切换
  const toggleReminderScope = (scope: string) => {
    if (reminderScope.includes(scope)) {
      setReminderScope(reminderScope.filter(s => s !== scope));
    } else {
      setReminderScope([...reminderScope, scope]);
    }
    markAsChanged();
  };

  const addReminderTimeItem = () => {
    if (reminderTimeList.length >= 5) {
      toast("最多可提醒5次", { duration: 3000 });
      return;
    }
    setReminderTimeList((list) => [
      ...list,
      { id: Date.now().toString(), days: "7", unit: "天" },
    ]);
    markAsChanged();
  };

  const updateReminderTimeItem = (id: string, field: "days" | "unit", value: string) => {
    setReminderTimeList((list) =>
      list.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
    markAsChanged();
  };

  const removeReminderTimeItem = (id: string) => {
    if (reminderTimeList.length <= 1) return;
    setReminderTimeList((list) => list.filter((item) => item.id !== id));
    markAsChanged();
  };

  // 判断是否显示发放余额
  const showIssueBalance = () => {
    // 手动发放时不显示
    if (issueMethod === "手动发放") return false;
    return quotaRule !== "固定额度" && quotaRule !== "按城市配额";
  };

  // 判断是否显示应发额度计算规则
  const showQuotaCalculation = () => {
    // 手动发放时不显示
    if (issueMethod === "手动发放") return false;
    return averageIssue !== "不启用" && (quotaRule === "按社会工龄（参加工作总年限）" || quotaRule === "按照司龄（本公司服务年限）");
  };

  // 计算适用范围显示文本
  const getApplicableScopeText = () => {
    if (selectedPersonRoles.length === 0) {
      return "全公司";
    }
    return selectedPersonRoles.map(item => item.name).join("、");
  };

  const maxLeaveLimitUnit = minLeaveUnit === "按小时请假" ? "小时" : "天";

  return (
    <>
      <SecondarySheet
        open={isOpen}
        onOpenChange={onClose}
        title={editingRule ? "编辑假期" : "添加假期"}
        showConfirmOnClose={true}
        hasChanges={hasChanges}
        onConfirm={handleSave}
        cancelText="取消"
        confirmText="确定"
        variant="standard-two"
      >
        <div className="space-y-8">
          {/* 基础信息 */}
          <div className="space-y-4">
            <div>
              <label className="block text-gray-900 mb-2 text-sm font-semibold">假期类别</label>
              <FormSelect
                value={leaveCategory}
                onChange={(e) => {
                  const next = e.target.value;
                  setLeaveCategory(next);
                  if (next === "哺乳假" || next === "育儿假") {
                    setLeaveType("带薪假");
                  }
                  if (next === "育儿假") {
                    setIssueMethod("每年自动发放");
                    setIssueDate("子女出生日期");
                    setQuotaRule("固定额度");
                  }
                  markAsChanged();
                }}
                className={`w-full ${FIELD_CONTROL}`}
              >
                <option>普通假期</option>
                <option>调休假</option>
                <option>哺乳假</option>
                <option>育儿假</option>
              </FormSelect>
              {leaveCategory === "育儿假" && (
                <button
                  type="button"
                  onClick={openChildcareFieldDialog}
                  className="mt-2 text-[#1890FF] text-sm hover:text-[#40a9ff] underline"
                >
                  配置自定义字段
                </button>
              )}
            </div>

            <div>
              <label className="block text-gray-900 mb-2 text-sm font-semibold">假期名称</label>
              <div className="relative">
                <input type="text" value={leaveName} onChange={(e) => { if (e.target.value.length <= 50) { setLeaveName(e.target.value); markAsChanged(); } }} placeholder="请输入" className={`w-full ${FIELD_CONTROL} pr-16`} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">{leaveName.length}/50</span>
              </div>
            </div>

            <div>
              <label className="block text-gray-900 mb-2 text-sm font-semibold">新员工请假</label>
              <FormSelect 
                value={newEmployeeRule} 
                onChange={(e) => { setNewEmployeeRule(e.target.value); markAsChanged(); }} 
                className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
              >
                <option>入职可使用</option>
                <option>转正可使用</option>
              </FormSelect>
            </div>

            <div>
              <label className="block text-gray-900 mb-2 text-sm font-semibold">适用范围</label>
              <div 
                onClick={() => {
                  setShowPersonRoleDialog(true);
                  markAsChanged();
                }} 
                className={`w-full ${FIELD_CONTROL} cursor-pointer hover:border-blue-400 transition-colors overflow-hidden flex items-center`}
              >
                <span className="block truncate">
                  {getApplicableScopeText()}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-gray-900 mb-2 text-sm font-semibold">假期类型</label>
              <FormSelect
                value={leaveType}
                onChange={(e) => {
                  setLeaveType(e.target.value);
                  markAsChanged();
                }}
                disabled={isLockedLeaveTypeCategory}
                className={sidebarSelectClass(isLockedLeaveTypeCategory)}
              >
                <option>带薪假</option>
                <option>非带薪假</option>
              </FormSelect>
            </div>
          </div>

          {/* 请假规则 */}
          <div className="space-y-4">
            <h3 className="text-gray-900 text-sm font-semibold">请假规则</h3>

            <div className="bg-[rgb(245,245,245)] p-4 rounded space-y-4">
              <div>
                <label className="block text-gray-900 mb-2 text-sm font-semibold">最小请假单位</label>
                <FormSelect
                  value={minLeaveUnit}
                  onChange={(e) => {
                    setMinLeaveUnit(e.target.value);
                    markAsChanged();
                  }}
                  disabled={isNursingLeaveCategory}
                  className={sidebarSelectClass(isNursingLeaveCategory)}
                >
                  <option>按天请假</option>
                  <option>按半天请假</option>
                  <option>按小时请假</option>
                </FormSelect>
                {minLeaveUnit === "按天请假" && <p className="text-gray-500 text-xs mt-2">员工以1天为最小单位选择时间，考勤报表按天统计</p>}
                {minLeaveUnit === "按半天请假" && <p className="text-gray-500 text-xs mt-2">员工以半天为最小单位选择时间，考勤报表按天统计。可以去考勤规则的半天规则中查看和修改。</p>}
                {minLeaveUnit === "按小时请假" && <p className="text-gray-500 text-xs mt-2">员工以分钟为最小单位选择时间，考勤报表按小时统计</p>}
              </div>

              {(minLeaveUnit === "按天请假" || minLeaveUnit === "按半天请假") && (
                <div>
                  <label className="block text-gray-900 mb-2 text-sm font-semibold">工时折算</label>
                  <div className="flex items-center gap-2">
                    <span className="text-[rgb(0,0,0)] text-sm">一天折算为</span>
                    <input 
                      type="number" 
                      min="1" 
                      value={hoursPerDay} 
                      onChange={(e) => { setHoursPerDay(Number(e.target.value)); markAsChanged(); }} 
                      className={FIELD_NUMBER}
                    />
                    <span className="text-[rgb(0,0,0)] text-sm">小时</span>
                  </div>
                </div>
              )}

              {minLeaveUnit === "按小时请假" && (
                <>
                  <div>
                    <label className="block text-gray-900 mb-2 text-sm font-semibold">工时折算</label>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600 text-sm">一天折算为</span>
                      <input type="number" min="1" value={hoursPerDay} onChange={(e) => { setHoursPerDay(Number(e.target.value)); markAsChanged(); }} className={FIELD_NUMBER} />
                      <span className="text-gray-600 text-sm">小时</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <label className="text-gray-900 text-sm font-semibold">请假最小时长</label>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={minLeaveHoursEnabled} onChange={(e) => { setMinLeaveHoursEnabled(e.target.checked); markAsChanged(); }} className="sr-only peer" />
                        <div className="w-[26px] h-3.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                      </label>
                    </div>
                    {minLeaveHoursEnabled && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input type="number" min="0.5" step="0.5" value={minLeaveHours} onChange={(e) => { setMinLeaveHours(e.target.value); markAsChanged(); }} className={FIELD_NUMBER} />
                          <span className="text-gray-600 text-sm">小时</span>
                        </div>
                        <p className="text-gray-500 text-xs">请假时长不能少于0.5小时</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <label className="text-gray-900 text-sm font-semibold">请假时长取整</label>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={leaveRoundingEnabled} onChange={(e) => { setLeaveRoundingEnabled(e.target.checked); markAsChanged(); }} className="sr-only peer" />
                        <div className="w-[26px] h-3.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                      </label>
                    </div>
                    {leaveRoundingEnabled && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-nowrap">
                          <FormSelect
                            wrapperClassName="relative inline-block w-[120px] shrink-0"
                            value={leaveRoundingMethod}
                            onChange={(e) => { setLeaveRoundingMethod(e.target.value); markAsChanged(); }}
                            className={`w-full ${FIELD_CONTROL} px-2`}
                          >
                            <option>不取整</option>
                            <option>向上取整</option>
                            <option>向下取整</option>
                          </FormSelect>
                          {(leaveRoundingMethod === "向上取整" || leaveRoundingMethod === "向下取整") && (
                            <FormSelect
                              wrapperClassName="relative inline-block w-[140px] shrink-0"
                              value={leaveRoundingUnit}
                              onChange={(e) => { setLeaveRoundingUnit(e.target.value); markAsChanged(); }}
                              className={`w-full ${FIELD_CONTROL} px-2`}
                            >
                              <option>按半小时取整</option>
                              <option>按1小时取整</option>
                              <option>按4小时取整</option>
                            </FormSelect>
                          )}
                        </div>
                        {leaveRoundingMethod === "向上取整" && (
                          <p className="text-gray-500 text-xs">例如：请假0.2小时，则取整为0.5小时</p>
                        )}
                        {leaveRoundingMethod === "向下取整" && (
                          <p className="text-gray-500 text-xs">例如：请假0.75小时，则取整为0.5小时</p>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* 仅在非哺乳假时显示 */}
              {leaveCategory !== "哺乳假" && (
                <>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <label className="text-gray-900 text-sm font-semibold">单次最大请假时长</label>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={maxSingleLeaveEnabled} onChange={(e) => { setMaxSingleLeaveEnabled(e.target.checked); markAsChanged(); }} className="sr-only peer" />
                        <div className="w-[26px] h-3.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                      </label>
                    </div>
                    {maxSingleLeaveEnabled && (
                      <div className="flex items-center gap-2">
                        <span className="text-[rgb(0,0,0)] text-sm">每次请假时长不得大于</span>
                        <input type="number" min="1" value={maxSingleLeaveValue} onChange={(e) => { setMaxSingleLeaveValue(e.target.value); markAsChanged(); }} className={FIELD_NUMBER} />
                        <span className="text-[rgb(0,0,0)] text-sm">{maxLeaveLimitUnit}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <label className="text-gray-900 text-sm font-semibold">累计最大请假时长</label>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={maxTotalLeaveEnabled} onChange={(e) => { setMaxTotalLeaveEnabled(e.target.checked); markAsChanged(); }} className="sr-only peer" />
                        <div className="w-[26px] h-3.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                      </label>
                    </div>
                    {maxTotalLeaveEnabled && (
                      <div className="flex items-center gap-2 flex-nowrap">
                        <span className="text-[rgb(0,0,0)] text-sm shrink-0">每</span>
                        <FormSelect
                          wrapperClassName="relative inline-block w-[160px] shrink-0"
                          value={maxTotalLeavePeriod}
                          onChange={(e) => { setMaxTotalLeavePeriod(e.target.value); markAsChanged(); }}
                          className={`w-full ${FIELD_CONTROL}`}
                        >
                          <option>自然周</option>
                          <option>自然月</option>
                          <option>自然季度</option>
                          <option>自然年</option>
                        </FormSelect>
                        <span className="text-[rgb(0,0,0)] text-sm shrink-0 whitespace-nowrap">累计最多可请</span>
                        <input
                          type="number"
                          min="1"
                          value={maxTotalLeaveValue}
                          onChange={(e) => { setMaxTotalLeaveValue(e.target.value); markAsChanged(); }}
                          className={FIELD_NUMBER}
                        />
                        <span className="text-[rgb(0,0,0)] text-sm shrink-0">{maxLeaveLimitUnit}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <label className="text-gray-900 text-sm font-semibold">限时提交</label>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={submitTimeLimitEnabled} onChange={(e) => { setSubmitTimeLimitEnabled(e.target.checked); markAsChanged(); }} className="sr-only peer" />
                        <div className="w-[26px] h-3.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                      </label>
                    </div>
                    {submitTimeLimitEnabled && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-nowrap">
                          <FormSelect
                            wrapperClassName="relative inline-block w-[83px] shrink-0"
                            value={submitTimeType}
                            onChange={(e) => { setSubmitTimeType(e.target.value); markAsChanged(); }}
                            className={`w-full ${FIELD_CONTROL}`}
                          >
                            <option>提前</option>
                            <option>补交</option>
                          </FormSelect>
                          <input
                            type="number"
                            min="1"
                            value={submitTimeLimitValue}
                            onChange={(e) => { setSubmitTimeLimitValue(e.target.value); markAsChanged(); }}
                            className={FIELD_NUMBER}
                          />
                          <FormSelect
                            wrapperClassName="relative inline-block w-[70px] shrink-0"
                            value={submitTimeLimitUnit}
                            onChange={(e) => { setSubmitTimeLimitUnit(e.target.value); markAsChanged(); }}
                            className={`w-full ${FIELD_CONTROL}`}
                          >
                            <option>天</option>
                            <option>小时</option>
                          </FormSelect>
                        </div>
                        <p className="text-gray-500 text-sm">
                          {submitTimeType === "提前" 
                            ? `需要提前${submitTimeLimitValue}${submitTimeLimitUnit}提交请假申请` 
                            : `可以补交${submitTimeLimitValue}${submitTimeLimitUnit}内的请假申请`}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}

              <div>
                <label className="block text-gray-900 mb-2 text-sm font-semibold">请假时长核算</label>
                <FormSelect
                  wrapperClassName="relative block w-full"
                  value={leaveCalculation}
                  onChange={(e) => {
                    setLeaveCalculation(e.target.value);
                    markAsChanged();
                  }}
                  disabled={isNursingLeaveCategory}
                  className={sidebarSelectClass(isNursingLeaveCategory)}
                >
                  <option value="workday">按工作日计算时长</option>
                  <option value="naturalday">按自然日计算时长</option>
                </FormSelect>
                {leaveCalculation === "workday" && (
                  <p className="text-gray-500 text-xs mt-2">
                    请假时段中不包含员工的休息日，例如未排班的双休日、法定节假日
                  </p>
                )}
                {leaveCalculation === "naturalday" && (
                  <p className="text-gray-500 text-xs mt-2">
                    请假时段中包含的休息日，也会计入请假天数
                  </p>
                )}
              </div>

              {/* 哺乳假特有字段：员工可选休假方式 */}
              {leaveCategory === "哺乳假" && (
                <div>
                  <label className="block text-gray-900 mb-2 text-sm font-semibold">员工可选休假方式</label>
                  <FormSelect
                    wrapperClassName="relative block w-full"
                    value={nursingLeaveMethod}
                    onChange={(e) => {
                      setNursingLeaveMethod(e.target.value);
                      markAsChanged();
                    }}
                    className={`w-full ${FIELD_CONTROL}`}
                  >
                    <option value="第一次上班、最后一次下班">第一次上班、最后一次下班</option>
                    <option value="每次上下班">每次上下班</option>
                  </FormSelect>
                </div>
              )}

              {/* 哺乳假：选「每次上下班」时展示可选休假时长 */}
              {leaveCategory === "哺乳假" && nursingLeaveMethod === "每次上下班" && (
                <div>
                  <label className="block text-gray-900 mb-2 text-sm font-semibold">员工可选休假时长</label>
                  <MultiSelect
                    className="w-full"
                    tagVariant="white"
                    usePortal
                    options={[
                      { value: "0小时", label: "0小时" },
                      { value: "0.5小时", label: "0.5小时" },
                      { value: "1小时", label: "1小时" },
                      { value: "1.5小时", label: "1.5小时" },
                      { value: "2小时", label: "2小时" }
                    ]}
                    value={nursingLeaveDurations}
                    onChange={(values) => {
                      setNursingLeaveDurations(values);
                      markAsChanged();
                    }}
                    placeholder="请选择休假时长"
                  />
                  {nursingLeaveDurations.length === 0 && (
                    <p className="text-red-500 text-xs mt-1">至少选择一项</p>
                  )}
                </div>
              )}

              {/* 仅在非哺乳假时显示 */}
              {leaveCategory !== "哺乳假" && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <label className="text-gray-900 text-sm font-semibold">请假证明</label>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={leaveCertificateEnabled} onChange={(e) => { setLeaveCertificateEnabled(e.target.checked); markAsChanged(); }} className="sr-only peer" />
                      <div className="w-[26px] h-3.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                    </label>
                  </div>
                  {leaveCertificateEnabled && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[rgb(0,0,0)] text-sm font-bold">当前请假时长 ≥</span>
                        <input 
                          type="number" 
                          step="0.5" 
                          min="0.5" 
                          value={leaveCertificateDays} 
                          onChange={(e) => { 
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) {
                              setLeaveCertificateDays(val.toFixed(1));
                            } else {
                              setLeaveCertificateDays(e.target.value);
                            }
                            markAsChanged(); 
                          }}
                          onBlur={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val) && val >= 0.5) {
                              setLeaveCertificateDays(val.toFixed(1));
                            } else {
                              setLeaveCertificateDays("1.0");
                            }
                          }}
                          className={FIELD_NUMBER} 
                        />
                        <span className="text-[rgb(0,0,0)] text-sm font-bold">天</span>
                      </div>
                      <div>
                        <label className="block text-gray-900 text-sm mb-1 font-semibold">请假证明文字提示</label>
                        <textarea value={leaveCertificateHint} onChange={(e) => { if (e.target.value.length <= 50) { setLeaveCertificateHint(e.target.value); markAsChanged(); } }} className="w-full border border-gray-300 rounded px-3 py-2 text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white min-h-[60px] resize-none" maxLength={50} />
                        <p className="text-gray-500 text-xs mt-1">例如：请上传带有照片和姓名页的结婚证照片（文字提示不得超过50字）</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="text-gray-900 text-sm font-semibold">请假优先级</label>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={leavePriorityEnabled} onChange={(e) => { setLeavePriorityEnabled(e.target.checked); markAsChanged(); }} className="sr-only peer" />
                    <div className="w-[26px] h-3.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                  </label>
                  <InfoTooltip
                    content='假期优先级设置只支持选择有余额的假期。假期优先级仅允许单向设置，例如已设置「年假」优先于「事假」，则不允许再设置「事假」优先于「年假」。'
                    maxWidth={300}
                  />
                </div>
                {leavePriorityEnabled && (
                  <div className="flex items-start gap-2 flex-wrap">
                    <span className="text-[rgb(0,0,0)] text-sm pt-2">当</span>
                    <MultiSelect
                      options={leavePriorityOptions}
                      value={leavePriorityLeaves}
                      onChange={(values) => {
                        setLeavePriorityLeaves(values);
                        markAsChanged();
                      }}
                      placeholder="请选择"
                      width={173}
                      height={30}
                      compactOverflow
                      showClearAll
                      usePortal
                      dropdownPlacement="top"
                    />
                    <span className="text-[rgb(0,0,0)] text-sm pt-2">存在余额时，则不允许请当前假</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 预支假期 */}
          {leaveCategory === "调休假" && (
            <div className="space-y-4 bg-gray-50 rounded p-4">
              <h3 className="text-gray-900">预支假期</h3>
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={allowAdvance} 
                    onChange={(e) => { setAllowAdvance(e.target.checked); markAsChanged(); }} 
                    className="w-4 h-4 rounded border-gray-300" 
                    style={{accentColor: '#1890ff'}}
                  />
                  <span className="text-gray-900 text-sm">是否允许预支假期</span>
                </label>
                <p className="text-gray-400 text-xs mt-2 ml-6">当假期余额不足时，可以先请假，后续通过加班的方式，补齐预支的假期</p>
              </div>
              {allowAdvance && (
                <div className="ml-6 flex items-center gap-2">
                  <span className="text-gray-900 text-sm">最多可预支</span>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0.01" 
                    value={maxAdvanceDays} 
                    onChange={(e) => { setMaxAdvanceDays(e.target.value); markAsChanged(); }} 
                    className={FIELD_NUMBER} 
                  />
                  <span className="text-gray-900 text-sm">天</span>
                </div>
              )}
            </div>
          )}

          {/* 设置员工假期余额 - 仅在非哺乳假时显示 */}
          {leaveCategory !== "哺乳假" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
              <h3 className="text-gray-900 text-sm font-semibold">设置员工假期余额</h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={enableBalance} onChange={(e) => { setEnableBalance(e.target.checked); markAsChanged(); }} className="sr-only peer" />
                <div className="w-[26px] h-3.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
              </label>
            </div>

            {enableBalance && (
              <div className="space-y-4 p-4 bg-[rgb(245,245,245)] rounded">
                {/* 余额发放方式 */}
                <div>
                  <label className="block text-gray-900 mb-2 text-sm font-semibold">余额发放方式</label>
                  <FormSelect value={issueMethod} onChange={(e) => { setIssueMethod(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white">
                    <option>每月自动发放</option>
                    <option>每年自动发放</option>
                    <option>手动发放</option>
                  </FormSelect>
                </div>

                {/* 发放日期 */}
                {issueMethod !== "手动发放" && (
                  <div>
                    <label className="block text-gray-900 mb-2 text-sm font-semibold">发放日期</label>
                    {issueMethod === "每月自动发放" && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-900 text-sm">每月</span>
                          <input type="number" min="1" max="31" value={monthDay} onChange={(e) => { setMonthDay(e.target.value); markAsChanged(); }} className={FIELD_NUMBER} />
                          <span className="text-gray-900 text-sm">号发放</span>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={allowRetroactive} onChange={(e) => { setAllowRetroactive(e.target.checked); markAsChanged(); }} className="w-4 h-4 rounded border-gray-300" style={{accentColor: '#1890ff'}} />
                          <span className="text-gray-900 text-sm">发放日后入职的人员进行补发</span>
                        </label>
                      </div>
                    )}
                    {issueMethod === "每年自动发放" && (
                      <div className="space-y-3">
                        {isChildcareLeaveCategory ? (
                          <FormSelect
                            value={issueDate}
                            disabled
                            className={sidebarSelectClass(true)}
                          >
                            <option>{CHILDCARE_ISSUE_DATE}</option>
                          </FormSelect>
                        ) : (
                        <FormSelect value={issueDate} onChange={(e) => { setIssueDate(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white">
                          <option>每年1月1日</option>
                          <option>每年员工入职日</option>
                          <option>每年固定日期</option>
                        </FormSelect>
                        )}
                        {!isChildcareLeaveCategory && issueDate === "每年1月1日" && (
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={useAnniversary} onChange={(e) => { setUseAnniversary(e.target.checked); markAsChanged(); }} className="w-4 h-4 rounded border-gray-300" style={{accentColor: '#1890ff'}} />
                            <span className="text-gray-900 text-sm">入职一周年日作为首次假期发放日期</span>
                          </label>
                        )}
                        {!isChildcareLeaveCategory && issueDate === "每年固定日期" && (
                          <div className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                            <span className="text-gray-900 text-sm">每年</span>
                            <DatePicker 
                              value={fixedDate} 
                              onChange={(value) => { setFixedDate(value); markAsChanged(); }} 
                              placeholder="请选择日期"
                              className="w-40"
                            />
                            <span className="text-gray-900 text-sm">发放</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 发放对象 - 仅自动发放时显示 */}
                {issueMethod !== "手动发放" && (
                <div>
                  <label className="block text-gray-900 mb-2 text-sm font-semibold">发放对象</label>
                  <FormSelect value={issueTarget} onChange={(e) => { setIssueTarget(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border mb-2 focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white">
                    <option>试用期及正式员工</option>
                    <option>正式员工</option>
                    <option>特定人员</option>
                  </FormSelect>
                  {(issueTarget === "试用期及正式员工" || issueTarget === "正式员工") && (
                    <div className="space-y-2">
                      <p className="text-gray-500 text-xs">员工状态为{issueTarget === "试用期及正式员工" ? "正式和试用的" : "正式的"}员工</p>
                      <MultiSelect
                        options={employeeTypeOptions}
                        value={selectedEmployeeTypes}
                        onChange={(values) => {
                          setSelectedEmployeeTypes(values);
                          markAsChanged();
                        }}
                        placeholder="请选择员工类型"
                      />
                      <p className="text-gray-500 text-xs">取自智能人事花名册中的员工类型</p>
                    </div>
                  )}
                  {issueTarget === "特定人员" && (
                    <div className="space-y-3">
                      <p className="text-gray-400 text-xs">例如：三八妇女节面向女性发放，五四青年节面向28周岁以下的员工发放</p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-nowrap">
                          <label className="flex items-center gap-2 shrink-0 cursor-pointer">
                            <input type="checkbox" checked={genderFilterEnabled} onChange={(e) => { setGenderFilterEnabled(e.target.checked); markAsChanged(); }} className="w-4 h-4 shrink-0 rounded border-gray-300" style={{ accentColor: '#1890ff' }} />
                            <span className="text-gray-900 text-sm" style={{ whiteSpace: 'nowrap' }}>按照性别</span>
                          </label>
                          <FormSelect
                            wrapperClassName="relative inline-block shrink-0"
                            value={genderFilter}
                            onChange={(e) => { setGenderFilter(e.target.value); markAsChanged(); }}
                            className={`${FIELD_CONTROL} w-[100px] shrink-0 text-left`}
                          >
                            <option>男</option>
                            <option>女</option>
                          </FormSelect>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={ageFilterEnabled} onChange={(e) => { setAgeFilterEnabled(e.target.checked); markAsChanged(); }} className="w-4 h-4 rounded border-gray-300" style={{accentColor: '#1890ff'}} />
                          <span className="text-gray-900 text-sm">按照年龄</span>
                          <input type="number" placeholder="20" value={minAge} onChange={(e) => { setMinAge(e.target.value); markAsChanged(); }} className={FIELD_NUMBER} />
                          <span className="text-gray-600 text-sm">≤ 年龄 ≤</span>
                          <input type="number" placeholder="28" value={maxAge} onChange={(e) => { setMaxAge(e.target.value); markAsChanged(); }} className={FIELD_NUMBER} />
                        </label>
                      </div>
                      <p className="text-gray-400 text-xs">性别及年龄都源于智能人事中员工个人信息</p>
                    </div>
                  )}
                </div>
                )}

                {/* 额度配置规则 - 仅自动发放时显示 */}
                {issueMethod !== "手动发放" && (
                <div>
                  {!isChildcareLeaveCategory && (
                  <>
                  <label className="block text-gray-900 mb-2 text-sm font-semibold">额度配置规则</label>
                  <FormSelect value={quotaRule} onChange={(e) => { setQuotaRule(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white">
                    <option>固定额度</option>
                    <option>按照社会工龄（参加工作总年限）</option>
                    <option>按照司龄（本公司服务年限）</option>
                    <option>社会工龄配额与司龄配额相加</option>
                    <option>取社会工龄配额与司龄配额的较大值</option>
                    <option>按照城市配额</option>
                  </FormSelect>
                  </>
                  )}

                  {/* 固定额度配置 */}
                  {(quotaRule === "固定额度" || isChildcareLeaveCategory) && (
                    <div>
                      <label className={`block text-gray-900 mb-2 text-sm font-semibold ${isChildcareLeaveCategory ? "" : "mt-4"}`}>额度</label>
                      {isChildcareLeaveCategory ? (
                        <div className="flex items-center gap-2 flex-nowrap whitespace-nowrap">
                          <span className="text-[rgb(0,0,0)] text-sm shrink-0">子女年龄 &lt;</span>
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={childcareMaxChildAge}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (!Number.isNaN(v)) {
                                setChildcareMaxChildAge(Math.max(0, v));
                                markAsChanged();
                              }
                            }}
                            className={FIELD_NUMBER}
                          />
                          <span className="text-[rgb(0,0,0)] text-sm shrink-0">周岁，每年发放</span>
                          <input
                            type="number"
                            min={0.5}
                            step="any"
                            value={childcareQuotaDays}
                            onChange={(e) => {
                              if (applyQuotaDaysWithMinHalfInput(childcareQuotaDays, e.target.value, setChildcareQuotaDays)) {
                                markAsChanged();
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "ArrowUp") {
                                e.preventDefault();
                                setChildcareQuotaDays(stepQuotaDaysWithMinHalf(childcareQuotaDays, 1));
                                markAsChanged();
                              } else if (e.key === "ArrowDown") {
                                e.preventDefault();
                                setChildcareQuotaDays(stepQuotaDaysWithMinHalf(childcareQuotaDays, -1));
                                markAsChanged();
                              }
                            }}
                            className={FIELD_NUMBER}
                          />
                          <span className="text-[rgb(0,0,0)] text-sm shrink-0">天假期</span>
                        </div>
                      ) : (
                      <>
                      <div className="flex items-center gap-2">
                        <span className="text-[rgb(0,0,0)] text-sm">{issueMethod === "每月自动发放" ? "每月发放" : "每年发放"}</span>
                        <input
                          type="number"
                          min={0.5}
                          step="any"
                          value={fixedQuota}
                          onChange={(e) => {
                            if (applyQuotaDaysWithMinHalfInput(fixedQuota, e.target.value, setFixedQuota)) {
                              markAsChanged();
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "ArrowUp") {
                              e.preventDefault();
                              setFixedQuota(stepQuotaDaysWithMinHalf(fixedQuota, 1));
                              markAsChanged();
                            } else if (e.key === "ArrowDown") {
                              e.preventDefault();
                              setFixedQuota(stepQuotaDaysWithMinHalf(fixedQuota, -1));
                              markAsChanged();
                            }
                          }}
                          className={FIELD_NUMBER}
                        />
                        <span className="text-[rgb(0,0,0)] text-sm">天</span>
                      </div>
                      
                      <div className="mt-3">
                        <FormSelect 
                          value={notProrata}
                          onChange={(e) => { 
                            setNotProrata(e.target.value);
                            markAsChanged(); 
                          }} 
                          className={`w-full ${FIELD_CONTROL} text-gray-900`}
                        >
                          <option value="不按实际工作时长发放余额">不按实际工作时长发放余额</option>
                          <option value="按实际工作时长发放余额">按实际工作时长发放余额</option>
                          <option value="按上年实际工作时长发放余额">按上年实际工作时长发放余额</option>
                        </FormSelect>
                        {notProrata === "按实际工作时长发放余额" && (
                          <div className="mt-2 space-y-3">
                            <div className="text-sm text-gray-400 bg-gray-50 p-2 rounded">
                              <p>例如：每年1月1日发放6天假期，</p>
                              <p>入职时间若是7月1日的员工则跟半年发放3天假期。</p>
                            </div>
                            <FormSelect 
                              value={actualWorkCalcMethod}
                              onChange={(e) => { 
                                setActualWorkCalcMethod(e.target.value);
                                markAsChanged(); 
                              }} 
                              className={`w-full ${FIELD_CONTROL} text-gray-900`}
                            >
                              <option value="按入职日期计算实际工作时长">按入职日期计算实际工作时长</option>
                              <option value="按转正日期计算实际工作时长">按转正日期计算实际工作时长</option>
                            </FormSelect>
                          </div>
                        )}
                        {notProrata === "按上年实际工作时长发放余额" && (
                          <div className="mt-2 text-xs text-gray-400 bg-gray-50 p-2 rounded">
                            <p>例如：员工2019/3/25入职，19年的额度=（2019/12/31-2019/3/24) /365*对应的假期额度；</p>
                            <p>在2021年1月1日发放2020年的额度，额度=2020年在职天数/365*对应假期额度。</p>
                          </div>
                        )}
                      </div>
                      </>
                      )}
                    </div>
                  )}

                  {/* 按照司龄配置 */}
                  {quotaRule === "按照司龄（本公司服务年限）" && (
                    <div className="space-y-4 mt-4 pb-4 border-b border-gray-200">
                      {/* 司龄配额 */}
                      <div>
                        <label className="block text-gray-900 mb-3 text-sm font-semibold">司龄配额</label>
                        <div className="space-y-2">
                          {tenureRules.map((rule, index) => (
                            <div key={rule.id} className="flex items-center gap-2">
                              <input 
                                type="number" 
                                min="0" 
                                max="99"
                                value={rule.minYears} 
                                onChange={(e) => updateTenureRule(rule.id, 'minYears', e.target.value)} 
                                className={FIELD_NUMBER} 
                              />
                              <span className="text-gray-600 text-sm">年 ≤ 司龄 {'<'}</span>
                              <input 
                                type="number" 
                                min="1" 
                                max="99" 
                                value={rule.maxYears} 
                                onChange={(e) => updateTenureRule(rule.id, 'maxYears', e.target.value)} 
                                className={FIELD_NUMBER} 
                              />
                              <span className="text-gray-600 text-sm">年，享有</span>
                              <input 
                                type="number" 
                                min="0" 
                                step="0.5" 
                                value={rule.days} 
                                onChange={(e) => updateTenureRule(rule.id, 'days', e.target.value)} 
                                className={FIELD_NUMBER} 
                              />
                              <span className="text-gray-600 text-sm">天假期</span>
                              {tenureRules.length > 1 && (
                                <button 
                                  onClick={() => removeTenureRule(rule.id)} 
                                  className="text-blue-500 hover:text-blue-600 text-sm ml-2"
                                >
                                  移除
                                </button>
                              )}
                            </div>
                          ))}
                          <button 
                            onClick={addTenureRule} 
                            className="text-blue-500 hover:text-blue-600 text-sm"
                          >
                            + 新增一条
                          </button>
                          <p className="text-gray-400 text-xs mt-1">（最大年限可填99）</p>
                        </div>
                      </div>

                      {/* 跨区间折算 */}
                      <div>
                        <label className="block text-gray-900 mb-3 text-sm font-semibold">跨区间折算</label>
                        <FormSelect 
                          value={crossIntervalConversion} 
                          onChange={(e) => { setCrossIntervalConversion(e.target.value); markAsChanged(); }} 
                          className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
                        >
                          <option>折算</option>
                          <option>不折算，使用前一区间额度</option>
                          <option>不折算，使用后一区间额度</option>
                        </FormSelect>
                      </div>

                      {/* 折算规则 */}
                      {crossIntervalConversion === "折算" && (
                        <div>
                          <label className="block text-gray-900 mb-3 text-sm font-semibold">折算规则</label>
                          
                          <div className="flex items-center gap-2 mb-3">
                            <FormSelect 
                              value={conversionMethod} 
                              onChange={(e) => { setConversionMethod(e.target.value); markAsChanged(); }} 
                              className="border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
                            >
                              <option>按天折算</option>
                              <option>按月折算</option>
                            </FormSelect>
                            
                            {conversionMethod === "按月折算" && (
                              <>
                                <span className="text-gray-600 text-sm">跨区间月份使用</span>
                                <FormSelect 
                                  value={crossMonthUsage} 
                                  onChange={(e) => { setCrossMonthUsage(e.target.value); markAsChanged(); }} 
                                  className="border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
                                >
                                  <option>后一区间</option>
                                  <option>前一区间</option>
                                </FormSelect>
                                <span className="text-gray-600 text-sm">额度计算</span>
                              </>
                            )}
                          </div>

                          <div className="text-xs text-gray-500 leading-relaxed">
                            {conversionMethod === "按天折算" ? (
                              "例如：0≤工龄<5年发放年假5天，5年≤工龄<10年发放年假10天，员工7月1日满5年工龄，则为5/365×181+10/365×184=折算则今年发放7.52天"
                            ) : (
                              "例如：0≤工龄<5年发放年假5天，5年≤工龄<10年发放年假10天，员工7月1日满5年工龄，则为5/12×6+10/12×6=折算则今年发放7.5天"
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 按照社会工龄配置 */}
                  {quotaRule === "按照社会工龄（参加工作总年限）" && (
                    <div className="space-y-4 mt-4 pb-4 border-b border-gray-200">
                      {/* 工龄计算方式 */}
                      <div>
                        <label className="block text-gray-900 mb-3 text-sm font-semibold">工龄计算方式</label>
                        <div className="space-y-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input 
                              type="radio" 
                              name="workAgeCalc" 
                              checked={workAgeCalculation === "以首次工作日计算"} 
                              onChange={() => { setWorkAgeCalculation("以首次工作日计算"); markAsChanged(); }} 
                              className="w-4 h-4"
                              style={{accentColor: '#1890ff'}}
                            />
                            <span className="text-gray-900 text-sm">以首次工作日计算</span>
                            <Info className="w-4 h-4 text-gray-400" />
                          </label>
                          <div>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="radio" 
                                name="workAgeCalc" 
                                checked={workAgeCalculation === "以入职前社保缴纳月数+司龄月数计算"} 
                                onChange={() => { setWorkAgeCalculation("以入职前社保缴纳月数+司龄月数计算"); markAsChanged(); }} 
                                className="w-4 h-4"
                                style={{accentColor: '#1890ff'}}
                              />
                              <span className="text-gray-900 text-sm">以入职前社保缴纳月数+司龄月数计算</span>
                              <Info className="w-4 h-4 text-gray-400" />
                            </label>
                            {workAgeCalculation === "以入职前社保缴纳月数+司龄月数计算" && (
                              <div className="ml-6 mt-2">
                                <button 
                                  onClick={() => setShowCustomFieldDialog(true)}
                                  className="text-blue-500 hover:text-blue-600 text-sm"
                                >
                                  绑定"入职前社保缴纳月数"
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* 工龄配额 */}
                      <div>
                        <label className="block text-gray-900 mb-3 text-sm font-semibold">工龄配额</label>
                        <div className="space-y-2">
                          {workAgeRules.map((rule, index) => (
                            <div key={rule.id} className="flex items-center gap-2">
                              <input 
                                type="number" 
                                min="0" 
                                max="99"
                                value={rule.minYears} 
                                onChange={(e) => updateWorkAgeRule(rule.id, 'minYears', e.target.value)} 
                                className={FIELD_NUMBER} 
                              />
                              <span className="text-gray-600 text-sm">年 ≤ 工龄 {'<'}</span>
                              <input 
                                type="number" 
                                min="1" 
                                max="99" 
                                value={rule.maxYears} 
                                onChange={(e) => updateWorkAgeRule(rule.id, 'maxYears', e.target.value)} 
                                className={FIELD_NUMBER} 
                              />
                              <span className="text-gray-600 text-sm">年，享有</span>
                              <input 
                                type="number" 
                                min="0" 
                                step="0.5" 
                                value={rule.days} 
                                onChange={(e) => updateWorkAgeRule(rule.id, 'days', e.target.value)} 
                                className={FIELD_NUMBER} 
                              />
                              <span className="text-gray-600 text-sm">天假期</span>
                              {workAgeRules.length > 1 && (
                                <button 
                                  onClick={() => removeWorkAgeRule(rule.id)} 
                                  className="text-blue-500 hover:text-blue-600 text-sm ml-2"
                                >
                                  移除
                                </button>
                              )}
                            </div>
                          ))}
                          <button 
                            onClick={addWorkAgeRule} 
                            className="text-blue-500 hover:text-blue-600 text-sm"
                          >
                            + 新增一条
                          </button>
                          <p className="text-gray-400 text-xs mt-1">（最大年限可填99）</p>
                        </div>
                      </div>

                      {/* 跨区间折算 */}
                      <div>
                        <label className="block text-gray-900 mb-3 text-sm font-semibold">跨区间折算</label>
                        <FormSelect 
                          value={crossIntervalConversion} 
                          onChange={(e) => { setCrossIntervalConversion(e.target.value); markAsChanged(); }} 
                          className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
                        >
                          <option>折算</option>
                          <option>不折算，使用前一区间额度</option>
                          <option>不折算，使用后一区间额度</option>
                        </FormSelect>
                      </div>

                      {/* 折算规则 */}
                      {crossIntervalConversion === "折算" && (
                        <div>
                          <label className="block text-gray-900 mb-3 text-sm font-semibold">折算规则</label>
                          
                          <div className="flex items-center gap-2 mb-3">
                            <FormSelect 
                              value={conversionMethod} 
                              onChange={(e) => { setConversionMethod(e.target.value); markAsChanged(); }} 
                              className="border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
                            >
                              <option>按天折算</option>
                              <option>按月折算</option>
                            </FormSelect>
                            
                            {conversionMethod === "按月折算" && (
                              <>
                                <span className="text-gray-600 text-sm">跨区间月份使用</span>
                                <FormSelect 
                                  value={crossMonthUsage} 
                                  onChange={(e) => { setCrossMonthUsage(e.target.value); markAsChanged(); }} 
                                  className="border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
                                >
                                  <option>后一区间</option>
                                  <option>前一区间</option>
                                </FormSelect>
                                <span className="text-gray-600 text-sm">额度计算</span>
                              </>
                            )}
                          </div>

                          <div className="text-xs text-gray-500 leading-relaxed">
                            {conversionMethod === "按天折算" ? (
                              "例如：0≤工龄<5年发放年假5天，5年≤工龄<10年发放年假10天，员工7月1日满5年工龄，则为5/365×181+10/365×184=折算则今年发放7.52天"
                            ) : (
                              "例如：0≤工龄<5年发放年假5天，5年≤工龄<10年发放年假10天，员工7月1日满5年工龄，则为5/12×6+10/12×6=折算则今年发放7.5天"
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 社会工龄配额与司龄配额相加 */}
                  {quotaRule === "社会工龄配额与司龄配额相加" && (
                    <div className="space-y-3 p-4 bg-gray-50 rounded">
                      <div>
                        <label className="block text-gray-900 mb-2 text-sm font-semibold">工龄计算方式</label>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="combinedCalc" checked={workAgeCalculation === "按自然年计算"} onChange={() => { setWorkAgeCalculation("按自然年计算"); markAsChanged(); }} />
                            <span className="text-gray-900 text-sm">按自然年计算</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="combinedCalc" checked={workAgeCalculation === "按周年计算"} onChange={() => { setWorkAgeCalculation("按周年计算"); markAsChanged(); }} />
                            <span className="text-gray-900 text-sm">按周年计算</span>
                          </label>
                        </div>
                      </div>

                      <div className="bg-white rounded border border-gray-200">
                        <div className="flex border-b border-gray-200">
                          <button onClick={() => setActiveTab("workAge")} className={`flex-1 px-4 py-2 text-sm ${activeTab === "workAge" ? "bg-blue-50 text-blue-500 border-b-2 border-blue-500" : "text-gray-600"}`}>
                            工龄配额
                          </button>
                          <button onClick={() => setActiveTab("tenure")} className={`flex-1 px-4 py-2 text-sm ${activeTab === "tenure" ? "bg-blue-50 text-blue-500 border-b-2 border-blue-500" : "text-gray-600"}`}>
                            司龄配额
                          </button>
                        </div>
                        <div className="p-3">
                          <p className="text-gray-600 text-sm mb-2">配置{activeTab === "workAge" ? "社会工龄" : "司龄"}配额规则</p>
                          <div className="flex items-center gap-2">
                            <input type="number" placeholder="≥" className={FIELD_NUMBER} onChange={markAsChanged} />
                            <span className="text-gray-600 text-sm">年，发放</span>
                            <input type="number" className={FIELD_NUMBER} onChange={markAsChanged} />
                            <span className="text-gray-600 text-sm">天</span>
                          </div>
                          <button className="text-blue-500 hover:text-blue-600 text-sm mt-2" onClick={markAsChanged}>+ 添加规则</button>
                        </div>
                      </div>

                      <div className="bg-white p-3 rounded border border-gray-200 space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={enableTotalLimit} onChange={(e) => { setEnableTotalLimit(e.target.checked); markAsChanged(); }} className="w-4 h-4" />
                          <span className="text-gray-900 text-sm">设置总额度上限</span>
                        </label>
                        {enableTotalLimit && (
                          <div className="pl-6 space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-600 text-sm">相加之和需 ≤</span>
                              <input type="number" min="1" value={totalLimitDays} onChange={(e) => { setTotalLimitDays(e.target.value); markAsChanged(); }} className={FIELD_NUMBER} />
                              <span className="text-gray-600 text-sm">天</span>
                            </div>
                            <FormSelect value={totalLimitRule} onChange={(e) => { setTotalLimitRule(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border">
                              <option>系统默认</option>
                              <option>社会工龄配额优先</option>
                              <option>司龄配额优先</option>
                            </FormSelect>
                          </div>
                        )}
                      </div>

                      <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded p-2">
                        <Info className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-gray-600">
                          <p className="mb-1">业务示例：</p>
                          <p>员工社会工龄5年享有10天假期，司龄3年享有8天假期，则该员工共享有18天假期。如设置上限15天且选择"社会工龄配额优先"，则实际发放10天（社会工龄）+ 5天（司龄补足上限）= 15天。</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 取社会工龄配额与司龄配额的较大值 (0427) */}
                  {quotaRule === "取社会工龄配额与司龄配额的较大值" && (
                    <div className="space-y-3 p-4 bg-gray-50 rounded">
                      <div>
                        <label className="block text-gray-900 mb-2 text-sm font-semibold">工龄计算方式</label>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="maxCalc" checked={workAgeCalculation === "按自然年计算"} onChange={() => { setWorkAgeCalculation("按自然年计算"); markAsChanged(); }} />
                            <span className="text-gray-900 text-sm">按自然年计算</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="maxCalc" checked={workAgeCalculation === "按周年计算"} onChange={() => { setWorkAgeCalculation("按周年计算"); markAsChanged(); }} />
                            <span className="text-gray-900 text-sm">按周年计算</span>
                          </label>
                        </div>
                      </div>

                      <div className="bg-white p-3 rounded border border-gray-200 space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={enableTotalLimit} onChange={(e) => { setEnableTotalLimit(e.target.checked); markAsChanged(); }} className="w-4 h-4" />
                          <span className="text-gray-900 text-sm">设置额度上限</span>
                        </label>
                        {enableTotalLimit && (
                          <div className="pl-6 space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-600 text-sm">额度上限</span>
                              <input type="number" min="1" value={totalLimitDays} onChange={(e) => { setTotalLimitDays(e.target.value); markAsChanged(); }} className={FIELD_NUMBER} />
                              <span className="text-gray-600 text-sm">天</span>
                            </div>
                            <FormSelect value={totalLimitRule} onChange={(e) => { setTotalLimitRule(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border">
                              <option>系统默认认</option>
                              <option>社会工龄配额优先</option>
                              <option>司龄配额优先</option>
                            </FormSelect>
                          </div>
                        )}
                      </div>

                      <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded p-2">
                        <Info className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-gray-600 space-y-1">
                          <p className="mb-1">业务示例：</p>
                          <p>场景1：社会工龄10天，司龄8天 → 取10天</p>
                          <p>场景2：社会工龄8天，司龄12天 → 取12天</p>
                          <p>场景3：设置上限10天，社会工龄12天，司龄8天 → 取10天（上限）</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 按城市配额 (0428) */}
                  {quotaRule === "按照城市配额" && (
                    <div className="space-y-3 p-4 bg-gray-50 rounded">
                      <div>
                        <label className="block text-gray-900 mb-2 text-sm font-semibold">城市配额规则</label>
                        <FormSelect value={cityQuotaRule} onChange={(e) => { setCityQuotaRule(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border bg-white">
                          <option value="">请选择城市配额规则</option>
                          <option>北京地区配额规则</option>
                          <option>上海地区配额规则</option>
                          <option>深圳地区配额规则</option>
                        </FormSelect>
                      </div>

                      <div>
                        <label className="block text-gray-900 mb-2 text-sm font-semibold">发放规则</label>
                        <FormSelect value={cityIssueRule} onChange={(e) => { setCityIssueRule(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border bg-white">
                          <option>不按实际工作时长发放余额</option>
                          <option>按实际工作时长发放余额</option>
                          <option>按上年实际工作时长发放余额</option>
                        </FormSelect>
                      </div>

                      {cityIssueRule === "按实际工作时长发放余额" && (
                        <div className="bg-white p-3 rounded border border-gray-200 space-y-2">
                          <label className="block text-gray-900 text-sm mb-2">计算基准</label>
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input type="checkbox" checked={cityCalculationBasis.entry} onChange={(e) => { setCityCalculationBasis({...cityCalculationBasis, entry: e.target.checked}); markAsChanged(); }} className="w-4 h-4" />
                              <span className="text-gray-900 text-sm">按入职日期</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input type="checkbox" checked={cityCalculationBasis.regular} onChange={(e) => { setCityCalculationBasis({...cityCalculationBasis, regular: e.target.checked}); markAsChanged(); }} className="w-4 h-4" />
                              <span className="text-gray-900 text-sm">按转正日期</span>
                            </label>
                          </div>
                          <p className="text-gray-500 text-xs mt-2">
                            示例：员工2024年6月15日入职，假期发放日期为每年1月1日，按入职日期计算则2024年发放6.5/12的额度
                          </p>
                        </div>
                      )}

                      <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded p-2">
                        <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm text-gray-700 mb-2">需要在假期规则详情页配置城市配额规则</p>
                          <button className="text-blue-500 hover:text-blue-600 text-sm">前往配置 →</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                )}

                {/* 发放余额 (0431) */}
                {showIssueBalance() && (
                  <div className="space-y-3">
                    <label className="block text-gray-900 mb-2 text-sm font-semibold">发放余额</label>
                    <FormSelect value={issueBalanceRule} onChange={(e) => { setIssueBalanceRule(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white">
                      <option>不按实际工作时长发放余额</option>
                      <option>按实际工作时长发放余额</option>
                      <option>按上年实际工作时长发放余额</option>
                    </FormSelect>

                    {issueBalanceRule === "按实际工作时长发放余额" && (
                      <>
                        <p className="text-gray-400 text-xs">例如：每年1月1日发放6天假期，入职时间是7月1日的员工则按照半年发放3天假期。</p>
                        
                        <FormSelect value={issueCalculationBasis.entry ? "按入职日期计算实际工作时长" : "按转正日期计算实际工作时长"} onChange={(e) => { 
                          if (e.target.value === "按入职日期计算实际工作时长") {
                            setIssueCalculationBasis({ entry: true, regular: false });
                          } else {
                            setIssueCalculationBasis({ entry: false, regular: true });
                          }
                          markAsChanged(); 
                        }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white">
                          <option>按入职日期计算实际工作时长</option>
                          <option>按转正日期计算实际工作时长</option>
                        </FormSelect>

                        <p className="text-gray-500 text-xs mt-2">
                          示例：员工2024年6月15日入职，假期发放日期为每年1月1日，按入职日期计算则2024年发放6.5/12额度
                        </p>
                      </>
                    )}

                    {issueBalanceRule === "按上年实际工作时长发放余额" && (
                      <p className="text-gray-400 text-xs">例如：员工2019/3/25入职，19年的额度=（2019/12/31-2019/3/24) /365*对应的假期额度；在2021年1月1日发放2020年的额度，额度=2020年在职天数/365*对应假期额度。</p>
                    )}
                  </div>
                )}

                {/* 平均发放假期余额 (0432) */}
                {issueMethod !== "手动发放" && (
                <div>
                  <label className="block text-gray-900 mb-2 text-sm font-semibold">平均发放假期余额</label>
                  <FormSelect value={averageIssue} onChange={(e) => { setAverageIssue(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white">
                    <option>不启用</option>
                    <option>按月份平均发放余额</option>
                    <option>按天平均发放余额</option>
                    <option>按季度平均发放余额</option>
                    <option>按半年平均发放余额</option>
                  </FormSelect>

                  {averageIssue !== "不启用" && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500">
                        {averageIssue === "按月份平均发放余额" && "按月平均：年度12天假期，每月1日发放1天，全年分12次发放"}
                        {averageIssue === "按天平均发放余额" && "按天平均：年度12天假期，每天发放12/365天，全年每日发放"}
                        {averageIssue === "按季度平均发放余额" && "例如：1年假期12天，1月1日发放3天，4月1日发放3天，7月1日发放3天，10月1日发放3天"}
                        {averageIssue === "按半年平均发放余额" && "按半年平均：年度12天假期，每半年首日发放6天，全年分2次发放"}
                      </p>
                    </div>
                  )}
                </div>
                )}

                {/* 应发额度计算规则 (0433) */}
                {showQuotaCalculation() && (
                  <div>
                    <label className="block text-gray-900 mb-2 text-sm font-semibold">应发额度计算规则</label>
                    <FormSelect value={quotaCalculationRule} onChange={(e) => { setQuotaCalculationRule(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white">
                      <option>按首次发放日期计算</option>
                      <option>按当前日前一日计算</option>
                    </FormSelect>

                    <div className="mt-2 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded p-2">
                      <Info className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-gray-600 space-y-1">
                        <p>按初次发放日期：以员工首次获得假期的日期为标���计算应发额度</p>
                        <p>按当前日前一日：以查询当日的前一日为基准计算应发额度</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 额度取整 (0434) */}
                {issueMethod !== "手动发放" && (
                <div>
                  <label className="block text-gray-900 mb-2 text-sm font-semibold">额度取整</label>
                  <FormSelect value={roundingRule} onChange={(e) => { setRoundingRule(e.target.value); markAsChanged(); }} className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white">
                    <option>不取整</option>
                    <option>当余额出现小数时四舍五入取整</option>
                    <option>按照步长向上进行取整</option>
                    <option>按照步长向下进行取整</option>
                  </FormSelect>

                  {(roundingRule === "按照步长向上进行取整" || roundingRule === "按照步长向下进行取整") && (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-gray-900 text-sm">按照步长</span>
                      <input type="number" min="0.01" step="0.01" value={roundingStep} onChange={(e) => { setRoundingStep(e.target.value); markAsChanged(); }} className={FIELD_NUMBER} />
                      <span className="text-gray-900 text-sm">
                        {roundingRule === "按照步长向上进行取整" ? "进行向上取整" : "进行向下取整"}
                      </span>
                      <InfoTooltip content="假期余额不足0.01时按照0.01进行余额取值" />
                    </div>
                  )}
                </div>
                )}

                {/* 有效期设置 */}
                <div>
                  <label className="block text-gray-900 mb-3 text-sm font-semibold">有效期</label>
                  
                  {/* 有效期类型下拉选择 */}
                  <FormSelect 
                    value={validityType} 
                    onChange={(e) => { setValidityType(e.target.value); markAsChanged(); }} 
                    className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white mb-3"
                  >
                    <option value="永久有效">永久有效</option>
                    <option value="固定时间段内有效">固定时间段内有效</option>
                    <option value="自发放日起1周年">自发放日起1周年</option>
                    <option value="发放日的次月有效">发放日的次月有效</option>
                    <option value="指定日期有效">指定日期有效</option>
                    <option value="每年固定时间作废">每年固定时间作废</option>
                  </FormSelect>

                  {/* 固定时间���内有效 */}
                  {validityType === "固定时间段内有效" && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-900 text-sm">自发放日起</span>
                        <input 
                          type="number" 
                          min="1" 
                          value={validityDays} 
                          onChange={(e) => { setValidityDays(e.target.value); markAsChanged(); }} 
                          className={FIELD_NUMBER} 
                        />
                        <FormSelect 
                          value={validityUnit} 
                          onChange={(e) => { setValidityUnit(e.target.value); markAsChanged(); }} 
                          className="border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
                        >
                          <option>天</option>
                          <option>月</option>
                          <option>年</option>
                        </FormSelect>
                        <span className="text-gray-900 text-sm">有效</span>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={allowExtension} 
                          onChange={(e) => { setAllowExtension(e.target.checked); markAsChanged(); }} 
                          className="w-4 h-4 rounded border-gray-300"
                          style={{accentColor: '#1890ff'}}
                        />
                        <span className="text-gray-900 text-sm">是否允许延长有效期</span>
                      </label>
                      {allowExtension && (
                        <div className="flex items-center gap-2 flex-nowrap whitespace-nowrap">
                          <span className="text-[rgb(0,0,0)] text-sm shrink-0">超过有效期后，余额保留</span>
                          <input 
                            type="number" 
                            min="1" 
                            value={extensionDays} 
                            onChange={(e) => { setExtensionDays(e.target.value); markAsChanged(); }} 
                            className={FIELD_NUMBER} 
                          />
                          <FormSelect 
                            value={extensionUnit} 
                            onChange={(e) => { setExtensionUnit(e.target.value); markAsChanged(); }} 
                            wrapperClassName={FIELD_UNIT_SELECT_WRAPPER}
                            className={FIELD_UNIT_SELECT}
                          >
                            <option>天</option>
                            <option>月</option>
                          </FormSelect>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 永久有效 - 无额外配置 */}
                  
                  {/* 自发放日起1周年 */}
                  {validityType === "自发放日起1周年" && (
                    <div className="space-y-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={allowExtension} 
                          onChange={(e) => { setAllowExtension(e.target.checked); markAsChanged(); }} 
                          className="w-4 h-4 rounded border-gray-300"
                          style={{accentColor: '#1890ff'}}
                        />
                        <span className="text-gray-900 text-sm">是否允许延长有效期</span>
                      </label>
                      {allowExtension && (
                        <div className="flex items-center gap-2 flex-nowrap whitespace-nowrap">
                          <span className="text-[rgb(0,0,0)] text-sm shrink-0">超过有效期后，余额保留</span>
                          <input 
                            type="number" 
                            min="1" 
                            value={extensionDays} 
                            onChange={(e) => { setExtensionDays(e.target.value); markAsChanged(); }} 
                            className={FIELD_NUMBER} 
                          />
                          <FormSelect 
                            value={extensionUnit} 
                            onChange={(e) => { setExtensionUnit(e.target.value); markAsChanged(); }} 
                            wrapperClassName={FIELD_UNIT_SELECT_WRAPPER}
                            className={FIELD_UNIT_SELECT}
                          >
                            <option>天</option>
                            <option>月</option>
                          </FormSelect>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* 发放日的次月有效 */}
                  {validityType === "发放日的次月有效" && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-900 text-sm">次</span>
                        <input 
                          type="number" 
                          min="1" 
                          value={nextMonthCount} 
                          onChange={(e) => { setNextMonthCount(e.target.value); markAsChanged(); }} 
                          className={FIELD_NUMBER} 
                        />
                        <span className="text-gray-900 text-sm">月有效</span>
                      </div>
                      <div className="text-gray-500 text-xs">
                        例如：9月15日发放的假期，10月31日将失效
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={allowExtension} 
                          onChange={(e) => { setAllowExtension(e.target.checked); markAsChanged(); }} 
                          className="w-4 h-4 rounded border-gray-300"
                          style={{accentColor: '#1890ff'}}
                        />
                        <span className="text-gray-900 text-sm">是否允许延长有效期</span>
                      </label>
                      {allowExtension && (
                        <div className="flex items-center gap-2 flex-nowrap whitespace-nowrap">
                          <span className="text-[rgb(0,0,0)] text-sm shrink-0">超过有效期后，余额保留</span>
                          <input 
                            type="number" 
                            min="1" 
                            value={extensionDays} 
                            onChange={(e) => { setExtensionDays(e.target.value); markAsChanged(); }} 
                            className={FIELD_NUMBER} 
                          />
                          <FormSelect 
                            value={extensionUnit} 
                            onChange={(e) => { setExtensionUnit(e.target.value); markAsChanged(); }} 
                            wrapperClassName={FIELD_UNIT_SELECT_WRAPPER}
                            className={FIELD_UNIT_SELECT}
                          >
                            <option>天</option>
                            <option>月</option>
                          </FormSelect>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 指定日期有效 */}
                  {validityType === "指定日期有效" && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-900 text-sm">每年</span>
                        <DatePicker
                          value={fixedValidityStartDate} 
                          onChange={(value) => { setFixedValidityStartDate(value); markAsChanged(); }} 
                          placeholder="选择日期"
                          className="w-36"
                        />
                        <span className="text-gray-900 text-sm">有效</span>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={allowExtension} 
                          onChange={(e) => { setAllowExtension(e.target.checked); markAsChanged(); }} 
                          className="w-4 h-4 rounded border-gray-300"
                          style={{accentColor: '#1890ff'}}
                        />
                        <span className="text-gray-900 text-sm">是否允许延长有效期</span>
                      </label>
                      {allowExtension && (
                        <div className="flex items-center gap-2 flex-nowrap whitespace-nowrap">
                          <span className="text-[rgb(0,0,0)] text-sm shrink-0">超过有效期后，余额保留</span>
                          <input 
                            type="number" 
                            min="1" 
                            value={extensionDays} 
                            onChange={(e) => { setExtensionDays(e.target.value); markAsChanged(); }} 
                            className={FIELD_NUMBER} 
                          />
                          <FormSelect 
                            value={extensionUnit} 
                            onChange={(e) => { setExtensionUnit(e.target.value); markAsChanged(); }} 
                            wrapperClassName={FIELD_UNIT_SELECT_WRAPPER}
                            className={FIELD_UNIT_SELECT}
                          >
                            <option>天</option>
                            <option>月</option>
                          </FormSelect>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 每年固定时间作废 */}
                  {validityType === "每年固定时间作废" && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-900 text-sm">每年</span>
                        <DatePicker
                          value={yearlyExpiryDate} 
                          onChange={(value) => { setYearlyExpiryDate(value); markAsChanged(); }} 
                          placeholder="选择日期"
                          className="w-36"
                        />
                        <span className="text-gray-900 text-sm">后作废</span>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={allowExtension} 
                          onChange={(e) => { setAllowExtension(e.target.checked); markAsChanged(); }} 
                          className="w-4 h-4 rounded border-gray-300"
                          style={{accentColor: '#1890ff'}}
                        />
                        <span className="text-gray-900 text-sm">是否允许延长有效期</span>
                      </label>
                      {allowExtension && (
                        <div className="flex items-center gap-2 flex-nowrap whitespace-nowrap">
                          <span className="text-[rgb(0,0,0)] text-sm shrink-0">超过有效期后，余额保留</span>
                          <input 
                            type="number" 
                            min="1" 
                            value={extensionDays} 
                            onChange={(e) => { setExtensionDays(e.target.value); markAsChanged(); }} 
                            className={FIELD_NUMBER} 
                          />
                          <FormSelect 
                            value={extensionUnit} 
                            onChange={(e) => { setExtensionUnit(e.target.value); markAsChanged(); }} 
                            wrapperClassName={FIELD_UNIT_SELECT_WRAPPER}
                            className={FIELD_UNIT_SELECT}
                          >
                            <option>天</option>
                            <option>月</option>
                          </FormSelect>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 假期过期提醒 - 当选择"永久有效"时不显示 */}
                {validityType !== "永久有效" && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <label className="text-gray-900 text-sm font-semibold">假期过期提醒</label>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={expiryReminderEnabled} 
                        onChange={(e) => { setExpiryReminderEnabled(e.target.checked); markAsChanged(); }} 
                        className="sr-only peer" 
                      />
                      <div className="w-[26px] h-3.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                    </label>
                  </div>
                  
                  {expiryReminderEnabled && (
                    <div className="space-y-4">
                      <p className="text-gray-400 text-xs mb-4">开启后，在假期过期前进行提醒</p>
                      {/* 提醒时间 */}
                      <div>
                        <label className="block text-gray-900 mb-3 text-sm font-semibold">提醒时间</label>
                        <div className="bg-white border border-gray-200 rounded p-4 space-y-3">
                          {reminderTimeList.map((item) => (
                            <div key={item.id}>
                              <div className="flex items-center gap-2 flex-nowrap">
                                <span className="text-gray-900 text-sm shrink-0">假期过期前</span>
                                <input
                                  type="number"
                                  min="1"
                                  value={item.days}
                                  onChange={(e) => updateReminderTimeItem(item.id, "days", e.target.value)}
                                  className={FIELD_NUMBER}
                                />
                                <FormSelect
                                  wrapperClassName="relative inline-block w-[70px] shrink-0"
                                  value={item.unit}
                                  onChange={(e) => updateReminderTimeItem(item.id, "unit", e.target.value)}
                                  className={`w-full ${FIELD_CONTROL}`}
                                >
                                  <option>天</option>
                                  <option>周</option>
                                  <option>月</option>
                                </FormSelect>
                                <span className="text-gray-900 text-sm shrink-0">提醒</span>
                                {reminderTimeList.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeReminderTimeItem(item.id)}
                                    className="text-[#1890FF] hover:text-[#40a9ff] text-sm shrink-0 ml-1"
                                  >
                                    移除
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                          {reminderTimeList.length < 5 && (
                            <div className="flex items-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={addReminderTimeItem}
                                className="text-sm text-[#1890FF] hover:text-[#40a9ff]"
                              >
                                + 新增一条
                              </button>
                              <span className="text-sm text-gray-400">（最多可提醒5次）</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 提醒范围 */}
                      <div>
                        <label className="block text-gray-900 mb-3 text-sm font-semibold">提醒范围</label>
                        <div className="space-y-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={reminderScope.includes("通知员工")} 
                              onChange={() => toggleReminderScope("通知员工")} 
                              className="w-4 h-4 rounded border-gray-300" 
                              style={{accentColor: '#1890ff'}}
                            />
                            <span className="text-gray-900 text-sm">通知员工</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={reminderScope.includes("通知部门主管")} 
                              onChange={() => toggleReminderScope("通知部门主管")} 
                              className="w-4 h-4 rounded border-gray-300" 
                              style={{accentColor: '#1890ff'}}
                            />
                            <span className="text-gray-900 text-sm">通知部门主管</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={reminderScope.includes("按角色")} 
                              onChange={() => toggleReminderScope("按角色")} 
                              className="w-4 h-4 rounded border-gray-300" 
                              style={{accentColor: '#1890ff'}}
                            />
                            <span className="text-gray-900 text-sm">按角色</span>
                          </label>
                        </div>
                        
                        {/* 新增角色按钮 - 当"按角色"被勾选时显示 */}
                        {reminderScope.includes("按角色") && (
                          <div>
                            <button
                              onClick={() => setShowPersonRoleDialog(true)}
                              className="mt-3 px-4 py-2 bg-white border border-blue-500 text-blue-500 rounded hover:bg-blue-50 transition-colors text-sm"
                            >
                              新增角色
                            </button>
                            
                            {/* 已选角色展示区域 */}
                            {selectedPersonRoles.filter(item => item.type === 'role').length > 0 && (
                              <div className="mt-3">
                                <div className="flex flex-wrap items-center gap-2">
                                  {selectedPersonRoles.filter(item => item.type === 'role').map((role) => (
                                    <div
                                      key={role.id}
                                      className="inline-flex items-center gap-1 bg-[rgb(230,244,255)] text-white px-3 py-1 rounded text-sm border border-[rgb(0,113,255)]"
                                    >
                                      <span className="text-[rgb(0,113,255)]">{role.name}</span>
                                      <button
                                        onClick={() => {
                                          setSelectedPersonRoles(selectedPersonRoles.filter(r => r.id !== role.id));
                                          markAsChanged();
                                        }}
                                        className="p-0.5 transition-all text-[rgb(0,131,255)] hover:scale-110"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ))}
                                  <button
                                    onClick={() => {
                                      setSelectedPersonRoles(selectedPersonRoles.filter(item => item.type !== 'role'));
                                      markAsChanged();
                                    }}
                                    className="text-blue-500 hover:text-blue-600 text-sm transition-colors"
                                  >
                                    清空
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                  {/* 假期过期处理方式 */}
                  <div className="mt-6">
                    <label className="block text-gray-900 mb-2 text-sm font-semibold">假期过期处理方式</label>
                    <FormSelect 
                      value={expiryHandling} 
                      onChange={(e) => { setExpiryHandling(e.target.value); markAsChanged(); }} 
                      className="w-full border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
                    >
                      <option>过期清零</option>
                      <option>转为固定类型的加班</option>
                    </FormSelect>

                    {expiryHandling === "转为固定类型的加班" && (
                      <div className="mt-4 space-y-4">
                        {/* 转为加班时长 */}
                        <div className="flex items-center gap-2">
                          <span className="text-gray-900 text-sm">转为</span>
                          <FormSelect 
                            value={overtimeType} 
                            onChange={(e) => { setOvertimeType(e.target.value); markAsChanged(); }} 
                            className="border border-gray-300 rounded px-3 h-[30px] text-sm box-border focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white"
                          >
                            <option>工作日</option>
                            <option>节假日</option>
                            <option>休息日</option>
                          </FormSelect>
                          <span className="text-gray-900 text-sm">加班时长</span>
                        </div>

                        {/* 一天等于多少小时 */}
                        <div className="flex items-center gap-2">
                          <span className="text-gray-900 text-sm">一天等于</span>
                          <input 
                            type="number" 
                            step="0.1"
                            value={hoursPerDayForOvertime} 
                            onChange={(e) => { 
                              const value = parseFloat(e.target.value);
                              setHoursPerDayForOvertime(isNaN(value) ? '0.0' : value.toFixed(1)); 
                              markAsChanged(); 
                            }} 
                            onBlur={(e) => {
                              const value = parseFloat(e.target.value);
                              setHoursPerDayForOvertime(isNaN(value) ? '0.0' : value.toFixed(1));
                            }}
                            className={FIELD_NUMBER} 
                          />
                          <span className="text-gray-900 text-sm">小时</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                )}
              </div>
            )}
            </div>
          )}
        </div>
      </SecondarySheet>

      {/* 育儿假配置自定义字段弹窗 */}
      {showChildcareFieldDialog && (
        <>
          <div className="fixed inset-0 bg-[rgba(140,140,140,0.58)] bg-opacity-50 z-[1015]" onClick={() => setShowChildcareFieldDialog(false)}></div>
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg z-[1020]" style={{ width: "600px", height: "595px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}>
            {/* 标题栏 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-base font-bold" style={{ color: "#000000" }}>配置自定义字段</h3>
              <button onClick={() => setShowChildcareFieldDialog(false)} className="p-1 hover:bg-gray-100 rounded transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            {/* 内容区 */}
            <div className="px-6 py-5 overflow-y-auto" style={{ height: "calc(100% - 128px)" }}>
              {/* 警告提示 */}
              <div className="flex items-start gap-3 bg-[#FFFBE6] rounded px-4 py-3 mb-5">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                  <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z m0 170.666667a42.666667 42.666667 0 0 0-42.666667 42.666667v341.333333a42.666667 42.666667 0 0 0 85.333334 0V298.666667a42.666667 42.666667 0 0 0-42.666667-42.666667z m0 554.666667a42.666667 42.666667 0 1 0 0-85.333334 42.666667 42.666667 0 0 0 0 85.333334z" fill="#FAAD14" />
                </svg>
                <div className="text-xs leading-relaxed flex-1 min-w-0" style={{ color: "#000000" }}>
                  育儿假默认根据花名册家庭信息中的子女信息进行发放，
                  <br />
                  花名册中家庭信息为自定义字段时需自行进行配置。未进行配置时，
                  <br />
                  申请育儿假套件的信息将无法同步到花名册中，系统将无法进行育儿假的发放。
                </div>
              </div>

              {/* 表单区域 */}
              <div>
                {/* 标题行 */}
                <div className="flex items-center">
                  <div className="text-sm" style={{ width: "171px", color: "#333333", textAlign: "right", paddingRight: "12px" }}>育儿假子女信息</div>
                  <div className="text-sm" style={{ color: "#333333" }}>对应花名册家庭信息字段</div>
                </div>

                {/* 姓名～身份证号：彼此间距 30px；与标题行间距 15px */}
                <div className="mt-[15px] space-y-[30px]">
                {/* 姓名 */}
                <ChildcareFieldRow
                  label="姓名："
                  required
                  showError={Boolean(childNameField && getFieldType(childNameField) !== "文本")}
                  errorMessage='选择的字段类型需为"文本"'
                >
                  <CustomSelect
                    value={childNameField}
                    onChange={setChildNameField}
                    options={CHILDCARE_FIELD_OPTIONS}
                    placeholder="请选择"
                  />
                </ChildcareFieldRow>

                {/* 关系 */}
                <ChildcareFieldRow
                  label="关系："
                  required
                  showError={Boolean(
                    childRelationField &&
                      getFieldType(childRelationField) !== "文本" &&
                      getFieldType(childRelationField) !== "选项"
                  )}
                  errorMessage='选择的字段类型需为"文本"或"选项"'
                >
                  <CustomSelect
                    value={childRelationField}
                    onChange={setChildRelationField}
                    options={CHILDCARE_FIELD_OPTIONS}
                    placeholder="关系"
                  />
                </ChildcareFieldRow>

                {/* 性别 */}
                <ChildcareFieldRow label="性别：">
                  <CustomSelect
                    value={childGenderField}
                    onChange={setChildGenderField}
                    options={CHILDCARE_FIELD_OPTIONS}
                    placeholder="请选择"
                  />
                </ChildcareFieldRow>

                {/* 生日 */}
                <ChildcareFieldRow
                  label="生日："
                  required
                  showError={Boolean(childBirthdayField && getFieldType(childBirthdayField) !== "时间")}
                  errorMessage='选择的字段类型需为"时间"'
                >
                  <CustomSelect
                    value={childBirthdayField}
                    onChange={setChildBirthdayField}
                    options={CHILDCARE_FIELD_OPTIONS}
                    placeholder="请选择"
                  />
                </ChildcareFieldRow>

                {/* 身份证号 */}
                <ChildcareFieldRow label="身份证号：">
                  <CustomSelect
                    value={childIdCardField}
                    onChange={setChildIdCardField}
                    options={CHILDCARE_FIELD_OPTIONS}
                    placeholder="请选择"
                  />
                </ChildcareFieldRow>
                </div>
              </div>
            </div>

            {/* 底部按钮：64×32，圆角 6 */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setShowChildcareFieldDialog(false)}
                className="inline-flex items-center justify-center border border-gray-300 text-sm text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                style={{ width: 64, height: 32, borderRadius: 6 }}
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!childNameField || !childRelationField || !childBirthdayField) {
                    toast.error("请输入必填项");
                    return;
                  }

                  const nameType = getFieldType(childNameField);
                  const relationType = getFieldType(childRelationField);
                  const birthdayType = getFieldType(childBirthdayField);

                  if (
                    nameType !== "文本" ||
                    (relationType !== "文本" && relationType !== "选项") ||
                    birthdayType !== "时间"
                  ) {
                    toast.error("字段类型选择错误，请重新选择");
                    return;
                  }

                  setShowChildcareFieldDialog(false);
                  markAsChanged();
                }}
                className="inline-flex items-center justify-center text-sm text-white bg-[#1890FF] hover:bg-[#40a9ff] transition-colors"
                style={{ width: 64, height: 32, borderRadius: 6 }}
              >
                保存
              </button>
            </div>
          </div>
        </>
      )}

      {/* 配置自定义字段弹窗 */}
      {showCustomFieldDialog && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-50 z-[1015]" onClick={() => setShowCustomFieldDialog(false)}></div>
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg z-[1020] w-[40rem]" style={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-gray-900">配置自定义字段</h3>
              <button onClick={() => setShowCustomFieldDialog(false)} className="p-1 hover:bg-gray-100 rounded transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded p-3">
                <Info className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-gray-700 leading-relaxed">
                  入职前社保缴纳月数由员工在人职时提供，推荐维护在智能人事-花名册-个人信息-系统字段-"入职前社保缴纳月数"中，也支持在基础信息、个人信息、工作信息三个组内自定义其他字段进行维护。系统将获取绑定字段当前计算，若未维护该字段或填写内容非数字格式，系统将默认"入职前社保缴纳月数"为0。
                </div>
              </div>

              <div>
                <label className="block text-gray-900 mb-2 text-sm">
                  <span className="text-red-500">* </span>
                  入职前社保缴纳月数
                </label>
                <CustomSelect
                  value={socialSecurityField}
                  onChange={setSocialSecurityField}
                  options={[
                    { value: "直系主管", fieldName: "直系主管", fieldType: "文本" },
                    { value: "部门id", fieldName: "部门id", fieldType: "文本" },
                    { value: "工号", fieldName: "工号", fieldType: "文本" },
                    { value: "主部门id", fieldName: "主部门id", fieldType: "文本" },
                    { value: "部门", fieldName: "部门", fieldType: "文本" },
                    { value: "手机号", fieldName: "手机号", fieldType: "文本" }
                  ]}
                  placeholder=""
                />
              </div>

              <div className="text-xs text-gray-500">
                注意：进行绑定的字段需要在智能人事进行授权。
                <button className="text-blue-500 hover:text-blue-600 ml-1">
                  查看授权方式
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
              <button 
                onClick={() => setShowCustomFieldDialog(false)}
                className="px-6 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm"
              >
                取消
              </button>
              <button 
                onClick={() => {
                  setShowCustomFieldDialog(false);
                  markAsChanged();
                }}
                className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
              >
                保存
              </button>
            </div>
          </div>
        </>
      )}
      
      {/* 选择人员与角色弹窗 */}
      <PersonRoleSelector
        isOpen={showPersonRoleDialog}
        onClose={() => setShowPersonRoleDialog(false)}
        onConfirm={(items) => {
          setSelectedPersonRoles(items);
          setShowPersonRoleDialog(false);
          markAsChanged();
        }}
        title="选择"
        allowSelectDepartment={true}
        compactLayout={true}
        initialSelected={selectedPersonRoles}
      />

      {/* 成功通知弹窗 */}
      {showSuccessDialog && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.14)] flex items-start justify-center z-[1020]" style={{ paddingTop: '215px' }}>
          <div className="bg-white rounded-lg shadow-xl w-[400px]">
            <div className="p-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full border-2 border-green-500 flex items-center justify-center">
                  <svg width="12" height="9" viewBox="0 0 12 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 4.5L4.5 8L11 1" stroke="#52c41a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-normal text-gray-900 mb-2">温馨提示</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    假期新增成功，额度发放中，可能需要点时间，发放完成后将通过工作通知进行告知。
                  </p>
                </div>
              </div>
            </div>
            <div className="px-6 pb-4 flex justify-end">
              <button
                onClick={() => setShowSuccessDialog(false)}
                className="px-6 py-2 bg-[#1890FF] hover:bg-[#40a9ff] text-white rounded text-sm transition-colors"
                style={{ minWidth: "88px" }}
              >
                知道了
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 错误弹窗 */}
      {showErrorDialog && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.14)] flex items-start justify-center z-[1020]" style={{ paddingTop: '215px' }}>
          <div className="bg-white rounded-lg shadow-xl w-[400px]">
            <div className="p-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full border-2 border-red-500 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2 2L10 10M10 2L2 10" stroke="#ff4d4f" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-normal text-gray-900 mb-2">出现错误</h3>
                  <p className="text-sm text-gray-600">
                    {errorMessage}
                  </p>
                </div>
              </div>
            </div>
            <div className="px-6 pb-4 flex justify-end">
              <button
                onClick={() => setShowErrorDialog(false)}
                className="px-6 py-2 bg-[#1890FF] hover:bg-[#40a9ff] text-white rounded text-sm transition-colors"
                style={{ minWidth: "88px" }}
              >
                知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
