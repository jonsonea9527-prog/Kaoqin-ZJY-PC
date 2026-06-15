/**
 * 请假出差报表设置页面
 * 
 * 设计模式：包装器组件（Wrapper Component）
 * - 完全复用 DailyStatisticsSettings 的所有功能和界面
 * - 通过 initialColumns 和 defaultReportName 参数区分报表类型
 * - 这种设计避免了代码重复，降低了维护成本
 */
import { DailyStatisticsSettings, type ColumnData } from './DailyStatisticsSettings';

interface LeaveBusinessTripReportSettingsProps {
  onBack: () => void;
  onCreate?: (reportName: string, columns: ColumnData[]) => void;
  isEditMode?: boolean;
  initialReportName?: string;
  fieldManagementData?: Array<{
    id: string;
    name: string;
    category: string;
  }>;
}

// 请假出差报表的默认列配置
const leaveBusinessTripDefaultColumns: ColumnData[] = [
  '姓名',
  '考勤组',
  '部门',
  '工号',
  '职位',
  {
    type: 'title',
    name: '请假',
    children: ['调休假(小时)', '年假(小时)', '产假(小时)', '事假(小时)']
  },
  '出差时长',
  '外出时长',
  { type: 'calendar', name: '考勤结果' }
];

// 独立的请假出差报表设置组件
export function LeaveBusinessTripReportSettings({ onBack, onCreate, isEditMode = false, initialReportName, fieldManagementData = [] }: LeaveBusinessTripReportSettingsProps) {
  const finalReportName = initialReportName || '请假出差报表';
  
  return (
    <DailyStatisticsSettings 
      onBack={onBack}
      onCreate={onCreate}
      isEditMode={isEditMode}
      initialReportName={finalReportName}
      fieldManagementData={fieldManagementData}
      initialColumns={leaveBusinessTripDefaultColumns}
      fixedColumnCount={5}
    />
  );
}

// 导出 ColumnData 类型供其他模块使用
export type { ColumnData };