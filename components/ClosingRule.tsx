import { ChevronLeft, Plus, Info } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from './schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal } from './schedule-enhanced/PersonSelectorModal';
import { TimeSelectDropdown } from './schedule-enhanced/TimeSelectDropdown';
import { DaySelectDropdown } from './schedule-enhanced/DaySelectDropdown';
import { PersonRoleSelector, SelectedItem } from './schedule-enhanced/shared/PersonRoleSelector';
import { DatePicker } from './schedule-enhanced/shared/DatePicker';
import { StandardDrawer } from './shared/StandardDrawer';
import { User } from 'lucide-react';
import { InfoTooltip } from './ui/info-tooltip';

interface ClosingRuleProps {
  onBack: () => void;
}

// 人员类型定义
interface Person {
  id: string;
  name: string;
  avatar: string;
  avatarColor?: string;
}

interface RuleData {
  id: number;
  name: string;
  enabled: boolean;
  closingTime?: string;
  closingRange?: string;
  applyScope: string;
  isDefault?: boolean;
  isUnused?: boolean;
}

interface UnlockData {
  id: number;
  employeeName: string;
  unlockEndTime: string;
}

export function ClosingRule({ onBack }: ClosingRuleProps) {
  const [activeTab, setActiveTab] = useState<'manage' | 'unlock'>('manage');
  const [showDrawer, setShowDrawer] = useState(false);
  const [showUnlockDrawer, setShowUnlockDrawer] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteRuleId, setDeleteRuleId] = useState<number | null>(null);
  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);
  const [showDeleteUnlockModal, setShowDeleteUnlockModal] = useState(false);
  const [deleteUnlockId, setDeleteUnlockId] = useState<number | null>(null);
  const [editingUnlockId, setEditingUnlockId] = useState<number | null>(null);
  
  // 表单状态 - 封账规则
  const [ruleName, setRuleName] = useState('');
  const [scopeType, setScopeType] = useState('考勤组');
  const [scopeValue, setScopeValue] = useState('未设置');
  const [responsible, setResponsible] = useState('孙成');
  const [enableClosing, setEnableClosing] = useState(true);
  const [closingMonth, setClosingMonth] = useState('每个月');
  const [closingDay, setClosingDay] = useState('1日');
  const [closingTime, setClosingTime] = useState('00:00');
  const [rangeStartMonth, setRangeStartMonth] = useState('上月');
  const [rangeStartDay, setRangeStartDay] = useState('1日');
  const [rangeEndMonth, setRangeEndMonth] = useState('上月');
  const [rangeEndDay, setRangeEndDay] = useState('31日');
  
  // 考勤组选择相关状态
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  
  // 人员选择相关状态
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [selectedPersons, setSelectedPersons] = useState<Person[]>([]);

  // 表单状态 - 临时解封
  const [unlockEmployee, setUnlockEmployee] = useState('未设置');
  const [unlockDate, setUnlockDate] = useState('2025-12-06');
  const [unlockTime, setUnlockTime] = useState('08:00');
  
  // 解封人员选择相关状态
  const [showUnlockEmployeeSelector, setShowUnlockEmployeeSelector] = useState(false);
  const [selectedUnlockEmployees, setSelectedUnlockEmployees] = useState<SelectedItem[]>([]);

  // 表单变化检测状态
  const [ruleFormChanged, setRuleFormChanged] = useState(false);
  const [unlockFormChanged, setUnlockFormChanged] = useState(false);

  // 应用范围下拉框状态
  const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);
  const scopeSelectRef = useRef<HTMLDivElement>(null);
  const scopeDropdownRef = useRef<HTMLDivElement>(null);

  // 监听封账规则表单变化
  useEffect(() => {
    const hasChange = ruleName !== '' || 
                      selectedAttendanceGroups.length > 0 || 
                      selectedPersons.length > 0;
    setRuleFormChanged(hasChange);
  }, [ruleName, selectedAttendanceGroups, selectedPersons]);

  // 监听解封表单变化
  useEffect(() => {
    const hasChange = selectedUnlockEmployees.length > 0;
    setUnlockFormChanged(hasChange);
  }, [selectedUnlockEmployees]);

  // 点击外部关闭应用范围下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        scopeSelectRef.current && 
        !scopeSelectRef.current.contains(event.target as Node) &&
        scopeDropdownRef.current &&
        !scopeDropdownRef.current.contains(event.target as Node)
      ) {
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

  // 模拟数据
  const rulesData: RuleData[] = [
    {
      id: 0,
      name: '全公司封帐规则',
      enabled: false,
      applyScope: '全公司（设置了其他规则的除外）',
      isDefault: true,
    },
    {
      id: 1,
      name: '测',
      enabled: true,
      closingTime: '每个月1日00:00',
      closingRange: '上月1日-上月31日',
      applyScope: '测试-晨，全国营销中心（测小组织），佳宇测试考勤组，测试1，黄排排班等20个考勤组',
    },
    {
      id: 2,
      name: '测试-黄',
      enabled: true,
      closingTime: '每个月15日10:00',
      closingRange: '本月1日-月14日',
      applyScope: '',
      isUnused: true,
    },
  ];

  // 解封设置数据
  const unlockData: UnlockData[] = [
    {
      id: 1,
      employeeName: '蔡英俊等1人',
      unlockEndTime: '2025-11-15 13:28',
    },
    {
      id: 2,
      employeeName: '张艳寄1人',
      unlockEndTime: '2025-09-20 08:00',
    },
    {
      id: 3,
      employeeName: '平亚门等2人',
      unlockEndTime: '2025-09-24 08:00',
    },
    {
      id: 4,
      employeeName: '梁平平等1人',
      unlockEndTime: '2025-09-18 08:00',
    },
    {
      id: 5,
      employeeName: '孙成等2人',
      unlockEndTime: '2099-01-01 08:00',
    },
    {
      id: 6,
      employeeName: '韦小宝等1人',
      unlockEndTime: '2024-06-30 08:00',
    },
  ];

  // 保存封账规则
  const handleSaveRule = () => {
    console.log('保存封账规则', {
      ruleName,
      selectedAttendanceGroups,
      selectedPersons,
      enableClosing,
      closingDay,
      closingTime,
      rangeStartMonth,
      rangeStartDay,
      rangeEndMonth,
      rangeEndDay
    });
    setShowDrawer(false);
    // 重置表单
    setRuleName('');
    setSelectedAttendanceGroups([]);
    setSelectedPersons([]);
  };

  // 保存临时解封
  const handleSaveUnlock = () => {
    console.log('保存临时解封', {
      selectedUnlockEmployees,
      unlockDate,
      unlockTime
    });
    setShowUnlockDrawer(false);
    // 重置表单
    setSelectedUnlockEmployees([]);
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
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>封账规则</h1>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 内容区 - 页面标准一规范：距标题栏20px，左右padding 24px */}
        <div style={{ marginTop: '20px', paddingLeft: '24px', paddingRight: '24px' }}>
          {/* Tab 标签页 */}
          <div className="mb-5">
            <div>
              <div className="flex gap-8 border-b border-gray-200">
                <button
                  className={`pb-3 px-1 relative transition-colors ${
                    activeTab === 'manage'
                      ? 'text-[#0089FF]'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  onClick={() => setActiveTab('manage')}
                >
                  <span className="text-sm">封账管理</span>
                  {activeTab === 'manage' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0089FF]"></div>
                  )}
                </button>
                <button
                  className={`pb-3 px-1 relative transition-colors flex items-center gap-1 ${
                    activeTab === 'unlock'
                      ? 'text-[#0089FF]'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  onClick={() => setActiveTab('unlock')}
                >
                  <span className="text-sm">解封设置</span>
                  <InfoTooltip content="针对确实需要在封账后修改考勤结果的员工，可以单独解封。" />
                  {activeTab === 'unlock' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0089FF]"></div>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Tab 内容 */}
          {activeTab === 'manage' ? (
            <div>
              {/* 操作栏 - 页面标准一规范：高度32px */}
              <div style={{ marginBottom: '13px', height: '32px', display: 'flex', alignItems: 'center' }}>
                <button 
                  className="rounded text-sm flex items-center gap-1.5 hover:opacity-90 transition-opacity"
                  style={{ 
                    backgroundColor: '#1890FF',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0 16px',
                    fontSize: '14px',
                    height: '30px'
                  }}
                  onClick={() => setShowDrawer(true)}
                >
                  <Plus className="w-4 h-4" />
                  <span>新增封账规则</span>
                </button>
              </div>

              {/* 表格 - 页面标准一规范 */}
              <div className="bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px]" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F1F2F3' }}>
                        <th 
                          className="px-4 text-left text-sm sticky left-0 z-10"
                          style={{ 
                            color: '#171A1D99', 
                            fontWeight: 500,
                            height: '42px',
                            borderBottom: '1px solid #F0F0F0',
                            backgroundColor: '#F1F2F3',
                            width: '200px'
                          }}
                        >
                          规则名称
                        </th>
                        <th 
                          className="px-4 text-left text-sm"
                          style={{ 
                            color: '#171A1D99', 
                            fontWeight: 500,
                            height: '42px',
                            borderBottom: '1px solid #F0F0F0',
                            width: '360px'
                          }}
                        >
                          规则内容
                        </th>
                        <th 
                          className="px-4 text-left text-sm"
                          style={{ 
                            color: '#171A1D99', 
                            fontWeight: 500,
                            height: '42px',
                            borderBottom: '1px solid #F0F0F0'
                          }}
                        >
                          应用范围
                        </th>
                        <th 
                          className="px-4 text-left text-sm sticky right-0 z-10"
                          style={{ 
                            color: '#171A1D99', 
                            fontWeight: 500,
                            height: '42px',
                            borderBottom: '1px solid #F0F0F0',
                            backgroundColor: '#F1F2F3',
                            width: '104px'
                          }}
                        >
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rulesData.map((rule) => (
                        <tr 
                          key={rule.id} 
                          className="transition-colors"
                          style={{
                            borderBottom: '1px solid #F0F0F0'
                          }}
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
                              <div>封账规则: {rule.enabled ? '已开启' : '未开启'}</div>
                              {rule.closingTime && <div>封账时间: {rule.closingTime}</div>}
                              {rule.closingRange && <div>封账范围：{rule.closingRange}</div>}
                            </div>
                          </td>
                          <td 
                            className="text-sm"
                            style={{ verticalAlign: 'middle', padding: '16px' }}
                          >
                            {rule.isUnused ? (
                              <span style={{ color: '#171A1D99' }}>未使用</span>
                            ) : (
                              <div style={{ color: '#595959' }}>{rule.applyScope}</div>
                            )}
                          </td>
                          <td 
                            className="text-sm sticky right-0 z-10"
                            style={{ verticalAlign: 'middle', backgroundColor: 'inherit', padding: '16px' }}
                          >
                            <div className="flex items-center gap-3">
                              <button
                                className="hover:underline"
                                style={{ color: '#1890FF', fontSize: '14px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                onClick={() => {
                                  setEditingRuleId(rule.id);
                                  setShowDrawer(true);
                                }}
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
                                  padding: 0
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
            </div>
          ) : (
            <div className="pb-16">
              {/* 操作栏 - 页面标准一规范：高度32px */}
              <div style={{ marginBottom: '13px', height: '32px', display: 'flex', alignItems: 'center' }}>
                <button 
                  className="rounded text-sm flex items-center gap-1.5 hover:opacity-90 transition-opacity"
                  style={{ 
                    backgroundColor: '#1890FF',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0 16px',
                    fontSize: '14px',
                    height: '30px'
                  }}
                  onClick={() => setShowUnlockDrawer(true)}
                >
                  <Plus className="w-4 h-4" />
                  <span>新增临时解封</span>
                </button>
              </div>

              {/* 表格 - 页面标准一规范 */}
              <div className="bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F1F2F3' }}>
                        <th 
                          className="px-4 text-left text-sm"
                          style={{ 
                            color: '#171A1D99', 
                            fontWeight: 500,
                            height: '42px',
                            borderBottom: '1px solid #F0F0F0'
                          }}
                        >
                          员工姓名
                        </th>
                        <th 
                          className="px-4 text-left text-sm"
                          style={{ 
                            color: '#171A1D99', 
                            fontWeight: 500,
                            height: '42px',
                            borderBottom: '1px solid #F0F0F0'
                          }}
                        >
                          解封截止时间
                        </th>
                        <th 
                          className="px-4 text-left text-sm"
                          style={{ 
                            color: '#171A1D99', 
                            fontWeight: 500,
                            height: '42px',
                            borderBottom: '1px solid #F0F0F0',
                            width: '100px'
                          }}
                        >
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {unlockData.map((unlock) => (
                        <tr 
                          key={unlock.id} 
                          className="transition-colors"
                          style={{
                            borderBottom: '1px solid #F0F0F0',
                            height: '48px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#EAEBED';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'white';
                          }}
                        >
                          <td 
                            className="px-4 text-sm"
                            style={{ color: '#262626', verticalAlign: 'middle' }}
                          >
                            {unlock.employeeName}
                          </td>
                          <td 
                            className="px-4 text-sm"
                            style={{ color: '#595959', verticalAlign: 'middle' }}
                          >
                            {unlock.unlockEndTime}
                          </td>
                          <td 
                            className="px-4 text-sm"
                            style={{ verticalAlign: 'middle' }}
                          >
                            <div className="flex items-center gap-3">
                              <button
                                className="hover:underline"
                                style={{ color: '#1890FF', fontSize: '14px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                onClick={() => {
                                  setEditingUnlockId(unlock.id);
                                  setShowUnlockDrawer(true);
                                }}
                              >
                                编辑
                              </button>
                              <button
                                className="hover:underline"
                                style={{ color: '#1890FF', fontSize: '14px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                onClick={() => {
                                  setDeleteUnlockId(unlock.id);
                                  setShowDeleteUnlockModal(true);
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
            </div>
          )}
        </div>
      </div>

      {/* 封账规则侧边栏 - 使用 StandardDrawer */}
      <StandardDrawer
        open={showDrawer}
        onOpenChange={setShowDrawer}
        title={editingRuleId !== null ? '编辑封账规则' : '新增封账规则'}
        onConfirm={handleSaveRule}
        onCancel={() => setShowDrawer(false)}
        shouldConfirmClose={ruleFormChanged}
        closeConfirmText="修改的设置尚未保存，确定要离开吗？"
        onInteractOutside={(e) => {
          // 如果有子弹窗打开（如考勤组选择器、人员选择器），阻止关闭侧边栏
          if (showAttendanceGroupSelector || showPersonSelector) {
            e.preventDefault();
          }
        }}
      >
        <div className="px-6 py-6">
        {/* 规则名称 */}
        <div className="mb-6">
          <label className="block mb-2">
            <span className="text-red-500">*</span>
            <span className="text-sm text-gray-900"> 规则名称</span>
          </label>
          <input
            type="text"
            value={ruleName}
            onChange={(e) => setRuleName(e.target.value)}
            className="w-full px-3 border border-gray-300 rounded focus:outline-none focus:border-blue-400 text-sm"
            style={{ height: '32px' }}
            placeholder=""
          />
        </div>

        {/* 应用范围 */}
        <div className="mb-6">
          <label className="block mb-2 text-sm text-gray-900">应用范围</label>
          <div className="flex gap-3">
            <div
              ref={scopeSelectRef}
              className="flex-none px-3 border border-gray-300 rounded bg-white focus:outline-none focus:border-blue-400 text-sm appearance-none cursor-pointer flex items-center"
              style={{
                width: '120px',
                height: '32px',
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundSize: '1.5em 1.5em',
                backgroundRepeat: 'no-repeat'
              }}
              onClick={() => setScopeDropdownOpen(!scopeDropdownOpen)}
            >
              {scopeType}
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
          {scopeDropdownOpen && (
            <div
              ref={scopeDropdownRef}
              className="fixed z-10 bg-white border border-gray-300 rounded shadow-lg"
              style={{
                width: '120px',
                top: scopeSelectRef.current
                  ? `${scopeSelectRef.current.getBoundingClientRect().bottom + 2}px`
                  : '0px',
                left: scopeSelectRef.current
                  ? `${scopeSelectRef.current.getBoundingClientRect().left}px`
                  : '0px',
              }}
            >
              <div
                className="px-3 py-2 cursor-pointer hover:bg-gray-100"
                onClick={() => {
                  setScopeType('考勤组');
                  setScopeDropdownOpen(false);
                }}
              >
                考勤组
              </div>
            </div>
          )}
        </div>

        {/* 负责人 */}
        <div className="mb-6">
          <label className="block mb-2 text-sm text-gray-900 flex items-center gap-1">
            负责人
            <InfoTooltip 
              content="负责人可以删除修改规则并设置应用范围，默认为规则的创建者，也可以添加其他的管理者协同管理"
              iconSize={14}
            />
          </label>
          <button
            onClick={() => setShowPersonSelector(true)}
            style={{
              width: '100%',
              height: '32px',
              padding: '0 11px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #D9D9D9',
              borderRadius: '5px',
              fontSize: '14px',
              color: selectedPersons.length > 0 ? '#000000' : '#BFBFBF',
              textAlign: 'left',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              overflow: 'hidden'
            }}
            className="hover:bg-gray-50 focus:outline-none focus:border-blue-400 transition-colors"
          >
            {selectedPersons.length > 0 ? renderPersonTags() : '未设置'}
          </button>
        </div>

        {/* 封账规则 */}
        <div className="mb-6">
          <label className="block mb-3 text-sm text-gray-900 flex items-center gap-1">
            封账规则
            <InfoTooltip 
              content="开启封账后，封账范围内的考勤结果将封存不允许修改。包含以下操作：请假，外出，出差，加班，补卡申请；员工排班，修改考勤结果等"
              maxWidth={340}
              iconSize={14}
            />
          </label>
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={enableClosing}
              onChange={(e) => setEnableClosing(e.target.checked)}
              className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
              style={{ accentColor: '#1890FF' }}
            />
            <span className="ml-2 text-sm text-gray-900">开启封账</span>
          </label>
        </div>

        {/* 封账时间 - 仅在开启封账时显示 */}
        {enableClosing && (
          <div className="mb-6">
            <label className="block mb-2 text-sm text-gray-900">封账时间</label>
            <div className="flex items-center gap-2">
              <span className="flex-none text-sm text-gray-900">每个月</span>
              <DaySelectDropdown
                value={closingDay}
                onChange={setClosingDay}
                className="flex-none"
              />
              <TimeSelectDropdown
                value={closingTime}
                onChange={setClosingTime}
                className="flex-none"
              />
            </div>
          </div>
        )}

        {/* 封账范围 - 仅在开启封账时显示 */}
        {enableClosing && (
          <>
            <div className="mb-3">
              <label className="block mb-2 text-sm text-gray-900">封账范围</label>
              <div className="flex items-center gap-2">
                <select
                  value={rangeStartMonth}
                  onChange={(e) => setRangeStartMonth(e.target.value)}
                  className="flex-none w-[100px] px-3 border border-gray-300 rounded bg-white focus:outline-none focus:border-blue-400 text-sm appearance-none cursor-pointer"
                  style={{
                    height: '32px',
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.5rem center',
                    backgroundSize: '1.5em 1.5em',
                    backgroundRepeat: 'no-repeat'
                  }}
                >
                  <option>上上月</option>
                  <option>上月</option>
                  <option>本月</option>
                </select>
                <DaySelectDropdown
                  value={rangeStartDay}
                  onChange={setRangeStartDay}
                  className="flex-none"
                />
                <span className="text-sm text-gray-600 flex-none">至</span>
                <select
                  value={rangeEndMonth}
                  onChange={(e) => setRangeEndMonth(e.target.value)}
                  className="flex-none w-[100px] px-3 border border-gray-300 rounded bg-white focus:outline-none focus:border-blue-400 text-sm appearance-none cursor-pointer"
                  style={{
                    height: '32px',
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.5rem center',
                    backgroundSize: '1.5em 1.5em',
                    backgroundRepeat: 'no-repeat'
                  }}
                >
                  <option>上上月</option>
                  <option>上月</option>
                  <option>本月</option>
                </select>
                <DaySelectDropdown
                  value={rangeEndDay}
                  onChange={setRangeEndDay}
                  className="flex-none"
                />
              </div>
            </div>

            {/* 提示文字 */}
            <div className="text-xs text-gray-500 mb-6">
              当月份的最大日期小于设定日期时，按最大日期起算
            </div>
          </>
        )}
        </div>
      </StandardDrawer>

      {/* 临时解封侧边栏 - 使用 StandardDrawer */}
      <StandardDrawer
        open={showUnlockDrawer}
        onOpenChange={setShowUnlockDrawer}
        title={editingUnlockId !== null ? '编辑临时解封' : '新增临时解封'}
        onConfirm={handleSaveUnlock}
        onCancel={() => {
          setShowUnlockDrawer(false);
          setEditingUnlockId(null);
        }}
        shouldConfirmClose={unlockFormChanged}
        closeConfirmText="你修改的设置尚未保存，确定要离开吗？"
        onInteractOutside={(e) => {
          // 如果有子弹窗打开（如人员选择器），阻止关闭侧边栏
          if (showUnlockEmployeeSelector) {
            e.preventDefault();
          }
        }}
      >
        <div className="px-6 py-6">
        {/* 解封人员 */}
        <div className="mb-6">
          <label className="block mb-2">
            <span className="text-red-500">*</span>
            <span className="text-sm text-gray-900"> 解封人员</span>
          </label>
          <div
            onClick={() => setShowUnlockEmployeeSelector(true)}
            className="w-full border border-gray-300 rounded bg-white hover:bg-gray-50 focus:outline-none transition-colors cursor-pointer"
            style={{ 
              height: '32px',
              padding: '0 11px',
              display: 'flex',
              alignItems: 'center',
              fontSize: '14px'
            }}
          >
            {selectedUnlockEmployees.length > 0 ? (
              selectedUnlockEmployees.length > 5 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
                  {selectedUnlockEmployees.slice(0, 4).map(person => (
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
                    +{selectedUnlockEmployees.length - 4}个人员
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
                  {selectedUnlockEmployees.map(person => (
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
              )
            ) : (
              <span style={{ color: 'rgba(0, 0, 0, 0.25)' }}>未设置</span>
            )}
          </div>
        </div>

        {/* 解封截止时间 */}
        <div className="mb-6">
          <label className="block mb-2 text-sm text-gray-900">解封截止时间</label>
          <div className="flex items-center gap-3">
            <DatePicker
              value={unlockDate}
              onChange={(date) => setUnlockDate(date)}
              width="100%"
            />
            <TimeSelectDropdown
              value={unlockTime}
              onChange={setUnlockTime}
            />
          </div>
        </div>
        </div>
      </StandardDrawer>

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

      {/* 人员选择器 */}
      {showPersonSelector && (
        <PersonSelectorModal
          isOpen={showPersonSelector}
          onClose={() => setShowPersonSelector(false)}
          selectedPersons={selectedPersons}
          onConfirm={(persons) => {
            setSelectedPersons(persons);
            setShowPersonSelector(false);
          }}
        />
      )}

      {/* 解封人员选择器 */}
      {showUnlockEmployeeSelector && (
        <PersonRoleSelector
          isOpen={showUnlockEmployeeSelector}
          onClose={() => setShowUnlockEmployeeSelector(false)}
          onConfirm={(items) => {
            setSelectedUnlockEmployees(items);
            setShowUnlockEmployeeSelector(false);
          }}
          title="选择解封人员"
          initialSelected={selectedUnlockEmployees}
          allowSelectDepartment={false}
        />
      )}

      {/* 删除确认弹窗 */}
      {showDeleteModal && (
        <>
          {/* 遮罩层 - #8C8C8C 30%透明度 */}
          <div 
            className="fixed inset-0 z-50"
            style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)' }}
            onClick={() => setShowDeleteModal(false)}
          />
          
          {/* 弹窗内容 - 距离顶部150px */}
          <div 
            className="fixed left-1/2 -translate-x-1/2 w-[420px] bg-white rounded-lg shadow-xl z-50"
            style={{ top: '150px' }}
          >
            {/* 弹窗内容 */}
            <div className="px-6 py-6 flex items-start gap-4">
              {/* 左侧警告图标 */}
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center">
                <svg className="w-4 h-4 text-orange-500" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                  <path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 4.995z"/>
                </svg>
              </div>
              
              {/* 右侧内容区 */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 mb-6">
                  确定要删除该封账规则吗？删除后将无法恢复。
                </p>
                
                {/* 底部按钮 */}
                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="px-4 py-1.5 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      console.log('删除规则 ID:', deleteRuleId);
                      setShowDeleteModal(false);
                      setDeleteRuleId(null);
                    }}
                    className="px-4 py-1.5 bg-[#1677ff] text-white rounded text-sm hover:bg-[#0f6edb] transition-colors"
                  >
                    确定
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 删除临时解封确认弹窗 */}
      {showDeleteUnlockModal && (
        <>
          {/* 遮罩层 - #8C8C8C 30%透明度 */}
          <div 
            className="fixed inset-0 z-50"
            style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)' }}
            onClick={() => setShowDeleteUnlockModal(false)}
          />
          
          {/* 弹窗内容 - 距离顶部150px */}
          <div 
            className="fixed left-1/2 -translate-x-1/2 w-[420px] bg-white rounded-lg shadow-xl z-50"
            style={{ top: '150px' }}
          >
            {/* 弹窗内容 */}
            <div className="px-6 py-6 flex items-start gap-4">
              {/* 左侧警告图标 */}
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center">
                <svg className="w-4 h-4 text-orange-500" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                  <path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 4.995z"/>
                </svg>
              </div>
              
              {/* 右侧内容区 */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 mb-6">
                  确定要删除该临时解封吗？删除后将无法恢复。
                </p>
                
                {/* 底部按钮 */}
                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => setShowDeleteUnlockModal(false)}
                    className="px-4 py-1.5 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      console.log('删除临时解封 ID:', deleteUnlockId);
                      setShowDeleteUnlockModal(false);
                      setDeleteUnlockId(null);
                    }}
                    className="px-4 py-1.5 bg-[#1677ff] text-white rounded text-sm hover:bg-[#0f6edb] transition-colors"
                  >
                    确定
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}