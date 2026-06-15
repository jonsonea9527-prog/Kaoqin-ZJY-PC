import { ArrowLeft, Search } from 'lucide-react';
import { useState } from 'react';
// 标准分页器组件
import { Pagination } from './schedule-enhanced/shared/Pagination';
import { MonthRangePicker } from './schedule-enhanced/MonthRangePicker';

interface ComprehensiveWorkingHoursProps {
  onBack: () => void;
}

// 综合工时制数据类型
interface WorkingHoursRecord {
  id: number;
  name: string;
  hoursLimit: number;
  scheduledHours: number;
  rule: string;
  controlDimension: string;
  controlMethod: string;
  timeSpec: string;
}

export function ComprehensiveWorkingHours({ onBack }: ComprehensiveWorkingHoursProps) {
  const [dateRangeStart, setDateRangeStart] = useState('');
  const [dateRangeEnd, setDateRangeEnd] = useState('');
  const [controlDimension, setControlDimension] = useState('考勤组总工时上限');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [isExporting, setIsExporting] = useState(false);

  // 模拟数据
  const mockData: WorkingHoursRecord[] = [
    { id: 1, name: '日常运营组', hoursLimit: 174, scheduledHours: 162.5, rule: '标准工时制A', controlDimension: '考勤组总工时上限', controlMethod: '预警提醒', timeSpec: '2025-12' },
    { id: 2, name: '客户支持组', hoursLimit: 174, scheduledHours: 170.0, rule: '标准工时制A', controlDimension: '考勤组总工时上限', controlMethod: '禁止超时排班', timeSpec: '2025-12' },
    { id: 3, name: '技术研发组', hoursLimit: 200, scheduledHours: 188.0, rule: '综合工时制B', controlDimension: '考勤组总工时上限', controlMethod: '预警提醒', timeSpec: '2025-12' },
    { id: 4, name: '市场推广组', hoursLimit: 174, scheduledHours: 156.0, rule: '标准工时制A', controlDimension: '考勤组总工时上限', controlMethod: '预警提醒', timeSpec: '2025-12' },
    { id: 5, name: '财务核算组', hoursLimit: 174, scheduledHours: 174.0, rule: '标准工时制A', controlDimension: '考勤组总工时上限', controlMethod: '禁止超时排班', timeSpec: '2025-12' },
    { id: 6, name: '张三', hoursLimit: 40, scheduledHours: 38.5, rule: '弹性工时制C', controlDimension: '员工总工时上限', controlMethod: '预警提醒', timeSpec: '2025-12' },
    { id: 7, name: '李四', hoursLimit: 40, scheduledHours: 42.0, rule: '弹性工时制C', controlDimension: '员工总工时上限', controlMethod: '预警提醒', timeSpec: '2025-12' },
    { id: 8, name: '王五', hoursLimit: 40, scheduledHours: 36.0, rule: '综合工时制B', controlDimension: '员工总工时上限', controlMethod: '禁止超时排班', timeSpec: '2025-12' },
    { id: 9, name: '赵六', hoursLimit: 40, scheduledHours: 40.0, rule: '标准工时制A', controlDimension: '员工总工时上限', controlMethod: '预警提醒', timeSpec: '2025-12' },
    { id: 10, name: '仓储物流组', hoursLimit: 200, scheduledHours: 195.5, rule: '综合工时制B', controlDimension: '考勤组总工时上限', controlMethod: '禁止超时排班', timeSpec: '2025-12' },
  ];

  // 根据筛选条件过滤数据
  const filteredData = mockData.filter(record => {
    // 管控维度筛选
    if (controlDimension && record.controlDimension !== controlDimension) return false;
    // 关键字搜索
    if (searchKeyword && !record.name.includes(searchKeyword) && !record.rule.includes(searchKeyword)) return false;
    return true;
  });

  // 分页数据
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const totalRecords = filteredData.length;

  // Excel导出功能
  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      alert('当前没有可导出的数据');
      return;
    }

    setIsExporting(true);

    let ExcelJS: any;
    try {
      ExcelJS = await import('exceljs');
      if (ExcelJS.default) ExcelJS = ExcelJS.default;
    } catch (e) {
      alert('Excel导出库加载失败，请稍后重试');
      setIsExporting(false);
      return;
    }

    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('综合工时制');

      // 定义列
      worksheet.columns = [
        { header: '名称', key: 'name', width: 20 },
        { header: '工时上限', key: 'hoursLimit', width: 14 },
        { header: '已排工时', key: 'scheduledHours', width: 14 },
        { header: '所属规则', key: 'rule', width: 18 },
        { header: '管控维度', key: 'controlDimension', width: 20 },
        { header: '管控方式', key: 'controlMethod', width: 18 },
        { header: '时间规格', key: 'timeSpec', width: 14 },
      ];

      // 设置表头样式
      const headerRow = worksheet.getRow(1);
      headerRow.height = 32;
      headerRow.eachCell((cell: any) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF5F5F5' },
        };
        cell.font = {
          color: { argb: 'FF666666' },
          size: 11,
        };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE5E5E5' } },
          left: { style: 'thin', color: { argb: 'FFE5E5E5' } },
          bottom: { style: 'thin', color: { argb: 'FFE5E5E5' } },
          right: { style: 'thin', color: { argb: 'FFE5E5E5' } },
        };
      });

      // 添加数据行
      filteredData.forEach((record) => {
        const row = worksheet.addRow({
          name: record.name,
          hoursLimit: record.hoursLimit,
          scheduledHours: record.scheduledHours,
          rule: record.rule,
          controlDimension: record.controlDimension,
          controlMethod: record.controlMethod,
          timeSpec: record.timeSpec,
        });

        row.height = 28;
        row.eachCell((cell: any, colNumber: number) => {
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
          cell.border = {
            top: { style: 'thin', color: { argb: 'FFE5E5E5' } },
            left: { style: 'thin', color: { argb: 'FFE5E5E5' } },
            bottom: { style: 'thin', color: { argb: 'FFE5E5E5' } },
            right: { style: 'thin', color: { argb: 'FFE5E5E5' } },
          };
          cell.font = { color: { argb: 'FF333333' }, size: 11 };

          // 已排工时超过工时上限时标红
          if (colNumber === 3 && record.scheduledHours > record.hoursLimit) {
            cell.font = { color: { argb: 'FFFF4D4F' }, size: 11 };
          }
        });
      });

      // 生成文件并下载
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const dimensionLabel = controlDimension || '全部';
      const dateLabel = dateRangeStart && dateRangeEnd
        ? `${dateRangeStart}至${dateRangeEnd}`
        : new Date().toISOString().slice(0, 7);
      const fileName = `综合工时制_${dimensionLabel}_${dateLabel}.xlsx`;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 100);
    } catch (e) {
      alert('导出失败，请稍后重试');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-[4px] flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>综合工时制</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto bg-white">
        <div className="p-[20px]">
          <div className="mb-[60px]">
            {/* 筛选条件和操作按钮 */}
            <div className="mb-[13px] flex items-center justify-between flex-wrap gap-3">
              {/* 左侧操作按钮 */}
              <div className="flex items-center gap-3">
                <button className="px-4 py-1.5 text-white rounded" style={{ borderRadius: '5px', backgroundColor: '#0089FF', height: '32px', fontSize: '14px' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'} onClick={handleExportExcel}>
                  <span>Excel导出</span>
                </button>
              </div>

              {/* 右侧筛选条件 */}
              <div className="flex items-center gap-3 flex-wrap">
                {/* 管控维度 */}
                <div className="flex items-center gap-2">
                  <span className="text-gray-600" style={{ fontSize: '14px' }}>管控维度：</span>
                  <select
                    value={controlDimension}
                    onChange={(e) => setControlDimension(e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                    style={{ 
                      borderRadius: '5px', 
                      width: '150px', 
                      height: '32px', 
                      fontSize: '14px',
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23999999' d='M6 8L2 4h8z'/%3E%3C/svg%3E")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 8px center',
                      appearance: 'none',
                      paddingRight: '28px'
                    }}
                  >
                    <option value="考勤组总工时上限">考勤组总工时上限</option>
                    <option value="员工总工时上限">员工总工时上限</option>
                  </select>
                </div>

                {/* 时间区间 */}
                <div className="flex items-center gap-2">
                  <span className="text-gray-600" style={{ fontSize: '14px' }}>时间：</span>
                  <MonthRangePicker
                    startMonth={dateRangeStart}
                    endMonth={dateRangeEnd}
                    onStartMonthChange={setDateRangeStart}
                    onEndMonthChange={setDateRangeEnd}
                    width="240px"
                  />
                </div>

                {/* 关键字搜索 */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center px-3 py-1.5 border border-gray-300 rounded" style={{ borderRadius: '5px', width: '240px', height: '32px' }}>
                    <input
                      type="text"
                      placeholder="请输入关键字"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      className="flex-1 outline-none"
                      style={{ fontSize: '14px' }}
                    />
                    <Search className="w-4 h-4 text-gray-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* 表格 */}
            <div className="bg-white rounded" style={{ borderRadius: '5px' }}>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead className="bg-gray-50">
                    <tr className="border-b border-gray-200">
                      <th className="px-4 py-3 text-center text-sm font-normal text-gray-500" style={{ width: '150px' }}>名称</th>
                      <th className="px-4 py-3 text-center text-sm font-normal text-gray-500" style={{ width: '120px' }}>名称</th>
                      <th className="px-4 py-3 text-center text-sm font-normal text-gray-500" style={{ width: '120px' }}>工时上限</th>
                      <th className="px-4 py-3 text-center text-sm font-normal text-gray-500" style={{ width: '120px' }}>已排工时</th>
                      <th className="px-4 py-3 text-center text-sm font-normal text-gray-500" style={{ width: '150px' }}>所属规则</th>
                      <th className="px-4 py-3 text-center text-sm font-normal text-gray-500" style={{ width: '120px' }}>管控维度</th>
                      <th className="px-4 py-3 text-center text-sm font-normal text-gray-500" style={{ width: '150px' }}>管控方式</th>
                      <th className="px-4 py-3 text-center text-sm font-normal text-gray-500" style={{ width: '120px' }}>时间规格</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 text-center text-sm text-gray-400" style={{ height: '48px' }}>
                          暂无数据
                        </td>
                      </tr>
                    ) : (
                      paginatedData.map((record) => (
                        <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3 text-center text-sm text-gray-700 border-r border-gray-100">{record.name}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700 border-r border-gray-100">{record.name}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700 border-r border-gray-100">{record.hoursLimit}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700 border-r border-gray-100">{record.scheduledHours}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700 border-r border-gray-100">{record.rule}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700 border-r border-gray-100">{record.controlDimension}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700 border-r border-gray-100">{record.controlMethod}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-700">{record.timeSpec}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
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