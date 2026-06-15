import { useState, Fragment } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DatePicker } from './shared/DatePicker';
import { WeekPicker } from './shared/WeekPicker';
import { MonthPicker } from './shared/MonthPicker';

interface ScheduleTrendModalProps {
  isOpen: boolean;
  onClose: () => void;
  attendanceGroupName?: string;
}

type TimeDimension = 'day' | 'week' | 'month';

interface ChartData {
  name: string;
  planned: number;
  actual: number;
}

interface TableData {
  date: number;
  weekday: string;
  isWeekend: boolean;
  plannedHours: number;
  actualHours: number;
  plannedCount: number;
  actualCount: number;
}

export function ScheduleTrendModal({ isOpen, onClose, attendanceGroupName }: ScheduleTrendModalProps) {
  const [timeDimension, setTimeDimension] = useState<TimeDimension>('month');
  const [currentDate, setCurrentDate] = useState(new Date(2025, 11, 1)); // 2025-12

  if (!isOpen) return null;

  // 获取某月的天数
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // 获取星期几的中文简称
  const getWeekdayName = (date: Date) => {
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    return weekdays[date.getDay()];
  };

  // 判断是否为周末
  const isWeekend = (date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  // 动态生成表格数据
  const generateTableData = (): TableData[] => {
    const data: TableData[] = [];
    
    if (timeDimension === 'month') {
      // 月维度：生成该月所有天数
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = getDaysInMonth(year, month);
      
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        data.push({
          date: day,
          weekday: getWeekdayName(date),
          isWeekend: isWeekend(date),
          plannedHours: day === 2 || day === 3 ? 11 : 0,
          actualHours: 0,
          plannedCount: day === 2 || day === 3 ? 1 : 0,
          actualCount: 0,
        });
      }
    } else if (timeDimension === 'week') {
      // 周维度：生成7天
      for (let i = 0; i < 7; i++) {
        const date = new Date(currentDate);
        date.setDate(date.getDate() + i);
        data.push({
          date: date.getDate(),
          weekday: getWeekdayName(date),
          isWeekend: isWeekend(date),
          plannedHours: 0,
          actualHours: 0,
          plannedCount: 0,
          actualCount: 0,
        });
      }
    } else {
      // 日维度：生成24小时
      for (let hour = 0; hour < 24; hour++) {
        data.push({
          date: hour,
          weekday: `${hour}:00`,
          isWeekend: false,
          plannedHours: 0,
          actualHours: 0,
          plannedCount: 0,
          actualCount: 0,
        });
      }
    }
    
    return data;
  };

  // 动态生成图表数据
  const generateChartData = (type: 'hours' | 'people'): ChartData[] => {
    const data: ChartData[] = [];
    
    if (timeDimension === 'month') {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = getDaysInMonth(year, month);
      
      // 每隔2天显示一个数据点
      for (let day = 2; day <= daysInMonth; day += 2) {
        data.push({
          name: day.toString(),
          planned: day === 2 ? (type === 'hours' ? 11 : 1) : 0,
          actual: 0,
        });
      }
    } else if (timeDimension === 'week') {
      // 周维度：7天
      for (let i = 0; i < 7; i++) {
        data.push({
          name: `${i + 1}`,
          planned: 0,
          actual: 0,
        });
      }
    } else {
      // 日维度：24小时
      for (let hour = 0; hour < 24; hour += 2) {
        data.push({
          name: `${hour}:00`,
          planned: 0,
          actual: 0,
        });
      }
    }
    
    return data;
  };

  const tableData = generateTableData();
  const hoursData = generateChartData('hours');
  const peopleData = generateChartData('people');

  // 计算合计
  const totalPlannedHours = tableData.reduce((sum, item) => sum + item.plannedHours, 0);
  const totalActualHours = tableData.reduce((sum, item) => sum + item.actualHours, 0);
  const totalPlannedCount = tableData.reduce((sum, item) => sum + item.plannedCount, 0);
  const totalActualCount = tableData.reduce((sum, item) => sum + item.actualCount, 0);

  // 获取周数（ISO 8601标准）
  const getWeekNumber = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  // 根据时间维度格式化日期值
  const getDateValue = () => {
    if (timeDimension === 'day') {
      // 日维度：返回 "2025-12-15"
      return currentDate.toISOString().split('T')[0];
    } else if (timeDimension === 'week') {
      // 周维度：返回 "2025-50"
      const weekNum = getWeekNumber(currentDate);
      return `${currentDate.getFullYear()}-${weekNum}`;
    } else {
      // 月度：返 ISO 串
      return new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString();
    }
  };

  // 处理日期选择器变化
  const handleDateChange = (value: string) => {
    if (timeDimension === 'day') {
      // 日维度：value 格式为 "2025-12-15"
      setCurrentDate(new Date(value));
    } else if (timeDimension === 'week') {
      // 周维度：value 格式为 "2025-50"
      const [year, week] = value.split('-').map(Number);
      // 根据周数计算日期（取该周的周一）
      const jan1 = new Date(year, 0, 1);
      const daysOffset = (week - 1) * 7;
      const weekStart = new Date(jan1.getTime() + daysOffset * 24 * 60 * 60 * 1000);
      setCurrentDate(weekStart);
    } else {
      // 月维度：value 是 ISO 字符串
      setCurrentDate(new Date(value));
    }
  };

  const handlePrevious = () => {
    const newDate = new Date(currentDate);
    if (timeDimension === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (timeDimension === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (timeDimension === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (timeDimension === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-gray-200 rounded p-3 shadow-lg">
          <p className="text-sm text-gray-600 mb-2">{`2025-12-${label}`}</p>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center justify-between gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-gray-600">
                    {entry.dataKey === 'planned' ? '计划排班' : '实际发生'}
                  </span>
                </div>
                <span className="text-gray-900">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="absolute inset-0 bg-[rgba(0,0,0,0.22)] flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-[1300px] h-[680px] flex flex-col shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
          <h2 className="text-gray-800 text-[16px]">排班趋势图</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto px-5 pt-5 pb-2">
          {/* Controls */}
          <div className="mb-4 flex flex-wrap items-center gap-4">
            {/* Time Dimension */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">时间纬度：</span>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="timeDimension"
                    value="day"
                    checked={timeDimension === 'day'}
                    onChange={(e) => setTimeDimension(e.target.value as TimeDimension)}
                    className="w-4 h-4 text-[#0189FF] accent-[#0189FF]"
                  />
                  <span className="text-sm text-gray-700">日</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="timeDimension"
                    value="week"
                    checked={timeDimension === 'week'}
                    onChange={(e) => setTimeDimension(e.target.value as TimeDimension)}
                    className="w-4 h-4 text-[#0189FF] accent-[#0189FF]"
                  />
                  <span className="text-sm text-gray-700">周</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="timeDimension"
                    value="month"
                    checked={timeDimension === 'month'}
                    onChange={(e) => setTimeDimension(e.target.value as TimeDimension)}
                    className="w-4 h-4 text-[#0189FF] accent-[#0189FF]"
                  />
                  <span className="text-sm text-gray-700">月</span>
                </label>
              </div>
            </div>

            {/* Date Picker */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">时间区间：</span>
              {timeDimension === 'day' && (
                <DatePicker
                  value={getDateValue()}
                  onChange={handleDateChange}
                  width="200px"
                />
              )}
              {timeDimension === 'week' && (
                <WeekPicker
                  value={getDateValue()}
                  onChange={handleDateChange}
                  width="200px"
                />
              )}
              {timeDimension === 'month' && (
                <MonthPicker
                  value={getDateValue()}
                  onChange={handleDateChange}
                  width="140px"
                />
              )}
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            {/* Hours Chart */}
            <div className="border border-gray-200 rounded-lg p-3 bg-white">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm text-gray-700">排班工时趋势</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#fd892c' }} />
                    <span className="text-xs text-gray-600">计划时间</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#00b853' }} />
                    <span className="text-xs text-gray-600">实际发生</span>
                  </div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={hoursData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#999" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#999" />
                  <Tooltip content={customTooltip} />
                  <Line
                    type="monotone"
                    dataKey="planned"
                    stroke="#fd892c"
                    strokeWidth={2}
                    dot={{ fill: '#fd892c', r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="#00b853"
                    strokeWidth={2}
                    dot={{ fill: '#00b853', r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* People Count Chart */}
            <div className="border border-gray-200 rounded-lg p-3 bg-white">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm text-gray-700">排班人数趋势</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#fd892c' }} />
                    <span className="text-xs text-gray-600">计划 人数</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#00b853' }} />
                    <span className="text-xs text-gray-600">实际 人数</span>
                  </div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={peopleData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#999" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#999" />
                  <Tooltip content={customTooltip} />
                  <Line
                    type="monotone"
                    dataKey="planned"
                    stroke="#fd892c"
                    strokeWidth={2}
                    dot={{ fill: '#fd892c', r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="#00b853"
                    strokeWidth={2}
                    dot={{ fill: '#00b853', r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Warning Alert */}
          <div className="bg-[#fffbf0] border border-[#ffe58f] rounded px-3 py-2 mb-3 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-[#faad14] flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-700">
              "实际发生"根据嘟伴考勤报表中"工作时长"统计
            </p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-6 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-4 rounded" style={{ backgroundColor: 'rgba(253, 137, 44, 0.12)' }} />
              <span className="text-sm text-gray-600">计划</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-4 rounded" style={{ backgroundColor: 'rgba(0, 184, 83, 0.12)' }} />
              <span className="text-sm text-gray-600">实际</span>
            </div>
          </div>

          {/* Table */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="flex">
              {/* 左侧固定列 - 合计 */}
              <div className="flex-shrink-0 border-r border-gray-200" style={{ width: '200px' }}>
                <table className="text-sm w-full" style={{ borderCollapse: 'collapse', borderSpacing: 0 }}>
                  <colgroup>
                    <col style={{ width: '100px' }} />
                    <col style={{ width: '100px' }} />
                  </colgroup>
                  <thead className="bg-gray-50">
                    {/* 第一行：合计 */}
                    <tr>
                      <th
                        colSpan={2}
                        className="border-b border-gray-200 text-center text-gray-700"
                        style={{ 
                          padding: '0', 
                          height: '50px',
                          verticalAlign: 'middle',
                          boxSizing: 'border-box'
                        }}
                      >
                        <div className="flex items-center justify-center" style={{ height: '100%' }}>
                          合计
                        </div>
                      </th>
                    </tr>
                    {/* 第二行：工时/人数 */}
                    <tr>
                      <th 
                        className="border-r border-b border-gray-200 text-center text-gray-600 bg-gray-50"
                        style={{ 
                          padding: '0', 
                          height: '34px', 
                          lineHeight: '34px', 
                          verticalAlign: 'middle',
                          boxSizing: 'border-box'
                        }}
                      >
                        工时
                      </th>
                      <th 
                        className="border-b border-gray-200 text-center text-gray-600 bg-gray-50"
                        style={{ 
                          padding: '0', 
                          height: '34px', 
                          lineHeight: '34px', 
                          verticalAlign: 'middle',
                          boxSizing: 'border-box'
                        }}
                      >
                        人数
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td 
                        className="border-r text-center bg-white"
                        style={{ padding: '6px 4px', verticalAlign: 'middle', height: '34px', boxSizing: 'border-box' }}
                      >
                        <div className="flex flex-row justify-center items-center" style={{ margin: '-6px -4px', height: 'calc(100% + 12px)' }}>
                          <div
                            className="flex-1 flex items-center justify-center"
                            style={{
                              color: '#fd892c',
                              backgroundColor: 'rgba(253, 137, 44, 0.12)',
                              height: '100%',
                            }}
                          >
                            <span className="text-xs">{totalPlannedHours}</span>
                          </div>
                          <div
                            className="flex-1 flex items-center justify-center"
                            style={{
                              color: '#00b853',
                              backgroundColor: 'rgba(0, 184, 83, 0.12)',
                              height: '100%',
                            }}
                          >
                            <span className="text-xs">{totalActualHours}</span>
                          </div>
                        </div>
                      </td>
                      <td 
                        className="text-center bg-white"
                        style={{ padding: '6px 4px', verticalAlign: 'middle', height: '34px', boxSizing: 'border-box' }}
                      >
                        <div className="flex flex-row justify-center items-center" style={{ margin: '-6px -4px', height: 'calc(100% + 12px)' }}>
                          <div
                            className="flex-1 flex items-center justify-center"
                            style={{
                              color: '#fd892c',
                              backgroundColor: 'rgba(253, 137, 44, 0.12)',
                              height: '100%',
                            }}
                          >
                            <span className="text-xs">{totalPlannedCount}</span>
                          </div>
                          <div
                            className="flex-1 flex items-center justify-center"
                            style={{
                              color: '#00b853',
                              backgroundColor: 'rgba(0, 184, 83, 0.12)',
                              height: '100%',
                            }}
                          >
                            <span className="text-xs">{totalActualCount}</span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 右侧可滚动列 - 日期数据 */}
              <div className="flex-1 overflow-x-auto">
                <table className="text-sm" style={{ borderCollapse: 'collapse', borderSpacing: 0, minWidth: 'max-content' }}>
                  <colgroup>
                    {tableData.map((item) => (
                      <Fragment key={`colgroup-${item.date}`}>
                        <col style={{ width: '100px' }} />
                        <col style={{ width: '100px' }} />
                      </Fragment>
                    ))}
                  </colgroup>
                  <thead className="bg-gray-50">
                    {/* 第一行：日期和星期 */}
                    <tr>
                      {tableData.map((item) => (
                        <th
                          key={`date-${item.date}`}
                          colSpan={2}
                          className="border-r border-b border-gray-200 text-center"
                          style={{ 
                            padding: '0', 
                            height: '50px', 
                            width: '200px', 
                            verticalAlign: 'middle',
                            boxSizing: 'border-box'
                          }}
                        >
                          <div className="flex flex-col items-center justify-center" style={{ height: '100%', lineHeight: '1.4' }}>
                            <span className={item.isWeekend ? 'text-[#0068fb]' : 'text-gray-700'}>
                              {item.date}
                            </span>
                            <span className={item.isWeekend ? 'text-[#0068fb]' : 'text-gray-700'}>
                              {item.weekday}
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                    {/* 第二行：工时/人数 */}
                    <tr>
                      {tableData.map((item) => (
                        <Fragment key={`headers-${item.date}`}>
                          <th
                            className="border-r border-b border-gray-200 text-center text-gray-600 bg-gray-50"
                            style={{ 
                              padding: '0', 
                              height: '34px', 
                              lineHeight: '34px', 
                              width: '100px', 
                              verticalAlign: 'middle',
                              boxSizing: 'border-box'
                            }}
                          >
                            工时
                          </th>
                          <th
                            className="border-r border-b border-gray-200 text-center text-gray-600 bg-gray-50"
                            style={{ 
                              padding: '0', 
                              height: '34px', 
                              lineHeight: '34px', 
                              width: '100px', 
                              verticalAlign: 'middle',
                              boxSizing: 'border-box'
                            }}
                          >
                            人数
                          </th>
                        </Fragment>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {tableData.map((item) => (
                        <Fragment key={`data-${item.date}`}>
                          <td
                            className="border-r text-center bg-white"
                            style={{ padding: '6px 4px', verticalAlign: 'middle', height: '34px', width: '100px', boxSizing: 'border-box' }}
                          >
                            <div className="flex flex-row justify-center items-center" style={{ margin: '-6px -4px', height: 'calc(100% + 12px)' }}>
                              <div
                                className="flex-1 flex items-center justify-center"
                                style={{
                                  color: '#fd892c',
                                  backgroundColor: 'rgba(253, 137, 44, 0.12)',
                                  height: '100%',
                                }}
                              >
                                <span className="text-xs">{item.plannedHours}</span>
                              </div>
                              <div
                                className="flex-1 flex items-center justify-center"
                                style={{
                                  color: '#00b853',
                                  backgroundColor: 'rgba(0, 184, 83, 0.12)',
                                  height: '100%',
                                }}
                              >
                                <span className="text-xs">{item.actualHours}</span>
                              </div>
                            </div>
                          </td>
                          <td
                            className="border-r text-center bg-white"
                            style={{ padding: '6px 4px', verticalAlign: 'middle', height: '34px', width: '100px', boxSizing: 'border-box' }}
                          >
                            <div className="flex flex-row justify-center items-center" style={{ margin: '-6px -4px', height: 'calc(100% + 12px)' }}>
                              <div
                                className="flex-1 flex items-center justify-center"
                                style={{
                                  color: '#fd892c',
                                  backgroundColor: 'rgba(253, 137, 44, 0.12)',
                                  height: '100%',
                                }}
                              >
                                <span className="text-xs">{item.plannedCount}</span>
                              </div>
                              <div
                                className="flex-1 flex items-center justify-center"
                                style={{
                                  color: '#00b853',
                                  backgroundColor: 'rgba(0, 184, 83, 0.12)',
                                  height: '100%',
                                }}
                              >
                                <span className="text-xs">{item.actualCount}</span>
                              </div>
                            </div>
                          </td>
                        </Fragment>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            {/* Empty State */}
            {tableData.length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">暂无数据</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}