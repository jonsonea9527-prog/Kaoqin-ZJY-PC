/**
 * 异常报表设置页面
 * 
 * 设计模式：包装器组件（Wrapper Component）
 * - 完全复用 DailyStatisticsSettings 的所有功能和界面
 * - 通过 initialColumns 和 defaultReportName 参数区分报表类型
 * - 这种设计避免了代码重复，降低了维护成本
 */
import { DailyStatisticsSettings, type ColumnData } from './DailyStatisticsSettings';

interface AbnormalReportSettingsProps {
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

// 异常报表的默认列配置
const abnormalDefaultColumns: ColumnData[] = [
  '姓名',
  '考勤组',
  '部门',
  '工号',
  '职位',
  {
    type: 'title',
    name: '迟到',
    children: ['迟到次数', '迟到时长(分钟)', '严重迟到次数', '严重迟到时长']
  },
  {
    type: 'title',
    name: '早退',
    children: ['早退次数', '早退时长(分钟)']
  },
  {
    type: 'title',
    name: '缺卡',
    children: ['上班缺卡次数', '下班缺卡次数']
  },
  '旷工天数',
  { type: 'calendar', name: '考勤结果' }
];

// 独立的异常报表设置组件
export function AbnormalReportSettings({ onBack, onCreate, isEditMode = false, initialReportName, fieldManagementData = [] }: AbnormalReportSettingsProps) {
  const finalReportName = initialReportName || '异常报表';
  
  return (
    <DailyStatisticsSettings 
      onBack={onBack}
      onCreate={onCreate}
      isEditMode={isEditMode}
      initialReportName={finalReportName}
      fieldManagementData={fieldManagementData}
      initialColumns={abnormalDefaultColumns}
      fixedColumnCount={5}
    />
  );
}

// 导出 ColumnData 类型供其他模块使用
export type { ColumnData };