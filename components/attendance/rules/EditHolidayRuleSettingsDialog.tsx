import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Input } from '../../ui/input';
import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner@2.0.3';
import { InfoTooltip } from '../../ui/info-tooltip';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from '../../schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal, SelectedPerson } from '../../schedule-enhanced/PersonSelectorModal';
import { HolidayNameCounter } from './HolidayNameCounter';
import { HolidayAttendanceGroupTags } from './HolidayAttendanceGroupTags';
import { HolidaySelectChevron } from './HolidayRuleTypeSelect';
import {
  HOLIDAY_MODAL_PADDING,
  HOLIDAY_FOOTER_GAP,
  HOLIDAY_SELECT_WIDTH,
  HOLIDAY_RULE_SETTINGS_MODAL_WIDTH,
  HOLIDAY_RULE_SETTINGS_MODAL_HEIGHT,
  HOLIDAY_RULE_SETTINGS_SCOPE_ONLY_HEIGHT,
  HOLIDAY_RULE_SETTINGS_SCOPE_SECOND_WIDTH,
  HOLIDAY_RULE_NAME_MAX_LENGTH,
  HOLIDAY_PRIMARY_BUTTON_BG,
  HOLIDAY_PRIMARY_BUTTON_BG_HOVER,
  holidayRequiredLabelStyle,
  holidayActionButtonStyle,
  holidayPrimaryButtonStyle,
  holidayRuleSettingsNameInputStyle,
  holidayRuleSettingsNameInputDisabledStyle,
  holidayRuleSettingsSelectStyle,
  holidaySelectFieldStyle,
} from './holidayDialogFormConfig';
import type { HolidayRuleScopeSettings } from './holidayRuleScopeUtils';

interface EditHolidayRuleSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rule?: {
    name: string;
    scope: string;
    manager: string;
  };
  /** 预置国家/地区规则：复用本弹窗，规则名称只读，仅可改应用范围 */
  scopeOnly?: boolean;
  initialScopeSettings?: HolidayRuleScopeSettings;
  onSave?: (data: {
    ruleName: string;
    managers: { id: string; name: string }[];
    scopeType: '考勤组' | '负责人';
    attendanceGroups: { id: string; name: string }[];
  }) => void;
}

export function EditHolidayRuleSettingsDialog({
  open,
  onOpenChange,
  rule,
  scopeOnly = false,
  initialScopeSettings,
  onSave,
}: EditHolidayRuleSettingsDialogProps) {
  const [ruleName, setRuleName] = useState('');
  const [selectedScope, setSelectedScope] = useState('考勤组');
  const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);
  const scopeSelectRef = useRef<HTMLDivElement>(null);
  
  // 考勤组选择相关状态
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  
  // 负责人选择相关状态
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [selectedPersons, setSelectedPersons] = useState<SelectedPerson[]>([
    { id: '11', name: '孙苑馨', avatar: '苑馨', avatarColor: '#1890FF' }
  ]);

  const formInitializedRef = useRef(false);

  // 仅在弹窗打开时初始化一次，避免父级 initialScopeSettings 引用变化清空已选考勤组
  useEffect(() => {
    if (!open) {
      formInitializedRef.current = false;
      return;
    }
    if (formInitializedRef.current) return;
    formInitializedRef.current = true;

    if (rule) {
      setRuleName(rule.name);
    }
    if (initialScopeSettings) {
      setSelectedScope(initialScopeSettings.scopeType);
      setSelectedAttendanceGroups(
        initialScopeSettings.attendanceGroups.map((group) => ({ ...group }))
      );
      setSelectedPersons(
        initialScopeSettings.managers.map((manager) => ({
          id: manager.id,
          name: manager.name,
          avatar: manager.name.slice(0, 2),
          avatarColor: '#1890FF',
        }))
      );
    }
  }, [open, rule, initialScopeSettings]);

  const modalHeight = scopeOnly
    ? HOLIDAY_RULE_SETTINGS_SCOPE_ONLY_HEIGHT
    : HOLIDAY_RULE_SETTINGS_MODAL_HEIGHT;

  // 点击外部关闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (scopeSelectRef.current && !scopeSelectRef.current.contains(event.target as Node)) {
        setScopeDropdownOpen(false);
      }
    };

    if (scopeDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [scopeDropdownOpen]);

  // 渲染负责人标签（复用补卡规则的样式）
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

  const handleSave = () => {
    if (!scopeOnly && !ruleName.trim()) {
      toast.error('请输入规则名称');
      return;
    }
    toast.success('修改成功');
    onOpenChange(false);
    if (onSave) {
      onSave({
        ruleName: scopeOnly ? (rule?.name ?? '') : ruleName,
        managers: selectedPersons.map((person) => ({ id: person.id, name: person.name })),
        scopeType: selectedScope as '考勤组' | '负责人',
        attendanceGroups: selectedAttendanceGroups.map((group) => ({
          id: group.id,
          name: group.name,
        })),
      });
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="p-0 gap-0 [&>button]:hidden flex flex-col overflow-hidden"
          overlayClassName="!z-[10001]"
          style={{
            width: HOLIDAY_RULE_SETTINGS_MODAL_WIDTH,
            maxWidth: HOLIDAY_RULE_SETTINGS_MODAL_WIDTH,
            height: modalHeight,
            maxHeight: modalHeight,
            zIndex: 10002,
          }}
          aria-describedby="edit-holiday-rule-settings-description"
        >
          <DialogTitle className="sr-only">编辑节假日/休息日规则</DialogTitle>
          <DialogDescription className="sr-only" id="edit-holiday-rule-settings-description">
            编辑节假日/休息日规则的基本信息和应用范围
          </DialogDescription>

          <div className="flex flex-col h-full bg-white box-border" style={{ padding: HOLIDAY_MODAL_PADDING }}>
            <div className="flex items-center justify-between flex-shrink-0" style={{ marginBottom: '20px' }}>
              <h2 className="font-bold" style={{ fontSize: '16px', color: '#333333' }}>
                编辑节假日/休息日规则
              </h2>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="p-1 hover:bg-gray-100 rounded-md transition-colors"
              >
                <X className="w-5 h-5" style={{ color: '#999999' }} />
              </button>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={holidayRequiredLabelStyle}>
                <span style={{ color: '#FF0000' }}>*</span>
                <span>规则名称</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Input
                  placeholder="请输入"
                  value={ruleName}
                  readOnly={scopeOnly}
                  onChange={(e) => {
                    if (!scopeOnly) setRuleName(e.target.value);
                  }}
                  maxLength={HOLIDAY_RULE_NAME_MAX_LENGTH}
                  style={
                    scopeOnly
                      ? holidayRuleSettingsNameInputDisabledStyle
                      : holidayRuleSettingsNameInputStyle
                  }
                  className={
                    scopeOnly
                      ? 'cursor-not-allowed !bg-[#F5F5F5] opacity-100 focus-visible:ring-0'
                      : 'focus:outline-none focus:ring-2 focus:ring-blue-500'
                  }
                />
                <HolidayNameCounter length={ruleName.length} maxLength={HOLIDAY_RULE_NAME_MAX_LENGTH} />
              </div>
            </div>

            {/* 应用范围 */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
                应用范围
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {/* 考勤组/负责人选择器 */}
                <div ref={scopeSelectRef} style={{ width: HOLIDAY_SELECT_WIDTH, position: 'relative' }}>
                <div
                  onClick={() => setScopeDropdownOpen(!scopeDropdownOpen)}
                  style={{
                    ...holidaySelectFieldStyle,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{selectedScope}</span>
                  <HolidaySelectChevron />
                </div>
                  {scopeDropdownOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        zIndex: 1050,
                        width: '100%',
                        marginTop: '4px',
                        backgroundColor: '#FFFFFF',
                        boxShadow: '0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 9px 28px 8px rgba(0, 0, 0, 0.05)',
                        borderRadius: '2px',
                        padding: '4px 0'
                      }}
                    >
                      {['考勤组', '负责人'].map((option) => (
                        <div
                          key={option}
                          onClick={() => {
                            setSelectedScope(option);
                            setScopeDropdownOpen(false);
                          }}
                          style={{
                            padding: '5px 12px',
                            fontSize: '14px',
                            color: '#000000',
                            cursor: 'pointer',
                            backgroundColor: selectedScope === option ? '#F5F5F5' : 'transparent'
                          }}
                          onMouseEnter={(e) => {
                            if (selectedScope !== option) {
                              e.currentTarget.style.backgroundColor = '#F5F5F5';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (selectedScope !== option) {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }
                          }}
                        >
                          {option}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 选中的考勤组或负责人显示 */}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    if (selectedScope === '考勤组') {
                      setShowAttendanceGroupSelector(true);
                    }
                  }}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                  }}
                  style={{
                    ...holidayRuleSettingsSelectStyle,
                    width: HOLIDAY_RULE_SETTINGS_SCOPE_SECOND_WIDTH,
                    flex: 1,
                    cursor: selectedScope === '考勤组' ? 'pointer' : 'default',
                  }}
                >
                  <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                    {selectedScope === '考勤组' ? (
                      selectedAttendanceGroups.length > 0 ? (
                        <HolidayAttendanceGroupTags groups={selectedAttendanceGroups} />
                      ) : (
                        <span style={{ color: 'rgba(0, 0, 0, 0.25)' }}>请选择</span>
                      )
                    ) : (
                      <span style={{ color: 'rgba(0, 0, 0, 0.25)' }}>全公司</span>
                    )}
                  </span>
                  <HolidaySelectChevron />
                </div>
              </div>
            </div>

            {!scopeOnly && (
              <div>
                <label style={holidayRequiredLabelStyle}>
                  <span style={{ color: '#FF0000' }}>*</span>
                  <span>负责人</span>
                  <InfoTooltip content="负责人可以删除修改规则并设置应用范围，默认为规则的创建者，也可以添加其他的管理者协同管理" />
                </label>
                <div
                  onClick={() => setShowPersonSelector(true)}
                  style={{ ...holidayRuleSettingsSelectStyle, width: '100%' }}
                >
                  <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                    {renderPersonTags()}
                  </span>
                  <HolidaySelectChevron />
                </div>
              </div>
            )}

            <div
              className="flex items-center justify-end gap-3 flex-shrink-0"
              style={
                scopeOnly
                  ? { marginTop: HOLIDAY_FOOTER_GAP }
                  : { marginTop: 'auto', paddingTop: HOLIDAY_FOOTER_GAP }
              }
            >
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
                style={{ ...holidayActionButtonStyle }}
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="text-white transition-colors"
                style={{ ...holidayPrimaryButtonStyle }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = HOLIDAY_PRIMARY_BUTTON_BG_HOVER;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = HOLIDAY_PRIMARY_BUTTON_BG;
                }}
              >
                修改
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 考勤组选择器 */}
      <AttendanceGroupSelector
        isOpen={showAttendanceGroupSelector}
        onClose={() => setShowAttendanceGroupSelector(false)}
        onConfirm={(groups) => {
          setSelectedAttendanceGroups(groups);
          setShowAttendanceGroupSelector(false);
        }}
        initialSelected={selectedAttendanceGroups}
      />

      {/* 负责人选择器 */}
      <PersonSelectorModal
        isOpen={showPersonSelector}
        onClose={() => setShowPersonSelector(false)}
        selectedPersons={selectedPersons}
        onConfirm={setSelectedPersons}
        multiple={true}
      />
    </>
  );
}