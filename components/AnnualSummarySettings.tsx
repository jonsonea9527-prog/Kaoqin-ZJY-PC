/**
 * 年度汇总设置页面
 * 
 * 设计模式：包装器组件（Wrapper Component）
 * - 完全复用 DailyStatisticsSettings 的所有功能和界面
 * - 仅通过 defaultReportName 和 initialColumns 参数区分报表类型
 * - 这种设计避免了代码重复，降低了维护成本
 * 
 * 相关组件：
 * - OvertimeReportSettings（加班报表）
 * - LeaveBusinessTripReportSettings（请假出差报表）
 * - AbnormalReportSettings（异常报表）
 * 均采用相同的包装器模式
 */
import { DailyStatisticsSettings, type ColumnData } from './DailyStatisticsSettings';

interface AnnualSummarySettingsProps {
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

// 年度汇总的默认列配置
const annualDefaultColumns: ColumnData[] = [
  '姓名',
  '考勤组',
  '部门',
  '工号',
  '职位'
];

// 直接使用每日统计组件，但通过 props 改变默认值
export function AnnualSummarySettings({ onBack, onCreate, isEditMode = false, initialReportName, fieldManagementData = [] }: AnnualSummarySettingsProps) {
  const finalReportName = initialReportName || '年度汇总';
  
  return (
    <DailyStatisticsSettings 
      onBack={onBack}
      onCreate={onCreate}
      isEditMode={isEditMode}
      initialReportName={finalReportName}
      fieldManagementData={fieldManagementData}
      initialColumns={annualDefaultColumns}
      fixedColumnCount={5}
    />
  );
}

// 导出 ColumnData 类型供其他模块使用
export type { ColumnData };
