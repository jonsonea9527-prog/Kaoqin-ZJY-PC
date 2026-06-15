import { X, FileText, Download } from 'lucide-react';
import { LoadingSpinner } from '../ui/loading-spinner';
import successCheckIcon from 'figma:asset/112810eac93988d933f916e937468490db831cfa.png';

export interface ExportRecord {
  id: number;
  tableName: string;
  createTime: string;
  dateRange: string;
  personnel: string;
  exportStatus: 'exporting' | 'success';
  estimatedTime?: number;
  supportDingTalk: boolean;
}

interface ExportRecordsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  exportRecords: ExportRecord[];
  setExportRecords: (records: ExportRecord[] | ((prev: ExportRecord[]) => ExportRecord[])) => void;
}

export function ExportRecordsDrawer({ isOpen, onClose, exportRecords, setExportRecords }: ExportRecordsDrawerProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* 透明遮罩层 */}
      <div 
        className="fixed inset-0 bg-transparent z-40"
        onClick={onClose}
      />
      
      {/* 侧边栏内容 - 标准侧边栏样式 */}
      <div 
        className="fixed right-0 top-[65px] bottom-0 bg-white z-50 flex flex-col"
        style={{ 
          width: '600px',
          boxShadow: '-2px 0 8px 0 rgba(0, 0, 0, 0.15)'
        }}
      >
        {/* 标题栏 - 高度56px，左右padding 24px */}
        <div 
          className="flex items-center justify-between"
          style={{ 
            height: '56px',
            paddingLeft: '24px',
            paddingRight: '24px',
            borderBottom: '1px solid #E5E6EB'
          }}
        >
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1D2129', lineHeight: '24px' }}>导出记录</h3>
          <button
            onClick={onClose}
            className="transition-colors"
            style={{ color: '#86909C' }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#4E5969'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#86909C'}
          >
            <X style={{ width: '16px', height: '16px' }} />
          </button>
        </div>

        {/* 内容区域 - 导出记录列表 */}
        <div 
          className="flex-1 overflow-y-auto"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#C9CDD4 #F7F8FA',
            backgroundColor: '#FFFFFF'
          }}
        >
          {exportRecords.map((record, index) => (
            <div 
              key={record.id} 
              style={{ 
                paddingLeft: '24px',
                paddingRight: '24px',
                paddingTop: '20px',
                paddingBottom: '20px',
                borderBottom: index < exportRecords.length - 1 ? '1px solid #E5E6EB' : 'none'
              }}
            >
              {/* 标题行 */}
              <div className="flex items-center justify-between" style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '16px', fontWeight: 'normal', color: '#1D2129', lineHeight: '24px' }}>
                  {record.tableName}
                </div>
                <div style={{ fontSize: '14px', color: '#C9CDD4', lineHeight: '22px' }}>
                  {record.createTime}
                </div>
              </div>
              
              {/* 日期范围 */}
              <div style={{ fontSize: '14px', color: '#86909C', lineHeight: '22px', marginBottom: '6px' }}>
                日期范围：{record.dateRange}
              </div>
              
              {/* 人员范围 */}
              <div style={{ fontSize: '14px', color: '#86909C', lineHeight: '22px', marginBottom: '16px' }}>
                人员范围：{record.personnel}
              </div>
              
              {/* 底部区域 */}
              <div className="flex items-center justify-between">
                {/* 状态 */}
                <div className="flex items-center" style={{ gap: '6px' }}>
                  {record.exportStatus === 'exporting' ? (
                    <>
                      <LoadingSpinner size={16} />
                      <span style={{ fontSize: '14px', color: '#0089FF', lineHeight: '22px' }}>
                        导出中，预计{record.estimatedTime}分钟完成
                      </span>
                    </>
                  ) : (
                    <>
                      <img src={successCheckIcon} alt="成功" style={{ width: '16px', height: '16px' }} />
                      <span style={{ fontSize: '14px', color: '#00B42A', lineHeight: '22px' }}>导出成功</span>
                    </>
                  )}
                </div>
                
                {/* 下载按钮组 */}
                <div className="flex items-center" style={{ gap: '16px' }}>
                  {/* 在钉钉表格中打开按钮 */}
                  <div className="relative group">
                    <button
                      className="flex items-center transition-colors"
                      style={{
                        gap: '4px',
                        fontSize: '14px',
                        lineHeight: '22px',
                        color: record.supportDingTalk ? '#0089FF' : '#007FFF7A',
                        cursor: record.supportDingTalk ? 'pointer' : 'not-allowed'
                      }}
                      disabled={!record.supportDingTalk}
                      onClick={() => {
                        if (record.supportDingTalk) {
                          window.open('https://alidocs.dingtalk.com/i/nodes/r1R7q3QmWeNaEy0DCzEnMwNxVxkXOEP2?utm_scene=person_space&iframeQuery=sheet_range%3Ds1_0_0_1_49', '_blank');
                        }
                      }}
                    >
                      <FileText style={{ width: '14px', height: '14px' }} />
                      <span>在钉钉表格中打开</span>
                    </button>
                    {!record.supportDingTalk && (
                      <div 
                        className="absolute bottom-full left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"
                        style={{
                          marginBottom: '8px',
                          paddingLeft: '8px',
                          paddingRight: '8px',
                          paddingTop: '4px',
                          paddingBottom: '4px',
                          backgroundColor: '#1D2129',
                          color: '#FFFFFF',
                          fontSize: '12px',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        暂不支持在钉钉表格打开
                      </div>
                    )}
                  </div>
                  
                  {/* 下载按钮 */}
                  <div className="relative group">
                    <button 
                      className="flex items-center transition-colors hover:opacity-80"
                      style={{
                        gap: '4px',
                        fontSize: '14px',
                        lineHeight: '22px',
                        color: '#0089FF'
                      }}
                      onClick={() => {
                        // 触发下载
                        const csvContent = [
                          ['报表名称', '日期范围', '人员范围', '导出时间', '状态'],
                          [record.tableName, record.dateRange, record.personnel, record.createTime, '导出成功']
                        ].map(row => row.join(',')).join('\n');
                        
                        const BOM = '\uFEFF';
                        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
                        
                        const link = document.createElement('a');
                        const url = URL.createObjectURL(blob);
                        link.setAttribute('href', url);
                        link.setAttribute('download', `${record.tableName}_${record.createTime.replace(/[:：\s]/g, '_')}.csv`);
                        link.style.visibility = 'hidden';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        URL.revokeObjectURL(url);
                      }}
                    >
                      <Download style={{ width: '14px', height: '14px' }} />
                      <span>下载</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}