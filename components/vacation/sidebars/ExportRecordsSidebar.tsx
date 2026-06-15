import { X, Download, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner@2.0.3";
import { SecondarySheet } from "../shared/SecondarySheet";

interface ExportRecord {
  id: string;
  reportName: string;
  exportTime: string;
  exportScope: string;
  status: "success" | "failed";
  downloading?: boolean;
}

interface ExportRecordsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  records: ExportRecord[];
}

export function ExportRecordsSidebar({
  isOpen,
  onClose,
  records,
}: ExportRecordsSidebarProps) {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleDownload = (record: ExportRecord) => {
    // 生成文件名
    const fileName = `${record.reportName}_${record.exportTime.replace(/[-:\s]/g, "")}.xlsx`;
    
    // 创建模拟的Excel文件内容
    const content = `导出数据：${record.reportName}\n导出范围：${record.exportScope}\n导出时间：${record.exportTime}`;
    const blob = new Blob([content], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    // 创建下载链接并触发浏览器的保存对话框
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    
    // 清理
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // 提示用户
    toast.success("下载成功");
  };

  return (
    <SecondarySheet
      open={isOpen}
      onOpenChange={onClose}
      title="导出记录"
      showConfirmOnClose={false}
      footer={null}
      variant="standard-two"
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      ) : records.length === 0 ? (
        <div className="text-center py-20" style={{ color: '#999999' }}>
          暂无导出记录
        </div>
      ) : (
        <>
          <div className="divide-y divide-gray-200">
            {records.map((record) => (
              <div
                key={record.id}
                className="py-4 space-y-2"
              >
                {/* 第一行：报表名称和导出时间 */}
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: '#333333' }}>{record.reportName}</span>
                  <span className="text-sm" style={{ color: '#666666' }}>{record.exportTime}</span>
                </div>

                {/* 第二行：导出范围 */}
                <div>
                  <span className="text-sm" style={{ color: '#666666' }}>导出范围：{record.exportScope}</span>
                </div>

                {/* 第三行：导出结果和下载按钮 */}
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm"
                    style={{ color: record.status === "success" ? "#52c41a" : "#ff4d4f" }}
                  >
                    {record.status === "success" ? "导出成功" : "导出失败"}
                  </span>

                  {/* 下载按钮 */}
                  {record.status === "success" && (
                    <button
                      onClick={() => handleDownload(record)}
                      className="flex items-center gap-1 text-blue-500 hover:text-blue-600 transition-colors text-sm"
                    >
                      <Download className="w-4 h-4" />
                      下载
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {/* 底部提示 - 动态跟随记录列表 */}
          <div className="pt-6 pb-2">
            <p className="text-center" style={{ fontSize: '12px', color: '#999999' }}>
              支持查看近一个月的导出记录
            </p>
          </div>
        </>
      )}
    </SecondarySheet>
  );
}