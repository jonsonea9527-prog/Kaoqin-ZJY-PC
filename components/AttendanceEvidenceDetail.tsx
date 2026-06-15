import React from 'react';
import { useState, useRef, useEffect } from 'react';
import { Pagination } from './schedule-enhanced/shared/Pagination';
import { Calendar } from 'lucide-react';
import emptyStateImage from '/assets/empty-state-box.png';
import { InfoTooltip } from './vacation/shared/InfoTooltip';
import { AttendanceExportRecordsSidebar, AttendanceExportRecord } from './AttendanceExportRecordsSidebar';
import { AttendanceEvidenceCard } from './AttendanceEvidenceCard';

interface AttendanceEvidenceDetailProps {
  employeeName: string;
  employeeAvatar: string;
  employeeDepartment: string;
  onBack: () => void;
  onBackToMain: () => void;
}

interface EvidenceRow {
  id: string;
  month: string;
  name: string;
  sendStatus: string;
  viewStatus: string;
  confirmStatus: string;
  createdDate: string; // 确认单生成日期，用于计算存证保留天数
}

export function AttendanceEvidenceDetail({ employeeName, employeeAvatar, employeeDepartment, onBack, onBackToMain }: AttendanceEvidenceDetailProps) {
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [startYear, setStartYear] = useState(2025);
  const [endYear, setEndYear] = useState(2026);
  const monthPickerRef = useRef<HTMLDivElement>(null);

  // 月份范围选择
  const [selectedStartMonth, setSelectedStartMonth] = useState<{ year: number, month: number } | null>(null);
  const [selectedEndMonth, setSelectedEndMonth] = useState<{ year: number, month: number } | null>(null);

  // 发送状态筛选
  const [showSendStatus, setShowSendStatus] = useState(false);
  const [selectedSendStatus, setSelectedSendStatus] = useState<string | null>(null);
  const sendStatusRef = useRef<HTMLDivElement>(null);

  // 查看状态筛选
  const [showViewStatus, setShowViewStatus] = useState(false);
  const [selectedViewStatus, setSelectedViewStatus] = useState<string | null>(null);
  const viewStatusRef = useRef<HTMLDivElement>(null);

  // 确认状态筛选
  const [showConfirmStatus, setShowConfirmStatus] = useState(false);
  const [selectedConfirmStatus, setSelectedConfirmStatus] = useState<string | null>(null);
  const confirmStatusRef = useRef<HTMLDivElement>(null);

  // 分页
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // 批量下载确认弹窗
  const [showBatchDownloadModal, setShowBatchDownloadModal] = useState(false);

  // 查看存证侧边栏
  const [isViewSidebarOpen, setIsViewSidebarOpen] = useState(false);
  const [viewingRow, setViewingRow] = useState<EvidenceRow | null>(null);

  // 导出记录侧边栏
  const [isExportSidebarOpen, setIsExportSidebarOpen] = useState(false);
  const [exportRecords, setExportRecords] = useState<AttendanceExportRecord[]>([
    {
      id: 'mock-1',
      fileName: '赵佳宇的考勤存证.zip',
      fileType: 'zip',
      operator: '赵佳宇',
      exportTime: '2026-02-10 18:16:23',
      status: 'success',
    },
    {
      id: 'mock-2',
      fileName: '赵佳宇的考勤存证.zip',
      fileType: 'zip',
      operator: '赵佳宇',
      exportTime: '2026-02-10 18:10:34',
      status: 'success',
    },
    {
      id: 'mock-3',
      fileName: '员工-2025年10月-2025年10月示例考勤确认单...',
      fileType: 'xlsx',
      operator: '赵佳宇',
      exportTime: '2026-02-10 18:09:16',
      status: 'success',
    },
    {
      id: 'mock-4',
      fileName: '2025年11月测测测.xlsx',
      fileType: 'xlsx',
      operator: '赵佳宇',
      exportTime: '2025-12-19 17:29:00',
      status: 'success',
    },
    {
      id: 'mock-5',
      fileName: '2025年11月考勤确认单.xlsx',
      fileType: 'xlsx',
      operator: '赵佳宇',
      exportTime: '2025-12-19 17:13:39',
      status: 'success',
    },
  ]);

  // 表格数据
  const allData: EvidenceRow[] = [
    { id: '1', month: '2025年11月', name: '2025年11月考勤确认单', sendStatus: '已发送', viewStatus: '已查看', confirmStatus: '已确认', createdDate: '2025-11-12' },
    { id: '2', month: '2025年10月', name: '2025年10月考勤确认单', sendStatus: '未发送', viewStatus: '未查看', confirmStatus: '未确认', createdDate: '2025-10-08' },
    { id: '3', month: '2025年09月', name: '2025年09月考勤确认单', sendStatus: '未发送', viewStatus: '未查看', confirmStatus: '未确认', createdDate: '2025-09-05' },
    { id: '4', month: '2025年08月', name: '2025年08月考勤确认单', sendStatus: '未发送', viewStatus: '未查看', confirmStatus: '未确认', createdDate: '2025-08-06' },
    { id: '5', month: '2025年08月', name: '2025年08月考勤确认单', sendStatus: '未发送', viewStatus: '未查看', confirmStatus: '未确认', createdDate: '2025-08-10' },
    { id: '6', month: '2025年08月', name: '2025年08月考勤确认单', sendStatus: '已发送', viewStatus: '未查看', confirmStatus: '未确认', createdDate: '2025-08-15' },
    { id: '7', month: '2025年08月', name: '2025年08月考勤确认单', sendStatus: '未发送', viewStatus: '未查看', confirmStatus: '未确认', createdDate: '2025-08-20' },
    { id: '8', month: '2025年07月', name: '2025年07月考勤确认单', sendStatus: '已发送', viewStatus: '已查看', confirmStatus: '未确认', createdDate: '2025-07-10' },
    { id: '9', month: '2025年07月', name: '2025年07月考勤确认单', sendStatus: '已发送', viewStatus: '已查看', confirmStatus: '已确认', createdDate: '2025-07-15' },
    { id: '10', month: '2025年06月', name: '2025年06月考勤确认单', sendStatus: '已撤回', viewStatus: '未查看', confirmStatus: '未确认', createdDate: '2025-06-08' },
    { id: '11', month: '2025年05月', name: '2025年05月考勤确认单', sendStatus: '未发送', viewStatus: '未查看', confirmStatus: '未确认', createdDate: '2025-05-10' },
  ];

  // 月份选择处理函数
  const handleMonthClick = (year: number, month: number) => {
    if (!selectedStartMonth) {
      setSelectedStartMonth({ year, month });
      setSelectedEndMonth(null);
    } else if (!selectedEndMonth) {
      const clickedDate = year * 12 + month;
      const startDate = selectedStartMonth.year * 12 + selectedStartMonth.month;
      if (clickedDate < startDate) {
        setSelectedEndMonth(selectedStartMonth);
        setSelectedStartMonth({ year, month });
      } else if (clickedDate === startDate) {
        setSelectedStartMonth(null);
        setSelectedEndMonth(null);
      } else {
        setSelectedEndMonth({ year, month });
      }
    } else {
      setSelectedStartMonth({ year, month });
      setSelectedEndMonth(null);
    }
  };

  const isMonthInRange = (year: number, month: number) => {
    if (!selectedStartMonth) return false;
    const currentDate = year * 12 + month;
    const startDate = selectedStartMonth.year * 12 + selectedStartMonth.month;
    if (!selectedEndMonth) return currentDate === startDate;
    const endDate = selectedEndMonth.year * 12 + selectedEndMonth.month;
    return currentDate >= startDate && currentDate <= endDate;
  };

  const isStartOrEndMonth = (year: number, month: number) => {
    if (!selectedStartMonth) return false;
    const currentDate = year * 12 + month;
    const startDate = selectedStartMonth.year * 12 + selectedStartMonth.month;
    if (currentDate === startDate) return true;
    if (selectedEndMonth) {
      const endDate = selectedEndMonth.year * 12 + selectedEndMonth.month;
      return currentDate === endDate;
    }
    return false;
  };

  const resetAllFilters = () => {
    setSelectedStartMonth(null);
    setSelectedEndMonth(null);
    setSelectedSendStatus(null);
    setSelectedViewStatus(null);
    setSelectedConfirmStatus(null);
    setCurrentPage(1);
  };

  // 筛选数据
  const filteredData = allData.filter(row => {
    if (selectedSendStatus && row.sendStatus !== selectedSendStatus) return false;
    if (selectedViewStatus && row.viewStatus !== selectedViewStatus) return false;
    if (selectedConfirmStatus && row.confirmStatus !== selectedConfirmStatus) return false;
    return true;
  });

  const totalRecords = filteredData.length;
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const hasFilters = (selectedStartMonth && selectedEndMonth) || selectedSendStatus || selectedViewStatus || selectedConfirmStatus;

  // 判断某行是否可下载：发送状态=已发送、查看状态=已查看、确认状态=确认
  const isRowDownloadable = (row: EvidenceRow) =>
    row.sendStatus === '已发送' && row.viewStatus === '已查看' && row.confirmStatus === '已确认';

  // 筛选结果中可下载的数量
  const downloadableCount = filteredData.filter(isRowDownloadable).length;
  const nonDownloadableCount = filteredData.length - downloadableCount;
  const hasBatchDownload = downloadableCount > 0;

  // 批量下载确认后执行
  const handleBatchDownloadConfirm = () => {
    setShowBatchDownloadModal(false);
    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const newRecord: AttendanceExportRecord = {
      id: `export-${Date.now()}`,
      fileName: `${employeeName}的考勤存证.zip`,
      fileType: 'zip',
      operator: employeeName,
      exportTime: timeString,
      status: 'success',
    };
    setExportRecords([newRecord, ...exportRecords]);
    setIsExportSidebarOpen(true);
  };

  // 单行下载：生成该行导出记录并打开侧边栏
  const handleSingleDownload = (row: EvidenceRow) => {
    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const newRecord: AttendanceExportRecord = {
      id: `export-${Date.now()}`,
      fileName: `${row.name}.xlsx`,
      fileType: 'xlsx',
      operator: employeeName,
      exportTime: timeString,
      status: 'success',
    };
    setExportRecords([newRecord, ...exportRecords]);
    setIsExportSidebarOpen(true);
  };

  // 点击外部关闭选择器
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (monthPickerRef.current && !monthPickerRef.current.contains(event.target as Node)) {
        setShowMonthPicker(false);
      }
      if (sendStatusRef.current && !sendStatusRef.current.contains(event.target as Node)) {
        setShowSendStatus(false);
      }
      if (viewStatusRef.current && !viewStatusRef.current.contains(event.target as Node)) {
        setShowViewStatus(false);
      }
      if (confirmStatusRef.current && !confirmStatusRef.current.contains(event.target as Node)) {
        setShowConfirmStatus(false);
      }
    };

    if (showMonthPicker || showSendStatus || showViewStatus || showConfirmStatus) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMonthPicker, showSendStatus, showViewStatus, showConfirmStatus]);

  // 渲染下拉箭头SVG
  const DropdownArrow = () => (
    <svg viewBox="64 64 896 896" width="1em" height="1em" fill="currentColor" style={{ width: '12px', height: '12px' }}>
      <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path>
    </svg>
  );

  // 渲染勾选SVG
  const CheckIcon = () => (
    <svg viewBox="64 64 896 896" width="1em" height="1em" fill="#1890FF" style={{ width: '12px', height: '12px' }}>
      <path d="M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 00-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z"></path>
    </svg>
  );

  // 状态下拉选择器组件
  const StatusDropdown = ({
    label,
    options,
    selectedValue,
    onSelect,
    isOpen,
    onToggle,
    dropdownRef,
  }: {
    label: string;
    options: string[];
    selectedValue: string | null;
    onSelect: (v: string) => void;
    isOpen: boolean;
    onToggle: () => void;
    dropdownRef: React.RefObject<HTMLDivElement | null>;
  }) => (
    <div ref={dropdownRef} className="relative inline-block">
      <button
        className="h-[32px] bg-white border border-[#d9d9d9] flex items-center gap-2 cursor-pointer transition-all hover:border-[#0089FF] hover:text-[#0089FF]"
        style={{ padding: '0 15px', borderRadius: '5px', fontSize: '14px', color: '#333' }}
        onClick={onToggle}
      >
        <span>{label}</span>
        <DropdownArrow />
      </button>

      {isOpen && (
        <div
          className="absolute left-0 bg-white border border-[#f0f0f0] z-[1000]"
          style={{ top: '36px', borderRadius: '4px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)', minWidth: '120px' }}
        >
          {/* 箭头 */}
          <div
            className="absolute bg-white border-l border-t border-[#f0f0f0]"
            style={{ top: '-6px', left: '16px', width: '10px', height: '10px', transform: 'rotate(45deg)' }}
          />
          <div style={{ padding: '4px 0' }}>
            {options.map(status => (
              <div
                key={status}
                className={`flex items-center justify-between cursor-pointer transition-colors ${
                  selectedValue === status ? 'bg-[#E6F7FF]' : 'hover:bg-[#f5f5f5]'
                }`}
                style={{ padding: '8px 16px' }}
                onClick={() => onSelect(status)}
              >
                <span
                  className="select-none"
                  style={{ fontSize: '14px', color: selectedValue === status ? '#1890FF' : '#333' }}
                >
                  {status}
                </span>
                {selectedValue === status && <CheckIcon />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // 渲染月份面板
  const renderMonthPanel = (year: number, showLeftNav: boolean, showRightNav: boolean) => {
    // 判断某月份是否是起始月
    const isStart = (y: number, m: number) =>
      !!selectedStartMonth && y === selectedStartMonth.year && m === selectedStartMonth.month;
    // 判断某月份是否是结束月
    const isEnd = (y: number, m: number) =>
      !!selectedEndMonth && y === selectedEndMonth.year && m === selectedEndMonth.month;
    // 是否存在真正的范围（起止不同月）
    const hasRange = !!selectedStartMonth && !!selectedEndMonth &&
      (selectedStartMonth.year !== selectedEndMonth.year || selectedStartMonth.month !== selectedEndMonth.month);

    return (
      <div className="flex flex-col" style={{ width: '280px', height: '306px' }}>
        {/* 年份导航头部 */}
        <div
          className="flex items-center justify-between border-b border-[#f0f0f0] flex-shrink-0"
          style={{ height: '56px', padding: '0 20px' }}
        >
          {showLeftNav ? (
            <button
              onClick={() => setStartYear(startYear - 1)}
              className="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer text-[#666]"
            >
              <span style={{ display: 'inline-block', width: '7px', height: '7px', borderLeft: '2px solid currentColor', borderBottom: '2px solid currentColor', transform: 'rotate(45deg)', marginLeft: '2px' }} />
              <span style={{ display: 'inline-block', width: '7px', height: '7px', borderLeft: '2px solid currentColor', borderBottom: '2px solid currentColor', transform: 'rotate(45deg)', marginLeft: '-3px' }} />
            </button>
          ) : (
            <div className="w-6" />
          )}
          <span style={{ fontSize: '14px', color: '#333', fontWeight: 500 }}>{year}年</span>
          {showRightNav ? (
            <button
              onClick={() => setEndYear(endYear + 1)}
              className="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer text-[#666]"
            >
              <span style={{ display: 'inline-block', width: '7px', height: '7px', borderRight: '2px solid currentColor', borderTop: '2px solid currentColor', transform: 'rotate(45deg)', marginRight: '-3px' }} />
              <span style={{ display: 'inline-block', width: '7px', height: '7px', borderRight: '2px solid currentColor', borderTop: '2px solid currentColor', transform: 'rotate(45deg)', marginRight: '2px' }} />
            </button>
          ) : (
            <div className="w-6" />
          )}
        </div>
        {/* 月份网格 - 填满剩余高度250px，4行均分 */}
        <div className="flex-1 flex flex-col justify-around" style={{ padding: '16px 20px' }}>
          {[0, 1, 2, 3].map(row => (
            <div key={row} className="flex" style={{ height: '24px' }}>
              {[1, 2, 3].map(col => {
                const month = row * 3 + col;
                const inRange = isMonthInRange(year, month);
                const isStartMonth = isStart(year, month);
                const isEndMonth = isEnd(year, month);
                const isStartEnd = isStartMonth || isEndMonth;

                // 范围背景：同行内无间隔连通
                let rangeBg = 'transparent';
                let rangeBorderRadius = '0';
                if (hasRange && inRange && !isStartEnd) {
                  rangeBg = '#E6F7FF';
                }
                if (hasRange && isStartMonth) {
                  rangeBg = '#E6F7FF';
                  rangeBorderRadius = '4px 0 0 4px';
                }
                if (hasRange && isEndMonth) {
                  rangeBg = '#E6F7FF';
                  rangeBorderRadius = '0 4px 4px 0';
                }

                return (
                  <div
                    key={col}
                    className="flex-1 flex items-center justify-center relative"
                    style={{
                      height: '24px',
                      backgroundColor: rangeBg,
                      borderRadius: rangeBorderRadius,
                    }}
                  >
                    <div
                      onClick={() => handleMonthClick(year, month)}
                      className={`cursor-pointer flex items-center justify-center select-none transition-colors ${
                        !isStartEnd && !inRange ? 'hover:bg-[#f0f0f0]' : ''
                      }`}
                      style={{
                        width: '60px',
                        height: '24px',
                        borderRadius: isStartEnd ? '4px' : '4px',
                        fontSize: '14px',
                        color: isStartEnd ? '#fff' : '#333',
                        backgroundColor: isStartEnd ? '#1890FF' : 'transparent',
                        position: 'relative',
                        zIndex: 1,
                      }}
                    >
                      {month}月
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{ minWidth: '820px' }} className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一：高度48px，px-6，16px bold #333 */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤确认</h1>
      </div>

      {/* 面包屑导航 - 统一风格，纯CSS hover */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
        <div className="flex items-center gap-2" style={{ fontSize: '14px' }}>
          <span
            className="cursor-pointer transition-colors text-[#333] hover:text-[#0089FF]"
            onClick={onBackToMain}
          >
            考勤确认
          </span>
          <span style={{ color: '#d9d9d9' }}>{'>'}</span>
          <span
            className="cursor-pointer transition-colors text-[#333] hover:text-[#0089FF]"
            onClick={onBack}
          >
            考勤存证
          </span>
          <span style={{ color: '#d9d9d9' }}>{'>'}</span>
          <span style={{ color: '#333' }}>{employeeName}的存证</span>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto bg-white">
        {/* 用户信息卡片 */}
        <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '20px' }}>
          <div className="flex items-start gap-3" style={{ marginBottom: '20px' }}>
            <img
              src={employeeAvatar}
              alt="头像"
              style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '2px' }}
            />
            <div className="flex flex-col" style={{ gap: '4px' }}>
              <span style={{ fontSize: '14px', color: '#333', fontWeight: 500 }}>{employeeName}</span>
              <span style={{ fontSize: '14px', color: '#999' }}>{employeeDepartment}/</span>
            </div>
          </div>

          {/* 筛选栏 */}
          <div className="flex items-start justify-between">
            {/* 左侧筛选按钮组 */}
            <div className="flex items-center gap-3 h-[32px]">
              {/* 考勤月份 */}
              <div ref={monthPickerRef} className="relative inline-block">
                <button
                  className="h-[32px] bg-white border border-[#d9d9d9] flex items-center gap-2 cursor-pointer transition-all hover:border-[#0089FF] hover:text-[#0089FF]"
                  style={{ padding: '0 15px', borderRadius: '5px', fontSize: '14px', color: '#333' }}
                  onClick={() => setShowMonthPicker(!showMonthPicker)}
                >
                  <span>考勤月份</span>
                  <Calendar className="w-[14px] h-[14px]" />
                </button>

                {showMonthPicker && (
                  <div
                    className="absolute left-0 bg-white border border-[#f0f0f0] z-[1000]"
                    style={{ top: '36px', borderRadius: '4px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)', width: '560px', height: '306px' }}
                  >
                    <div
                      className="absolute bg-white border-l border-t border-[#f0f0f0]"
                      style={{ top: '-6px', left: '16px', width: '10px', height: '10px', transform: 'rotate(45deg)' }}
                    />
                    <div className="flex h-full">
                      {renderMonthPanel(startYear, true, false)}
                      <div className="border-l border-[#f0f0f0] h-full">
                        {renderMonthPanel(endYear, false, true)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 发送状态 */}
              <StatusDropdown
                label="发送状态"
                options={['未发送', '已发送', '已撤回']}
                selectedValue={selectedSendStatus}
                onSelect={(v) => { setSelectedSendStatus(v); setShowSendStatus(false); setCurrentPage(1); }}
                isOpen={showSendStatus}
                onToggle={() => setShowSendStatus(!showSendStatus)}
                dropdownRef={sendStatusRef}
              />

              {/* 查看状态 */}
              <StatusDropdown
                label="查看状态"
                options={['未查看', '已查看']}
                selectedValue={selectedViewStatus}
                onSelect={(v) => { setSelectedViewStatus(v); setShowViewStatus(false); setCurrentPage(1); }}
                isOpen={showViewStatus}
                onToggle={() => setShowViewStatus(!showViewStatus)}
                dropdownRef={viewStatusRef}
              />

              {/* 确认状态 */}
              <StatusDropdown
                label="确认状态"
                options={['未确认', '已确认']}
                selectedValue={selectedConfirmStatus}
                onSelect={(v) => { setSelectedConfirmStatus(v); setShowConfirmStatus(false); setCurrentPage(1); }}
                isOpen={showConfirmStatus}
                onToggle={() => setShowConfirmStatus(!showConfirmStatus)}
                dropdownRef={confirmStatusRef}
              />
            </div>

            {/* 右侧批量下载按钮区域 */}
            <div className="flex flex-col items-end">
              {hasBatchDownload ? (
                <button
                  onClick={() => setShowBatchDownloadModal(true)}
                  className="h-[32px] bg-[#0089FF] border-none cursor-pointer hover:bg-[#0077E6] transition-colors"
                  style={{ padding: '0 16px', borderRadius: '5px', fontSize: '14px', color: '#fff' }}
                >
                  批量下载
                </button>
              ) : (
                <>
                  <InfoTooltip content={"当前的考勤确认单均未确认\n暂无可下载的考勤存证"}>
                    <button
                      disabled
                      className="h-[32px] bg-[#f5f5f5] border-none cursor-not-allowed"
                      style={{ padding: '0 16px', borderRadius: '5px', fontSize: '14px', color: 'rgba(0, 0, 0, 0.25)' }}
                    >
                      批量下载
                    </button>
                  </InfoTooltip>
                  <span style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>将按照筛选结果下载存证</span>
                </>
              )}
            </div>
          </div>

          {/* 筛选标签区域 */}
          {hasFilters && (
            <div className="flex items-center gap-2 flex-wrap" style={{ marginTop: '12px' }}>
              <span style={{ fontSize: '14px', color: '#666' }}>
                共筛选出<span style={{ color: '#0089FF' }}>{filteredData.length}</span>条记录
              </span>
              {(selectedStartMonth && selectedEndMonth) && (
                <div
                  className="inline-flex items-center gap-1"
                  style={{
                    height: '22px',
                    padding: '0 8px',
                    backgroundColor: '#F5F5F5',
                    borderRadius: '0',
                    fontSize: '12px',
                    color: '#595959',
                  }}
                >
                  <span>考勤月份：{selectedStartMonth.year}年{String(selectedStartMonth.month).padStart(2, '0')}月-{selectedEndMonth.year}年{String(selectedEndMonth.month).padStart(2, '0')}月</span>
                  <button
                    onClick={() => { setSelectedStartMonth(null); setSelectedEndMonth(null); setCurrentPage(1); }}
                    className="bg-transparent border-none cursor-pointer flex items-center p-0 text-[#999] hover:text-[#666] transition-colors"
                    style={{ fontSize: '14px', lineHeight: '1' }}
                  >
                    ×
                  </button>
                </div>
              )}
              {selectedSendStatus && (
                <div
                  className="inline-flex items-center gap-1"
                  style={{
                    height: '22px',
                    padding: '0 8px',
                    backgroundColor: '#F5F5F5',
                    borderRadius: '0',
                    fontSize: '12px',
                    color: '#595959',
                  }}
                >
                  <span>发送状态：{selectedSendStatus}</span>
                  <button
                    onClick={() => { setSelectedSendStatus(null); setCurrentPage(1); }}
                    className="bg-transparent border-none cursor-pointer flex items-center p-0 text-[#999] hover:text-[#666] transition-colors"
                    style={{ fontSize: '14px', lineHeight: '1' }}
                  >
                    ×
                  </button>
                </div>
              )}
              {selectedViewStatus && (
                <div
                  className="inline-flex items-center gap-1"
                  style={{
                    height: '22px',
                    padding: '0 8px',
                    backgroundColor: '#F5F5F5',
                    borderRadius: '0',
                    fontSize: '12px',
                    color: '#595959',
                  }}
                >
                  <span>查看状态：{selectedViewStatus}</span>
                  <button
                    onClick={() => { setSelectedViewStatus(null); setCurrentPage(1); }}
                    className="bg-transparent border-none cursor-pointer flex items-center p-0 text-[#999] hover:text-[#666] transition-colors"
                    style={{ fontSize: '14px', lineHeight: '1' }}
                  >
                    ×
                  </button>
                </div>
              )}
              {selectedConfirmStatus && (
                <div
                  className="inline-flex items-center gap-1"
                  style={{
                    height: '22px',
                    padding: '0 8px',
                    backgroundColor: '#F5F5F5',
                    borderRadius: '0',
                    fontSize: '12px',
                    color: '#595959',
                  }}
                >
                  <span>确认状态：{selectedConfirmStatus}</span>
                  <button
                    onClick={() => { setSelectedConfirmStatus(null); setCurrentPage(1); }}
                    className="bg-transparent border-none cursor-pointer flex items-center p-0 text-[#999] hover:text-[#666] transition-colors"
                    style={{ fontSize: '14px', lineHeight: '1' }}
                  >
                    ×
                  </button>
                </div>
              )}
              <button
                onClick={resetAllFilters}
                className="bg-transparent border-none cursor-pointer p-0 hover:underline transition-all"
                style={{ fontSize: '12px', color: '#1890FF' }}
              >
                重置
              </button>
            </div>
          )}

          {/* 表格区域 - 页面标准一：距筛选栏13px */}
          <div style={{ paddingTop: '13px', paddingBottom: '24px' }}>
            <div className="bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  {/* 表头 - 页面标准一：背景#F8F8F9，文字#999999 14px normal */}
                  <thead style={{ backgroundColor: '#F8F8F9' }}>
                    <tr>
                      <th className="px-4 py-3 text-left" style={{ fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                        考勤月份
                      </th>
                      <th className="px-4 py-3 text-left" style={{ fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                        考勤确认单名称
                      </th>
                      <th className="px-4 py-3 text-left" style={{ fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                        发送状态
                      </th>
                      <th className="px-4 py-3 text-left" style={{ fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                        查状态
                      </th>
                      <th className="px-4 py-3 text-left" style={{ fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                        确认状态
                      </th>
                      <th className="px-4 py-3 text-center" style={{ fontSize: '14px', color: '#999999', fontWeight: 'normal' }}>
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center" style={{ padding: '80px 0' }}>
                          <div className="flex flex-col items-center justify-center">
                            <img src={emptyStateImage} alt="暂无内容" style={{ width: '160px', height: '160px' }} />
                            <div className="mt-4" style={{ fontSize: '14px', color: '#262626' }}>暂无内容</div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedData.map((row) => (
                        <tr key={row.id} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3 text-left text-sm text-gray-700">{row.month}</td>
                          <td className="px-4 py-3 text-left text-sm text-gray-700">{row.name}</td>
                          <td className="px-4 py-3 text-left text-sm text-gray-700">{row.sendStatus}</td>
                          <td className="px-4 py-3 text-left text-sm text-gray-700">{row.viewStatus}</td>
                          <td className="px-4 py-3 text-left text-sm text-gray-700">{row.confirmStatus}</td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-3">
                              {isRowDownloadable(row) ? (
                                <>
                                  <button
                                    className="text-[#0089FF] text-sm hover:underline bg-transparent border-none cursor-pointer"
                                    onClick={() => { setViewingRow(row); setIsViewSidebarOpen(true); }}
                                  >
                                    查看
                                  </button>
                                  <button
                                    className="text-[#0089FF] text-sm hover:underline bg-transparent border-none cursor-pointer"
                                    onClick={() => handleSingleDownload(row)}
                                  >
                                    下载
                                  </button>
                                </>
                              ) : (
                                <span className="text-sm" style={{ color: '#999' }}>-</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* 分页器 - 页面标准一：使用共享Pagination组件 */}
              <div className="border-t border-gray-200">
                <Pagination
                  totalRecords={totalRecords}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={(size) => {
                    setPageSize(size);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 批量下载确认弹窗 - 416×186, padding 32 32 24 */}
      {showBatchDownloadModal && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}>
          <div
            className="bg-white"
            style={{
              width: '416px',
              height: '186px',
              borderRadius: '8px',
              padding: '32px 32px 24px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* 标题行：警告图标 + 标题 */}
            <div className="flex items-start gap-3">
              {/* 橙色警告圆形图标 */}
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" style={{ flexShrink: 0, marginTop: '1px' }}>
                <circle cx="11" cy="11" r="11" fill="#FAAD14" />
                <text x="11" y="15.5" textAnchor="middle" fill="#fff" style={{ fontSize: '14px', fontWeight: 'bold' }}>!</text>
              </svg>
              <div className="flex flex-col gap-2 flex-1">
                <span style={{ fontSize: '16px', color: 'rgba(0, 0, 0, 0.85)', fontWeight: 500 }}>
                  确定下载 {downloadableCount}份 考勤存证？
                </span>
                <span style={{ fontSize: '14px', color: 'rgba(0, 0, 0, 0.45)', lineHeight: '1.5' }}>
                  当前共{filteredData.length}份考勤确认单，其中{nonDownloadableCount}份未确认或已撤回无法进行下载
                </span>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="flex justify-end gap-2 mt-auto">
              <button
                onClick={() => setShowBatchDownloadModal(false)}
                className="h-[32px] bg-white border border-[#d9d9d9] cursor-pointer transition-all hover:border-[#0089FF] hover:text-[#0089FF]"
                style={{ padding: '0 16px', borderRadius: '5px', fontSize: '14px', color: '#333' }}
              >
                取消
              </button>
              <button
                onClick={handleBatchDownloadConfirm}
                className="h-[32px] bg-[#0089FF] border-none cursor-pointer hover:bg-[#0077E6] transition-colors"
                style={{ padding: '0 16px', borderRadius: '5px', fontSize: '14px', color: '#fff' }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 查看存证侧边栏 */}
      {isViewSidebarOpen && viewingRow && (
        <>
          {/* 遮罩层 - 距顶部113px */}
          <div
            className="fixed inset-0 z-[1999]"
            style={{ top: '113px', backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
            onClick={() => setIsViewSidebarOpen(false)}
          />

          {/* 侧边栏面板 */}
          <div
            className="fixed right-0 z-[2000] bg-white flex flex-col"
            style={{
              top: '113px',
              bottom: 0,
              width: '600px',
              boxShadow: '-2px 0 8px rgba(0, 0, 0, 0.15)',
              animation: 'viewSlideIn 0.3s ease-out',
            }}
          >
            <style>{`
              @keyframes viewSlideIn {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
              }
            `}</style>

            {/* 无标题标题栏 - 48px高，仅含关闭按钮 */}
            <div
              className="flex items-center justify-end flex-shrink-0 border-b border-[#f0f0f0]"
              style={{ height: '48px', padding: '0 24px' }}
            >
              <button
                onClick={() => setIsViewSidebarOpen(false)}
                className="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer text-[#999] hover:text-[#666] transition-colors p-0"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* 内容区域 - 距离标题栏48px后开始 */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden" style={{ padding: '48px 24px 24px' }}>
              {/* 顶部两个组件 - 左右对齐 */}
              <div className="flex items-center justify-between">
                {/* 左侧：存证保留天数方框 - 自适应宽度，不换行 */}
                <div
                  className="flex items-center gap-2 whitespace-nowrap"
                  style={{
                    height: '42px',
                    border: '1px solid #E8E8E8',
                    borderRadius: '4px',
                    padding: '0 12px',
                  }}
                >
                  {/* 盾牌icon */}
                  <svg width="18" height="18" viewBox="0 0 1024 1024" fill="none" style={{ flexShrink: 0 }}>
                    <path d="M512 71.274667l373.333333 176.362666v302.698667c0 162.048-133.034667 332.224-344.682666 392.469333l-8.853334 2.453334-19.797333 5.12-20.032-5.184C282.026667 889.045333 146.730667 724.096 138.986667 563.029333l-0.256-6.890666-0.064-308.48L512 71.253333z m-0.021333 70.784l-309.333334 146.112 0.085334 267.136c3.285333 129.6 112.789333 269.354667 288.341333 323.072l8.533333 2.538666 8.661334 2.389334 3.690666 0.96 3.541334-0.896c183.104-48.981333 298.581333-189.141333 305.493333-320.554667l0.256-6.250667 0.085333-6.229333V288.170667L511.978667 142.058667z m104.704 237.141333l45.248 45.248-203.648 203.648-143.296-143.296 45.248-45.248 98.026666 98.048 158.421334-158.4z" fill="#1677FF" />
                  </svg>
                  <span style={{ fontSize: '14px', color: '#333' }}>
                    存证已保留{Math.max(0, Math.floor((new Date().getTime() - new Date(viewingRow.createdDate).getTime()) / (1000 * 60 * 60 * 24)))}天
                  </span>
                </div>

                {/* 右侧：下载考勤存证按钮 126×42 */}
                <button
                  onClick={() => {
                    handleSingleDownload(viewingRow);
                    setIsViewSidebarOpen(false);
                  }}
                  className="flex items-center justify-center border-none cursor-pointer hover:opacity-90 transition-opacity"
                  style={{
                    width: '126px',
                    height: '42px',
                    backgroundColor: '#0089FF',
                    borderRadius: '4px',
                    fontSize: '16px',
                    color: '#fff',
                  }}
                >
                  下载考勤存证
                </button>
              </div>

              {/* 灰色预览区域 - 距上方16px，紧贴侧边栏左右边框 */}
              <div
                style={{
                  marginTop: '16px',
                  marginLeft: '-24px',
                  marginRight: '-24px',
                  minHeight: '833px',
                  backgroundColor: '#666666',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  paddingTop: '40px',
                  paddingBottom: '40px',
                }}
              >
                <AttendanceEvidenceCard
                  employeeName={employeeName}
                  month={viewingRow.month}
                  sheetName={viewingRow.name}
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* 导出记录侧边栏 - 复用假期统计报表导出记录侧边栏 */}
      <AttendanceExportRecordsSidebar
        isOpen={isExportSidebarOpen}
        onClose={() => setIsExportSidebarOpen(false)}
        records={exportRecords}
      />
    </div>
  );
}