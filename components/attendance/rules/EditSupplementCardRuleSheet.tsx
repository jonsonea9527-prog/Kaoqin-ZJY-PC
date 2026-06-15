import { AddSupplementCardRuleSheet, SupplementCardRuleData } from '../groups/AddSupplementCardRuleSheet';
import { useEffect, useState } from 'react';

interface EditSupplementCardRuleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rule: SupplementCardRuleData | null;
  onSave?: (data: Omit<SupplementCardRuleData, 'id'>) => void;
}

export function EditSupplementCardRuleSheet({ open, onOpenChange, rule, onSave }: EditSupplementCardRuleSheetProps) {
  // 直接使用 AddSupplementCardRuleSheet 组件，只是传递编辑数据
  return (
    <AddSupplementCardRuleSheet 
      open={open}
      onOpenChange={onOpenChange}
      editData={rule}
      isEditMode={true}
      onSave={onSave}
    />
  );
}
