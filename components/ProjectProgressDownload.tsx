import { Download } from 'lucide-react';
import { Button } from './ui/button';
import * as XLSX from 'xlsx';

export function ProjectProgressDownload() {
  const handleDownload = () => {
    // 考勤打卡应用 - 页面统计数据
    const attendancePages = [
      ['序号', '页面类别', '页面名称', '组件文件', '使用路径', '功能描述', '开发状态', '操作人'],
      
      // 页面主菜单
      [1, '页面主菜单', '工作台', '/components/Workspace.tsx', '工作台', '钉钉主工作台页面，包含考勤打卡入口', '✅ 已完成', 'Sam'],
      [2, '页面主菜单', '考勤仪表盘', '/components/AttendanceDashboard.tsx', '工作台 → 考勤打卡', '考勤系统主控制台，包含所有考勤功能入口', '✅ 已完成', 'Sam'],
      
      // 独立功能页面 - 考勤组管理
      [3, '独立功能页面', '考勤概览', '/components/AttendanceDashboard.tsx', '考勤打卡 → 考勤概览', '展示今日打卡数据、异常统计、快捷操作', '✅ 已完成', 'Sam'],
      [4, '独立功能页面', '考勤组管理列表', '/components/AttendanceGroupManagement.tsx', '考勤打卡 → 考勤组管理', '考勤组列表查看、新增、编辑、删除', '✅ 已完成', 'Sam'],
      [5, '独立功能页面', '新增考勤组', '/components/attendance/groups/AddAttendanceGroup.tsx', '考勤打卡 → 考勤组管理 → 新增考勤组', '创建新考勤组，配置考勤人员和规则', '✅ 已完成', 'Sam'],
      [6, '独立功能页面', '编辑考勤组', '/components/attendance/groups/EditAttendanceGroup.tsx', '考勤打卡 → 考勤组管理 → 编辑', '编辑考勤组详细信息和规则配置', '✅ 已完成', 'Sam'],
      
      // 独立功能页面 - 班次和排班
      [7, '独立功能页面', '班次管理', '/components/schedule-enhanced/ShiftManagement.tsx', '考勤打卡 → 班次管理', '班次模板配置、上下班时间设置', '✅ 已完成', 'Sam'],
      [8, '独立功能页面', '排班日历', '/components/schedule-enhanced/ScheduleManagement.tsx', '考勤打卡 → 排班管理 → 排班', '排班日历视图，班次分配和调整', '✅ 已完成', 'Sam'],
      [9, '独立功能页面', '排班报表入口', '/components/schedule-enhanced/ScheduleReports.tsx', '考勤打卡 → 排班管理 → 排班报表', '排班报表功能入口页面', '✅ 已完成', 'Sam'],
      [10, '独立功能页面', '排班统计分析', '/components/schedule-enhanced/ScheduleStatisticsAnalysis.tsx', '考勤打卡 → 排班管理 → 排班报表 → 排班统计分析', '排班数据统计分析和图表展示', '✅ 已完成', 'Sam'],
      [11, '独立功能页面', '调度记录查询', '/components/schedule-enhanced/DispatchRecordQuery.tsx', '考���打卡 → 排班管理 → 排班报表 → 调度记录查询', '调度历史记录查询和导出', '✅ 已完成', 'Sam'],
      [12, '独立功能页面', '换班记录查询', '/components/schedule-enhanced/ShiftChangeRecordQuery.tsx', '考勤打卡 → 排班管理 → 排班报表 → 换班记录查询', '换班申请记录查询和统计', '✅ 已完成', 'Sam'],
      [13, '独立功能页面', '综合工时制', '/components/ComprehensiveWorkingHours.tsx', '考勤打卡 → 排班管理 → 排班报表 → 综合工时制', '综合工时制管理和统计', '✅ 已完成', 'Sam'],
      [14, '独立功能页面', '排班设置入口', '/components/schedule-enhanced/ScheduleSettings.tsx', '考勤打卡 → 排班管理 → 排班设置', '排班设置功能入口页面', '✅ 已完成', 'Sam'],
      [15, '独立功能页面', '小组织管理', '/components/SmallOrganizationManagement.tsx', '考勤打卡 → 排班管理 → 排班设置 → 小组织管理', '小组织架构管理和配置', '✅ 已完成', 'Sam'],
      [16, '独立功能页面', '排班设置详细', '/components/schedule-enhanced/ScheduleSettingsMain.tsx', '考勤打卡 → 排班管理 → 排班设置 → 排班设置', '排班规则和参数详细配置', '✅ 已完成', 'Sam'],
      [17, '独立功能页面', '调度设置', '/components/schedule-enhanced/DispatchSettings.tsx', '考勤打卡 → 排班管理 → 排班设置 → 调度设置', '调度规则和流程配置', '✅ 已完成', 'Sam'],
      [18, '独立功能页面', '默认规则', '/components/DefaultRules.tsx', '考勤打卡 → 排班管理 → 排班设置 → 默认规则', '系统默认规则设置', '✅ 已完成', 'Sam'],
      [19, '独立功能页面', '权限设置', '/components/PermissionSettings.tsx', '考勤打卡 → 排班管理 → 排班设置 → 权限设置', '排班权限管理和分配', '✅ 已完成', 'Sam'],
      [20, '独立功能页面', '系统日志', '/components/schedule-enhanced/SystemLog.tsx', '考勤打卡 → 排班管理 → 排班设置 → 系统日志', '排班系统操作日志查询', '✅ 已完成', 'Sam'],
      [21, '独立功能页面', '插件中心', '/components/PluginCenter.tsx', '考勤打卡 → 排班管理 → 排班设置 → 插件中心', '排班插件管理和扩展', '✅ 已完成', 'Sam'],
      
      // 独立功能页面 - 考勤规则管理
      [22, '独立功能页面', '考勤规则管理主页', '/components/AttendanceRuleManagement.tsx', '考勤打卡 → 考勤规则管理', '考勤规则分类入口页面', '✅ 已完成', 'Sam'],
      [23, '独立功能页面', '加班规则管理', '/components/attendance/rules/OvertimeRuleManagement.tsx', '考勤打卡 → 考勤规则管理 → 加班规则', '加班规则列表、新增、编辑、删除', '✅ 已完成', 'Sam'],
      [24, '独立功能页面', '出差规则管理', '/components/attendance/rules/BusinessTripRuleManagement.tsx', '考勤打卡 → 考勤规则管理 → 出差规则', '出差外出规则配置管理', '✅ 已完成', 'Sam'],
      [25, '独立功能页面', '补卡规则管理', '/components/attendance/rules/SupplementCardRuleManagement.tsx', '考勤打卡 → 考勤规则管理 → 补卡规则', '补卡规则设置和管理', '✅ 已完成', 'Sam'],
      [26, '独立功能页面', '节假日规则管理', '/components/attendance/rules/HolidayRuleManagement.tsx', '考勤打卡 → 考勤规则管理 → 节假日规则', '节假日规则配置和管理', '✅ 已完成', 'Sam'],
      [27, '独立功能页面', '节假日日历管理', '/components/attendance/rules/HolidayCalendarManagement.tsx', '考勤打卡 → 考勤规则管理 → 节假日日历', '节假日日历设置和年度规划', '✅ 已完成', 'Sam'],
      [28, '独立功能页面', '其他规则管理', '/components/attendance/rules/OtherRuleManagement.tsx', '考勤打卡 → 考勤规则管理 → 其他规则', '迟到早退、请假等其他考勤规则', '✅ 已完成', 'Sam'],
      
      // 独立功能页面 - 考勤统计
      [29, '独立功能页面', '报表管理', '/components/ReportManagement.tsx', '考勤打卡 → 考勤统计 → 报表管理', '考勤报表查询、导出、批量操作', '✅ 已完成', 'Sam'],
      [30, '独立功能页面', '考勤证明', '/components/AttendanceProof.tsx', '考勤打卡 → 考勤统计 → 考勤证明', '开具员工考勤证明', '✅ 已完成', 'Sam'],
      [31, '独立功能页面', '异常处理', '/components/ExceptionHandling.tsx', '考勤打卡 → 考勤统计 → 异常处理', '考勤异常数据处理和修正', '✅ 已完成', 'Sam'],
      [32, '独立功能页面', '报表设置入口', '/components/ReportSettings.tsx', '考勤打卡 → 考勤统计 → 报表设置', '报表设置功能入口页面', '✅ 已完成', 'Sam'],
      [33, '独立功能页面', '字段管理', '/components/FieldManagement.tsx', '考勤打卡 → 考勤统计 → 报表设置 → 字段管理', '报表字段自定义管理', '✅ 已完成', 'Sam'],
      [34, '独立功能页面', '封账规则', '/components/ClosingRule.tsx', '考勤打卡 → 考勤统计 → 报表设置 → 封账规则', '报表封账规则配置', '✅ 已完成', 'Sam'],
      [35, '独立功能页面', '团队统计管理', '/components/TeamStatisticsManagement.tsx', '考勤打卡 → 考勤统计 → 报表设置 → 团队统计管理', '团队考勤统计规则管理', '✅ 已完成', 'Sam'],
      [36, '独立功能页面', '员工统计管理', '/components/EmployeeStatisticsManagement.tsx', '考勤打卡 → 考勤统计 → 报表设置 → 员工统计管理', '员工考勤统计规则管理', '✅ 已完成', 'Sam'],
      
      // 独立功能页面 - 其他功能
      [37, '独立功能页面', '假勤分析', '/components/AttendanceAnalysis.tsx', '考勤打卡 → 假勤分析', '考勤数据深度分析和可视化', '✅ 已完成', 'Sam'],
      [38, '独立功能页面', '考勤确认', '/components/AttendanceConfirmation.tsx', '考勤打卡 → 考勤确认', '员工考勤数据确认和审批', '✅ 已完成', 'Sam'],
      [39, '独立功能页面', '考勤自动化', '/components/schedule-enhanced/AttendanceAutomation.tsx', '考勤打卡 → 考勤自动化', '自动化流程配置和管理', '✅ 已完成', 'Sam'],
      [40, '独立功能页面', '考勤运维', '/components/schedule-enhanced/AttendanceOperations.tsx', '考勤打卡 → 考勤运维', '考勤系统运维和日志查询', '✅ 已完成', 'Sam'],
      [41, '独立功能页面', '考勤机管理', '/components/schedule-enhanced/AttendanceMachineManagement.tsx', '考勤打卡 → 考勤机管理', '考勤机设备管理和数据同步', '✅ 已完成', 'Sam'],
      
      // 弹窗/抽屉 - 考勤组相关（从groups目录使用）
      [42, '弹窗/抽屉', '新增加班规则抽屉', '/components/attendance/groups/AddOvertimeRuleSheet.tsx', '考勤组管理 → 新增/编辑考勤组 → 加班规则', '在考勤组中新增加班规则侧边栏', '✅ 已完成', 'Sam'],
      [43, '弹窗/抽屉', '编辑加班规则抽屉', '/components/attendance/groups/EditOvertimeRuleSheet.tsx', '考勤组管理 → 编辑考勤组 → 编辑加班规则', '在考勤组中编辑加班规则侧边栏', '✅ 已完成', 'Sam'],
      [44, '弹窗/抽屉', '加班更多规则设置', '/components/attendance/groups/MoreRulesSheet.tsx', '考勤组管理 → 加班规则 → 更多设置', '加班规则高级配置侧边栏', '✅ 已完成', 'Sam'],
      [45, '弹窗/抽屉', '新增补卡规则抽屉', '/components/attendance/groups/AddSupplementCardRuleSheet.tsx', '考勤组管理 → 新增/编辑考勤组 → 补卡规则', '在考勤组中新增补卡规则侧边栏', '✅ 已完成', 'Sam'],
      
      // 弹窗/抽屉 - 规则管理相关（从rules目录使用）
      [46, '弹窗/抽屉', '新增加班规则抽屉', '/components/attendance/rules/AddOvertimeRuleSheet.tsx', '考勤规则管理 → 加班规则 → 新增', '在规则管理中新增加班规则侧边栏', '✅ 已完成', 'Sam'],
      [47, '弹窗/抽屉', '编辑加班规则抽屉', '/components/attendance/rules/EditOvertimeRuleSheet.tsx', '考勤规则管理 → 加班规则 → 编辑', '在规则管理中编辑加班规则侧边栏', '✅ 已完成', 'Sam'],
      [48, '弹窗/抽屉', '加班更多规则设置', '/components/attendance/rules/MoreRulesSheet.tsx', '考勤规则管理 → 加班规则 → 更多设置', '加班规则高级配置侧边栏', '✅ 已完成', 'Sam'],
      [49, '弹窗/抽屉', '新增出差规则抽屉', '/components/attendance/rules/AddBusinessTripRuleSheet.tsx', '考勤规则管理 → 出差规则 → 新增', '新增出差外出规则侧边栏', '✅ 已完成', 'Sam'],
      [50, '弹窗/抽屉', '编辑出差规则抽屉', '/components/attendance/rules/EditBusinessTripRuleSheet.tsx', '考勤规则管理 → 出差规则 → 编辑', '编辑出差外出规则侧边栏', '✅ 已完成', 'Sam'],
      [51, '弹窗/抽屉', '编辑补卡规则抽屉', '/components/attendance/rules/EditSupplementCardRuleSheet.tsx', '考勤规则管理 → 补卡规则 → 编辑', '编辑补卡规则侧边栏', '✅ 已完成', 'Sam'],
      [52, '弹窗/抽屉', '新增节假日规则抽屉', '/components/attendance/rules/AddHolidayRuleSheet.tsx', '考勤规则管理 → 节假日规则 → 新增', '新增节假日规则侧边栏', '✅ 已完成', 'Sam'],
      [53, '弹窗/抽屉', '编辑节假日规则抽屉', '/components/attendance/rules/EditHolidayRuleSheet.tsx', '考勤规则管理 → 节假日规则 → 编辑', '编辑节假日规则侧边栏', '✅ 已完成', 'Sam'],
      [54, '弹窗/抽屉', '查看节假日规则抽屉', '/components/attendance/rules/ViewHolidayRuleSheet.tsx', '考勤规则管理 → 节假日规则 → 查看', '查看节假日规则详情侧边栏', '✅ 已完成', 'Sam'],
      [55, '弹窗/抽屉', '新增节假日日历规则', '/components/attendance/rules/AddHolidayCalendarRuleSheet.tsx', '考勤规则管理 → 节假日日历 → 新增', '新增节假日日历规则侧边栏', '✅ 已完成', 'Sam'],
      [56, '弹窗/抽屉', '编辑节假日日历规则', '/components/attendance/rules/EditHolidayCalendarRuleSheet.tsx', '考勤规则管理 → 节假日日历 → 编辑', '编辑节假日日历规则侧边栏', '✅ 已完成', 'Sam'],
      [57, '弹窗/抽屉', '新增请假规则抽屉', '/components/attendance/rules/AddLeaveRuleSheet.tsx', '考勤规则管理 → 其他规则 → 请假规则', '新增请假规则侧边栏', '✅ 已完成', 'Sam'],
      [58, '弹窗/抽屉', '新增缺勤规则抽屉', '/components/attendance/rules/AddAbsenceRuleSheet.tsx', '考勤规则管理 → 其他规则 → 缺勤规则', '新增缺勤规则侧边栏', '✅ 已完成', 'Sam'],
      [59, '弹窗/抽屉', '新增迟到早退规则', '/components/attendance/rules/AddLateEarlyRuleSheet.tsx', '考勤规则管理 → 其他规则 → 迟到早退', '新增迟到早退规则侧边栏', '✅ 已完成', 'Sam'],
      [60, '弹窗/抽屉', '新增换班规则抽屉', '/components/attendance/rules/AddShiftChangeRuleSheet.tsx', '考勤规则管理 → 其他规则 → 换班规则', '新增换班规则侧边栏', '✅ 已完成', 'Sam'],
      
      // 弹窗/Dialog
      [61, '弹窗/抽屉', '新增节假日规则对话框', '/components/attendance/rules/AddHolidayRuleDialog.tsx', '考勤规则管理 → 节假日规则 → 快速新增', '节假日规则快速创建对话框', '✅ 已完成', 'Sam'],
      [62, '弹窗/抽屉', '新增节假日日历对话框', '/components/attendance/rules/AddHolidayCalendarRuleDialog.tsx', '考勤规则管理 → 节假日日历 → 快速新增', '节假日日历快速创建对话框', '✅ 已完成', 'Sam'],
      [63, '弹窗/抽屉', '复制节假日日历对话框', '/components/attendance/rules/CopyHolidayCalendarRuleDialog.tsx', '考勤规则管理 → 节假日日历 → 复制', '复制节假日日历规则对话框', '✅ 已完成', 'Sam'],
      [64, '弹窗/抽屉', '异常状态修改对话框', '/components/ExceptionHandling.tsx (内置Dialog)', '考勤统计 → 异常处理 → 修改状态', '修改考勤异常状态对话框', '✅ 已完成', 'Sam'],
      [65, '弹窗/抽屉', '批量导出报表对话框', '/components/ReportManagement.tsx (内置Dialog)', '考勤统计 → 报表管理 → 批量导出', '报表批量导出配置对话框', '✅ 已完成', 'Sam'],
      [66, '弹窗/抽屉', '规则说明视频对话框', '/components/attendance/rules/OvertimeRuleManagement.tsx (内置)', '考勤规则管理 → 加班规则 → 视频说明', '加班规则视频说明弹窗', '✅ 已完成', 'Sam'],
      
      // 确认对话框
      [67, '弹窗/抽屉', '删除考勤组确认', '/components/AttendanceGroupManagement.tsx (AlertDialog)', '考勤组管理 → 删除', '删除考勤组确认对话框', '✅ 已完成', 'Sam'],
      [68, '弹窗/抽屉', '删除加班规则确认', '/components/attendance/rules/OvertimeRuleManagement.tsx (AlertDialog)', '考勤规则管理 → 加班规则 → 删除', '删除加班规则确认对话框', '✅ 已完成', 'Sam'],
      [69, '弹窗/抽屉', '删除出差规则确认', '/components/attendance/rules/BusinessTripRuleManagement.tsx (AlertDialog)', '考勤规则管理 → 出差规则 → 删除', '删除出差规则确认对话框', '✅ 已完成', 'Sam'],
      [70, '弹窗/抽屉', '删除补卡规则确认', '/components/attendance/rules/SupplementCardRuleManagement.tsx (AlertDialog)', '考勤规则管理 → 补卡规则 → 删除', '删除补卡规则确认对话框', '✅ 已完成', 'Sam'],
      [71, '弹窗/抽屉', '删除节假日规则确认', '/components/attendance/rules/HolidayRuleManagement.tsx (AlertDialog)', '考勤规则管理 → 节假日规则 → 删除', '删除节假日规则确认对话框', '✅ 已完成', 'Sam'],
      [72, '弹窗/抽屉', '删除节假日日历确认', '/components/attendance/rules/HolidayCalendarManagement.tsx (AlertDialog)', '考勤规则管理 → 节假日日历 → 删除', '删除节假日日历规则确认对话框', '✅ 已完成', 'Sam'],
      
      // 共享页面组件
      [73, '共享页面组件', '标准表格组件', '/components/shared/StandardTable.tsx', '多页面共享', '统一的表格布局和样式组件', '✅ 已完成', 'Sam'],
      [74, '共享页面组件', '确认对话框组件', '/components/shared/ConfirmDialog.tsx', '多页面共享', '通用确认对话框组件', '✅ 已完成', 'Sam'],
      [75, '共享页面组件', '空状态组件', '/components/shared/EmptyState.tsx', '多页面共享', '空数据状态展示组件', '✅ 已完成', 'Sam'],
      [76, '共享页面组件', '错误提示组件', '/components/shared/ErrorAlert.tsx', '多页面共享', '错误信息提示组件', '✅ 已完成', 'Sam'],
      [77, '共享页面组件', '加载骨架屏', '/components/shared/TableSkeleton.tsx', '多页面共享', '表格加载骨架屏组件', '✅ 已完成', 'Sam'],
      [78, '共享页面组件', '加载动画', '/components/shared/LoadingSpinner.tsx', '多页面共享', '通用加载动画组件', '✅ 已完成', 'Sam'],
      [79, '共享页面组件', '验证输入框', '/components/shared/ValidatedInput.tsx', '多页面共享', '带验证功能的输入框组件', '✅ 已完成', 'Sam'],
      [80, '共享页面组件', '快捷键提示', '/components/shared/KeyboardShortcutHint.tsx', '多页面共享', '键盘快捷键提示组件', '✅ 已完成', 'Sam'],
    ];

    // 创建工作簿
    const wb = XLSX.utils.book_new();
    
    // 添加考勤页面统计Sheet
    const ws = XLSX.utils.aoa_to_sheet(attendancePages);
    
    // 设置列宽
    ws['!cols'] = [
      { wch: 6 },   // 序号
      { wch: 16 },  // 页面类别
      { wch: 30 },  // 页面名称
      { wch: 65 },  // 组件文件
      { wch: 50 },  // 使用路径
      { wch: 40 },  // 功能描述
      { wch: 12 },  // 开发状态
      { wch: 10 },  // 操作人
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, '考勤页面统计');
    
    // 生成文件并下载
    const fileName = `考勤打卡应用_页面统计明细_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleDownload}
      className="flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors"
      title="下载考勤页面统计表"
    >
      <Download className="w-4 h-4" />
      <span className="text-sm">考勤页面统计</span>
    </Button>
  );
}