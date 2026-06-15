import { ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface NumberSelectDropdownProps {
  value: string | number;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  className?: string;
  width?: string;
  height?: string;
}

export function NumberSelectDropdown({ 
  value, 
  onChange, 
  min = 1, 
  max = 30,
  className = '',
  width = '80px',
  height = '32px'
}: NumberSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dropdownId = useRef(`dropdown-${Math.random().toString(36).substr(2, 9)}`);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

  // 监听全局下拉框打开事件，关闭其他下拉框
  useEffect(() => {
    function handleOtherDropdownOpen(event: Event) {
      const customEvent = event as CustomEvent;
      if (customEvent.detail.id !== dropdownId.current) {
        setIsOpen(false);
      }
    }
    document.addEventListener('dropdown-open', handleOtherDropdownOpen);
    return () => document.removeEventListener('dropdown-open', handleOtherDropdownOpen);
  }, []);

  // 点击外部关闭下拉框
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // 当打开时，通知其他下拉框关闭
  useEffect(() => {
    if (isOpen) {
      document.dispatchEvent(new CustomEvent('dropdown-open', { 
        detail: { id: dropdownId.current } 
      }));
    }
  }, [isOpen]);

  // 计算下拉框位置
  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width
      });
    }
  }, [isOpen]);

  // 滚动到选中项
  useEffect(() => {
    if (isOpen && listRef.current) {
      const selectedIndex = Number(value) - min;
      const itemHeight = 32; // 每项高度
      const visibleItems = 8; // 可见项数改为8
      const scrollTop = Math.max(0, selectedIndex * itemHeight - (visibleItems / 2) * itemHeight);
      listRef.current.scrollTop = scrollTop;
    }
  }, [isOpen, value, min]);

  const numbers = Array.from({ length: max - min + 1 }, (_, i) => i + min);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white border border-gray-300 rounded text-sm outline-none appearance-none"
        style={{ 
          width, 
          height, 
          paddingLeft: '8px', 
          paddingRight: '24px',
          textAlign: 'left'
        }}
      >
        {value}
      </button>
      <svg
        className="absolute pointer-events-none"
        style={{ right: '12px', top: '50%', transform: 'translateY(-50%)' }}
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
      >
        <path
          d="M2.5 4.5L6 8L9.5 4.5"
          stroke="#999999"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      
      {isOpen && (
        createPortal(
          <div 
            className="fixed bg-white border border-gray-200 rounded shadow-lg z-[10000]"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
              width: `${dropdownPosition.width}px`
            }}
          >
            <div 
              ref={listRef}
              className="overflow-y-auto"
              style={{ maxHeight: '256px' }} // 8项 * 32px
            >
              {numbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`w-full px-3 py-2 text-sm text-left hover:bg-gray-50 transition-colors ${
                    Number(value) === num ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                  }`}
                  style={{ height: '32px' }}
                  onClick={() => {
                    onChange(String(num));
                    setIsOpen(false);
                  }}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>,
          document.body
        )
      )}
    </div>
  );
}