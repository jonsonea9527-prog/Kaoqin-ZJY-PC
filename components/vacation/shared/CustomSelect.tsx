import { ChevronDown, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

export interface CustomSelectOption {
  value: string;
  fieldName: string;
  fieldType: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  allowClear?: boolean;
  width?: number | string;
  dropdownZIndex?: number;
}

/** 花名册字段选择：默认灰色下三角，悬浮且有值时显示 × 可清除 */
export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "请选择",
  allowClear = true,
  width = 250,
  dropdownZIndex = 10000,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isInputHovered, setIsInputHovered] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom,
        left: rect.left,
        width: rect.width,
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const selectedOption = options.find((opt) => opt.value === value);
  const displayValue = selectedOption ? selectedOption.fieldName : "";
  const isPlaceholder = !value;

  let iconToShow;
  if (isInputHovered && allowClear && value) {
    iconToShow = (
      <X
        className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-pointer shrink-0"
        onClick={handleClear}
      />
    );
  } else if (isOpen) {
    iconToShow = (
      <ChevronDown className="w-4 h-4 text-gray-400 rotate-180 transition-transform shrink-0" strokeWidth={2} />
    );
  } else {
    iconToShow = (
      <ChevronDown className="w-4 h-4 text-gray-400 transition-transform shrink-0" strokeWidth={2} />
    );
  }

  return (
    <div ref={containerRef} className="relative shrink-0" style={{ width }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsInputHovered(true)}
        onMouseLeave={() => setIsInputHovered(false)}
        className={`flex items-center justify-between border rounded px-3 bg-white cursor-pointer transition-colors ${
          isOpen ? "border-2 border-[#E6F7FF]" : "border border-gray-300"
        }`}
        style={{ height: "30px" }}
      >
        <span className={`text-sm truncate ${isPlaceholder ? "text-gray-400" : "text-[#333333]"}`}>
          {displayValue || placeholder}
        </span>
        {iconToShow}
      </div>

      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            className="fixed bg-white border border-gray-200 rounded shadow-lg overflow-y-auto"
            style={{
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
              maxHeight: "200px",
              zIndex: dropdownZIndex,
            }}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isHovered = hoveredIndex === index;
              return (
                <div
                  key={option.value}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer transition-colors flex items-center gap-1"
                  style={{
                    height: "36px",
                    padding: "8px 12px",
                    backgroundColor: isSelected || isHovered ? "#E6F7FF" : "#FFFFFF",
                  }}
                >
                  <span className="text-sm text-[#000000]">{option.fieldName}</span>
                  <span className="text-xs text-[#999999]">-</span>
                  <span className="text-xs text-[#999999]">{option.fieldType}</span>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
