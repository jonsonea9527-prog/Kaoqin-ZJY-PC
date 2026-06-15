import { Upload } from "lucide-react";
import { useState } from "react";
import { ExportRecordsSidebar } from "../sidebars/ExportRecordsSidebar";

interface ExportRecord {
  id: string;
  reportName: string;
  exportTime: string;
  exportScope: string;
  status: "success" | "failed";
}

interface ExportWithRecordsProps {
  /** 报表名称（如"员工假期余额"） */
  reportName: string;
  /** 导出范围（如"全公司"、"研发部"等） */
  exportScope: string;
  /** 自定义导出回调（可选，默认只添加记录并打开侧边栏） */
  onExport?: () => void | Promise<void>;
  /** 导出按钮文字（默认"导出"） */
  exportButtonText?: string;
  /** 导出记录按钮文字（默认"导出记录"） */
  recordsButtonText?: string;
  /** 是否显示导出记录按钮（默认true） */
  showRecordsButton?: boolean;
  /** 自定义类名 */
  className?: string;
}

/**
 * 导出与导出记录组件
 * 
 * 系统标准的导出功能组件，包含导出按钮、导出记录按钮和导出记录侧边栏。
 * 
 * ## 样式规范
 * 
 * ### 导出按钮
 * - **背景色**：`bg-blue-500`，悬停 `bg-blue-600`
 * - **文字颜色**：白色
 * - **高度**：`32px`
 * - **字号**：`12px`
 * - **边框圆角**：`5px`
 * - **图标**：Upload（上传图标）
 * 
 * ### 导出记录按钮
 * - **背景色**：白色
 * - **文字颜色**：黑色，悬停时蓝色
 * - **边框**：`border-gray-300`，悬停时 `border-blue-500`
 * - **高度**：`32px`
 * - **字号**：`12px`
 * - **边框圆角**：`5px`
 * 
 * ### 导出记录侧边栏
 * - **位置**：右侧滑出
 * - **宽度**：`25rem`（400px）
 * - **背景**：白色，带阴影
 * - **内容**：导出记录列表，支持下载
 * 
 * ## 功能特性
 * 
 * - **一键导出**：点击导出按钮自动创建导出记录
 * - **记录管理**：自动管理导出记录列表
 * - **侧边栏展示**：右侧滑出式侧边栏显示历史记录
 * - **下载功能**：支持下载成功的导出文件
 * - **状态显示**：导出成功/失败状态标识
 * - **自定义导出**：支持自定义导出逻辑
 * 
 * ## 使用示例
 * 
 * ### 基础用法
 * ```tsx
 * <ExportWithRecords
 *   reportName="员工假期余额"
 *   exportScope="全公司"
 * />
 * ```
 * 
 * ### 自定义导出逻辑
 * ```tsx
 * <ExportWithRecords
 *   reportName="考勤报表"
 *   exportScope="研发部"
 *   onExport={() => {
 *     console.log("执行自定义导出逻辑...");
 *     // 调用API进行实际导出
 *   }}
 * />
 * ```
 * 
 * ### 自定义按钮文字
 * ```tsx
 * <ExportWithRecords
 *   reportName="薪资报表"
 *   exportScope="全公司"
 *   exportButtonText="立即导出"
 *   recordsButtonText="查看历史"
 * />
 * ```
 * 
 * ### 只显示导出按钮
 * ```tsx
 * <ExportWithRecords
 *   reportName="员工信息"
 *   exportScope="全公司"
 *   showRecordsButton={false}
 * />
 * ```
 * 
 * ### 配合其他按钮使用
 * ```tsx
 * <div className="flex items-center gap-3">
 *   <ExportWithRecords
 *     reportName="员工假期余额"
 *     exportScope="全公司"
 *   />
 *   
 *   <button className="h-8 bg-white px-4 rounded border">
 *     其他操作
 *   </button>
 * </div>
 * ```
 * 
 * ## 导出记录数据结构
 * 
 * ```tsx
 * interface ExportRecord {
 *   id: string;              // 唯一标识
 *   reportName: string;      // 报表名称
 *   exportTime: string;      // 导出时间 (YYYY-MM-DD HH:mm)
 *   exportScope: string;     // 导出范围
 *   status: "success" | "failed";  // 导出状态
 * }
 * ```
 * 
 * ## 交互流程
 * 
 * 1. **点击导出按钮**：
 *    - 执行自定义导出逻辑（如果提供）
 *    - 创建新的导出记录
 *    - 自动打开导出记录侧边栏
 * 
 * 2. **点击导出记录按钮**：
 *    - 直接打开导出记录侧边栏
 *    - 显示历史导出记录
 * 
 * 3. **侧边栏操作**：
 *    - 查看所有导出记录
 *    - 下载成功的导出文件
 *    - 点击背景或关闭按钮关闭
 */
export function ExportWithRecords({
  reportName,
  exportScope,
  onExport,
  exportButtonText = "导出",
  recordsButtonText = "导出记录",
  showRecordsButton = true,
  className = "",
}: ExportWithRecordsProps) {
  const [isExportSidebarOpen, setIsExportSidebarOpen] = useState(false);
  const [exportRecords, setExportRecords] = useState<ExportRecord[]>([]);

  // 处理导出
  const handleExport = async () => {
    // 执行自定义导出逻辑
    if (onExport) {
      await onExport();
    }

    // 创建新的导出记录
    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const newRecord: ExportRecord = {
      id: `export_${Date.now()}`,
      reportName,
      exportTime: timeString,
      exportScope,
      status: "success",
    };

    // 将新记录添加到列表开头（最新的在前面）
    setExportRecords([newRecord, ...exportRecords]);

    // 打开导出记录侧边栏
    setIsExportSidebarOpen(true);
  };

  // 打开导出记录
  const handleOpenExportRecords = () => {
    setIsExportSidebarOpen(true);
  };

  return (
    <>
      <div className={`flex items-center gap-3 ${className}`}>
        {/* 导出按钮 */}
        <button
          onClick={handleExport}
          className="h-8 bg-blue-500 hover:bg-blue-600 text-white px-4 rounded-[5px] flex items-center gap-2 transition-colors"
          style={{ fontSize: "12px" }}
        >
          <Upload className="w-4 h-4" />
          {exportButtonText}
        </button>

        {/* 导出记录按钮 */}
        {showRecordsButton && (
          <button
            onClick={handleOpenExportRecords}
            className="h-8 bg-white text-black hover:text-blue-500 px-4 rounded-[5px] flex items-center gap-2 border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer"
            style={{ fontSize: "12px" }}
          >
            {recordsButtonText}
          </button>
        )}
      </div>

      {/* 导出记录侧边栏 */}
      <ExportRecordsSidebar
        isOpen={isExportSidebarOpen}
        onClose={() => setIsExportSidebarOpen(false)}
        records={exportRecords}
      />
    </>
  );
}
