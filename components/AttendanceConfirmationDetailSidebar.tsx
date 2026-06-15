import { X } from 'lucide-react';

interface EmployeeData {
  id: string;
  name: string;
  department: string;
  avatar: string;
  workDays: number;
  actualDays: number;
  restDays: number;
  punchSupplementTimes: number;
  lateTimes: number;
  seriousLateTimes: number;
  earlyTimes: number;
  clockInMissTimes: number;
  clockOutMissTimes: number;
  absentDays: number;
  absentLateDays: number;
  attendanceShifts: number;
  workHours: number;
  attendanceResult: number;
  businessTripHours: number;
  restDayOvertimeFee: number;
  workDayOvertimeFee: number;
  holidayOvertimeFee: number;
  lateDuration: number;
  lateHours: number;
  earlyDuration: number;
  outingHours: number;
  overtimeByApproval: number;
  totalOvertimeHours: number;
  restDayOvertime: number;
  workDayOvertime: number;
  holidayOvertime: number;
  restDayCompensatory: number;
  workDayCompensatory: number;
  holidayCompensatory: number;
  seriousLateDuration: number;
  // 各类假期
  gameLeave: number;
  nursingLeave: number;
  mobileTestLeave: number;
  compensatoryLeave: number;
  annualLeave: number;
  maternityLeave: number;
  testLeave: number;
  personalLeave: number;
  holidayExpiryReminder123: number;
  anniversaryLeave: number;
  holidayExpiryReminder: number;
  test21111: number;
  cityQuota: number;
  parentingLeaveTest: number;
  compensatoryTestLeave: number;
  testHoliday: number;
}

interface AttendanceConfirmationDetailSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  employee: EmployeeData | null;
  selectedMonth: string;
  onEdit?: () => void;
}

/**
 * 考勤确认单详情侧边栏组件
 * 
 * 标准侧边栏样式：遮罩top 113px、面板宽632px、标题20px加粗、slideInRight动画
 */
export function AttendanceConfirmationDetailSidebar({
  isOpen,
  onClose,
  employee,
  selectedMonth,
  onEdit
}: AttendanceConfirmationDetailSidebarProps) {
  if (!employee || !isOpen) return null;

  return (
    <>
      {/* 内嵌动画 + 按钮 hover 样式 */}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .detail-sidebar-edit-btn { transition: border-color 0.2s, color 0.2s; }
        .detail-sidebar-edit-btn:hover { border-color: #0089FF !important; color: #0089FF !important; }
      `}</style>

      {/* 遮罩层 - 距顶部113px，#8C8C8C 50%透明度 */}
      <div
        className="fixed inset-0 z-[1999]"
        style={{ top: '113px', backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
        onClick={onClose}
      />

      {/* 侧边栏面板 */}
      <div
        className="fixed right-0 z-[2000] bg-white flex flex-col"
        style={{
          top: '113px',
          bottom: 0,
          width: '632px',
          boxShadow: '-2px 0 8px rgba(0, 0, 0, 0.15)',
          animation: 'slideInRight 0.3s ease-out',
        }}
      >
        {/* 标题栏 - 标准样式：padding 24 24 16，标题20px加粗 */}
        <div
          className="flex items-center justify-between flex-shrink-0"
          style={{ padding: '24px 24px 16px' }}
        >
          <span style={{ fontSize: '20px', color: '#000', fontWeight: 'bold' }}>
            考勤确认单
          </span>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer text-[#999] hover:text-[#666] transition-colors p-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 可滚动内容区域 */}
        <div className="flex-1 overflow-y-auto" style={{ padding: '0 24px 24px' }}>
          {/* 用户信息头部 */}
          <div
            className="flex items-center"
            style={{
              gap: '16px',
              paddingBottom: '20px',
              borderBottom: '1px solid #f0f0f0',
            }}
          >
            {/* 头像 */}
            <img
              src={employee.avatar}
              alt={employee.name}
              style={{
                width: '70px',
                height: '70px',
                borderRadius: '4px',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />

            {/* 姓名 + 部门 */}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '16px', color: '#333', fontWeight: 500, marginBottom: '8px' }}>
                {employee.name}
              </div>
              <div style={{ fontSize: '14px', color: '#8C8C8C' }}>
                {employee.department}
              </div>
            </div>

            {/* 编辑明细按钮 */}
            <button
              type="button"
              className="detail-sidebar-edit-btn"
              onClick={onEdit}
              style={{
                padding: '4px 15px',
                fontSize: '14px',
                borderRadius: '5px',
                border: '1px solid #d9d9d9',
                backgroundColor: '#fff',
                color: '#333',
                cursor: 'pointer',
                height: '32px',
                whiteSpace: 'nowrap',
              }}
            >
              编辑明细
            </button>
          </div>

          {/* 手机预览区域 */}
          <div
            className="flex justify-center"
            style={{ paddingTop: '24px' }}
          >
            <div style={{ width: '275px' }}>
              {/* 手机框架 */}
              <div
                style={{
                  width: '275px',
                  height: '537px',
                  border: '2px solid #D1D5DB',
                  borderRadius: '36px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                  backgroundColor: '#fff',
                  overflow: 'hidden',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  paddingTop: '28px',
                }}
              >
                {/* 手机顶部听筒和摄像头 */}
                <div
                  style={{
                    position: 'absolute',
                    top: '12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    zIndex: 10,
                  }}
                >
                  <div
                    style={{
                      width: '4px',
                      height: '4px',
                      borderRadius: '50%',
                      backgroundColor: '#1F2937',
                    }}
                  />
                  <div
                    style={{
                      width: '30px',
                      height: '3px',
                      borderRadius: '2px',
                      backgroundColor: '#1F2937',
                    }}
                  />
                </div>

                {/* 内容区域 */}
                <div
                  style={{
                    backgroundColor: '#f5f5f5',
                    flex: 1,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                  }}
                >
                  {/* 标题 */}
                  <div
                    style={{
                      height: '20px',
                      fontSize: '12px',
                      color: '#333',
                      fontWeight: 500,
                      marginBottom: '12px',
                      textAlign: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      flexShrink: 0,
                    }}
                  >
                    <span>{selectedMonth}考勤确认单</span>
                    <span
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        backgroundColor: '#FA8C16',
                        color: '#fff',
                        fontSize: '10px',
                        padding: '1px 6px',
                        borderRadius: '3px',
                      }}
                    >
                      需填写
                    </span>
                  </div>

                  {/* 内容列表 - 带自定义滚动条 */}
                  <div
                    style={{
                      flex: 1,
                      overflowY: 'auto',
                      padding: '0 10px',
                      position: 'relative',
                    }}
                  >
                    {/* 温馨提示 */}
                    <div
                      style={{
                        height: '61px',
                        backgroundColor: '#FFF7E6',
                        border: '1px solid #FFE7BA',
                        borderRadius: '3px',
                        padding: '8px',
                        marginBottom: '8px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <h3 style={{ fontSize: '11px', color: '#333', fontWeight: 500, marginBottom: '4px' }}>
                        温馨提示
                      </h3>
                      <p style={{ fontSize: '10px', color: '#666', lineHeight: '16px', margin: 0 }}>
                        请仔细核对考勤数据，并及时确认！
                      </p>
                    </div>

                    {/* 详细列表 */}
                    <div
                      style={{
                        backgroundColor: '#fff',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        marginBottom: '10px',
                      }}
                    >
                      {/* 基础信息 */}
                      <AttendanceItem label="姓名" value={employee.name} />
                      <AttendanceItem label="应出勤天数" value={employee.workDays.toString()} />
                      <AttendanceItem label="出勤天数" value={employee.actualDays.toString()} />
                      <AttendanceItem label="休息天数" value={employee.restDays.toString()} />
                      <AttendanceItem label="补卡次数" value={employee.punchSupplementTimes.toString()} />
                      {/* 考勤统计 */}
                      <AttendanceItem label="迟到次数" value={employee.lateTimes.toString()} />
                      <AttendanceItem label="严重迟到次数" value={employee.seriousLateTimes.toString()} />
                      <AttendanceItem label="早退次数" value={employee.earlyTimes.toString()} />
                      <AttendanceItem label="上班缺卡次数" value={employee.clockInMissTimes.toString()} />
                      <AttendanceItem label="下班缺卡次数" value={employee.clockOutMissTimes.toString()} />
                      <AttendanceItem label="旷工天数" value={employee.absentDays.toString()} />
                      <AttendanceItem label="旷工迟到天数" value={employee.absentLateDays.toString()} />
                      {/* 工作统计 */}
                      <AttendanceItem label="出勤班次" value={employee.attendanceShifts.toString()} />
                      <AttendanceItem label="工作时长" value={employee.workHours.toString()} />
                      <AttendanceItem label="考勤结果" value={employee.attendanceResult.toString()} />
                      <AttendanceItem label="出差时长" value={employee.businessTripHours.toString()} />
                      {/* 加班统计 */}
                      <AttendanceItem label="休息日（转加班费）" value={employee.restDayOvertimeFee.toString()} />
                      <AttendanceItem label="工作日（转加班费）" value={employee.workDayOvertimeFee.toString()} />
                      <AttendanceItem label="节假日（转加班费）" value={employee.holidayOvertimeFee.toString()} />
                      <AttendanceItem label="迟到时长" value={employee.lateDuration.toString()} />
                      {/* 假期统计 */}
                      <AttendanceItem label="游戏假" value={employee.gameLeave.toString()} />
                      <AttendanceItem label="哺乳假" value={employee.nursingLeave.toString()} />
                      <AttendanceItem label="手机端测试请假" value={employee.mobileTestLeave.toString()} />
                      <AttendanceItem label="调休假" value={employee.compensatoryLeave.toString()} />
                      <AttendanceItem label="年假" value={employee.annualLeave.toString()} />
                      <AttendanceItem label="产假" value={employee.maternityLeave.toString()} />
                      <AttendanceItem label="测试" value={employee.testLeave.toString()} />
                      <AttendanceItem label="事假" value={employee.personalLeave.toString()} />
                      <AttendanceItem label="假期过期提醒 123" value={employee.holidayExpiryReminder123.toString()} />
                      <AttendanceItem label="司庆" value={employee.anniversaryLeave.toString()} />
                      <AttendanceItem label="假期过期提醒" value={employee.holidayExpiryReminder.toString()} />
                      <AttendanceItem label="测试21111" value={employee.test21111.toString()} />
                      <AttendanceItem label="城市配额" value={employee.cityQuota.toString()} />
                      <AttendanceItem label="测试育儿假" value={employee.parentingLeaveTest.toString()} />
                      <AttendanceItem label="调休测试假期" value={employee.compensatoryTestLeave.toString()} />
                      <AttendanceItem label="测试假期" value={employee.testHoliday.toString()} />
                      {/* 其他统计 */}
                      <AttendanceItem label="早退时长" value={employee.earlyDuration.toString()} />
                      <AttendanceItem label="外出时长" value={employee.outingHours.toString()} />
                      <AttendanceItem label="加班-审批单统计" value={employee.overtimeByApproval.toString()} />
                      <AttendanceItem label="加班总时长" value={employee.totalOvertimeHours.toString()} />
                      <AttendanceItem label="休息日加班" value={employee.restDayOvertime.toString()} />
                      <AttendanceItem label="工作日加班" value={employee.workDayOvertime.toString()} />
                      <AttendanceItem label="节假日加班" value={employee.holidayOvertime.toString()} />
                      <AttendanceItem label="休息日（转调休）" value={employee.restDayCompensatory.toString()} />
                      <AttendanceItem label="工作日（转调休）" value={employee.workDayCompensatory.toString()} />
                      <AttendanceItem label="节假日（转调休）" value={employee.holidayCompensatory.toString()} />
                      <AttendanceItem label="严重迟到时长" value={employee.seriousLateDuration.toString()} />
                    </div>
                  </div>
                </div>

                {/* 底部 Home 键指示器容器 */}
                <div
                  style={{
                    height: '35px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: '80px',
                      height: '3px',
                      backgroundColor: '#1F2937',
                      borderRadius: '2px',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// 考勤项组件
function AttendanceItem({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '34px',
        marginBottom: '8px',
        padding: '10px',
        borderBottom: '1px solid #f0f0f0',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ fontSize: '14px', color: '#666', flex: 1 }}>
        {label}
      </div>
      <div style={{ fontSize: '14px', color: '#333', textAlign: 'right' }}>
        {value}
      </div>
    </div>
  );
}