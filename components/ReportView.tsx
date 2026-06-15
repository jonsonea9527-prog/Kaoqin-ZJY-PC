import { ChevronLeft, ChevronRight, HelpCircle, Calendar, Clock, ChevronDown, Settings, Edit3, X, FileText, Download, Info, Upload, ClipboardList } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { InfoTooltip } from './ui/info-tooltip';
import { InfoPopover } from './ui/info-popover';
import type { ColumnData } from './MonthlySummarySettings';
import { ReportPagination } from './ReportPagination';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Checkbox } from './ui/checkbox';
import { DateRangePicker } from './schedule-enhanced/DateRangePicker';
import { ExportRecordsDrawer, ExportRecord } from './shared/ExportRecordsDrawer';
import { StandardDrawer } from './shared/StandardDrawer';
import { toast } from 'sonner@2.0.3';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { PersonRoleSelector, SelectedItem } from './schedule-enhanced/shared/PersonRoleSelector';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from './schedule-enhanced/shared/AttendanceGroupSelector';
import { PersonSelectorModal } from './schedule-enhanced/PersonSelectorModal';
import { SelectShiftModal, type Shift } from './attendance/groups/SelectShiftModal';
import clockTimeImage from 'figma:asset/10cd3c1140b4f189fff9fd31e52e1c720367f95f.png';
import attendanceShiftImage from 'figma:asset/6f94a3580f6983764f920c5e37d4dc415af8feed.png';
import statisticsShiftImage from 'figma:asset/750ae74ddad279b49b0ae78c70155cd1b283739c.png';
import annualEmptyStateImage from 'figma:asset/31540f99d1eeec672402513b5f7cdd5cd54aa3b6.png';
import clockTimeExampleImage from 'figma:asset/79d0586a83db0ff21cd197ef1da2f86d6b59e9ed.png';
import attendanceShiftExampleImage from 'figma:asset/6d3c2538a9a14f35f0f09e3e30c5dce942f8df90.png';
import statisticsShiftExampleImage from 'figma:asset/b135480aa8816e2d3bc21665d485b5bb99dbfde5.png';

interface ReportViewProps {
  onBack: () => void;
  onEdit?: () => void; // 编辑报表回调
  columns: ColumnData[];
  reportType?: 'daily' | 'monthly' | 'annual' | 'overtime' | 'leaveBusinessTrip' | 'abnormal';
}

export function ReportView({ onBack, onEdit, columns, reportType }: ReportViewProps) {
  const [startDate, setStartDate] = useState('2025-12-01');
  const [endDate, setEndDate] = useState('2025-12-05');
  const [includeResigned, setIncludeResigned] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10); // 默认10条/页
  const [showExportRecordDialog, setShowExportRecordDialog] = useState(false);
  const [showClockTime, setShowClockTime] = useState(true); // 打卡时间
  const [showAttendanceShift, setShowAttendanceShift] = useState(true); // 出勤班次
  const [showStatisticsShift, setShowStatisticsShift] = useState(false); // 统计班次
  const [showReportDescription, setShowReportDescription] = useState(false); // 报表说明侧边栏
  const [showSelectShiftModal, setShowSelectShiftModal] = useState(false); // 选择班次弹窗
  const [selectedShifts, setSelectedShifts] = useState<Shift[]>([]); // 已选择的班次
  
  // 人员范围相关状态 - 复用批量导出报表的逻辑
  const [companySelectType, setCompanySelectType] = useState<'company' | 'attendanceGroup' | 'department' | 'resigned'>('company');
  const [selectedDepartmentPersons, setSelectedDepartmentPersons] = useState<SelectedItem[]>([]);
  const [selectedAttendanceGroups, setSelectedAttendanceGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [selectedResignedPersons, setSelectedResignedPersons] = useState<any[]>([]);
  const [showPersonRoleSelector, setShowPersonRoleSelector] = useState(false);
  const [showAttendanceGroupSelector, setShowAttendanceGroupSelector] = useState(false);
  const [showResignedPersonSelector, setShowResignedPersonSelector] = useState(false);

  // 表格横向滚动相关状态
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const [scrollThumbLeft, setScrollThumbLeft] = useState(0);
  const [scrollThumbWidth, setScrollThumbWidth] = useState(100);
  const isDraggingThumb = useRef(false);

  // 导出记录数据 - 改为状态管理
  const [exportRecords, setExportRecords] = useState<ExportRecord[]>([
    {
      id: 1,
      tableName: '年度汇总',
      createTime: '2025-11-28',
      dateRange: '2024-11-28-2025-11-27',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: false
    },
    {
      id: 2,
      tableName: '年度汇总',
      createTime: '2025-11-28',
      dateRange: '2024-11-28-2025-11-27',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: false
    },
    {
      id: 3,
      tableName: '加班报表',
      createTime: '2025-11-27',
      dateRange: '2025-11-01-2025-11-27',
      personnel: '全公司',
      exportStatus: 'success',
      supportDingTalk: true
    },
  ]);

  // 渲染考勤组标签 - 完全复用批量导出报表的标签样式
  const renderAttendanceGroupTags = () => {
    const totalCount = selectedAttendanceGroups.length;
    
    // 大于4个标签时，只显示前4个 + 一个"+N个..."标签
    if (totalCount > 4) {
      const displayGroups = selectedAttendanceGroups.slice(0, 4);
      const remainingCount = totalCount - 4;
      
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayGroups.map(group => (
            <div 
              key={group.id} 
              className="flex items-center rounded"
              style={{ 
                backgroundColor: '#EEEFF0',
                padding: '2px',
                fontSize: '14px',
                height: '24px',
                lineHeight: '24px',
                gap: '4px',
                flexShrink: 1,
                minWidth: 0
              }}
            >
              <svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 800.000000 800.000000" preserveAspectRatio="xMidYMid meet" style={{ flexShrink: 0 }}>
                <g transform="translate(83.058541,742.239345) scale(0.081969,-0.081969)" fill="#333333" stroke="none">
                  <path d="M3315 6580 c-461 -49 -847 -321 -1039 -731 -90 -193 -122 -355 -113 -578 6 -171 33 -288 96 -433 173 -394 507 -665 924 -748 124 -25 342 -27 472 -4 527 91 951 525 1031 1054 80 534 -195 1058 -688 1309 -208 105 -462 154 -683 131z m325 -441 c232 -58 443 -232 550 -454 69 -142 85 -212 83 -370 0 -110 -4 -143 -27 -218 -48 -161 -117 -269 -247 -390 -223 -208 -547 -275 -843 -176 -265 88 -475 309 -548 578 -17 60 -21 106 -21 216 -1 124 2 150 26 228 47 154 115 265 228 373 106 101 225 169 362 209 131 38 297 39 437 4z"/>
                  <path d="M5195 6131 c-74 -34 -125 -111 -125 -187 0 -20 19 -96 41 -168 59 -188 79 -291 86 -457 6 -154 -4 -278 -37 -430 -48 -226 -159 -468 -265 -584 -64 -69 -86 -116 -86 -180 0 -63 26 -120 72 -159 17 -15 111 -67 208 -116 270 -136 428 -248 571 -406 160 -175 279 -424 327 -687 23 -121 23 -437 0 -587 -16 -109 -13 -150 15 -205 76 -145 301 -136 378 15 43 85 64 541 35 765 -82 625 -410 1088 -1000 1410 -38 21 -71 39 -72 40 -2 1 17 36 40 78 97 168 182 436 218 681 37 254 24 543 -36 780 -48 193 -86 297 -124 340 -66 73 -163 95 -246 57z"/>
                  <path d="M3128 3730 c-631 -47 -1164 -239 -1473 -532 -160 -151 -277 -341 -326 -528 -30 -111 -33 -312 -6 -410 49 -182 176 -340 337 -419 170 -82 25 -76 1750 -76 1726 0 1612 -5 1766 75 313 162 435 513 312 894 -94 292 -344 554 -698 731 -244 123 -555 209 -895 251 -153 18 -597 26 -767 14z m587 -420 c412 -30 781 -140 1040 -308 98 -64 242 -212 283 -289 55 -105 72 -167 72 -262 0 -103 -18 -149 -77 -202 -76 -68 34 -64 -1618 -64 l-1500 0 -57 27 c-162 76 -182 297 -47 525 45 75 166 196 259 258 261 173 681 292 1120 318 132 8 396 6 525 -3z"/>
                </g>
              </svg>
              <span 
                style={{ 
                  color: '#333333',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0
                }}
              >
                {group.name}
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: '24px',
              padding: '0 8px',
              backgroundColor: '#EEEFF0',
              borderRadius: '2px',
              fontSize: '14px',
              color: '#333333',
              flexShrink: 0
            }}
          >
            +{remainingCount}个...
          </div>
        </div>
      );
    }
    
    // ≤4个标签时，显示全部标签
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedAttendanceGroups.map(group => (
          <div 
            key={group.id} 
            className="flex items-center rounded"
            style={{ 
              backgroundColor: '#EEEFF0',
              padding: '2px',
              fontSize: '14px',
              height: '24px',
              lineHeight: '24px',
              gap: '4px',
              flexShrink: 1,
              minWidth: 0
            }}
          >
            <svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 800.000000 800.000000" preserveAspectRatio="xMidYMid meet" style={{ flexShrink: 0 }}>
              <g transform="translate(83.058541,742.239345) scale(0.081969,-0.081969)" fill="#333333" stroke="none">
                <path d="M3315 6580 c-461 -49 -847 -321 -1039 -731 -90 -193 -122 -355 -113 -578 6 -171 33 -288 96 -433 173 -394 507 -665 924 -748 124 -25 342 -27 472 -4 527 91 951 525 1031 1054 80 534 -195 1058 -688 1309 -208 105 -462 154 -683 131z m325 -441 c232 -58 443 -232 550 -454 69 -142 85 -212 83 -370 0 -110 -4 -143 -27 -218 -48 -161 -117 -269 -247 -390 -223 -208 -547 -275 -843 -176 -265 88 -475 309 -548 578 -17 60 -21 106 -21 216 -1 124 2 150 26 228 47 154 115 265 228 373 106 101 225 169 362 209 131 38 297 39 437 4z"/>
                <path d="M5195 6131 c-74 -34 -125 -111 -125 -187 0 -20 19 -96 41 -168 59 -188 79 -291 86 -457 6 -154 -4 -278 -37 -430 -48 -226 -159 -468 -265 -584 -64 -69 -86 -116 -86 -180 0 -63 26 -120 72 -159 17 -15 111 -67 208 -116 270 -136 428 -248 571 -406 160 -175 279 -424 327 -687 23 -121 23 -437 0 -587 -16 -109 -13 -150 15 -205 76 -145 301 -136 378 15 43 85 64 541 35 765 -82 625 -410 1088 -1000 1410 -38 21 -71 39 -72 40 -2 1 17 36 40 78 97 168 182 436 218 681 37 254 24 543 -36 780 -48 193 -86 297 -124 340 -66 73 -163 95 -246 57z"/>
                <path d="M3128 3730 c-631 -47 -1164 -239 -1473 -532 -160 -151 -277 -341 -326 -528 -30 -111 -33 -312 -6 -410 49 -182 176 -340 337 -419 170 -82 25 -76 1750 -76 1726 0 1612 -5 1766 75 313 162 435 513 312 894 -94 292 -344 554 -698 731 -244 123 -555 209 -895 251 -153 18 -597 26 -767 14z m587 -420 c412 -30 781 -140 1040 -308 98 -64 242 -212 283 -289 55 -105 72 -167 72 -262 0 -103 -18 -149 -77 -202 -76 -68 34 -64 -1618 -64 l-1500 0 -57 27 c-162 76 -182 297 -47 525 45 75 166 196 259 258 261 173 681 292 1120 318 132 8 396 6 525 -3z"/>
              </g>
            </svg>
            <span 
              style={{ 
                color: '#333333',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                minWidth: 0
              }}
            >
              {group.name}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // 渲染部门/人员标签 - 完全复用批量导出报表的标签样式
  const renderDepartmentPersonTags = () => {
    const totalCount = selectedDepartmentPersons.length;
    
    // 大于4个人员时的显示逻辑
    if (totalCount > 4) {
      const displayPersons = selectedDepartmentPersons.slice(0, 4);
      const remainingCount = totalCount - 4;
      
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayPersons.map(person => (
            <div 
              key={person.id}
              className="flex items-center rounded"
              style={{ 
                backgroundColor: '#EEEFF0', 
                padding: '2px 8px',
                fontSize: '14px',
                height: '24px',
                lineHeight: '24px',
                gap: '4px',
                flexShrink: 1,
                minWidth: 0
              }}
            >
              {person.type === 'department' ? (
                <svg t="1769742971761" className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                  <path d="M882.377 667.32h-59.739V512c0-19.775-16.067-35.843-35.842-35.843h-250.9V356.681h59.737c19.776 0 35.843-16.068 35.843-35.843V153.57c0-19.775-16.067-35.843-35.843-35.843H428.367c-19.776 0-35.843 16.068-35.843 35.843v167.267c0 19.775 16.067 35.843 35.843 35.843h59.738v119.476h-250.9c-19.776 0-35.843 16.068-35.843 35.843v155.32h-59.739c-19.775 0-35.842 16.067-35.842 35.842V870.43c0 19.775 16.067 35.843 35.842 35.843H308.89c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371h-59.738c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.266c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371H715.11c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.267c19.775 0 35.842-16.068 35.842-35.843V703.162c0-19.775-16.067-35.843-35.842-35.843zM440.314 165.518h143.372V308.89H440.314V165.52z m-143.371 549.59v143.372H153.57V715.11h143.372z m286.743 143.372H440.314V715.11h143.372V858.48z m286.743 0H727.057V715.11H870.43V858.48z" fill="#333333"></path>
                </svg>
              ) : (
                <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                  <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
                </svg>
              )}
              <span 
                style={{ 
                  color: '#333333',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0
                }}
              >
                {person.name}
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: '24px',
              padding: '0 8px',
              backgroundColor: '#EEEFF0',
              borderRadius: '2px',
              fontSize: '14px',
              color: '#333333',
              flexShrink: 0
            }}
          >
            +{remainingCount}个...
          </div>
        </div>
      );
    }
    
    // ≤4个人员时的显示逻辑
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedDepartmentPersons.map(person => (
          <div 
            key={person.id}
            className="flex items-center rounded"
            style={{ 
              backgroundColor: '#EEEFF0', 
              padding: '2px 8px',
              fontSize: '14px',
              height: '24px',
              lineHeight: '24px',
              gap: '4px',
              flexShrink: 1,
              minWidth: 0
            }}
          >
            {person.type === 'department' ? (
              <svg t="1769742971761" className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M882.377 667.32h-59.739V512c0-19.775-16.067-35.843-35.842-35.843h-250.9V356.681h59.737c19.776 0 35.843-16.068 35.843-35.843V153.57c0-19.775-16.067-35.843-35.843-35.843H428.367c-19.776 0-35.843 16.068-35.843 35.843v167.267c0 19.775 16.067 35.843 35.843 35.843h59.738v119.476h-250.9c-19.776 0-35.843 16.068-35.843 35.843v155.32h-59.739c-19.775 0-35.842 16.067-35.842 35.842V870.43c0 19.775 16.067 35.843 35.842 35.843H308.89c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371h-59.738c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.266c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371H715.11c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.267c19.775 0 35.842-16.068 35.842-35.843V703.162c0-19.775-16.067-35.843-35.842--35.843zM440.314 165.518h143.372V308.89H440.314V165.52z m-143.371 549.59v143.372H153.57V715.11h143.372z m286.743 143.372H440.314V715.11h143.372V858.48z m286.743 0H727.057V715.11H870.43V858.48z" fill="#333333"></path>
              </svg>
            ) : (
              <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
              </svg>
            )}
            <span 
              style={{ 
                color: '#333333',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                minWidth: 0
              }}
            >
              {person.name}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // 渲染已离职人员标签 - 完全复用批量导出报表的标签样式
  const renderResignedPersonTags = () => {
    const totalCount = selectedResignedPersons.length;
    
    // 大于4个人员时的显示逻辑
    if (totalCount > 4) {
      const displayPersons = selectedResignedPersons.slice(0, 4);
      const remainingCount = totalCount - 4;
      
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayPersons.map(person => (
            <div 
              key={person.id}
              className="flex items-center rounded"
              style={{ 
                backgroundColor: '#EEEFF0', 
                padding: '2px 8px',
                fontSize: '14px',
                height: '24px',
                lineHeight: '24px',
                gap: '4px',
                flexShrink: 1,
                minWidth: 0
              }}
            >
              <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
              </svg>
              <span 
                style={{ 
                  color: '#333333',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0
                }}
              >
                {person.name}
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: '24px',
              padding: '0 8px',
              backgroundColor: '#EEEFF0',
              borderRadius: '2px',
              fontSize: '14px',
              color: '#333333',
              flexShrink: 0
            }}
          >
            +{remainingCount}个...
          </div>
        </div>
      );
    }
    
    // ≤4个人员时的显示逻辑
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedResignedPersons.map(person => (
          <div 
            key={person.id}
            className="flex items-center rounded"
            style={{ 
              backgroundColor: '#EEEFF0', 
              padding: '2px 8px',
              fontSize: '14px',
              height: '24px',
              lineHeight: '24px',
              gap: '4px',
              flexShrink: 1,
              minWidth: 0
            }}
          >
            <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
              <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
            </svg>
            <span 
              style={{ 
                color: '#333333',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                minWidth: 0
              }}
            >
              {person.name}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // 日期格式化函数：将日期转换为"26-02-02星期一"格式
  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const year = date.getFullYear().toString().slice(2); // 取后两位年份
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const weekDay = weekDays[date.getDay()];
    return `${year}-${month}-${day}${weekDay}`;
  };

  // 判断是否为周末
  const isWeekend = (dateStr: string): boolean => {
    const date = new Date(dateStr);
    const day = date.getDay();
    return day === 0 || day === 6; // 0是星期日，6是星期六
  };

  // 处理横向滚动条
  const updateScrollThumb = () => {
    if (!tableContainerRef.current || !scrollTrackRef.current) return;
    
    const container = tableContainerRef.current;
    const scrollLeft = container.scrollLeft;
    const scrollWidth = container.scrollWidth;
    const clientWidth = container.clientWidth;
    const trackWidth = scrollTrackRef.current.clientWidth;
    
    // 计算滑块宽度和位置
    const thumbWidth = Math.max((clientWidth / scrollWidth) * trackWidth, 30); // 最小30px
    const thumbLeft = (scrollLeft / scrollWidth) * trackWidth;
    
    setScrollThumbWidth(thumbWidth);
    setScrollThumbLeft(thumbLeft);
  };

  // 监听表格容器滚动
  useEffect(() => {
    const container = tableContainerRef.current;
    if (!container) return;
    
    container.addEventListener('scroll', updateScrollThumb);
    window.addEventListener('resize', updateScrollThumb);
    
    // 初始化滑块
    updateScrollThumb();
    
    return () => {
      container.removeEventListener('scroll', updateScrollThumb);
      window.removeEventListener('resize', updateScrollThumb);
    };
  }, [columns]);

  // 处理滑块拖动
  const handleThumbMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingThumb.current = true;
    
    const startX = e.clientX;
    const startLeft = scrollThumbLeft;
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingThumb.current || !tableContainerRef.current || !scrollTrackRef.current) return;
      
      const deltaX = e.clientX - startX;
      const trackWidth = scrollTrackRef.current.clientWidth;
      const container = tableContainerRef.current;
      const scrollWidth = container.scrollWidth;
      
      const newThumbLeft = Math.max(0, Math.min(startLeft + deltaX, trackWidth - scrollThumbWidth));
      const scrollLeft = (newThumbLeft / trackWidth) * scrollWidth;
      
      container.scrollLeft = scrollLeft;
    };
    
    const handleMouseUp = () => {
      isDraggingThumb.current = false;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // 处理滚动条轨道点击
  const handleTrackClick = (e: React.MouseEvent) => {
    if (!tableContainerRef.current || !scrollTrackRef.current) return;
    if (e.target !== scrollTrackRef.current) return; // 只响应轨道点击，不响应滑块点击
    
    const trackRect = scrollTrackRef.current.getBoundingClientRect();
    const clickX = e.clientX - trackRect.left;
    const trackWidth = scrollTrackRef.current.clientWidth;
    const container = tableContainerRef.current;
    const scrollWidth = container.scrollWidth;
    
    const targetScrollLeft = (clickX / trackWidth) * scrollWidth - (container.clientWidth / 2);
    container.scrollLeft = targetScrollLeft;
  };

  // 生成模拟数据函数 - 使用确定性算法避免数据变化
  const getMockCellData = (columnName: string, rowIndex: number): string => {
    const mockDepartments = ['技术部', '产品部', '运营部', '市场部', '人事部', '财务部', '设计部', '测试部', '销售部', '客服部'];
    const mockAttendanceGroups = ['正常班', '早班', '晚班', '弹性班', '两班倒', '三班倒'];
    const mockJobNumbers = ['E10001', 'E10002', 'E10003', 'E10004', 'E10005', 'E10006', 'E10007', 'E10008', 'E10009', 'E10010', 
                           'E10011', 'E10012', 'E10013', 'E10014', 'E10015', 'E10016', 'E10017', 'E10018', 'E10019', 'E10020'];
    const mockPositions = ['高级工程师', '工程师', '初级工程师', '产品经理', '产品专员', '运营经理', '运营专员', 
                          '市场经理', '市场专员', '设计师', 'UI设计师', '测试工程师', '销售经理', '销售专员', 
                          '客服主管', '客服专员', '人事经理', '人事专员', '财务经理', '财务专员'];
    const mockNames = ['张伟', '李娜', '王芳', '刘洋', '陈静', '杨磊', '赵敏', '黄强', '周涛', '吴丽',
                      '徐杰', '孙萍', '马超', '朱峰', '胡明', '郭艳', '林浩', '何欣', '高飞', '罗婷',
                      '梁勇', '宋丽', '郑强', '���娟', '韩冰', '曹磊', '薛芳', '邓涛', '冯静', '苏伟'];
    
    // 使用确定性算法生成固定数据，避免使用 Math.random()
    const deterministicValue = (base: number, range: number) => {
      return base + (rowIndex % range);
    };
    
    // 确定性生成小数
    const deterministicDecimal = (base: number, intRange: number, decimal: number) => {
      const intPart = base + (rowIndex % intRange);
      return `${intPart}.${decimal}`;
    };
    
    switch (columnName) {
      case '姓名':
        return mockNames[rowIndex % mockNames.length];
      case '考勤组':
        return mockAttendanceGroups[rowIndex % mockAttendanceGroups.length];
      case '部门':
        return mockDepartments[rowIndex % mockDepartments.length];
      case '工号':
        return mockJobNumbers[rowIndex % mockJobNumbers.length];
      case '职位':
        return mockPositions[rowIndex % mockPositions.length];
      case '出勤班次':
        return mockAttendanceGroups[rowIndex % mockAttendanceGroups.length];
      case '出勤天数':
        return deterministicValue(20, 3).toString();
      case '应出勤天数':
        return deterministicValue(22, 2).toString();
      case '实际出勤天数':
        return deterministicValue(20, 3).toString();
      case '正常出勤天数':
        return deterministicValue(19, 3).toString();
      case '迟到次数':
        return (rowIndex % 4).toString();
      case '迟到时长':
      case '迟到时长(分钟)':
        return ((rowIndex * 7) % 45).toString();
      case '早退次数':
        return (rowIndex % 3).toString();
      case '早退时长':
      case '早退时长(分钟)':
        return ((rowIndex * 5) % 30).toString();
      case '缺卡次数':
        return (rowIndex % 3).toString();
      case '上班缺卡次数':
        return (rowIndex % 2).toString();
      case '下班缺卡次数':
        return ((rowIndex + 1) % 2).toString();
      case '请假天数':
        return ((rowIndex * 3) % 6).toString();
      case '病假天数':
        return (rowIndex % 3).toString();
      case '事假天数':
        return ((rowIndex + 1) % 3).toString();
      case '年假天数':
        return ((rowIndex * 2) % 5).toString();
      case '调休天数':
        return (rowIndex % 4).toString();
      case '婚假天数':
        return rowIndex % 10 === 0 ? '3' : '0';
      case '产假天数':
        return rowIndex % 15 === 0 ? '98' : '0';
      case '陪产假天数':
        return rowIndex % 12 === 0 ? '15' : '0';
      case '丧假天数':
        return rowIndex % 20 === 0 ? '3' : '0';
      case '其他假期天数':
        return (rowIndex % 5).toString();
      case '旷工天数':
        return rowIndex % 8 === 0 ? '1' : '0';
      case '旷工时长':
        return rowIndex % 8 === 0 ? deterministicValue(4, 8).toString() : '0';
      case '加班时长':
        return deterministicDecimal(8, 20, (rowIndex * 5) % 10);
      case '加班时长-按加班规则计算':
        return deterministicDecimal(7, 18, (rowIndex * 3) % 10);
      case '加班总时长':
        return deterministicDecimal(10, 30, (rowIndex * 7) % 10);
      case '工作日加班':
      case '工作日（转加班费）':
        return deterministicDecimal(3, 10, (rowIndex * 2) % 10);
      case '休息日加班':
      case '休息日（转加班费）':
        return deterministicDecimal(2, 8, (rowIndex * 4) % 10);
      case '节假日加班':
      case '节假日（转加班费）':
        return deterministicDecimal(1, 5, (rowIndex * 6) % 10);
      case '工作日（转调休）':
        return deterministicDecimal(2, 8, (rowIndex * 3) % 10);
      case '休息日（转调休）':
        return deterministicDecimal(1, 6, (rowIndex * 5) % 10);
      case '节假日（转调休）':
        return deterministicDecimal(0, 4, (rowIndex * 7) % 10);
      case '工作时长':
      case '工作时长(小时)':
        return deterministicDecimal(160, 40, (rowIndex * 5) % 10);
      case '实际工作时长':
        return deterministicDecimal(158, 38, (rowIndex * 4) % 10);
      case '标准工作时长':
        return '176.0';
      case '工作时长差异':
        const diff = deterministicValue(-18, 37);
        return diff > 0 ? `+${diff}.0` : `${diff}.0`;
      case '出差时长':
      case '出差天数':
        return ((rowIndex * 2) % 8).toString();
      case '外出时长':
      case '外出时长(小时)':
        return deterministicDecimal(1, 8, (rowIndex * 3) % 10);
      case '外出次数':
        return (rowIndex % 5).toString();
      case '严重迟到次数':
        return (rowIndex % 2).toString();
      case '严重迟到时长':
        return ((rowIndex * 11) % 90).toString();
      case '休息天数':
        return deterministicValue(8, 2).toString();
      case '异常天数':
        return (rowIndex % 4).toString();
      case '缺卡天数':
        return (rowIndex % 3).toString();
      case '打卡次数':
        return deterministicValue(40, 10).toString();
      case '缺卡次数':
        return (rowIndex % 4).toString();
      case '正常打卡次数':
        return deterministicValue(38, 8).toString();
      case '迟到打卡次数':
        return (rowIndex % 4).toString();
      case '早退打卡次数':
        return (rowIndex % 3).toString();
      case '外勤打卡次数':
        return (rowIndex % 6).toString();
      case '补卡次数':
        return (rowIndex % 3).toString();
      case '补卡申请次数':
        return (rowIndex % 4).toString();
      case '加班申请次数':
        return ((rowIndex + 1) % 5).toString();
      case '请假申请次数':
        return (rowIndex % 4).toString();
      case '休息时长':
        return deterministicDecimal(1, 2, 5).toString();
      case '班次1':
      case '班次2':
      case '班次3':
        return mockAttendanceGroups[(rowIndex + parseInt(columnName.slice(-1))) % mockAttendanceGroups.length];
      case '请假':
        return ((rowIndex * 3) % 6).toString();
      case '考勤结果':
        const results = ['正常', '迟到', '早退', '缺卡', '旷工'];
        return results[rowIndex % results.length];
      default:
        return '-';
    }
  };

  // 处理导出报表
  const handleExportReport = () => {
    // 生成当前时间字符串
    const now = new Date();
    const createTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    // 生成人员范围文本
    let personnelText = '全公司';
    if (companySelectType === 'attendanceGroup' && selectedAttendanceGroups.length > 0) {
      personnelText = selectedAttendanceGroups.map(g => g.name).join('、');
    } else if (companySelectType === 'department' && selectedDepartmentPersons.length > 0) {
      personnelText = selectedDepartmentPersons.map(p => p.name).join('、');
    } else if (companySelectType === 'resigned' && selectedResignedPersons.length > 0) {
      personnelText = selectedResignedPersons.map(p => p.name).join('、');
    }
    
    // 创建新的导出记录（导出中状态）
    const newRecord: ExportRecord = {
      id: Math.max(...exportRecords.map(r => r.id), 0) + 1,
      tableName: '月度汇总', // 可以根据实际报表类型动态设置
      createTime,
      dateRange: `${startDate}~${endDate}`,
      personnel: personnelText,
      exportStatus: 'exporting',
      estimatedTime: 3,
      supportDingTalk: true
    };
    
    setExportRecords(prev => [newRecord, ...prev]);
    setShowExportRecordDialog(true);
    
    setTimeout(() => {
      setExportRecords(prev => prev.map(record => 
        record.id === newRecord.id 
          ? { ...record, exportStatus: 'success' as const, estimatedTime: undefined }
          : record
      ));
      
      const csvContent = [
        ['报表名称', '日期范围', '人员范围', '导出时间', '状态'],
        [newRecord.tableName, newRecord.dateRange, newRecord.personnel, createTime, '导出成功']
      ].map(row => row.join(',')).join('\n');
      
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
      
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${newRecord.tableName}_${createTime.replace(/[:：\s]/g, '_')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('导出成功！');
    }, 3000);
  };

  const columnDescriptionMap: Record<string, string> = {
    '姓名': '员工的姓名',
    '工号': '员工工号',
    '部门': '员工所属部门',
    '职位': '员工职位',
    '考勤组': '员��所属考勤组',
    '排班类型': '员工的排班类型',
    '班次': '员工当天的班次名称',
    '日期': '考勤日期',
    '星期': '考勤日期对应的星期',
    '打卡时间': '员工��卡的具体时间',
    '打卡结果': '打卡结果',
    '考勤结果': '当天的考勤结果汇总',
    '应出勤天数': '员工在统计周期内应该出勤的天数',
    '实际出勤天数': '员工实际出勤的天数',
    '出勤工时': '员工实际工作的小时数',
    '工作时长': '员工的工作时长',
    '迟到次数': '迟到的次数',
    '迟到时长': '迟到的总时长',
    '早退次数': '早退的次数',
    '早退时长': '早退的总时长',
    '旷工次数': '旷工的次数',
    '旷工时长': '旷工的总时长',
    '缺卡次数': '忘记打卡的次数',
    '请假天数': '请假的总天数',
    '请假时长': '请假的总小时数',
    '年假': '使用的年假天数',
    '事假': '使用的事假天数',
    '病假': '使用的病假天数',
    '调休': '使用的调休天数',
    '加班时长': '加班的总小时数',
    '工作日加班': '工作日加班的小时数',
    '休息日加班': '休息日加班的小时数',
    '节假日加班': '节假日加班的小时数',
    '出差天数': '出差的总天数',
    '外出时长': '外出的总小时数',
    '备注': '其他备注信息',
    '更新时间': '数据最后更新的时间'
  };

  // 生成报表说明数据 - 展开 title 类型的列
  const reportDescriptionData = columns.flatMap(col => {
    // 如果是字符串类型的列，直接返回
    if (typeof col === 'string') {
      return [{
        columnName: col,
        description: columnDescriptionMap[col] || '暂无说明'
      }];
    }
    // 如果是 title 类型，展开 children
    if (col.type === 'title' && col.children) {
      return col.children.map(childName => ({
        columnName: childName,
        description: columnDescriptionMap[childName] || '暂无说明'
      }));
    }
    // 其他对象类型（如普通列对象）
    return [{
      columnName: col.name,
      description: columnDescriptionMap[col.name] || '暂无说明'
    }];
  });

  const totalRecords = 143;
  
  const hasTitleColumn = columns.some(col => col.isTitle);

  return (
    <div className="h-full flex flex-col bg-white overflow-hidden" style={{ boxSizing: 'border-box', position: 'relative', width: '100%', minWidth: 0 }}>
      
      {/* 【模块A】标题栏 */}
      <div style={{ height: '48px', minHeight: '48px', paddingLeft: '24px', paddingRight: '24px', borderBottom: '1px solid #E5E7EB', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, gap: '12px' }}>
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="rounded p-1 cursor-pointer">
            <ChevronLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>报表详情</h1>
        </div>
        
        <div className="flex items-center gap-3">
          {/* 报表说明按钮 */}
          <button 
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded bg-white transition-colors"
            onClick={() => setShowReportDescription(true)}
          >
            <FileText className="w-[14px] h-[14px]" />
            <span>报表说明</span>
          </button>

          {/* 编辑报表按钮 - 只在传入onEdit时显示 */}
          {onEdit && (
            <button 
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded bg-white transition-colors"
              onClick={onEdit}
            >
              <svg className="w-[14px] h-[14px]" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                <path d="M588.8 128l12 83.2 4.8 34.4 31.2 14.4c12.8 6.4 26.4 13.6 38.4 21.6l28 18.4 31.2-12 81.6-32 76 127.2-67.2 51.2-28 21.6 3.2 35.2c0.8 7.2 0.8 14.4 0.8 20.8s0 13.6-0.8 20.8l-3.2 35.2 28 21.6 67.2 51.2-75.2 127.2-82.4-32-31.2-12-28 18.4c-12.8 8.8-25.6 16-38.4 21.6l-31.2 14.4-4.8 33.6-12 84H435.2l-12-83.2-4.8-34.4-31.2-14.4c-12.8-6.4-26.4-13.6-38.4-21.6l-28-18.4-31.2 12L208 768l-76-127.2 67.2-51.2 28-21.6-3.2-35.2c-0.8-7.2-0.8-14.4-0.8-20.8s0-13.6 0.8-20.8l3.2-35.2-28-21.6-67.2-51.2L207.2 256l82.4 32 31.2 12 28-18.4c12.8-8.8 25.6-16 38.4-21.6l31.2-14.4 4.8-33.6L435.2 128h153.6m8.8-64H426.4c-27.2 0-49.6 19.2-53.6 44.8L360 201.6c-16 7.2-31.2 16-47.2 26.4l-90.4-35.2c-6.4-2.4-12.8-3.2-19.2-3.2-19.2 0-37.6 9.6-46.4 26.4L71.2 360c-13.6 22.4-8 52 12.8 68l76 57.6c-0.8 9.6-1.6 18.4-1.6 26.4s0 16.8 1.6 26.4l-76 57.6c20.8 16 26.4 44 12.8 68l84.8 143.2c9.6 16.8 28 27.2 47.2 27.2 6.4 0 12-0.8 18.4-3.2L312 796c15.2 10.4 31.2 19.2 47.2 26.4l13.6 92c3.2 25.6 26.4 45.6 53.6 45.6h171.2c27.2 0 49.6-19.2 53.6-44.8l13.6-92.8c16-7.2 31.2-16 47.2-26.4l90.4 35.2c6.4 2.4 12.8 3.2 19.2 3.2 19.2 0 37.6-9.6 46.4-26.4l85.6-144.8c12.8-23.2 7.2-51.2-13.6-67.2l-76-57.6c0.8-8 1.6-16.8 1.6-26.4 0-9.6-0.8-18.4-1.6-26.4l76-57.6c20.8-16 26.4-44 12.8-68l-84.8-143.2c-9.6-16.8-28-27.2-47.2-27.2-6.4 0-12 0.8-18.4 3.2L712 228c-15.2-10.4-31.2-19.2-47.2-26.4l-13.6-92c-4-26.4-26.4-45.6-53.6-45.6zM512 384c70.4 0 128 57.6 128 128s-57.6 128-128 128-128-57.6-128-128 57.6-128 128-128m0-64c-105.6 0-192 86.4-192 192s86.4 192 192 192 192-86.4 192-192-86.4-192-192-192z" fill="#8a8a8a" />
              </svg>
              <span>编辑报表</span>
            </button>
          )}
        </div>
      </div>

      {/* 【模块B】可滚动内容区域 */}
      <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden', marginBottom: '64px' }}>
        <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
          <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '20px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
            
            {/* 【模块C】筛选条件和操作按钮 */}
            <div style={{ marginLeft: '24px', marginRight: '24px' }}>
          <div className="space-y-3">
            <div className={reportType === 'annual' ? "flex items-center justify-between" : "flex items-center gap-3 flex-wrap"}>
              {/* 年度报表：左侧筛选条件容器（间距12px） */}
              {reportType === 'annual' ? (
                <div className="flex items-center gap-3">
                  <DateRangePicker
                    startDate={startDate}
                    endDate={endDate}
                    onStartDateChange={setStartDate}
                    onEndDateChange={setEndDate}
                  />

                  <Select value={companySelectType} onValueChange={(value: any) => setCompanySelectType(value)}>
                    <SelectTrigger className="bg-transparent border-gray-300" style={{ width: '120px', height: '32px' }}>
                      <SelectValue placeholder="选择范围" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="company">全公司</SelectItem>
                      <SelectItem value="attendanceGroup">考勤组</SelectItem>
                      <SelectItem value="department">部门/人员</SelectItem>
                      <SelectItem value="resigned">已离职人员</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  {/* 全公司：显示包含90天内离职人员多选框 */}
                  {companySelectType === 'company' && (
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="include-resigned"
                        checked={includeResigned}
                        onCheckedChange={(checked) => setIncludeResigned(checked as boolean)}
                        className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF]"
                      />
                      <label
                        htmlFor="include-resigned"
                        className="text-sm cursor-pointer"
                      >
                        包含90天内离职人员
                      </label>
                    </div>
                  )}
                  
                  {/* 考勤组：显示选择框 */}
                  {companySelectType === 'attendanceGroup' && (
                    <button 
                      className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm" 
                      style={{ width: '332px', height: '32px' }}
                      onClick={() => setShowAttendanceGroupSelector(true)}
                    >
                      {selectedAttendanceGroups.length > 0 ? (
                        renderAttendanceGroupTags()
                      ) : (
                        <span className="text-gray-400">请选择</span>
                      )}
                    </button>
                  )}
                  
                  {/* 已离职人员：显示选择框 */}
                  {companySelectType === 'resigned' && (
                    <button 
                      className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm" 
                      style={{ width: '332px', height: '32px' }}
                      onClick={() => setShowResignedPersonSelector(true)}
                    >
                      {selectedResignedPersons.length > 0 ? (
                        renderResignedPersonTags()
                      ) : (
                        <span className="text-gray-400">请选择</span>
                      )}
                    </button>
                  )}
                  
                  {/* 部门/人员：显示选择框 + 多选框 */}
                  {companySelectType === 'department' && (
                    <>
                      <button 
                        className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm" 
                        style={{ width: '332px', height: '32px' }}
                        onClick={() => setShowPersonRoleSelector(true)}
                      >
                        {selectedDepartmentPersons.length > 0 ? (
                          renderDepartmentPersonTags()
                        ) : (
                          <span className="text-gray-400">请选择</span>
                        )}
                      </button>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="include-resigned-dept"
                          checked={includeResigned}
                          onCheckedChange={(checked) => setIncludeResigned(checked as boolean)}
                          className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF]"
                        />
                        <label
                          htmlFor="include-resigned-dept"
                          className="text-sm cursor-pointer"
                        >
                          包含90天内离职人员
                        </label>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <>
                  {/* 非年度报表：原有布局 */}
                  <DateRangePicker
                    startDate={startDate}
                    endDate={endDate}
                    onStartDateChange={setStartDate}
                    onEndDateChange={setEndDate}
                  />

                  <Select value={companySelectType} onValueChange={(value: any) => setCompanySelectType(value)}>
                    <SelectTrigger className="bg-transparent border-gray-300" style={{ width: '120px', height: '32px' }}>
                      <SelectValue placeholder="选择范围" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="company">全公司</SelectItem>
                      <SelectItem value="attendanceGroup">考勤组</SelectItem>
                      <SelectItem value="department">部门/人员</SelectItem>
                      <SelectItem value="resigned">已离职人员</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  {/* 全公司：显示包含90天内离职人员多选框 */}
                  {companySelectType === 'company' && (
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="include-resigned"
                        checked={includeResigned}
                        onCheckedChange={(checked) => setIncludeResigned(checked as boolean)}
                        className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF]"
                      />
                      <label
                        htmlFor="include-resigned"
                        className="text-sm cursor-pointer"
                      >
                        包含90天内离职人员
                      </label>
                    </div>
                  )}
                  
                  {/* 考勤组：显示选择框 */}
                  {companySelectType === 'attendanceGroup' && (
                    <button 
                      className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm" 
                      style={{ width: '332px', height: '32px' }}
                      onClick={() => setShowAttendanceGroupSelector(true)}
                    >
                      {selectedAttendanceGroups.length > 0 ? (
                        renderAttendanceGroupTags()
                      ) : (
                        <span className="text-gray-400">请选择</span>
                      )}
                    </button>
                  )}
                  
                  {/* 已离职人员：显示选择框 */}
                  {companySelectType === 'resigned' && (
                    <button 
                      className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm" 
                      style={{ width: '332px', height: '32px' }}
                      onClick={() => setShowResignedPersonSelector(true)}
                    >
                      {selectedResignedPersons.length > 0 ? (
                        renderResignedPersonTags()
                      ) : (
                        <span className="text-gray-400">请选择</span>
                      )}
                    </button>
                  )}
                  
                  {/* 部门/人员：显示选择框 + 多选框 */}
                  {companySelectType === 'department' && (
                    <>
                      <button 
                        className="flex items-center justify-between border border-gray-300 rounded px-3 bg-white hover:border-blue-500 transition-colors text-sm" 
                        style={{ width: '332px', height: '32px' }}
                        onClick={() => setShowPersonRoleSelector(true)}
                      >
                        {selectedDepartmentPersons.length > 0 ? (
                          renderDepartmentPersonTags()
                        ) : (
                          <span className="text-gray-400">请选择</span>
                        )}
                      </button>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="include-resigned-dept"
                          checked={includeResigned}
                          onCheckedChange={(checked) => setIncludeResigned(checked as boolean)}
                          className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF]"
                        />
                        <label
                          htmlFor="include-resigned-dept"
                          className="text-sm cursor-pointer"
                        >
                          包含90天内离职人员
                        </label>
                      </div>
                    </>
                  )}
                </>
              )}
              
              {/* 年度报表：按钮在右侧（与筛选条件同一行） */}
              {reportType === 'annual' && (
                <div className="flex items-center gap-2">
                  <button className="px-4 py-1.5 text-white rounded text-sm flex items-center gap-1.5" style={{ backgroundColor: '#0189FF' }} onClick={handleExportReport}>
                    <Upload className="w-4 h-4" />
                    导出报表
                  </button>
                  <button className="px-4 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded text-sm" onClick={() => setShowExportRecordDialog(true)}>导出记录</button>
                  {onEdit && (
                    <button 
                      className="px-4 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded text-sm"
                      onClick={onEdit}
                    >
                      设置报表
                    </button>
                  )}
                </div>
              )}
            </div>
             {/* 非年度报表：按钮在第二行 */}
            {reportType !== 'annual' && (
            <div className="flex items-center gap-2">
              <button className="px-4 py-1.5 text-white rounded text-sm flex items-center gap-1.5" style={{ backgroundColor: '#0189FF' }} onClick={handleExportReport}>
                <Upload className="w-4 h-4" />
                导出报表
              </button>
              <button className="px-4 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded text-sm" onClick={() => setShowExportRecordDialog(true)}>导出记录</button>

              
              {/* 右侧三个带复选框和帮助图标的选项 - 仅在非每日统计和非年度报表时显示 */}
              {reportType !== 'daily' && reportType !== 'annual' && (
                <div className="flex items-center gap-4 ml-auto">
                  {/* 打卡时间 - 勾选框 + 文本 + i提示 */}
                  <div className="flex items-center gap-1.5">
                    <Checkbox
                      id="show-clock-time"
                      checked={showClockTime}
                      onCheckedChange={(checked) => setShowClockTime(checked as boolean)}
                      className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF]"
                    />
                    <label htmlFor="show-clock-time" className="text-sm cursor-pointer text-gray-700">
                      打卡时间
                    </label>
                    <InfoPopover
                      title="打卡时间"
                      description="勾选后，「考勤结果」里会显示每日员工打卡的具体时间"
                      image={clockTimeExampleImage}
                    />
                  </div>

                  {/* 出勤班次 - 勾选框 + 文本 + i提示 */}
                  <div className="flex items-center gap-1.5">
                    <Checkbox
                      id="show-attendance-shift"
                      checked={showAttendanceShift}
                      onCheckedChange={(checked) => setShowAttendanceShift(checked as boolean)}
                      className="data-[state=checked]:bg-[#0189FF] data-[state=checked]:border-[#0189FF]"
                    />
                    <label htmlFor="show-attendance-shift" className="text-sm cursor-pointer text-gray-700">
                      出勤班次
                    </label>
                    <InfoPopover
                      title="出勤班次"
                      description="勾选后，「考勤结果」里会显示每日员工出勤的班次"
                      image={attendanceShiftExampleImage}
                    />
                  </div>

                  {/* 统计班次 - 整体可点击，icon + 文本 + i提示 */}
                  <div 
                    className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => setShowSelectShiftModal(true)}
                  >
                    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                      <path d="M826.03 64.19h-59.04v-0.22C766.99 28.64 738.32 0 703.02 0H319.48c-35.36 0-63.97 28.64-63.97 63.97v0.22h-57.48c-56.04 0-101.71 41.23-101.71 91.93V664.2h-0.06v267.86c0 50.7 45.67 91.93 101.77 91.93h627.94c56.04 0 101.77-41.23 101.77-91.93V156.13c0-50.7-45.6-91.94-101.71-91.94z m-506.55-0.22h383.54v63.97H319.48V63.97zM863.77 664.2v267.86c0 15.18-17.37 27.99-37.8 27.99H198.03c-20.49 0-37.8-12.8-37.8-27.99V679.89h0.06V156.13c0-15.18 17.31-27.99 37.74-27.99h57.48c0.13 35.24 28.68 63.78 63.98 63.78h383.53c35.3 0 63.97-28.64 63.97-63.97v0.19h59.04c20.49 0 37.74 12.81 37.74 27.99V664.2z m0 0" fill="#666666" />
                      <path d="M287.18 319.87c-17.68 0-31.98 14.31-31.98 31.99s14.3 31.98 31.98 31.98 31.99-14.31 31.99-31.98c0-17.68-14.31-31.99-31.99-31.99z m0 0M735.01 319.87H415.13c-17.68 0-31.98 14.31-31.98 31.99s14.3 31.98 31.98 31.98h319.88c17.68 0 31.98-14.31 31.98-31.98 0-17.68-14.3-31.99-31.98-31.99z m0 0M287.18 511.8c-17.68 0-31.98 14.31-31.98 31.99s14.3 31.98 31.98 31.98 31.99-14.3 31.99-31.98-14.31-31.99-31.99-31.99z m0 0M735.01 511.8H415.13c-17.68 0-31.98 14.31-31.98 31.99s14.3 31.98 31.98 31.98h319.88c17.68 0 31.98-14.3 31.98-31.98s-14.3-31.99-31.98-31.99z m0 0M287.18 703.72c-17.68 0-31.98 14.31-31.98 31.99s14.3 31.99 31.98 31.99 31.99-14.31 31.99-31.99-14.31-31.99-31.99-31.99z m0 0M735.01 703.72H415.13c-17.68 0-31.98 14.31-31.98 31.99s14.3 31.99 31.98 31.99h319.88c17.68 0 31.98-14.31 31.98-31.99s-14.3-31.99-31.98-31.99z m0 0" fill="#666666" />
                    </svg>
                    <span className="text-sm text-gray-700">统计班次</span>
                    <InfoPopover
                      title="统计班次"
                      description="设置后，新增「出勤班次」并对选择的班次进行统计"
                      image={statisticsShiftExampleImage}
                    />
                  </div>
                </div>
              )}
            </div>
            )}
          </div>
            </div>

            {/* 【模块D】年度报表空状态或表格区域 */}
            {reportType === 'annual' ? (
              /* 年度报表空状态 */
              <div className="flex flex-col items-center justify-center" style={{ paddingTop: '80px', paddingBottom: '80px' }}>
                <ImageWithFallback 
                  src={annualEmptyStateImage} 
                  alt="年度汇总不支持在线查看" 
                  width={120} 
                  height={120}
                  className="mb-6"
                />
                <p className="text-gray-900 mb-2" style={{ fontSize: '16px', fontWeight: 400 }}>
                  年度汇总的数据不支持在线查看
                </p>
                <p className="text-gray-500 mb-6" style={{ fontSize: '14px' }}>
                  可使用「导出报表」，导出后查看
                </p>
                <button 
                  className="px-4 py-1.5 text-white rounded text-sm flex items-center gap-1.5" 
                  style={{ backgroundColor: '#0189FF' }}
                  onClick={handleExportReport}
                >
                  <Upload className="w-4 h-4" />
                  导出报表
                </button>
              </div>
            ) : (
              /* 其他报表显示表格 */
              (() => {
                // 扁平化列结构，提取实际需要渲染的列
                const flattenedColumns: string[] = [];
                columns.forEach(column => {
                  if (typeof column === 'string') {
                    flattenedColumns.push(column);
                  } else if (column.children && Array.isArray(column.children)) {
                    // 如果是分组列（有children），添加所有子列
                    flattenedColumns.push(...column.children);
                  } else {
                    // 如果是对象但没有children，添加其name
                    flattenedColumns.push(column.name);
                  }
                });

                return (
              <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              <div className="border border-gray-200 rounded" style={{ width: '100%', boxSizing: 'border-box', position: 'relative' }}>
                {/* 可滚动表格容器 */}
                <div 
                  ref={tableContainerRef}
                  className="overflow-x-auto overflow-y-auto" 
                  style={{ width: '100%', boxSizing: 'border-box', maxHeight: 'calc(100vh - 350px)' }}
                >
                  <table className="w-full" style={{ minWidth: '800px', tableLayout: 'auto' }}>
                    <thead className="bg-gray-50">
                      <tr>
                        {flattenedColumns.map((columnName, index) => {
                          const isFirstColumn = index === 0;
                          
                          return (
                            <th
                              key={index}
                              className="px-3 py-2 text-left text-sm border-b border-r border-gray-200 last:border-r-0"
                              style={{ 
                                minWidth: columnName === '姓名' ? '100px' : '80px', 
                                whiteSpace: 'nowrap',
                                position: isFirstColumn ? 'sticky' : 'relative',
                                left: isFirstColumn ? 0 : 'auto',
                                zIndex: isFirstColumn ? 10 : 1,
                                backgroundColor: '#f9fafb',
                                color: '#171A1D99',
                                fontWeight: 'normal'
                              }}
                            >
                              <div className="flex items-center gap-1">
                                <span>{columnName}</span>
                                {columnName === '工号' && (
                                <InfoTooltip 
                                  content={
                                    <span>
                                      快速识别重名员工，可在「人事」模块设置员工工号
                                      <span className="text-blue-400">去设置</span>
                                    </span>
                                  } 
                                />
                              )}
                              {columnName === '职位' && (
                                <InfoTooltip 
                                  content={
                                    <span>
                                      快速查看员工职位，可在「人事」模块设置职位信息
                                      <span className="text-blue-400">去设置</span>
                                    </span>
                                  } 
                                />
                              )}
                            </div>
                          </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: pageSize }).map((_, rowIndex) => {
                        // 生成模拟日期数据（从startDate开始）
                        const mockDate = new Date(startDate);
                        mockDate.setDate(mockDate.getDate() + rowIndex);
                        const dateStr = mockDate.toISOString().split('T')[0];
                        
                        return (
                          <tr key={rowIndex} className="border-b border-gray-200 hover:bg-gray-50">
                            {flattenedColumns.map((columnName, colIndex) => {
                              const isFirstColumn = colIndex === 0;
                              
                              // 渲染日期列
                              if (columnName === '日期') {
                                const formattedDate = formatDate(dateStr);
                                const isWeekendDate = isWeekend(dateStr);
                                
                                return (
                                  <td
                                    key={colIndex}
                                    className="px-3 py-2 text-sm border-r border-gray-200 last:border-r-0"
                                    style={{ 
                                      whiteSpace: 'nowrap',
                                      color: isWeekendDate ? '#78C06E' : '#666666',
                                      position: isFirstColumn ? 'sticky' : 'relative',
                                      left: isFirstColumn ? 0 : 'auto',
                                      zIndex: isFirstColumn ? 9 : 1,
                                      backgroundColor: isFirstColumn ? 'white' : 'transparent'
                                    }}
                                  >
                                    {formattedDate}
                                  </td>
                                );
                              }
                              
                              // 其他列渲染
                              return (
                                <td
                                  key={colIndex}
                                  className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 last:border-r-0"
                                  style={{ 
                                    whiteSpace: 'nowrap',
                                    position: isFirstColumn ? 'sticky' : 'relative',
                                    left: isFirstColumn ? 0 : 'auto',
                                    zIndex: isFirstColumn ? 9 : 1,
                                    backgroundColor: isFirstColumn ? 'white' : 'transparent'
                                  }}
                                >
                                  {getMockCellData(columnName, rowIndex + (currentPage - 1) * pageSize)}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              
              {/* 自定义横向滚动条 */}
              <div 
                ref={scrollTrackRef}
                className="relative bg-gray-100 rounded mt-2 cursor-pointer"
                style={{ height: '8px', width: '100%' }}
                onClick={handleTrackClick}
              >
                <div
                  className="absolute top-0 bg-gray-400 rounded hover:bg-gray-500 transition-colors cursor-grab active:cursor-grabbing"
                  style={{
                    height: '8px',
                    width: `${scrollThumbWidth}px`,
                    left: `${scrollThumbLeft}px`,
                    transition: isDraggingThumb.current ? 'none' : 'background-color 0.2s'
                  }}
                  onMouseDown={handleThumbMouseDown}
                />
              </div>

              {/* 分页器 */}
              <div className="mt-4">
                <ReportPagination 
                  totalRecords={totalRecords} 
                  currentPage={currentPage} 
                  pageSize={pageSize} 
                  onPageChange={setCurrentPage} 
                  onPageSizeChange={setPageSize} 
                />
              </div>
            </div>
                );
              })()
            )}

          </div>
        </div>
      </div>
      
      {/* 【模块E】分页器区域 - 固定在底部，包含"跳至"功能 - 仅在非年度报表时显示 */}
      {reportType !== 'annual' && (
        <div className="absolute bottom-0 left-0 right-0 bg-white z-10" style={{ height: '64px', minHeight: '64px', borderTop: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box' }}>
          <ReportPagination 
            totalRecords={totalRecords} 
            currentPage={currentPage} 
            pageSize={pageSize} 
            onPageChange={setCurrentPage} 
            onPageSizeChange={setPageSize} 
          />
        </div>
      )}

      {/* 导出记录侧边栏 */}
      <ExportRecordsDrawer 
        isOpen={showExportRecordDialog} 
        onClose={() => setShowExportRecordDialog(false)} 
        exportRecords={exportRecords} 
        setExportRecords={setExportRecords} 
      />

      {/* 报表说明侧边栏 */}
      <StandardDrawer 
        open={showReportDescription} 
        onOpenChange={setShowReportDescription} 
        title="报表说明"
        showFooter={false}
      >
        <div className="space-y-4">
          <div className="rounded">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm border-b border-gray-200" style={{ width: '30%', color: '#171A1D99', fontWeight: 'normal' }}>列名</th>
                  <th className="px-4 py-2 text-left text-sm border-b border-gray-200" style={{ color: '#171A1D99', fontWeight: 'normal' }}>说明</th>
                </tr>
              </thead>
              <tbody>
                {reportDescriptionData.map((item, index) => (
                  <tr key={index} className="border-b border-gray-200 last:border-b-0">
                    <td className="px-4 py-2 text-sm" style={{ color: '#000000', fontWeight: 'normal' }}>{item.columnName}</td>
                    <td className="px-4 py-2 text-sm" style={{ color: '#000000', fontWeight: 'normal' }}>{item.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </StandardDrawer>

      {/* 人员选择器 - 部门/人员（支持部门选择和多选） */}
      <PersonRoleSelector 
        isOpen={showPersonRoleSelector} 
        onClose={() => setShowPersonRoleSelector(false)} 
        selectedItems={selectedDepartmentPersons} 
        onConfirm={setSelectedDepartmentPersons} 
        allowSelectDepartment={true}
        initialSelected={selectedDepartmentPersons}
      />

      {/* 考勤组选择器 */}
      <AttendanceGroupSelector 
        isOpen={showAttendanceGroupSelector} 
        onClose={() => setShowAttendanceGroupSelector(false)} 
        selectedGroups={selectedAttendanceGroups} 
        onConfirm={setSelectedAttendanceGroups} 
      />

      {/* 已离职人员选择器 */}
      <PersonSelectorModal 
        isOpen={showResignedPersonSelector} 
        onClose={() => setShowResignedPersonSelector(false)} 
        onConfirm={setSelectedResignedPersons} 
        title="选择已离职人员" 
      />

      {/* 选择班次弹窗 */}
      <SelectShiftModal
        open={showSelectShiftModal}
        onOpenChange={setShowSelectShiftModal}
        onSelectShift={(shifts) => {
          setSelectedShifts(shifts);
          setShowSelectShiftModal(false);
        }}
        selectedShiftIds={selectedShifts.map(s => s.id)}
        title="请选择需要统计的班次"
      />
    </div>
  );
}