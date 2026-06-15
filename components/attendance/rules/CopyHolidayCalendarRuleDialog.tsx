import {
  AddHolidayCalendarRuleDialog,
  type HolidayCalendarRuleFormData,
} from './AddHolidayCalendarRuleDialog';

interface CopyHolidayCalendarRuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  originalRuleName?: string;
  existingRuleNames?: string[];
  onSaveAndEdit?: (ruleData: HolidayCalendarRuleFormData) => void;
}

/** 复制节假日规则：复用「新增节假日规则」弹窗样式与交互 */
export function CopyHolidayCalendarRuleDialog({
  open,
  onOpenChange,
  originalRuleName = '',
  existingRuleNames = [],
  onSaveAndEdit,
}: CopyHolidayCalendarRuleDialogProps) {
  const initialRuleName = originalRuleName ? `${originalRuleName}的副本` : '';

  return (
    <AddHolidayCalendarRuleDialog
      open={open}
      onOpenChange={onOpenChange}
      initialRuleName={initialRuleName}
      existingRuleNames={existingRuleNames}
      onSaveAndEdit={onSaveAndEdit}
    />
  );
}
