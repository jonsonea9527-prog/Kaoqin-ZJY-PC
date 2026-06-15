/**
 * 考勤系统统一导出
 * 提供考勤管理的所有核心组件
 */

// 主入口组件
export { AttendanceManagement } from './AttendanceManagement';

// 核心页面组件（可选导出，方便外部直接使用）
export { AttendanceAnalysis } from './core/AttendanceAnalysis';
export { AttendanceGroupManagement } from './core/AttendanceGroupManagement';
export { AttendanceRuleManagement } from './core/AttendanceRuleManagement';

// 考勤组管理组件
export { AddAttendanceGroup } from './groups/AddAttendanceGroup';
export { EditAttendanceGroup } from './groups/EditAttendanceGroup';

// 规则管理组件
export { OvertimeRuleManagement } from './rules/OvertimeRuleManagement';
export { BusinessTripRuleManagement } from './rules/BusinessTripRuleManagement';
export { SupplementCardRuleManagement } from './rules/SupplementCardRuleManagement';
export { HolidayRuleManagement } from './rules/HolidayRuleManagement';
export { HolidayCalendarManagement } from './rules/HolidayCalendarManagement';
export { OtherRuleManagement } from './rules/OtherRuleManagement';

// 共享组件
export { ImageWithFallback } from './shared/ImageWithFallback';
