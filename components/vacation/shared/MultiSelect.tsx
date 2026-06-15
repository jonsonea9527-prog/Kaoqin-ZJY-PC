import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, ChevronDown } from 'lucide-react';

export interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectProps {
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  className?: string;
  label?: string;
  /** 固定宽度（px），如 173 */
  width?: number;
  /** 固定高度（px），如 30 */
  height?: number;
  /** 超出宽度时折叠为「首项 +N…」展示 */
  compactOverflow?: boolean;
  /** 显示一键清空 */
  showClearAll?: boolean;
  /** Portal 渲染，避免侧栏滚动裁剪 */
  usePortal?: boolean;
  /** 下拉相对输入框的位置 */
  dropdownPlacement?: 'top' | 'bottom';
  /** 标签样式：white 为白底灰边（员工可选休假时长） */
  tagVariant?: 'default' | 'white';
}

const COMPACT_TAG_GAP = 4;
const COMPACT_RESERVED_RIGHT = 44;
const COMPACT_HORIZONTAL_PADDING = 16;

export function MultiSelect({
  options,
  value = [],
  onChange,
  placeholder = '请选择',
  className = '',
  label,
  width,
  height,
  compactOverflow = false,
  showClearAll = false,
  usePortal = false,
  dropdownPlacement = 'bottom',
  tagVariant = 'default',
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [visibleTagCount, setVisibleTagCount] = useState(value.length);
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    bottom: 0,
    left: 0,
    width: 0,
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  const isCompact = compactOverflow && width != null && height != null;
  const useOverflowSummary = isCompact;

  const getLabel = (val: string) => {
    const option = options.find((opt) => opt.value === val);
    return option ? option.label : val;
  };

  useEffect(() => {
    if (!usePortal) return;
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
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, usePortal]);

  useEffect(() => {
    if (!usePortal || !isOpen || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setDropdownPosition({
      top: rect.top,
      bottom: rect.bottom,
      left: rect.left,
      width: width ?? rect.width,
    });
  }, [isOpen, usePortal, width]);

  useEffect(() => {
    if (usePortal) return;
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
  }, [isOpen, usePortal]);

  useLayoutEffect(() => {
    if (!useOverflowSummary || value.length === 0) {
      setVisibleTagCount(value.length);
      return;
    }

    const availableWidth = (width ?? 173) - COMPACT_HORIZONTAL_PADDING - COMPACT_RESERVED_RIGHT;
    const measureEl = measureRef.current;
    if (!measureEl) {
      setVisibleTagCount(value.length > 1 ? 1 : value.length);
      return;
    }

    const tagEls = measureEl.querySelectorAll('[data-tag-measure]');
    let used = 0;
    let count = 0;

    for (let i = 0; i < tagEls.length; i++) {
      const el = tagEls[i] as HTMLElement;
      const w = el.offsetWidth + (i > 0 ? COMPACT_TAG_GAP : 0);
      const remaining = value.length - (i + 1);
      const summaryW = remaining > 0 ? estimateSummaryWidth(remaining) + COMPACT_TAG_GAP : 0;
      if (used + w + summaryW <= availableWidth) {
        used += w;
        count++;
      } else {
        break;
      }
    }

    setVisibleTagCount(Math.max(1, count));
  }, [value, width, useOverflowSummary]);

  const isSelected = (optionValue: string) => value.includes(optionValue);

  const toggleOption = (optionValue: string) => {
    if (isSelected(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  const removeTag = (optionValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(value.filter((v) => v !== optionValue));
  };

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
  };

  const visibleValues = useOverflowSummary ? value.slice(0, visibleTagCount) : value;
  const hiddenCount = useOverflowSummary ? Math.max(0, value.length - visibleTagCount) : 0;

  const triggerStyle: React.CSSProperties = {
    ...(width != null ? { width: `${width}px` } : {}),
    ...(height != null ? { height: `${height}px`, minHeight: `${height}px` } : {}),
  };

  const isWhiteTag = tagVariant === 'white';
  const tagClass = isWhiteTag
    ? 'inline-flex items-center gap-1 bg-[#FAFAFA] border border-[#E8E8E8] text-[#000000] rounded text-sm shrink-0 h-[24px] box-border px-2'
    : 'inline-flex items-center gap-1 bg-[#FAFAFA] border border-[#E8E8E8] text-gray-900 rounded text-sm shrink-0 h-[24px] box-border ' +
      (isCompact ? 'gap-0.5 px-1.5 max-w-full' : 'px-2');
  const tagsGapClass = isWhiteTag ? 'gap-2' : isCompact ? 'gap-1' : 'gap-2';

  const renderTags = (vals: string[], allowRemove: boolean) =>
    vals.map((val) => {
      const text = getLabel(val);
      return (
        <div key={val} className={tagClass} data-tag-measure={useOverflowSummary ? true : undefined}>
          <span className={isCompact ? 'truncate max-w-[72px]' : ''}>{text}</span>
          {allowRemove && (
            <button
              type="button"
              onClick={(e) => removeTag(val, e)}
              className="hover:bg-gray-200 rounded p-0.5 transition-colors shrink-0"
            >
              <X className={isCompact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
            </button>
          )}
        </div>
      );
    });

  const dropdownPanel = (
    <div
      ref={usePortal ? dropdownRef : undefined}
      className={`bg-white border border-gray-200 rounded shadow-lg max-h-[300px] overflow-y-auto ${
        usePortal ? 'fixed' : 'absolute left-0 z-50'
      } ${!usePortal && dropdownPlacement === 'bottom' ? 'top-full' : ''}`}
      style={
        usePortal
          ? {
              left: dropdownPosition.left,
              width: dropdownPosition.width,
              zIndex: 10000,
              ...(dropdownPlacement === 'top'
                ? { top: dropdownPosition.top, transform: 'translateY(-100%)' }
                : { top: dropdownPosition.bottom }),
            }
          : {
              width: width != null ? `${width}px` : '100%',
              minWidth: width != null ? `${width}px` : undefined,
              ...(dropdownPlacement === 'top'
                ? { bottom: '100%', top: 'auto' }
                : {}),
            }
      }
    >
      {options.map((option) => {
        const selected = isSelected(option.value);
        return (
          <div
            key={option.value}
            onClick={() => toggleOption(option.value)}
            className="flex h-[30px] items-center justify-between px-3 text-sm cursor-pointer transition-colors bg-white hover:bg-[#E6F7FF]"
          >
            <span
              className={`truncate ${isWhiteTag ? 'font-medium text-[#000000]' : 'text-gray-900'}`}
            >
              {option.label}
            </span>
            {selected && <Check className="w-4 h-4 text-[#1890FF] shrink-0" />}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      style={width != null ? { width: `${width}px` } : undefined}
    >
      {label && <div className="text-sm text-gray-700 mb-1">{label}</div>}

      {useOverflowSummary && value.length > 0 && (
        <div
          ref={measureRef}
          className="absolute left-0 top-0 invisible pointer-events-none flex items-center gap-1 whitespace-nowrap h-0 overflow-hidden"
          aria-hidden
        >
          {renderTags(value, false)}
        </div>
      )}

      <div
        onClick={() => setIsOpen(!isOpen)}
        style={triggerStyle}
        className={`border rounded bg-white cursor-pointer transition-colors relative flex items-center overflow-hidden h-[30px] box-border ${
          isOpen ? 'border-2 border-[#E6F7FF]' : 'border border-gray-300 hover:border-gray-400'
        } ${isCompact || isWhiteTag ? 'px-2 py-0' : 'px-3 py-0'}`}
      >
        {value.length > 0 ? (
          <div
            className={`flex items-center flex-1 min-w-0 overflow-hidden ${
              isWhiteTag ? `flex-nowrap ${tagsGapClass}` : isCompact ? 'gap-1' : 'flex-wrap gap-2'
            }`}
            style={{
              paddingRight: showClearAll && value.length > 0 ? '36px' : isCompact ? '28px' : '24px',
            }}
          >
            {renderTags(visibleValues, true)}
            {useOverflowSummary && hiddenCount > 0 && (
              <span
                className={`inline-flex items-center h-[24px] px-1.5 rounded border text-sm shrink-0 box-border bg-[#FAFAFA] border-[#E8E8E8] ${
                  isWhiteTag ? 'text-[#000000]' : 'text-gray-900'
                }`}
              >
                + {hiddenCount} …
              </span>
            )}
          </div>
        ) : (
          <div
            className="text-gray-400 text-sm truncate flex-1 min-w-0"
            style={{ paddingRight: isCompact ? '28px' : '24px' }}
          >
            {placeholder}
          </div>
        )}

        {showClearAll && value.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="absolute right-7 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 z-[1]"
            aria-label="清空选择"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            stroke="currentColor"
          />
        </div>
      </div>

      {isOpen &&
        (usePortal && typeof document !== 'undefined'
          ? createPortal(dropdownPanel, document.body)
          : dropdownPanel)}
    </div>
  );
}

function estimateSummaryWidth(hiddenCount: number): number {
  const text = `+ ${hiddenCount} …`;
  return text.length * 7 + 12;
}
