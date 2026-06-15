import React, { useState, useEffect } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export interface AttendanceExportRecord {
  id: string;
  fileName: string;
  fileType: 'zip' | 'xlsx';
  operator: string;
  exportTime: string;
  status: 'success' | 'failed' | 'processing';
}

interface AttendanceExportRecordsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  records: AttendanceExportRecord[];
}

// zip 文件图标
const ZipFileIcon = () => (
  <svg width="30" height="36" viewBox="0 0 30 36" fill="none">
    <rect x="0.5" y="0.5" width="29" height="35" rx="2.5" fill="#E8F4FF" stroke="#B8DCFF" />
    <rect x="10" y="3" width="10" height="4" rx="1" fill="#4DA3FF" />
    <rect x="10" y="9" width="10" height="4" rx="1" fill="#4DA3FF" />
    <rect x="10" y="15" width="10" height="4" rx="1" fill="#4DA3FF" />
    <rect x="8" y="20" width="14" height="10" rx="2" fill="#1890FF" />
    <rect x="11" y="22" width="8" height="3" rx="1" fill="#fff" />
  </svg>
);

// xlsx 文件图标
const XlsxFileIcon = () => (
  <svg width="30" height="36" viewBox="0 0 30 36" fill="none">
    <rect x="0.5" y="0.5" width="29" height="35" rx="2.5" fill="#FFF7E6" stroke="#FFD591" />
    <rect x="4" y="8" width="10" height="6" rx="1" fill="#FFA940" />
    <rect x="16" y="8" width="10" height="6" rx="1" fill="#FFC069" />
    <rect x="4" y="16" width="10" height="6" rx="1" fill="#FFC069" />
    <rect x="16" y="16" width="10" height="6" rx="1" fill="#FFA940" />
    <rect x="4" y="24" width="10" height="6" rx="1" fill="#FFA940" />
    <rect x="16" y="24" width="10" height="6" rx="1" fill="#FFC069" />
  </svg>
);

export function AttendanceExportRecordsSidebar({
  isOpen,
  onClose,
  records,
}: AttendanceExportRecordsSidebarProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showTip, setShowTip] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      setShowTip(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleDownload = (record: AttendanceExportRecord) => {
    const fileName = record.fileName;
    const content = `导出数据：${record.fileName}\n操作人：${record.operator}\n导出时间：${record.exportTime}`;
    const blob = new Blob([content], {
      type: record.fileType === 'zip'
        ? 'application/zip'
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('下载成功');
  };

  if (!isOpen) return null;

  return (
    <>
      {/* 遮罩层 - 距顶部113px，#8C8C8C 50%透明度 */}
      <div
        className="fixed inset-0 z-[1999]"
        style={{ top: '113px', backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
        onClick={onClose}
      />

      {/* 侧边栏面板 */}
      <div
        className="fixed right-0 z-[2000] bg-white flex flex-col"
        style={{
          top: '113px',
          bottom: 0,
          width: '632px',
          boxShadow: '-2px 0 8px rgba(0, 0, 0, 0.15)',
          animation: 'slideInRight 0.3s ease-out',
        }}
      >
        {/* 内嵌动画样式 */}
        <style>{`
          @keyframes slideInRight {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
        `}</style>

        {/* 标题栏 */}
        <div
          className="flex items-center justify-between flex-shrink-0"
          style={{ padding: '24px 24px 16px' }}
        >
          <div className="flex items-center gap-3">
            <span style={{ fontSize: '20px', color: '#000', fontWeight: 'bold' }}>
              导出记录
            </span>
            <span
              className="cursor-pointer hover:underline transition-all"
              style={{ fontSize: '14px', color: '#0089FF' }}
            >
              查看功能介绍 {'>'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer text-[#999] hover:text-[#666] transition-colors p-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 提示框 - 584×36, 颜色#FF943E14, padding 8 15 */}
        {showTip && (
          <div style={{ padding: '0 24px', marginBottom: '24px' }}>
            <div
              className="flex items-center justify-between"
              style={{
                width: '584px',
                height: '36px',
                backgroundColor: 'rgba(255, 148, 62, 0.08)',
                padding: '8px 15px',
                borderRadius: '4px',
              }}
            >
              <div className="flex items-center gap-2">
                {/* 黄色提示icon */}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                  <circle cx="7" cy="7" r="7" fill="#FAAD14" />
                  <rect x="6.25" y="3.5" width="1.5" height="4.5" rx="0.75" fill="#fff" />
                  <circle cx="7" cy="10" r="0.85" fill="#fff" />
                </svg>
                <span style={{ fontSize: '13px', color: '#333' }}>
                  生成的文件只保存7天，超过7天后请重新导出/下载
                </span>
              </div>
              <button
                onClick={() => setShowTip(false)}
                className="flex items-center justify-center bg-transparent border-none cursor-pointer p-0 text-[#999] hover:text-[#666] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 记录列表区域 - 可滚动 */}
        <div className="flex-1 overflow-auto" style={{ padding: '0 24px 24px' }}>
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-20" style={{ color: '#999999' }}>
              暂无导出记录
            </div>
          ) : (
            <div className="flex flex-col" style={{ gap: '12px' }}>
              {records.map((record) => (
                <div
                  key={record.id}
                  className="bg-white"
                  style={{
                    width: '584px',
                    height: '100px',
                    border: '1px solid #E8E8E8',
                    borderRadius: '4px',
                    padding: '15px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* 上半部分：文件图标 + 文件名/操作人 + 导出时间 */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {/* 文件类型图标 30×36 */}
                      <div style={{ width: '30px', height: '36px', flexShrink: 0 }}>
                        {record.fileType === 'zip' ? <ZipFileIcon /> : <XlsxFileIcon />}
                      </div>
                      <div className="flex flex-col" style={{ gap: '4px' }}>
                        <span
                          className="max-w-[360px] truncate"
                          style={{ fontSize: '14px', color: '#333' }}
                          title={record.fileName}
                        >
                          {record.fileName}
                        </span>
                        <span style={{ fontSize: '12px', color: '#999' }}>
                          操作人：{record.operator}
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: '13px', color: '#999', flexShrink: 0, marginLeft: '12px' }}>
                      {record.exportTime}
                    </span>
                  </div>

                  {/* 下半部分：导出状态 + 下载按钮 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {record.status === 'success' ? (
                        <>
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <circle cx="7" cy="7" r="7" fill="#52C41A" />
                            <path d="M4 7L6.2 9.5L10 4.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span style={{ fontSize: '13px', color: '#52C41A' }}>生成成功</span>
                        </>
                      ) : record.status === 'processing' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />
                          <span style={{ fontSize: '13px', color: '#1890FF' }}>生成中...</span>
                        </>
                      ) : (
                        <>
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <circle cx="7" cy="7" r="7" fill="#FF4D4F" />
                            <path d="M4.5 4.5L9.5 9.5M9.5 4.5L4.5 9.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                          </svg>
                          <span style={{ fontSize: '13px', color: '#FF4D4F' }}>生成失败</span>
                        </>
                      )}
                    </div>

                    {record.status === 'success' && (
                      <button
                        onClick={() => handleDownload(record)}
                        className="flex items-center gap-1 bg-transparent border-none cursor-pointer p-0 hover:opacity-80 transition-opacity"
                        style={{ color: '#1890FF', fontSize: '13px' }}
                      >
                        <Download className="w-3.5 h-3.5" />
                        下载
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
