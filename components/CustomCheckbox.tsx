interface CustomCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  className?: string;
  disabled?: boolean;
}

export function CustomCheckbox({ checked, indeterminate = false, onChange, className = '', disabled = false }: CustomCheckboxProps) {
  const isActive = checked || indeterminate;
  return (
    <div
      onClick={disabled ? undefined : onChange}
      className={`flex-shrink-0 flex items-center justify-center ${className} ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
      style={{
        width: '16px',
        height: '16px',
        borderRadius: '2px',
        border: isActive ? '1px solid #0089FF' : '1px solid #d9d9d9',
        backgroundColor: isActive ? '#0089FF' : '#FFFFFF',
        boxSizing: 'border-box',
        transition: 'all 0.15s ease',
      }}
    >
      {checked && !indeterminate && (
        <svg viewBox="0 0 12 12" width="12" height="12" fill="none">
          <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {indeterminate && (
        <svg viewBox="0 0 12 12" width="12" height="12" fill="none">
          <path d="M2.5 6H9.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
