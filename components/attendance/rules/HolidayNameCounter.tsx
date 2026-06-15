import { holidayNameCounterStyle } from './holidayDialogFormConfig';

const COUNTER_SUFFIX_COLOR = 'rgba(0, 0, 0, 0.25)';
const COUNTER_COUNT_ACTIVE_COLOR = '#000000';

interface HolidayNameCounterProps {
  length: number;
  maxLength?: number;
}

export function HolidayNameCounter({ length, maxLength = 100 }: HolidayNameCounterProps) {
  return (
    <span style={holidayNameCounterStyle}>
      <span style={{ color: length > 0 ? COUNTER_COUNT_ACTIVE_COLOR : COUNTER_SUFFIX_COLOR }}>
        {length}
      </span>
      <span style={{ color: COUNTER_SUFFIX_COLOR }}>/{maxLength}</span>
    </span>
  );
}
