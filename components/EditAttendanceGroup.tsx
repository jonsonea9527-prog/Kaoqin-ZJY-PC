import { AddAttendanceGroup } from './AddAttendanceGroup';

interface EditAttendanceGroupProps {
  onBack: () => void;
  onSave?: (updatedGroup: {
    name: string;
    count: string;
    type: string;
    schedule: string;
  }) => void;
  isEditMode?: boolean;
  initialData?: {
    name: string;
    count: string;
    type: string;
    schedule: string;
  };
  groupName?: string;
}

export function EditAttendanceGroup({ onBack, onSave, isEditMode = true, initialData, groupName }: EditAttendanceGroupProps) {
  return (
    <AddAttendanceGroup
      onBack={onBack}
      onSave={onSave}
      isEditMode={isEditMode}
      initialData={initialData || (groupName ? { name: groupName, count: '', type: '', schedule: '' } : undefined)}
    />
  );
}
