import { X } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Switch } from '../../ui/switch';
import { Checkbox } from '../../ui/checkbox';
import { useState, useEffect, useRef, useMemo } from 'react';
import { toast } from 'sonner@2.0.3';
import { createPortal } from 'react-dom';
import { InfoTooltip } from '../../ui/info-tooltip';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from '../../schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal, SelectedPerson } from '../../schedule-enhanced/PersonSelectorModal';

export interface SupplementCardRuleData {
  id?: number;
  name: string;
  content: string;
  scope: string;
  allowSupplement: boolean;
  monthlyCount: string;
  resetDay: string;
  dailyLimit: string;
  timeLimit: string;
  timeLimitType: string;
  missingCard: boolean;
  late: boolean;
  earlyLeave: boolean;
  normal: boolean;
  selectedAttendanceGroups: SelectedAttendanceGroup[];
  selectedPersons: SelectedPerson[];
}

interface AddSupplementCardRuleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBack?: () => void;
  showBackButton?: boolean;
  onSave?: (data: Omit<SupplementCardRuleData, 'id'>) => void;
  editData?: SupplementCardRuleData | null;
  isEditMode?: boolean;
}

// 带增减按钮的数字输入框组件
function NumberInputWithStepper({ value, onChange, min = 1, max = 999 }: { value: string; onChange: (val: string) => void; min?: number; max?: number }) {
  const handleIncrement = () => {
    const num = parseInt(value) || min;
    if (num < max) {
      onChange(String(num + 1));
    }
  };

  const handleDecrement = () => {
    const num = parseInt(value) || min;
    if (num > min) {
      onChange(String(num - 1));
    }
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <input
        type="text"
        value={value}
        onChange={(e) => {
          const val = e.target.value.replace(/\D/g, '');
          if (val === '' || (parseInt(val) >= min && parseInt(val) <= max)) {
            onChange(val);
          }
        }}
        style={{
          width: '60px',
          height: '32px',
          padding: '4px 22px 4px 11px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #D9D9D9',
          borderRadius: '5px',
          fontSize: '14px',
          textAlign: 'center'
        }}
        className="focus:outline-none focus:ring-2 focus:ring-blue-500"
        onClick={(e) => e.stopPropagation()}
      />
      <div style={{ position: 'absolute', right: '2px', top: '2px', display: 'flex', flexDirection: 'column', height: '28px' }}>
        <button
          onClick={handleIncrement}
          style={{
            width: '18px',
            height: '14px',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #D9D9D9'
          }}
          onMouseDown={(e) => e.preventDefault()}
        >
          <svg viewBox="0 0 12 12" width="10" height="10" fill="#666">
            <path d="M6 4l4 4H2z" />
          </svg>
        </button>
        <button
          onClick={handleDecrement}
          style={{
            width: '18px',
            height: '14px',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseDown={(e) => e.preventDefault()}
        >
          <svg viewBox="0 0 12 12" width="10" height="10" fill="#666">
            <path d="M6 8L2 4h8z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// 自定义下拉框组件
function CustomSelect({ value, onChange, options, width = '120px' }: { value: string; onChange: (val: string) => void; options: string[]; width?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={selectRef} style={{ width, position: 'relative' }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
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
          color: '#000000'
        }}
      >
        <span>{value}</span>
        <svg viewBox="64 64 896 896" focusable="false" width="1em" height="1em" fill="currentColor" style={{ color: 'rgba(0, 0, 0, 0.25)' }}>
          <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
        </svg>
      </div>
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            zIndex: 1050,
            width: '100%',
            maxHeight: '256px',
            overflowY: 'auto',
            marginTop: '4px',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 9px 28px 8px rgba(0, 0, 0, 0.05)',
            borderRadius: '2px',
            padding: '4px 0'
          }}
        >
          {options.map((option) => (
            <div
              key={option}
              onClick={() => {
                onChange(option);
                setIsOpen(false);
              }}
              style={{
                padding: '5px 12px',
                fontSize: '14px',
                color: '#000000',
                cursor: 'pointer',
                backgroundColor: value === option ? '#F5F5F5' : 'transparent'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#F5F5F5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = value === option ? '#F5F5F5' : 'transparent';
              }}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AddSupplementCardRuleSheet({ open, onOpenChange, onBack, showBackButton, onSave, editData, isEditMode }: AddSupplementCardRuleSheetProps) {
  const [ruleName, setRuleName] = useState('');
  const [allowSupplement, setAllowSupplement] = useState(true);
  const [monthlyCount, setMonthlyCount] = useState('5');
  const [resetDay, setResetDay] = useState('1日');
  const [dailyLimit, setDailyLimit] = useState('不限制');
  const [timeLimit, setTimeLimit] = useState('31');
  const [timeLimitType, setTimeLimitType] = useState('自然日');
  const [missingCard, setMissingCard] = useState(true);
  const [late, setLate] = useState(true);
  const [earlyLeave, setEarlyLeave] = useState(true);
  const [normal, setNormal] = useState(true);
  const [mounted, setMounted] = useState(false);
  
  // 应用范围相关状态
  const [selectedScope, setSelectedScope] = useState('考勤组');
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);
  const scopeSelectRef = useRef<HTMLDivElement>(null);
  
  // 负责人相关状态
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [selectedPersons, setSelectedPersons] = useState<SelectedPerson[]>([
    { id: '1', name: '赵佳宇', avatar: '赵', avatarColor: '#FFB800' }
  ]);

  // ===== Dirty Tracking - 确认弹窗状态 =====
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [initialFormData, setInitialFormData] = useState<any>(null);

  // Dirty检测
  const isDirty = useMemo(() => {
    if (!initialFormData) return false;
    
    return (
      ruleName !== initialFormData.ruleName ||
      allowSupplement !== initialFormData.allowSupplement ||
      monthlyCount !== initialFormData.monthlyCount ||
      resetDay !== initialFormData.resetDay ||
      dailyLimit !== initialFormData.dailyLimit ||
      timeLimit !== initialFormData.timeLimit ||
      timeLimitType !== initialFormData.timeLimitType ||
      missingCard !== initialFormData.missingCard ||
      late !== initialFormData.late ||
      earlyLeave !== initialFormData.earlyLeave ||
      normal !== initialFormData.normal ||
      selectedAttendanceGroups.length !== initialFormData.selectedAttendanceGroups.length ||
      selectedPersons.length !== initialFormData.selectedPersons.length
    );
  }, [
    initialFormData,
    ruleName,
    allowSupplement,
    monthlyCount,
    resetDay,
    dailyLimit,
    timeLimit,
    timeLimitType,
    missingCard,
    late,
    earlyLeave,
    normal,
    selectedAttendanceGroups,
    selectedPersons,
  ]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 添加编辑数据填充效果
  useEffect(() => {
    if (open && isEditMode && editData) {
      setRuleName(editData.name);
      setAllowSupplement(editData.allowSupplement);
      setMonthlyCount(editData.monthlyCount);
      setResetDay(editData.resetDay);
      setDailyLimit(editData.dailyLimit);
      setTimeLimit(editData.timeLimit);
      setTimeLimitType(editData.timeLimitType);
      setMissingCard(editData.missingCard);
      setLate(editData.late);
      setEarlyLeave(editData.earlyLeave);
      setNormal(editData.normal);
      setSelectedAttendanceGroups(editData.selectedAttendanceGroups);
      setSelectedPersons(editData.selectedPersons);
      
      // 保存初始数据用于dirty tracking
      setInitialFormData({
        ruleName: editData.name,
        allowSupplement: editData.allowSupplement,
        monthlyCount: editData.monthlyCount,
        resetDay: editData.resetDay,
        dailyLimit: editData.dailyLimit,
        timeLimit: editData.timeLimit,
        timeLimitType: editData.timeLimitType,
        missingCard: editData.missingCard,
        late: editData.late,
        earlyLeave: editData.earlyLeave,
        normal: editData.normal,
        selectedAttendanceGroups: editData.selectedAttendanceGroups,
        selectedPersons: editData.selectedPersons,
      });
    } else if (open && !isEditMode) {
      // 重置为默认值
      setRuleName('');
      setAllowSupplement(true);
      setMonthlyCount('5');
      setResetDay('1日');
      setDailyLimit('不限制');
      setTimeLimit('31');
      setTimeLimitType('自然日');
      setMissingCard(true);
      setLate(true);
      setEarlyLeave(true);
      setNormal(true);
      setSelectedAttendanceGroups([]);
      setSelectedPersons([{ id: '1', name: '赵佳宇', avatar: '赵', avatarColor: '#FFB800' }]);
      
      // 保存初始数据用于dirty tracking
      setInitialFormData({
        ruleName: '',
        allowSupplement: true,
        monthlyCount: '5',
        resetDay: '1日',
        dailyLimit: '不限制',
        timeLimit: '31',
        timeLimitType: '自然日',
        missingCard: true,
        late: true,
        earlyLeave: true,
        normal: true,
        selectedAttendanceGroups: [],
        selectedPersons: [{ id: '1', name: '赵佳宇', avatar: '赵', avatarColor: '#FFB800' }],
      });
    } else if (!open) {
      // 关闭时清空初始数据
      setInitialFormData(null);
    }
  }, [open, isEditMode, editData]);

  useEffect(() => {
    if (open) {
      // 禁用背景滚动
      document.body.style.overflow = 'hidden';
    } else {
      // 恢复背景滚动
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);
  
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

  // 渲染考勤组标签
  const renderAttendanceGroupTags = () => {
    const totalCount = selectedAttendanceGroups.length;
    
    // 大于5个标签时，只显示前4个 + 一个"+N个"标签
    if (totalCount > 5) {
      const displayGroups = selectedAttendanceGroups.slice(0, 4);
      const remainingCount = totalCount - 4;
      
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayGroups.map(group => (
            <div 
              key={group.id} 
              className="flex items-center rounded"
              style={{ 
                backgroundColor: '#EEEFF0',
                padding: '2px',
                fontSize: '14px',
                height: '24px',
                lineHeight: '24px',
                gap: '4px',
                flexShrink: 1,
                minWidth: 0
              }}
            >
              <svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 800.000000 800.000000" preserveAspectRatio="xMidYMid meet" style={{ flexShrink: 0 }}>
                <g transform="translate(83.058541,742.239345) scale(0.081969,-0.081969)" fill="#333333" stroke="none">
                  <path d="M3315 6580 c-461 -49 -847 -321 -1039 -731 -90 -193 -122 -355 -113 -578 6 -171 33 -288 96 -433 173 -394 507 -665 924 -748 124 -25 342 -27 472 -4 527 91 951 525 1031 1054 80 534 -195 1058 -688 1309 -208 105 -462 154 -683 131z m325 -441 c232 -58 443 -232 550 -454 69 -142 85 -212 83 -370 0 -110 -4 -143 -27 -218 -48 -161 -117 -269 -247 -390 -223 -208 -547 -275 -843 -176 -265 88 -475 309 -548 578 -17 60 -21 106 -21 216 -1 124 2 150 26 228 47 154 115 265 228 373 106 101 225 169 362 209 131 38 297 39 437 4z"/>
                  <path d="M5195 6131 c-74 -34 -125 -111 -125 -187 0 -20 19 -96 41 -168 59 -188 79 -291 86 -457 6 -154 -4 -278 -37 -430 -48 -226 -159 -468 -265 -584 -64 -69 -86 -116 -86 -180 0 -63 26 -120 72 -159 17 -15 111 -67 208 -116 270 -136 428 -248 571 -406 160 -175 279 -424 327 -687 23 -121 23 -437 0 -587 -16 -109 -13 -150 15 -205 76 -145 301 -136 378 15 43 85 64 541 35 765 -82 625 -410 1088 -1000 1410 -38 21 -71 39 -72 40 -2 1 17 36 40 78 97 168 182 436 218 681 37 254 24 543 -36 780 -48 193 -86 297 -124 340 -66 73 -163 95 -246 57z"/>
                  <path d="M3128 3730 c-631 -47 -1164 -239 -1473 -532 -160 -151 -277 -341 -326 -528 -30 -111 -33 -312 -6 -410 49 -182 176 -340 337 -419 170 -82 25 -76 1750 -76 1726 0 1612 -5 1766 75 313 162 435 513 312 894 -94 292 -344 554 -698 731 -244 123 -555 209 -895 251 -153 18 -597 26 -767 14z m587 -420 c412 -30 781 -140 1040 -308 98 -64 242 -212 283 -289 55 -105 72 -167 72 -262 0 -103 -18 -149 -77 -202 -76 -68 34 -64 -1618 -64 l-1500 0 -57 27 c-162 76 -182 297 -47 525 45 75 166 196 259 258 261 173 681 292 1120 318 132 8 396 6 525 -3z"/>
                </g>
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
                {group.name}...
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
    
    // ≤5个标签时，允许标签自动调整宽度
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedAttendanceGroups.map(group => (
          <div 
            key={group.id} 
            className="flex items-center rounded"
            style={{ 
              backgroundColor: '#EEEFF0',
              padding: '2px',
              fontSize: '14px',
              height: '24px',
              lineHeight: '24px',
              gap: '4px',
              flexShrink: 1,
              minWidth: 0
            }}
          >
            <svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 800.000000 800.000000" preserveAspectRatio="xMidYMid meet" style={{ flexShrink: 0 }}>
              <g transform="translate(83.058541,742.239345) scale(0.081969,-0.081969)" fill="#333333" stroke="none">
                <path d="M3315 6580 c-461 -49 -847 -321 -1039 -731 -90 -193 -122 -355 -113 -578 6 -171 33 -288 96 -433 173 -394 507 -665 924 -748 124 -25 342 -27 472 -4 527 91 951 525 1031 1054 80 534 -195 1058 -688 1309 -208 105 -462 154 -683 131z m325 -441 c232 -58 443 -232 550 -454 69 -142 85 -212 83 -370 0 -110 -4 -143 -27 -218 -48 -161 -117 -269 -247 -390 -223 -208 -547 -275 -843 -176 -265 88 -475 309 -548 578 -17 60 -21 106 -21 216 -1 124 2 150 26 228 47 154 115 265 228 373 106 101 225 169 362 209 131 38 297 39 437 4z"/>
                <path d="M5195 6131 c-74 -34 -125 -111 -125 -187 0 -20 19 -96 41 -168 59 -188 79 -291 86 -457 6 -154 -4 -278 -37 -430 -48 -226 -159 -468 -265 -584 -64 -69 -86 -116 -86 -180 0 -63 26 -120 72 -159 17 -15 111 -67 208 -116 270 -136 428 -248 571 -406 160 -175 279 -424 327 -687 23 -121 23 -437 0 -587 -16 -109 -13 -150 15 -205 76 -145 301 -136 378 15 43 85 64 541 35 765 -82 625 -410 1088 -1000 1410 -38 21 -71 39 -72 40 -2 1 17 36 40 78 97 168 182 436 218 681 37 254 24 543 -36 780 -48 193 -86 297 -124 340 -66 73 -163 95 -246 57z"/>
                <path d="M3128 3730 c-631 -47 -1164 -239 -1473 -532 -160 -151 -277 -341 -326 -528 -30 -111 -33 -312 -6 -410 49 -182 176 -340 337 -419 170 -82 25 -76 1750 -76 1726 0 1612 -5 1766 75 313 162 435 513 312 894 -94 292 -344 554 -698 731 -244 123 -555 209 -895 251 -153 18 -597 26 -767 14z m587 -420 c412 -30 781 -140 1040 -308 98 -64 242 -212 283 -289 55 -105 72 -167 72 -262 0 -103 -18 -149 -77 -202 -76 -68 34 -64 -1618 -64 l-1500 0 -57 27 c-162 76 -182 297 -47 525 45 75 166 196 259 258 261 173 681 292 1120 318 132 8 396 6 525 -3z"/>
              </g>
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
              {group.name}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // 渲染人员标签
  const renderPersonTags = () => {
    const totalCount = selectedPersons.length;
    
    // 大于5个标签时，只显示前4个 + 一个"+N个人员"标签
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
    
    // ≤5个标签时，允许标签自动调整宽度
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

  if (!open || !mounted) return null;

  // 定义事件处理函数
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleRequestClose();
  };

  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  // ===== 关闭请求处理 - dirty时弹出确认弹窗 =====
  function handleRequestClose() {
    if (isDirty) {
      setShowConfirmDialog(true);
    } else {
      onOpenChange(false);
    }
  }

  function handleConfirmClose() {
    setShowConfirmDialog(false);
    onOpenChange(false);
  }

  function handleCancelClose() {
    setShowConfirmDialog(false);
  }

  // 确认弹窗遮罩事件处理
  function handleDialogOverlayInteraction(e: React.MouseEvent | React.TouchEvent | React.PointerEvent) {
    e.preventDefault();
    e.stopPropagation();
  }

  function handleDialogOverlayClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    handleCancelClose();
  }

  function handleDialogContentInteraction(e: React.MouseEvent | React.TouchEvent | React.PointerEvent) {
    e.stopPropagation();
  }

  const handleSave = () => {
    if (!ruleName.trim()) {
      toast.error('规则名称不能为空');
      return;
    }
    const data: Omit<SupplementCardRuleData, 'id'> = {
      name: ruleName,
      content: '',
      scope: selectedScope,
      allowSupplement,
      monthlyCount,
      resetDay,
      dailyLimit,
      timeLimit,
      timeLimitType,
      missingCard,
      late,
      earlyLeave,
      normal,
      selectedAttendanceGroups,
      selectedPersons
    };
    if (onSave) {
      onSave(data);
    }
    toast.success('补卡规则创建成功');
    onOpenChange(false);
  };

  const content = (
    <>
      {/* 背景遮罩 - 覆盖整个屏幕并阻止所有事件 */}
      <div 
        className="fixed inset-0 bg-transparent z-[150]" 
        style={{ pointerEvents: 'auto' }}
        onMouseDown={handleOverlayInteraction}
        onMouseUp={handleOverlayInteraction}
        onClick={handleOverlayClick}
        onPointerDown={handleOverlayInteraction}
        onPointerUp={handleOverlayInteraction}
        onTouchStart={handleOverlayInteraction}
        onTouchEnd={handleOverlayInteraction}
      />
      
      {/* 侧边抽屉 */}
      <div 
        className="fixed right-0 w-[600px] bg-white shadow-2xl z-[151] flex flex-col" 
        style={{ top: '65px', height: 'calc(100vh - 65px)', pointerEvents: 'auto' }}
        onClick={handleContentInteraction}
      >
        {/* 标题栏 - 页面标准一规范 */}
        <div className="bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0" style={{ height: '48px', paddingLeft: '20px', paddingRight: '24px' }}>
          <div className="flex items-center gap-3">
            {showBackButton && (
              <button 
                onClick={onBack} 
                className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                title="返回"
              >
                <svg className="w-5 h-5" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                  <path d="M257.2 567.1h584.5c29 0 52.5-23.4 52.5-52.2V512c0-28.8-23.5-52.2-52.5-52.2H255.9L431 284.1c20.2-20.3 20.2-53 0-73.3l-0.4-0.4c-20.2-20.3-53.1-20.5-73.6-0.5l-0.5 0.5L71.8 496.1a26.013 26.013 0 0 0 0 36.7l55.7 55.9L352 813.8c20.4 20.5 53.7 20.6 74.3 0.4l0.4-0.4 1.7-1.7c20.3-20.3 20.3-53.1 0-73.4L257.2 567.1z" fill="#707070" />
                </svg>
              </button>
            )}
            <h2 className="font-bold" style={{ fontSize: '16px', color: '#333333' }}>
              {isEditMode ? '编辑补卡规则' : '新增补卡规则'}
            </h2>
          </div>
          <button onClick={handleRequestClose} className="p-1 hover:bg-gray-100 rounded-md transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto" style={{ padding: '20px 24px' }}>
          {/* 规则名称 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
              <span style={{ color: '#FF0000' }}>*</span> 规则名称
            </label>
            <div style={{ position: 'relative' }}>
              <Input
                placeholder="请输入"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                maxLength={30}
                style={{
                  width: '560px',
                  height: '32px',
                  padding: '4px 11px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  paddingRight: '50px'
                }}
                className="focus:ring-2 focus:ring-blue-500"
              />
              <span style={{
                position: 'absolute',
                right: '11px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '12px',
                color: '#BFBFBF'
              }}>
                {ruleName.length}/30
              </span>
            </div>
          </div>

          {/* 应用范围 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
              应用范围
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div 
                ref={scopeSelectRef}
                className="ant-select ant-select-single ant-select-show-arrow"
                style={{ width: '120px', position: 'relative' }}
              >
                <div 
                  className="ant-select-selector" 
                  onClick={() => setScopeDropdownOpen(!scopeDropdownOpen)}
                  style={{
                    height: '32px',
                    padding: '0 11px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #D9D9D9',
                    borderRadius: '5px',
                    display: 'flex',
                    alignItems: 'center',
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                >
                  <span className="ant-select-selection-search">
                    <input 
                      autoComplete="off" 
                      type="search" 
                      className="ant-select-selection-search-input" 
                      role="combobox" 
                      aria-haspopup="listbox" 
                      aria-autocomplete="list" 
                      readOnly 
                      value="" 
                      aria-expanded={scopeDropdownOpen}
                      style={{ opacity: 0, position: 'absolute' }}
                    />
                  </span>
                  <span className="ant-select-selection-item" title="考勤组" style={{
                    fontSize: '14px',
                    color: '#000000',
                    flex: 1
                  }}>
                    {selectedScope}
                  </span>
                  <span className="ant-select-arrow" style={{ 
                    userSelect: 'none',
                    marginLeft: 'auto',
                    display: 'flex',
                    alignItems: 'center'
                  }}>
                    <span role="img" aria-label="down" style={{ 
                      display: 'inline-flex',
                      alignItems: 'center',
                      color: 'rgba(0, 0, 0, 0.25)'
                    }}>
                      <svg viewBox="64 64 896 896" focusable="false" width="1em" height="1em" fill="currentColor" aria-hidden="true">
                        <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                      </svg>
                    </span>
                  </span>
                </div>
                
                {/* 下拉选项列表 */}
                {scopeDropdownOpen && (
                  <div
                    className="ant-select-dropdown"
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      zIndex: 1050,
                      width: '120px',
                      marginTop: '4px',
                      backgroundColor: '#FFFFFF',
                      boxShadow: '0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 9px 28px 8px rgba(0, 0, 0, 0.05)',
                      borderRadius: '2px',
                      padding: '4px 0'
                    }}
                  >
                    <div
                      className="ant-select-item ant-select-item-option"
                      onClick={() => {
                        setSelectedScope('考勤组');
                        setScopeDropdownOpen(false);
                      }}
                      style={{
                        padding: '5px 12px',
                        fontSize: '14px',
                        color: '#000000',
                        cursor: 'pointer',
                        backgroundColor: selectedScope === '考勤组' ? '#F5F5F5' : 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#F5F5F5';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = selectedScope === '考勤组' ? '#F5F5F5' : 'transparent';
                      }}
                    >
                      考勤组
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowAttendanceGroupSelector(true)}
                style={{
                  width: '432px',
                  height: '32px',
                  padding: '0 11px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  color: selectedAttendanceGroups.length > 0 ? '#000000' : '#BFBFBF',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  overflow: 'hidden'
                }}
              >
                {selectedAttendanceGroups.length > 0 ? renderAttendanceGroupTags() : '未设置'}
              </button>
            </div>
          </div>

          {/* 负责人 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
              <span style={{ color: '#FF0000' }}>*</span> 负责人
              <span style={{ display: 'inline-block', marginLeft: '4px', verticalAlign: 'middle' }}>
                <InfoTooltip content="负责人可以删除修改规则并设置应用范围，默认为规则的创建者，也可以添加其他的管理者协同管理" />
              </span>
            </label>
            <button
              onClick={() => setShowPersonSelector(true)}
              style={{
                width: '560px',
                minHeight: '32px',
                padding: '4px 11px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #D9D9D9',
                borderRadius: '5px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              {renderPersonTags()}
            </button>
          </div>

          {/* 允许补卡 */}
          <div style={{ marginBottom: allowSupplement ? '24px' : '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ fontSize: '14px', color: '#000000' }}>
                允许补卡
              </label>
              <Switch
                checked={allowSupplement}
                onCheckedChange={setAllowSupplement}
                className="data-[state=checked]:bg-[#0089FF]"
              />
              <span style={{ display: 'inline-block', marginLeft: '-4px' }}>
                <InfoTooltip content="员工忘打卡可通过补卡修正考勤结果" />
              </span>
            </div>
          </div>

          {/* 补卡次数 - 仅在允许补卡开启时显示 */}
          {allowSupplement && (
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
                补卡次数
              </label>
              
              {/* 每月可提交次数 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#000000' }}>
                <span>每月可提交</span>
                <NumberInputWithStepper
                  value={monthlyCount}
                  onChange={setMonthlyCount}
                  min={1}
                  max={99}
                />
                <span>次补卡，每月的</span>
                <CustomSelect
                  value={resetDay}
                  onChange={setResetDay}
                  options={Array.from({ length: 31 }, (_, i) => `${i + 1}日`)}
                />
                <span>起重新计算</span>
              </div>

              {/* 每天可提交次数 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px', fontSize: '14px', color: '#000000' }}>
                <span>每天可提交的补卡次数：</span>
                <CustomSelect
                  value={dailyLimit}
                  onChange={setDailyLimit}
                  options={['不限制', '1']}
                />
              </div>
            </div>
          )}

          {/* 补卡时限 - 仅在允许补卡开启时显示 */}
          {allowSupplement && (
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
                补卡时限
              </label>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#000000' }}>
                  <span>可申请过去</span>
                  <NumberInputWithStepper
                    value={timeLimit}
                    onChange={setTimeLimit}
                    min={0}
                    max={180}
                  />
                  <CustomSelect
                    value={timeLimitType}
                    onChange={setTimeLimitType}
                    options={['工作日', '自然日']}
                  />
                  <span>内的补卡</span>
                </div>
                {timeLimit === '0' && (
                  <div style={{ marginTop: '8px', fontSize: '12px', color: '#999999' }}>
                    填写0天，则只能发起当天的补卡
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 补卡类型 - 仅在允许补卡开启时显示 */}
          {allowSupplement && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
                补卡类型
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div 
                  onClick={() => setMissingCard(!missingCard)}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    margin: '-4px -8px',
                    borderRadius: '4px',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#F5F5F5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <Checkbox
                    id="missing-card"
                    checked={missingCard}
                    onCheckedChange={(checked) => setMissingCard(checked as boolean)}
                    className="data-[state=checked]:bg-[#0089FF] data-[state=checked]:border-[#0089FF]"
                  />
                  <label htmlFor="missing-card" style={{ fontSize: '14px', color: '#000000', cursor: 'pointer' }}>
                    缺卡
                  </label>
                </div>
                
                <div 
                  onClick={() => setLate(!late)}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    margin: '-4px -8px',
                    borderRadius: '4px',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#F5F5F5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <Checkbox
                    id="late"
                    checked={late}
                    onCheckedChange={(checked) => setLate(checked as boolean)}
                    className="data-[state=checked]:bg-[#0089FF] data-[state=checked]:border-[#0089FF]"
                  />
                  <label htmlFor="late" style={{ fontSize: '14px', color: '#000000', cursor: 'pointer' }}>
                    迟到
                  </label>
                </div>
                
                <div 
                  onClick={() => setEarlyLeave(!earlyLeave)}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    margin: '-4px -8px',
                    borderRadius: '4px',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#F5F5F5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <Checkbox
                    id="early-leave"
                    checked={earlyLeave}
                    onCheckedChange={(checked) => setEarlyLeave(checked as boolean)}
                    className="data-[state=checked]:bg-[#0089FF] data-[state=checked]:border-[#0089FF]"
                  />
                  <label htmlFor="early-leave" style={{ fontSize: '14px', color: '#000000', cursor: 'pointer' }}>
                    早退
                  </label>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div 
                    onClick={() => setNormal(!normal)}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '8px',
                      cursor: 'pointer',
                      padding: '4px 8px',
                      margin: '-4px -8px',
                      borderRadius: '4px',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#F5F5F5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Checkbox
                      id="normal"
                      checked={normal}
                      onCheckedChange={(checked) => setNormal(checked as boolean)}
                      className="data-[state=checked]:bg-[#0089FF] data-[state=checked]:border-[#0089FF]"
                    />
                    <label htmlFor="normal" style={{ fontSize: '14px', color: '#000000', cursor: 'pointer' }}>
                      正常
                    </label>
                  </div>
                  <span style={{ display: 'inline-block', marginLeft: '-4px' }}>
                    <InfoTooltip content="考勤结果正常时，也可申请补卡" />
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-gray-200 bg-white">
          <Button 
            variant="outline" 
            onClick={handleRequestClose} 
            className="min-w-[88px] border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            取消
          </Button>
          <Button 
            onClick={handleSave}
            className="min-w-[88px] bg-blue-500 hover:bg-blue-600 text-white"
          >
            保存
          </Button>
        </div>
      </div>
    </>
  );

  return createPortal(
    <>
      {content}
      {/* 考勤组选择器弹窗 */}
      {showAttendanceGroupSelector && (
        <AttendanceGroupSelector
          isOpen={showAttendanceGroupSelector}
          onClose={() => setShowAttendanceGroupSelector(false)}
          title="请选择考勤组"
          initialSelected={selectedAttendanceGroups}
          onConfirm={(groups) => {
            setSelectedAttendanceGroups(groups);
            setShowAttendanceGroupSelector(false);
          }}
        />
      )}

      {/* 人员选择器弹窗 */}
      {showPersonSelector && (
        <PersonSelectorModal
          isOpen={showPersonSelector}
          onClose={() => setShowPersonSelector(false)}
          selectedPersons={selectedPersons}
          onConfirm={(persons) => {
            setSelectedPersons(persons);
            setShowPersonSelector(false);
          }}
          title="选择负责人"
        />
      )}

      {/* 关闭确认对话框 */}
      {showConfirmDialog && (
        <>
          <div 
            className="fixed inset-0 z-[152]"
            style={{ 
              top: '65px',
              backgroundColor: 'rgba(0, 0, 0, 0.45)',
              pointerEvents: 'auto'
            }}
            onMouseDown={handleDialogOverlayInteraction}
            onMouseUp={handleDialogOverlayInteraction}
            onClick={handleDialogOverlayClick}
            onPointerDown={handleDialogOverlayInteraction}
            onPointerUp={handleDialogOverlayInteraction}
            onTouchStart={handleDialogOverlayInteraction}
            onTouchEnd={handleDialogOverlayInteraction}
          ></div>
          <div 
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white shadow-xl z-[153]"
            style={{ width: '416px', height: '142px', borderRadius: '10px', pointerEvents: 'auto' }}
            onClick={handleDialogContentInteraction}
            onMouseDown={handleDialogContentInteraction}
            onMouseUp={handleDialogContentInteraction}
            onPointerDown={handleDialogContentInteraction}
            onPointerUp={handleDialogContentInteraction}
            onTouchStart={handleDialogContentInteraction}
            onTouchEnd={handleDialogContentInteraction}
          >
            {/* 内容 */}
            <div style={{ padding: '32px 32px 24px' }}>
              <div className="flex items-start gap-2" style={{ fontSize: '16px', color: '#262626', lineHeight: '1.5' }}>
                <svg
                  className="flex-shrink-0"
                  width="22"
                  height="22"
                  viewBox="0 0 1024 1024"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M475.428571 877.714286C256 877.714286 73.142857 694.857143 73.142857 475.428571S256 73.142857 475.428571 73.142857 877.714286 256 877.714286 475.428571 694.857143 877.714286 475.428571 877.714286m0-877.714286C212.114286 0 0 212.114286 0 475.428571S212.114286 950.857143 475.428571 950.857143 950.857143 738.742857 950.857143 475.428571 738.742857 0 475.428571 0m0 219.428571c-21.942857 0-36.571429 14.628571-36.571428 36.571429v292.571429c0 21.942857 14.628571 36.571429 36.571428 36.571428s36.571429-14.628571 36.571429-36.571428v-292.571429c0-21.942857-14.628571-36.571429-36.571429-36.571429m0 438.857143c-21.942857 0-36.571429 14.628571-36.571428 36.571429s14.628571 36.571429 36.571428 36.571428 36.571429-14.628571 36.571429-36.571428-14.628571-36.571429-36.571429-36.571429" fill="#FAAD14" />
                </svg>
                <span className="flex-1" style={{ wordBreak: 'break-all', whiteSpace: 'normal' }}>你修改的设置尚未保存，确定要离开吗？</span>
              </div>
            </div>

            {/* 底部按钮 */}
            <div
              className="flex items-center justify-end gap-2 border-t"
              style={{ padding: '12px 16px', borderTopColor: '#F0F0F0' }}
            >
              <button
                onClick={handleCancelClose}
                className="hover:bg-[#FAFAFA] transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#262626',
                  backgroundColor: 'transparent'
                }}
              >
                取消
              </button>
              <button
                onClick={handleConfirmClose}
                className="transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#FFFFFF',
                  backgroundColor: '#1890FF'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}
    </>,
    document.body
  );
}

// 删除wrapper函数
export function AddSupplementCardRuleSheetWithSelectors(props: AddSupplementCardRuleSheetProps) {
  return (
    <>
      <AddSupplementCardRuleSheet {...props} />
    </>
  );
}