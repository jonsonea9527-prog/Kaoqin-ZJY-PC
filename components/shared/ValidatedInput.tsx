import { useState } from 'react';
import { getValidationError } from '../../utils/validation';
import { AlertCircle } from 'lucide-react';

interface ValidationRule {
  type: string;
  params?: any;
  message?: string;
}

interface ValidatedInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  rules?: ValidationRule[];
  helpText?: string;
  type?: 'text' | 'number' | 'email' | 'tel' | 'password';
  disabled?: boolean;
  showCounter?: boolean;
}

export function ValidatedInput({
  label,
  value,
  onChange,
  placeholder,
  required,
  maxLength,
  rules = [],
  helpText,
  type = 'text',
  disabled = false,
  showCounter = false,
}: ValidatedInputProps) {
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (newValue: string) => {
    onChange(newValue);
    
    // 只在用户交互过后才显示错误
    if (touched) {
      const validationError = getValidationError(newValue, rules);
      setError(validationError);
    }
  };

  const handleBlur = () => {
    setTouched(true);
    const validationError = getValidationError(value, rules);
    setError(validationError);
  };

  const hasError = touched && error;

  return (
    <div className="mb-6">
      <label className="block text-sm text-foreground mb-2">
        {required && <span className="text-destructive">* </span>}
        {label}
      </label>
      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 bg-background transition-colors ${
            hasError
              ? 'border-destructive focus:border-destructive focus:ring-destructive/20'
              : 'border-input focus:border-primary focus:ring-primary/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          aria-invalid={hasError ? 'true' : 'false'}
          aria-describedby={hasError ? `${label}-error` : helpText ? `${label}-help` : undefined}
        />
        {showCounter && maxLength && (
          <span className="absolute right-3 top-2 text-xs text-muted-foreground">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
      {hasError && (
        <div id={`${label}-error`} className="mt-1 flex items-center gap-1 text-xs text-destructive">
          <AlertCircle className="w-3 h-3" />
          <span>{error}</span>
        </div>
      )}
      {!hasError && helpText && (
        <p id={`${label}-help`} className="mt-1 text-xs text-muted-foreground">
          {helpText}
        </p>
      )}
    </div>
  );
}
