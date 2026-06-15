import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, X } from 'lucide-react';
import { Pagination } from './shared/Pagination';
import { EditSchedule } from './EditSchedule';
import { ScheduleDetail } from './ScheduleDetail';
import { MonthRangePicker } from './MonthRangePicker';
import { DateRangePicker } from './DateRangePicker';
import { DepartmentPersonSelector, SelectedItem } from './shared/DepartmentPersonSelector';

interface Schedule {
  id: number;
  name: string;
  creator: string;
  department: string;
  submitTime: string;
  people: number;
  status: '已发布' | '保存';
  needApproval: string;
  currentApprover: string;
  // 详细排班数据
  groupId?: number;
  scheduleData?: Record<string, Array<{ shiftId: string; shiftName: string; color: string; backgroundColor: string }>>;
}

export function ScheduleManagement() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState('全部');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showEditSchedule, setShowEditSchedule] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [showDetailSchedule, setShowDetailSchedule] = useState(false);
  const [detailSchedule, setDetailSchedule] = useState<Schedule | null>(null);
  
  // 考勤组相关状态
  const [showAttendanceGroupDropdown, setShowAttendanceGroupDropdown] = useState(false);
  const [attendanceGroupFilter, setAttendanceGroupFilter] = useState('');
  const [attendanceGroupSearch, setAttendanceGroupSearch] = useState('');

  // 日期区间状态
  const [startDate, setStartDate] = useState('2025-01-01T00:00:00.000Z');
  const [endDate, setEndDate] = useState('2025-12-01T00:00:00.000Z');

  // 导出弹窗状态
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportStartDate, setExportStartDate] = useState('2025-12-01');
  const [exportEndDate, setExportEndDate] = useState('2025-12-31');
  const [showDepartmentSelector, setShowDepartmentSelector] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Array<SelectedItem>>([]);

  // 下拉框 ref
  const attendanceGroupRef = useRef<HTMLDivElement>(null);

  // 点击外部闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (attendanceGroupRef.current && !attendanceGroupRef.current.contains(event.target as Node)) {
        setShowAttendanceGroupDropdown(false);
      }
    };

    if (showAttendanceGroupDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAttendanceGroupDropdown]);

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1); // 重置到第一页
  };

  // 如果正在编辑排班，显示编辑页面
  if (showEditSchedule) {
    return <EditSchedule onBack={() => setShowEditSchedule(false)} schedule={editingSchedule} />;
  }

  // 如果正在查看排班详情，显示详情页面
  if (showDetailSchedule && detailSchedule) {
    return <ScheduleDetail onBack={() => setShowDetailSchedule(false)} schedule={detailSchedule} />;
  }

  // 拟数据
  const allSchedules: Schedule[] = [
    {
      id: 1,
      name: '办公室it部门考勤组 2025-12月排班',
      creator: '孙成',
      department: '得尔夫集团',
      submitTime: '',
      people: 5,
      status: '已发布',
      needApproval: '否',
      currentApprover: '',
      groupId: 1, // 办公室打卡门考勤组
      scheduleData: {
        // 张明的排班 (id: 1)
        '1-1': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '1-2': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '1-3': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '1-4': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '1-5': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '1-6': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
        '1-7': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
        // 李娜的排班 (id: 2)
        '2-1': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '2-2': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '2-3': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '2-4': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '2-5': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '2-6': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
        '2-7': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
        // 王磊的排班 (id: 3)
        '3-1': [{ shiftId: 'night', shiftName: '夜班', color: '#722ED1', backgroundColor: '#F9F0FF' }],
        '3-2': [{ shiftId: 'night', shiftName: '夜班', color: '#722ED1', backgroundColor: '#F9F0FF' }],
        '3-3': [{ shiftId: 'night', shiftName: '夜班', color: '#722ED1', backgroundColor: '#F9F0FF' }],
        '3-4': [{ shiftId: 'night', shiftName: '夜班', color: '#722ED1', backgroundColor: '#F9F0FF' }],
        '3-5': [{ shiftId: 'night', shiftName: '夜班', color: '#722ED1', backgroundColor: '#F9F0FF' }],
        '3-6': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
        '3-7': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
      }
    },
    {
      id: 2,
      name: '人事 2025-12月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '保存',
      needApproval: '否',
      currentApprover: '',
      groupId: 3, // 人事考勤组
      scheduleData: {
        // 刘洋的排班 (id: 9)
        '9-1': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '9-2': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '9-3': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '9-4': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '9-5': [{ shiftId: 'morning', shiftName: '早班', color: '#1890FF', backgroundColor: '#E6F7FF' }],
        '9-6': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
        '9-7': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
        // 张敏的排班 (id: 10)
        '10-1': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '10-2': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '10-3': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '10-4': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '10-5': [{ shiftId: 'afternoon', shiftName: '晚班', color: '#52C41A', backgroundColor: '#F6FFED' }],
        '10-6': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
        '10-7': [{ shiftId: 'rest', shiftName: '休息', color: '#F5222D', backgroundColor: '#E9EBED' }],
      }
    },
    {
      id: 3,
      name: '人事 2025-11月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 4,
      name: '刘露露 2025-11月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 1,
      status: '保存',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 5,
      name: '测试-晨 2025-11月排班',
      creator: '苏晓晨',
      department: '得尔夫集团',
      submitTime: '',
      people: 1,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 6,
      name: '佳宇测试考勤组 2025-11月排班',
      creator: '赵佳宇',
      department: '得尔夫集团',
      submitTime: '',
      people: 1,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 7,
      name: '排班组-对班打卡 2025-11月排班',
      creator: '赵佳宇',
      department: '得尔夫集团',
      submitTime: '',
      people: 1,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 8,
      name: '办公室it部门考勤组 2025-11月排班',
      creator: '孙苑馨',
      department: '得团',
      submitTime: '',
      people: 5,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 9,
      name: '人事 2025-10月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 10,
      name: '黄排排班 2025-10月排班',
      creator: '赵佳宇',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 11,
      name: '办公室it部门考勤组 2025-10月排',
      creator: '赵佳宇',
      department: '得尔夫集团',
      submitTime: '',
      people: 5,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 12,
      name: '测试-黄黄 2025-10月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 13,
      name: '黄排排班 2025-09月排班',
      creator: '赵佳宇',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 14,
      name: '测试-黄玲玲 2025-09月排班',
      creator: '黄玲玲',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 15,
      name: '排班组-排班-s 2025-09月排班',
      creator: '董绍硕',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 16,
      name: '人事 2025-09月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 17,
      name: '办公室it部门考勤组 2025-09月排班',
      creator: '孙苑馨',
      department: '得尔夫集团',
      submitTime: '',
      people: 5,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 18,
      name: '排班组-对班打卡 2025-09月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 1,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 19,
      name: '排班-班打卡 2025-08月排班',
      creator: '玲玲',
      department: '得尔夫团',
      submitTime: '',
      people: 1,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    },
    {
      id: 20,
      name: '运营测试 2025-08月排班',
      creator: '樊蓉',
      department: '得尔集团',
      submitTime: '',
      people: 5,
      status: '已发布',
      needApproval: '否',
      currentApprover: ''
    }
  ];

  // 筛选数据
  const filteredSchedules = statusFilter === '全部' 
    ? allSchedules 
    : allSchedules.filter(schedule => schedule.status === statusFilter);

  // 分页
  const totalRecords = filteredSchedules.length;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const displayedSchedules = filteredSchedules.slice(startIndex, endIndex);

  return (
    <div className="bg-[rgb(255,255,255)] h-full flex flex-col">
      {/* 固定标题栏 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>排班</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto relative">
        <div className="p-6 pb-8">
        {/* 搜索筛选栏 */}
        <div className="mb-[10px] flex items-center justify-between">
          {/* 左侧按钮 */}
          <div className="flex items-center gap-3">
            <button 
              className="h-8 px-4 bg-[rgb(0,137,255)] text-white text-sm rounded-[4px] cursor-pointer"
              onClick={() => setShowEditSchedule(true)}
            >
              去排班
            </button>
            <button className="h-8 px-4 border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50 cursor-pointer" onClick={() => setShowExportModal(true)}>
              导出排班
            </button>
          </div>

          {/* 右侧筛选 */}
          <div className="flex items-center gap-3">
            {/* 排班状态 */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">排班状态</span>
              <div className="relative">
                <button 
                  className="h-8 flex items-center gap-2 px-3 border border-gray-200 rounded text-sm hover:border-gray-300 min-w-[120px] cursor-pointer"
                  onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                >
                  <span>{statusFilter}</span>
                  <ChevronDown className="w-4 h-4 text-gray-400 ml-auto" />
                </button>
                {showStatusDropdown && (
                  <div className="absolute left-0 mt-1 w-full bg-white border border-gray-200 rounded shadow-lg z-10">
                    {['全部', '保存', '审批中', '审批已撤销', '审批已拒绝', '待发布', '已发布'].map((status) => (
                      <div
                        key={status}
                        className="px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm"
                        onClick={() => {
                          setStatusFilter(status);
                          setShowStatusDropdown(false);
                          setCurrentPage(1);
                        }}
                      >
                        {status}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 选择考勤组 */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">选择考勤组</span>
              <div className="relative" ref={attendanceGroupRef}>
                <div 
                  className={`h-8 flex items-center gap-2 px-3 border rounded text-sm min-w-[160px] transition-colors ${
                    showAttendanceGroupDropdown 
                      ? 'border-blue-500 shadow-sm' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="text"
                    className="flex-1 text-left outline-none bg-transparent placeholder:text-gray-400"
                    placeholder=""
                    value={attendanceGroupFilter}
                    onChange={(e) => {
                      setAttendanceGroupFilter(e.target.value);
                      setShowAttendanceGroupDropdown(true);
                    }}
                    onFocus={() => setShowAttendanceGroupDropdown(true)}
                  />
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </div>
                {showAttendanceGroupDropdown && (
                  <div className="absolute left-0 mt-1 w-full bg-white border border-gray-200 rounded shadow-lg z-10">
                    <div className="max-h-[200px] overflow-y-auto">
                      {['人事', '排班组', '排班组-测试', '办公室排班', 'it考勤组', '运营测试', '白班']
                        .filter(group => group.toLowerCase().includes(attendanceGroupFilter.toLowerCase()))
                        .map((group) => (
                          <div
                            key={group}
                            className="px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm"
                            onClick={() => {
                              setAttendanceGroupFilter(group);
                              setShowAttendanceGroupDropdown(false);
                              setAttendanceGroupSearch('');
                              setCurrentPage(1);
                            }}
                          >
                            {group}
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 发起时间 */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">发起时间</span>
              <MonthRangePicker
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
              />
            </div>

            {/* 查询按钮 */}
            <button className="h-8 px-4 bg-[#0189FF] text-white text-sm rounded hover:bg-[#1890ff] cursor-pointer">
              查询
            </button>
          </div>
        </div>

        {/* 表格 */}
        <div className="bg-white border-b border-gray-200 rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F8F8F9] border-b border-gray-200" style={{ height: '48px' }}>
                <tr>
                  <th className="px-4 text-left text-sm font-normal min-w-[230px]" style={{ color: '#171A1D99' }}>排班名称</th>
                  <th className="px-4 text-left text-sm font-normal w-[120px]" style={{ color: '#171A1D99' }}>排班人</th>
                  <th className="px-4 text-left text-sm font-normal w-[200px]" style={{ color: '#171A1D99' }}>所属部门</th>
                  <th className="px-4 text-left text-sm font-normal w-[120px]" style={{ color: '#171A1D99' }}>提交时间</th>
                  <th className="px-4 text-left text-sm font-normal w-[120px]" style={{ color: '#171A1D99' }}>排班人数</th>
                  <th className="px-4 text-left text-sm font-normal w-[120px]" style={{ color: '#171A1D99' }}>排班状态</th>
                  <th className="px-4 text-left text-sm font-normal w-[120px]" style={{ color: '#171A1D99' }}>是否需要审批</th>
                  <th className="px-4 text-left text-sm font-normal w-[120px]" style={{ color: '#171A1D99' }}>当前批人</th>
                  <th className="px-4 text-left text-sm font-normal w-[170px]" style={{ color: '#171A1D99' }}>操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {displayedSchedules.map((schedule) => (
                  <tr key={schedule.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 text-sm text-gray-700">{schedule.name}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{schedule.creator || '\u00A0'}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{schedule.department}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{schedule.submitTime || '\u00A0'}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{schedule.people}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{schedule.status}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{schedule.needApproval}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{schedule.currentApprover || '\u00A0'}</td>
                    <td className="px-4 py-4 text-sm">
                      <div className="flex gap-4">
                        <button className="text-[#1890FF] text-sm cursor-pointer" onClick={() => {
                          setEditingSchedule(schedule);
                          setShowEditSchedule(true);
                        }}>编辑</button>
                        <button className="text-[#1890FF] text-sm cursor-pointer" onClick={() => {
                          setDetailSchedule(schedule);
                          setShowDetailSchedule(true);
                        }}>详情</button>
                        {schedule.status === '保存' && (
                          <button className="text-[#1890FF] text-sm cursor-pointer">发布</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 分页 */}
          <div className="border-t border-gray-200">
            <Pagination
              totalRecords={totalRecords}
              currentPage={currentPage}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={handlePageSizeChange}
            />
          </div>
        </div>
        
        {/* 底部空白区域 */}
        <div style={{ height: '100px' }}></div>
        </div>

        {/* 导出弹窗 */}
        {showExportModal && (
          <div 
            className="absolute inset-0 flex items-start justify-center pt-12 z-50"
            style={{ backgroundColor: 'rgba(140, 140, 140, 0.45)' }}
          >
            <div className="bg-white rounded-lg shadow-xl" style={{ width: '520px' }}>
              {/* 标栏 */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg text-[#333333]">导出确认</h2>
                <button 
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  onClick={() => setShowExportModal(false)}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 弹窗内容 */}
              <div className="px-6 py-6">
                {/* 导出时间区间 */}
                <div className="mb-5">
                  <label className="block text-sm text-[#333333] mb-2">
                    <span className="text-red-500 mr-1">*</span>导出时间区间
                  </label>
                  <DateRangePicker
                    startDate={exportStartDate}
                    endDate={exportEndDate}
                    onStartDateChange={setExportStartDate}
                    onEndDateChange={setExportEndDate}
                  />
                </div>

                {/* 导出范围 */}
                <div className="mb-5">
                  <label className="block text-sm text-[#333333] mb-2">导出范围</label>
                  <div className="relative">
                    <div 
                      className="min-h-[36px] px-3 py-2 border border-gray-300 rounded cursor-pointer hover:border-blue-400 transition-colors"
                      onClick={() => setShowDepartmentSelector(true)}
                    >
                      {selectedItems.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {selectedItems.map(item => (
                            <div 
                              key={item.id} 
                              className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 rounded text-sm"
                            >
                              <span>{item.name}</span>
                              <button
                                className="hover:bg-blue-100 rounded-full p-0.5"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedItems(selectedItems.filter(i => i.id !== item.id));
                                }}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-gray-400 text-sm flex items-center justify-between">
                          <span>请选择</span>
                          <ChevronDown className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 底部按钮 */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
                <button 
                  className="px-5 py-1.5 border border-gray-300 text-gray-600 rounded hover:bg-white transition-colors"
                  onClick={() => setShowExportModal(false)}
                >
                  取 消
                </button>
                <button 
                  className="px-5 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  onClick={() => {
                    // 执行导出逻辑
                    console.log('导出排班', { exportStartDate, exportEndDate, selectedItems });
                    setShowExportModal(false);
                  }}
                >
                  导 出
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 部门或人员选择器 - 使用标准化组件 */}
        <DepartmentPersonSelector
          isOpen={showDepartmentSelector}
          onClose={() => setShowDepartmentSelector(false)}
          onConfirm={(items) => {
            setSelectedItems(items);
            setShowDepartmentSelector(false);
          }}
          title="选择导出范围"
        />
      </div>
    </div>
  );
}