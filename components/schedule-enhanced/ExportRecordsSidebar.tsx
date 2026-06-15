import { X, Download, CheckCircle, XCircle } from 'lucide-react';

interface ExportRecord {
  id: string;
  reportName: string;
  exportTime: string;
  exportScope: string;
  status: 'success' | 'failed';
  operator: string;
}

interface ExportRecordsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  records: ExportRecord[];
}

/**
 * 导出记录侧边栏组件
 * 
 * 显示导出历史记录的右侧滑出式侧边栏。
 * 
 * ## 样式规范
 * - **位置**：右侧固定
 * - **宽度**：400px
 * - **背景**：白色
 * - **阴影**：左侧阴影效果
 * - **动画**：滑入滑出过渡效果
 */
export function ExportRecordsSidebar({
  isOpen,
  onClose,
  records,
}: ExportRecordsSidebarProps) {
  // 处理下载
  const handleDownload = (record: ExportRecord) => {
    console.log('下载导出文件:', record);
    // 实际项目中这里应该触发文件下载
    // 例如：window.open(record.downloadUrl, '_blank');
  };

  return (
    <>
      {/* 背景遮罩 */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[rgba(0,0,0,0)] bg-opacity-30 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* 侧边栏 */}
      <div
        className={`fixed top-0 right-0 h-full w-[400px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">导出记录</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* 记录列表 */}
        <div className="overflow-y-auto h-[calc(100%-73px)]">
          {records.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <svg
                className="w-16 h-16 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-sm">暂无导出记录</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="asyncExportItem"
                  style={{
                    backgroundColor: '#fff',
                    border: '1px solid #f0f0f0',
                    borderRadius: '8px',
                    padding: '12px',
                    marginBottom: '12px'
                  }}
                >
                  {/* 基本信息 */}
                  <div className="basicInfo" style={{ 
                    display: 'flex', 
                    alignItems: 'flex-start', 
                    justifyContent: 'space-between',
                    marginBottom: '12px'
                  }}>
                    {/* 左侧基本信息 */}
                    <div className="leftBasicInfo" style={{ 
                      display: 'flex', 
                      alignItems: 'flex-start',
                      gap: '8px',
                      flex: 1
                    }}>
                      {/* 文件类型图标 */}
                      <img 
                        className="fileTypeImg"
                        src="https://img.renlijia.com/202406/RLJ7Fn87hN5Oc0dun1Ij3dYQAy-60-72.png"
                        alt="excel"
                        style={{ 
                          width: '20px', 
                          height: '24px',
                          flexShrink: 0
                        }} 
                      />
                      
                      {/* 文件名和操作人 */}
                      <div className="nameAndOperator" style={{ flex: 1 }}>
                        <div className="fileName" style={{ 
                          fontSize: '14px',
                          color: '#333',
                          lineHeight: '22px',
                          marginBottom: '4px'
                        }}>
                          {record.reportName}
                        </div>
                        <div className="fileOperator" style={{ 
                          fontSize: '12px',
                          color: '#8C8C8C',
                          lineHeight: '20px'
                        }}>
                          操作人：{record.operator}
                        </div>
                      </div>
                    </div>
                    
                    {/* 右侧时间 */}
                    <div className="rightBasicInfo" style={{ 
                      fontSize: '12px',
                      color: '#8C8C8C',
                      lineHeight: '22px',
                      whiteSpace: 'nowrap',
                      marginLeft: '8px'
                    }}>
                      {record.exportTime}
                    </div>
                  </div>

                  {/* 底部状态和下载 */}
                  <div className="bottomStatusAndDownload" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between'
                  }}>
                    {/* 左侧状态 */}
                    <div className="asyncExportItemStatus" style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px',
                      color: record.status === 'success' ? '#52C41A' : '#FF4D4F'
                    }}>
                      {record.status === 'success' ? (
                        <CheckCircle className="icon-font" style={{ 
                          width: '16px', 
                          height: '16px'
                        }} />
                      ) : (
                        <XCircle className="icon-font" style={{ 
                          width: '16px', 
                          height: '16px'
                        }} />
                      )}
                      <span className="statusText" style={{ 
                        fontSize: '12px'
                      }}>
                        {record.status === 'success' ? '生成成功' : '生成失败'}
                      </span>
                    </div>

                    {/* 右侧下载 */}
                    {record.status === 'success' && (
                      <div className="asyncExportDownload">
                        <div 
                          className="downloadWrapper"
                          onClick={() => handleDownload(record)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: '#1890FF',
                            fontSize: '12px',
                            cursor: 'pointer',
                            padding: '4px 8px'
                          }}
                        >
                          <Download className="icon-font" style={{ width: '14px', height: '14px' }} />
                          下载
                        </div>
                      </div>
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