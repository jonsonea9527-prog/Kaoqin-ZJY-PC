import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { HOLIDAY_SELECT_WIDTH, holidaySelectFieldStyle } from './holidayDialogFormConfig';

/** 与「新增节假日规则」等弹窗一致的下拉三角（Ant Design down 图标） */
export const HolidaySelectChevron = () => (
  <svg
    viewBox="64 64 896 896"
    focusable="false"
    width="1em"
    height="1em"
    fill="currentColor"
    style={{ color: 'rgba(0, 0, 0, 0.25)', flexShrink: 0 }}
    aria-hidden
  >
    <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z" />
  </svg>
);

const RULE_TYPE_OPTIONS = ['节假日', '休息日', '调休日'] as const;

const OPTION_ACTIVE_BG = '#EBEBEB';
const TRIGGER_TEXT_OPEN_COLOR = '#8C8C8C';
const TRIGGER_BORDER_OPEN_COLOR = '#1890FF';

const dropdownPanelStyle: CSSProperties = {
  position: 'absolute',
  top: '100%',
  left: 0,
  zIndex: 20,
  width: '100%',
  marginTop: '4px',
  backgroundColor: '#FFFFFF',
  border: 'none',
  boxShadow:
    '0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 9px 28px 8px rgba(0, 0, 0, 0.05)',
  borderRadius: '2px',
  padding: '4px 0',
};

interface HolidayRuleTypeSelectProps {
  value: string;
  onChange: (value: string) => void;
  /** 展开/收起时通知父级（用于避免表单 overflow 裁剪下拉） */
  onOpenChange?: (open: boolean) => void;
}

export function HolidayRuleTypeSelect({
  value,
  onChange,
  onOpenChange,
}: HolidayRuleTypeSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const setOpenState = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  useLayoutEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (containerRef.current?.contains(target)) {
        return;
      }
      setOpenState(false);
    };

    const timerId = window.setTimeout(() => {
      document.addEventListener('pointerdown', handlePointerDown, true);
    }, 0);

    return () => {
      window.clearTimeout(timerId);
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [open]);

  const triggerStyle: CSSProperties = {
    ...holidaySelectFieldStyle,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    color: open ? TRIGGER_TEXT_OPEN_COLOR : '#000000',
    borderColor: open ? TRIGGER_BORDER_OPEN_COLOR : '#D9D9D9',
    boxShadow: open ? '0 0 0 2px rgba(24, 144, 255, 0.2)' : 'none',
    fontFamily: 'inherit',
    outline: 'none',
    textAlign: 'left',
    backgroundColor: '#FFFFFF',
  };

  return (
    <div
      ref={containerRef}
      data-holiday-rule-type-select="true"
      style={{ position: 'relative', width: HOLIDAY_SELECT_WIDTH, flexShrink: 0, zIndex: open ? 20 : undefined }}
    >
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setOpenState(!open);
        }}
        style={triggerStyle}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span>{value}</span>
        <HolidaySelectChevron />
      </button>

      {open && (
        <div
          role="listbox"
          data-holiday-rule-type-dropdown="true"
          style={dropdownPanelStyle}
          onPointerDown={(e) => e.stopPropagation()}
        >
          {RULE_TYPE_OPTIONS.map((option) => {
            const isSelected = value === option;

            return (
              <div
                key={option}
                role="option"
                aria-selected={isSelected}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(option);
                  setOpenState(false);
                }}
                style={{
                  padding: '5px 12px',
                  fontSize: '14px',
                  color: '#000000',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? OPTION_ACTIVE_BG : '#FFFFFF',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = OPTION_ACTIVE_BG;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = isSelected ? OPTION_ACTIVE_BG : '#FFFFFF';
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
