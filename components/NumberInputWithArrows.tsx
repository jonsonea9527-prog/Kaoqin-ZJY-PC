import { ChevronUp, ChevronDown } from 'lucide-react';

interface NumberInputWithArrowsProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  step?: number;
  min?: number;
  max?: number;
  width?: string;
}

export function NumberInputWithArrows({
  value,
  onChange,
  placeholder = '',
  step = 0.5,
  min = 0,
  max = 999,
  width = '80px',
}: NumberInputWithArrowsProps) {
  
  const formatNumber = (val: string | number): string => {
    if (val === '' || val === null || val === undefined) return '';
    const num = typeof val === 'string' ? parseFloat(val) : val;
    if (isNaN(num)) return '';
    return num.toFixed(1);
  };

  const handleIncrement = () => {
    const currentValue = value === '' ? 0 : parseFloat(value);
    const newValue = Math.min(currentValue + step, max);
    onChange(formatNumber(newValue));
  };

  const handleDecrement = () => {
    const currentValue = value === '' ? 0 : parseFloat(value);
    const newValue = Math.max(currentValue - step, min);
    onChange(formatNumber(newValue));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // 允许输入数字和最多1位小数
    if (val === '' || /^\d*\.?\d{0,1}$/.test(val)) {
      onChange(val);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val && !isNaN(parseFloat(val))) {
      const num = parseFloat(val);
      if (num < min) {
        onChange(formatNumber(min));
      } else if (num > max) {
        onChange(formatNumber(max));
      } else {
        onChange(formatNumber(val));
      }
    }
  };

  return (
    <div className="relative inline-flex items-center" style={{ width }}>
      <input
        type="text"
        value={value}
        onChange={handleInputChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        className="w-full px-2 py-1 pr-6 border border-gray-300 rounded text-sm outline-none focus:border-blue-500"
      />
      <div className="absolute right-0 top-0 bottom-0 flex flex-col border-l border-gray-300">
        <button
          type="button"
          onClick={handleIncrement}
          className="flex-1 px-1 hover:bg-gray-100 flex items-center justify-center"
          style={{ minWidth: '20px' }}
        >
          <ChevronUp className="w-3 h-3 text-gray-500" />
        </button>
        <div className="border-t border-gray-300" style={{ height: '1px' }}></div>
        <button
          type="button"
          onClick={handleDecrement}
          className="flex-1 px-1 hover:bg-gray-100 flex items-center justify-center"
          style={{ minWidth: '20px' }}
        >
          <ChevronDown className="w-3 h-3 text-gray-500" />
        </button>
      </div>
    </div>
  );
}