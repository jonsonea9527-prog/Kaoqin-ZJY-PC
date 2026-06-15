import { Search } from "lucide-react";
import { useState } from "react";

interface SearchInputProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSearch?: (value: string) => void;
  className?: string;
  width?: string;
}

export function SearchInput({
  placeholder = "请输入",
  value: controlledValue,
  onChange,
  onSearch,
  className = "",
  width,
}: SearchInputProps) {
  const [internalValue, setInternalValue] = useState("");
  
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (controlledValue === undefined) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onSearch?.(value);
    }
  };

  const handleSearchClick = () => {
    onSearch?.(value);
  };

  return (
    <div className={`relative flex items-center ${className}`} style={width ? { width } : undefined}>
      <input
        type="text"
        value={value}
        onChange={handleChange}
        onKeyPress={handleKeyPress}
        placeholder={placeholder}
        className="w-full h-8 pl-3 pr-10 bg-white border border-gray-300 rounded text-sm focus:outline-none focus:bg-white focus:border-gray-300 transition-colors"
        style={{ color: "#666666" }}
      />
      <button
        onClick={handleSearchClick}
        className="absolute right-3 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <Search className="w-4 h-4" />
      </button>
    </div>
  );
}