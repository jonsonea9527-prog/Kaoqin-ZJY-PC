import { useState, Fragment, useMemo } from 'react';
import { ArrowLeft, AlertCircle, ChevronDown, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card } from './ui/card';
import { MonthPickerNoArrows } from './ScheduleStatisticsAnalysis/MonthPickerNoArrows';
import { WeekPickerNoArrows } from './ScheduleStatisticsAnalysis/WeekPickerNoArrows';
import { DatePickerNoArrows } from './ScheduleStatisticsAnalysis/DatePickerNoArrows';
import { TimePicker } from './ScheduleStatisticsAnalysis/TimePicker';
import { DepartmentPersonSelector, SelectedItem } from './shared/DepartmentPersonSelector';

interface ScheduleStatisticsAnalysisProps {
  onBack: () => void;
}

// 自定义 X 轴刻度组件 - 标签显示在两个刻度中间
const CustomXAxisTick = ({ x, y, payload, index, visibleTicksCount, width }: any) => {
  // 如果是最后一个刻度，不显示标签
  if (index >= visibleTicksCount - 1) {
    return null;
  }
  
  // 计算两个刻度之间的间距
  const chartWidth = width || 0;
  const tickSpacing = chartWidth / (visibleTicksCount - 1);
  
  // 标签位于当前刻度和下一个刻度的中间
  const labelX = x + tickSpacing / 2;
  
  return (
    <text
      x={labelX}
      y={y + 8}
      textAnchor="middle"
      fontSize={11}
      fill="#666"
    >
      {payload.value}
    </text>
  );
};

// 部门配置 - 扩展所有可能的部门
const DEPARTMENTS = [
  // 一级部门
  { id: 'group', name: '得尔夫集团', color: '#0068FB', bgColor: 'rgba(0, 104, 251, 0.12)' },
  { id: 'finance', name: '财务管理中心', color: '#FD892C', bgColor: 'rgba(253, 137, 44, 0.12)' },
  { id: 'hr', name: '人力资源中心', color: '#B637FF', bgColor: 'rgba(182, 55, 255, 0.12)' },
  { id: 'it', name: '信息技术中心', color: '#00B853', bgColor: 'rgba(0, 184, 83, 0.12)' },
  { id: 'sales', name: '销售中心', color: '#FF5219', bgColor: 'rgba(255, 82, 25, 0.12)' },
  // 财务管理中心下的二级部门
  { id: 'ceo', name: '总经理', color: '#0068FB', bgColor: 'rgba(0, 104, 251, 0.12)' },
  { id: 'fund', name: '资金部', color: '#00B853', bgColor: 'rgba(0, 184, 83, 0.12)' },
  { id: 'accounting', name: '会计部', color: '#FD892C', bgColor: 'rgba(253, 137, 44, 0.12)' },
  { id: 'financing', name: '融资部', color: '#B637FF', bgColor: 'rgba(182, 55, 255, 0.12)' },
  { id: 'tax', name: '税务部', color: '#FF5219', bgColor: 'rgba(255, 82, 25, 0.12)' },
  { id: 'audit', name: '审计部', color: '#0068FB', bgColor: 'rgba(0, 104, 251, 0.12)' },
];

export function ScheduleStatisticsAnalysis({ onBack }: ScheduleStatisticsAnalysisProps) {
  const [timeDimension, setTimeDimension] = useState<'day' | 'week' | 'month'>('month');
  const [selectedDate, setSelectedDate] = useState('2025-12');
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [showDepartmentSelector, setShowDepartmentSelector] = useState(false);
  // 时间范围选择器（仅日维度）
  const [startTime, setStartTime] = useState('00:00');
  const [endTime, setEndTime] = useState('23:59');
  // 隐藏的部门线条（用于图例点击交互）
  const [hiddenDepartments, setHiddenDepartments] = useState<string[]>([]);
  // 隐藏的图表2线条（计划/实际）
  const [hiddenChart2Lines, setHiddenChart2Lines] = useState<string[]>([]);

  // 处理时间维度切换
  const handleTimeDimensionChange = (dimension: 'day' | 'week' | 'month') => {
    setTimeDimension(dimension);
    // 根据维度设置默认日期
    if (dimension === 'day') {
      setSelectedDate('2026-01-06'); // 日维度：具体某一天
      setStartTime('00:00');
      setEndTime('23:59');
    } else if (dimension === 'week') {
      setSelectedDate('2025-49'); // 周维度：2025年第49周
    } else {
      setSelectedDate('2025-12'); // 月维度：某个月
    }
  };

  // 处理部门选择器确认
  const handleDepartmentConfirm = (selectedItems: SelectedItem[]) => {
    // 将 SelectedItem[] 转换为 id 数组
    const departmentIds = selectedItems.map(item => item.id);
    setSelectedDepartments(departmentIds);
  };

  // 移除部门
  const handleRemoveDepartment = (deptId: string) => {
    setSelectedDepartments(prev => prev.filter(id => id !== deptId));
  };

  // 清空所有部门
  const handleClearAll = () => {
    setSelectedDepartments([]);
  };

  // 切换部门线条的显示/隐藏
  const toggleDepartmentVisibility = (deptId: string) => {
    setHiddenDepartments(prev => {
      if (prev.includes(deptId)) {
        return prev.filter(id => id !== deptId);
      } else {
        return [...prev, deptId];
      }
    });
  };

  // 切换图表2线条的显示/隐藏
  const toggleChart2LineVisibility = (lineType: string) => {
    setHiddenChart2Lines(prev => {
      if (prev.includes(lineType)) {
        return prev.filter(type => type !== lineType);
      } else {
        return [...prev, lineType];
      }
    });
  };

  // 获取选中的部门对象
  const getSelectedDepartments = () => {
    return DEPARTMENTS.filter(dept => selectedDepartments.includes(dept.id));
  };

  // Excel导出功能
  const handleExportExcel = async () => {
    if (selectedDepartments.length === 0) {
      alert('请先选择部门');
      return;
    }

    let ExcelJS: any;
    try {
      ExcelJS = await import('exceljs');
      if (ExcelJS.default) ExcelJS = ExcelJS.default;
    } catch (e) {
      alert('Excel导出库加载失败，请稍后重试');
      return;
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('排班统计分析');

    const timePoints = getTableTimePoints();
    const departments = getSelectedDepartments();

    // 定义列（第一列 + 合计4列 + 每个时间点4列）
    const columns: any[] = [
      { header: '', key: 'dept', width: 15 }
    ];

    // 添加合计列
    columns.push(
      { header: '合计-工时-计划', key: 'total_hours_planned', width: 12 },
      { header: '合计-工时-实际', key: 'total_hours_actual', width: 12 },
      { header: '合计-人数-计划', key: 'total_people_planned', width: 12 },
      { header: '合计-人数-实际', key: 'total_people_actual', width: 12 }
    );

    // 添加每个时间点的列
    timePoints.forEach((point) => {
      const label = getTimePointLabel(point);
      columns.push(
        { header: `${label}-工时-计划`, key: `${point}_hours_planned`, width: 12 },
        { header: `${label}-工时-实际`, key: `${point}_hours_actual`, width: 12 },
        { header: `${label}-人数-计划`, key: `${point}_people_planned`, width: 12 },
        { header: `${label}-人数-实际`, key: `${point}_people_actual`, width: 12 }
      );
    });

    worksheet.columns = columns;

    // 设置第一行表头（日期+星期）
    const headerRow1 = worksheet.getRow(1);
    headerRow1.height = 30;
    headerRow1.getCell(1).value = '';
    headerRow1.getCell(2).value = '合计';
    
    let colIndex = 6; // 从第6列开始（A=1, B-E=2-5是合计列）
    timePoints.forEach((point) => {
      const dateLabel = getTimePointLabel(point);
      const weekdayFull = getWeekdayFull(point);
      const weekdayShort = getWeekdayShort(point);
      const isWknd = isWeekend(point);
      
      let cellValue = '';
      if (timeDimension === 'week') {
        cellValue = `${weekdayFull}\n${dateLabel}`;
      } else if (timeDimension === 'month') {
        cellValue = `${dateLabel}\n${weekdayShort}`;
      } else {
        cellValue = dateLabel;
      }
      
      const cell = headerRow1.getCell(colIndex);
      cell.value = cellValue;
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF6F6F6' }
      };
      cell.font = { 
        color: { argb: isWknd ? 'FF0068FB' : 'FF8B8D8D' },
        size: 11
      };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
      };
      
      // 合并4列
      worksheet.mergeCells(1, colIndex, 1, colIndex + 3);
      colIndex += 4;
    });

    // 设置第一列和合计列的样式
    headerRow1.getCell(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF6F6F6' }
    };
    headerRow1.getCell(1).border = {
      top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
    };
    
    const totalCell = headerRow1.getCell(2);
    totalCell.alignment = { vertical: 'middle', horizontal: 'center' };
    totalCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF6F6F6' }
    };
    totalCell.font = { color: { argb: 'FF707273' }, size: 11 };
    totalCell.border = {
      top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
    };
    worksheet.mergeCells(1, 2, 1, 5);

    // 第二行表头（工时/人数）
    const headerRow2 = worksheet.getRow(2);
    headerRow2.height = 25;
    
    // 设置合计列的工时/人数
    headerRow2.getCell(2).value = '工时';
    headerRow2.getCell(3).value = '工时';
    headerRow2.getCell(4).value = '人数';
    headerRow2.getCell(5).value = '人数';
    
    for (let i = 2; i <= 5; i++) {
      const cell = headerRow2.getCell(i);
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF6F6F6' }
      };
      cell.font = { color: { argb: 'FF707273' }, size: 11 };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
      };
    }
    
    worksheet.mergeCells(2, 2, 2, 3);
    worksheet.mergeCells(2, 4, 2, 5);
    
    colIndex = 6;
    timePoints.forEach(() => {
      headerRow2.getCell(colIndex).value = '工时';
      headerRow2.getCell(colIndex + 2).value = '人数';
      
      for (let i = 0; i < 4; i++) {
        const cell = headerRow2.getCell(colIndex + i);
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF6F6F6' }
        };
        cell.font = { color: { argb: 'FF707273' }, size: 11 };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
        };
      }
      
      worksheet.mergeCells(2, colIndex, 2, colIndex + 1);
      worksheet.mergeCells(2, colIndex + 2, 2, colIndex + 3);
      colIndex += 4;
    });

    // 添加部门数据行
    departments.forEach((dept) => {
      // 计算合计
      const totalPlanned = timePoints.reduce((sum, point) => sum + generateMockData(dept.id, point), 0);
      const totalActual = timePoints.reduce((sum, point) => {
        const planned = generateMockData(dept.id, point);
        const variance = ((getPointNumericValue(point) * 7) % 20) - 10;
        return sum + Math.max(0, planned + variance);
      }, 0);
      const totalPlannedPeople = generatePersonCount(totalPlanned);
      const totalActualPeople = generatePersonCount(totalActual);

      const rowData: any = {
        dept: dept.name,
        total_hours_planned: totalPlanned,
        total_hours_actual: totalActual,
        total_people_planned: totalPlannedPeople,
        total_people_actual: totalActualPeople
      };

      timePoints.forEach((point) => {
        const plannedHours = generateMockData(dept.id, point);
        const variance = ((getPointNumericValue(point) * 7) % 20) - 10;
        const actualHours = Math.max(0, plannedHours + variance);
        const plannedPeople = generatePersonCount(plannedHours);
        const actualPeople = generatePersonCount(actualHours);

        rowData[`${point}_hours_planned`] = plannedHours;
        rowData[`${point}_hours_actual`] = actualHours;
        rowData[`${point}_people_planned`] = plannedPeople;
        rowData[`${point}_people_actual`] = actualPeople;
      });

      const row = worksheet.addRow(rowData);
      row.height = 25;
      
      // 设置第一列样式
      row.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' };
      row.getCell(1).border = {
        top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
      };

      // 设置数据单元格样式（带背景色）
      for (let i = 2; i <= row.cellCount; i++) {
        const cell = row.getCell(i);
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
        };
        
        // 计划列（偶数列）- 橙色背景
        if (i % 2 === 0) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFEF3EB' }
          };
          cell.font = { color: { argb: 'FFFD892C' } };
        } else {
          // 实际列（奇数列）- 绿色背景
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE7F7EE' }
          };
          cell.font = { color: { argb: 'FF00B853' } };
        }
      }
    });

    // 添加汇总行
    const summaryTotalPlanned = departments.reduce((sum, dept) => {
      return sum + timePoints.reduce((s, point) => s + generateMockData(dept.id, point), 0);
    }, 0);
    const summaryTotalActual = departments.reduce((sum, dept) => {
      return sum + timePoints.reduce((s, point) => {
        const planned = generateMockData(dept.id, point);
        const variance = ((getPointNumericValue(point) * 7) % 20) - 10;
        return s + Math.max(0, planned + variance);
      }, 0);
    }, 0);
    const summaryTotalPlannedPeople = generatePersonCount(summaryTotalPlanned);
    const summaryTotalActualPeople = generatePersonCount(summaryTotalActual);

    const summaryRowData: any = {
      dept: '汇总',
      total_hours_planned: summaryTotalPlanned,
      total_hours_actual: summaryTotalActual,
      total_people_planned: summaryTotalPlannedPeople,
      total_people_actual: summaryTotalActualPeople
    };

    timePoints.forEach((point) => {
      const plannedHours = departments.reduce((sum, dept) => sum + generateMockData(dept.id, point), 0);
      const actualHours = departments.reduce((sum, dept) => {
        const planned = generateMockData(dept.id, point);
        const variance = ((getPointNumericValue(point) * 7) % 20) - 10;
        return sum + Math.max(0, planned + variance);
      }, 0);
      const plannedPeople = generatePersonCount(plannedHours);
      const actualPeople = generatePersonCount(actualHours);

      summaryRowData[`${point}_hours_planned`] = plannedHours;
      summaryRowData[`${point}_hours_actual`] = actualHours;
      summaryRowData[`${point}_people_planned`] = plannedPeople;
      summaryRowData[`${point}_people_actual`] = actualPeople;
    });

    const summaryRow = worksheet.addRow(summaryRowData);
    summaryRow.height = 25;
    
    // 设置汇总行样式（与部门行相同）
    summaryRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' };
    summaryRow.getCell(1).border = {
      top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
    };

    for (let i = 2; i <= summaryRow.cellCount; i++) {
      const cell = summaryRow.getCell(i);
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
      };
      
      // 计划列（偶数列）- 橙色背景
      if (i % 2 === 0) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFEF3EB' }
        };
        cell.font = { color: { argb: 'FFFD892C' } };
      } else {
        // 实际列（奇数列）- 绿色背景
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE7F7EE' }
        };
        cell.font = { color: { argb: 'FF00B853' } };
      }
    }

    // 生成文件并下载
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    // 生成文件名
    const dimensionMap = { day: '日', week: '周', month: '月' };
    const fileName = `排班统计分析_${dimensionMap[timeDimension]}维度_${selectedDate}.xlsx`;
    
    // 使用浏览器下载（浏览器会自动弹出保存对话框）
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // 延迟释放 URL，确保下载完成
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);
  };

  // 根据周数获取一周的7天日期
  function getWeekDates(weekString: string) {
    // weekString格式: "2025-49"
    const [year, weekNum] = weekString.split('-').map(Number);
    
    // 获取该年1月1日
    const jan1 = new Date(year, 0, 1);
    const dayOfWeek = jan1.getDay() || 7; // 将周日从0改为7
    
    // 计算第一周的周一
    const firstMonday = new Date(year, 0, 1 + (8 - dayOfWeek) % 7);
    
    // 计算目标周的周一
    const targetMonday = new Date(firstMonday);
    targetMonday.setDate(firstMonday.getDate() + (weekNum - 1) * 7);
    
    // 生成这一周的7天
    const dates: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(targetMonday);
      date.setDate(targetMonday.getDate() + i);
      dates.push(date);
    }
    
    return dates;
  }

  // 根据时间维度获取时间点数组（用于图表，可能包含额外的点）
  function getTimePoints() {
    if (timeDimension === 'day') {
      // 日维度：根据选择的时间范围按2小时间隔生成时间点
      const [startHour, startMinute] = startTime.split(':').map(Number);
      const [endHour, endMinute] = endTime.split(':').map(Number);
      
      const startTotalMinutes = startHour * 60 + startMinute;
      const endTotalMinutes = endHour * 60 + endMinute;
      
      const points: string[] = [];
      let currentMinutes = startTotalMinutes;
      
      // 添加起始时间
      points.push(`${startHour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}`);
      
      // 每2小时添加一个点
      while (currentMinutes + 120 < endTotalMinutes) {
        currentMinutes += 120;
        const hours = Math.floor(currentMinutes / 60);
        const minutes = currentMinutes % 60;
        points.push(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`);
      }
      
      // 添加结束时间
      points.push(`${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`);
      
      return points;
    } else if (timeDimension === 'week') {
      // 7天：需要8个数据点才能有7个格子（刻度线之间的空间）
      return Array.from({ length: 8 }, (_, i) => i);
    } else {
      // 月维度：根据选择的月份动态计算天数
      const [year, month] = selectedDate.split('-').map(Number);
      // 获取该月的天数（下个月的第0天就是本月最后一天）
      const daysInMonth = new Date(year, month, 0).getDate();
      // 需要 daysInMonth + 1 个数据点才能有 daysInMonth 个格子
      return Array.from({ length: daysInMonth + 1 }, (_, i) => i);
    }
  }

  // 获取表格使用的时间点（不包括额外的点）
  function getTableTimePoints() {
    const points = getTimePoints();
    if (timeDimension === 'week') {
      // 周维度：只返回前7个点（周一到周日）
      return points.slice(0, 7);
    } else if (timeDimension === 'month') {
      // 月维度：返回除最后一个点外的所有点
      return points.slice(0, -1);
    }
    // 日维度：返回除最后一个点外的所有点
    return points.slice(0, -1);
  }

  // 生成模拟数据函数 - 适配不同时间维度
  function generateMockData(deptId: string, timePoint: number | string) {
    // 不同部门使用不同的基数和波动幅度（周维度和月维度的数据范围0-70小时）
    const deptConfig: Record<string, { base: number, amplitude: number, phase: number }> = {
      'group': { base: 50, amplitude: 8, phase: 0 },
      'finance': { base: 45, amplitude: 7, phase: 1 },
      'hr': { base: 42, amplitude: 6, phase: 2 },
      'it': { base: 38, amplitude: 5, phase: 3 },
      'sales': { base: 48, amplitude: 9, phase: 1.5 },
      'ceo': { base: 35, amplitude: 5, phase: 0.5 },
      'fund': { base: 40, amplitude: 6, phase: 1.2 },
      'accounting': { base: 44, amplitude: 7, phase: 2.3 },
      'financing': { base: 42, amplitude: 6, phase: 1.8 },
      'tax': { base: 38, amplitude: 5, phase: 2.5 },
      'audit': { base: 36, amplitude: 5, phase: 3.1 },
    };
    
    const config = deptConfig[deptId] || { base: 150, amplitude: 25, phase: 0 };
    
    let value = 0;
    if (timeDimension === 'day') {
      // 日维度：timePoint是时间字符串（如"10:00"），转换为小时数
      const timeStr = typeof timePoint === 'string' ? timePoint : `${timePoint}:00`;
      const [hours] = timeStr.split(':').map(Number);
      const isWorkHour = hours >= 9 && hours <= 18;
      
      // 返回人数（0-2人范围）
      if (isWorkHour) {
        // 工作时间段返回2人
        value = 2;
      } else {
        // 非工作时间返回0.5人（避免折线断开）
        value = 0.5;
      }
      
      return value;
    } else if (timeDimension === 'week') {
      // 周维度：7天，周末数值较低
      const pointNum = typeof timePoint === 'number' ? timePoint : parseInt(timePoint);
      const isWeekend = pointNum === 6 || pointNum === 7;
      const dayBase = isWeekend ? config.base * 0.3 : config.base;
      const sineWave = Math.sin((pointNum / 7 * Math.PI * 2) + config.phase) * config.amplitude;
      const seed = (deptId.charCodeAt(0) * 20 + pointNum * 5) % 10 - 5;
      value = Math.round(dayBase + sineWave + seed);
    } else {
      // 月维度：31天
      const pointNum = typeof timePoint === 'number' ? timePoint : parseInt(timePoint);
      const sineWave = Math.sin((pointNum / 31 * Math.PI * 2) + config.phase) * config.amplitude;
      const seed = (deptId.charCodeAt(0) * 100 + pointNum * 7) % 12 - 6;
      value = Math.round(config.base + sineWave + seed);
    }
    
    return Math.max(0, Math.min(70, value)); // 限制在0-70范围内
  }

  // 生成人数数据（工时的1/8左右）
  function generatePersonCount(hours: number) {
    return Math.max(1, Math.round(hours / 8 + (Math.random() - 0.5) * 2));
  }

  // 获取时间点的数值（用于随机数生成）
  function getPointNumericValue(point: number | string): number {
    if (typeof point === 'number') {
      return point;
    }
    // 如果是字符串（如"10:00"），提取小时数
    const [hours] = point.split(':').map(Number);
    return hours;
  }

  // 获取时间点的标签
  function getTimePointLabel(point: number | string) {
    if (timeDimension === 'day') {
      // 日维度：point经是格式化的时间字符串
      return typeof point === 'string' ? point : `${point}:00`;
    } else if (timeDimension === 'week') {
      // 周维度：返回具体日期 MM/DD 格式（例如：01/09）
      const pointNum = typeof point === 'number' ? point : parseInt(point);
      const weekDates = getWeekDates(selectedDate);
      const date = weekDates[pointNum];
      if (date) {
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${month}/${day}`;
      }
      return '';
    } else {
      // 月维度：返回纯数字 1、2、3...31（从0开始的索引+1）
      const pointNum = typeof point === 'number' ? point : parseInt(point);
      return (pointNum + 1).toString();
    }
  }

  // 动态生成图表1数据 - 根据选中部门和时间维度
  const getChartData1 = useMemo(() => {
    const timePoints = getTimePoints();
    
    return timePoints.map((point) => {
      const dataPoint: any = { name: getTimePointLabel(point) };
      
      // 为每个选中的部门生成数据
      selectedDepartments.forEach(deptId => {
        dataPoint[deptId] = generateMockData(deptId, point);
      });
      
      return dataPoint;
    });
  }, [selectedDepartments, timeDimension, selectedDate, startTime, endTime]);

  // 动态生成图表2数据 - 合计人数
  const getChartData2 = useMemo(() => {
    const timePoints = getTimePoints();
    
    return timePoints.map((point) => {
      // 计划：所有选中部门的人数总和
      const totalPlanned = selectedDepartments.reduce((sum, deptId) => {
        const hours = generateMockData(deptId, point);
        return sum + hours;
      }, 0);
      
      // 实际：计划值减去一些随机差值（模拟实际少于计划的情况）
      const variance = ((getPointNumericValue(point) * 13) % 10) - 5;
      const totalActual = Math.max(0, Math.min(70, totalPlanned + variance));
      
      return {
        name: getTimePointLabel(point),
        planned: totalPlanned,
        actual: totalActual,
      };
    });
  }, [selectedDepartments, timeDimension, selectedDate, startTime, endTime]);

  // 计算图表2的Y轴配置（凑整并平分为5格）
  const getChart2YAxisConfig = useMemo(() => {
    // 所有维度都动态计算：平分为5个网格（6个刻度）
    const data = getChartData2;
    const maxValue = Math.max(...data.map(d => Math.max(d.planned, d.actual)), 0);
    
    // 凑整逻辑：向上取整到20的倍数
    const roundedMax = Math.ceil(maxValue / 20) * 20;
    const finalMax = roundedMax || 100; // 如果没有数据，默认100
    
    // 平分为5格（6个刻度）
    const step = finalMax / 5;
    const ticks = [0, step, step * 2, step * 3, step * 4, finalMax];
    
    return {
      domain: [0, finalMax] as [number, number],
      ticks: ticks,
    };
  }, [getChartData2]);
  
  // 计算图表1的Y轴配置（周维度和月维度）
  const getChart1YAxisConfig = () => {
    // 周维度和月维度：固定 0-70，均匀分布8个刻度
    if (timeDimension === 'week' || timeDimension === 'month') {
      return {
        domain: [0, 70],
        ticks: [0, 10, 20, 30, 40, 50, 60, 70],
      };
    }
    
    // 日维度：使用动态配置（在组件中处理）
    return null;
  };

  // 获取星期几的简写（用于月维度）
  function getWeekdayShort(point: number | string) {
    if (timeDimension !== 'month') return '';
    const [year, month] = selectedDate.split('-').map(Number);
    const pointNum = typeof point === 'number' ? point : parseInt(point);
    const date = new Date(year, month - 1, pointNum + 1);
    const weekday = date.getDay();
    const weekdayMap = ['日', '一', '二', '三', '四', '五', '六'];
    return weekdayMap[weekday];
  }

  // 获取星期几的中文全称（用于周维度）
  function getWeekdayFull(point: number | string) {
    if (timeDimension !== 'week') return '';
    const weekdayMap = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const pointNum = typeof point === 'number' ? point : parseInt(point);
    return weekdayMap[pointNum] || '';
  }

  // 判断是否为周末
  function isWeekend(point: number | string) {
    if (timeDimension === 'week') {
      const pointNum = typeof point === 'number' ? point : parseInt(point);
      return pointNum === 5 || pointNum === 6; // 周六(索引5)、周日(索引6)，因为周一是索引0
    } else if (timeDimension === 'month') {
      const [year, month] = selectedDate.split('-').map(Number);
      const pointNum = typeof point === 'number' ? point : parseInt(point);
      const date = new Date(year, month - 1, pointNum + 1);
      const weekday = date.getDay();
      return weekday === 0 || weekday === 6; // 周日(0)、周六(6)
    }
    return false;
  }

  // 自定义Tooltip组件
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: '#fff',
            border: '1px solid #fff',
            borderRadius: '4px',
            padding: '10px',
            boxShadow: 'rgba(0, 0, 0, 0.2) 1px 2px 10px',
            color: '#666',
            fontSize: '14px',
            lineHeight: '1',
          }}
        >
          <div style={{ fontSize: '14px', color: '#666', fontWeight: 400, lineHeight: '1' }}>
            {label}
          </div>
          <div style={{ marginTop: '10px' }}>
            {getSelectedDepartments().map((dept, index) => (
              <div key={dept.id} style={{ marginTop: index > 0 ? '10px' : '0', lineHeight: '1' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        marginRight: '4px',
                        borderRadius: '10px',
                        width: '10px',
                        height: '10px',
                        backgroundColor: dept.color,
                      }}
                    ></span>
                    <span style={{ fontSize: '14px', color: '#666', fontWeight: 400, marginLeft: '2px' }}>
                      {dept.name}
                    </span>
                  </div>
                  <span style={{ marginLeft: '20px', fontSize: '14px', color: '#666', fontWeight: 900 }}>
                    {payload[index]?.value || 0}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  // 自定Tooltip for chart2 (合计人数)
  const CustomTooltipChart2 = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: '#fff',
            border: '1px solid #fff',
            borderRadius: '4px',
            padding: '10px',
            boxShadow: 'rgba(0, 0, 0, 0.2) 1px 2px 10px',
            color: '#666',
            fontSize: '14px',
            lineHeight: '1',
          }}
        >
          <div style={{ fontSize: '14px', color: '#666', fontWeight: 400, lineHeight: '1' }}>
            {label}
          </div>
          <div style={{ marginTop: '10px' }}>
            {payload.map((entry: any, index: number) => (
              <div key={index} style={{ marginTop: index > 0 ? '10px' : '0', lineHeight: '1' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        marginRight: '4px',
                        borderRadius: '10px',
                        width: '10px',
                        height: '10px',
                        backgroundColor: entry.stroke,
                      }}
                    ></span>
                    <span style={{ fontSize: '14px', color: '#666', fontWeight: 400, marginLeft: '2px' }}>
                      {entry.dataKey === 'planned' ? '计划组班' : '实际发生'}
                    </span>
                  </div>
                  <span style={{ marginLeft: '20px', fontSize: '14px', color: '#666', fontWeight: 900 }}>
                    {entry.value || 0}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };
  
  // 计算图表2的合计统计
  const getChart2Statistics = useMemo(() => {
    const data = getChartData2;
    const totalPlanned = data.reduce((sum, d) => sum + d.planned, 0);
    const totalActual = data.reduce((sum, d) => sum + d.actual, 0);
    return { totalPlanned, totalActual };
  }, [getChartData2]);

  return (
    <>
      <div className="flex flex-col h-full bg-white min-w-0">
        {/* 页面标题 */}
        <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-[4px] flex-shrink-0 h-[48px]">
          <button onClick={onBack} className="p-1 rounded cursor-pointer">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>排班统计分析</h1>
        </div>

        {/* 可滚动内容区域 */}
        <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
          <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
            <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '130px', paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
            {/* 筛选条件区域 */}
            <div className="mb-6 space-y-4 min-w-0">
              {/* 第一行筛选 */}
              <div className="flex items-center gap-6 flex-wrap">
                {/* 时间维度 */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">时间纬度：</span>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="timeDimension"
                        value="day"
                        checked={timeDimension === 'day'}
                        onChange={() => handleTimeDimensionChange('day')}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm">日</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="timeDimension"
                        value="week"
                        checked={timeDimension === 'week'}
                        onChange={() => handleTimeDimensionChange('week')}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm">周</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="timeDimension"
                        value="month"
                        checked={timeDimension === 'month'}
                        onChange={() => handleTimeDimensionChange('month')}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm">月</span>
                    </label>
                  </div>
                </div>

                {/* 日期选择 */}
                {timeDimension === 'day' ? (
                  <div className="flex items-center" style={{ gap: '10px' }}>
                    <DatePickerNoArrows
                      value={selectedDate}
                      onChange={(date) => setSelectedDate(date)}
                      placeholder="请选择日期"
                    />
                    {/* 时间范围选择器 */}
                    <div className="flex items-center" style={{ gap: '10px' }}>
                      <TimePicker
                        value={startTime}
                        onChange={(time) => setStartTime(time)}
                        placeholder="00:00"
                      />
                      <span className="text-sm text-gray-500">~</span>
                      <TimePicker
                        value={endTime}
                        onChange={(time) => setEndTime(time)}
                        placeholder="23:59"
                      />
                    </div>
                  </div>
                ) : timeDimension === 'week' ? (
                  <WeekPickerNoArrows
                    value={selectedDate}
                    onChange={(date) => setSelectedDate(date)}
                    placeholder="请选择日期"
                  />
                ) : (
                  <MonthPickerNoArrows
                    value={selectedDate}
                    onChange={(date) => setSelectedDate(date)}
                    placeholder="请选择日期"
                  />
                )}

                {/* 选择部门 */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">选择部门</span>
                  <div className="relative">
                    <div
                      className="w-64 h-[32px] pl-1 pr-2 py-1 border border-gray-300 rounded text-sm bg-white cursor-pointer flex items-center gap-1 overflow-hidden"
                      onClick={() => setShowDepartmentSelector(true)}
                    >
                      {selectedDepartments.length === 0 ? (
                        <span className="text-gray-400 text-xs">请选择</span>
                      ) : (
                        <>
                          {getSelectedDepartments().slice(0, 2).map(dept => (
                            <span
                              key={dept.id}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs flex-shrink-0"
                              style={{ backgroundColor: '#FAFAFA', color: '#000000' }}
                            >
                              {dept.name}
                              <X
                                className="w-3 h-3 cursor-pointer transition-colors"
                                style={{ color: '#999999' }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#000000'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#999999'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveDepartment(dept.id);
                                }}
                              />
                            </span>
                          ))}
                          {selectedDepartments.length > 2 && (
                            <span 
                              className="inline-flex items-center px-2 py-1 rounded text-xs flex-shrink-0"
                              style={{ backgroundColor: '#FAFAFA', color: '#000000' }}
                            >
                              + {selectedDepartments.length - 2} ...
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* 第二行：显示选中的部门标签 */}
              {selectedDepartments.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  {getSelectedDepartments().map(dept => (
                    <span
                      key={dept.id}
                      className="inline-block px-3 py-1 rounded text-sm"
                      style={{
                        backgroundColor: dept.bgColor,
                        color: dept.color,
                      }}
                    >
                      {dept.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 图表区域 */}
            <div className="flex gap-5 mb-6 min-w-0 w-full flex-wrap">
              {/* 图表1 */}
              <Card className="p-4 flex-1 shadow-none" style={{ minWidth: '500px' }}>
                <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
                  <h3 className="text-sm font-bold">{timeDimension === 'day' ? '各部门排班人数' : '各部门排班时长'}</h3>
                  <div className="flex items-center gap-4 flex-wrap">
                    {getSelectedDepartments().map(dept => {
                      const isHidden = hiddenDepartments.includes(dept.id);
                      return (
                        <div 
                          key={dept.id} 
                          className="flex items-center gap-1.5 cursor-pointer"
                          onClick={() => toggleDepartmentVisibility(dept.id)}
                        >
                          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                            <path d="M917.333333 475.733333h-151.466666C746.666667 352 640 256 512 256s-234.666667 96-253.866667 219.733333H106.666667c-12.8 0-21.333333 8.533333-21.333334 21.333334v42.666666c0 12.8 8.533333 21.333333 21.333334 21.333334h153.6c23.466667 117.333333 128 206.933333 251.733333 206.933333 123.733333 0 228.266667-89.6 251.733333-209.066667H917.333333c12.8 0 21.333333-8.533333 21.333334-21.333333v-42.666667c0-10.666667-8.533333-19.2-21.333334-19.2zM512 682.666667c-93.866667 0-170.666667-76.8-170.666667-170.666667s76.8-170.666667 170.666667-170.666667 170.666667 76.8 170.666667 170.666667-76.8 170.666667-170.666667 170.666667z" fill={isHidden ? '#D1D5DB' : dept.color} />
                          </svg>
                          <span className="text-xs" style={{ color: isHidden ? '#D1D5DB' : '#374151' }}>{dept.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={getChartData1} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    {selectedDepartments.length > 0 && (
                      <CartesianGrid horizontal={true} vertical={false} stroke="#D1D5DB" strokeDasharray="0" />
                    )}
                    <XAxis 
                      dataKey="name" 
                      tick={timeDimension === 'day' ? { fontSize: 11 } : (props) => <CustomXAxisTick {...props} visibleTicksCount={getTimePoints().length} />}
                      tickLine={{ stroke: '#6B7280', strokeWidth: 1 }}
                      axisLine={{ stroke: '#6B7280' }}
                      interval={0}
                      tickMargin={8}
                    />
                    {timeDimension === 'day' ? (
                      <YAxis 
                        domain={[0, 2]} 
                        ticks={[0, 0.5, 1, 1.5, 2]} 
                        tickFormatter={(value) => `${value}人`} 
                        tick={{ fontSize: 11 }}
                        axisLine={{ stroke: '#6B7280' }}
                        tickLine={false}
                        reversed={false}
                      />
                    ) : (() => {
                      const config = getChart1YAxisConfig();
                      return config ? (
                        <YAxis 
                          type="number"
                          domain={config.domain}
                          ticks={config.ticks}
                          tickFormatter={(value) => `${value}小时`} 
                          tick={{ fontSize: 11 }}
                          allowDataOverflow={false}
                          axisLine={{ stroke: '#6B7280' }}
                          tickLine={false}
                          reversed={false}
                        />
                      ) : (
                        <YAxis 
                          tickFormatter={(value) => `${value.toFixed(value % 1 === 0 ? 0 : 1)}小时`} 
                          tick={{ fontSize: 11 }}
                          axisLine={{ stroke: '#6B7280' }}
                          tickLine={false}
                          reversed={false}
                        />
                      );
                    })()}
                    <Tooltip content={<CustomTooltip />} />
                    {getSelectedDepartments().map(dept => {
                      const isHidden = hiddenDepartments.includes(dept.id);
                      return (
                        <Line 
                          key={dept.id} 
                          type="linear"
                          dataKey={dept.id} 
                          stroke={isHidden ? 'transparent' : dept.color}
                          strokeWidth={2}
                          name={dept.name}
                          dot={false}
                          activeDot={isHidden ? false : { r: 5, fill: '#fff', stroke: dept.color, strokeWidth: 2 }}
                          isAnimationActive={false}
                          connectNulls={true}
                          hide={isHidden}
                        />
                      );
                    })}
                  </LineChart>
                </ResponsiveContainer>
              </Card>

              {/* 图表2 */}
              <Card className="p-4 flex-1 shadow-none" style={{ minWidth: '500px' }}>
                <div className="flex flex-col mb-4">
                  <div className="flex items-center justify-between gap-4">
                    {(timeDimension === 'week' || timeDimension === 'month') ? (() => {
                      const stats = getChart2Statistics;
                      return (
                        <h3 className="text-sm" style={{ visibility: selectedDepartments.length > 0 ? 'visible' : 'hidden' }}>
                          <span style={{ fontSize: '12px', fontWeight: 'normal' }}>计划总合计时：</span>
                          <span style={{ fontSize: '14px', fontWeight: 'bold' }}>{stats.totalPlanned.toFixed(2)}小时</span>
                          <span style={{ fontSize: '12px', fontWeight: 'normal' }}>，实际总合计时：</span>
                          <span style={{ fontSize: '14px', fontWeight: 'bold' }}>{stats.totalActual.toFixed(2)}小时</span>
                        </h3>
                      );
                    })() : (
                      <h3 className="text-sm font-bold">合计</h3>
                    )}
                    {selectedDepartments.length > 0 && (
                      <div className="flex items-center gap-4">
                        <div 
                          className="flex items-center gap-1.5 cursor-pointer"
                          onClick={() => toggleChart2LineVisibility('planned')}
                        >
                          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                            <path d="M917.333333 475.733333h-151.466666C746.666667 352 640 256 512 256s-234.666667 96-253.866667 219.733333H106.666667c-12.8 0-21.333333 8.533333-21.333334 21.333334v42.666666c0 12.8 8.533333 21.333333 21.333334 21.333334h153.6c23.466667 117.333333 128 206.933333 251.733333 206.933333 123.733333 0 228.266667-89.6 251.733333-209.066667H917.333333c12.8 0 21.333333-8.533333 21.333334-21.333333v-42.666667c0-10.666667-8.533333-19.2-21.333334-19.2zM512 682.666667c-93.866667 0-170.666667-76.8-170.666667-170.666667s76.8-170.666667 170.666667-170.666667 170.666667 76.8 170.666667 170.666667-76.8 170.666667-170.666667 170.666667z" fill={hiddenChart2Lines.includes('planned') ? '#D1D5DB' : '#FD892C'} />
                          </svg>
                          <span className="text-xs" style={{ color: hiddenChart2Lines.includes('planned') ? '#D1D5DB' : '#374151' }}>计划排班</span>
                        </div>
                        <div 
                          className="flex items-center gap-1.5 cursor-pointer"
                          onClick={() => toggleChart2LineVisibility('actual')}
                        >
                          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                            <path d="M917.333333 475.733333h-151.466666C746.666667 352 640 256 512 256s-234.666667 96-253.866667 219.733333H106.666667c-12.8 0-21.333333 8.533333-21.333334 21.333334v42.666666c0 12.8 8.533333 21.333333 21.333334 21.333334h153.6c23.466667 117.333333 128 206.933333 251.733333 206.933333 123.733333 0 228.266667-89.6 251.733333-209.066667H917.333333c12.8 0 21.333333-8.533333 21.333334-21.333333v-42.666667c0-10.666667-8.533333-19.2-21.333334-19.2zM512 682.666667c-93.866667 0-170.666667-76.8-170.666667-170.666667s76.8-170.666667 170.666667-170.666667 170.666667 76.8 170.666667 170.666667-76.8 170.666667-170.666667 170.666667z" fill={hiddenChart2Lines.includes('actual') ? '#D1D5DB' : '#00B853'} />
                          </svg>
                          <span className="text-xs" style={{ color: hiddenChart2Lines.includes('actual') ? '#D1D5DB' : '#374151' }}>实际发生</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={getChartData2} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    {selectedDepartments.length > 0 && (
                      <CartesianGrid horizontal={true} vertical={false} stroke="#D1D5DB" strokeDasharray="0" />
                    )}
                    <XAxis 
                      dataKey="name" 
                      tick={timeDimension === 'day' ? { fontSize: 11 } : (props) => <CustomXAxisTick {...props} visibleTicksCount={getTimePoints().length} />}
                      tickLine={{ stroke: '#6B7280', strokeWidth: 1 }}
                      axisLine={{ stroke: '#6B7280' }}
                      interval={0}
                      tickMargin={8}
                    />
                    {(() => {
                      const config = getChart2YAxisConfig;
                      return (
                        <YAxis 
                          type="number"
                          domain={config.domain}
                          ticks={config.ticks}
                          tickFormatter={(value) => `${value}小时`} 
                          tick={{ fontSize: 11 }}
                          allowDataOverflow={false}
                          axisLine={{ stroke: '#6B7280' }}
                          tickLine={false}
                          reversed={false}
                        />
                      );
                    })()}
                    <Tooltip content={<CustomTooltipChart2 />} />
                    {selectedDepartments.length > 0 && (
                      <>
                        {!hiddenChart2Lines.includes('planned') && (
                          <Line 
                            type="linear"
                            dataKey="planned" 
                            stroke="#FD892C" 
                            strokeWidth={2}
                            name="计划" 
                            dot={false}
                            activeDot={{ r: 5, fill: '#fff', stroke: "#FD892C", strokeWidth: 2 }}
                            isAnimationActive={false}
                            connectNulls={true}
                          />
                        )}
                        {!hiddenChart2Lines.includes('actual') && (
                          <Line 
                            type="linear"
                            dataKey="actual" 
                            stroke="#00B853" 
                            strokeWidth={2}
                            name="实际" 
                            dot={false}
                            activeDot={{ r: 5, fill: '#fff', stroke: "#00B853", strokeWidth: 2 }}
                            isAnimationActive={false}
                            connectNulls={true}
                          />
                        )}
                      </>
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* 提示信息 */}
            {timeDimension !== 'day' && (
              <div className="mb-5 flex items-start gap-2 p-3 rounded" style={{ backgroundColor: '#FFFBE7', border: '1px solid #FFFBE7' }}>
                <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-black">
                  "实际发生"根据嘟伴考勤报表中"工作时长"统计。
                </p>
              </div>
            )}

            {/* 表格工具栏 */}
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="inline-block rounded-sm" style={{ width: '26px', height: '20px', backgroundColor: '#FEF3EB' }}></span>
                  <span className="text-sm text-gray-700">计划</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block rounded-sm" style={{ width: '26px', height: '20px', backgroundColor: '#E7F7EE' }}></span>
                  <span className="text-sm text-gray-700">实际</span>
                </div>
              </div>
              <button 
                onClick={handleExportExcel}
                className="px-4 py-2 text-white text-sm rounded transition-colors" 
                style={{ backgroundColor: '#0089FF' }} 
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'} 
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
              >
                Excel导出
              </button>
            </div>

            {/* 数据表格 */}
            <div className="border border-gray-200 rounded relative overflow-x-auto overflow-y-auto" style={{ width: '100%', boxSizing: 'border-box', maxHeight: '600px' }}>
              <table className="border-collapse text-xs" style={{ 
                width: 'max-content',
                tableLayout: 'auto'
              }}>
                {/* 列宽定义 */}
                <colgroup>
                  {/* 第一列：部门名称 */}
                  <col style={{ width: timeDimension === 'week' ? '80px' : '120px' }} />
                  {/* 合计区：4列（工时计划、工时实际、人数计划、人数实际） */}
                  <col style={{ width: '50px' }} />
                  <col style={{ width: '50px' }} />
                  <col style={{ width: '50px' }} />
                  <col style={{ width: '50px' }} />
                  {/* 每个时间点：4列 */}
                  {getTableTimePoints().map((point) => (
                    <Fragment key={`col-${point}`}>
                      <col style={{ width: '50px' }} />
                      <col style={{ width: '50px' }} />
                      <col style={{ width: '50px' }} />
                      <col style={{ width: '50px' }} />
                    </Fragment>
                  ))}
                </colgroup>
                <thead className="sticky top-0 z-20">
                    {/* 第一行表头：日期+星期 */}
                    <tr style={{ backgroundColor: '#F6F6F6' }}>
                      <th 
                        rowSpan={2} 
                        className="px-3 py-2 text-left border border-gray-200 sticky left-0 z-30"
                        style={{ 
                          minWidth: timeDimension === 'week' ? '80px' : '120px', 
                          width: timeDimension === 'week' ? '80px' : '120px',
                          backgroundColor: '#F6F6F6',
                          fontWeight: 'normal'
                        }}
                      >
                        　
                      </th>
                      <th 
                        colSpan={4} 
                        className="px-3 py-2 text-center border border-gray-200 sticky z-30"
                        style={{ 
                          minWidth: '200px', 
                          width: '200px',
                          left: timeDimension === 'week' ? '80px' : '120px',
                          backgroundColor: '#F6F6F6',
                          fontWeight: 'normal',
                          color: '#707273'
                        }}
                      >
                        合计
                      </th>
                      {getTableTimePoints().map((point) => {
                        const isWknd = isWeekend(point);
                        const weekdayFull = getWeekdayFull(point);
                        const weekdayShort = getWeekdayShort(point);
                        const dateLabel = getTimePointLabel(point);
                        
                        return (
                          <th 
                            key={point} 
                            colSpan={4} 
                            className="px-3 py-2 text-center border border-gray-200"
                            style={{ 
                              minWidth: '200px', 
                              width: '200px',
                              backgroundColor: '#F6F6F6',
                              fontWeight: 'normal'
                            }}
                          >
                            <div className="flex flex-col items-center">
                              {timeDimension === 'week' ? (
                                <>
                                  <span style={{ color: isWknd ? '#0068FB' : '#8B8D8D' }}>{weekdayFull}</span>
                                  <span style={{ color: isWknd ? '#0068FB' : '#8B8D8D' }}>{dateLabel}</span>
                                </>
                              ) : timeDimension === 'month' ? (
                                <>
                                  <span style={{ color: isWknd ? '#0068FB' : '#8B8D8D' }}>{dateLabel}</span>
                                  <span style={{ color: isWknd ? '#0068FB' : '#8B8D8D' }}>{weekdayShort}</span>
                                </>
                              ) : (
                                <span>{dateLabel}</span>
                              )}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                    {/* 第二行表头：工时+人数 */}
                    <tr style={{ backgroundColor: '#F6F6F6' }}>
                      <th 
                        colSpan={2} 
                        className="px-3 py-2 text-center border border-gray-200 sticky z-30" 
                        style={{ 
                          minWidth: '100px', 
                          width: '100px',
                          left: timeDimension === 'week' ? '80px' : '120px',
                          backgroundColor: '#F6F6F6',
                          fontWeight: 'normal',
                          color: '#707273'
                        }}
                      >
                        工时
                      </th>
                      <th 
                        colSpan={2} 
                        className="px-3 py-2 text-center border border-gray-200 sticky z-30" 
                        style={{ 
                          minWidth: '100px', 
                          width: '100px',
                          left: timeDimension === 'week' ? '180px' : '220px',
                          backgroundColor: '#F6F6F6',
                          fontWeight: 'normal',
                          color: '#707273'
                        }}
                      >
                        人数
                      </th>
                      {getTableTimePoints().map((point) => (
                        <Fragment key={`header2-${point}`}>
                          <th colSpan={2} className="px-3 py-2 text-center border border-gray-200" style={{ minWidth: '100px', width: '100px', backgroundColor: '#F6F6F6', fontWeight: 'normal', color: '#707273' }}>
                            工时
                          </th>
                          <th colSpan={2} className="px-3 py-2 text-center border border-gray-200" style={{ minWidth: '100px', width: '100px', backgroundColor: '#F6F6F6', fontWeight: 'normal', color: '#707273' }}>
                            人数
                          </th>
                        </Fragment>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDepartments.length === 0 ? (
                      /* 暂无数据 */
                      <tr>
                        <td 
                          colSpan={5 + getTableTimePoints().length * 4} 
                          className="px-3 py-20 text-center text-gray-400 border border-gray-200"
                        >
                          暂无数据
                        </td>
                      </tr>
                    ) : (
                      <>
                        {/* 各部门数据行 */}
                        {getSelectedDepartments().map((dept) => {
                          // 计算该部门的月度合计
                          const monthlyPlannedTotal = getTableTimePoints().reduce((sum, point) => sum + generateMockData(dept.id, point), 0);
                          const monthlyActualTotal = getTableTimePoints().reduce((sum, point) => {
                            const planned = generateMockData(dept.id, point);
                            const variance = ((getPointNumericValue(point) * 7) % 20) - 10;
                            return sum + Math.max(0, planned + variance);
                          }, 0);
                          const monthlyPlannedPeople = generatePersonCount(monthlyPlannedTotal);
                          const monthlyActualPeople = generatePersonCount(monthlyActualTotal);

                          return (
                            <tr key={dept.id} className="hover:bg-gray-50">
                              <td 
                                className="px-3 py-2 text-left border border-gray-200 sticky left-0 bg-white z-30"
                                style={{ minWidth: timeDimension === 'week' ? '80px' : '120px', width: timeDimension === 'week' ? '80px' : '120px' }}
                              >
                                {dept.name}
                              </td>
                              {/* 合计列 - 工时 */}
                              <td 
                                className="px-0 py-0 border border-gray-200 text-center sticky bg-white z-30"
                                style={{
                                  color: '#FD892C',
                                  left: timeDimension === 'week' ? '80px' : '120px'
                                }}
                              >
                                <div 
                                  className="w-full h-full flex items-center justify-center px-2 py-2"
                                  style={{
                                    backgroundColor: 'rgba(253, 137, 44, 0.12)',
                                  }}
                                >
                                  {monthlyPlannedTotal}
                                </div>
                              </td>
                              <td 
                                className="px-0 py-0 border border-gray-200 text-center sticky bg-white z-30"
                                style={{
                                  color: '#00B853',
                                  left: timeDimension === 'week' ? '130px' : '170px'
                                }}
                              >
                                <div 
                                  className="w-full h-full flex items-center justify-center px-2 py-2"
                                  style={{
                                    backgroundColor: 'rgba(0, 184, 83, 0.12)',
                                  }}
                                >
                                  {monthlyActualTotal}
                                </div>
                              </td>
                              {/* 合计列 - 人数 */}
                              <td 
                                className="px-0 py-0 border border-gray-200 text-center sticky bg-white z-30"
                                style={{
                                  color: '#FD892C',
                                  left: timeDimension === 'week' ? '180px' : '220px'
                                }}
                              >
                                <div 
                                  className="w-full h-full flex items-center justify-center px-2 py-2"
                                  style={{
                                    backgroundColor: 'rgba(253, 137, 44, 0.12)',
                                  }}
                                >
                                  {monthlyPlannedPeople}
                                </div>
                              </td>
                              <td 
                                className="px-0 py-0 border border-gray-200 text-center sticky bg-white z-30"
                                style={{
                                  color: '#00B853',
                                  left: timeDimension === 'week' ? '230px' : '270px'
                                }}
                              >
                                <div 
                                  className="w-full h-full flex items-center justify-center px-2 py-2"
                                  style={{
                                    backgroundColor: 'rgba(0, 184, 83, 0.12)',
                                  }}
                                >
                                  {monthlyActualPeople}
                                </div>
                              </td>
                              {/* 每日数据列 */}
                              {getTableTimePoints().map((point) => {
                                const plannedHours = generateMockData(dept.id, point);
                                const variance = ((getPointNumericValue(point) * 7) % 20) - 10;
                                const actualHours = Math.max(0, plannedHours + variance);
                                const plannedPeople = generatePersonCount(plannedHours);
                                const actualPeople = generatePersonCount(actualHours);

                                return (
                                  <Fragment key={`${dept.id}-${point}`}>
                                    {/* 工时 - 计�� */}
                                    <td 
                                      className="px-0 py-0 border border-gray-200 text-center"
                                      style={{
                                        backgroundColor: 'rgba(253, 137, 44, 0.12)',
                                        color: '#FD892C',
                                      }}
                                    >
                                      <div className="w-full h-full flex items-center justify-center px-2 py-2">
                                        {plannedHours}
                                      </div>
                                    </td>
                                    {/* 工时 - 实 */}
                                    <td 
                                      className="px-0 py-0 border border-gray-200 text-center"
                                      style={{
                                        backgroundColor: 'rgba(0, 184, 83, 0.12)',
                                        color: '#00B853',
                                      }}
                                    >
                                      <div className="w-full h-full flex items-center justify-center px-2 py-2">
                                        {actualHours}
                                      </div>
                                    </td>
                                    {/* 人数 - 计划 */}
                                    <td 
                                      className="px-0 py-0 border border-gray-200 text-center"
                                      style={{
                                        backgroundColor: 'rgba(253, 137, 44, 0.12)',
                                        color: '#FD892C',
                                      }}
                                    >
                                      <div className="w-full h-full flex items-center justify-center px-2 py-2">
                                        {plannedPeople}
                                      </div>
                                    </td>
                                    {/* 人数 - 实际 */}
                                    <td 
                                      className="px-0 py-0 border border-gray-200 text-center"
                                      style={{
                                        backgroundColor: 'rgba(0, 184, 83, 0.12)',
                                        color: '#00B853',
                                      }}
                                    >
                                      <div className="w-full h-full flex items-center justify-center px-2 py-2">
                                        {actualPeople}
                                      </div>
                                    </td>
                                  </Fragment>
                                );
                              })}
                            </tr>
                          );
                        })}
                        {/* 汇总行 */}
                        <tr className="hover:bg-gray-50">
                          <td 
                            className="px-3 py-2 text-left border border-gray-200 sticky left-0 bg-white z-30"
                            style={{ minWidth: timeDimension === 'week' ? '80px' : '120px', width: timeDimension === 'week' ? '80px' : '120px' }}
                          >
                            汇总
                          </td>
                          {/* 合计列 - 工时 */}
                          <td 
                            className="px-0 py-0 border border-gray-200 text-center sticky bg-white z-30"
                            style={{
                              color: '#FD892C',
                              left: timeDimension === 'week' ? '80px' : '120px'
                            }}
                          >
                            <div 
                              className="w-full h-full flex items-center justify-center px-2 py-2"
                              style={{
                                backgroundColor: 'rgba(253, 137, 44, 0.12)',
                              }}
                            >
                              {getSelectedDepartments().reduce((sum, dept) => {
                                return sum + getTableTimePoints().reduce((daySum, point) => daySum + generateMockData(dept.id, point), 0);
                              }, 0)}
                            </div>
                          </td>
                          <td 
                            className="px-0 py-0 border border-gray-200 text-center sticky bg-white z-30"
                            style={{
                              color: '#00B853',
                              left: timeDimension === 'week' ? '130px' : '170px'
                            }}
                          >
                            <div 
                              className="w-full h-full flex items-center justify-center px-2 py-2"
                              style={{
                                backgroundColor: 'rgba(0, 184, 83, 0.12)',
                              }}
                            >
                              {getSelectedDepartments().reduce((sum, dept) => {
                                return sum + getTableTimePoints().reduce((daySum, point) => {
                                  const planned = generateMockData(dept.id, point);
                                  const variance = ((getPointNumericValue(point) * 7) % 20) - 10;
                                  return daySum + Math.max(0, planned + variance);
                                }, 0);
                              }, 0)}
                            </div>
                          </td>
                          {/* 合计列 - 人数 */}
                          <td 
                            className="px-0 py-0 border border-gray-200 text-center sticky bg-white z-30"
                            style={{
                              color: '#FD892C',
                              left: timeDimension === 'week' ? '180px' : '220px'
                            }}
                          >
                            <div 
                              className="w-full h-full flex items-center justify-center px-2 py-2"
                              style={{
                                backgroundColor: 'rgba(253, 137, 44, 0.12)',
                              }}
                            >
                              {generatePersonCount(getSelectedDepartments().reduce((sum, dept) => {
                                return sum + getTableTimePoints().reduce((daySum, point) => daySum + generateMockData(dept.id, point), 0);
                              }, 0))}
                            </div>
                          </td>
                          <td 
                            className="px-0 py-0 border border-gray-200 text-center sticky bg-white z-30"
                            style={{
                              color: '#00B853',
                              left: timeDimension === 'week' ? '230px' : '270px'
                            }}
                          >
                            <div 
                              className="w-full h-full flex items-center justify-center px-2 py-2"
                              style={{
                                backgroundColor: 'rgba(0, 184, 83, 0.12)',
                              }}
                            >
                              {generatePersonCount(getSelectedDepartments().reduce((sum, dept) => {
                                return sum + getTableTimePoints().reduce((daySum, point) => {
                                  const planned = generateMockData(dept.id, point);
                                  const variance = ((getPointNumericValue(point) * 7) % 20) - 10;
                                  return daySum + Math.max(0, planned + variance);
                                }, 0);
                              }, 0))}
                            </div>
                          </td>
                          {/* 每日汇总数据列 */}
                          {getTableTimePoints().map((point) => {
                            const dailyPlannedHours = getSelectedDepartments().reduce((sum, dept) => {
                              return sum + generateMockData(dept.id, point);
                            }, 0);
                            const dailyActualHours = getSelectedDepartments().reduce((sum, dept) => {
                              const planned = generateMockData(dept.id, point);
                              const variance = ((getPointNumericValue(point) * 7) % 20) - 10;
                              return sum + Math.max(0, planned + variance);
                            }, 0);
                            const dailyPlannedPeople = generatePersonCount(dailyPlannedHours);
                            const dailyActualPeople = generatePersonCount(dailyActualHours);

                            return (
                              <Fragment key={`summary-${point}`}>
                                {/* 工时 - 计划 */}
                                <td 
                                  className="px-0 py-0 border border-gray-200 text-center"
                                  style={{
                                    backgroundColor: 'rgba(253, 137, 44, 0.12)',
                                    color: '#FD892C',
                                  }}
                                >
                                  <div className="w-full h-full flex items-center justify-center px-2 py-2">
                                    {dailyPlannedHours}
                                  </div>
                                </td>
                                {/* 工时 - 实际 */}
                                <td 
                                  className="px-0 py-0 border border-gray-200 text-center"
                                  style={{
                                    backgroundColor: 'rgba(0, 184, 83, 0.12)',
                                    color: '#00B853',
                                  }}
                                >
                                  <div className="w-full h-full flex items-center justify-center px-2 py-2">
                                    {dailyActualHours}
                                  </div>
                                </td>
                                {/* 人数 - 计划 */}
                                <td 
                                  className="px-0 py-0 border border-gray-200 text-center"
                                  style={{
                                    backgroundColor: 'rgba(253, 137, 44, 0.12)',
                                    color: '#FD892C',
                                  }}
                                >
                                  <div className="w-full h-full flex items-center justify-center px-2 py-2">
                                    {dailyPlannedPeople}
                                  </div>
                                </td>
                                {/* 人数 - 实际 */}
                                <td 
                                  className="px-0 py-0 border border-gray-200 text-center"
                                  style={{
                                    backgroundColor: 'rgba(0, 184, 83, 0.12)',
                                    color: '#00B853',
                                  }}
                                >
                                  <div className="w-full h-full flex items-center justify-center px-2 py-2">
                                    {dailyActualPeople}
                                  </div>
                                </td>
                              </Fragment>
                            );
                          })}
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
            </div>
            </div>
          </div>
        </div>
      </div>

      {/* 部门选择器弹窗 */}
      <DepartmentPersonSelector
        isOpen={showDepartmentSelector}
        onClose={() => setShowDepartmentSelector(false)}
        onConfirm={handleDepartmentConfirm}
        title="选择部门"
        showOnlyDepartments={true}
      />
    </>
  );
}