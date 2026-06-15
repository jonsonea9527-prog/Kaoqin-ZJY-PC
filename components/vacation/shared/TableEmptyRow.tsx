import type { ReactNode } from "react";

interface TableEmptyOverlayProps {
  visible: boolean;
  /** 表头高度，空状态文案居中区域从表头下方开始 */
  headerHeight?: number;
}

/**
 * 固定在列表可视区域正中；须由 TableScrollViewport 包裹，勿放在 overflow:auto 容器内。
 */
export function TableEmptyOverlay({
  visible,
  headerHeight = 50,
}: TableEmptyOverlayProps) {
  if (!visible) return null;

  return (
    <div
      className="pointer-events-none flex items-center justify-center"
      aria-hidden
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: headerHeight,
        bottom: 0,
        zIndex: 5,
      }}
    >
      <span className="text-sm" style={{ color: "#999999" }}>
        暂无数据
      </span>
    </div>
  );
}

interface TableScrollViewportProps {
  children: ReactNode;
  isEmpty: boolean;
  headerHeight?: number;
  minHeight?: number;
  className?: string;
}

/**
 * 表格外层视口：外层 overflow:hidden 承载固定空状态，内层 overflow:auto 负责横/纵滚动。
 */
export function TableScrollViewport({
  children,
  isEmpty,
  headerHeight = 50,
  minHeight = 330,
  className = "",
}: TableScrollViewportProps) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        overflow: "hidden",
        width: "100%",
        boxSizing: "border-box",
        minHeight,
      }}
    >
      <TableEmptyOverlay visible={isEmpty} headerHeight={headerHeight} />
      <div
        style={{
          width: "100%",
          minHeight,
          overflow: "auto",
        }}
      >
        {children}
      </div>
    </div>
  );
}

interface TableEmptyBodySpacerProps {
  colSpan: number;
  minHeight?: number;
}

/** 空列表时 tbody 占位行（不显示文案，文案由 TableEmptyOverlay 负责） */
export function TableEmptyBodySpacer({
  colSpan,
  minHeight = 280,
}: TableEmptyBodySpacerProps) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="border-b border-gray-200"
        style={{ height: minHeight, padding: 0 }}
      />
    </tr>
  );
}

/** @deprecated 请使用 TableScrollViewport + TableEmptyBodySpacer */
export function TableEmptyRow(props: TableEmptyBodySpacerProps) {
  return <TableEmptyBodySpacer {...props} />;
}
