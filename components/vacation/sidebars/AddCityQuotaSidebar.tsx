import { X, Plus, Minus } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { SecondarySheet } from "../shared/SecondarySheet";
import { CustomSelect } from "../shared/CustomSelect";

const WORK_CITY_FIELD_OPTIONS = [
  { value: "办公地点-选项", fieldName: "办公地点", fieldType: "选项" },
] as const;

const DEFAULT_WORK_CITY_FIELD = "办公地点-选项";

interface CityQuotaRule {
  id: number;
  ruleName: string;
  leaveType: string;
  cities: string[];
  quotas: string[];
  conditions: string[];
}

interface AddCityQuotaSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<CityQuotaRule>) => void;
  editingRule: CityQuotaRule | null;
}

export function AddCityQuotaSidebar({
  isOpen,
  onClose,
  onSave,
  editingRule,
}: AddCityQuotaSidebarProps) {
  const [ruleName, setRuleName] = useState("");
  const [leaveType, setLeaveType] = useState("普通假期");
  const [cityQuotaPairs, setCityQuotaPairs] = useState<
    Array<{ cities: string[]; quota: string; condition: string }>
  >([{ cities: [], quota: "5", condition: "3" }]);
  const [hasChanges, setHasChanges] = useState(false);
  const [ruleNameTouched, setRuleNameTouched] = useState(false);
  const [showCustomFieldDialog, setShowCustomFieldDialog] = useState(false);
  const [rosterCityField, setRosterCityField] = useState("办公地点");
  const [workCityField, setWorkCityField] = useState(DEFAULT_WORK_CITY_FIELD);

  // 警告弹窗状态
  const [showWarningDialog, setShowWarningDialog] = useState(false);
  const [showSaveConfirmDialog, setShowSaveConfirmDialog] = useState(false);
  
  // 城市选择相关state
  const [cityDropdownOpenIndex, setCityDropdownOpenIndex] = useState<number | null>(null);
  const [cityDropdownPosition, setCityDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const [cityHoveredIndex, setCityHoveredIndex] = useState<number | null>(null);
  const cityInputRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const cityDropdownRef = useRef<HTMLDivElement>(null);
  const [cityTouchedIndexes, setCityTouchedIndexes] = useState<Set<number>>(new Set());
  
  // 删除确认弹窗相关state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetIndex, setDeleteTargetIndex] = useState<number | null>(null);
  const [deleteConfirmPosition, setDeleteConfirmPosition] = useState({ top: 0, left: 0 });
  const deleteButtonRefs = useRef<{ [key: number]: HTMLButtonElement | null }>({});
  const deleteConfirmRef = useRef<HTMLDivElement>(null);

  // 城市选项数据
  const cityOptions = ["苏州", "无锡", "泰州", "遂宁", "中山", "北京", "创意产业园(苏州)"];

  const openCustomFieldDialog = () => {
    const match = WORK_CITY_FIELD_OPTIONS.find((o) => o.fieldName === rosterCityField);
    setWorkCityField(match?.value ?? DEFAULT_WORK_CITY_FIELD);
    setShowCustomFieldDialog(true);
  };

  const confirmSaveCustomField = () => {
    const selected = WORK_CITY_FIELD_OPTIONS.find((opt) => opt.value === workCityField);
    if (selected) {
      setRosterCityField(selected.fieldName);
    }
    setShowSaveConfirmDialog(false);
    setShowCustomFieldDialog(false);
    toast.success("保存成功", { duration: 3000 });
  };

  useEffect(() => {
    if (editingRule) {
      setRuleName(editingRule.ruleName);
      setLeaveType(editingRule.leaveType);
      const pairs = editingRule.cities.map((city, idx) => ({
        cities: city ? [city] : [],
        quota: editingRule.quotas[idx] || "5",
        condition: editingRule.conditions[idx] || "",
      }));
      setCityQuotaPairs(pairs);
    } else {
      setRuleName("");
      setLeaveType("普通假期");
      setCityQuotaPairs([{ cities: [], quota: "5", condition: "3" }]);
    }
    setHasChanges(false);
    setCityTouchedIndexes(new Set());
  }, [editingRule, isOpen]);

  const handleAddPair = () => {
    // 在数组最前面添加新数据（表格第一行）
    setCityQuotaPairs([{ cities: [], quota: "5", condition: "3" }, ...cityQuotaPairs]);
    setHasChanges(true);
  };

  const handleRemovePair = (index: number) => {
    if (cityQuotaPairs.length > 1) {
      setCityQuotaPairs(cityQuotaPairs.filter((_, i) => i !== index));
      setHasChanges(true);
    }
  };

  const handlePairChange = (
    index: number,
    field: "quota" | "condition",
    value: string
  ) => {
    const newPairs = [...cityQuotaPairs];
    newPairs[index][field] = value;
    setCityQuotaPairs(newPairs);
    setHasChanges(true);
  };

  const handleSave = () => {
    const cities = cityQuotaPairs.map((p) => p.cities.join(','));
    const quotas = cityQuotaPairs.map((p) => p.quota);
    const conditions = cityQuotaPairs.map((p) => p.condition || "-");

    onSave({
      ruleName,
      leaveType,
      cities,
      quotas,
      conditions,
    });
    setHasChanges(false);
    onClose();
  };

  // 计算城市下拉框位置
  const calculateCityDropdownPosition = (index: number) => {
    const inputElement = cityInputRefs.current[index];
    if (inputElement) {
      const rect = inputElement.getBoundingClientRect();
      setCityDropdownPosition({
        top: rect.bottom,
        left: rect.left,
        width: rect.width,
      });
    }
  };

  // 处理城市选择
  const handleCitySelect = (pairIndex: number, city: string) => {
    const newPairs = [...cityQuotaPairs];
    const currentCities = newPairs[pairIndex].cities;
    
    if (currentCities.includes(city)) {
      // 如果已选择，则取消选择
      newPairs[pairIndex].cities = currentCities.filter(c => c !== city);
    } else {
      // 如果未选择，则添加
      newPairs[pairIndex].cities = [...currentCities, city];
    }
    
    setCityQuotaPairs(newPairs);
    setHasChanges(true);
  };

  // 移除城市标签
  const handleRemoveCityTag = (pairIndex: number, city: string) => {
    const newPairs = [...cityQuotaPairs];
    newPairs[pairIndex].cities = newPairs[pairIndex].cities.filter(c => c !== city);
    setCityQuotaPairs(newPairs);
    setHasChanges(true);
  };

  // 标记城市输入框为已触碰
  const markCityTouched = (index: number) => {
    const newTouched = new Set(cityTouchedIndexes);
    newTouched.add(index);
    setCityTouchedIndexes(newTouched);
  };

  // 点击外部关闭城市下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const clickedInsideInput = Object.values(cityInputRefs.current).some(
        ref => ref && ref.contains(event.target as Node)
      );
      
      if (
        !clickedInsideInput &&
        cityDropdownRef.current &&
        !cityDropdownRef.current.contains(event.target as Node)
      ) {
        if (cityDropdownOpenIndex !== null) {
          markCityTouched(cityDropdownOpenIndex);
        }
        setCityDropdownOpenIndex(null);
      }
    };

    if (cityDropdownOpenIndex !== null) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [cityDropdownOpenIndex]);

  // 点击外部关闭删除确认浮窗
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const clickedInsideButton = Object.values(deleteButtonRefs.current).some(
        ref => ref && ref.contains(event.target as Node)
      );
      
      if (
        !clickedInsideButton &&
        deleteConfirmRef.current &&
        !deleteConfirmRef.current.contains(event.target as Node)
      ) {
        setShowDeleteConfirm(false);
      }
    };

    if (showDeleteConfirm) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDeleteConfirm]);

  return (
    <>
      <SecondarySheet
        open={isOpen}
        onOpenChange={onClose}
        title={editingRule ? "编辑城市配额规则" : "新增城市配额规则"}
        showConfirmOnClose={true}
        hasChanges={hasChanges}
        onConfirm={handleSave}
        confirmText="确定"
        variant="standard-two"
      >
        <div className="space-y-6">
          {/* 规则名称 */}
          <div>
            <label className="block text-gray-900 mb-2 text-sm font-bold">
              规则名称
            </label>
            <input
              type="text"
              value={ruleName}
              onChange={(e) => { setRuleName(e.target.value); setHasChanges(true); }}
              placeholder=""
              className={`w-full border rounded px-3 py-2 text-sm focus:outline-none ${
                ruleNameTouched && !ruleName
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-gray-300 focus:border-blue-500'
              }`}
              onBlur={() => setRuleNameTouched(true)}
            />
            {ruleNameTouched && !ruleName && (
              <p className="text-red-500 text-xs mt-1">请输入城市规则名称</p>
            )}
          </div>

          {/* 适用假期类型 */}
          <div>
            <label className="block text-gray-900 mb-2 text-sm font-bold">
              适用假期类型
            </label>
            <select
              value={leaveType}
              onChange={(e) => { setLeaveType(e.target.value); setHasChanges(true); }}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 bg-white"
            >
              <option>普通假期</option>
              <option>育儿假</option>
            </select>
          </div>

          {/* 匹配花名册城市字段 */}
          <div>
            <label className="block text-gray-900 mb-2 text-sm font-bold">
              匹配花名册城市字段
            </label>
            <div className="space-y-2">
              <select
                value={rosterCityField}
                disabled
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-gray-100 text-gray-500 cursor-not-allowed"
              >
                <option>办公地点</option>
              </select>
              <button
                type="button"
                onClick={openCustomFieldDialog}
                className="text-blue-500 hover:text-blue-700 text-sm transition-colors"
              >
                配置自定义字段
              </button>
            </div>
          </div>

          {/* 城市和额度配置 */}
          <div className="space-y-4">
            <label className="text-gray-900 text-sm block mb-2 font-bold">
              配额设置
            </label>

            {/* 表格 */}
            <div className="border border-gray-200 rounded overflow-hidden">
              {/* 表头 */}
              <div className={`grid bg-gray-50 border-b border-gray-200 ${leaveType === '育儿假' ? 'grid-cols-[1fr_1.3fr_1fr_70px]' : 'grid-cols-[1fr_1.5fr_70px]'}`}>
                <div className="px-3 py-2.5 text-gray-700 text-xs border-r border-gray-200 whitespace-nowrap flex items-center">城市</div>
                <div className="px-3 py-2.5 text-gray-700 text-xs border-r border-gray-200 whitespace-nowrap flex items-center">额度配置（固定额度）</div>
                {leaveType === '育儿假' && (
                  <div className="px-3 py-2.5 text-gray-700 text-xs border-r border-gray-200 whitespace-nowrap flex items-center">配额条件(子女年龄&lt;)</div>
                )}
                <div className="px-3 py-2.5 text-gray-700 text-xs flex items-center justify-center">操作</div>
              </div>

              {/* 动态添加的城市行 */}
              {cityQuotaPairs.slice(1).map((pair, index) => {
                const actualIndex = index + 1;
                const isTouched = cityTouchedIndexes.has(actualIndex);
                const hasError = isTouched && pair.cities.length === 0;
                
                return (
                  <div
                    key={actualIndex}
                    className={`grid border-b border-gray-200 bg-white ${leaveType === '育儿假' ? 'grid-cols-[1fr_1.3fr_1fr_70px]' : 'grid-cols-[1fr_1.5fr_70px]'}`}
                  >
                    <div className="px-3 py-2.5 border-r border-gray-200">
                      <div className="space-y-1">
                        <div
                          ref={el => cityInputRefs.current[actualIndex] = el}
                          onClick={() => {
                            setCityDropdownOpenIndex(actualIndex);
                            calculateCityDropdownPosition(actualIndex);
                          }}
                          className={`min-h-[28px] border ${hasError ? 'border-red-500' : 'border-gray-300'} rounded px-2 py-1 cursor-pointer flex flex-wrap gap-1 items-center`}
                        >
                          {pair.cities.length === 0 ? (
                            <span className="text-gray-400 text-xs">请选择城市</span>
                          ) : (
                            pair.cities.map((city, cityIdx) => (
                              <div
                                key={cityIdx}
                                className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 rounded px-2 py-0.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="text-xs text-gray-900">{city}</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveCityTag(actualIndex, city);
                                  }}
                                  className="text-gray-500 hover:text-gray-700"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                        {hasError && (
                          <p className="text-red-500 text-xs">请选择城市</p>
                        )}
                      </div>
                    </div>
                    <div className="px-3 py-2.5 flex items-center gap-2 border-r border-gray-200">
                      <input
                        type="number"
                        value={pair.quota}
                        min="0"
                        step="1"
                        onChange={(e) => handlePairChange(actualIndex, "quota", e.target.value)}
                        className="w-16 border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
                      />
                      <span className="text-gray-700 text-xs whitespace-nowrap">天</span>
                    </div>
                    {leaveType === '育儿假' && (
                      <div className="px-3 py-2.5 flex items-center gap-2 border-r border-gray-200">
                        <input
                          type="number"
                          value={pair.condition}
                          min="0"
                          step="1"
                          onChange={(e) => handlePairChange(actualIndex, "condition", e.target.value)}
                          className="w-16 border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
                        />
                        <span className="text-gray-700 text-xs whitespace-nowrap">岁</span>
                      </div>
                    )}
                    <div className="px-3 py-2.5 flex items-center justify-center">
                      <button
                        ref={el => deleteButtonRefs.current[actualIndex] = el}
                        onClick={() => {
                          setDeleteTargetIndex(actualIndex);
                          setShowDeleteConfirm(true);
                          const buttonEl = deleteButtonRefs.current[actualIndex];
                          if (buttonEl) {
                            const rect = buttonEl.getBoundingClientRect();
                            // 浮窗右对齐：浮窗右边缘 = 按钮右边缘
                            setDeleteConfirmPosition({
                              top: rect.top,
                              left: rect.right - 210, // 210是浮窗宽度
                            });
                          }
                        }}
                        className="text-blue-500 hover:text-blue-700 text-xs transition-colors"
                      >
                        移除
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* 固定行：其他城市 */}
              <div className={`grid border-b border-gray-200 bg-white ${leaveType === '育儿假' ? 'grid-cols-[1fr_1.3fr_1fr_70px]' : 'grid-cols-[1fr_1.5fr_70px]'}`}>
                <div className="px-3 py-2.5 border-r border-gray-200">
                  <span className="text-gray-400 text-xs">其他城市</span>
                </div>
                <div className="px-3 py-2.5 flex items-center gap-2 border-r border-gray-200">
                  <input
                    type="number"
                    value={cityQuotaPairs[0]?.quota || '5'}
                    min="0"
                    step="1"
                    onChange={(e) => handlePairChange(0, "quota", e.target.value)}
                    className="w-16 border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-gray-700 text-xs whitespace-nowrap">天</span>
                </div>
                {leaveType === '育儿假' && (
                  <div className="px-3 py-2.5 flex items-center gap-2 border-r border-gray-200">
                    <input
                      type="number"
                      value={cityQuotaPairs[0]?.condition || ''}
                      min="0"
                      step="1"
                      onChange={(e) => handlePairChange(0, "condition", e.target.value)}
                      className="w-16 border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
                    />
                    <span className="text-gray-700 text-xs whitespace-nowrap">岁</span>
                  </div>
                )}
                <div className="px-3 py-2.5 flex items-center justify-center">
                  <button
                    disabled
                    className="text-gray-300 text-xs cursor-not-allowed"
                  >
                    移除
                  </button>
                </div>
              </div>
            </div>

            {/* 新增城市按钮 */}
            <button
              onClick={handleAddPair}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm transition-colors"
            >
              新增城市
            </button>
          </div>
        </div>
      </SecondarySheet>

      {/* 配置自定义字段对话框（对齐 ant-modal：600×360，header 55 / body 252 / footer 53） */}
      {showCustomFieldDialog && (
        <>
          <div
            className="fixed inset-0 z-[200]"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
            onClick={() => setShowCustomFieldDialog(false)}
            aria-hidden
          />
          <div
            className="fixed left-1/2 z-[201] flex flex-col -translate-x-1/2 bg-white rounded-lg overflow-hidden"
            style={{
              top: "225px",
              width: "600px",
              height: "360px",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            }}
            role="dialog"
            aria-modal
            aria-labelledby="city-custom-field-dialog-title"
          >
            {/* ant-modal-header：55px，padding 16px 24px */}
            <div
              className="flex shrink-0 items-center justify-between border-b border-[#F0F0F0] bg-white"
              style={{ height: "55px", padding: "16px 24px" }}
            >
              <h3
                id="city-custom-field-dialog-title"
                className="text-base font-medium text-[rgba(0,0,0,0.88)] leading-6 m-0"
              >
                配置自定义字段
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomFieldDialog(false)}
                className="flex h-[22px] w-[22px] items-center justify-center rounded text-[rgba(0,0,0,0.45)] hover:bg-[rgba(0,0,0,0.06)] transition-colors"
                aria-label="关闭"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {/* ant-modal-body：252px，padding 24px */}
            <div
              className="flex shrink-0 flex-col"
              style={{ height: "252px", padding: "24px" }}
            >
              <div className="flex items-start gap-2 rounded border border-[#FFE58F] bg-[#FFFBE6] px-3 py-2">
                <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 20 20" aria-hidden>
                  <circle cx="10" cy="10" r="8" fill="#FAAD14" />
                  <text
                    x="10"
                    y="14.5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="white"
                    textAnchor="middle"
                    fontFamily="serif"
                  >
                    i
                  </text>
                </svg>
                <p className="m-0 text-sm leading-5 text-[rgba(0,0,0,0.88)]">
                  &quot;工作城市&quot;字段用于系统根据各城市的假期政策分配相应的假期额度。
                  <br />
                  该字段来源于花名册，管理员可在花名册的&quot;基础信息&quot;或&quot;工作信息&quot;
                  <br />
                  中选择对应字段，并与假期工作城市维护进行对照。建议优先使用&quot;基础信息&quot;
                  <br />
                  中的&quot;办公地点&quot;字段。
                </p>
              </div>

              <div className="mt-6 flex justify-center">
                <div className="space-y-4 w-fit">
                  <div className="flex items-center">
                    <label className="w-[84px] shrink-0 pr-3 text-right text-sm text-[rgba(0,0,0,0.88)]">
                      工作地点
                    </label>
                    <span className="text-sm text-[rgba(0,0,0,0.45)]">对应花名册工作信息字段</span>
                  </div>
                  <div className="flex items-center">
                    <label className="w-[84px] shrink-0 pr-3 text-right text-sm text-[rgba(0,0,0,0.88)]">
                      <span className="text-[#FF4D4F]">*</span>
                      <span className="ml-1">工作城市</span>
                    </label>
                    <CustomSelect
                      value={workCityField}
                      onChange={setWorkCityField}
                      options={[...WORK_CITY_FIELD_OPTIONS]}
                      width={240}
                      dropdownZIndex={10001}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ant-modal-footer：53px，padding 10px 16px */}
            <div
              className="flex shrink-0 items-center justify-end gap-2 border-t border-[#F0F0F0] bg-white"
              style={{ height: "53px", padding: "10px 16px" }}
            >
              <button
                type="button"
                onClick={() => setShowCustomFieldDialog(false)}
                className="h-8 min-w-[60px] rounded border border-[#D9D9D9] bg-white px-[15px] text-sm text-[rgba(0,0,0,0.88)] shadow-[0_2px_0_rgba(0,0,0,0.02)] hover:border-[#4096FF] hover:text-[#4096FF] transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => setShowSaveConfirmDialog(true)}
                className="h-8 min-w-[60px] rounded border border-[#1890FF] bg-[#1890FF] px-[15px] text-sm text-white shadow-[0_2px_0_rgba(5,145,255,0.1)] hover:bg-[#4096FF] hover:border-[#4096FF] transition-colors"
              >
                保存
              </button>
            </div>
          </div>
        </>
      )}

      {/* 城市选择下拉浮窗 */}
      {cityDropdownOpenIndex !== null && createPortal(
        <div
          ref={cityDropdownRef}
          className="fixed bg-white border border-gray-200 rounded shadow-lg overflow-y-auto"
          style={{ 
            top: `${cityDropdownPosition.top}px`,
            left: `${cityDropdownPosition.left}px`,
            width: `${cityDropdownPosition.width}px`,
            maxHeight: "200px",
            zIndex: 9999
          }}
        >
          {cityOptions.map((option, index) => {
            const isSelected = cityQuotaPairs[cityDropdownOpenIndex]?.cities.includes(option);
            const isHovered = cityHoveredIndex === index;

            return (
              <div
                key={index}
                onClick={() => handleCitySelect(cityDropdownOpenIndex, option)}
                onMouseEnter={() => setCityHoveredIndex(index)}
                onMouseLeave={() => setCityHoveredIndex(null)}
                className="cursor-pointer transition-colors"
                style={{
                  height: "36px",
                  padding: "8px 12px",
                  backgroundColor: isSelected ? "#F0F7FF" : isHovered ? "#F0F7FF" : "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <span style={{ color: "#000000", fontSize: "14px", fontWeight: 400 }}>
                  {option}
                </span>
              </div>
            );
          })}
        </div>,
        document.body
      )}

      {/* 保存自定义字段确认弹窗 */}
      {showSaveConfirmDialog && (
        <>
          <div
            className="fixed inset-0 z-[210]"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
            onClick={() => setShowSaveConfirmDialog(false)}
            aria-hidden
          />
          <div
            className="fixed left-1/2 z-[211] -translate-x-1/2 rounded-lg bg-white shadow-xl"
            style={{ top: "225px", width: "416px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}
            role="alertdialog"
            aria-modal
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div style={{ padding: "32px 32px 24px" }}>
              <div className="flex items-start gap-4">
                <svg className="h-[22px] w-[22px] shrink-0" viewBox="0 0 22 22" aria-hidden>
                  <circle cx="11" cy="11" r="10" fill="none" stroke="#FF4D4F" strokeWidth="1.5" />
                  <text
                    x="11"
                    y="15.5"
                    fontSize="14"
                    fontWeight="bold"
                    fill="#FF4D4F"
                    textAnchor="middle"
                    fontFamily="Arial, sans-serif"
                  >
                    !
                  </text>
                </svg>
                <p
                  className="m-0 flex-1 text-sm leading-[22px]"
                  style={{ color: "#FF4D4F" }}
                >
                  修改城市对应字段将影响所有的城市配额规则，
                  <br />
                  可能相关假期余额重算，员工发放额度变化，
                  <br />
                  请确认是否修改？
                </p>
              </div>
              <div className="mt-6 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSaveConfirmDialog(false)}
                  className="h-8 min-w-[60px] rounded border border-[#D9D9D9] bg-white px-[15px] text-sm text-[rgba(0,0,0,0.88)] hover:border-[#4096FF] hover:text-[#4096FF] transition-colors"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={confirmSaveCustomField}
                  className="h-8 min-w-[60px] rounded border border-[#1890FF] bg-[#1890FF] px-[15px] text-sm text-white hover:bg-[#4096FF] hover:border-[#4096FF] transition-colors"
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 警告确认弹窗 */}
      {showWarningDialog && (
        <>
          {/* 背景遮罩 */}
          <div 
            className="fixed inset-0 z-[200]"
            style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)' }}
            onClick={() => setShowWarningDialog(false)}
          ></div>

          {/* 对话框 */}
          <div className="fixed left-1/2 transform -translate-x-1/2 bg-white rounded-lg z-[201]" style={{ top: '215px', width: '416px', height: '183px', boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)" }}>
            {/* 头部 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-gray-900">提示</h3>
              <button
                onClick={() => setShowWarningDialog(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* 内容 */}
            <div className="px-6 py-6 flex items-start gap-3">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" stroke="#FF4D4F" strokeWidth="1.5" fill="none"/>
                <text x="10" y="14.5" fontSize="14" fontWeight="bold" fill="#FF4D4F" textAnchor="middle" fontFamily="Arial">!</text>
              </svg>
              <p className="text-sm leading-relaxed" style={{ color: "#FF4D4F" }}>
                花名册暂无对应城市字段，请前往花名册添加字段后再进行配置
              </p>
            </div>

            {/* 底部按钮 */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowWarningDialog(false)}
                className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  setShowWarningDialog(false);
                  setShowCustomFieldDialog(false);
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm transition-colors"
                style={{ backgroundColor: '#1890FF' }}
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}
      
      {/* 删除确认弹窗 */}
      {showDeleteConfirm && createPortal(
        <>
          {/* 背景遮罩 */}
          <div 
            className="fixed inset-0 z-[200]"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.14)', pointerEvents: 'auto' }}
            onClick={() => setShowDeleteConfirm(false)}
            onPointerDown={(e) => e.stopPropagation()}
          />
          
          {/* 对话框 */}
          <div
            ref={deleteConfirmRef}
            className="fixed left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-xl z-[201]"
            style={{
              top: '215px',
              width: '416px',
              padding: '24px',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
            }}
          >
            {/* 警告图标 + 文本 */}
            <div className="flex items-start gap-3 mb-6">
              {/* 橙色圆形警告图标 */}
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" viewBox="0 0 20 20">
                <circle cx="10" cy="10" r="9" fill="#FF9800" />
                <text x="10" y="14.5" fontSize="12" fontWeight="bold" fill="white" textAnchor="middle" fontFamily="serif">i</text>
              </svg>
              
              {/* 提示文本 */}
              <p className="text-sm text-gray-900 leading-relaxed">
                确定删除{deleteTargetIndex !== null && cityQuotaPairs[deleteTargetIndex]?.cities.length > 0 
                  ? cityQuotaPairs[deleteTargetIndex].cities.join('、') 
                  : '当前城市配额'}？
              </p>
            </div>
            
            {/* 按钮组 */}
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 bg-white"
              >
                取消
              </button>
              <button
                onClick={() => {
                  if (deleteTargetIndex !== null) {
                    handleRemovePair(deleteTargetIndex);
                  }
                  setShowDeleteConfirm(false);
                  setDeleteTargetIndex(null);
                }}
                className="px-4 py-2 text-white rounded text-sm hover:opacity-90"
                style={{ backgroundColor: '#1890FF' }}
              >
                删除
              </button>
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  );
}