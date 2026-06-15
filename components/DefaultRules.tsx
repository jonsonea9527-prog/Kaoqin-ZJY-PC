import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useState, useMemo } from 'react';
import { DrawerSidebar } from './schedule-enhanced/shared/DrawerSidebar';
import { ComplianceSettingsModal } from './ComplianceSettingsModal';
import { AutoBreakTimeModal } from './schedule-enhanced/AutoBreakTimeModal';
import { TimeSelectDropdown } from './schedule-enhanced/TimeSelectDropdown';
import { NumberSelectDropdown } from './schedule-enhanced/NumberSelectDropdown';
import { SchedulePersonSelector, SelectedItem } from './schedule-enhanced/shared/SchedulePersonSelector';
import { MemberOnlySelector } from './schedule-enhanced/shared/MemberOnlySelector';

interface DefaultRulesProps {
  onBack: () => void;
}

export function DefaultRules({ onBack }: DefaultRulesProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isComplianceModalOpen, setIsComplianceModalOpen] = useState(false);
  const [isAutoBreakTimeModalOpen, setIsAutoBreakTimeModalOpen] = useState(false);
  const [scheduleCycleType, setScheduleCycleType] = useState('当月');
  const [scheduleCycleDay, setScheduleCycleDay] = useState('2');
  const [enableMultipleShifts, setEnableMultipleShifts] = useState(true);
  const [enableNoPunchBetweenShifts, setEnableNoPunchBetweenShifts] = useState(true);
  const [enablePreEntryRestriction, setEnablePreEntryRestriction] = useState(true);
  const [enableTemporarySchedule, setEnableTemporarySchedule] = useState(true);
  const [temporaryShiftName, setTemporaryShiftName] = useState('系统默认班次名称');
  const [requireBreakTime, setRequireBreakTime] = useState(true);
  const [breakTimeThreshold, setBreakTimeThreshold] = useState(1.5);
  const [autoSetBreakTime, setAutoSetBreakTime] = useState(true);
  const [allowBreakTimeModify, setAllowBreakTimeModify] = useState(true);
  const [attendanceConversionRule, setAttendanceConversionRule] = useState('默认折算');
  const [attendanceDays, setAttendanceDays] = useState(1);
  const [defaultAttendanceDays, setDefaultAttendanceDays] = useState(1.00);
  const [autoHoursPerDay, setAutoHoursPerDay] = useState(8);
  const [scheduleModifyRule, setScheduleModifyRule] = useState('0');
  const [enableVacationModifyRule, setEnableVacationModifyRule] = useState(false);
  const [vacationModifyRestrictions, setVacationModifyRestrictions] = useState<string[]>([]);
  const [enableLeaveModifyRule, setEnableLeaveModifyRule] = useState(false);
  const [leaveModifyRestrictions, setLeaveModifyRestrictions] = useState<string[]>([]);
  const [publishRule, setPublishRule] = useState('0');
  const [enableUnscheduledReminder, setEnableUnscheduledReminder] = useState(true);
  const [unscheduledDaysAhead, setUnscheduledDaysAhead] = useState('1');
  const [unscheduledDaysThreshold, setUnscheduledDaysThreshold] = useState('1');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderScope, setReminderScope] = useState(['0', '1', '2']);
  const [allowShiftSelectWhenUnscheduled, setAllowShiftSelectWhenUnscheduled] = useState(false);
  const [allowPunchWhenUnscheduled, setAllowPunchWhenUnscheduled] = useState(false);

  // ===== 侧边栏关闭确认弹窗 - Dirty Tracking =====
  const CONFIRM_CLOSE_MESSAGE = '你修改的设置尚未保存，确定要离开吗？';

  // 编辑默认规则 dirty check
  const isEditRuleDirty = useMemo(() => {
    // 检查各个表单字段是否有变化（与初始默认值比较）
    if (scheduleCycleType !== '当月') return true;
    if (scheduleCycleDay !== '2') return true;
    if (!enableMultipleShifts || !enableNoPunchBetweenShifts || !enablePreEntryRestriction || !enableTemporarySchedule) return true;
    if (temporaryShiftName !== '系统默认班次名称') return true;
    if (!requireBreakTime || breakTimeThreshold !== 1.5) return true;
    if (!autoSetBreakTime || !allowBreakTimeModify) return true;
    if (attendanceConversionRule !== '默认折算') return true;
    if (defaultAttendanceDays !== 1.00 || autoHoursPerDay !== 8) return true;
    if (scheduleModifyRule !== '0') return true;
    if (enableVacationModifyRule || vacationModifyRestrictions.length > 0) return true;
    if (enableLeaveModifyRule || leaveModifyRestrictions.length > 0) return true;
    if (publishRule !== '0') return true;
    if (!enableUnscheduledReminder || unscheduledDaysAhead !== '1' || unscheduledDaysThreshold !== '1') return true;
    if (reminderTime !== '') return true;
    if (JSON.stringify(reminderScope.sort()) !== JSON.stringify(['0', '1', '2'].sort())) return true;
    if (allowShiftSelectWhenUnscheduled || allowPunchWhenUnscheduled) return true;
    return false;
  }, [
    scheduleCycleType, scheduleCycleDay, enableMultipleShifts, enableNoPunchBetweenShifts, 
    enablePreEntryRestriction, enableTemporarySchedule, temporaryShiftName, requireBreakTime, 
    breakTimeThreshold, autoSetBreakTime, allowBreakTimeModify, attendanceConversionRule, 
    defaultAttendanceDays, autoHoursPerDay, scheduleModifyRule, enableVacationModifyRule, 
    vacationModifyRestrictions, enableLeaveModifyRule, leaveModifyRestrictions, publishRule, 
    enableUnscheduledReminder, unscheduledDaysAhead, unscheduledDaysThreshold, reminderTime, 
    reminderScope, allowShiftSelectWhenUnscheduled, allowPunchWhenUnscheduled
  ]);

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>默认规则</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="bg-white">
            {/* 表单标题 */}
            <div className="mb-6">
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700">默认排班规则设置</label>
                <div className="relative group">
                  <svg viewBox="64 64 896 896" width="1em" height="1em" fill="currentColor" className="w-4 h-4 text-[#2db7f5] cursor-help">
                    <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"></path>
                    <path d="M623.6 316.7C593.6 290.4 554 276 512 276s-81.6 14.5-111.6 40.7C369.2 344 352 380.7 352 420v7.6c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V420c0-44.1 43.1-80 96-80s96 35.9 96 80c0 31.1-22 59.6-56.1 72.7-21.2 8.1-39.2 22.3-52.1 40.9-13.1 19-19.9 41.8-19.9 64.9V620c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8v-22.7a48.3 48.3 0 0 1 30.9-44.8c59-22.7 97.1-74.7 97.1-132.5.1-39.3-17.1-76-48.3-103.3zM472 732a40 40 0 1 0 80 0 40 40 0 1 0-80 0z"></path>
                  </svg>
                  <div className="invisible group-hover:visible absolute left-1/2 -translate-x-1/2 top-full mt-2 px-3 py-2 bg-white text-black text-xs rounded shadow-lg whitespace-nowrap z-50 border border-gray-200">
                    考勤组未设置排班规则时，系统自动适用该排班规则
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-px">
                      <div className="border-4 border-transparent border-b-white" style={{ filter: 'drop-shadow(0 -1px 0 rgba(0,0,0,0.1))' }}></div>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setIsDrawerOpen(true)}
                  className="ml-3 text-blue-600 text-sm hover:underline"
                >
                  设置
                </button>
              </div>
            </div>

            {/* 规则展示区域 */}
            <div className="space-y-3 text-sm">
              {/* 排班合规性 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">排班合规性：</div>
                <div className="text-gray-600">
                  工作日可排班，排班无上限；休息日可排班，排班无上限；节假日可排班，排班无上限；每周排班累计超过40小时，不允许再排班
                </div>
              </div>

              {/* 连续排班限 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">连续排班限制：</div>
                <div className="text-gray-600">
                  同一个人最多连续排2天班
                </div>
              </div>

              {/* 月排休限制 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">月排休限制：</div>
                <div className="text-gray-600">
                  1天 &lt;= 每月排休天数 &lt;= 3天
                </div>
              </div>

              {/* 排班风险预警 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">排班风险预警：</div>
                <div className="text-gray-600">
                  每日排班累计超过8小时，将提醒主管或排班人员；每周排班累计超过40小时，将提醒主管或排班人员
                </div>
              </div>

              {/* 排班修改规则 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">排班修改规：</div>
                <div className="text-gray-600">
                  可修改6个月内已经打过卡、逾时未排班的排班
                </div>
              </div>

              {/* 打卡限制 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">打卡限制：</div>
                <div className="text-gray-600">
                  未排班时，员工可以选择班次打卡或直接打卡
                </div>
              </div>

              {/* 发布规则 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">发布规则：</div>
                <div className="text-gray-600">
                  保存即自动发布
                </div>
              </div>

              {/* 一天多班次 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">一天多班次：</div>
                <div className="text-gray-600">
                  <div>开启</div>
                  <div>两个班次之间连班时，中间无需打卡：关闭</div>
                </div>
              </div>

              {/* 临排班 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">临时排班：</div>
                <div className="text-gray-600">
                  开启 （班次名称：系统默认班次名称）
                </div>
              </div>

              {/* 排休不可修改 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">排休不可修改：</div>
                <div className="text-gray-600">
                  关闭
                </div>
              </div>

              {/* 排班周期 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">排班周期：</div>
                <div className="text-gray-600">
                  每月2日至次月1日
                </div>
              </div>

              {/* 未排班提醒 */}
              <div className="flex">
                <div className="flex-shrink-0 text-gray-700">未排班提醒：</div>
                <div className="text-gray-600">
                  开启（提醒范围：考勤组主负责人、考勤组子负责人、未排班人员）
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 侧边栏 */}
      <DrawerSidebar
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="编辑排班规则"
        width={600}
        hasUnsavedChanges={isEditRuleDirty}
        confirmMessage={CONFIRM_CLOSE_MESSAGE}
      >
        <div className="flex flex-col h-full">
          {/* 表单内容区 */}
          <div className="flex-1 overflow-auto px-6 py-4">
            <div className="space-y-6">
              {/* 排班周期 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">排班周期</label>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <select 
                      value={scheduleCycleType}
                      onChange={(e) => setScheduleCycleType(e.target.value)}
                      className="appearance-none px-3 py-1.5 pr-8 border border-gray-300 rounded text-sm outline-none"
                    >
                      <option value="当月">当月</option>
                      <option value="上月">上月</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  <div className="relative">
                    <select
                      value={scheduleCycleDay}
                      onChange={(e) => setScheduleCycleDay(e.target.value)}
                      className="appearance-none px-3 py-1.5 pr-8 border border-gray-300 rounded text-sm outline-none w-20"
                    >
                      {Array.from({ length: 7 }, (_, i) => i + 1).map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  <span className="text-sm text-gray-700">日至次月1日</span>
                </div>
              </div>

              {/* 排班合规性设置 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">
                  排班合规性设置<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded p-4">
                  <button
                    onClick={() => setIsComplianceModalOpen(true)}
                    className="mb-3 px-4 py-1.5 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
                  >
                    修 改
                  </button>
                  <div className="space-y-3 text-sm">
                    <div>
                      <div className="font-semibold text-gray-700 mb-2">排班上限设置</div>
                      <div className="bg-white border border-gray-200 rounded p-3 text-gray-600 space-y-1">
                        <div>工作日可排班，排班无上限</div>
                        <div>休息日可排班，排班无上限</div>
                        <div>节假日可排班，排班无上限</div>
                        <div>每周排班累计超过40小时，不允许再排班</div>
                        <div>连续排班限制：同一个人最多连续排2天班</div>
                        <div>月排休限制：每月排休1天&lt;=排休天数&lt;=3天</div>
                      </div>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-700 mb-2">排班风险预警</div>
                      <div className="bg-white border border-gray-200 rounded p-3 text-gray-600 space-y-1">
                        <div>每日排班累计超过8小时后，提醒主管或排班人员</div>
                        <div>每周排计超过40小时后，提醒主管或排班人员</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 开启一天多班次 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">开启一天多班次</span>
                  <button
                    onClick={() => setEnableMultipleShifts(!enableMultipleShifts)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      enableMultipleShifts ? '' : 'bg-gray-300'
                    }`}
                    style={enableMultipleShifts ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enableMultipleShifts ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500">开启后，一天可以排多个班次；不开启一天只能排一个班次</p>
              </div>

              {/* 两个班次之间连班时，中间无需打卡 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">两个班次之间连班时，中间无需打卡</span>
                  <button
                    onClick={() => setEnableNoPunchBetweenShifts(!enableNoPunchBetweenShifts)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      enableNoPunchBetweenShifts ? '' : 'bg-gray-300'
                    }`}
                    style={enableNoPunchBetweenShifts ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enableNoPunchBetweenShifts ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500">开启后，两个班次之间连班时，中间无打卡</p>
              </div>

              {/* 开启入职前日期不允许排班 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">开启入职前日期不允许排班</span>
                  <button
                    onClick={() => setEnablePreEntryRestriction(!enablePreEntryRestriction)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      enablePreEntryRestriction ? '' : 'bg-gray-300'
                    }`}
                    style={enablePreEntryRestriction ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enablePreEntryRestriction ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500">开启后，新入职员工入职前日期不允许在排班</p>
              </div>

              {/* 开启临时排班 */}
              <div className="bg-gray-50 border border-gray-200 rounded p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">开启临时排班</span>
                  <button
                    onClick={() => setEnableTemporarySchedule(!enableTemporarySchedule)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      enableTemporarySchedule ? '' : 'bg-gray-300'
                    }`}
                    style={enableTemporarySchedule ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enableTemporarySchedule ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                {enableTemporarySchedule && (
                  <div className="space-y-3 mt-3">
                    <p className="text-sm text-gray-500">开启后，针对临时班次可以直接划线排班，不需要再去添加班次信息</p>
                    
                    <select
                      value={temporaryShiftName}
                      onChange={(e) => setTemporaryShiftName(e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm outline-none"
                    >
                      <option value="系统默认班次名称">系统默认班次名称</option>
                      <option value="自定义班次名称">自定义班次名称</option>
                    </select>
                    
                    <p className="text-sm text-gray-500">系统默认时班次的名称都叫"临时班次"</p>
                    
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={requireBreakTime}
                        onChange={(e) => setRequireBreakTime(e.target.checked)}
                        className="w-4 h-4"
                        style={{ accentColor: '#0089FF' }}
                      />
                      <div className="flex items-center gap-2 text-sm">
                        <span>当临时排班时长超过</span>
                        <input
                          type="number"
                          value={breakTimeThreshold}
                          onChange={(e) => setBreakTimeThreshold(parseFloat(e.target.value))}
                          step="0.5"
                          min="0"
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-sm outline-none"
                        />
                        <span>小时，必须设置休息时长</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">是否自动设置休息时</span>
                      <button
                        onClick={() => setAutoSetBreakTime(!autoSetBreakTime)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          autoSetBreakTime ? '' : 'bg-gray-300'
                        }`}
                        style={autoSetBreakTime ? { backgroundColor: '#0089FF' } : undefined}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            autoSetBreakTime ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    
                    {autoSetBreakTime && (
                      <div className="bg-white border border-gray-200 rounded p-3">
                        <div className="text-sm text-gray-600 mb-2">
                          时长≧1小时的临时班次，上班1小时后，需休息5分钟
                        </div>
                        <button
                          onClick={() => setIsAutoBreakTimeModalOpen(true)}
                          className="mb-2 px-4 py-1.5 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
                        >
                          修 改
                        </button>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={allowBreakTimeModify}
                            onChange={(e) => setAllowBreakTimeModify(e.target.checked)}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">系统自动设置休息时间后，允许排班人进行修改</span>
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <div className="text-sm text-gray-700 mb-2 font-semibold">出勤天数折算规则</div>
                      <div className="space-y-3">
                        <select
                          value={attendanceConversionRule}
                          onChange={(e) => setAttendanceConversionRule(e.target.value)}
                          className="bg-white px-3 py-1.5 border border-gray-300 rounded text-sm outline-none"
                          style={{ width: '240px' }}
                        >
                          <option value="默认折算">默认折算</option>
                          <option value="排班时手动填写">排班时手动填写</option>
                          <option value="系统按规则自动折算">系统按规则自动折算</option>
                          <option value="不计为出勤">不计为出勤</option>
                        </select>
                        
                        {/* 规则说明区域 - 仅在默认折算和系统按规则自动折算时显示 */}
                        {(attendanceConversionRule === '默认折算' || attendanceConversionRule === '系统按规则自动折算') && (
                          <div className="rounded p-3" style={{ backgroundColor: '#FAFAFA' }}>
                            {attendanceConversionRule === '默认折算' && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <span>排的临时班次默认记为</span>
                                  <input
                                    type="number"
                                    value={defaultAttendanceDays}
                                    onChange={(e) => setDefaultAttendanceDays(parseFloat(e.target.value) || 0.05)}
                                    step="0.05"
                                    min="0.05"
                                    className="bg-white w-20 px-2 py-1 border border-gray-300 rounded text-sm outline-none"
                                  />
                                  <span>天</span>
                                </div>
                                <div className="text-sm text-gray-500">例如排一个时长为5小时的临时班次，则折算为1天出勤</div>
                              </div>
                            )}
                            
                            {attendanceConversionRule === '系统按规则自动折算' && (
                              <div className="space-y-2">
                                <div className="text-sm text-gray-600">按统一设置的X小时对应一天规则折算</div>
                                <div className="flex items-center gap-2 text-sm text-gray-600 mt-2">
                                  <span>每</span>
                                  <input
                                    type="number"
                                    value={autoHoursPerDay}
                                    onChange={(e) => setAutoHoursPerDay(parseFloat(e.target.value) || 8)}
                                    step="0.5"
                                    min="1"
                                    max="24"
                                    className="bg-white w-16 px-2 py-1 border border-gray-300 rounded text-sm outline-none"
                                  />
                                  <span>小时折算为1天</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 打卡限制 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">
                  打卡限制
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={allowShiftSelectWhenUnscheduled}
                      onChange={(e) => setAllowShiftSelectWhenUnscheduled(e.target.checked)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">未排班时，员工可以选择班次打卡</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={allowPunchWhenUnscheduled}
                      onChange={(e) => setAllowPunchWhenUnscheduled(e.target.checked)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">未排班时，员工可以打卡</span>
                  </label>
                </div>
              </div>

              {/* 排班修改规则 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">
                  排班修改规则<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="space-y-3">
                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="0"
                        checked={scheduleModifyRule === '0'}
                        onChange={(e) => setScheduleModifyRule(e.target.value)}
                        className="w-4 h-4"
                        style={{ accentColor: '#0089FF' }}
                      />
                      <span className="text-sm">可修改已发生排班</span>
                    </label>
                    <p className="text-sm text-gray-500 ml-6">可修改6个月内已经打过卡、逾时未排班的排班</p>
                  </div>
                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="1"
                        checked={scheduleModifyRule === '1'}
                        onChange={(e) => setScheduleModifyRule(e.target.value)}
                        className="w-4 h-4"
                        style={{ accentColor: '#0089FF' }}
                      />
                      <span className="text-sm">不可修改已发生排班</span>
                    </label>
                    <p className="text-sm text-gray-500 ml-6">不可修改昨天及昨天以前的排班</p>
                  </div>
                </div>
              </div>

              {/* 排休修改规则 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">排休修改规则</span>
                  <button
                    onClick={() => setEnableVacationModifyRule(!enableVacationModifyRule)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      enableVacationModifyRule ? '' : 'bg-gray-300'
                    }`}
                    style={enableVacationModifyRule ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enableVacationModifyRule ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                {enableVacationModifyRule && (
                  <div className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('mainAdmin')}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setVacationModifyRestrictions([...vacationModifyRestrictions, 'mainAdmin']);
                            } else {
                              setVacationModifyRestrictions(vacationModifyRestrictions.filter(r => r !== 'mainAdmin'));
                            }
                          }}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">考勤组主负责人不能修改排休</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('subAdmin')}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setVacationModifyRestrictions([...vacationModifyRestrictions, 'subAdmin']);
                            } else {
                              setVacationModifyRestrictions(vacationModifyRestrictions.filter(r => r !== 'subAdmin'));
                            }
                          }}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">考勤组子负责人不能修改排休</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('scheduler')}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setVacationModifyRestrictions([...vacationModifyRestrictions, 'scheduler']);
                            } else {
                              setVacationModifyRestrictions(vacationModifyRestrictions.filter(r => r !== 'scheduler'));
                            }
                          }}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">排班子管理员不能修改排休（同号提示：在排班管理权限设置中添加的排班人员）</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={vacationModifyRestrictions.includes('person')}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setVacationModifyRestrictions([...vacationModifyRestrictions, 'person']);
                            } else {
                              setVacationModifyRestrictions(vacationModifyRestrictions.filter(r => r !== 'person'));
                            }
                          }}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">排班人不能修改排休（同号提示：在排班人中添加的有排班权限的人员</span>
                      </label>
                    </div>
                    {enableVacationModifyRule && vacationModifyRestrictions.length === 0 && (
                      <p className="text-xs text-red-500">请选择排休修改规则</p>
                    )}
                  </div>
                )}
              </div>

              {/* 请假后排班修改规则 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">请假后排班修改规则</span>
                  <button
                    onClick={() => setEnableLeaveModifyRule(!enableLeaveModifyRule)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      enableLeaveModifyRule ? '' : 'bg-gray-300'
                    }`}
                    style={enableLeaveModifyRule ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enableLeaveModifyRule ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                {enableLeaveModifyRule && (
                  <div className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={leaveModifyRestrictions.includes('noScheduleNoAdd')}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setLeaveModifyRestrictions([...leaveModifyRestrictions, 'noScheduleNoAdd']);
                            } else {
                              setLeaveModifyRestrictions(leaveModifyRestrictions.filter(r => r !== 'noScheduleNoAdd'));
                            }
                          }}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">员工未排班已进行了请假，不允许再排班</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={leaveModifyRestrictions.includes('hasScheduleNoModify')}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setLeaveModifyRestrictions([...leaveModifyRestrictions, 'hasScheduleNoModify']);
                            } else {
                              setLeaveModifyRestrictions(leaveModifyRestrictions.filter(r => r !== 'hasScheduleNoModify'));
                            }
                          }}
                          className="w-4 h-4"
                          style={{ accentColor: '#0089FF' }}
                        />
                        <span className="text-sm">员工已排班已进行了请假，不允许再修改排班</span>
                      </label>
                    </div>
                    {enableLeaveModifyRule && leaveModifyRestrictions.length === 0 && (
                      <p className="text-xs text-red-500">请选择请假后排班修改规则</p>
                    )}
                  </div>
                )}
              </div>

              {/* 排班发布规则 */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-semibold">
                  排班发布规则<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="0"
                      checked={publishRule === '0'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">保存即自动发布</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="1"
                      checked={publishRule === '1'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">手动发布</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="2"
                      checked={publishRule === '2'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">审批通过后自动发布</span>
                    <button className="text-blue-600 text-sm hover:underline">设置审批流程</button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="3"
                      checked={publishRule === '3'}
                      onChange={(e) => setPublishRule(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#0089FF' }}
                    />
                    <span className="text-sm">审批通过后手动发布</span>
                    <button className="text-blue-600 text-sm hover:underline">设置审批流程</button>
                  </div>
                </div>
              </div>

              {/* 未排班提醒 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">未排班提醒</span>
                  <button
                    onClick={() => setEnableUnscheduledReminder(!enableUnscheduledReminder)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      enableUnscheduledReminder ? '' : 'bg-gray-300'
                    }`}
                    style={enableUnscheduledReminder ? { backgroundColor: '#0089FF' } : undefined}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enableUnscheduledReminder ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-500 mb-3">开启后，未进行排班或排休时都会进行提醒</p>
                
                {enableUnscheduledReminder && (
                  <div className="bg-gray-50 border border-gray-200 rounded p-4 space-y-4">
                    {/* 未排班规则 */}
                    <div>
                      <label className="block text-sm text-gray-700 mb-2 font-semibold">未排班规则</label>
                      <div className="flex items-center gap-2 flex-wrap text-sm">
                        <span>今天至</span>
                        <select
                          value={unscheduledDaysAhead}
                          onChange={(e) => setUnscheduledDaysAhead(e.target.value)}
                          className="px-3 py-1.5 border border-gray-300 rounded text-sm outline-none w-20"
                        >
                          {Array.from({ length: 30 }, (_, i) => i + 1).map(day => (
                            <option key={day} value={day}>{day}</option>
                          ))}
                        </select>
                        <span>天内，</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap text-sm mt-2">
                        <span>未排班天数超过</span>
                        <select
                          value={unscheduledDaysThreshold}
                          onChange={(e) => setUnscheduledDaysThreshold(e.target.value)}
                          className="px-3 py-1.5 border border-gray-300 rounded text-sm outline-none w-20"
                        >
                          {Array.from({ length: 30 }, (_, i) => i + 1).map(day => (
                            <option key={day} value={day}>{day}</option>
                          ))}
                        </select>
                        <span>天则提醒</span>
                      </div>
                    </div>
                    
                    {/* 提醒时间 */}
                    <div>
                      <label className="block text-sm text-gray-700 mb-2 font-semibold">
                        提醒时间<span className="text-red-500 ml-1">*</span>
                      </label>
                      <div className="flex items-center gap-2 text-sm">
                        <span>每天</span>
                        <TimeSelectDropdown
                          value={reminderTime}
                          onChange={setReminderTime}
                        />
                        <span>提醒</span>
                      </div>
                    </div>
                    
                    {/* 提醒范围 */}
                    <div>
                      <label className="block text-sm text-gray-700 mb-2 font-semibold">
                        提醒范围<span className="text-red-500 ml-1">*</span>
                      </label>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value="0"
                            checked={reminderScope.includes('0')}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setReminderScope([...reminderScope, '0']);
                              } else {
                                setReminderScope(reminderScope.filter(s => s !== '0'));
                              }
                            }}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">考勤组主负责人</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value="1"
                            checked={reminderScope.includes('1')}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setReminderScope([...reminderScope, '1']);
                              } else {
                                setReminderScope(reminderScope.filter(s => s !== '1'));
                              }
                            }}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">考勤组子负责人</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value="2"
                            checked={reminderScope.includes('2')}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setReminderScope([...reminderScope, '2']);
                              } else {
                                setReminderScope(reminderScope.filter(s => s !== '2'));
                              }
                            }}
                            className="w-4 h-4"
                            style={{ accentColor: '#0089FF' }}
                          />
                          <span className="text-sm">未被排班人员</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-2 flex-shrink-0">
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="px-4 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50"
            >
              取 消
            </button>
            <button
              onClick={() => {
                console.log('保存成功');
                setIsDrawerOpen(false);
              }}
              className="px-4 py-1.5 text-white rounded text-sm"
              style={{ backgroundColor: '#0089FF', borderRadius: '5px' }}
            >
              保 存
            </button>
          </div>
        </div>
      </DrawerSidebar>

      {/* 排班合规性设置模态框 */}
      <ComplianceSettingsModal
        isOpen={isComplianceModalOpen}
        onClose={() => setIsComplianceModalOpen(false)}
      />

      {/* 自动休息时间设置模态框 */}
      <AutoBreakTimeModal
        isOpen={isAutoBreakTimeModalOpen}
        onClose={() => setIsAutoBreakTimeModalOpen(false)}
      />
    </div>
  );
}