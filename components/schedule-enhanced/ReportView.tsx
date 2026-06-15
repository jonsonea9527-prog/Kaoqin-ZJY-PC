import { ChevronLeft, ChevronRight, HelpCircle, Calendar, Clock, ChevronDown, Settings, Edit3 } from 'lucide-react';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface ReportViewProps {
  onBack: () => void;
}

export function ReportView({ onBack }: ReportViewProps) {
  const [startDate, setStartDate] = useState('2025-12-01');
  const [endDate, setEndDate] = useState('2025-12-02');
  const [includeResigned, setIncludeResigned] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [personnelScope, setPersonnelScope] = useState('全公司');
  const [showScopeDropdown, setShowScopeDropdown] = useState(false);

  // 示例数据
  const tableData = [
    { id: 1, name: '郭杜', group: '未加入考勤组', dept: '', workNo: '', position: '', date: '25-12-01 晨一', shift: '', time1: '', result1: '', time2: '', result2: '' },
    { id: 2, name: '郭杜', group: '未加入考勤组', dept: '', workNo: '', position: '', date: '25-12-02 晚二', shift: '', time1: '', result1: '', time2: '', result2: '' },
    { id: 3, name: '纪万云', group: '未加入考勤组', dept: '', workNo: '', position: '', date: '25-12-01 晨一', shift: '', time1: '', result1: '', time2: '', result2: '' },
    { id: 4, name: '纪万云', group: '未加入考勤组', dept: '', workNo: '', position: '', date: '25-12-02 晚二', shift: '', time1: '', result1: '', time2: '', result2: '' },
    { id: 5, name: '张小竹', group: '测试', dept: '', workNo: '', position: '', date: '25-12-01 晨一', shift: '', time1: '0001 12:05-23:57', result1: '迟到', time2: '', result2: '' },
    { id: 6, name: '张小竹', group: '测试', dept: '', workNo: '', position: '', date: '25-12-02 晚二', shift: '', time1: '0001 12:05-23:57', result1: '', time2: '未打卡', result2: '' },
    { id: 7, name: '唐璐', group: '测试', dept: '', workNo: '', position: '', date: '25-12-01 晨一', shift: '', time1: '0001 12:05-23:57', result1: '', time2: '迟到', result2: '' },
    { id: 8, name: '唐璐', group: '测试', dept: '', workNo: '', position: '', date: '25-12-02 晚二', shift: '', time1: '0001 12:05-23:57', result1: '', time2: '未打卡', result2: '' },
    { id: 9, name: '周颖颖', group: '未加入考勤组', dept: '财务管理中心', workNo: 'YXM008', position: '', date: '25-12-01 晨一', shift: '', time1: '', result1: '', time2: '', result2: '' },
    { id: 10, name: '周颖颖', group: '未加入考勤组', dept: '财务管理中心', workNo: 'YXM008', position: '', date: '25-12-02 晚二', shift: '', time1: '', result1: '', time2: '', result2: '' },
  ];

  const totalPages = 14;
  const itemsPerPage = 10;
  const totalItems = 138; // 总条数

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-gray-50">
      {/* 顶部固定区域：标题栏 */}
      <div className="flex-shrink-0 bg-gray-50 border-b border-gray-200">
        <div className="px-6 pt-6 pb-4">
          {/* 页眉：返回按钮+标题+操作按钮 */}
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-1 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              <span className="text-lg font-semibold">每日统计</span>
            </button>
            
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors">
                <Settings className="w-[18px] h-[18px]" />
                <span className="text-[15px]">报表说明</span>
              </button>
              <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors">
                <Edit3 className="w-[18px] h-[18px]" />
                <span className="text-[15px]">编辑报表</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 中间可滚动区域：筛选和表格 */}
      <div className="flex-1 overflow-auto">
        <div className="px-6 py-4">
          {/* 筛选区域 */}
          <div className="mb-4 flex items-center gap-3 flex-wrap">
            {/* 日期范围选择 */}
            <div className="flex items-center gap-2">
              <div className="flex items-center border border-gray-300 rounded px-3 py-2 bg-white cursor-pointer hover:border-blue-500 transition-colors">
                <input
                  type="text"
                  value={startDate}
                  readOnly
                  className="w-24 text-sm border-0 focus:outline-none bg-transparent cursor-pointer"
                />
                <Calendar className="w-4 h-4 text-gray-400 ml-1" />
              </div>
              <span className="text-gray-400">—</span>
              <div className="flex items-center border border-gray-300 rounded px-3 py-2 bg-white cursor-pointer hover:border-blue-500 transition-colors">
                <input
                  type="text"
                  value={endDate}
                  readOnly
                  className="w-24 text-sm border-0 focus:outline-none bg-transparent cursor-pointer"
                />
                <Calendar className="w-4 h-4 text-gray-400 ml-1" />
              </div>
            </div>

            {/* 全公司下拉选择 */}
            <Popover open={showScopeDropdown} onOpenChange={setShowScopeDropdown}>
              <PopoverTrigger asChild>
                <button className="px-3 py-2 border border-gray-300 rounded text-sm bg-white hover:border-blue-500 transition-colors flex items-center gap-2 min-w-[100px]">
                  <span>{personnelScope}</span>
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[140px] p-0" align="start">
                <div className="py-1">
                  <button
                    className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 transition-colors"
                    onClick={() => {
                      setPersonnelScope('全公司');
                      setShowScopeDropdown(false);
                    }}
                  >
                    全公司
                  </button>
                  <button
                    className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 transition-colors"
                    onClick={() => {
                      setPersonnelScope('考勤组');
                      setShowScopeDropdown(false);
                    }}
                  >
                    考勤组
                  </button>
                  <button
                    className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 transition-colors"
                    onClick={() => {
                      setPersonnelScope('部门/人员');
                      setShowScopeDropdown(false);
                    }}
                  >
                    部门/人员
                  </button>
                  <button
                    className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 transition-colors"
                    onClick={() => {
                      setPersonnelScope('已离职人员');
                      setShowScopeDropdown(false);
                    }}
                  >
                    已离职人员
                  </button>
                  <div className="border-t border-gray-100 mt-1 pt-1">
                    <button
                      className="w-full px-4 py-2 text-sm text-left hover:bg-gray-50 transition-colors flex items-center gap-2"
                      onClick={() => {
                        setPersonnelScope('最近选择');
                        setShowScopeDropdown(false);
                      }}
                    >
                      <Clock className="w-4 h-4 text-gray-400" />
                      最近选择
                    </button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* 包含09天内离职人员复选框 */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeResigned}
                onChange={(e) => setIncludeResigned(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">包含09天内离职人员</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="cursor-help">
                      <HelpCircle className="w-4 h-4 text-gray-400" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">更久之前离职人员的数据，可在「人员范围 - 已离职人员」单独导出</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </label>

            {/* 按钮组 */}
            <div className="flex items-center gap-2 ml-auto">
              <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors">
                导出报表
              </button>
              <button className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded text-sm transition-colors">
                导出记录
              </button>
            </div>
          </div>

          {/* 表格区域 - 可横向滚动 */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
            <table className="w-full min-w-[1400px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">姓名</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">考勤组</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">部门</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">
                    <span className="flex items-center gap-1">
                      工号
                      <HelpCircle className="w-3 h-3 text-gray-400" />
                    </span>
                  </th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">
                    <span className="flex items-center gap-1">
                      职位
                      <HelpCircle className="w-3 h-3 text-gray-400" />
                    </span>
                  </th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">日期</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">班次</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">上班1打卡时间</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">上班1打卡结果</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">下班1打卡时间</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">下班1打卡结果</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tableData.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{row.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{row.group}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{row.dept}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{row.workNo}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{row.position}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">{row.date}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{row.shift}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">{row.time1}</td>
                    <td className="px-4 py-3 text-sm whitespace-nowrap">
                      {row.result1 && (
                        <span className={row.result1 === '迟到' ? 'text-orange-500' : 'text-gray-700'}>
                          {row.result1}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">{row.time2}</td>
                    <td className="px-4 py-3 text-sm whitespace-nowrap">
                      {row.result2 && (
                        <span className={row.result2 === '迟到' ? 'text-orange-500' : 'text-gray-700'}>
                          {row.result2}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 底部固定区域：分页器 */}
      <div className="flex-shrink-0 bg-gray-50 border-t border-gray-200">
        <div className="px-6 py-4">
          <div className="p-4 bg-white rounded-lg border border-gray-200 flex items-center justify-end">
            <div className="flex items-center gap-2">
              {/* 上一页按钮 */}
              <button
                className={`p-2 rounded text-sm transition-colors ${
                  currentPage === 1
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* 页码按钮 */}
              {[1, 2, 3, 4, 5].map((page) => (
                <button
                  key={page}
                  className={`px-3 py-1 rounded text-sm transition-colors ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                  onClick={() => goToPage(page)}
                >
                  {page}
                </button>
              ))}

              <span className="px-2 text-gray-400">···</span>

              {/* 最后一页按钮 */}
              <button
                className="px-3 py-1 hover:bg-gray-100 rounded text-sm text-gray-700"
                onClick={() => goToPage(totalPages)}
              >
                {totalPages}
              </button>

              {/* 下一页按钮 */}
              <button
                className={`p-2 rounded text-sm transition-colors ${
                  currentPage === totalPages
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* 每页条数选择 */}
              <select 
                className="px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ml-2"
                defaultValue={itemsPerPage}
              >
                <option value={10}>10 条/页</option>
                <option value={20}>20 条/页</option>
                <option value={50}>50 条/页</option>
              </select>

              {/* 跳转输入框 */}
              <div className="flex items-center gap-1 ml-2">
                <span className="text-sm text-gray-500">跳至</span>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  className="w-12 px-2 py-1 border border-gray-200 rounded text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const value = parseInt((e.target as HTMLInputElement).value);
                      if (value >= 1 && value <= totalPages) {
                        goToPage(value);
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
