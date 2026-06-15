import { ChevronLeft, HelpCircle } from 'lucide-react';
import { Switch } from '../../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { useState, useRef } from 'react';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from '../../schedule-enhanced/shared/AttendanceGroupSelector';
import { MemberOnlySelector, SelectedItem } from '../../schedule-enhanced/shared/MemberOnlySelector';
import { InfoTooltip } from '../../ui/info-tooltip';
import { LeaveInfoTooltip } from '../../ui/leave-info-tooltip';
import { HourMinuteCascader } from '../../schedule-enhanced/HourMinuteCascader';

interface OtherRuleManagementProps {
  onBack: () => void;
}

export function OtherRuleManagement({ onBack }: OtherRuleManagementProps) {
  const [nonFullDayLeaveCheckIn, setNonFullDayLeaveCheckIn] = useState(true);
  const [allowCheckInNotInGroup, setAllowCheckInNotInGroup] = useState(true);
  const [photoApprovalCheckIn, setPhotoApprovalCheckIn] = useState(false);
  const [halfDayDurationMethod, setHalfDayDurationMethod] = useState('same-half');

  // 考勤白名单选择器状态
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [selectedPersons, setSelectedPersons] = useState<SelectedItem[]>([]);

  // 请假打卡时间范围状态
  const [beforeLeaveValue, setBeforeLeaveValue] = useState('未设置');
  const [afterLeaveValue, setAfterLeaveValue] = useState('未设置');
  const [showBeforeLeavePicker, setShowBeforeLeavePicker] = useState(false);
  const [showAfterLeavePicker, setShowAfterLeavePicker] = useState(false);
  const beforeLeaveButtonRef = useRef<HTMLButtonElement>(null);
  const afterLeaveButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题区域 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-3 flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="rounded p-1 cursor-pointer">
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>其他规则</h1>
      </div>

      {/* 内容区域 - 可滚动 */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-5 pt-5 pb-5">
          {/* 考勤白名单 */}
          <div className="bg-[#F8F8FB] rounded-[5px] p-5 mb-5">
            <div className="text-sm text-gray-900 mb-4 flex items-center gap-1">
              考勤白名单
              <InfoTooltip content="考勤白名单中的考勤组和人员将默认出勤，无需打卡。自由工时考勤组和其中的人员不生效。" />
              （默认出勤）
            </div>
            
            <div className="mb-4">
              <div className="text-sm text-gray-700 mb-2">考勤组</div>
              <div
                className="w-full border border-gray-300 rounded text-sm bg-white cursor-pointer hover:border-blue-500 flex items-center"
                style={{ height: '32px', padding: '0 8px', gap: '4px', overflow: 'hidden' }}
                onClick={() => setShowAttendanceGroupSelector(true)}
              >
                {selectedAttendanceGroups.length > 0 ? (
                  <>
                    {selectedAttendanceGroups.slice(0, 4).map((group) => (
                      <div 
                        key={group.id} 
                        className="flex items-center px-2 rounded flex-shrink-0"
                        style={{ 
                          backgroundColor: '#EEEFF0', 
                          fontSize: '14px',
                          height: '24px',
                          lineHeight: '24px',
                          gap: '4px',
                          maxWidth: '140px'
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
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {group.name}
                        </span>
                      </div>
                    ))}
                    {selectedAttendanceGroups.length > 4 && (
                      <div 
                        className="flex items-center px-2 rounded flex-shrink-0"
                        style={{ 
                          backgroundColor: '#EEEFF0', 
                          fontSize: '14px',
                          height: '24px',
                          lineHeight: '24px',
                          color: '#333333'
                        }}
                      >
                        +{selectedAttendanceGroups.length - 4}个考勤组
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-gray-400">未设置</span>
                )}
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-700 mb-2">人员</div>
              <div
                className="w-full border border-gray-300 rounded text-sm bg-white cursor-pointer hover:border-blue-500 flex items-center"
                style={{ height: '32px', padding: '0 8px', gap: '4px', overflow: 'hidden' }}
                onClick={() => setShowPersonSelector(true)}
              >
                {selectedPersons.length > 0 ? (
                  <>
                    {selectedPersons.slice(0, 4).map((person) => (
                      <div 
                        key={person.id} 
                        className="flex items-center px-2 rounded flex-shrink-0"
                        style={{ 
                          backgroundColor: '#EEEFF0', 
                          fontSize: '14px',
                          height: '24px',
                          lineHeight: '24px',
                          gap: '4px'
                        }}
                      >
                        <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                          <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
                        </svg>
                        <span style={{ color: '#333333' }}>{person.name}</span>
                      </div>
                    ))}
                    {selectedPersons.length > 4 && (
                      <div 
                        className="flex items-center px-2 rounded flex-shrink-0"
                        style={{ 
                          backgroundColor: '#EEEFF0', 
                          fontSize: '14px',
                          height: '24px',
                          lineHeight: '24px',
                          color: '#333333'
                        }}
                      >
                        +{selectedPersons.length - 4}个员工
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-gray-400">未设置</span>
                )}
              </div>
            </div>
          </div>

          {/* 请假相关规则 */}
          <div className="bg-[#F8F8FB] rounded-[5px] p-6 mb-5">
            <h3 className="text-sm text-gray-900 mb-4 font-bold">请假相关规则</h3>
            
            {/* 非全天请假到达、离岗需打卡 */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm text-gray-700">非全天请假到岗、离岗需打卡</span>
                <LeaveInfoTooltip type="non-full-day" />
                <Switch
                  checked={nonFullDayLeaveCheckIn}
                  onCheckedChange={setNonFullDayLeaveCheckIn}
                />
              </div>

              {/* 打卡时间范围 */}
              <div className="ml-0">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-gray-700">打卡时间范围</span>
                  <LeaveInfoTooltip type="time-range" />
                </div>
                
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600 w-16">请假前</span>
                  <button
                    ref={beforeLeaveButtonRef}
                    className="bg-white border border-gray-300 rounded text-sm cursor-pointer hover:border-blue-500 flex items-center justify-between"
                    style={{ width: '140px', height: '32px', padding: '0 8px' }}
                    onClick={() => setShowBeforeLeavePicker(true)}
                  >
                    <span className="text-gray-900">
                      {beforeLeaveValue === '未设置' ? '不限' : beforeLeaveValue}
                    </span>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 4.5L6 7.5L9 4.5" stroke="#666666" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                  <span className="text-sm text-gray-600 w-16">请假后</span>
                  <button
                    ref={afterLeaveButtonRef}
                    className="bg-white border border-gray-300 rounded text-sm cursor-pointer hover:border-blue-500 flex items-center justify-between"
                    style={{ width: '140px', height: '32px', padding: '0 8px' }}
                    onClick={() => setShowAfterLeavePicker(true)}
                  >
                    <span className="text-gray-900">
                      {afterLeaveValue === '未设置' ? '不限' : afterLeaveValue}
                    </span>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 4.5L6 7.5L9 4.5" stroke="#666666" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 请假、出差、外出中半天的时长定义 */}
          <div className="bg-[#F8F8FB] rounded-[5px] p-6 mb-5">
            <h3 className="text-sm text-gray-900 mb-4">请假、出差、外出中半天的时长定义</h3>
            
            <div className="flex flex-col gap-3">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="halfDayDuration"
                  value="same-half"
                  checked={halfDayDurationMethod === 'same-half'}
                  onChange={(e) => setHalfDayDurationMethod(e.target.value)}
                  className="w-4 h-4 text-blue-600 mt-0.5"
                />
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-700">全天班次时间的一半</span>
                  <div 
                    className="relative inline-flex cursor-pointer"
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const tooltip = document.getElementById('tooltip-same-half');
                      if (tooltip) {
                        tooltip.style.display = 'block';
                        tooltip.style.top = `${rect.bottom + 8}px`;
                        tooltip.style.left = `${rect.left}px`;
                      }
                    }}
                    onMouseLeave={() => {
                      const tooltip = document.getElementById('tooltip-same-half');
                      if (tooltip) tooltip.style.display = 'none';
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                      <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" fill="#999999"/>
                    </svg>
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="halfDayDuration"
                  value="exclude-rest-half"
                  checked={halfDayDurationMethod === 'exclude-rest-half'}
                  onChange={(e) => setHalfDayDurationMethod(e.target.value)}
                  className="w-4 h-4 text-blue-600 mt-0.5"
                />
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-700">全天班次扣除休息时间后的一半</span>
                  <div 
                    className="relative inline-flex cursor-pointer"
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const tooltip = document.getElementById('tooltip-exclude-rest');
                      if (tooltip) {
                        tooltip.style.display = 'block';
                        tooltip.style.top = `${rect.bottom + 8}px`;
                        tooltip.style.left = `${rect.left}px`;
                      }
                    }}
                    onMouseLeave={() => {
                      const tooltip = document.getElementById('tooltip-exclude-rest');
                      if (tooltip) tooltip.style.display = 'none';
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                      <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" fill="#999999"/>
                    </svg>
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="halfDayDuration"
                  value="rest-time-separator"
                  checked={halfDayDurationMethod === 'rest-time-separator'}
                  onChange={(e) => setHalfDayDurationMethod(e.target.value)}
                  className="w-4 h-4 text-blue-600 mt-0.5"
                />
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-700">以休息时间来分隔</span>
                  <div 
                    className="relative inline-flex cursor-pointer"
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const tooltip = document.getElementById('tooltip-rest-separator');
                      if (tooltip) {
                        tooltip.style.display = 'block';
                        tooltip.style.top = `${rect.bottom + 8}px`;
                        tooltip.style.left = `${rect.left}px`;
                      }
                    }}
                    onMouseLeave={() => {
                      const tooltip = document.getElementById('tooltip-rest-separator');
                      if (tooltip) tooltip.style.display = 'none';
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                      <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" fill="#999999"/>
                    </svg>
                  </div>
                </div>
              </label>

              {/* Portal tooltips */}
              {typeof window !== 'undefined' && (
                <>
                  {/* Tooltip 1 */}
                  <div
                    id="tooltip-same-half"
                    style={{
                      display: 'none',
                      position: 'fixed',
                      backgroundColor: 'white',
                      border: '1px solid #E5E5E5',
                      borderRadius: '4px',
                      padding: '12px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      zIndex: 10000,
                      pointerEvents: 'none',
                    }}
                  >
                    <img 
                      src={(() => {
                        try {
                          return require('figma:asset/627faa0b6167f6a76fdc2697d5e4d68117205da3.png').default;
                        } catch {
                          return 'figma:asset/627faa0b6167f6a76fdc2697d5e4d68117205da3.png';
                        }
                      })()} 
                      alt="全天班次时间的一半说明"
                      style={{ display: 'block', maxWidth: '400px' }}
                    />
                  </div>

                  {/* Tooltip 2 */}
                  <div
                    id="tooltip-exclude-rest"
                    style={{
                      display: 'none',
                      position: 'fixed',
                      backgroundColor: 'white',
                      border: '1px solid #E5E5E5',
                      borderRadius: '4px',
                      padding: '12px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      zIndex: 10000,
                      pointerEvents: 'none',
                    }}
                  >
                    <img 
                      src={(() => {
                        try {
                          return require('figma:asset/ed6405a07268eb8eb1810f5b5f6250b2aa99988c.png').default;
                        } catch {
                          return 'figma:asset/ed6405a07268eb8eb1810f5b5f6250b2aa99988c.png';
                        }
                      })()} 
                      alt="全天班次扣除休息时间后的一半说明"
                      style={{ display: 'block', maxWidth: '400px' }}
                    />
                  </div>

                  {/* Tooltip 3 */}
                  <div
                    id="tooltip-rest-separator"
                    style={{
                      display: 'none',
                      position: 'fixed',
                      backgroundColor: 'white',
                      border: '1px solid #E5E5E5',
                      borderRadius: '4px',
                      padding: '12px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      zIndex: 10000,
                      pointerEvents: 'none',
                    }}
                  >
                    <img 
                      src={(() => {
                        try {
                          return require('figma:asset/672f3e41338b60ed27d1a4b798c460d397a65e6e.png').default;
                        } catch {
                          return 'figma:asset/672f3e41338b60ed27d1a4b798c460d397a65e6e.png';
                        }
                      })()} 
                      alt="以休息时间来分隔说明"
                      style={{ display: 'block', maxWidth: '400px' }}
                    />
                  </div>

                  {/* Tooltip 4 - Photo Approval */}
                  <div
                    id="tooltip-photo-approval"
                    style={{
                      display: 'none',
                      position: 'fixed',
                      backgroundColor: 'white',
                      border: '1px solid #E5E5E5',
                      borderRadius: '4px',
                      padding: '12px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      zIndex: 10000,
                      pointerEvents: 'none',
                      maxWidth: '400px',
                    }}
                  >
                    <div style={{ marginBottom: '8px' }}>
                      <div style={{ color: '#333333', fontSize: '14px', marginBottom: '4px' }}>
                        打卡出现异常时，可提交审批打卡
                      </div>
                      <div style={{ color: '#999999', fontSize: '14px', lineHeight: '1.5' }}>
                        员工打卡出现异常时（如：定位不准），可提交审批打卡，管理员通过后打卡生效
                      </div>
                    </div>
                    <img 
                      src={(() => {
                        try {
                          return require('figma:asset/389e42694bfc53777792901511228185ae3616b5.png').default;
                        } catch {
                          return 'figma:asset/389e42694bfc53777792901511228185ae3616b5.png';
                        }
                      })()} 
                      alt="拍照审批打卡说明"
                      style={{ display: 'block', maxWidth: '100%' }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 未在考勤组打卡规则 */}
          <div className="bg-[#F8F8FB] rounded-[5px] p-6 mb-5">
            <h3 className="text-sm text-gray-900 mb-4 font-bold">未在考勤组打卡规则</h3>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">人员未在考勤组，允许打卡</span>
              <Switch
                checked={allowCheckInNotInGroup}
                onCheckedChange={setAllowCheckInNotInGroup}
              />
            </div>
          </div>

          {/* 拍照审批打卡 */}
          <div className="bg-[#F8F8FB] rounded-[5px] p-6">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-sm text-gray-900 font-bold">拍照审批打卡</h3>
              <div 
                className="relative inline-flex cursor-pointer"
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const tooltip = document.getElementById('tooltip-photo-approval');
                  if (tooltip) {
                    tooltip.style.display = 'block';
                    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 8}px`;
                    tooltip.style.left = `${rect.left}px`;
                  }
                }}
                onMouseLeave={() => {
                  const tooltip = document.getElementById('tooltip-photo-approval');
                  if (tooltip) tooltip.style.display = 'none';
                }}
              >
                <svg width="16" height="16" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                  <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" fill="#999999"/>
                </svg>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">允许拍照审批打卡</span>
              <Switch
                checked={photoApprovalCheckIn}
                onCheckedChange={setPhotoApprovalCheckIn}
              />
            </div>
          </div>

          {/* 底部空白区域 */}
          <div style={{ height: '100px' }}></div>
        </div>
      </div>

      {/* 考勤组选择器弹窗 */}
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

      {/* 人员选择器弹窗 */}
      <MemberOnlySelector
        isOpen={showPersonSelector}
        onClose={() => setShowPersonSelector(false)}
        onConfirm={(items) => {
          setSelectedPersons(items);
          setShowPersonSelector(false);
        }}
        title="选择人员"
        initialSelected={selectedPersons}
        showAlert={false}
        mode="member"
      />

      {/* 请假打卡时间范围选择器 */}
      {showBeforeLeavePicker && beforeLeaveButtonRef.current && (
        <HourMinuteCascader
          value={beforeLeaveValue}
          onChange={(value) => {
            setBeforeLeaveValue(value);
            setShowBeforeLeavePicker(false);
          }}
          onClose={() => setShowBeforeLeavePicker(false)}
          position={{ top: 0, left: 0 }}
          buttonRef={beforeLeaveButtonRef}
        />
      )}

      {showAfterLeavePicker && afterLeaveButtonRef.current && (
        <HourMinuteCascader
          value={afterLeaveValue}
          onChange={(value) => {
            setAfterLeaveValue(value);
            setShowAfterLeavePicker(false);
          }}
          onClose={() => setShowAfterLeavePicker(false)}
          position={{ top: 0, left: 0 }}
          buttonRef={afterLeaveButtonRef}
        />
      )}
    </div>
  );
}