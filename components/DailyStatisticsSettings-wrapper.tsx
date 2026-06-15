import { DailyStatisticsSettings as DailyStatisticsSettingsContent } from './DailyStatisticsSettings';

interface DailyStatisticsSettingsProps {
  onBack: () => void;
  onCreate?: () => void;
}

export function DailyStatisticsSettingsWithDnd(props: DailyStatisticsSettingsProps) {
  return (
    <DailyStatisticsSettingsContent {...props} />
  );
}
