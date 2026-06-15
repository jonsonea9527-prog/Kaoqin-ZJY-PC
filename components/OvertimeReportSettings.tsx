/**
 * 加班报表设置页面
 * 
 * 设计模式：包装器组件（Wrapper Component）
 * - 完全复用 DailyStatisticsSettings 的所有功能和界面
 * - 通过 initialColumns 和 defaultReportName 参数区分报表类型
 * - 这种设计避免了代码重复，降低了维护成本
 */
import { DailyStatisticsSettings, type ColumnData } from './DailyStatisticsSettings';

interface OvertimeReportSettingsProps {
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

// 加班报表的默认列配置
const overtimeDefaultColumns: ColumnData[] = [
  '姓名',
  '考勤组',
  '部门',
  '工号',
  '职位',
  '加班-审批单统计',
  '加班总时长',
  {
    type: 'title',
    name: '加班时长（转调休）',
    children: ['工作日（转调休）', '休息日（转调休）', '节假日（转调休）']
  },
  {
    type: 'title',
    name: '加班时长（转加班费）',
    children: ['工作日（转加班费）', '休息日（转加班费）', '节假日（转加班费）']
  },
  { type: 'calendar', name: '考勤结果' }
];

// 独立的加班报表设置组件
export function OvertimeReportSettings({ onBack, onCreate, isEditMode = false, initialReportName, fieldManagementData = [] }: OvertimeReportSettingsProps) {
  const finalReportName = initialReportName || '加班报表';
  
  return (
    <DailyStatisticsSettings 
      onBack={onBack}
      onCreate={onCreate}
      isEditMode={isEditMode}
      initialReportName={finalReportName}
      fieldManagementData={fieldManagementData}
      initialColumns={overtimeDefaultColumns}
      fixedColumnCount={5}
    />
  );
}

// 导出 ColumnData 类型供其他模块使用
export type { ColumnData };