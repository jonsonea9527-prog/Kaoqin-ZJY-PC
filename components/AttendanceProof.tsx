import { ChevronDown, X, Download, FileText } from 'lucide-react';
import { useState } from 'react';
import { PersonSelectorModal, SelectedPerson } from './schedule-enhanced/PersonSelectorModal';
import { format } from 'date-fns';
import exampleImage from 'figma:asset/b3a39231b28dc2ad79184810534b7ef3088babf6.png';
import successCheckIcon from 'figma:asset/112810eac93988d933f916e937468490db831cfa.png';
import { LoadingSpinner } from './ui/loading-spinner';
import { toast } from "sonner";
import { DateRangeSelector } from './shared/DateRangeSelector';

interface ExportRecord {
  id: string;
  tableName: string;
  createTime: string;
  dateRange: string;
  personnel: string;
  exportStatus: 'success' | 'exporting' | 'failed';
  supportDingTalk: boolean;
  estimatedTime?: number;
}

export function AttendanceProof() {
  const [dateRange, setDateRange] = useState<{ from: Date; to?: Date }>({
    from: new Date(2025, 11, 1), // 2025-12-01
    to: new Date(2025, 11, 3),   // 2025-12-03
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedPersonnel, setSelectedPersonnel] = useState('未设置');
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [selectedResignedPersons, setSelectedResignedPersons] = useState<SelectedPerson[]>([]);
  const [showPersonnelDropdown, setShowPersonnelDropdown] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [showExportRecordDialog, setShowExportRecordDialog] = useState(false);

  // 导出记录数据
  const [exportRecords, setExportRecords] = useState<ExportRecord[]>([
    {
      id: '1',
      tableName: '年度汇总',
      createTime: '2025-11-28 14:30',
      dateRange: '2024-11-28 至 2025-11-27',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: false
    },
    {
      id: '2',
      tableName: '加班报表',
      createTime: '2025-11-27 10:15',
      dateRange: '2025-11-01 至 2025-11-27',
      personnel: '研发部',
      exportStatus: 'success',
      supportDingTalk: true
    }
  ]);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 固定标题栏 */}
      <div 
        className="bg-white border-b border-gray-200 px-6 flex items-center gap-4 flex-shrink-0 h-[48px]"
      >
        <h1 className="font-bold" style={{ color: '#333333', fontSize: '16px' }}>考勤证明</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto p-6">
        {/* 筛选区域 */}
        <div className="mb-6 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">时间范围</span>
            {/* 日期范围选择器 */}
            <DateRangeSelector
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
              showDatePicker={showDatePicker}
              onShowDatePickerChange={setShowDatePicker}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">离职人员</span>
            <button 
              className="flex items-center justify-between px-2 border border-gray-300 rounded text-sm hover:border-blue-500 transition-colors bg-white"
              style={{ width: '120px', height: '32px' }}
              onClick={() => setShowPersonSelector(true)}
            >
              {selectedResignedPersons.length > 0 ? (
                <div 
                  className="flex items-center rounded"
                  style={{ 
                    backgroundColor: '#EEEFF0', 
                    padding: '0 8px',
                    fontSize: '12px',
                    height: '24px',
                    lineHeight: '24px',
                    gap: '4px',
                    maxWidth: 'calc(100% - 20px)',
                    overflow: 'hidden'
                  }}
                >
                  <svg className="flex-shrink-0" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="12" height="12">
                    <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
                  </svg>
                  <span className="truncate" style={{ color: '#333333' }}>
                    {selectedResignedPersons[0].name}
                  </span>
                </div>
              ) : (
                <span className="text-gray-400">未设置</span>
              )}
              <ChevronDown className="w-4 h-4 text-gray-400 ml-auto flex-shrink-0" />
            </button>
          </div>

          <div className="ml-auto flex gap-3">
            <button 
              className={`px-4 py-1.5 border rounded text-sm transition-colors ${
                selectedResignedPersons.length > 0 
                  ? 'bg-[#0089FF] border-[#0089FF] text-white hover:bg-[#007add] cursor-pointer' 
                  : 'bg-gray-50 border-gray-300 text-gray-400 cursor-not-allowed'
              }`}
              disabled={selectedResignedPersons.length === 0}
              onClick={() => {
                if (selectedResignedPersons.length > 0) {
                  // 生成当前时间字符串
                  const now = new Date();
                  const createTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                  
                  const tableName = '离职人员考勤证明';
                  const dateRangeText = `${format(dateRange.from, 'yyyy-MM-dd')} 至 ${dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : ''}`;
                  const personnelText = selectedResignedPersons[0].name;
                  
                  // 创建新的导出记录（导出中状态）
                  const newRecord: ExportRecord = {
                    id: Date.now().toString(),
                    tableName,
                    createTime,
                    dateRange: dateRangeText,
                    personnel: personnelText,
                    exportStatus: 'exporting',
                    estimatedTime: 3, // 预计3分钟
                    supportDingTalk: false
                  };
                  
                  // 添加新记录到列表顶部
                  setExportRecords(prev => [newRecord, ...prev]);
                  
                  // 打开导出记录侧边栏
                  setShowExportRecordDialog(true);
                  
                  // 3秒后自动更新状态为导出成功并触发下载
                  setTimeout(() => {
                    setExportRecords(prev => prev.map(record => 
                      record.id === newRecord.id 
                        ? { ...record, exportStatus: 'success' as const, estimatedTime: undefined }
                        : record
                    ));
                    
                    // 触发文件下载
                    const csvContent = [
                      ['报表名称', '日期范围', '人员范围', '导出时间', '状态'],
                      [tableName, dateRangeText, personnelText, createTime, '导出成功']
                    ].map(row => row.join(',')).join('\n');
                    
                    const BOM = '\uFEFF';
                    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
                    
                    const link = document.createElement('a');
                    const url = URL.createObjectURL(blob);
                    link.setAttribute('href', url);
                    link.setAttribute('download', `${tableName}_${createTime.replace(/[:：\s]/g, '_')}.csv`);
                    link.style.visibility = 'hidden';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                    
                    toast.success('导出成功');
                  }, 3000);
                }
              }}
            >
              导出证明
            </button>
            <button 
              className="h-8 bg-white text-black hover:text-blue-500 px-4 rounded-[5px] flex items-center gap-2 border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer"
              style={{ fontSize: "12px" }}
              onClick={() => setShowExportRecordDialog(true)}
            >
              导出记录
            </button>
          </div>
        </div>

        {/* 导出说明 */}
        <div className="mb-6">
          <h3 className="text-sm mb-3">导出说明</h3>
          <div className="text-sm mb-2" style={{ color: '#7A8288' }}>
            1.考勤管理员可以导出已覆盖周期内所有员工的考勤记录
          </div>
          <div className="text-sm" style={{ color: '#7A8288' }}>
            2.最多导出时间周期最长为12个月
          </div>
        </div>

        {/* 温馨提示 */}
        <div className="mb-6">
          <h3 className="text-sm mb-3">温馨提示</h3>
          <div className="text-sm" style={{ color: '#7A8288' }}>
            根据相关法律法规规定，在确定劳动关系、劳动者主张加班费等情况下，用人单位承担考勤记录的举证责任，用人单位拒不提供的，由用人单位承担不利后果。
          </div>
        </div>

        {/* 查看示例 */}
        <div className="relative inline-block">
          <button 
            className="text-sm text-blue-600 hover:underline"
            onMouseEnter={() => setShowExample(true)}
            onMouseLeave={() => setShowExample(false)}
          >
            查看示例
          </button>
          {showExample && (
            <div 
              className="absolute left-0 top-full mt-2 z-50"
              onMouseEnter={() => setShowExample(true)}
              onMouseLeave={() => setShowExample(false)}
            >
              <img 
                src={exampleImage} 
                alt="考勤证明示例" 
                className="max-w-[900px] w-auto h-auto"
              />
            </div>
          )}
        </div>
      </div>

      {/* 导出记录侧边栏 */}
      {showExportRecordDialog && (
        <>
          {/* 透明遮罩层 */}
          <div 
            className="fixed inset-0 bg-transparent z-40"
            onClick={() => setShowExportRecordDialog(false)}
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
                onClick={() => setShowExportRecordDialog(false)}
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
                          color: '#0189FF'
                        }}
                        onClick={() => {
                          // 创建Excel内容（使用CSV格式，Excel可以打开）
                          const csvContent = [
                            ['报表名称', '日期范围', '人员范围', '导出时间', '状态'],
                            [record.tableName, record.dateRange, record.personnel, record.createTime, '导出成功']
                          ].map(row => row.join(',')).join('\n');
                          
                          // 添加BOM以支持中文
                          const BOM = '\uFEFF';
                          const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
                          
                          // 创建下载链接
                          const link = document.createElement('a');
                          const url = URL.createObjectURL(blob);
                          link.setAttribute('href', url);
                          link.setAttribute('download', `${record.tableName}_${record.createTime.replace(/[:：\s]/g, '_')}.csv`);
                          link.style.visibility = 'hidden';
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                          URL.revokeObjectURL(url);
                          
                          toast.success('文件下载成功');
                        }}
                      >
                        <Download style={{ width: '14px', height: '14px' }} />
                        <span>下载</span>
                      </button>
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
                        将报表下载至本地
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        </>
      )}
      <PersonSelectorModal
        isOpen={showPersonSelector}
        onClose={() => setShowPersonSelector(false)}
        selectedPersons={selectedResignedPersons}
        onConfirm={(persons) => {
          setSelectedResignedPersons(persons);
          setShowPersonSelector(false);
        }}
        multiple={false}
        title="选择已离职人员"
      />
    </div>
  );
}