import { useState } from 'react';
import { ChevronLeft, User, Search, Plus, ChevronDown, ChevronUp, ChevronRight } from 'lucide-react';
import { Button } from '../../ui/button';
import { toast } from 'sonner';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '../../ui/sheet';
import { Clock } from 'lucide-react';
import { Checkbox } from '../../ui/checkbox';
import { InfoTooltip } from '../../ui/info-tooltip';
import { Switch } from '../../ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../ui/select';
import { AddSupplementCardRuleSheet } from './AddSupplementCardRuleSheet';
import { AddOvertimeRuleSheet } from './AddOvertimeRuleSheet';
import { MoreRulesSheet } from './MoreRulesSheet';
import { DepartmentPersonSelector, type SelectedItem } from '../../schedule-enhanced/shared/DepartmentPersonSelector';

// 考勤组数据类型
interface AttendanceGroup {
  id: number;
  name: string;
  memberCount: number;
  members: string;
  type: string;
  scheduleTime: string[];
  organization: string;
}

interface AddAttendanceGroupProps {
  onBack: () => void;
  groupData?: AttendanceGroup | null;
}

export function AddAttendanceGroup({ onBack, groupData }: AddAttendanceGroupProps) {
  const [groupName, setGroupName] = useState(groupData?.name || '');
  const [showPersonnelSheet, setShowPersonnelSheet] = useState(false);
  const [showManagerSheet, setShowManagerSheet] = useState(false);
  const [showTimeSheet, setShowTimeSheet] = useState(false);
  const [showClockMethodSheet, setShowClockMethodSheet] = useState(false);
  const [showOvertimeSheet, setShowOvertimeSheet] = useState(false);
  const [showOutdoorSheet, setShowOutdoorSheet] = useState(false);
  const [participatingStaff, setParticipatingStaff] = useState<SelectedItem[]>([]);
  const [exemptStaff, setExemptStaff] = useState<SelectedItem[]>([]);
  const [showParticipatingSelector, setShowParticipatingSelector] = useState(false);
  const [showExemptSelector, setShowExemptSelector] = useState(false);
  const [managerPermissions, setManagerPermissions] = useState({
    setParticipants: false,
    setAttendanceType: false,
    setAttendanceTime: false,
    employeeShift: true,
    setClockMethod: false,
    setOvertimeRule: false,
    photoFaceRecognition: false,
    setOutdoorClock: false,
    restDayClockRule: false,
    setSupplementRule: false,
  });
  const [attendanceType, setAttendanceType] = useState('fixed');
  const [workdays, setWorkdays] = useState({
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false,
  });
  const [clockMethods, setClockMethods] = useState({
    location: true,
    wifi: true,
  });
  const [syncToDingTalk, setSyncToDingTalk] = useState(false);
  const [overtimeTab, setOvertimeTab] = useState('general');
  const [overtimeSearchQuery, setOvertimeSearchQuery] = useState('');
  const [allowOutdoorClock, setAllowOutdoorClock] = useState(true);
  const [outdoorClockRequireApproval, setOutdoorClockRequireApproval] = useState(false);
  const [outdoorClockRequireNote, setOutdoorClockRequireNote] = useState(false);
  const [outdoorClockRequirePhoto, setOutdoorClockRequirePhoto] = useState(false);
  const [allowEmployeeLimitAddress, setAllowEmployeeLimitAddress] = useState(true);
  const [onDutyUpdateRule, setOnDutyUpdateRule] = useState('indoor-to-outdoor');
  const [allowLocationAdjust, setAllowLocationAdjust] = useState(false);
  const [showRestDaySheet, setShowRestDaySheet] = useState(false);
  const [restDayStartTime, setRestDayStartTime] = useState('05:00');
  const [restDayStartBeforeDay, setRestDayStartBeforeDay] = useState(false);
  const [restDayClockMode, setRestDayClockMode] = useState('standard');
  const [restDayMinInterval, setRestDayMinInterval] = useState('unlimited');
  const [showSupplementSheet, setShowSupplementSheet] = useState(false);
  const [supplementSearchQuery, setSupplementSearchQuery] = useState('');
  const [showAddSupplementSheet, setShowAddSupplementSheet] = useState(false);
  const [selectedSupplementRule, setSelectedSupplementRule] = useState('default');
  const [showApprovalSection, setShowApprovalSection] = useState(false);
  const [showPhotoSheet, setShowPhotoSheet] = useState(false);
  const [enablePhotoClock, setEnablePhotoClock] = useState(false);
  const [enableFaceRecognition, setEnableFaceRecognition] = useState(false);
  const [autoHolidayRest, setAutoHolidayRest] = useState(true);
  const [holidayCalendar, setHolidayCalendar] = useState('china-mainland');
  const [showAddOvertimeRuleSheet, setShowAddOvertimeRuleSheet] = useState(false);
  const [showMoreRulesSheet, setShowMoreRulesSheet] = useState(false);

  return (
    <div className="h-full flex flex-col">
      {/* Fixed Header */}
      <div className="flex-shrink-0 bg-white sticky top-0 z-10">
        <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-[4px] flex-shrink-0 h-[48px]">
          <button onClick={onBack} className="p-1 rounded cursor-pointer">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>{groupData ? '编辑考勤组' : '新增考勤组'}</h1>
        </div>
        <div className="h-px bg-border"></div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 bg-white overflow-auto">
        {/* Form Content */}
        <div style={{ paddingLeft: '20px', paddingRight: '20px', paddingTop: '20px', paddingBottom: '96px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* 考勤组名称 - 无底框 */}
            <div>
              <div className="mb-2">
                <span className="text-sm text-foreground">
                  <span className="text-red-500">*</span>考勤组名称
                </span>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="请输入考勤组名称"
                  maxLength={30}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded text-sm focus:outline-none focus:border-primary bg-white"
                />
                <span className="absolute right-3 top-2 text-xs text-muted-foreground">
                  {groupName.length}/30
                </span>
              </div>
            </div>

            {/* 考勤人员 */}
            <div className="bg-[#F8F8FB] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">
                  <span className="text-red-500">*</span>考勤人员
                </span>
                <Button
                  variant="ghost"
                  onClick={() => setShowPersonnelSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">参与考勤人员：</span>
                  <span className="text-muted-foreground">
                    {participatingStaff.length > 0 
                      ? `${participatingStaff.length}人` 
                      : '未设置'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">无需考勤人员：</span>
                  <span className="text-muted-foreground">
                    {exemptStaff.length > 0 
                      ? `${exemptStaff.length}人` 
                      : '未设置'}
                  </span>
                </div>
              </div>
            </div>

            {/* 考勤组负责人 */}
            <div className="bg-[#F8F8FB] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">考勤组负责人</span>
                <Button
                  variant="ghost"
                  onClick={() => setShowManagerSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">主负责人：</span>
                  <div className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-2 py-0.5 rounded">
                    <User className="w-3 h-3" />
                    <span>孙贺峰</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">子负责人：</span>
                  <span className="text-muted-foreground">未设置</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">子负责人权限：</span>
                  <span className="text-muted-foreground">员工排班</span>
                </div>
              </div>
            </div>

            {/* 考勤时间 */}
            <div className="bg-[#F8F8FB] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">考勤时间</span>
                <Button
                  variant="ghost"
                  onClick={() => setShowTimeSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">考勤类型：</span>
                  <span className="text-muted-foreground">固定班制（固定时间上下班）</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">工作日设置：</span>
                  <span className="text-muted-foreground">周一 周二 周三 周四 周五</span>
                </div>
              </div>
            </div>

            {/* 考勤方式 */}
            <div className="bg-[#F8F8FB] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">
                  <span className="text-red-500">*</span>考勤方式
                </span>
                <Button
                  variant="ghost"
                  onClick={() => setShowClockMethodSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">地点打卡：</span>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">打卡地点：</span>
                  <span className="text-muted-foreground">未添加</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Wi-Fi 打卡：</span>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Wi-Fi名称：</span>
                  <span className="text-muted-foreground">未添加</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">考勤机打卡：</span>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                </div>
              </div>
            </div>

            {/* 加班规则 */}
            <div className="bg-[#F8F8FB] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">加班规则</span>
                <Button
                  variant="ghost"
                  onClick={() => setShowOvertimeSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">通用加班规则：</span>
                  <span className="text-muted-foreground">以审批及打卡</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">工作日：</span>
                  <span className="text-muted-foreground">加班必须审批，以打卡为准，但不能超过审批单的时长</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">休息日：</span>
                  <span className="text-muted-foreground">加班必须审批，以打卡为准，但不能超过审批单的时长</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-muted-foreground whitespace-nowrap">节假日：</span>
                  <span className="text-muted-foreground">加班必须审批，加班时长以审批单为准</span>
                </div>
              </div>
            </div>

            {/* 外勤规则 */}
            <div className="bg-[#F8F8FB] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">外勤规则</span>
                <Button
                  variant="ghost"
                  onClick={() => setShowOutdoorSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">允许外勤打卡：</span>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">外勤打卡需审批批：</span>
                  <span className="text-muted-foreground">未设置</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">外勤打卡需填写备注：</span>
                  <span className="text-muted-foreground">未设置</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">外勤打卡需拍照：</span>
                  <span className="text-muted-foreground">未设置</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">允许员工隐藏详细地址：</span>
                  <span className="text-muted-foreground">未设置</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">上班允许外勤卡早退不扣卡：</span>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">已开启</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">下班允许外勤卡更新扣卡：</span>
                  <span className="text-muted-foreground">未设置</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">允许地点微调：</span>
                  <span className="text-muted-foreground">未设置</span>
                </div>
              </div>
            </div>

            {/* 休息日打卡规则 */}
            <div className="bg-[#F8F8FB] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">休息日打卡规则</span>
                <Button
                  variant="ghost"
                  onClick={() => setShowRestDaySheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">休息日打卡不需审批：</span>
                  <span className="text-muted-foreground">未设置</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">打卡开始时间：</span>
                  <span className="text-muted-foreground">05:00之后分当天考勤</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">考勤方式：</span>
                  <span className="text-muted-foreground">标准打卡模式</span>
                </div>
              </div>
            </div>

            {/* 补卡规则 */}
            <div className="bg-[#F8F8FB] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">补卡规则</span>
                <Button
                  variant="ghost"
                  onClick={() => setShowSupplementSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">规则名称：</span>
                  <span className="text-muted-foreground">默认补卡规则</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">允许补卡：</span>
                  <span className="text-muted-foreground">未设置</span>
                </div>
              </div>
            </div>

            {/* 拍照验证规则 */}
            <div className="bg-[#F8F8FB] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-foreground">拍照验证规则</span>
                <Button
                  variant="ghost"
                  onClick={() => setShowPhotoSheet(true)}
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                >
                  设置
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-400">拍照打卡：</span>
                  <span className="text-gray-400">未设置</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-400">人脸识别：</span>
                  <span className="text-gray-400">未设置</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Action Buttons */}
      <div className="flex-shrink-0 bg-white border-t border-gray-200 px-6 py-4">
        <div className="max-w-4xl flex items-center gap-3 ml-[26px]">
          <Button
            onClick={() => {
              toast.success('保存成功');
              setTimeout(() => {
                onBack();
              }, 1000);
            }}
            className="bg-primary hover:bg-primary/90 text-white px-5 py-2 rounded shadow-sm"
          >
            保存设置
          </Button>
          <Button
            variant="outline"
            onClick={onBack}
            className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 shadow-sm"
          >
            取消
          </Button>
        </div>
      </div>

      {/* 人员设置 Sheet */}
      <Sheet open={showPersonnelSheet} onOpenChange={setShowPersonnelSheet}>
        <SheetContent 
          side="right" 
          className="w-[540px] p-0 flex flex-col"
          onInteractOutside={(e) => {
            // 如果选择器正在打开，阻止 Sheet 关闭
            if (showParticipatingSelector || showExemptSelector) {
              e.preventDefault();
              return;
            }
            // 检查点击的元素是否在 DepartmentPersonSelector 内
            const target = e.target as HTMLElement;
            if (target.closest('[data-department-selector]')) {
              e.preventDefault();
            }
          }}
        >
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-base flex items-center gap-2">
                考勤人员
                <a href="#" className="text-xs text-primary hover:text-primary/90">
                  仅查看原因
                </a>
              </SheetTitle>
              <SheetDescription className="sr-only">设置考勤人员</SheetDescription>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              {/* 参与考勤人员 */}
              <div>
                <label className="block text-sm text-gray-900 mb-2">
                  参与考勤人员({participatingStaff.length})
                </label>
                <button
                  type="button"
                  className="w-full px-3 py-2 rounded border border-gray-300 bg-white text-sm text-left flex items-center gap-2 hover:border-[#1890FF] focus:outline-none focus:border-[#1890FF] min-h-[40px]"
                  onClick={() => setShowParticipatingSelector(true)}
                >
                  {participatingStaff.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2 flex-1">
                      {participatingStaff.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded"
                          style={{ backgroundColor: '#F0F0F0' }}
                        >
                          <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                            <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#8A8A8A" />
                          </svg>
                          <span className="text-sm" style={{ color: '#333333' }}>{item.name}</span>
                        </div>
                      ))}
                      {participatingStaff.length > 4 && (
                        <span className="text-sm" style={{ color: '#666666' }}>
                          +{participatingStaff.length - 4}个{participatingStaff.some(item => item.type === 'department') ? '项' : '员工'}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground flex-1">请选择</span>
                  )}
                  <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>

              {/* 无需考勤人员 */}
              <div>
                <label className="block text-sm text-gray-900 mb-2 flex items-center gap-1">
                  无需考勤人员({exemptStaff.length})
                  <InfoTooltip content="无需考勤人员是指不在该考勤组考勤的人员，可在其他考勤组参与考勤" />
                </label>
                <button
                  type="button"
                  className="w-full px-3 py-2 rounded border border-gray-300 bg-white text-sm text-left flex items-center gap-2 hover:border-[#1890FF] focus:outline-none focus:border-[#1890FF] min-h-[40px]"
                  onClick={() => setShowExemptSelector(true)}
                >
                  {exemptStaff.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2 flex-1">
                      {exemptStaff.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded"
                          style={{ backgroundColor: '#F0F0F0' }}
                        >
                          <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                            <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#8A8A8A" />
                          </svg>
                          <span className="text-sm" style={{ color: '#333333' }}>{item.name}</span>
                        </div>
                      ))}
                      {exemptStaff.length > 4 && (
                        <span className="text-sm" style={{ color: '#666666' }}>
                          +{exemptStaff.length - 4}个{exemptStaff.some(item => item.type === 'department') ? '项' : '员工'}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground flex-1">请选择</span>
                  )}
                  <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowPersonnelSheet(false)}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  toast.success('保存成功');
                  setShowPersonnelSheet(false);
                }}
                className="bg-primary hover:bg-primary/90 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 参与考勤人员选择器 */}
      <DepartmentPersonSelector
        isOpen={showParticipatingSelector}
        onClose={() => setShowParticipatingSelector(false)}
        onConfirm={(items) => {
          setParticipatingStaff(items);
          setShowParticipatingSelector(false);
        }}
        title="选择参与考勤人员"
      />

      {/* 无需考勤人员选择器 */}
      <DepartmentPersonSelector
        isOpen={showExemptSelector}
        onClose={() => setShowExemptSelector(false)}
        onConfirm={(items) => {
          setExemptStaff(items);
          setShowExemptSelector(false);
        }}
        title="选择无需考勤人员"
      />

      {/* 考勤组负责人设置 Sheet */}
      <Sheet open={showManagerSheet} onOpenChange={setShowManagerSheet}>
        <SheetContent side="right" className="w-[540px] p-0 flex flex-col">
          <SheetHeader className="px-6 py-4 border-b border-border">
            <SheetTitle className="text-base">
              考勤组负责人
            </SheetTitle>
            <SheetDescription className="sr-only">设置考勤组负责人</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              {/* 考勤组主负责人 */}
              <div>
                <label className="block text-sm text-foreground mb-2 flex items-center gap-1">
                  考勤组主负责人
                  <InfoTooltip content="主负责人拥有该考勤组的全部管理权限，包括修改设置、管理成员和查看考勤数据" />
                </label>
                <div className="relative">
                  <select className="w-full px-3 py-2 border border-input rounded text-sm text-foreground focus:outline-none focus:border-primary bg-background appearance-none">
                    <option>孙宛豪</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* 考勤组子负责人 */}
              <div>
                <label className="block text-sm text-foreground mb-2">
                  考勤组子负责人
                </label>
                <div className="relative">
                  <select className="w-full px-3 py-2 border border-input rounded text-sm text-muted-foreground/60 focus:outline-none focus:border-primary bg-background appearance-none">
                    <option>请选择</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* 子负责人权限 */}
              <div>
                <label className="block text-sm text-foreground mb-3 flex items-center gap-1">
                  子负责人权限
                  <InfoTooltip content="子负责人可被授予特定权限，协助主负责人管理考勤组，权限范围由主负责人设置" />
                </label>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-participants"
                      checked={managerPermissions.setParticipants}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, setParticipants: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-participants" className="text-sm text-foreground cursor-pointer">
                      设置参与考勤人员
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-type"
                      checked={managerPermissions.setAttendanceType}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, setAttendanceType: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-type" className="text-sm text-foreground cursor-pointer">
                      设置考勤类型
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-time"
                      checked={managerPermissions.setAttendanceTime}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, setAttendanceTime: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-time" className="text-sm text-foreground cursor-pointer">
                      设置考勤时间
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-shift"
                      checked={managerPermissions.employeeShift}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, employeeShift: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-shift" className="text-sm text-foreground cursor-pointer">
                      员工排班
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-method"
                      checked={managerPermissions.setClockMethod}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, setClockMethod: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-method" className="text-sm text-foreground cursor-pointer">
                      设置打卡方式
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-overtime"
                      checked={managerPermissions.setOvertimeRule}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, setOvertimeRule: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-overtime" className="text-sm text-foreground cursor-pointer">
                      设置加班规则
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-photo"
                      checked={managerPermissions.photoFaceRecognition}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, photoFaceRecognition: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-photo" className="text-sm text-foreground cursor-pointer">
                      拍照与人脸识别
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-outdoor"
                      checked={managerPermissions.setOutdoorClock}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, setOutdoorClock: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-outdoor" className="text-sm text-foreground cursor-pointer">
                      设置室外打卡
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-restday"
                      checked={managerPermissions.restDayClockRule}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, restDayClockRule: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-restday" className="text-sm text-foreground cursor-pointer">
                      休息日打卡规则
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="perm-supplement"
                      checked={managerPermissions.setSupplementRule}
                      onCheckedChange={(checked) => 
                        setManagerPermissions({...managerPermissions, setSupplementRule: checked as boolean})
                      }
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="perm-supplement" className="text-sm text-foreground cursor-pointer">
                      设置补卡规则
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-border px-6 py-4 bg-background">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowManagerSheet(false)}
                className="px-5 py-2 rounded border border-input bg-background text-foreground hover:bg-accent"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  toast.success('保存成功');
                  setShowManagerSheet(false);
                }}
                className="bg-primary hover:bg-primary/90 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 考勤时间设置 Sheet */}
      <Sheet open={showTimeSheet} onOpenChange={setShowTimeSheet}>
        <SheetContent side="right" className="w-auto min-w-[600px] max-w-[900px] p-0 flex flex-col">
          <SheetHeader className="px-6 py-4 border-b border-border">
            <SheetTitle className="text-base">
              考勤时间
            </SheetTitle>
            <SheetDescription className="sr-only">设置考勤时间</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              {/* 考勤类型 */}
              <div>
                <label className="block text-sm text-foreground mb-3">
                  考勤类型
                </label>
                <div className="space-y-3">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="attendanceType"
                      value="fixed"
                      checked={attendanceType === 'fixed'}
                      onChange={(e) => setAttendanceType(e.target.value)}
                      className="mt-0.5 w-4 h-4 accent-primary cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="text-sm text-foreground">固定班制（固定时间上下班）</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        所有人按固定的时间打卡，适用于办公室坐班、例假固定九点五
                      </div>
                    </div>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="attendanceType"
                      value="shift"
                      checked={attendanceType === 'shift'}
                      onChange={(e) => setAttendanceType(e.target.value)}
                      className="mt-0.5 w-4 h-4 accent-primary cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="text-sm text-foreground">排班制（按排班表上下班）</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        不同人按各自的排班表打卡，适用于工厂、门店等，例班三班倒
                      </div>
                    </div>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="attendanceType"
                      value="flexible"
                      checked={attendanceType === 'flexible'}
                      onChange={(e) => setAttendanceType(e.target.value)}
                      className="mt-0.5 w-4 h-4 text-blue-600 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="text-sm text-gray-900">自由上下班（不固定时间上下班）</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        上下班时间不固定，可随时打卡，适用于销售、装修等行中工
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* 工作日设置 */}
              <div>
                <label className="block text-sm text-foreground mb-3">
                  工作日设置
                </label>
                <div className="space-y-3">
                  {/* 快速设置 */}
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">快速设置班次：</span>
                    <span className="text-foreground">班次 0001：12:05-23:57</span>
                    <button className="text-primary hover:text-primary/90">更改班次</button>
                  </div>

                  {/* 工作日表格 */}
                  <div className="border border-border rounded bg-background">
                    {/* 表头 */}
                    <div className="grid grid-cols-[120px_1fr_100px] border-b border-border bg-muted/50">
                      <div className="px-4 py-2 text-sm text-foreground">工作日</div>
                      <div className="px-4 py-2 text-sm text-foreground border-l border-border">班次时间段</div>
                      <div className="px-4 py-2 text-sm text-foreground border-l border-border">操作</div>
                    </div>

                    {/* 周一 */}
                    <div className="grid grid-cols-[120px_1fr_100px] border-b border-border">
                      <div className="px-4 py-3 flex items-center gap-2">
                        <Checkbox 
                          id="workday-monday"
                          checked={workdays.monday}
                          onCheckedChange={(checked) => 
                            setWorkdays({...workdays, monday: checked as boolean})
                          }
                          className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                        />
                        <label htmlFor="workday-monday" className="text-sm text-foreground cursor-pointer">
                          周一
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-foreground border-l border-border">
                        班次0001: 12:05-23:57
                      </div>
                      <div className="px-4 py-3 border-l border-border">
                        <button className="text-sm text-primary hover:text-primary/90">更改班次</button>
                      </div>
                    </div>

                    {/* 周二 */}
                    <div className="grid grid-cols-[120px_1fr_100px] border-b border-border">
                      <div className="px-4 py-3 flex items-center gap-2">
                        <Checkbox 
                          id="workday-tuesday"
                          checked={workdays.tuesday}
                          onCheckedChange={(checked) => 
                            setWorkdays({...workdays, tuesday: checked as boolean})
                          }
                          className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                        />
                        <label htmlFor="workday-tuesday" className="text-sm text-foreground cursor-pointer">
                          周二
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-foreground border-l border-border">
                        班次0001: 12:05-23:57
                      </div>
                      <div className="px-4 py-3 border-l border-border">
                        <button className="text-sm text-primary hover:text-primary/90">更改班次</button>
                      </div>
                    </div>

                    {/* 周三 */}
                    <div className="grid grid-cols-[120px_1fr_100px] border-b border-border">
                      <div className="px-4 py-3 flex items-center gap-2">
                        <Checkbox 
                          id="workday-wednesday"
                          checked={workdays.wednesday}
                          onCheckedChange={(checked) => 
                            setWorkdays({...workdays, wednesday: checked as boolean})
                          }
                          className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                        />
                        <label htmlFor="workday-wednesday" className="text-sm text-foreground cursor-pointer">
                          周三
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-foreground border-l border-border">
                        班次0001: 12:05-23:57
                      </div>
                      <div className="px-4 py-3 border-l border-border">
                        <button className="text-sm text-primary hover:text-primary/90">更改班次</button>
                      </div>
                    </div>

                    {/* 周四 */}
                    <div className="grid grid-cols-[120px_1fr_100px] border-b border-border">
                      <div className="px-4 py-3 flex items-center gap-2">
                        <Checkbox 
                          id="workday-thursday"
                          checked={workdays.thursday}
                          onCheckedChange={(checked) => 
                            setWorkdays({...workdays, thursday: checked as boolean})
                          }
                          className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                        />
                        <label htmlFor="workday-thursday" className="text-sm text-foreground cursor-pointer">
                          周四
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-foreground border-l border-border">
                        班次0001: 12:05-23:57
                      </div>
                      <div className="px-4 py-3 border-l border-border">
                        <button className="text-sm text-primary hover:text-primary/90">更改班次</button>
                      </div>
                    </div>

                    {/* 周五 */}
                    <div className="grid grid-cols-[120px_1fr_100px] border-b border-border">
                      <div className="px-4 py-3 flex items-center gap-2">
                        <Checkbox 
                          id="workday-friday"
                          checked={workdays.friday}
                          onCheckedChange={(checked) => 
                            setWorkdays({...workdays, friday: checked as boolean})
                          }
                          className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                        />
                        <label htmlFor="workday-friday" className="text-sm text-foreground cursor-pointer">
                          周五
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-foreground border-l border-border">
                        班次0001: 12:05-23:57
                      </div>
                      <div className="px-4 py-3 border-l border-border">
                        <button className="text-sm text-primary hover:text-primary/90">更改班次</button>
                      </div>
                    </div>

                    {/* 周六 */}
                    <div className="grid grid-cols-[120px_1fr_100px]">
                      <div className="px-4 py-3 flex items-center gap-2">
                        <Checkbox 
                          id="workday-saturday"
                          checked={workdays.saturday}
                          onCheckedChange={(checked) => 
                            setWorkdays({...workdays, saturday: checked as boolean})
                          }
                          className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                        />
                        <label htmlFor="workday-saturday" className="text-sm text-foreground cursor-pointer">
                          周六
                        </label>
                      </div>
                      <div className="px-4 py-3 text-sm text-muted-foreground border-l border-border">
                        休息
                      </div>
                      <div className="px-4 py-3 border-l border-border">
                        <button className="text-sm text-primary hover:text-primary/90">更改班次</button>
                      </div>
                    </div>
                  </div>

                  {/* 节假日自动排休 */}
                  <div className="mt-6 flex items-center gap-3">
                    <Checkbox 
                      id="auto-holiday-rest"
                      checked={autoHolidayRest}
                      onCheckedChange={(checked) => setAutoHolidayRest(checked as boolean)}
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label htmlFor="auto-holiday-rest" className="text-sm text-foreground cursor-pointer">
                      节假日自动排休
                    </label>
                    <Select value={holidayCalendar} onValueChange={setHolidayCalendar}>
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="china-mainland">中国大陆法定节假日</SelectItem>
                        <SelectItem value="hongkong">中国香港法定节假日</SelectItem>
                        <SelectItem value="taiwan">中国台湾法定节假日</SelectItem>
                      </SelectContent>
                    </Select>
                    <a href="#" className="text-sm text-primary hover:text-primary/90">
                      查看节假日日历
                    </a>
                  </div>

                  {/* 特殊日期 */}
                  <div className="mt-6">
                    <div className="text-sm text-foreground mb-3">特殊日期</div>
                    <div className="space-y-2">
                      <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-input rounded text-sm text-foreground hover:bg-accent">
                        <Plus className="w-4 h-4" />
                        新增必须打卡的日期
                      </button>
                      <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50">
                        <Plus className="w-4 h-4" />
                        新增无需打卡的日期
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowTimeSheet(false)}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  toast.success('保存成功');
                  setShowTimeSheet(false);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 打卡方式设置 Sheet */}
      <Sheet open={showClockMethodSheet} onOpenChange={setShowClockMethodSheet}>
        <SheetContent side="right" className="w-[540px] p-0 flex flex-col">
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              考勤方式
            </SheetTitle>
            <SheetDescription className="sr-only">设置打卡方式</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              {/* 考勤方式 */}
              <div>
                <label className="block text-sm text-gray-900 mb-3">
                  考勤方式
                </label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="method-location"
                      checked={clockMethods.location}
                      onCheckedChange={(checked) => 
                        setClockMethods({...clockMethods, location: checked as boolean})
                      }
                      className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                    />
                    <label htmlFor="method-location" className="text-sm text-gray-900 cursor-pointer">
                      地点打卡
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="method-wifi"
                      checked={clockMethods.wifi}
                      onCheckedChange={(checked) => 
                        setClockMethods({...clockMethods, wifi: checked as boolean})
                      }
                      className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                    />
                    <label htmlFor="method-wifi" className="text-sm text-gray-900 cursor-pointer">
                      Wi-Fi打卡
                    </label>
                  </div>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  以上方式满足一项，考勤组成员即可完成考勤
                </div>
              </div>

              {/* 地点 */}
              <div>
                <label className="block text-sm text-gray-900 mb-3">
                  地点
                </label>
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 border border-blue-600 rounded text-sm text-blue-600 hover:bg-blue-50 bg-white">
                    添加
                  </button>
                  <span className="text-sm text-gray-500">
                    可添加多个办公地点
                  </span>
                  <a href="#" className="text-sm text-blue-600 hover:text-blue-700">
                    查看线路
                  </a>
                </div>
              </div>

              {/* Wi-Fi */}
              <div>
                <label className="block text-sm text-gray-900 mb-3">
                  Wi-Fi
                </label>
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 border border-blue-600 rounded text-sm text-blue-600 hover:bg-blue-50 bg-white">
                    添加
                  </button>
                  <span className="text-sm text-gray-500">
                    可添加多个办公Wi-Fi
                  </span>
                </div>
              </div>

              {/* 考勤机打卡 */}
              <div>
                <label className="block text-sm text-gray-900 mb-3">
                  考勤机打卡
                </label>
                <div className="text-sm text-gray-600">
                  组织内已购买考勤机，无需添加此类Wi-Fi
                </div>
              </div>

              {/* 数据同步 */}
              <div>
                <label className="block text-sm text-gray-900 mb-3 flex items-center gap-1">
                  数据同步
                  <InfoTooltip content="开启后，本考勤组的参与考勤人员使用钉钉签到打卡会自动同步考勤" />
                </label>
                <div className="flex items-center gap-2">
                  <Switch 
                    id="sync-dingtalk"
                    checked={syncToDingTalk}
                    onCheckedChange={setSyncToDingTalk}
                  />
                  <label htmlFor="sync-dingtalk" className="text-sm text-gray-700 cursor-pointer">
                    同步打卡至钉钉
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowClockMethodSheet(false)}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  toast.success('保存成功');
                  setShowClockMethodSheet(false);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 加班规则设置 Sheet */}
      <Sheet open={showOvertimeSheet} onOpenChange={setShowOvertimeSheet}>
        <SheetContent side="right" className="w-auto min-w-[700px] max-w-[900px] p-0 flex flex-col">
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetDescription className="sr-only">设置加班规则</SheetDescription>
            <div className="flex items-center gap-6">
              <button
                onClick={() => setOvertimeTab('general')}
                className={`pb-2 text-sm border-b-2 transition-colors ${
                  overtimeTab === 'general'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                通用加班规则
              </button>
              <button
                onClick={() => setOvertimeTab('shift')}
                className={`pb-2 text-sm border-b-2 transition-colors ${
                  overtimeTab === 'shift'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                班次加班规则
              </button>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            {overtimeTab === 'general' ? (
            <div className="space-y-4">
              {/* 新增按钮和搜索 */}
              <div className="flex items-center justify-between gap-4">
                <Button
                  type="button"
                  onClick={() => setShowAddOvertimeRuleSheet(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  新增加班规则
                </Button>
                <div className="flex-1 max-w-xs relative">
                  <input
                    type="text"
                    placeholder="请输入规则名称"
                    value={overtimeSearchQuery}
                    onChange={(e) => setOvertimeSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* 表格 */}
              <div className="border border-gray-300 rounded bg-white">
                {/* 表头 */}
                <div className="grid grid-cols-[auto_1fr_100px] border-b border-gray-300 bg-gray-50">
                  <div className="px-4 py-3 text-sm text-gray-900 min-w-[120px]">规则名称</div>
                  <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300">规则内容</div>
                  <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300">操作</div>
                </div>

                {/* 规则1 */}
                <div className="grid grid-cols-[auto_1fr_100px] border-b border-gray-300">
                  <div className="px-4 py-4 flex items-center gap-2 min-w-[120px]">
                    <input
                      type="radio"
                      name="overtime-rule"
                      defaultChecked
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0"
                    />
                    <span className="text-sm text-gray-900 line-clamp-2 max-w-[5em] break-all" title="工作日：加班必须审批，以打卡为准，但不能超过审批单的时长">工作日：...</span>
                  </div>
                  <div className="px-4 py-4 text-sm text-gray-700 border-l border-gray-300 space-y-1">
                    <div className="truncate max-w-full" title="工作日：加班必须审批，以打卡为准，但不能超过审批单的时长">工作日：加班必须审批，以...</div>
                    <div className="truncate max-w-full" title="休息日：加班必须审批，以打卡为准，但不能超过审批单的时长">休息日：加班必须审批，以...</div>
                    <div className="truncate max-w-full" title="节假日：加班必须审批，加班时长以审批单为准">节假日：加班必须审批...</div>
                  </div>
                  <div className="px-4 py-4 border-l border-gray-300">
                    <button className="text-sm text-blue-600 hover:text-blue-700">编辑</button>
                  </div>
                </div>

                {/* 规则2 */}
                <div className="grid grid-cols-[auto_1fr_100px] border-b border-gray-300">
                  <div className="px-4 py-4 flex items-center gap-2 min-w-[120px]">
                    <input
                      type="radio"
                      name="overtime-rule"
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0"
                    />
                    <span className="text-sm text-gray-900 line-clamp-2 max-w-[5em] break-all" title="测试赛">测试赛</span>
                  </div>
                  <div className="px-4 py-4 text-sm text-gray-700 border-l border-gray-300 space-y-1">
                    <div className="truncate max-w-full" title="工作日：加班必须审批，以打卡为准，但不能超过审批单的时长">工作日：加班必须审批，以...</div>
                    <div className="truncate max-w-full" title="休息日：加班必须审批，以打卡为准，但不能超过审批单的时长">休息日：加班必须审批，以...</div>
                    <div className="truncate max-w-full" title="节假日：加班必须审批，加班时长以审批单为准">节假日：加班必须审批...</div>
                  </div>
                  <div className="px-4 py-4 border-l border-gray-300">
                    <button className="text-sm text-blue-600 hover:text-blue-700">编辑</button>
                  </div>
                </div>

                {/* 规则3 */}
                <div className="grid grid-cols-[auto_1fr_100px]">
                  <div className="px-4 py-4 flex items-center gap-2 min-w-[120px]">
                    <input
                      type="radio"
                      name="overtime-rule"
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0"
                    />
                    <span className="text-sm text-gray-900 line-clamp-2 max-w-[5em] break-all" title="加班规则1">加班规则1</span>
                  </div>
                  <div className="px-4 py-4 text-sm text-gray-700 border-l border-gray-300 space-y-1">
                    <div className="truncate max-w-full" title="工作日：加班必须审批，以打卡为准，但不能超过审批单的时长">工作日：加班必须审批，以...</div>
                    <div className="truncate max-w-full" title="休息日：加班必须审批，加班时长以审批单为准">休息日：加班必须审批...</div>
                    <div className="truncate max-w-full" title="节假日：加班必须审批，加班时长以审批单为准">节假日：加班必须审批...</div>
                  </div>
                  <div className="px-4 py-4 border-l border-gray-300">
                    <button className="text-sm text-blue-600 hover:text-blue-700">编辑</button>
                  </div>
                </div>
              </div>
            </div>
            ) : (
              /* 班次加班规则 */
              <div className="space-y-6">
                {/* 升级提示框 */}
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1">
                      <h3 className="text-lg text-gray-900 mb-2">升级版本即可使用</h3>
                      <p className="text-sm text-gray-600 mb-4">按班次设置独立的加班规则</p>
                      <div className="text-sm text-gray-600 mb-4">
                        专家电话服务   工作时间（9点-18点）联系
                      </div>
                      <div className="flex items-center gap-3">
                        <button className="px-6 py-2 bg-orange-100 hover:bg-orange-200 text-gray-900 rounded text-sm">
                          免费咨询
                        </button>
                        <button className="px-6 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-900 rounded text-sm">
                          立即升级
                        </button>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <img src="/assets/upgrade-tip.png" alt="升级提示" className="w-32 h-auto" />
                    </div>
                  </div>
                </div>

                {/* 演示区域 */}
                <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-base text-gray-700">为班次设置独立的加班规则</span>
                  </div>

                  {/* 示例数据表格 */}
                  <div className="bg-white rounded-lg overflow-hidden border border-gray-300">
                    {/* 表头 */}
                    <div className="grid grid-cols-[1fr_2fr_auto] bg-orange-400 text-white">
                      <div className="px-4 py-2 text-sm">班次名称</div>
                      <div className="px-4 py-2 text-sm border-l border-orange-300">班次加班规则</div>
                      <div className="px-4 py-2 text-sm border-l border-orange-300">操作</div>
                    </div>

                    {/* 行1 */}
                    <div className="grid grid-cols-[1fr_2fr_auto] border-b border-gray-300">
                      <div className="px-4 py-3 text-sm text-gray-900 flex items-center gap-2">
                        <select className="border border-gray-300 rounded px-2 py-1 text-sm bg-white">
                          <option>1天3次上下班–早班</option>
                        </select>
                      </div>
                      <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300 flex items-center gap-2">
                        以审批时间计算加班
                        <button className="text-gray-400 hover:text-gray-600">✕</button>
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button className="text-sm text-blue-600 hover:text-blue-700">删除</button>
                      </div>
                    </div>

                    {/* 行2 */}
                    <div className="grid grid-cols-[1fr_2fr_auto] border-b border-gray-300">
                      <div className="px-4 py-3 text-sm text-gray-900 flex items-center gap-2">
                        <select className="border border-gray-300 rounded px-2 py-1 text-sm bg-white">
                          <option>1天3次上下班–中班</option>
                        </select>
                      </div>
                      <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300">
                        审批后，以打卡时间计算加班
                        <button className="text-gray-400 hover:text-gray-600 ml-2">✕</button>
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button className="text-sm text-blue-600 hover:text-blue-700">删除</button>
                      </div>
                    </div>

                    {/* 行3 */}
                    <div className="grid grid-cols-[1fr_2fr_auto]">
                      <div className="px-4 py-3 text-sm text-gray-900 flex items-center gap-2">
                        <select className="border border-gray-300 rounded px-2 py-1 text-sm bg-white">
                          <option>1天3次上下班–晚班</option>
                        </select>
                      </div>
                      <div className="px-4 py-3 text-sm text-gray-900 border-l border-gray-300 flex items-center gap-2">
                        自定义加班规则
                        <button className="text-gray-400 hover:text-gray-600">✕</button>
                      </div>
                      <div className="px-4 py-3 border-l border-gray-300">
                        <button className="text-sm text-blue-600 hover:text-blue-700">删除</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowOvertimeSheet(false)}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  toast.success('保存成功');
                  setShowOvertimeSheet(false);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 外勤规则设置 Sheet */}
      <Sheet open={showOutdoorSheet} onOpenChange={setShowOutdoorSheet}>
        <SheetContent side="right" className="w-[540px] p-0 flex flex-col">
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              编辑外勤规则
            </SheetTitle>
            <SheetDescription className="sr-only">设置外勤规则</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              {/* 允许外勤打卡 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-900">允许外勤打卡</span>
                  <a href="#" className="text-sm text-blue-600 hover:text-blue-700">
                    了解详情
                  </a>
                </div>
                <Switch 
                  checked={allowOutdoorClock}
                  onCheckedChange={setAllowOutdoorClock}
                />
              </div>

              {/* 外勤打卡需审批 */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox 
                    id="outdoor-require-approval"
                    checked={outdoorClockRequireApproval}
                    onCheckedChange={(checked) => 
                      setOutdoorClockRequireApproval(checked as boolean)
                    }
                  />
                  <span className="text-sm text-gray-900">外勤打卡需审批</span>
                </label>
              </div>

              {/* 外勤打卡需填写备注 */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox 
                    id="outdoor-require-note"
                    checked={outdoorClockRequireNote}
                    onCheckedChange={(checked) => 
                      setOutdoorClockRequireNote(checked as boolean)
                    }
                  />
                  <span className="text-sm text-gray-900">外勤打卡需填写备注</span>
                </label>
              </div>

              {/* 外勤打卡需拍照 */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox 
                    id="outdoor-require-photo"
                    checked={outdoorClockRequirePhoto}
                    onCheckedChange={(checked) => 
                      setOutdoorClockRequirePhoto(checked as boolean)
                    }
                  />
                  <span className="text-sm text-gray-900">外勤打卡需拍照</span>
                </label>
              </div>

              {/* 允许员工隐藏详细地址 */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox 
                    id="allow-employee-limit-address"
                    checked={allowEmployeeLimitAddress}
                    onCheckedChange={(checked) => 
                      setAllowEmployeeLimitAddress(checked as boolean)
                    }
                  />
                  <span className="text-sm text-gray-900 flex items-center gap-1">
                    允许员工隐藏详细地址
                    <InfoTooltip content="开启后，员工打卡时可选择隐藏具体地址，仅显示大致区域，保护员工隐私" />
                  </span>
                </label>
              </div>

              {/* 上班允许内勤卡更新外勤卡 */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="duty-update-rule"
                    value="indoor-to-outdoor"
                    checked={onDutyUpdateRule === 'indoor-to-outdoor'}
                    onChange={(e) => setOnDutyUpdateRule(e.target.value)}
                    className="w-4 h-4 text-blue-600 cursor-pointer"
                  />
                  <span className="text-sm text-gray-900 flex items-center gap-1">
                    上班允许内勤卡更新外勤卡
                    <InfoTooltip content="开启后，员工上班时在办公地点打卡（内勤卡）会覆盖之前打的外勤卡记录" />
                  </span>
                </label>

                {/* 下班允许外勤卡更新内勤卡 */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="duty-update-rule"
                    value="outdoor-to-indoor"
                    checked={onDutyUpdateRule === 'outdoor-to-indoor'}
                    onChange={(e) => setOnDutyUpdateRule(e.target.value)}
                    className="w-4 h-4 text-blue-600 cursor-pointer"
                  />
                  <span className="text-sm text-gray-900 flex items-center gap-1">
                    下班允许外勤卡更新内勤卡
                    <InfoTooltip content="开启后，员工下班时在外勤地点打卡会覆盖之前在办公地点打的内勤卡记录" />
                  </span>
                </label>
              </div>

              {/* 允许地点微调 */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-900 flex items-center gap-1">
                  允许地点微调
                  <InfoTooltip content="开启后，管理员可以对考勤打卡地点进行细微调整，优化定位偏差" />
                </span>
                <Switch 
                  checked={allowLocationAdjust}
                  onCheckedChange={setAllowLocationAdjust}
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowOutdoorSheet(false)}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  toast.success('保存成功');
                  setShowOutdoorSheet(false);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
              >
                保存
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 休息日打卡规则设置 Sheet */}
      <Sheet open={showRestDaySheet} onOpenChange={setShowRestDaySheet}>
        <SheetContent side="right" className="w-auto min-w-[600px] max-w-[800px] p-0 flex flex-col">
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              休息日打卡规则
            </SheetTitle>
            <SheetDescription className="sr-only">设置休息日打卡规则</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              {/* 休息日打卡开启时间 */}
              <div className="space-y-3">
                <label className="text-sm text-gray-900">休息日打卡开启时间</label>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-700">每天</span>
                  <div className="relative">
                    <input
                      type="time"
                      value={restDayStartTime}
                      onChange={(e) => setRestDayStartTime(e.target.value)}
                      className="w-24 px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="rest-day-start"
                      checked={!restDayStartBeforeDay}
                      onChange={() => setRestDayStartBeforeDay(false)}
                      className="w-4 h-4 text-blue-600 cursor-pointer"
                    />
                    <span className="text-sm text-gray-700">开始前一天的考勤打卡</span>
                  </label>
                </div>
              </div>

              {/* 休息日打卡方式 */}
              <div className="space-y-3">
                <label className="text-sm text-gray-900">休息日打卡方式</label>
                
                {/* 标准打卡模式 */}
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="rest-day-clock-mode"
                    value="standard"
                    checked={restDayClockMode === 'standard'}
                    onChange={(e) => setRestDayClockMode(e.target.value)}
                    className="w-4 h-4 text-blue-600 cursor-pointer mt-0.5"
                  />
                  <div className="flex-1">
                    <div className="text-sm text-gray-900 mb-1">标准打卡模式</div>
                    <div className="text-xs text-gray-500">
                      第1次打卡是上班，第2次打卡是下班下班，依次更新下班打卡
                    </div>
                  </div>
                </label>

                {/* 严格打卡模式 */}
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="rest-day-clock-mode"
                    value="strict"
                    checked={restDayClockMode === 'strict'}
                    onChange={(e) => setRestDayClockMode(e.target.value)}
                    className="w-4 h-4 text-blue-600 cursor-pointer mt-0.5"
                  />
                  <div className="flex-1">
                    <div className="text-sm text-gray-900 mb-1">严格打卡模式</div>
                    <div className="text-xs text-gray-500">
                      第1次打卡是上班，第2次打卡是下班下班，第3次打卡是上班，依次交替
                    </div>
                  </div>
                </label>
              </div>

              {/* 最小打卡间隔 */}
              <div className="space-y-3">
                <label className="text-sm text-gray-900">最小打卡间隔</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">上班打卡</span>
                  <Select value={restDayMinInterval} onValueChange={setRestDayMinInterval}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unlimited">不限</SelectItem>
                      <SelectItem value="30">30分钟</SelectItem>
                      <SelectItem value="60">1小时</SelectItem>
                      <SelectItem value="120">2小时</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-gray-700">后可再次打卡</span>
                </div>
              </div>

              {/* 休息日打卡需审批 */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox 
                    id="rest-day-require-approval"
                    defaultChecked={false}
                    className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                  />
                  <span className="text-sm text-gray-900 flex items-center gap-1">
                    休息日打卡需审批
                    <InfoTooltip content="开启后，员工在休息日打卡需要经过管理员审批才能计入考勤记录" />
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowRestDaySheet(false)}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  toast.success('保存成功');
                  setShowRestDaySheet(false);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
              >
                保存
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 补卡规则设置 Sheet */}
      <Sheet open={showSupplementSheet} onOpenChange={setShowSupplementSheet}>
        <SheetContent side="right" className="w-auto min-w-[700px] max-w-[900px] p-0 flex flex-col">
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              设置补卡规则
            </SheetTitle>
            <SheetDescription className="sr-only">设置补卡规则</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto">
            {/* 新增按钮和搜索框 */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between gap-3">
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                  onClick={() => setShowAddSupplementSheet(true)}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  新增补卡规则
                </Button>
                <div className="relative flex-1 max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="请输入规则名称"
                    value={supplementSearchQuery}
                    onChange={(e) => setSupplementSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* 表格 */}
            <div className="px-6 py-4">
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs text-gray-600 w-8"></th>
                      <th className="px-4 py-3 text-left text-xs text-gray-600">规则名称</th>
                      <th className="px-4 py-3 text-left text-xs text-gray-600">规则内容</th>
                      <th className="px-4 py-3 text-left text-xs text-gray-600">应用范围</th>
                      <th className="px-4 py-3 text-left text-xs text-gray-600">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* 第一行：默认补卡规则 */}
                    <tr className="border-t border-gray-200">
                      <td className="px-4 py-3 text-sm">
                        <input
                          type="radio"
                          name="supplement-rule"
                          value="default"
                          checked={selectedSupplementRule === 'default'}
                          onChange={(e) => setSelectedSupplementRule(e.target.value)}
                          className="w-4 h-4 text-blue-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></div>
                          <span className="line-clamp-2 max-w-[5em] break-all" title="默认补卡规则">默认补...</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        <span className="line-clamp-2 max-w-[8em] break-all" title="不允许补卡">不允许补卡</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        <span className="line-clamp-2 max-w-[5em] break-all" title="全公司（设置了其他补卡规则的除外）">全公司...</span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <button className="text-blue-600 hover:text-blue-700">编辑</button>
                      </td>
                    </tr>

                    {/* 第二行：0821测试 */}
                    <tr className="border-t border-gray-200">
                      <td className="px-4 py-3 text-sm">
                        <input
                          type="radio"
                          name="supplement-rule"
                          value="0821test"
                          checked={selectedSupplementRule === '0821test'}
                          onChange={(e) => setSelectedSupplementRule(e.target.value)}
                          className="w-4 h-4 text-blue-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        <span className="line-clamp-2 max-w-[5em] break-all" title="0821测试">0821测试</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        <div className="space-y-1">
                          <div className="line-clamp-1 max-w-[8em] break-all" title="补卡次数：每个月可提交3次；每月的1日起算">补卡次数...</div>
                          <div className="line-clamp-1 max-w-[8em] break-all" title="补卡时间：可申请最近3个自然日内的补卡">补卡时间...</div>
                          <div className="line-clamp-1 max-w-[8em] break-all" title="补卡类型：缺卡、迟到、早退、正常">补卡类型...</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        <span className="line-clamp-2 max-w-[5em] break-all" title="未使用">未使用</span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <button className="text-blue-600 hover:text-blue-700">编辑</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
              <div className="flex items-center justify-center gap-2 mt-4">
                <span className="text-sm text-gray-500">共2项</span>
                <div className="flex items-center gap-1">
                  <button className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50" disabled>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button className="w-6 h-6 flex items-center justify-center border border-blue-500 bg-blue-50 text-blue-600 rounded text-sm">
                    1
                  </button>
                  <button className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50" disabled>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 可折叠的审批说明 */}
              <div className="mt-6 border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setShowApprovalSection(!showApprovalSection)}
                  className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <span className="text-sm text-gray-700">
                    员工可以通过以下审批批提交补卡申请
                  </span>
                  {showApprovalSection ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </button>
                {showApprovalSection && (
                  <div className="px-4 py-3 bg-white border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      补卡申请相关说明内容...
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowSupplementSheet(false)}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  toast.success('保存成功');
                  setShowSupplementSheet(false);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 拍照与人脸识别设置 Sheet */}
      <Sheet open={showPhotoSheet} onOpenChange={setShowPhotoSheet}>
        <SheetContent side="right" className="w-[540px] p-0 flex flex-col">
          <SheetHeader className="px-6 py-4 border-b border-gray-200">
            <SheetTitle className="text-base">
              拍照与人脸识别
            </SheetTitle>
            <SheetDescription className="sr-only">设置拍照与人脸识别</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              {/* 拍照打卡 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-900">拍照打卡</span>
                  <Switch
                    checked={enablePhotoClock}
                    onCheckedChange={setEnablePhotoClock}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  员工打卡时需拍照，照片会存档
                </p>
              </div>

              {/* 人脸识别 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-900">人脸识别</span>
                  <Switch
                    checked={enableFaceRecognition}
                    onCheckedChange={setEnableFaceRecognition}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  员工打卡时自动验证人脸，照片不存档
                </p>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowPhotoSheet(false)}
                className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                取消
              </Button>
              <Button
                onClick={() => {
                  toast.success('保存成功');
                  setShowPhotoSheet(false);
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded"
              >
                确定
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Fixed Bottom Action Buttons */}
      <div className="flex-shrink-0 sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 z-10">
        <div className="flex items-center justify-end gap-3">
          <Button
            variant="outline"
            onClick={onBack}
            className="px-5 py-2 rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
          >
            取消
          </Button>
          <Button
            onClick={() => {
              toast.success('保存成功');
              onBack();
            }}
            className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded"
          >
            保存设置
          </Button>
        </div>
      </div>

      {/* 新增补卡规则弹窗 */}
      <AddSupplementCardRuleSheet 
        open={showAddSupplementSheet} 
        onOpenChange={setShowAddSupplementSheet} 
      />

      {/* 新增加班规则弹窗 */}
      <AddOvertimeRuleSheet 
        isOpen={showAddOvertimeRuleSheet} 
        onClose={() => setShowAddOvertimeRuleSheet(false)}
        onOpenMoreRules={() => setShowMoreRulesSheet(true)}
      />

      {/* 更多规则设置弹窗 */}
      <MoreRulesSheet 
        isOpen={showMoreRulesSheet} 
        onClose={() => setShowMoreRulesSheet(false)} 
      />
    </div>
  );
}