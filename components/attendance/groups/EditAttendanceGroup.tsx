import { AddAttendanceGroup } from './AddAttendanceGroup';

interface EditAttendanceGroupProps {
  onBack: () => void;
  groupName: string;
}

// EditAttendanceGroup is a wrapper around AddAttendanceGroup
// It uses the same component but with a different title
// We'll modify the internal implementation to show "修改考勤组" instead of "新增考勤组"
export function EditAttendanceGroup({ onBack, groupName }: EditAttendanceGroupProps) {
  // For now, we use the same AddAttendanceGroup component
  // TODO: Create a dedicated EditAttendanceGroup component with initial data
  return <AddAttendanceGroup onBack={onBack} />;
}
