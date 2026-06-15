import { HelpCircle } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Switch } from '../../ui/switch';
import { useState, useEffect, useRef, useMemo } from 'react';
import { DrawerSidebar } from '../../schedule-enhanced/shared/DrawerSidebar';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from '../../schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal, SelectedPerson } from '../../schedule-enhanced/PersonSelectorModal';
import { InfoTooltip } from '../../ui/info-tooltip';
import { LightTooltip } from '../../ui/light-tooltip';
import { HourMinuteCascader } from '../../schedule-enhanced/HourMinuteCascader';
import { toast } from 'sonner@2.0.3';
import type { BusinessTripRule } from './BusinessTripRuleManagement';

interface AddBusinessTripRuleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddRule: (rule: Omit<BusinessTripRule, 'id'>) => void;
}

export function AddBusinessTripRuleSheet({ open, onOpenChange, onAddRule }: AddBusinessTripRuleSheetProps) {
  const [ruleName, setRuleName] = useState('');
  const [needCheckIn, setNeedCheckIn] = useState(false);
  const [selectedScope, setSelectedScope] = useState('考勤组');
  
  // 考勤组选择相关状态
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  
  // 负责人选择相关状态
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [selectedPersons, setSelectedPersons] = useState<SelectedPerson[]>([
    { id: '1', name: '孙成', avatar: '孙', avatarColor: '#FFB800' }
  ]);
  
  // 打卡规则选择
  const [checkInRule, setCheckInRule] = useState<'auto' | 'manual'>('auto');
  
  // 打卡时间范围状态
  const [beforeStartTime, setBeforeStartTime] = useState('0小时30分钟');
  const [afterEndTime, setAfterEndTime] = useState('0小时30分钟');
  const [showBeforeStartTimePicker, setShowBeforeStartTimePicker] = useState(false);
  const [showAfterEndTimePicker, setShowAfterEndTimePicker] = useState(false);
  const beforeStartTimeButtonRef = useRef<HTMLButtonElement>(null);
  const afterEndTimeButtonRef = useRef<HTMLButtonElement>(null);
  const [beforeStartTimePosition, setBeforeStartTimePosition] = useState({ top: 0, left: 0 });
  const [afterEndTimePosition, setAfterEndTimePosition] = useState({ top: 0, left: 0 });
  
  // 应用范围下拉框状态
  const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);
  const scopeSelectRef = useRef<HTMLDivElement>(null);

  // ===== Dirty Tracking - 初始表单数据 =====
  const [initialFormData, setInitialFormData] = useState<any>(null);
  
  // 打开时保存初始数据
  useEffect(() => {
    if (open && !initialFormData) {
      setInitialFormData({
        ruleName: '',
        needCheckIn: false,
        selectedScope: '考勤组',
        selectedAttendanceGroups: [],
        checkInRule: 'auto',
        beforeStartTime: '0小时30分钟',
        afterEndTime: '0小时30分钟',
      });
    } else if (!open && initialFormData) {
      setInitialFormData(null);
    }
  }, [open]);

  // Dirty检测
  const isDirty = useMemo(() => {
    if (!initialFormData) return false;
    
    return (
      ruleName !== initialFormData.ruleName ||
      needCheckIn !== initialFormData.needCheckIn ||
      selectedScope !== initialFormData.selectedScope ||
      selectedAttendanceGroups.length !== initialFormData.selectedAttendanceGroups.length ||
      checkInRule !== initialFormData.checkInRule ||
      beforeStartTime !== initialFormData.beforeStartTime ||
      afterEndTime !== initialFormData.afterEndTime
    );
  }, [
    initialFormData,
    ruleName,
    needCheckIn,
    selectedScope,
    selectedAttendanceGroups,
    checkInRule,
    beforeStartTime,
    afterEndTime,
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

  return (
    <>
      <DrawerSidebar
        isOpen={open}
        onClose={() => onOpenChange(false)}
        title="新增外出、出差规则"
        hasUnsavedChanges={isDirty}
        confirmMessage="你修改的设置尚未保存，确定要离开吗？"
        footer={
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', width: '100%', padding: '16px' }}>
            <button
              onClick={() => onOpenChange(false)}
              style={{
                height: '32px',
                padding: '0 15px',
                border: '1px solid #D9D9D9',
                borderRadius: '4px',
                backgroundColor: '#FFFFFF',
                color: '#595959',
                fontSize: '14px',
                cursor: 'pointer',
                fontWeight: 'normal'
              }}
            >
              取消
            </button>
            <button
              onClick={() => {
                // 验证规则名称
                if (!ruleName.trim()) {
                  toast.error('规则名称不能为空');
                  return;
                }
                
                // 生成规则内容描述
                let content = '';
                if (needCheckIn) {
                  content = '外出、出差需打卡\n';
                  if (checkInRule === 'auto') {
                    content += '根据班次的上下班时间打卡';
                  } else {
                    content += '离岗或到岗需打卡\n';
                    content += `外出、出差打卡时间范围：开始前${beforeStartTime}，结束后${afterEndTime}`;
                  }
                } else {
                  content = '外出、出差无需打卡';
                }
                
                // 生成应用范围描述
                let scope = '';
                if (selectedAttendanceGroups.length === 0) {
                  scope = '未使用';
                } else if (selectedAttendanceGroups.length === 1) {
                  scope = selectedAttendanceGroups[0].name;
                } else {
                  scope = `${selectedAttendanceGroups.length}个考勤组`;
                }
                
                // 验证通过，关闭侧边栏并保存
                onAddRule({
                  name: ruleName,
                  content,
                  scope,
                  needCheckIn,
                  checkInRule,
                  beforeStartTime,
                  afterEndTime
                });
                
                onOpenChange(false);
                
                // 重置表单
                setRuleName('');
                setNeedCheckIn(false);
                setSelectedScope('考勤组');
                setSelectedAttendanceGroups([]);
                setSelectedPersons([{ id: '1', name: '孙成', avatar: '孙', avatarColor: '#FFB800' }]);
                setCheckInRule('auto');
                setBeforeStartTime('0小时30分钟');
                setAfterEndTime('0小时30分钟');
              }}
              style={{
                height: '32px',
                padding: '0 15px',
                border: 'none',
                borderRadius: '4px',
                backgroundColor: '#0089FF',
                color: '#FFFFFF',
                fontSize: '14px',
                cursor: 'pointer',
                fontWeight: 'normal'
              }}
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

          {/* 外出、出差需打卡 */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ fontSize: '14px', color: '#000000' }}>
                外出、出差需打卡
                <span style={{ display: 'inline-block', marginLeft: '4px', verticalAlign: 'middle' }}>
                  <InfoTooltip content="关闭外出、出差需打卡开关，则全天外出、出差的员工将不被计入手机考勤统计的「应到但未打卡」人员" />
                </span>
              </label>
              <Switch
                checked={needCheckIn}
                onCheckedChange={setNeedCheckIn}
                className="data-[state=checked]:bg-blue-500"
              />
            </div>

            {/* 打卡规则卡片 */}
            {needCheckIn && (
              <div style={{
                width: '560px',
                backgroundColor: '#F2F2F6',
                borderRadius: '4px',
                padding: '12px',
                marginTop: '12px'
              }}>
                <div style={{ fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
                  打卡规则
                </div>
                <div style={{ display: 'flex', gap: '16px', marginBottom: checkInRule === 'manual' ? '12px' : '0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="checkInRule"
                      value="auto"
                      checked={checkInRule === 'auto'}
                      onChange={(e) => setCheckInRule(e.target.value as 'auto' | 'manual')}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '14px', color: '#000000' }}>根据班次的上下班时间打卡</span>
                    <LightTooltip 
                      content={
                        <div>
                          <div style={{ color: '#000000', marginBottom: '4px' }}>
                            该规则需开启允许外勤打卡，适用于全天外出，出差的场景
                          </div>
                          <div style={{ color: '#8C8C8C' }}>
                            例：班次是9:00-18:00，则员工需打9:00上班卡，18:00下班卡，不打卡不记为出勤工时
                          </div>
                        </div>
                      }
                      maxWidth={320}
                      align="center"
                    >
                      <svg 
                        t="1768888942713" 
                        className="icon" 
                        viewBox="0 0 1024 1024" 
                        version="1.1" 
                        xmlns="http://www.w3.org/2000/svg" 
                        width={16} 
                        height={16}
                        style={{ marginLeft: '2px' }}
                      >
                        <path 
                          d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" 
                          fill="#9CA3AF"
                        />
                      </svg>
                    </LightTooltip>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="checkInRule"
                      value="manual"
                      checked={checkInRule === 'manual'}
                      onChange={(e) => setCheckInRule(e.target.value as 'auto' | 'manual')}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '14px', color: '#000000' }}>离岗或到岗需打卡</span>
                    <LightTooltip 
                      content={
                        <div>
                          <div style={{ color: '#000000', marginBottom: '4px' }}>
                            该规则适用于非全天外出，出差，且不允许外勤打卡的场景
                          </div>
                          <div style={{ color: '#8C8C8C' }}>
                            例：班次是9:00-18:00，外出申请是9:00-10:00，则9:00无需打卡，10点回公司时打上班卡，不打卡会记为缺卡，晚于10点回公司会记为迟到
                          </div>
                        </div>
                      }
                      maxWidth={320}
                      align="center"
                    >
                      <svg 
                        t="1768888942713" 
                        className="icon" 
                        viewBox="0 0 1024 1024" 
                        version="1.1" 
                        xmlns="http://www.w3.org/2000/svg" 
                        width={16} 
                        height={16}
                        style={{ marginLeft: '2px' }}
                      >
                        <path 
                          d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" 
                          fill="#9CA3AF"
                        />
                      </svg>
                    </LightTooltip>
                  </label>
                </div>

                {/* 打卡时间范围 - 仅在选择"离岗或到岗需打卡"时显示 */}
                {checkInRule === 'manual' && (
                  <div>
                    <div style={{ 
                      fontSize: '14px',
                      color: '#000000',
                      marginBottom: '8px'
                    }}>
                      打卡时间范围
                    </div>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '8px',
                      fontSize: '14px',
                      color: '#000000'
                    }}>
                      <span>开始前</span>
                      <button
                        ref={beforeStartTimeButtonRef}
                        onClick={() => {
                          if (beforeStartTimeButtonRef.current) {
                            const rect = beforeStartTimeButtonRef.current.getBoundingClientRect();
                            setBeforeStartTimePosition({ top: rect.bottom, left: rect.left });
                          }
                          setShowBeforeStartTimePicker(!showBeforeStartTimePicker);
                        }}
                        style={{
                          width: '140px',
                          height: '32px',
                          padding: '0 11px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #D9D9D9',
                          borderRadius: '5px',
                          fontSize: '14px',
                          color: '#000000',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <span>{beforeStartTime}</span>
                        <svg viewBox="64 64 896 896" focusable="false" width="12" height="12" fill="currentColor" style={{ color: 'rgba(0, 0, 0, 0.25)' }}>
                          <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                        </svg>
                      </button>
                      <span>至结束后</span>
                      <button
                        ref={afterEndTimeButtonRef}
                        onClick={() => {
                          if (afterEndTimeButtonRef.current) {
                            const rect = afterEndTimeButtonRef.current.getBoundingClientRect();
                            setAfterEndTimePosition({ top: rect.bottom, left: rect.left });
                          }
                          setShowAfterEndTimePicker(!showAfterEndTimePicker);
                        }}
                        style={{
                          width: '140px',
                          height: '32px',
                          padding: '0 11px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #D9D9D9',
                          borderRadius: '5px',
                          fontSize: '14px',
                          color: '#000000',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <span>{afterEndTime}</span>
                        <svg viewBox="64 64 896 896" focusable="false" width="12" height="12" fill="currentColor" style={{ color: 'rgba(0, 0, 0, 0.25)' }}>
                          <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </DrawerSidebar>

      {/* 考勤组选择器 */}
      {showAttendanceGroupSelector && (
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
          multiple={true}
        />
      )}

      {/* 开始前时间选择器 */}
      {showBeforeStartTimePicker && (
        <HourMinuteCascader
          value={beforeStartTime}
          onChange={(val) => setBeforeStartTime(val)}
          onClose={() => setShowBeforeStartTimePicker(false)}
          position={beforeStartTimePosition}
          buttonRef={beforeStartTimeButtonRef}
          hideNotSet={true}
        />
      )}

      {/* 结束后时间选择器 */}
      {showAfterEndTimePicker && (
        <HourMinuteCascader
          value={afterEndTime}
          onChange={(val) => setAfterEndTime(val)}
          onClose={() => setShowAfterEndTimePicker(false)}
          position={afterEndTimePosition}
          buttonRef={afterEndTimeButtonRef}
          hideNotSet={true}
        />
      )}
    </>
  );
}