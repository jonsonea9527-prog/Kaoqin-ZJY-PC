import { DailyStatisticsSettings, type ColumnData } from './DailyStatisticsSettings';

interface MonthlySummarySettingsProps {
  onBack: () => void;
  onCreate?: (reportName: string, columns: any[]) => void;
  isEditMode?: boolean;
  initialReportName?: string;
  fieldManagementData?: Array<{
    id: string;
    name: string;
    category: string;
  }>;
  defaultReportName?: string;
}

// 月度汇总的默认列配置
const monthlyDefaultColumns: ColumnData[] = [
  '姓名',
  '考勤组',
  '部门',
  '工号',
  '职位',
  '出勤班次',
  '出勤天数',
  '休息天数',
  '工作时长(小时)',
  '迟到次数',
  '迟到时长(分钟)',
  '严重迟到次数',
  '严重迟到时长',
  '早退次数',
  '早退时长(分钟)',
  '上班缺卡次数',
  '下班缺卡次数',
  '旷工天数',
  '出差时长',
  '外出时长(小时)',
  { type: 'calendar', name: '考勤结果' }
];

// 月度汇总设置 - 完全复用每日统计设置组件
// 唯一区别是默认报表名称为"月度汇总"
export function MonthlySummarySettings({ 
  onBack, 
  onCreate, 
  isEditMode = false, 
  initialReportName, 
  fieldManagementData = [], 
  defaultReportName = '月度汇总' 
}: MonthlySummarySettingsProps) {
  const finalReportName = initialReportName || defaultReportName;
  
  return (
    <DailyStatisticsSettings
      onBack={onBack}
      onCreate={onCreate}
      isEditMode={isEditMode}
      initialReportName={finalReportName}
      fieldManagementData={fieldManagementData}
      initialColumns={monthlyDefaultColumns}
      fixedColumnCount={5}
    />
  );
}

// 导出类型定义以供其他组件使用
export type { MonthlySummarySettingsProps };
export type { ColumnData } from './DailyStatisticsSettings';
