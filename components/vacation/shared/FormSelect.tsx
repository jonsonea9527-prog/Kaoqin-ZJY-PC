import { ChevronDown } from "lucide-react";
import {
  useState,
  useRef,
  useEffect,
  Children,
  isValidElement,
  type SelectHTMLAttributes,
  type ReactNode,
  type ChangeEvent,
} from "react";
import { createPortal } from "react-dom";

/** 侧栏表单控件统一高度 30px */
export const FIELD_BOX = "h-[30px] box-border";
/** 默认 1px 灰边；聚焦/展开时 2px #E6F7FF */
export const FIELD_BORDER_DEFAULT = "border border-gray-300";
export const FIELD_BORDER_ACTIVE = "border-2 border-[#E6F7FF]";
export const FIELD_CONTROL = `${FIELD_BOX} ${FIELD_BORDER_DEFAULT} rounded px-3 text-sm focus:outline-none focus:border-2 focus:border-[#E6F7FF] bg-white`;
/** 侧栏不可编辑选择框：#F5F5F5 底、黑色文案、浅灰边框（与设计图一致） */
export const FIELD_DISABLED = `${FIELD_BOX} border border-[#D9D9D9] rounded px-3 text-sm bg-[#F5F5F5] text-[#000000] cursor-not-allowed`;
/** 侧栏数字输入框：68×30，文本左对齐 */
export const FIELD_NUMBER = `${FIELD_CONTROL} w-[68px] shrink-0 text-left`;
/** 侧栏单位下拉（天/月等）：70×30 */
export const FIELD_UNIT_SELECT_WRAPPER = "relative inline-block w-[70px] shrink-0";
export const FIELD_UNIT_SELECT = `${FIELD_CONTROL} w-full shrink-0`;

interface FormSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  wrapperClassName?: string;
}

function parseOptions(children: ReactNode): FormSelectOption[] {
  const options: FormSelectOption[] = [];
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === "option") {
      const optionValue =
        child.props.value !== undefined && child.props.value !== null
          ? String(child.props.value)
          : String(child.props.children ?? "");
      options.push({
        value: optionValue,
        label: String(child.props.children ?? optionValue),
        disabled: Boolean(child.props.disabled),
      });
    }
  });
  return options;
}

function findSelectedOption(options: FormSelectOption[], value?: string | number | readonly string[]) {
  const valueStr = value === undefined || value === null ? "" : String(value);
  return (
    options.find((opt) => opt.value === valueStr) ??
    options.find((opt) => opt.label === valueStr)
  );
}

/** 自定义下拉选择（Portal 渲染，避免侧栏滚动裁剪；选项悬浮 #E6F7FF） */
export function FormSelect({
  className = "",
  wrapperClassName = "relative inline-block w-full",
  children,
  value,
  onChange,
  disabled,
  ...rest
}: FormSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const options = parseOptions(children);
  const selectedOption = findSelectedOption(options, value);
  const displayLabel = selectedOption?.label ?? "";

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

  const emitChange = (nextValue: string) => {
    if (disabled) return;
    onChange?.({
      target: { value: nextValue },
      currentTarget: { value: nextValue },
    } as ChangeEvent<HTMLSelectElement>);
    setIsOpen(false);
  };

  const controlClass = disabled
    ? className || `w-full ${FIELD_DISABLED}`
    : className || FIELD_CONTROL;

  const triggerClass = [
    "appearance-none pr-8 w-full text-left transition-colors",
    controlClass,
    isOpen && !disabled ? "!border-2 !border-[#E6F7FF]" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={containerRef} className={wrapperClassName} {...(rest.id ? { id: rest.id } : {})}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((open) => !open)}
        className={triggerClass}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span
          className={`block truncate ${
            displayLabel ? (disabled ? "text-[#000000]" : "") : "text-gray-400"
          }`}
        >
          {displayLabel || "请选择"}
        </span>
      </button>
      <ChevronDown
        className={`pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 transition-transform ${
          isOpen ? "rotate-180" : ""
        }`}
        strokeWidth={2}
        aria-hidden
      />
      {isOpen &&
        !disabled &&
        createPortal(
          <div
            ref={dropdownRef}
            role="listbox"
            className="fixed overflow-hidden rounded border border-gray-200 bg-white shadow-lg max-h-[240px] overflow-y-auto"
            style={{
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
              zIndex: 10000,
            }}
          >
            {options.map((option) => {
              const isSelected =
                selectedOption?.value === option.value ||
                selectedOption?.label === option.label;
              return (
                <div
                  key={`${option.value}-${option.label}`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => !option.disabled && emitChange(option.value)}
                  className={`flex h-[30px] items-center px-3 text-sm text-gray-900 transition-colors ${
                    option.disabled ? "cursor-not-allowed text-gray-400" : "cursor-pointer"
                  } ${isSelected ? "bg-[#E6F7FF]" : "hover:bg-[#E6F7FF]"}`}
                >
                  <span className="truncate">{option.label}</span>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
