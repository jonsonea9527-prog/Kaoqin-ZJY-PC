import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Input } from '../../ui/input';
import { useState, useRef, useEffect, type CSSProperties } from 'react';
import { toast } from 'sonner@2.0.3';
import { InfoTooltip } from '../../ui/info-tooltip';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from '../../schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal, SelectedPerson } from '../../schedule-enhanced/PersonSelectorModal';
import { HolidayNameCounter } from './HolidayNameCounter';
import {
  HOLIDAY_RULE_NAME_MAX_LENGTH,
  holidayRuleSettingsNameInputStyle,
  isHolidayRuleNameDuplicate,
} from './holidayDialogFormConfig';
import { HolidayAttendanceGroupTags } from './HolidayAttendanceGroupTags';

const SCOPE_TYPE_OPTIONS = ['考勤组'] as const;

export interface HolidayCalendarRuleFormData {
  ruleName: string;
  selectedScope: string;
  selectedAttendanceGroups: SelectedAttendanceGroup[];
  selectedPersons: SelectedPerson[];
}

interface AddHolidayCalendarRuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 打开时预填规则名称（复制场景传入「xxx的副本」） */
  initialRuleName?: string;
  /** 列表中已有规则名称，用于新增时判重 */
  existingRuleNames?: string[];
  onSaveAndEdit?: (ruleData: HolidayCalendarRuleFormData) => void;
}

const SelectChevron = () => (
  <svg
    viewBox="64 64 896 896"
    focusable="false"
    width="1em"
    height="1em"
    fill="currentColor"
    style={{ color: 'rgba(0, 0, 0, 0.25)', flexShrink: 0 }}
  >
    <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z" />
  </svg>
);

const requiredLabelStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  fontSize: '14px',
  color: '#000000',
  marginBottom: '8px',
};

const selectFieldStyle: CSSProperties = {
  height: '32px',
  padding: '0 11px',
  backgroundColor: '#FFFFFF',
  border: '1px solid #D9D9D9',
  borderRadius: '5px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',
  fontSize: '14px',
  boxSizing: 'border-box',
};

const actionButtonStyle: CSSProperties = {
  width: '74px',
  height: '32px',
  padding: 0,
  borderRadius: '5px',
  fontSize: '14px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};

export function AddHolidayCalendarRuleDialog({
  open,
  onOpenChange,
  initialRuleName,
  existingRuleNames = [],
  onSaveAndEdit,
}: AddHolidayCalendarRuleDialogProps) {
  const [ruleName, setRuleName] = useState('');
  const [selectedScope, setSelectedScope] = useState<string>(SCOPE_TYPE_OPTIONS[0]);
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

  // 打开时重置或预填表单（复制场景预填规则名称）
  useEffect(() => {
    if (open) {
      setRuleName(initialRuleName ?? '');
      setSelectedScope(SCOPE_TYPE_OPTIONS[0]);
      setScopeDropdownOpen(false);
      setSelectedAttendanceGroups([]);
      setSelectedPersons([{ id: '11', name: '孙苑馨', avatar: '苑馨', avatarColor: '#1890FF' }]);
    }
  }, [open, initialRuleName]);

  // 点击外部关闭应用范围类型下拉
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
            +{remainingCount}个员工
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
    const trimmedRuleName = ruleName.trim();
    if (!trimmedRuleName) {
      toast.error('规则名称不能为空');
      return;
    }
    if (isHolidayRuleNameDuplicate(trimmedRuleName, existingRuleNames)) {
      toast.error('规则名称重复');
      return;
    }
    onOpenChange(false);
    if (onSaveAndEdit) {
      onSaveAndEdit({
        ruleName: trimmedRuleName,
        selectedScope,
        selectedAttendanceGroups,
        selectedPersons
      });
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent 
          className="p-0 gap-0 [&>button]:hidden flex flex-col overflow-hidden"
          style={{ width: '500px', maxWidth: '500px', height: '387px', maxHeight: '387px' }}
          aria-describedby="add-holiday-calendar-rule-description"
        >
          <DialogTitle className="sr-only">新增节假日规则</DialogTitle>
          <DialogDescription className="sr-only" id="add-holiday-calendar-rule-description">
            创建新的节假日规则并设置应用范围
          </DialogDescription>

          <div className="flex flex-col h-full bg-white box-border" style={{ padding: '24px' }}>
            <div className="flex items-center justify-between flex-shrink-0" style={{ marginBottom: '20px' }}>
            <h2 className="font-bold" style={{ fontSize: '16px', color: '#333333' }}>
              新增节假日规则
            </h2>
            <button 
              onClick={() => onOpenChange(false)} 
              className="p-1 hover:bg-gray-100 rounded-md transition-colors"
            >
              <X className="w-5 h-5" style={{ color: '#999999' }} />
            </button>
          </div>

            {/* 规则名称 */}
            <div style={{ marginBottom: '20px' }}>
              <label style={requiredLabelStyle}>
                <span style={{ color: '#FF0000' }}>*</span>
                <span>规则名称</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Input
                  placeholder="请输入"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  maxLength={HOLIDAY_RULE_NAME_MAX_LENGTH}
                  style={holidayRuleSettingsNameInputStyle}
                  className="focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <HolidayNameCounter
                  length={ruleName.length}
                  maxLength={HOLIDAY_RULE_NAME_MAX_LENGTH}
                />
              </div>
            </div>

            {/* 应用范围 */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
                应用范围
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {/* 应用范围类型（仅「考勤组」一项，保留下拉交互） */}
                <div ref={scopeSelectRef} style={{ width: '120px', position: 'relative' }}>
                  <div
                    onClick={() => setScopeDropdownOpen((open) => !open)}
                    style={{ ...selectFieldStyle, color: '#000000' }}
                  >
                    <span>{selectedScope}</span>
                    <SelectChevron />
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
                        boxShadow:
                          '0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 9px 28px 8px rgba(0, 0, 0, 0.05)',
                        borderRadius: '2px',
                        padding: '4px 0',
                      }}
                    >
                      {SCOPE_TYPE_OPTIONS.map((option) => (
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
                            backgroundColor: selectedScope === option ? '#F5F5F5' : 'transparent',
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

                {/* 选中的考勤组 */}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAttendanceGroupSelector(true);
                  }}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                  }}
                  style={{
                    ...selectFieldStyle,
                    width: '322px',
                    flex: 1,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                    {selectedAttendanceGroups.length > 0 ? (
                      <HolidayAttendanceGroupTags groups={selectedAttendanceGroups} />
                    ) : (
                      <span style={{ color: 'rgba(0, 0, 0, 0.25)' }}>请选择</span>
                    )}
                  </span>
                  <SelectChevron />
                </div>
              </div>
            </div>

            {/* 负责人 */}
            <div>
              <label style={requiredLabelStyle}>
                <span style={{ color: '#FF0000' }}>*</span>
                <span>负责人</span>
                <InfoTooltip content="负责人可以删除修改规则并设置应用范围，默认为规则的创建者，也可以添加其他的管理者协同管理" />
              </label>
              <div
                onClick={() => setShowPersonSelector(true)}
                style={{ ...selectFieldStyle, width: '100%' }}
              >
                <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                  {renderPersonTags()}
                </span>
                <SelectChevron />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 flex-shrink-0" style={{ marginTop: 'auto' }}>
              <button
                onClick={() => onOpenChange(false)}
                className="border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
                style={{ ...actionButtonStyle }}
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="text-white transition-colors hover:opacity-90"
                style={{ ...actionButtonStyle, backgroundColor: '#0089FF' }}
              >
                新增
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
