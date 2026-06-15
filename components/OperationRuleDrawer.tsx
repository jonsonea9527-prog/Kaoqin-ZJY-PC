import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { DrawerSidebar } from './schedule-enhanced/shared/DrawerSidebar';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from './schedule-enhanced/shared/AttendanceGroupSelector';
import noScheduleImage from 'figma:asset/47da73d2b5e634af17af5d03084edebae15be814.png';
import cannotClockImage from 'figma:asset/044757a6d127864b52075ca8042bd81a540142ea.png';
import employeeStatsImage from 'figma:asset/8299af0147c0dc2534efc85786428c9a4f79a46c.png';
import commonPhoneImage from 'figma:asset/ae833bb1fd045daca11580f0117ace03ba849985.png';

interface OperationRuleDrawerProps {
  open: boolean;
  onClose: () => void;
  editingRule?: any;
}

// 信息图标SVG组件 - 定义在模块级别以保持稳定引用，避免每次渲染重新创建导致DOM节点重建
const InfoIconSvg = () => (
  <svg 
    t="1766133199794" 
    viewBox="0 0 1024 1024" 
    version="1.1" 
    xmlns="http://www.w3.org/2000/svg" 
    width="16" 
    height="16"
    style={{ color: 'rgba(25, 31, 37, 0.56)', cursor: 'pointer', flexShrink: 0 }}
  >
    <path 
      d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" 
      fill="currentColor"
    />
  </svg>
);

// 通用浮窗位置计算函数
function calcTooltipPosition(iconEl: HTMLElement) {
  const rect = iconEl.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const tooltipHeight = 433;
  const spaceBelow = viewportHeight - rect.bottom;
  if (spaceBelow < tooltipHeight + 20) {
    return { top: rect.top - tooltipHeight - 20, right: rect.right, placement: 'top' as const };
  } else {
    return { top: rect.bottom + 20, right: rect.right, placement: 'bottom' as const };
  }
}

export function OperationRuleDrawer({ open, onClose, editingRule }: OperationRuleDrawerProps) {
  const [ruleName, setRuleName] = useState('');
  const [applyScope, setApplyScope] = useState('考勤组');
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [showScopeDropdown, setShowScopeDropdown] = useState(false);
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  
  // 控制"未排班"提示浮窗的显示
  const [showNoScheduleTooltip, setShowNoScheduleTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState<{ top: number; right: number; placement: 'top' | 'bottom' }>({
    top: 0,
    right: 0,
    placement: 'top'
  });
  const noScheduleIconRef = useRef<HTMLDivElement>(null);
  
  // 控制"无法打卡"提示浮窗的显示
  const [showCannotClockTooltip, setShowCannotClockTooltip] = useState(false);
  const [cannotClockTooltipPosition, setCannotClockTooltipPosition] = useState<{ top: number; right: number; placement: 'top' | 'bottom' }>({
    top: 0,
    right: 0,
    placement: 'top'
  });
  const cannotClockIconRef = useRef<HTMLDivElement>(null);
  
  // 控制"员工统计"提示浮窗的显示
  const [showEmployeeStatsTooltip, setShowEmployeeStatsTooltip] = useState(false);
  const [employeeStatsTooltipPosition, setEmployeeStatsTooltipPosition] = useState<{ top: number; right: number; placement: 'top' | 'bottom' }>({
    top: 0,
    right: 0,
    placement: 'top'
  });
  const employeeStatsIconRef = useRef<HTMLDivElement>(null);
  
  // 控制"考勤常用手机"提示浮窗的显示
  const [showCommonPhoneTooltip, setShowCommonPhoneTooltip] = useState(false);
  const [commonPhoneTooltipPosition, setCommonPhoneTooltipPosition] = useState<{ top: number; right: number; placement: 'top' | 'bottom' }>({
    top: 0,
    right: 0,
    placement: 'top'
  });
  const commonPhoneIconRef = useRef<HTMLDivElement>(null);
  
  // 联系人设置状态
  const [contactSettings, setContactSettings] = useState({
    noSchedule: { contact: '联系管理员', includeAdmin: true },
    cannotClock: { contact: '联系管理员', includeAdmin: true },
    employeeStats: { contact: '联系管理员', includeAdmin: true },
    commonPhone: { contact: '联系管理员', includeAdmin: true }
  });

  const [showDropdowns, setShowDropdowns] = useState({
    noSchedule: false,
    cannotClock: false,
    employeeStats: false,
    commonPhone: false
  });

  // 初始状态（用于检测是否有未保存的更改）
  const [initialState, setInitialState] = useState({
    ruleName: '',
    applyScope: '考勤组',
    selectedAttendanceGroups: [] as SelectedAttendanceGroup[],
    contactSettings: {
      noSchedule: { contact: '联系管理员', includeAdmin: true },
      cannotClock: { contact: '联系管理员', includeAdmin: true },
      employeeStats: { contact: '联系管理员', includeAdmin: true },
      commonPhone: { contact: '联系管理员', includeAdmin: true }
    }
  });

  // 当编辑规则时，填充表单数据
  useEffect(() => {
    if (editingRule) {
      setRuleName(editingRule.name || '');
    } else {
      setRuleName('');
      setApplyScope('考勤组');
      setSelectedAttendanceGroups([]);
      setContactSettings({
        noSchedule: { contact: '联系管理员', includeAdmin: true },
        cannotClock: { contact: '联系管理员', includeAdmin: true },
        employeeStats: { contact: '联系管理员', includeAdmin: true },
        commonPhone: { contact: '联系管理员', includeAdmin: true }
      });
    }
    
    // 关闭抽屉时清理所有浮窗状态
    if (!open) {
      setShowNoScheduleTooltip(false);
      setShowCannotClockTooltip(false);
      setShowEmployeeStatsTooltip(false);
      setShowCommonPhoneTooltip(false);
    }
    
    // 保存初始状态
    if (open) {
      setInitialState({
        ruleName: editingRule?.name || '',
        applyScope: '考勤组',
        selectedAttendanceGroups: [],
        contactSettings: {
          noSchedule: { contact: '联系管理员', includeAdmin: true },
          cannotClock: { contact: '联系管理员', includeAdmin: true },
          employeeStats: { contact: '联系管理员', includeAdmin: true },
          commonPhone: { contact: '联系管理员', includeAdmin: true }
        }
      });
    }
  }, [editingRule, open]);

  // 检测是否有未保存的更改
  const hasUnsavedChanges = () => {
    if (!open) return false;
    
    // 检查规则名称
    if (ruleName !== initialState.ruleName) return true;
    
    // 检查应用范围
    if (applyScope !== initialState.applyScope) return true;
    
    // 检查考勤组选择
    if (selectedAttendanceGroups.length !== initialState.selectedAttendanceGroups.length) return true;
    if (selectedAttendanceGroups.some((g, i) => g.id !== initialState.selectedAttendanceGroups[i]?.id)) return true;
    
    // 检查联系人设置
    const keys = Object.keys(contactSettings) as Array<keyof typeof contactSettings>;
    for (const key of keys) {
      if (contactSettings[key].contact !== initialState.contactSettings[key].contact) return true;
      if (contactSettings[key].includeAdmin !== initialState.contactSettings[key].includeAdmin) return true;
    }
    
    return false;
  };

  const handleSubmit = () => {
    console.log('提交运维规则', { ruleName, applyScope, selectedAttendanceGroups, contactSettings });
    onClose();
  };

  const contactOptions = ['联系主管', '联系管理员'];

  // 渲染考勤组标签（完全复刻 AddHolidayRuleSheet.tsx 的样式）
  const renderAttendanceGroupTags = () => {
    const totalCount = selectedAttendanceGroups.length;
    
    // 大于5个标签时，只显示前4个 + 一个"+N个..."标签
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

  const renderContactRow = (
    key: keyof typeof contactSettings,
    label: string,
    dropdownKey: keyof typeof showDropdowns
  ) => {
    // 处理"未排班"鼠标进入事件，计算浮窗位置
    const handleNoScheduleMouseEnter = () => {
      if (noScheduleIconRef.current) {
        const position = calcTooltipPosition(noScheduleIconRef.current);
        setTooltipPosition(position);
        setShowNoScheduleTooltip(true);
      }
    };

    // 处理"无法打卡"鼠标进入事件，计算浮窗位置
    const handleCannotClockMouseEnter = () => {
      if (cannotClockIconRef.current) {
        const position = calcTooltipPosition(cannotClockIconRef.current);
        setCannotClockTooltipPosition(position);
        setShowCannotClockTooltip(true);
      }
    };

    // 处理"员工统计"鼠标进入事件，计算浮窗位置
    const handleEmployeeStatsMouseEnter = () => {
      if (employeeStatsIconRef.current) {
        const position = calcTooltipPosition(employeeStatsIconRef.current);
        setEmployeeStatsTooltipPosition(position);
        setShowEmployeeStatsTooltip(true);
      }
    };

    // 处理"考勤常用手机"��标进入事件，计算浮窗位置
    const handleCommonPhoneMouseEnter = () => {
      if (commonPhoneIconRef.current) {
        const position = calcTooltipPosition(commonPhoneIconRef.current);
        setCommonPhoneTooltipPosition(position);
        setShowCommonPhoneTooltip(true);
      }
    };

    return (
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', width: '112px', flexShrink: 0 }}>
            <label style={{ fontSize: '14px', color: '#191F25', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
              {label}
              {key === 'noSchedule' ? (
                <div 
                  style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', marginLeft: '4px', width: '16px', height: '16px' }}
                  onMouseEnter={handleNoScheduleMouseEnter}
                  onMouseLeave={() => setShowNoScheduleTooltip(false)}
                  ref={noScheduleIconRef}
                >
                  <InfoIconSvg />
                </div>
              ) : key === 'cannotClock' ? (
                <div 
                  style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', marginLeft: '4px', width: '16px', height: '16px' }}
                  onMouseEnter={handleCannotClockMouseEnter}
                  onMouseLeave={() => setShowCannotClockTooltip(false)}
                  ref={cannotClockIconRef}
                >
                  <InfoIconSvg />
                </div>
              ) : key === 'employeeStats' ? (
                <div 
                  style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', marginLeft: '4px', width: '16px', height: '16px' }}
                  onMouseEnter={handleEmployeeStatsMouseEnter}
                  onMouseLeave={() => setShowEmployeeStatsTooltip(false)}
                  ref={employeeStatsIconRef}
                >
                  <InfoIconSvg />
                </div>
              ) : key === 'commonPhone' ? (
                <div 
                  style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', marginLeft: '4px', width: '16px', height: '16px' }}
                  onMouseEnter={handleCommonPhoneMouseEnter}
                  onMouseLeave={() => setShowCommonPhoneTooltip(false)}
                  ref={commonPhoneIconRef}
                >
                  <InfoIconSvg />
                </div>
              ) : (
                <div style={{ marginLeft: '4px', display: 'inline-flex', alignItems: 'center' }}>
                  <InfoIconSvg />
                </div>
              )}
            </label>
          </div>
          <div style={{ position: 'relative', width: '157px', flexShrink: 0 }}>
            <div
              onClick={() => setShowDropdowns({ ...showDropdowns, [dropdownKey]: !showDropdowns[dropdownKey] })}
              className="operation-rule-select"
              style={{
                padding: '0 12px',
                height: '32px',
                border: '1px solid #d9d9d9',
                borderRadius: '5px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#fff'
              }}
            >
              <span style={{ fontSize: '14px', color: '#333' }}>{contactSettings[key].contact}</span>
              <ChevronDown size={14} style={{ color: '#8c8c8c' }} />
            </div>
            {showDropdowns[dropdownKey] && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                backgroundColor: '#fff',
                border: '1px solid #E8E8E8',
                borderRadius: '5px',
                marginTop: '4px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                zIndex: 1000
              }}>
                {contactOptions.map(option => (
                  <div
                    key={option}
                    className="operation-rule-dropdown-option"
                    onClick={() => {
                      setContactSettings({
                        ...contactSettings,
                        [key]: { ...contactSettings[key], contact: option }
                      });
                      setShowDropdowns({ ...showDropdowns, [dropdownKey]: false });
                    }}
                    style={{
                      padding: '0 12px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      cursor: 'pointer',
                      fontSize: '14px',
                      color: '#333'
                    }}
                  >
                    {option}
                  </div>
                ))}
              </div>
            )}
          </div>
          {contactSettings[key].contact === '联系管理员' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={contactSettings[key].includeAdmin}
                  onChange={(e) => {
                    setContactSettings({
                      ...contactSettings,
                      [key]: { ...contactSettings[key], includeAdmin: e.target.checked }
                    });
                  }}
                  style={{
                    width: '16px',
                    height: '16px',
                    accentColor: '#0089FF',
                    cursor: 'pointer'
                  }}
                />
              </label>
              <span style={{ fontSize: '14px', color: '#191F25', whiteSpace: 'nowrap' }}>包含主管理员</span>
            </div>
          )}
        </div>
        {/* 提示文字 - 仅在选择"联系主管"时显示 */}
        {contactSettings[key].contact === '联系主管' && (
          <div style={{ display: 'flex', alignItems: 'center', marginTop: '4px' }}>
            <div style={{ width: '112px', flexShrink: 0 }}></div>
            <div style={{ fontSize: '12px', color: '#86909C', marginLeft: '12px' }}>
              如果未设置主管，则仍联系考勤管理员。
            </div>
          </div>
        )}
      </div>
    );
  };

  // 底部按钮区域
  const footerContent = (
    <div style={{ display: 'flex', gap: '12px' }}>
      <button
        onClick={onClose}
        className="operation-rule-btn-cancel"
        style={{
          height: '32px',
          padding: '0 24px',
          border: '1px solid #d9d9d9',
          borderRadius: '5px',
          backgroundColor: '#fff',
          cursor: 'pointer',
          fontSize: '14px',
          color: '#333'
        }}
      >
        取消
      </button>
      <button
        onClick={handleSubmit}
        disabled={!ruleName.trim()}
        className={ruleName.trim() ? 'operation-rule-btn-primary' : ''}
        style={{
          height: '32px',
          padding: '0 24px',
          border: 'none',
          borderRadius: '5px',
          backgroundColor: ruleName.trim() ? '#0089FF' : '#d9d9d9',
          color: '#fff',
          cursor: ruleName.trim() ? 'pointer' : 'not-allowed',
          fontSize: '14px'
        }}
      >
        确定
      </button>
    </div>
  );

  return (
    <>
      <DrawerSidebar
        isOpen={open}
        onClose={onClose}
        title={editingRule ? '编辑运维规则' : '新增运维规则'}
        width="640px"
        footer={footerContent}
        hasUnsavedChanges={hasUnsavedChanges()}
        confirmMessage="您有未保存的更改，确定要关闭吗？"
      >
        {/* 内容区 - 标边距 24px */}
        <div style={{ padding: '24px' }}>
          {/* 规则名称 */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#333' }}>
              <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
              规则名称
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={ruleName}
                onChange={(e) => {
                  if (e.target.value.length <= 30) {
                    setRuleName(e.target.value);
                  }
                }}
                placeholder="请输入"
                className="operation-rule-input"
                style={{
                  width: '244px',
                  height: '32px',
                  padding: '0 80px 0 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              <div style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '12px',
                color: '#8c8c8c',
                pointerEvents: 'none'
              }}>
                <span style={{ color: ruleName.length >= 30 ? '#ff4d4f' : '#8c8c8c' }}>
                  {ruleName.length}
                </span>
                <span>/30</span>
              </div>
            </div>
          </div>

          {/* 应用范围 */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#333' }}>
              应用范围
            </label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: '120px', flexShrink: 0 }}>
                <div
                  onClick={() => setShowScopeDropdown(!showScopeDropdown)}
                  className="operation-rule-select"
                  style={{
                    padding: '0 12px',
                    height: '32px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#fff'
                  }}
                >
                  <span style={{ fontSize: '14px', color: '#333' }}>{applyScope}</span>
                  <ChevronDown size={14} style={{ color: '#8c8c8c' }} />
                </div>
                {showScopeDropdown && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: '#fff',
                    border: '1px solid #E8E8E8',
                    borderRadius: '5px',
                    marginTop: '4px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                    zIndex: 1000
                  }}>
                    {['考勤组'].map(option => (
                      <div
                        key={option}
                        className="operation-rule-dropdown-option"
                        onClick={() => {
                          setApplyScope(option);
                          setShowScopeDropdown(false);
                          // 切换选项时清空之前选择
                          setSelectedAttendanceGroups([]);
                        }}
                        style={{
                          padding: '0 12px',
                          height: '32px',
                          display: 'flex',
                          alignItems: 'center',
                          cursor: 'pointer',
                          fontSize: '14px',
                          color: option === applyScope ? '#0089FF' : '#333'
                        }}
                      >
                        {option}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {applyScope !== '全公司' && (
                <button
                  onClick={() => setShowAttendanceGroupSelector(true)}
                  className="operation-rule-select"
                  style={{
                    width: '432px',
                    height: '32px',
                    padding: '0 12px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '5px',
                    backgroundColor: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '14px',
                    color: selectedAttendanceGroups.length > 0 ? '#333' : '#bfbfbf',
                    textAlign: 'left',
                    overflow: 'hidden'
                  }}
                >
                  {selectedAttendanceGroups.length > 0 
                    ? renderAttendanceGroupTags()
                    : <span>未设置</span>}
                  <ChevronDown size={14} style={{ color: '#8c8c8c', flexShrink: 0, marginLeft: '8px' }} />
                </button>
              )}
            </div>
          </div>

          {/* 联系人设置 */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '16px', fontSize: '14px', color: '#333' }}>
              联系人设置
            </label>
            <div>
              {renderContactRow('noSchedule', '未排班', 'noSchedule')}
              {renderContactRow('cannotClock', '无法打卡', 'cannotClock')}
              {renderContactRow('employeeStats', '员工统计', 'employeeStats')}
              {renderContactRow('commonPhone', '考勤常用手机', 'commonPhone')}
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

      {/* 未排班提示浮窗 - 使用 Portal 渲染 */}
      {showNoScheduleTooltip && createPortal(
        <div
          style={{
            position: 'fixed',
            top: `${tooltipPosition.top}px`,
            right: `${window.innerWidth - tooltipPosition.right}px`,
            width: '560px',
            height: '433px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 16px rgba(0,0,0,0.15)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '26px 24px',
            pointerEvents: 'none'
          }}
        >
          <img 
            src={noScheduleImage} 
            alt="未排班示例" 
            style={{ 
              width: '512px', 
              height: '381px',
              objectFit: 'contain'
            }} 
          />
        </div>,
        document.body
      )}

      {/* 无法打卡提示浮窗 - 使用 Portal 渲染 */}
      {showCannotClockTooltip && createPortal(
        <div
          style={{
            position: 'fixed',
            top: `${cannotClockTooltipPosition.top}px`,
            right: `${window.innerWidth - cannotClockTooltipPosition.right}px`,
            width: '560px',
            height: '433px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 16px rgba(0,0,0,0.15)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '26px 24px',
            pointerEvents: 'none'
          }}
        >
          <img 
            src={cannotClockImage} 
            alt="无法打卡示例" 
            style={{ 
              width: '512px', 
              height: '381px',
              objectFit: 'contain'
            }} 
          />
        </div>,
        document.body
      )}

      {/* 员工统计提示浮窗 - 使用 Portal 渲染 */}
      {showEmployeeStatsTooltip && createPortal(
        <div
          style={{
            position: 'fixed',
            top: `${employeeStatsTooltipPosition.top}px`,
            right: `${window.innerWidth - employeeStatsTooltipPosition.right}px`,
            width: '560px',
            height: '433px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 16px rgba(0,0,0,0.15)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '26px 24px',
            pointerEvents: 'none'
          }}
        >
          <img 
            src={employeeStatsImage} 
            alt="员工统计示例" 
            style={{ 
              width: '512px', 
              height: '381px',
              objectFit: 'contain'
            }} 
          />
        </div>,
        document.body
      )}

      {/* 考勤常用手机提示浮窗 - 使用 Portal 渲染 */}
      {showCommonPhoneTooltip && createPortal(
        <div
          style={{
            position: 'fixed',
            top: `${commonPhoneTooltipPosition.top}px`,
            right: `${window.innerWidth - commonPhoneTooltipPosition.right}px`,
            width: '560px',
            height: '433px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 16px rgba(0,0,0,0.15)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '26px 24px',
            pointerEvents: 'none'
          }}
        >
          <img 
            src={commonPhoneImage} 
            alt="考勤常用手机示例" 
            style={{ 
              width: '512px', 
              height: '381px',
              objectFit: 'contain'
            }} 
          />
        </div>,
        document.body
      )}

      {/* CSS 样式 - 使用 CSS hover 替代 onMouseEnter/onMouseLeave */}
      <style>{`
        .operation-rule-input:focus {
          border-color: #0089FF !important;
        }
        .operation-rule-input::placeholder {
          color: #bfbfbf;
        }
        .operation-rule-select:hover {
          border-color: #0089FF !important;
        }
        .operation-rule-dropdown-option:hover {
          background-color: #F5F5F5;
        }
        .operation-rule-btn-cancel:hover {
          border-color: #0089FF !important;
          color: #0089FF !important;
        }
        .operation-rule-btn-primary:hover {
          background-color: #29A2FF !important;
        }
      `}</style>
    </>
  );
}