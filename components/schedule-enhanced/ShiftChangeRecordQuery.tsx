import { ArrowLeft, Search } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from './shared/Pagination';
import { DateRangePicker } from './DateRangePicker';
import * as XLSX from 'xlsx';

interface ShiftChangeRecordQueryProps {
  onBack: () => void;
}

// 换班记录数据类型
interface ShiftChangeRecord {
  id: number;
  applicant: string;
  employeeId: string;
  submitTime: string;
  changeType: string;
  originalWorker: string;
  originalDate: string;
  originalShift: string;
  targetWorker: string;
  targetDate: string;
  targetShift: string;
  approvalStatus: string;
  approvalResult: string;
  changeResult: string;
}

export function ShiftChangeRecordQuery({ onBack }: ShiftChangeRecordQueryProps) {
  const [dateRangeStart, setDateRangeStart] = useState('');
  const [dateRangeEnd, setDateRangeEnd] = useState('');
  const [searchName, setSearchName] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // 模拟数据
  const mockData: ShiftChangeRecord[] = [
    {
      id: 347184,
      applicant: '何亚宁',
      employeeId: 'DEF1218',
      submitTime: '2025-09-04 08:59:53',
      changeType: '调换自己的班次',
      originalWorker: '何亚宁',
      originalDate: '2025-09-04',
      originalShift: '人事测试：08:30-17:30',
      targetWorker: '何亚宁',
      targetDate: '2025-08-30',
      targetShift: '休息',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      changeResult: '成功',
    },
    {
      id: 228018,
      applicant: '张艳',
      employeeId: 'DEF0001',
      submitTime: '2026-01-15 10:48:27',
      changeType: '调换别人的班次',
      originalWorker: '张艳',
      originalDate: '2026-01-16',
      originalShift: '长白班：09:00-18:00',
      targetWorker: '张飞',
      targetDate: '2026-01-16',
      targetShift: '常规班：09:00-19:00',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      changeResult: '成功',
    },
    {
      id: 228006,
      applicant: '张艳',
      employeeId: 'DEF0001',
      submitTime: '2025-02-21 10:14:10',
      changeType: '调换自己的班次',
      originalWorker: '张艳',
      originalDate: '2025-02-15',
      originalShift: '休息',
      targetWorker: '张艳',
      targetDate: '2025-03-01',
      targetShift: '长白班：09:00-18:00',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      changeResult: '成功',
    },
    {
      id: 227999,
      applicant: '张艳',
      employeeId: 'DEF0001',
      submitTime: '2025-02-21 09:50:42',
      changeType: '调换自己的班次',
      originalWorker: '张艳',
      originalDate: '2025-02-25',
      originalShift: '休息',
      targetWorker: '张艳',
      targetDate: '2025-03-02',
      targetShift: '长白班：09:00-18:00',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      changeResult: '成功',
    },
    {
      id: 227998,
      applicant: '张艳',
      employeeId: 'DEF0001',
      submitTime: '2025-02-21 09:50:19',
      changeType: '调换自己的班次',
      originalWorker: '张艳',
      originalDate: '2025-02-24',
      originalShift: '休息',
      targetWorker: '张艳',
      targetDate: '2025-03-01',
      targetShift: '长白班：09:00-18:00',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      changeResult: '成功',
    },
    {
      id: 227995,
      applicant: '张艳',
      employeeId: 'DEF0001',
      submitTime: '2025-02-21 09:46:43',
      changeType: '调换自己的班次',
      originalWorker: '张艳',
      originalDate: '2025-02-23',
      originalShift: '休息',
      targetWorker: '张艳',
      targetDate: '2025-03-09',
      targetShift: '长白班：09:00-18:00',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      changeResult: '成功',
    },
    {
      id: 227994,
      applicant: '张艳',
      employeeId: 'DEF0001',
      submitTime: '2025-02-21 09:46:03',
      changeType: '调换自己的班次',
      originalWorker: '张艳',
      originalDate: '2025-02-22',
      originalShift: '休息',
      targetWorker: '张艳',
      targetDate: '2025-03-08',
      targetShift: '长白班：09:00-18:00',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      changeResult: '成功',
    },
    {
      id: 227984,
      applicant: '张艳',
      employeeId: 'DEF0001',
      submitTime: '2025-02-21 09:29:37',
      changeType: '调换自己的班次',
      originalWorker: '张艳',
      originalDate: '2025-02-26',
      originalShift: '休息',
      targetWorker: '张艳',
      targetDate: '2025-03-03',
      targetShift: '长白班：09:00-18:00',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      changeResult: '成功',
    },
    {
      id: 225242,
      applicant: '张艳',
      employeeId: 'DEF0001',
      submitTime: '2025-02-13 10:25:27',
      changeType: '调换自己的班次',
      originalWorker: '张艳',
      originalDate: '2025-02-13',
      originalShift: '112：09:00-18:00',
      targetWorker: '张艳',
      targetDate: '2025-02-14',
      targetShift: '11111：09:00-次日07:00',
      approvalStatus: '审核完成',
      approvalResult: '已同意',
      changeResult: '成功',
    },
  ];

  // 筛选逻辑
  const getFilteredData = () => {
    return mockData.filter((record) => {
      // 姓名筛选
      const nameMatch = searchName.trim() === '' || 
                       record.applicant.includes(searchName.trim()) ||
                       record.originalWorker.includes(searchName.trim()) ||
                       record.targetWorker.includes(searchName.trim());

      // 日期范围筛选
      let dateMatch = true;
      if (dateRangeStart && dateRangeEnd) {
        const recordDate = new Date(record.originalDate);
        const startDate = new Date(dateRangeStart);
        const endDate = new Date(dateRangeEnd);
        dateMatch = recordDate >= startDate && recordDate <= endDate;
      }

      return nameMatch && dateMatch;
    });
  };

  const filteredData = getFilteredData();
  
  // 分页逻辑
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = filteredData.slice(startIndex, endIndex);
  const totalRecords = filteredData.length;

  // 当筛选条件变化时，重置到第一页
  const handleSearch = () => {
    setCurrentPage(1);
  };

  // 导出Excel（使用筛选后的数据）
  const exportToExcel = () => {
    // 将数据转换为中文列名的格式
    const exportData = filteredData.map((record) => ({
      '申请人': record.applicant,
      '工号': record.employeeId || '-',
      '提交时间': record.submitTime,
      '换班类型': record.changeType,
      '原上班人': record.originalWorker,
      '原换班日期': record.originalDate,
      '原班次': record.originalShift,
      '目标上班人': record.targetWorker,
      '目标换班日期': record.targetDate,
      '目标班次': record.targetShift,
      '审批状态': record.approvalStatus,
      '审批结果': record.approvalResult,
      '换班结果': record.changeResult,
    }));

    // 创建工作表
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    
    // 设置列宽
    worksheet['!cols'] = [
      { wch: 10 },  // 申请人
      { wch: 12 },  // 工号
      { wch: 20 },  // 提交时间
      { wch: 16 },  // 换班类型
      { wch: 10 },  // 原上班人
      { wch: 12 },  // 原换班日期
      { wch: 25 },  // 原班次
      { wch: 12 },  // 目标上班人
      { wch: 12 },  // 目标换班日期
      { wch: 25 },  // 目标班次
      { wch: 10 },  // 审批状态
      { wch: 10 },  // 审批结果
      { wch: 10 },  // 换班结果
    ];

    // 创建工作簿并添加工作表
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '换班记录');
    
    // 生成文件名（包含当前日期）
    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const fileName = `换班记录_${dateStr}.xlsx`;
    
    // 导出文件
    XLSX.writeFile(workbook, fileName);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-[4px] flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>换班记录查询</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
        <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
          <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
            
            {/* 筛选条件和操作按钮 */}
            <div style={{ marginLeft: '24px', marginRight: '24px' }}>
              <div className="flex items-center justify-between">
                {/* 左侧：Excel导出按钮 */}
                <button 
                  className="px-4 py-1.5 text-white text-sm rounded" 
                  style={{ borderRadius: '5px', backgroundColor: '#0089FF' }} 
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'} 
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                  onClick={exportToExcel}
                >
                  <span>Excel导出</span>
                </button>

                {/* 右侧：换班日期和搜索框 */}
                <div className="flex items-center gap-2">
                  {/* 换班日期 */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">换班日期：</span>
                    <DateRangePicker
                      startDate={dateRangeStart}
                      endDate={dateRangeEnd}
                      onStartDateChange={setDateRangeStart}
                      onEndDateChange={setDateRangeEnd}
                    />
                  </div>

                  {/* 姓名搜索 */}
                  <div className="flex items-center border border-gray-300 rounded" style={{ borderRadius: '5px', width: '260px', height: '32px' }}>
                    <input
                      type="text"
                      placeholder="请输入姓名"
                      value={searchName}
                      onChange={(e) => setSearchName(e.target.value)}
                      className="flex-1 px-3 text-sm outline-none"
                      style={{ fontSize: '12px' }}
                    />
                    <button 
                      className="flex items-center justify-center hover:bg-gray-50 transition-colors"
                      style={{ width: '46px', height: '100%', borderLeft: '1px solid #D9D9D9' }}
                      onClick={handleSearch}
                    >
                      <Search className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 表格 */}
            <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0, position: 'relative' }}>
              <div className="rounded overflow-x-auto overflow-y-auto" style={{ width: '100%', boxSizing: 'border-box' }}>
                <table className="border-collapse" style={{ width: 'max-content', minWidth: 'auto', tableLayout: 'auto' }}>
                  <colgroup>
                    {/* 固定列 */}
                    <col style={{ width: '100px' }} />
                    {/* 非固定列 */}
                    <col style={{ width: '120px' }} />
                    <col style={{ width: '160px' }} />
                    <col style={{ width: '140px' }} />
                    <col style={{ width: '100px' }} />
                    <col style={{ width: '120px' }} />
                    <col style={{ width: '180px' }} />
                    <col style={{ width: '100px' }} />
                    <col style={{ width: '120px' }} />
                    <col style={{ width: '180px' }} />
                    <col style={{ width: '100px' }} />
                    <col style={{ width: '100px' }} />
                    <col style={{ width: '100px' }} />
                  </colgroup>
                  <thead style={{ backgroundColor: '#F6F6F6' }}>
                    <tr className="border-b border-gray-200">
                      <th className="px-4 text-center text-sm sticky left-0 z-10 whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>申请人</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '120px', minWidth: '120px', maxWidth: '120px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>工号</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '160px', minWidth: '160px', maxWidth: '160px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>提交时间</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '140px', minWidth: '140px', maxWidth: '140px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>换班类型</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>原上班人</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '120px', minWidth: '120px', maxWidth: '120px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>原换班日期</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '180px', minWidth: '180px', maxWidth: '180px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>原班次</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>目标上班人</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '120px', minWidth: '120px', maxWidth: '120px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>目标换班日期</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '180px', minWidth: '180px', maxWidth: '180px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>目标班次</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>审批状态</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>审批结果</th>
                      <th className="px-4 text-center text-sm whitespace-nowrap font-normal" style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}>换班结果</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.length > 0 ? (
                      paginatedData.map((record) => (
                        <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3 text-center text-sm text-gray-700 sticky left-0 bg-white z-10" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.applicant}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '120px', minWidth: '120px', maxWidth: '120px' }}>{record.employeeId || '-'}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }}>{record.submitTime}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '140px', minWidth: '140px', maxWidth: '140px' }}>{record.changeType}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.originalWorker}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '120px', minWidth: '120px', maxWidth: '120px' }}>{record.originalDate}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '180px', minWidth: '180px', maxWidth: '180px' }}>{record.originalShift}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.targetWorker}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '120px', minWidth: '120px', maxWidth: '120px' }}>{record.targetDate}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '180px', minWidth: '180px', maxWidth: '180px' }}>{record.targetShift}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.approvalStatus}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.approvalResult}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>{record.changeResult}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={13} style={{ height: '200px', padding: 0, border: 'none' }}></td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* 缺省状态 - 悬浮在外层，不跟随滚动 */}
              {paginatedData.length === 0 && (
                <div style={{ 
                  position: 'absolute', 
                  top: '51px',
                  left: '24px',
                  right: '24px',
                  height: '200px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  pointerEvents: 'none',
                  zIndex: 1
                }}>
                  <span style={{ color: '#999999', fontSize: '14px' }}>暂无数据</span>
                </div>
              )}
            </div>

            {/* 分页 */}
            <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              <div>
                <Pagination
                  totalRecords={totalRecords}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}