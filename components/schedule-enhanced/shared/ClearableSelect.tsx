import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X } from 'lucide-react';

interface Option {
  value: string;
  label: string;
}

interface ClearableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  width?: string;
  height?: string;
  allowClear?: boolean;
}

/**
 * 可清除的下拉选择框组件
 * 
 * 支持选中后显示×清除图标，点击清除恢复到placeholder状态
 */
export function ClearableSelect({
  value,
  onChange,
  options,
  placeholder = '请选择',
  width = '160px',
  height = '32px',
  allowClear = true,
}: ClearableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setIsOpen(false);
  };

  const selectedOption = options.find(opt => opt.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder;

  return (
    <div ref={containerRef} className="relative" style={{ width }}>
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between px-3 border rounded cursor-pointer transition-colors bg-white"
        style={{
          borderColor: isOpen ? '#0089FF' : '#D9D9D9',
          height,
          color: value ? '#333333' : '#999999',
        }}
      >
        <span className="flex-1 text-sm truncate">{displayText}</span>
        
        {/* 清除按钮或下拉图标 */}
        {allowClear && isHovered && value ? (
          <X
            onClick={handleClear}
            className="w-4 h-4 text-gray-400 hover:text-gray-600 flex-shrink-0 cursor-pointer transition-colors"
          />
        ) : (
          <ChevronDown
            className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        )}
      </div>

      {/* 下拉选项 */}
      {isOpen && (
        <div
          className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-50 max-h-60 overflow-auto"
        >
          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => handleSelect(option.value)}
              className="px-3 py-2 text-sm cursor-pointer hover:bg-blue-50 transition-colors"
              style={{
                color: '#333333',
                backgroundColor: value === option.value ? '#F0F9FF' : 'transparent',
              }}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
