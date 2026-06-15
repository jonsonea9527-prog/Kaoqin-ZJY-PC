import { ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  width?: string;
  fontSize?: string;
}

export function FilterSelect({ 
  value, 
  onChange, 
  options, 
  placeholder = "请选择",
  width = "160px",
  fontSize = "12px"
}: FilterSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭下拉
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (option: string) => {
    onChange(option);
    setIsOpen(false);
  };

  const displayValue = value || placeholder;

  return (
    <div ref={containerRef} className="relative" style={{ width }}>
      {/* 选择器头部 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-8 flex items-center justify-between px-3 bg-white border rounded transition-all"
        style={{
          borderColor: "#D9D9D9",
          borderWidth: "1px",
          borderRadius: "4px",
          cursor: "pointer",
          boxShadow: isOpen ? "0 0 0 2px rgba(24, 144, 255, 0.1)" : "none",
          width: "100%"
        }}
      >
        <span
          style={{
            fontSize: "12px",
            color: value ? "#333333" : "#BFBFBF",
            fontWeight: 400
          }}
        >
          {displayValue}
        </span>
        <ChevronDown
          className="transition-transform duration-200"
          style={{
            width: "12px",
            height: "12px",
            color: "#8C8C8C",
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)"
          }}
        />
      </button>

      {/* 下拉选项列表 */}
      {isOpen && (
        <div
          className="absolute left-0 bg-white border overflow-auto z-50 employee-type-dropdown"
          style={{
            top: "calc(100% + 4px)",
            width,
            maxHeight: "224px",
            borderColor: "#D9D9D9",
            borderWidth: "1px",
            borderRadius: "4px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)"
          }}
        >
          {options.map((option) => {
            const isSelected = option === value;
            return (
              <div
                key={option}
                onClick={() => handleSelect(option)}
                className="flex items-center transition-colors"
                style={{
                  height: "32px",
                  padding: "0 12px",
                  fontSize: "12px",
                  color: "#333333",
                  fontWeight: isSelected ? "bold" : "normal",
                  backgroundColor: isSelected ? "#F0F7FF" : "transparent",
                  cursor: "pointer"
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = "#F5F5F5";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }
                }}
              >
                {option}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}