import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export interface HolidayAttendanceGroupTagItem {
  id: string;
  name: string;
}

/** 输入框内最多展示的标签数（含 +n…） */
const MAX_TAGS_IN_INPUT = 5;
/** 选中超过 5 个时，最多展示 4 个考勤组标签 + 1 个 +n… */
const MAX_GROUP_TAGS_WHEN_OVER_LIMIT = 4;

const TAG_GAP = 4;
const ICON_WIDTH = 20;
const TAG_PADDING_X = 4;
const ICON_TEXT_GAP = 4;
const TAG_FONT = '14px system-ui, -apple-system, "Segoe UI", sans-serif';
const MIN_TRUNCATE_CHARS = 1;

const tagShellStyle: CSSProperties = {
  backgroundColor: '#EEEFF0',
  padding: '2px',
  fontSize: '14px',
  height: '24px',
  lineHeight: '24px',
  gap: '4px',
  flexShrink: 0,
  display: 'inline-flex',
  alignItems: 'center',
  borderRadius: '4px',
};

const summaryTagStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  height: '24px',
  padding: '0 8px',
  backgroundColor: '#EEEFF0',
  borderRadius: '2px',
  fontSize: '14px',
  color: '#333333',
  flexShrink: 0,
};

export type TagDisplayPlan = {
  items: Array<{ id: string; label: string }>;
  remainder: number;
};

export function formatAttendanceGroupRemainderLabel(count: number): string {
  return `+${count}…`;
}

function getNameCharCount(name: string): number {
  return Array.from(name).length;
}

function formatTruncatedLabel(name: string, charCount: number): string {
  const chars = Array.from(name).slice(0, charCount).join('');
  return `${chars}…`;
}

function formatGroupLabel(name: string, truncateChars: number | null): string {
  if (truncateChars === null) return name;
  return formatTruncatedLabel(name, truncateChars);
}

function measureTextWidth(text: string): number {
  if (typeof document === 'undefined') return text.length * 14;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return text.length * 14;
  ctx.font = TAG_FONT;
  return ctx.measureText(text).width;
}

function measureTagWidth(label: string): number {
  return TAG_PADDING_X + ICON_WIDTH + ICON_TEXT_GAP + measureTextWidth(label);
}

function measureSummaryTagWidth(remainder: number): number {
  return measureTagWidth(formatAttendanceGroupRemainderLabel(remainder));
}

/**
 * 从最后一个考勤组标签起逐步缩短（至少保留 1 字 + …），使整行不超过可用宽度。
 * - ≤5 个：尽量全部展示，仅缩短名称
 * - >5 个：最多 4 个组标签 +「+n…」，仍从末尾标签起缩短
 */
export function resolveAttendanceGroupTagDisplay(
  groups: HolidayAttendanceGroupTagItem[],
  availableWidth: number,
): TagDisplayPlan {
  if (groups.length === 0 || availableWidth <= 0) {
    return { items: [], remainder: 0 };
  }

  const total = groups.length;
  let visibleCount = total > MAX_TAGS_IN_INPUT ? MAX_GROUP_TAGS_WHEN_OVER_LIMIT : total;
  let remainder = total > MAX_TAGS_IN_INPUT ? total - visibleCount : 0;

  const buildState = (count: number, rem: number) => {
    const visible = groups.slice(0, count);
    const truncChars: (number | null)[] = visible.map(() => null);

    const measureRow = () => {
      let width = 0;
      for (let i = 0; i < visible.length; i++) {
        const label = formatGroupLabel(visible[i].name, truncChars[i]);
        width += measureTagWidth(label) + (i > 0 ? TAG_GAP : 0);
      }
      if (rem > 0) {
        width += TAG_GAP + measureSummaryTagWidth(rem);
      }
      return width;
    };

    const shortenFromEnd = (): boolean => {
      for (let i = visible.length - 1; i >= 0; i--) {
        const nameLen = getNameCharCount(visible[i].name);
        const current = truncChars[i];

        if (current === null) {
          truncChars[i] = nameLen <= MIN_TRUNCATE_CHARS ? MIN_TRUNCATE_CHARS : nameLen - 1;
          return true;
        }

        if (current > MIN_TRUNCATE_CHARS) {
          truncChars[i] = current - 1;
          return true;
        }
      }
      return false;
    };

    while (measureRow() > availableWidth) {
      if (shortenFromEnd()) continue;

      // 全部压至最短（>5 时固定 4 个组标签 + +n…，不减少标签个数）
      for (let i = 0; i < truncChars.length; i++) {
        truncChars[i] = MIN_TRUNCATE_CHARS;
      }
      break;
    }

    return {
      truncChars,
      visible,
      rem,
      count,
    };
  };

  const state = buildState(visibleCount, remainder);

  const items = state.visible.map((group, i) => ({
    id: group.id,
    label: formatGroupLabel(group.name, state.truncChars[i]),
  }));

  return { items, remainder: state.rem };
}

function AttendanceGroupIcon() {
  return (
    <svg
      version="1.0"
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 800.000000 800.000000"
      preserveAspectRatio="xMidYMid meet"
      style={{ flexShrink: 0 }}
    >
      <g
        transform="translate(83.058541,742.239345) scale(0.081969,-0.081969)"
        fill="#333333"
        stroke="none"
      >
        <path d="M3315 6580 c-461 -49 -847 -321 -1039 -731 -90 -193 -122 -355 -113 -578 6 -171 33 -288 96 -433 173 -394 507 -665 924 -748 124 -25 342 -27 472 -4 527 91 951 525 1031 1054 80 534 -195 1058 -688 1309 -208 105 -462 154 -683 131z m325 -441 c232 -58 443 -232 550 -454 69 -142 85 -212 83 -370 0 -110 -4 -143 -27 -218 -48 -161 -117 -269 -247 -390 -223 -208 -547 -275 -843 -176 -265 88 -475 309 -548 578 -17 60 -21 106 -21 216 -1 124 2 150 26 228 47 154 115 265 228 373 106 101 225 169 362 209 131 38 297 39 437 4z" />
        <path d="M5195 6131 c-74 -34 -125 -111 -125 -187 0 -20 19 -96 41 -168 59 -188 79 -291 86 -457 6 -154 -4 -278 -37 -430 -48 -226 -159 -468 -265 -584 -64 -69 -86 -116 -86 -180 0 -63 26 -120 72 -159 17 -15 111 -67 208 -116 270 -136 428 -248 571 -406 160 -175 279 -424 327 -687 23 -121 23 -437 0 -587 -16 -109 -13 -150 15 -205 76 -145 301 -136 378 15 43 85 64 541 35 765 -82 625 -410 1088 -1000 1410 -38 21 -71 39 -72 40 -2 1 17 36 40 78 97 168 182 436 218 681 37 254 24 543 -36 780 -48 193 -86 297 -124 340 -66 73 -163 95 -246 57z" />
        <path d="M3128 3730 c-631 -47 -1164 -239 -1473 -532 -160 -151 -277 -341 -326 -528 -30 -111 -33 -312 -6 -410 49 -182 176 -340 337 -419 170 -82 25 -76 1750 -76 1726 0 1612 -5 1766 75 313 162 435 513 312 894 -94 292 -344 554 -698 731 -244 123 -555 209 -895 251 -153 18 -597 26 -767 14z m587 -420 c412 -30 781 -140 1040 -308 98 -64 242 -212 283 -289 55 -105 72 -167 72 -262 0 -103 -18 -149 -77 -202 -76 -68 34 -64 -1618 -64 l-1500 0 -57 27 c-162 76 -182 297 -47 525 45 75 166 196 259 258 261 173 681 292 1120 318 132 8 396 6 525 -3z" />
      </g>
    </svg>
  );
}

function GroupTag({ label }: { label: string }) {
  return (
    <div className="flex items-center rounded" style={tagShellStyle}>
      <AttendanceGroupIcon />
      <span style={{ color: '#333333', whiteSpace: 'nowrap' }}>{label}</span>
    </div>
  );
}

interface HolidayAttendanceGroupTagsProps {
  groups: HolidayAttendanceGroupTagItem[];
}

/** 节假日规则弹窗：考勤组多选标签（最多 5 个，从末尾逐标签缩短，超出显示 +n…） */
export function HolidayAttendanceGroupTags({ groups }: HolidayAttendanceGroupTagsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState<TagDisplayPlan>({ items: [], remainder: 0 });

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const width = el.clientWidth;
      if (width <= 0) return;
      setDisplay(resolveAttendanceGroupTagDisplay(groups, width));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [groups]);

  if (groups.length === 0) return null;

  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: `${TAG_GAP}px`,
        flexWrap: 'nowrap',
        overflow: 'hidden',
        flex: 1,
        minWidth: 0,
        width: '100%',
      }}
    >
      {display.items.map((item) => (
        <GroupTag key={item.id} label={item.label} />
      ))}
      {display.remainder > 0 && (
        <span style={summaryTagStyle}>
          {formatAttendanceGroupRemainderLabel(display.remainder)}
        </span>
      )}
    </div>
  );
}
