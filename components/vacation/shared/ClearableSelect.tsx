import { ChevronDown, X } from "lucide-react";
import { useState, useRef } from "react";

interface ClearableSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
  width?: string;
}

export function ClearableSelect({
  value,
  onChange,
  placeholder,
  options,
  width = "auto"
}: ClearableSelectProps) {
  const [isHovered, setIsHovered] = useState(false);
  const selectRef = useRef<HTMLSelectElement>(null);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onChange("");
  };

  const handleSelectClick = (e: React.MouseEvent) => {
    // 如果已经有值且鼠标悬停，阻止打开下拉框
    if (value && isHovered) {
      e.preventDefault();
    }
  };

  return (
    <div
      className="relative inline-block"
      style={{ width }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <select
        ref={selectRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClick={handleSelectClick}
        className="w-full px-3 border border-gray-300 rounded text-sm appearance-none cursor-pointer hover:border-blue-500 transition-colors"
        style={{
          color: value ? "#333333" : "#999999",
          height: "32px",
          paddingRight: "30px"
        }}
      >
        <option value="" disabled hidden style={{ color: "#999999" }}>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} style={{ color: "#333333" }}>
            {option.label}
          </option>
        ))}
      </select>
      
      {/* Icon区域 */}
      <div 
        className="absolute top-1/2 -translate-y-1/2" 
        style={{ right: "10px" }}
      >
        {value && isHovered ? (
          <X
            className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors"
            onClick={handleClear}
            style={{ pointerEvents: 'auto' }}
          />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none" />
        )}
      </div>
    </div>
  );
}