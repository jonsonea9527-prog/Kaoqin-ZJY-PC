import { Plus, PlusCircle } from 'lucide-react';
import { Input } from '../../ui/input';
import { useState, useRef, useEffect, useMemo } from 'react';
import { DrawerSidebar } from '../../schedule-enhanced/shared/DrawerSidebar';
import { toast } from 'sonner@2.0.3';
import { InfoTooltip } from '../../ui/info-tooltip';
import { HolidayTypeDialog } from './HolidayTypeDialog';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from '../../schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal, SelectedPerson } from '../../schedule-enhanced/PersonSelectorModal';
import { DateRangePicker } from '../../schedule-enhanced/DateRangePicker';
import { SingleDatePicker } from './SingleDatePicker';
import type { HolidayRule } from './HolidayRuleManagement';

interface AddHolidayRuleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (ruleData: Omit<HolidayRule, 'id'>) => void;
  rule?: HolidayRule | null; // 编辑时传入的规则数据
}

// 默认节假日类型列表
const DEFAULT_HOLIDAY_TYPES = [
  '元旦',
  '春节',
  '清明节',
  '劳动节',
  '端午节',
  '中秋节',
  '国庆节',
];

// 规则行类型
interface HolidayRuleLine {
  id: string;
  type: string; // 节假日、休息日、调休日
  startDate: string;
  endDate: string;
}

export function AddHolidayRuleSheet({ open, onOpenChange, onSave, rule }: AddHolidayRuleSheetProps) {
  const [ruleName, setRuleName] = useState('');
  const [showTypeDialog, setShowTypeDialog] = useState(false);
  const [holidayTypes, setHolidayTypes] = useState<string[]>(DEFAULT_HOLIDAY_TYPES);
  const [selectedType, setSelectedType] = useState('');
  const [selectedYear, setSelectedYear] = useState('2025');
  const [selectedScope, setSelectedScope] = useState('考勤组');
  
  // 考勤组选择相关状态
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  
  // 负责人选择相关状态
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [selectedPersons, setSelectedPersons] = useState<SelectedPerson[]>([
    { id: '1', name: '孙苑馨', avatar: '孙', avatarColor: '#FFB800' }
  ]);
  
  // 应用范围下拉框状态
  const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);
  const scopeSelectRef = useRef<HTMLDivElement>(null);

  // 规则设置动态行状态
  const [ruleLines, setRuleLines] = useState<HolidayRuleLine[]>([]);

  // 第一行（固定行）的状态
  const [firstLineType, setFirstLineType] = useState('');
  const [firstLineStartDate, setFirstLineStartDate] = useState('');
  const [firstLineEndDate, setFirstLineEndDate] = useState('');

  // ===== Dirty Tracking - 初始表单数据 =====
  const [initialFormData, setInitialFormData] = useState<any>(null);

  // 当打开侧边栏时，填充编辑数据
  useEffect(() => {
    if (open && rule) {
      // 编辑模式：填充数据
      setRuleName(rule.name);
      setSelectedType(rule.type);
      setSelectedYear(rule.year);
      setRuleLines(rule.ruleLines || []);
      setSelectedScope(rule.scopeType === 'attendanceGroup' ? '考勤组' : '负责人');
      
      if (rule.attendanceGroups) {
        setSelectedAttendanceGroups(rule.attendanceGroups.map(g => ({
          id: g.id,
          name: g.name
        })));
      }
      
      if (rule.persons) {
        setSelectedPersons(rule.persons);
      }
      
      // 清空第一行状态
      setFirstLineType('');
      setFirstLineStartDate('');
      setFirstLineEndDate('');
      
      // 保存初始数据用于dirty tracking
      setInitialFormData({
        ruleName: rule.name,
        selectedType: rule.type,
        selectedYear: rule.year,
        ruleLines: rule.ruleLines || [],
        selectedScope: rule.scopeType === 'attendanceGroup' ? '考勤组' : '负责人',
        selectedAttendanceGroups: rule.attendanceGroups || [],
        selectedPersons: rule.persons || [],
        firstLineType: '',
        firstLineStartDate: '',
        firstLineEndDate: '',
      });
    } else if (open && !rule) {
      // 新增模式：重置所有状态
      setRuleName('');
      setSelectedType('');
      setSelectedYear('2025');
      setSelectedScope('考勤组');
      setSelectedAttendanceGroups([]);
      setSelectedPersons([{ id: '1', name: '孙苑馨', avatar: '孙', avatarColor: '#FFB800' }]);
      setRuleLines([]);
      setFirstLineType('');
      setFirstLineStartDate('');
      setFirstLineEndDate('');
      
      // 保存初始数据用于dirty tracking
      setInitialFormData({
        ruleName: '',
        selectedType: '',
        selectedYear: '2025',
        ruleLines: [],
        selectedScope: '考勤组',
        selectedAttendanceGroups: [],
        selectedPersons: [{ id: '1', name: '孙苑馨', avatar: '孙', avatarColor: '#FFB800' }],
        firstLineType: '',
        firstLineStartDate: '',
        firstLineEndDate: '',
      });
    } else if (!open) {
      // 关闭时清空初始数据
      setInitialFormData(null);
    }
  }, [open, rule]);

  // Dirty检测
  const isDirty = useMemo(() => {
    if (!initialFormData) return false;
    
    return (
      ruleName !== initialFormData.ruleName ||
      selectedType !== initialFormData.selectedType ||
      selectedYear !== initialFormData.selectedYear ||
      selectedScope !== initialFormData.selectedScope ||
      firstLineType !== initialFormData.firstLineType ||
      firstLineStartDate !== initialFormData.firstLineStartDate ||
      firstLineEndDate !== initialFormData.firstLineEndDate ||
      ruleLines.length !== initialFormData.ruleLines.length ||
      selectedAttendanceGroups.length !== initialFormData.selectedAttendanceGroups.length ||
      selectedPersons.length !== initialFormData.selectedPersons.length
    );
  }, [
    initialFormData,
    ruleName,
    selectedType,
    selectedYear,
    selectedScope,
    firstLineType,
    firstLineStartDate,
    firstLineEndDate,
    ruleLines,
    selectedAttendanceGroups,
    selectedPersons,
  ]);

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

  // 保存验证
  const handleSave = () => {
    if (!ruleName.trim()) {
      toast.error('请输入规则名称');
      return;
    }
    // 保存逻辑
    const ruleData: Omit<HolidayRule, 'id'> = {
      name: ruleName,
      type: selectedType,
      year: selectedYear,
      ruleLines: [
        ...ruleLines,
        ...(firstLineType ? [{ id: Date.now().toString(), type: firstLineType, startDate: firstLineStartDate, endDate: firstLineEndDate }] : [])
      ],
      scope: selectedScope === '考勤组' 
        ? selectedAttendanceGroups.map(g => g.name).join('、')
        : selectedPersons.map(p => p.name).join('、'),
      scopeType: selectedScope === '考勤组' ? 'attendanceGroup' : 'persons',
      attendanceGroups: selectedScope === '考勤组' ? selectedAttendanceGroups.map(g => ({ id: g.id, name: g.name })) : [],
      persons: selectedScope === '负责人' ? selectedPersons : []
    };
    onSave(ruleData);
  };

  return (
    <>
      <DrawerSidebar
        isOpen={open}
        onClose={() => onOpenChange(false)}
        title={rule ? "编辑自定义节假日规则" : "新增自定义节假日规则"}
        hasUnsavedChanges={isDirty}
        confirmMessage="你修改的设置尚未保存，确定要离开吗？"
        footer={
          <div className="flex gap-3 justify-end">
            <button 
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
              style={{ borderRadius: '5px', fontSize: '14px' }}
            >
              取消
            </button>
            <button 
              onClick={handleSave}
              className="px-4 py-2 text-white transition-colors"
              style={{ backgroundColor: '#0089FF', borderRadius: '5px', fontSize: '14px' }}
            >
              保存
            </button>
          </div>
        }
      >
        <div style={{ padding: '20px 24px' }}>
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
                  width: '244px',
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

          {/* 类型 */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontSize: '14px', color: '#000000' }}>类型</label>
              <button 
                onClick={() => setShowTypeDialog(true)}
                style={{ fontSize: '14px', color: '#0089FF', marginLeft: '12px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                className="hover:opacity-80 transition-opacity"
              >
                设置类型
              </button>
            </div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={{
                width: '120px',
                height: '32px',
                padding: '0 11px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #D9D9D9',
                borderRadius: '5px',
                fontSize: '14px',
                color: selectedType ? '#000000' : '#BFBFBF',
                cursor: 'pointer'
              }}
            >
              <option value="" disabled hidden></option>
              {holidayTypes.map(type => (
                <option key={type} value={type} style={{ color: '#000000' }}>{type}</option>
              ))}
            </select>
          </div>

          {/* 年度 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>年度</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              style={{
                width: '120px',
                height: '32px',
                padding: '0 11px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #D9D9D9',
                borderRadius: '5px',
                fontSize: '14px',
                color: '#000000',
                cursor: 'pointer'
              }}
            >
              <option value="2020">2020年</option>
              <option value="2021">2021年</option>
              <option value="2022">2022年</option>
              <option value="2023">2023年</option>
              <option value="2024">2024年</option>
              <option value="2025">2025年</option>
              <option value="2026">2026年</option>
              <option value="2027">2027年</option>
            </select>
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

          {/* 规则设置 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
              规则设置 <span style={{ color: '#8C8C8C' }}>（不设置规则表示该节假日不放假）</span>
            </label>
            
            {/* 固定显示的顶部选择框和加号 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: ruleLines.length > 0 ? '8px' : '0' }}>
              <select
                value={firstLineType}
                onChange={(e) => {
                  setFirstLineType(e.target.value);
                }}
                style={{
                  width: '120px',
                  height: '32px',
                  padding: '0 11px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  color: firstLineType ? '#000000' : '#BFBFBF',
                  cursor: 'pointer'
                }}
              >
                <option value="" disabled hidden></option>
                <option value="节假日" style={{ color: '#000000' }}>节假日</option>
                <option value="休息日" style={{ color: '#000000' }}>休息日</option>
                <option value="调休日" style={{ color: '#000000' }}>调休日</option>
              </select>
              
              {/* 根据类型显示不同的日期选择器 */}
              {firstLineType && (
                firstLineType === '调休日' ? (
                  // 调休日：显示两个单独的日期选择器
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <SingleDatePicker
                      value={firstLineStartDate}
                      onChange={setFirstLineStartDate}
                      placeholder="请选择日期"
                    />
                    <span style={{ fontSize: '14px', color: '#000000', whiteSpace: 'nowrap' }}>的上班调整至</span>
                    <SingleDatePicker
                      value={firstLineEndDate}
                      onChange={setFirstLineEndDate}
                      placeholder="请选择日期"
                    />
                  </div>
                ) : (
                  // 节假日/休息日：使用原有的日期范围选择器
                  <DateRangePicker
                    startDate={firstLineStartDate}
                    endDate={firstLineEndDate}
                    onStartDateChange={setFirstLineStartDate}
                    onEndDateChange={setFirstLineEndDate}
                    width="276px"
                    height="32px"
                  />
                )
              )}
              
              {/* 加号按钮 */}
              <button 
                onClick={() => {
                  // 添加新的规则行到列表，不重置第一行的状态
                  setRuleLines([...ruleLines, { 
                    id: Date.now().toString(), 
                    type: '节假日', 
                    startDate: '', 
                    endDate: '' 
                  }]);
                }}
                className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
              >
                <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                  <path d="M512 938.666667C276.362667 938.666667 85.333333 747.637333 85.333333 512S276.362667 85.333333 512 85.333333s426.666667 191.029333 426.666667 426.666667-191.029333 426.666667-426.666667 426.666667z m0-64c200.298667 0 362.666667-162.368 362.666667-362.666667S712.298667 149.333333 512 149.333333 149.333333 311.701333 149.333333 512s162.368 362.666667 362.666667 362.666667z m32-394.666667h128a32 32 0 0 1 0 64H544v128a32 32 0 0 1-64 0V544H352a32 32 0 0 1 0-64h128V352a32 32 0 0 1 64 0v128z" fill="#3296FA" />
                </svg>
              </button>

              {/* 减号按钮 - 当有内容时显示 */}
              {firstLineType && (
                <button 
                  onClick={() => {
                    // 清空第一行的状态
                    setFirstLineType('');
                    setFirstLineStartDate('');
                    setFirstLineEndDate('');
                  }}
                  className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                  style={{ width: '15px', height: '15px', background: 'transparent', border: 'none', padding: 0 }}
                >
                  <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                    <path d="M511.984367 1024C229.223981 1024 0.007817 794.768202 0.007817 511.992183S229.223981 0.015633 511.984367 0.015633 1023.992183 229.231798 1023.992183 511.992183 794.744752 1024 511.984367 1024z m0.922367-945.489321C273.028626 78.510679 78.565396 272.801942 78.565396 512.461184s194.478863 433.966138 434.356972 433.966138S947.248073 752.136059 947.248073 512.461184 752.784843 78.510679 512.922368 78.510679z m174.374376 473.596678H338.547992a39.646173 39.646173 0 1 1 0-79.292347h348.733118a39.646173 39.646173 0 1 1 0 79.292347z" fill="#cc6153" />
                  </svg>
                </button>
              )}
            </div>

            {/* 动态规则行列表 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {ruleLines.map((line, index) => (
                <div key={line.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {/* 类型选择器 */}
                  <select
                    value={line.type}
                    onChange={(e) => {
                      const newLines = [...ruleLines];
                      newLines[index].type = e.target.value;
                      setRuleLines(newLines);
                    }}
                    style={{
                      width: '120px',
                      height: '32px',
                      padding: '0 11px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #D9D9D9',
                      borderRadius: '5px',
                      fontSize: '14px',
                      color: '#000000',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="节假日" style={{ color: '#000000' }}>节假日</option>
                    <option value="休息日" style={{ color: '#000000' }}>休息日</option>
                    <option value="调休日" style={{ color: '#000000' }}>调休日</option>
                  </select>

                  {/* 根据类型显示不同的日期选择器 */}
                  {line.type === '调休日' ? (
                    // 调休日：显示两个单独的日期选择器
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <SingleDatePicker
                        value={line.startDate}
                        onChange={(date) => {
                          const newLines = [...ruleLines];
                          newLines[index].startDate = date;
                          setRuleLines(newLines);
                        }}
                        placeholder="请选择日期"
                      />
                      <span style={{ fontSize: '14px', color: '#000000', whiteSpace: 'nowrap' }}>的上班调整至</span>
                      <SingleDatePicker
                        value={line.endDate}
                        onChange={(date) => {
                          const newLines = [...ruleLines];
                          newLines[index].endDate = date;
                          setRuleLines(newLines);
                        }}
                        placeholder="请选择日期"
                      />
                    </div>
                  ) : (
                    // 节假日/休息日：使用原有的日期范围选择器
                    <DateRangePicker
                      startDate={line.startDate}
                      endDate={line.endDate}
                      onStartDateChange={(startDate) => {
                        const newLines = [...ruleLines];
                        newLines[index].startDate = startDate;
                        setRuleLines(newLines);
                      }}
                      onEndDateChange={(endDate) => {
                        const newLines = [...ruleLines];
                        newLines[index].endDate = endDate;
                        setRuleLines(newLines);
                      }}
                      width="276px"
                      height="32px"
                    />
                  )}

                  {/* 加号按钮 */}
                  <button 
                    onClick={() => {
                      setRuleLines([...ruleLines, { 
                        id: Date.now().toString(), 
                        type: '节假日', 
                        startDate: '', 
                        endDate: '' 
                      }]);
                    }}
                    className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                    style={{ width: '17px', height: '17px', background: 'transparent', border: 'none', padding: 0 }}
                  >
                    <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                      <path d="M512 938.666667C276.362667 938.666667 85.333333 747.637333 85.333333 512S276.362667 85.333333 512 85.333333s426.666667 191.029333 426.666667 426.666667-191.029333 426.666667-426.666667 426.666667z m0-64c200.298667 0 362.666667-162.368 362.666667-362.666667S712.298667 149.333333 512 149.333333 149.333333 311.701333 149.333333 512s162.368 362.666667 362.666667 362.666667z m32-394.666667h128a32 32 0 0 1 0 64H544v128a32 32 0 0 1-64 0V544H352a32 32 0 0 1 0-64h128V352a32 32 0 0 1 64 0v128z" fill="#3296FA" />
                    </svg>
                  </button>

                  {/* 减号按钮 */}
                  <button 
                    onClick={() => {
                      setRuleLines(ruleLines.filter(l => l.id !== line.id));
                    }}
                    className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                    style={{ width: '15px', height: '15px', background: 'transparent', border: 'none', padding: 0 }}
                  >
                    <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="17" height="17">
                      <path d="M511.984367 1024C229.223981 1024 0.007817 794.768202 0.007817 511.992183S229.223981 0.015633 511.984367 0.015633 1023.992183 229.231798 1023.992183 511.992183 794.744752 1024 511.984367 1024z m0.922367-945.489321C273.028626 78.510679 78.565396 272.801942 78.565396 512.461184s194.478863 433.966138 434.356972 433.966138S947.248073 752.136059 947.248073 512.461184 752.784843 78.510679 512.922368 78.510679z m174.374376 473.596678H338.547992a39.646173 39.646173 0 1 1 0-79.292347h348.733118a39.646173 39.646173 0 1 1 0 79.292347z" fill="#cc6153" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DrawerSidebar>

      {/* 考勤组选择器 */}
      <AttendanceGroupSelector
        isOpen={showAttendanceGroupSelector}
        onClose={() => setShowAttendanceGroupSelector(false)}
        onConfirm={(groups) => {
          setSelectedAttendanceGroups(groups);
          setShowAttendanceGroupSelector(false);
        }}
        title="选择考勤组"
        initialSelected={selectedAttendanceGroups}
      />

      {/* 负责人选择器 */}
      <PersonSelectorModal
        isOpen={showPersonSelector}
        onClose={() => setShowPersonSelector(false)}
        selectedPersons={selectedPersons}
        onConfirm={(persons) => {
          setSelectedPersons(persons);
          setShowPersonSelector(false);
        }}
        multiple={true}
      />

      {/* 类型设置对话框 */}
      <HolidayTypeDialog
        open={showTypeDialog}
        onOpenChange={setShowTypeDialog}
        holidayTypes={holidayTypes}
        onHolidayTypesChange={setHolidayTypes}
        defaultTypes={DEFAULT_HOLIDAY_TYPES}
      />
    </>
  );
}