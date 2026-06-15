import { useState, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  Calendar, 
  Settings, 
  BarChart3,
  Clock,
  UserPlus,
  FileCheck,
  Briefcase,
  PlusCircle,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  X,
  Monitor
} from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { AttendanceGroupManagement } from './AttendanceGroupManagement';
import { ShiftManagement } from './schedule-enhanced/ShiftManagement';
import { ScheduleManagement } from './schedule-enhanced/ScheduleManagement';
import { AttendanceRuleManagement } from './AttendanceRuleManagement';
import { ReportManagement } from './ReportManagement';
import { AttendanceProof } from './AttendanceProof';
import { ExceptionHandling } from './ExceptionHandling';
import { ReportSettings } from './ReportSettings';
import { AttendanceAnalysis } from './AttendanceAnalysis';
import { AttendanceOperations } from './schedule-enhanced/AttendanceOperations';
import { AttendanceMachineManagement } from './schedule-enhanced/AttendanceMachineManagement';
import { AttendanceAutomation } from './schedule-enhanced/AttendanceAutomation';
import { AttendanceConfirmation } from './AttendanceConfirmation';
import { NoAccessPage } from './NoAccessPage';
import { HelpDocumentPage } from './HelpDocumentPage';
import { PayslipPage } from './PayslipPage';
import { LeaveManagement } from './LeaveManagement';
import { ScheduleReports } from './schedule-enhanced/ScheduleReports';
import { ScheduleSettings } from './schedule-enhanced/ScheduleSettings';
import { HRAssistantDrawer } from './HRAssistantDrawer';
import VacationPage from './VacationPage';
import type { DocumentType } from '../App';

import tabIndicator from './icons/tab-indicator.svg';
// 轮播图片
import carouselImage1 from '/assets/carousel-2.png';
import carouselImage2 from '/assets/carousel-1.png';

export function AttendanceDashboard({ 
  isFullscreen,
  onShowDocument,
  onOpenDocument,
  onNavigateToOAApproval,
  initialSelectedMenu,
  onInitialSelectedMenuConsumed,
}: { 
  isFullscreen?: boolean;
  onShowDocument?: () => void;
  onOpenDocument?: (type: DocumentType, title: string) => void;
  onNavigateToOAApproval?: () => void;
  initialSelectedMenu?: string;
  onInitialSelectedMenuConsumed?: () => void;
}) {
  const resolveInitialMenu = () => {
    if (typeof window === "undefined") {
      return "考勤概览";
    }
    const view = new URLSearchParams(window.location.search).get("view");
    if (view === "attendance-group") {
      return "考勤组管理";
    }
    return "考勤概览";
  };

  const [selectedMenu, setSelectedMenu] = useState(resolveInitialMenu);
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['排班管理', '考勤统计']);

  useEffect(() => {
    if (initialSelectedMenu) {
      setSelectedMenu(initialSelectedMenu);
      onInitialSelectedMenuConsumed?.();
    }
  }, [initialSelectedMenu, onInitialSelectedMenuConsumed]);
  const [showAddAttendanceGroup, setShowAddAttendanceGroup] = useState(false);
  const [topNavPage, setTopNavPage] = useState<'attendance' | 'vacation'>('attendance');
  const [showOvertimeRule, setShowOvertimeRule] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [preSelectedStats, setPreSelectedStats] = useState<string[]>([]);
  const [showBatchExport, setShowBatchExport] = useState(false);
  const [showAddShift, setShowAddShift] = useState(false);
  const [showHRAssistant, setShowHRAssistant] = useState(false);
  const [assistantInitialQuestion, setAssistantInitialQuestion] = useState('');
  const [showPcClockEntry, setShowPcClockEntry] = useState(false);
  const [showMobileClockPanel, setShowMobileClockPanel] = useState(false);
  const appPreviewUrl =
    typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.hostname}:5173/`
      : 'http://localhost:5173/';

  // 轮播自动播放
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 2);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handlePcClockToggle = () => {
      setShowPcClockEntry((prev) => {
        const next = !prev;
        if (!next) {
          setShowMobileClockPanel(false);
        }
        return next;
      });
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('pc-clock-toggle', handlePcClockToggle);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('pc-clock-toggle', handlePcClockToggle);
      }
    };
  }, []);

  // 切换到假勤分析页面的函数
  const navigateToAnalysis = () => {
    setPreSelectedStats(['应到人数', '打卡人数']);
    setSelectedMenu('假勤分析');
  };

  // 切换到报表管理页面并打开批量导出弹窗的函数
  const navigateToBatchExport = () => {
    setShowBatchExport(true);
    setSelectedMenu('报表管理');
  };

  // 切换到班次管理页面并打开新增班次侧边栏的函数
  const navigateToAddShift = () => {
    setShowAddShift(true);
    setSelectedMenu('班次管理');
  };

  // 切换到排班页面的函数
  const navigateToSchedule = () => {
    setSelectedMenu('排班');
    // 确保排班管理菜单是展开的
    if (!expandedMenus.includes('排班管理')) {
      setExpandedMenus([...expandedMenus, '排班管理']);
    }
  };

  // 监听菜单切换，���置批量导出和新增班次状态
  useEffect(() => {
    if (selectedMenu !== '报表管理') {
      setShowBatchExport(false);
    }
    if (selectedMenu !== '班次管理') {
      setShowAddShift(false);
    }
    if (selectedMenu !== '考勤组管理') {
      setShowAddAttendanceGroup(false);
    }
  }, [selectedMenu]);

  const toggleMenu = (menu: string) => {
    setExpandedMenus(prev => 
      prev.includes(menu) 
        ? prev.filter(m => m !== menu)
        : [...prev, menu]
    );
  };

  const menuItems = [
    { icon: BarChart3, label: '考勤概览', hasNotification: false },
    { icon: Users, label: '考勤组管理', hasNotification: false },
    { icon: Clock, label: '班次管理', hasNotification: false },
    { 
      icon: Calendar, 
      label: '排班管理', 
      hasNotification: false,
      submenu: ['排班', '排班报表', '排班设置']
    },
    { icon: FileText, label: '考勤规则管理', hasNotification: false },
    { 
      icon: Calendar, 
      label: '假期管理', 
      hasNotification: false
    },
    { 
      icon: BarChart3, 
      label: '考勤统计', 
      hasNotification: false,
      submenu: ['报表管理', '考勤证明', '异常处理', '报表设置']
    },
    { icon: BarChart3, label: '假勤分析', hasNotification: false },
    { icon: Users, label: '考勤确认', hasNotification: false },
    { icon: Settings, label: '考勤自动化', hasNotification: true },
    { icon: FileCheck, label: '考勤运维', hasNotification: false },
    { icon: Settings, label: '考勤机管理', hasNotification: false },
    { icon: FileText, label: 'API接入文档', hasNotification: false },
  ];

  const statsCards = [
    { label: '打卡人数', value: '0', color: 'text-[#262626]' },
    { label: '应到人数', value: '6', color: 'text-[#262626]' },
    { label: '外勤人数', value: '0', color: 'text-[#262626]' },
    { label: '迟到人数', value: '0', color: 'text-[#262626]' },
    { label: '未打卡人数', value: '6', color: 'text-[#262626]' },
  ];

  const quickActions = [
    { icon: BarChart3, label: '批量导出报表', tag: '推荐', tooltip: '批量导出报表，一次导出多张报表到同一个Excel文件' },
    { icon: PlusCircle, label: '新增班次' },
    { icon: UserPlus, label: '新增考勤组' },
    { icon: FileCheck, label: '加班规则' },
    { icon: Clock, label: '员工假期余额' },
    { icon: Briefcase, label: '工资条' },
  ];

  const questionCategories = [
    {
      icon: 'https://img.alicdn.com/imgextra/i4/O1CN016lY05I1vFY8fWnRZ8_!!6000000006143-2-tps-96-96.png',
      title: '打卡与班次设置',
      questions: [
        '如何杜绝员工打卡作弊？',
        '如何设置班次时间？',
        '如何设置外勤打卡？',
        '固定班制如何修改考勤组班次？'
      ]
    },
    {
      icon: 'https://img.alicdn.com/imgextra/i2/O1CN01bjsByF1oDzTqJo5bL_!!6000000005192-2-tps-96-96.png',
      title: '加班与调休规则',
      questions: [
        '为什么加班没有转调休？',
        '加班规则在哪里设置？',
        '跨天加班如何设置？',
        '加班如何扣除休息时间？'
      ]
    },
    {
      icon: 'https://img.alicdn.com/imgextra/i2/O1CN01xwfdiQ1D7uREcWhwN_!!6000000000170-2-tps-96-96.png',
      title: '数据管理与导出',
      questions: [
        '如何导出离职员工的考勤数据？',
        '导出6个月前的考勤数据查看？',
        '如何添加/修改考勤报表字段？',
        '为什么导出月度汇总报表没有请假字段？'
      ]
    }
  ];

  const renderPageContent = () => {
    // 显示无权访问页面
    if (selectedMenu === '无权访问') {
      return <NoAccessPage onBack={() => setSelectedMenu('考勤概览')} />;
    }

    // 显示文档
    if (selectedMenu === '帮助文档') {
      return <HelpDocumentPage onBack={() => setSelectedMenu('考勤概览')} />;
    }

    switch (selectedMenu) {
      case '考勤组管理':
        return <AttendanceGroupManagement isFullscreen={!!isFullscreen} onFullscreenToggle={() => {}} onShowDocument={onShowDocument} autoShowAddForm={showAddAttendanceGroup} onNavigateToSchedule={navigateToSchedule} />;
      case '班次管理':
        return <ShiftManagement autoShowAddShift={showAddShift} />;
      case '排班':
        return <ScheduleManagement />;
      case '排班报表':
        return <ScheduleReports />;
      case '排班设置':
        return <ScheduleSettings />;
      case '考勤规则管理':
        return <AttendanceRuleManagement showOvertimeRule={showOvertimeRule} />;
      case '假期管理':
        return (
          <LeaveManagement
            showSidebar={false}
            onNavigateToOAApproval={onNavigateToOAApproval}
          />
        );
      case '报表管理':
        return <ReportManagement showBatchExportDialog={showBatchExport} />;
      case '考勤证明':
        return <AttendanceProof />;
      case '异常处理':
        return <ExceptionHandling />;
      case '报表设置':
        return <ReportSettings />;
      case '假勤分析':
        return <AttendanceAnalysis preSelectedStats={preSelectedStats} />;
      case '考勤确认':
        return <AttendanceConfirmation />;
      case '考勤运维':
        return <AttendanceOperations />;
      case '考勤机管理':
        return <AttendanceMachineManagement />;
      case '考勤自动化':
        return <AttendanceAutomation />;
      case '工资条':
        return <PayslipPage onBack={() => setSelectedMenu('考勤概览')} />;
      case '考勤概览':
      default:
        return (
          <div className="h-full flex flex-col bg-white">
            {/* 标题栏 - 页面标准一规范：高度48px */}
            <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
              <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤概览</h1>
            </div>

            <div className="flex-1 overflow-auto" style={{ padding: '20px' }}>
            <div className="flex gap-[13px]">
              {/* Left Content */}
              <div className="flex-1">

                {/* Stats Section */}
                <div className="mb-[14px]">
                  <Card className="border border-[#E8E8E8] rounded-[8px]" style={{ containerType: 'inline-size' }}>
                    <style>{`
                      @container (max-width: 563px) {
                        .stats-container {
                          height: 240px !important;
                        }
                        .stats-grid {
                          display: grid !important;
                          grid-template-columns: repeat(3, 1fr) !important;
                          gap: 0 16px !important;
                        }
                        .stats-grid > div:nth-child(4),
                        .stats-grid > div:nth-child(5) {
                          margin-top: 16px;
                        }
                        .stats-grid > div:nth-child(6) {
                          display: none;
                        }
                      }
                      @container (max-width: 455px) {
                        .stats-container {
                          height: 240px !important;
                        }
                        .stats-grid {
                          display: grid !important;
                          grid-template-columns: repeat(3, 1fr) !important;
                          gap: 0 16px !important;
                        }
                        .stats-grid > div:nth-child(4),
                        .stats-grid > div:nth-child(5) {
                          margin-top: 16px;
                        }
                        .stats-grid > div:nth-child(6) {
                          display: none;
                        }
                      }
                    `}</style>
                    <div 
                      className="stats-container px-6 py-5 flex flex-col cursor-pointer transition-colors" 
                      style={{ height: '168px' }}
                      onClick={navigateToAnalysis}
                    >
                      {/* 顶部标题栏 */}
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-sm text-[#262626]" style={{ fontWeight: 600, lineHeight: '24px', transform: 'translate(-5px, -4px)' }}>考勤数据</h2>
                        <div 
                          className="text-[12px] text-[#666666] hover:text-black transition-colors flex items-center gap-1"
                          style={{ fontWeight: 400 }}
                        >
                          假勤分析
                          <svg viewBox="0 0 1024 1024" className="w-3 h-3" fill="currentColor">
                            <path d="M334.08 192a47.36 47.36 0 0 0 0 64l256 256-256 256a47.36 47.36 0 1 0 64 64l288.64-288.64A50.56 50.56 0 0 0 704 512a47.36 47.36 0 0 0-14.08-33.28L401.28 192a47.36 47.36 0 0 0-67.2 0z"></path>
                          </svg>
                        </div>
                      </div>
                      
                      {/* 数据卡片网格 - 响应式布局 */}
                      <div className="stats-grid flex items-start justify-between flex-1 mb-4">
                        {statsCards.map((stat, index) => (
                          <div key={index} className="flex flex-col">
                            <div
                              className="flex flex-col items-start"
                              style={{ transform: 'translate(-5px, -14px)' }}
                            >
                              <div className="text-[12px] text-[#999999] mb-2" style={{ fontWeight: 400, lineHeight: '17px' }}>
                                {stat.label}
                              </div>
                              <div className="text-[23px] text-[#262626] transition-colors" style={{ fontWeight: 500, lineHeight: '38px' }}>
                                {stat.value}
                              </div>
                            </div>
                          </div>
                        ))}
                        {/* 占位元素使最后一个数据项与右边框的间距等于数据项之间的间距 */}
                        <div className="flex-shrink-0"></div>
                      </div>
                      
                      {/* 底部时间信息 */}
                      <div className="text-[12px] text-[#BFBFBF] mt-auto" style={{ fontWeight: 400, lineHeight: '17px', transform: 'translate(-3px, -7px)' }}>
                        数据统计时间：{new Date().toISOString().slice(0, 10)}
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Quick Actions */}
                <div className="mb-[14px] relative" style={{ zIndex: 50 }}>
                  <Card className="rounded-[8px]" style={{ containerType: 'inline-size' }}>
                    <style>{`
                      .quick-actions-container {
                        height: 108px;
                      }
                      @container (max-width: 1170px) {
                        .quick-actions-container {
                          height: 157px !important;
                        }
                      }
                      @container (max-width: 600px) {
                        .quick-actions-container {
                          height: 205px !important;
                        }
                      }
                    `}</style>
                    <div className="quick-actions-container p-4 flex flex-col">
                      <div className="flex items-center justify-between mb-2">
                        <h2 className="text-sm text-[#262626]" style={{ fontWeight: 600, lineHeight: '24px', transform: 'translate(3px, -4px)' }}>快捷入口</h2>
                      </div>
                      <div className="flex flex-wrap flex-1" style={{ gap: '2px', transform: 'translateX(3px)' }}>
                        {quickActions.map((action, index) => (
                          <button
                            key={index}
                            onClick={() => {
                              if (action.label === '批量导出报表') {
                                navigateToBatchExport();
                              } else if (action.label === '新增班次') {
                                navigateToAddShift();
                              } else if (action.label === '新增考勤组') {
                                setShowAddAttendanceGroup(true);
                                setSelectedMenu('考勤组管理');
                              } else if (action.label === '加班规则') {
                                setShowOvertimeRule(true);
                                setSelectedMenu('考勤规则管理');
                              } else if (action.label === '员工假期余额') {
                                setTopNavPage('vacation');
                              } else if (action.label === '工资条') {
                                setSelectedMenu('工资条');
                              }
                            }}
                            className="flex items-center gap-2 rounded-lg hover:bg-gray-50 transition-all relative group"
                            style={{ width: '190px', height: '40px', padding: '0 12px', transform: 'translateX(-14px)' }}
                          >
                            {action.label === '新增班次' ? (
                              <svg className="w-4 h-4 text-gray-700 flex-shrink-0" viewBox="0 0 1024 1024" fill="currentColor">
                                <path d="M512 576a42.666667 42.666667 0 1 1 0 85.333333c-218.901333 0-341.333333 66.005333-341.333333 149.333334 0 29.269333 14.122667 41.621333 43.733333 42.602666l3.946667 0.064H405.333333a42.666667 42.666667 0 0 1 3.2 85.226667L405.333333 938.666667h-186.986666C142.762667 938.666667 85.333333 893.376 85.333333 810.666667c0-117.12 109.376-198.4 288.853334-225.109334l16-2.218666A962.304 962.304 0 0 1 512 576z m256-21.333333c117.333333 0 213.333333 96 213.333333 213.333333s-96 213.333333-213.333333 213.333333-213.333333-96-213.333333-213.333333 96-213.333333 213.333333-213.333333z m0 71.104c-78.229333 0-142.229333 64-142.229333 142.229333s64 142.229333 142.229333 142.229333 142.229333-64 142.229333-142.229333-64-142.229333-142.229333-142.229333z m1.194667 33.792c18.24 0 33.173333 14.144 33.173333 31.424v55.04h49.770667c18.261333 0 33.194667 14.122667 33.194666 31.424 0 17.28-14.933333 31.445333-33.194666 31.445333h-82.944c-18.261333 0-33.194667-14.144-33.194667-31.445333V690.986667c0-17.28 14.933333-31.424 33.194667-31.424zM512 64c129.6 0 234.666667 105.066667 234.666667 234.666667s-105.066667 234.666667-234.666667 234.666666-234.666667-105.066667-234.666667-234.666666S382.4 64 512 64z m0 85.333333a149.333333 149.333333 0 1 0 0 298.666667 149.333333 149.333333 0 0 0 0-298.666667z" />
                              </svg>
                            ) : action.label === '新增考勤组' ? (
                              <svg className="w-4 h-4 text-gray-700 flex-shrink-0" viewBox="0 0 1024 1024" fill="currentColor">
                                <path d="M512 550.09a238.1 238.1 0 0 1-168.36-406.45 238.1 238.1 0 0 1 336.72 336.72A236.53 236.53 0 0 1 512 550.09z m0-428.18c-104.82 0-190.09 85.27-190.09 190.09S407.18 502.09 512 502.09 702.09 416.82 702.09 312 616.82 121.91 512 121.91z" />
                                <path d="M112 950.09H64a447.66 447.66 0 0 1 448-448v48c-220.56 0-400 179.44-400 400zM628.89 597.05H960v48H628.89zM628.89 749.57H960v48H628.89zM628.89 902.09H960v48H628.89z" />
                              </svg>
                            ) : action.label === '加班规则' ? (
                              <svg className="w-4 h-4 text-gray-700 flex-shrink-0" viewBox="0 0 1024 1024" fill="currentColor">
                                <path d="M641.01 223.5h-362c-17.67 0-32 14.33-32 32s14.33 32 32 32h362c17.67 0 32-14.33 32-32s-14.33-32-32-32zM542.77 400.75H279.01c-17.67 0-32 14.33-32 32s14.33 32 32 32h263.76c17.67 0 32-14.33 32-32s-14.33-32-32-32zM369.76 578h-90.75c-17.67 0-32 14.33-32 32s14.33 32 32 32h90.75c17.67 0 32-14.33 32-32s-14.33-32-32-32z" />
                                <path d="M411.42 960h-198.4c-61.76 0-112-50.24-112-112V176c0-61.76 50.24-112 112-112H707c61.76 0 112 50.24 112 112v242.21c0 17.67-14.33 32-32 32s-32-14.33-32-32V176c0-26.47-21.53-48-48-48H213.02c-26.47 0-48 21.53-48 48v672c0 26.47 21.53 48 48 48h198.4c17.67 0 32 14.33 32 32s-14.33 32-32 32z" />
                                <path d="M763.6 587.52a159.576 159.576 0 0 1 34.88 19.36c-2.28 21.53 2.79 43.74 15.09 63.54a84.113 84.113 0 0 0 26.66 26.76c6.81 4.27 13.97 7.71 21.34 10.27 1.7 9.4 2.55 18.97 2.55 28.65 0 7.44-0.51 14.84-1.52 22.14-6.69 2.48-13.18 5.68-19.39 9.57-10.63 6.67-19.75 15.76-26.36 26.3-13.3 21.18-18.23 45.42-14.73 68.48a158.782 158.782 0 0 1-38.55 22.12C746.92 871.51 726.04 864 704 864c-21.99 0-42.84 7.49-59.5 20.64a158.259 158.259 0 0 1-41.23-24.32c2.88-22.18-2.1-45.2-14.83-65.71-6.61-10.65-15.68-19.82-26.24-26.51-5.26-3.33-10.73-6.17-16.35-8.49-1.14-7.75-1.71-15.6-1.71-23.51 0-9.75 0.87-19.4 2.59-28.86 6.33-2.45 12.48-5.54 18.36-9.26 10.57-6.68 19.65-15.82 26.27-26.44 12.02-19.29 17.16-41.09 15.25-62.29a159.282 159.282 0 0 1 36.57-21.14C659.85 601.43 680.81 609 703 609c22.56 0 43.81-7.79 60.6-21.48m-14.55-70.43c-7.28 0-14.18 3.93-17.61 10.58C726.12 537.96 715.39 545 703 545c-12.3 0-22.99-6.94-28.34-17.13-3.43-6.53-10.27-10.33-17.45-10.33-1.55 0-3.13 0.18-4.68 0.54-42.43 10.01-80.21 32.08-109.5 62.4-5.99 6.2-7.28 15.47-3.41 23.17 4.82 9.59 4.95 21.93-2.59 34.04a19.583 19.583 0 0 1-6.14 6.18c-6.72 4.25-13.5 6.11-19.85 6.12-8.61 0.01-16.23 5.73-19 13.89-7.71 22.66-11.9 46.95-11.9 72.22 0 22.86 3.43 44.92 9.8 65.69 2.52 8.2 9.93 14.09 18.51 14.2 6.24 0.08 12.89 1.96 19.48 6.15 2.49 1.58 4.59 3.71 6.14 6.21 7.84 12.64 7.33 25.52 1.87 35.26-4.2 7.49-3.26 16.86 2.52 23.21 30.23 33.21 70.3 57.29 115.61 67.64 1.48 0.34 2.97 0.5 4.45 0.5 7.09 0 13.86-3.76 17.32-10.17C681.25 934.8 691.83 928 704 928c12.18 0 22.77 6.81 28.18 16.83 3.48 6.46 10.3 10.15 17.45 10.15 1.54 0 3.1-0.17 4.64-0.52 44.14-10.09 83.32-33.22 113.25-65.13 6.3-6.71 7.05-16.74 2.22-24.58-6.11-9.91-6.96-23.4 1.33-36.6 1.56-2.48 3.69-4.56 6.17-6.11 6.69-4.2 13.45-6.04 19.77-6.04 0.37 0 0.74 0.01 1.11 0.02 0.24 0.01 0.49 0.01 0.73 0.01 8.89 0 16.83-5.59 19.46-14.14 6.39-20.8 9.83-42.89 9.83-65.79 0-25.89-4.4-50.75-12.48-73.88-2.8-8.01-10.39-13.3-18.8-13.3-0.36 0-0.73 0.01-1.09 0.03-0.58 0.03-1.17 0.05-1.76 0.05-6.32 0-13.07-1.84-19.76-6.04-2.55-1.6-4.71-3.76-6.29-6.31-7.77-12.51-7.35-25.26-2.05-34.97 4.26-7.79 3.15-17.41-3.12-23.7-29.46-29.55-67.11-50.92-109.27-60.41-1.5-0.32-2.99-0.48-4.47-0.48z" />
                                <path d="M704.13 701c19.32 0 35.04 15.72 35.04 35.04s-15.72 35.04-35.04 35.04-35.04-15.72-35.04-35.04S684.81 701 704.13 701m0-64c-54.7 0-99.04 44.34-99.04 99.04s44.34 99.04 99.04 99.04 99.04-44.34 99.04-99.04S758.83 637 704.13 637z" />
                              </svg>
                            ) : action.label === '员工假期余额' ? (
                              <svg className="w-4 h-4 text-gray-700 flex-shrink-0" viewBox="0 0 1024 1024" fill="currentColor">
                                <path d="M706.048 205.568l4.95 3.2 5.375 3.584 3.712 2.56 10.24 7.467 8.875 6.912a346.818 346.818 0 0 1 17.067 14.634l7.253 6.742a363.264 363.264 0 0 1 85.12 126.122l4.096 10.667 2.219 6.23 3.712 11.434 2.09 6.997 2.304 8.576a365.568 365.568 0 0 1 6.059 154.88l-1.621 8.576-2.091 9.6-1.493 6.23-2.219 8.448-2.73 9.472-1.366 4.394-2.688 8.064a362.71 362.71 0 0 1-91.392 142.934l-6.912 6.4-6.4 5.802-8.49 7.168-8.107 6.4a361.216 361.216 0 0 1-137.984 65.92l-9.814 2.134-9.045 1.792-5.419 0.938-9.685 1.451-13.227 1.579-9.898 0.853a369.493 369.493 0 0 1-26.539 0.939l-3.2 0.128a42.667 42.667 0 0 0 0 85.077l3.2 0.128c10.795 0 21.504-0.384 32.085-1.11l15.446-1.365c8.96-0.981 17.792-2.133 26.538-3.626l11.862-2.134A446.805 446.805 0 0 0 819.2 838.101l8.661-8.405 9.088-9.301 7.296-7.851a447.147 447.147 0 0 0 97.792-174.592l4.182-15.147A451.237 451.237 0 0 0 960 512c0-135.296-59.99-256.597-154.837-338.773l-9.558-8.064-8.277-6.571-5.547-4.267-3.968-2.986-10.24-7.339-9.002-6.101-10.155-6.486a445.184 445.184 0 0 0-165.76-61.866l-7.04-1.067-6.315-0.853-10.666-1.238a449.28 449.28 0 0 0-17.92-1.493l-6.358-0.341A455.68 455.68 0 0 0 512 64a42.667 42.667 0 0 0-42.283 48.299l0.256 1.749c0.512 2.859 1.28 5.632 2.304 8.235l1.494 3.328 1.237 2.304 2.133 3.413 1.195 1.536 2.048 2.432 2.261 2.347 3.2 2.73 3.115 2.219 1.963 1.195 1.962 1.024 2.987 1.365 2.944 1.067 4.48 1.194 2.56 0.427 2.688 0.341 3.456 0.128 5.973 0.043 4.95 0.085 12.544 0.598 10.112 0.81 11.69 1.28 11.008 1.536a360.448 360.448 0 0 1 137.771 51.883z m-274.176-93.27a42.667 42.667 0 0 1-27.99 53.42c-18.26 5.717-36.01 12.8-53.12 21.333a42.667 42.667 0 1 1-37.973-76.416 446.05 446.05 0 0 1 65.664-26.368 42.667 42.667 0 0 1 53.419 28.032z m-206.08 109.569a42.667 42.667 0 0 1 5.845 60.032 363.648 363.648 0 0 0-32.768 46.976 42.667 42.667 0 0 1-73.6-43.136 453.788 453.788 0 0 1 40.448-58.027 42.667 42.667 0 0 1 60.075-5.845z m328.747 52.266a42.667 42.667 0 0 0-85.206 3.2V512l0.171 3.755a42.667 42.667 0 0 0 12.33 26.453l128 128 2.731 2.475a42.667 42.667 0 0 0 57.6-2.518l2.518-2.688a42.667 42.667 0 0 0-2.518-57.642L554.667 494.336V277.333l-0.128-3.2z m-403.2 199.168a42.667 42.667 0 1 0-84.822-9.002 454.57 454.57 0 0 0-1.92 70.997 42.667 42.667 0 1 0 85.206-4.352 369.28 369.28 0 0 1 1.578-57.643z m38.869 206.166a368.384 368.384 0 0 0 30.421 48.512 42.667 42.667 0 0 1-68.48 50.901c-14.08-18.944-26.666-38.997-37.546-59.947a42.667 42.667 0 0 1 75.605-39.466z m144.213 148.821c16.64 9.387 34.006 17.408 51.968 24.064a42.667 42.667 0 0 1-29.568 80.043 445.781 445.781 0 0 1-64.256-29.739 42.667 42.667 0 1 1 41.856-74.368z" />
                              </svg>
                            ) : action.label === '工资条' ? (
                              <svg className="w-4 h-4 text-gray-700 flex-shrink-0" viewBox="0 0 1024 1024" fill="currentColor">
                                <path d="M911.36 52.8896c5.632 0 10.24 4.608 10.24 10.24V952.32a10.24 10.24 0 0 1-16.384 8.192l-191.1808-143.9744-195.4816 151.5008a10.24 10.24 0 0 1-12.4928 0l-197.5296-151.5008-189.696 143.872a10.24 10.24 0 0 1-16.4352-8.192V63.1296c0-5.632 4.608-10.24 10.24-10.24h798.72z m-61.44 71.68H174.08V828.416l134.656-102.0416 203.3664 155.8528 201.3184-155.9552 136.4992 102.8096V124.5696z m-227.2768 108.6464l26.9824 30.8736a10.24 10.24 0 0 1 1.1264 11.9296l-2.0992 2.5088L552.96 362.0864h91.4432c5.632 0 10.24 4.608 10.24 10.24v40.96a10.24 10.24 0 0 1-7.5264 9.8816l-2.7136 0.3584H542.72v57.4976h101.6832c5.632 0 10.24 4.608 10.24 10.24v40.96a10.24 10.24 0 0 1-7.5264 9.8816l-2.7136 0.3584h-101.7344v98.4576a10.24 10.24 0 0 1-7.4752 9.8816l-2.7136 0.3584h-40.96a10.24 10.24 0 0 1-10.24-10.24v-98.4576H380.4672a10.24 10.24 0 0 1-9.8816-7.5264l-0.3584-2.7136v-40.96c0-5.632 4.608-10.24 10.24-10.24H481.28V423.5264H380.5184a10.24 10.24 0 0 1-9.8816-7.5264l-0.3584-2.7136v-40.96c0-5.632 4.608-10.24 10.24-10.24h91.648l-90.1632-83.968a10.24 10.24 0 0 1-0.512-14.4384l27.8528-30.0032a10.24 10.24 0 0 1 11.776-2.3552l2.7136 1.8432 88.7808 82.6368 95.5904-83.5584a10.24 10.24 0 0 1 14.4384 1.024z" />
                              </svg>
                            ) : (
                              <svg className="w-4 h-4 text-gray-700 flex-shrink-0" viewBox="0 0 1024 1024" fill="currentColor" style={{ transform: 'scaleX(-1)' }}>
                                <path d="M495.680991 93.119825c5.11999 0 9.343982 4.159992 9.343982 9.279983v416.639219H921.600192c5.11999 0 9.279983 4.159992 9.279983 9.279982v30.271944a462.719132 462.719132 0 0 1-36.671932 181.24766 463.359131 463.359131 0 0 1-99.711813 147.903722A463.359131 463.359131 0 0 1 465.409047 1023.99808a462.719132 462.719132 0 0 1-181.24766-36.671931 463.359131 463.359131 0 0 1-147.903722-99.711813A463.359131 463.359131 0 0 1 0.00192 558.590953c0-62.847882 12.351977-123.839768 36.671931-181.31166a463.359131 463.359131 0 0 1 99.711813-147.839723 463.359131 463.359131 0 0 1 329.023383-136.319745z m-69.75987 81.087848A382.911282 382.911282 0 0 0 192.19356 285.439465a383.80728 383.80728 0 0 0-113.151788 273.215488c0 103.167807 40.191925 200.255625 113.151788 273.151487a383.80728 383.80728 0 0 0 271.359491 113.151788 385.855277 385.855277 0 0 0 273.727487-111.99979 383.167282 383.167282 0 0 0 112.447789-234.75156H425.857122zM568.576854 0.064L601.600792 3.071994a464.767129 464.767129 0 0 1 285.311465 133.759749 462.911132 462.911132 0 0 1 134.015749 284.671467l3.007994 32.767938a9.279983 9.279983 0 0 1-9.279982 10.047981l-446.847163 1.151998a9.343982 9.343982 0 0 1-9.279982-9.279982V9.215983c0-5.43999 4.671991-9.599982 10.111981-9.151983zM637.440725 87.999835V386.559275l298.30344-0.767998a384.19128 384.19128 0 0 0-104.703803-193.279638A386.559275 386.559275 0 0 0 637.440725 87.999835z" />
                              </svg>
                            )}
                            <span className="text-xs text-gray-700 whitespace-nowrap text-[14px] font-normal font-bold">{action.label}</span>
                            {action.label === '工资条' && (
                              <span className="flex items-center justify-center bg-white border border-red-500 text-red-500" style={{ fontSize: '10px', width: '30px', height: '20px', borderRadius: '5px' }}>
                                推荐
                              </span>
                            )}
                            {action.tooltip && (
                              <div className="relative group/tooltip">
                                <svg className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" viewBox="0 0 1024 1024" fill="currentColor">
                                  <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" />
                                </svg>
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded whitespace-nowrap opacity-0 pointer-events-none group-hover/tooltip:opacity-100 transition-opacity z-[9999]">
                                  {action.tooltip}
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
                                </div>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Common Questions */}
                <div className="mb-[14px]">
                  <Card className="h-[268px] overflow-hidden rounded-[8px]">
                    <div className="p-4 h-full flex flex-col">
                      <div className="flex items-center justify-between mb-5">
                        <h2 className="text-sm text-[#262626]" style={{ fontWeight: 600, lineHeight: '24px', transform: 'translate(3px, -4px)' }}>常见问题</h2>
                        <button 
                          className="text-xs text-gray-400 hover:text-gray-600"
                          onClick={() => window.open('https://alidocs.dingtalk.com/i/p/Y7kmbokZp3pgGLq2/docs/3KLw95QMzkb8gRGgMK6oJAjrymPeEN2q?dontjump=true', '_blank')}
                        >
                          更多
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-[17px] flex-1" style={{ transform: 'translateX(3px)' }}>
                        {questionCategories.map((category, idx) => (
                          <div key={idx} className="flex flex-col">
                            <div className="flex items-center gap-1.5 mb-3">
                              <img src={category.icon} alt="" className="w-4 h-4" />
                              <span className="text-[14px] text-[#262626]" style={{ fontWeight: 500 }}>
                                {category.title}
                              </span>
                            </div>
                            <div className="flex flex-col">
                              {category.questions.map((q, qIdx) => (
                                <button
                                  key={qIdx}
                                  onClick={() => {
                                    setAssistantInitialQuestion(q);
                                    setShowHRAssistant(true);
                                  }}
                                  className="text-left text-[14px] text-[#333333] hover:text-[#1890FF] transition-colors py-2"
                                  style={{ fontWeight: 400, lineHeight: '20px' }}
                                >
                                  {q}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Right Sidebar - Promotion Cards */}
              <div className="w-[247px] space-y-[14px] flex-shrink-0">
                {/* Promotion Card 1 */}
                <Card className="overflow-hidden w-[247px] h-[216px] flex flex-col rounded-[8px]">
                  <div className="relative flex-shrink-0 h-full">
                    <style>{`
                      .carousel-container {
                        position: relative;
                        width: 100%;
                        height: 100%;
                        overflow: hidden;
                      }
                      .carousel-track {
                        display: flex;
                        transition: transform 0.5s ease-in-out;
                        height: 100%;
                      }
                      .carousel-slide {
                        min-width: 100%;
                        height: 100%;
                        display: flex;
                        flex-direction: column;
                      }
                      .carousel-dots {
                        position: absolute;
                        bottom: 8px;
                        left: 50%;
                        transform: translateX(-50%);
                        display: flex;
                        gap: 4px;
                        z-index: 10;
                        pointer-events: none;
                      }
                      .carousel-dot {
                        width: 16px;
                        height: 3px;
                        border-radius: 2px;
                        background-color: rgba(255, 255, 255, 0.5);
                        cursor: pointer;
                        transition: background-color 0.3s;
                        pointer-events: auto;
                      }
                      .carousel-dot.active {
                        background-color: rgba(255, 255, 255, 1);
                      }
                    `}</style>
                    <div className="carousel-container">
                      <div 
                        className="carousel-track" 
                        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                      >
                        <div className="carousel-slide cursor-pointer">
                          <div 
                            className="h-[117px] overflow-hidden relative"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open('https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L73RmQyN1DkgrR7maP?dontjump=true', '_blank');
                            }}
                          >
                            <img 
                              src={carouselImage1} 
                              alt="考勤PaaS平台共创，抢先体验" 
                              className="w-full h-full object-cover"
                            />
                            <div className="carousel-dots">
                              <button 
                                className={`carousel-dot ${currentSlide === 0 ? 'active' : ''}`}
                                onClick={(e) => { e.stopPropagation(); setCurrentSlide(0); }}
                                aria-label="切换到第1张"
                              />
                              <button 
                                className={`carousel-dot ${currentSlide === 1 ? 'active' : ''}`}
                                onClick={(e) => { e.stopPropagation(); setCurrentSlide(1); }}
                                aria-label="切换到第2张"
                              />
                            </div>
                          </div>
                          <div 
                            className="p-3 flex flex-col flex-1 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onOpenDocument) {
                                onOpenDocument('paas-guide', '人事PaaS使用指南');
                              }
                            }}
                          >
                            <div className="text-xs mb-1" style={{ fontWeight: 600, fontSize: '14px' }}>考勤PaaS平台共创，抢先体验</div>
                            <div className="text-[10px] text-gray-500 flex-1" style={{ fontWeight: 500, fontSize: '12px' }}>核心页面定制，考勤规则定制，满足企业复杂的考勤场景</div>
                          </div>
                        </div>
                        <div className="carousel-slide">
                          <div 
                            className="h-[117px] overflow-hidden relative cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open('https://open.dingtalk.com/document/connection/attendance-introduction', '_blank');
                            }}
                          >
                            <img 
                              src={carouselImage2} 
                              alt="考勤自动化新能力上线" 
                              className="w-full h-full object-cover"
                            />
                            <div className="carousel-dots">
                              <button 
                                className={`carousel-dot ${currentSlide === 0 ? 'active' : ''}`}
                                onClick={() => setCurrentSlide(0)}
                                aria-label="切换到第1张"
                              />
                              <button 
                                className={`carousel-dot ${currentSlide === 1 ? 'active' : ''}`}
                                onClick={() => setCurrentSlide(1)}
                                aria-label="切换到第2张"
                              />
                            </div>
                          </div>
                          <div className="p-3 flex flex-col flex-1">
                            <div className="text-xs mb-1" style={{ fontWeight: 600, fontSize: '14px' }}>考勤自动化新能力上线</div>
                            <div className="text-[10px] text-gray-500 flex-1" style={{ fontWeight: 500, fontSize: '12px' }}>异常打卡自动备份、轻松检测作弊打卡等新能力上线，帮您轻松实现考勤自动管理</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Promotion Card 2&3 - Combined Device Card */}
                <Card className="w-[247px] h-[316px] border border-gray-200 overflow-hidden flex flex-col rounded-[8px]">
                  <div className="p-3 flex-shrink-0 pt-[17px]">
                    <div className="flex items-center justify-between mb-3">
                      <h4 style={{ fontSize: '14px', fontWeight: 600 }}>考勤设备</h4>
                      <button 
                        onClick={() => setSelectedMenu('考勤机管理')}
                        className="text-gray-500 hover:text-gray-700 flex items-center gap-1" 
                        style={{ fontSize: '12px' }}
                      >
                        <Settings className="w-3 h-3" />
                        <span>管理</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex-1 flex flex-col items-center justify-center px-3" style={{ marginTop: '-20px' }}>
                    <div className="text-gray-900 mb-3" style={{ fontWeight: 500, fontSize: '14px' }}>暂无设备</div>
                    <div className="text-[10px]">
                      <button 
                        className="text-[14px] cursor-pointer"
                        onClick={() => window.open('https://login.taobao.com/', '_blank')}
                      >
                        <span className="text-[rgb(93,93,94)]">前往了解</span>
                        <span className="text-blue-600">钉钉考勤设备</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="px-[15px] pb-[15px]">
                    <img 
                      src="https://img.alicdn.com/imgextra/i3/O1CN01ydXFtH1F3RYcxv4YE_!!6000000000431-0-tps-432-232.jpg" 
                      alt="钉钉考勤设备广告"
                      className="w-full h-auto object-contain rounded-[5px] cursor-pointer"
                      onClick={() => window.open('https://dingtalk.tmall.com/shop/view_shop.htm?mm_sycmid=1_140448_f490d8ab1b28c0a6b1428fcc59556b4f&jlogid=0104174531f919a2', '_blank')}
                    />
                  </div>
                </Card>
              </div>
            </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Tab Bar */}
      <div className="h-[48px] min-h-[48px] max-h-[48px] flex-shrink-0 w-full bg-[#FFFFFF] border-b border-[#F0F0F0]">
        <div className="flex items-center h-full w-full pl-1">
          {/* 钉钉logo */}
          <button className="pl-5 pr-[7px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">
            <img src="/assets/attendance-logo.png" className="w-[25px] h-[25px]" alt="钉钉Logo" style={{ transform: 'translateY(2px)' }} />
          </button>
          
          <button className="pl-[7px] pr-[12px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">
            <span style={{ display: 'inline-block', transform: 'translateX(5px)' }}>首页</span>
          </button>
          <button className="px-[12px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">人事</button>
          <button 
            className={`relative px-[12px] py-3.5 text-sm cursor-pointer ${topNavPage === 'attendance' ? 'font-medium text-[#262626]' : 'font-normal text-[#666666] hover:text-[#262626]'}`}
            onClick={() => setTopNavPage('attendance')}
          >
            考勤
            {topNavPage === 'attendance' && <img src={tabIndicator} className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[21px] h-[4px]" alt="" />}
          </button>
          <button 
            className={`relative px-[12px] py-3.5 text-sm cursor-pointer ${topNavPage === 'vacation' ? 'font-medium text-[#262626]' : 'font-normal text-[#666666] hover:text-[#262626]'}`}
            onClick={() => setTopNavPage('vacation')}
          >
            假期
            {topNavPage === 'vacation' && <img src={tabIndicator} className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[21px] h-[4px]" alt="" />}
          </button>
          <button className="flex items-center gap-1 px-[12px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">
            薪资
            <svg className="w-2" viewBox="0 0 1024 1024" fill="currentColor">
              <path d="M953 297.6c9.3 9.3 9.3 24.5 0 33.8L528.9 755.5c-9.3 9.3-24.5 9.3-33.8 0L71 331.3c-9.3-9.3-9.3-24.5 0-33.8h882z" />
            </svg>
          </button>
          <button className="px-[12px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">招聘</button>
          <button className="px-[12px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">培训</button>
          <button className="px-[12px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">绩效</button>
          <button className="flex items-center gap-1 px-[12px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">
            OKR
            <svg className="w-2" viewBox="0 0 1024 1024" fill="currentColor">
              <path d="M953 297.6c9.3 9.3 9.3 24.5 0 33.8L528.9 755.5c-9.3 9.3-24.5 9.3-33.8 0L71 331.3c-9.3-9.3-9.3-24.5 0-33.8h882z" />
            </svg>
          </button>
          <button className="px-[12px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">盘点</button>
          <button className="px-[12px] py-3.5 text-sm font-normal text-[#666666] hover:text-[#262626] cursor-pointer">设置</button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 min-h-0 relative">
        {/* 根据顶部导航显示不同的内容 */}
        {topNavPage === 'vacation' ? (
          /* 假期页面 - 全宽空白页面 */
          <VacationPage />
        ) : (
          <>
            {/* Sidebar - 使用固定宽度的包裹层 */}
            <div style={{ width: '162px', minWidth: '162px', maxWidth: '162px', flexShrink: 0 }}>
              <aside 
                className="w-full h-full bg-white border-r border-gray-200 flex flex-col overflow-y-auto"
              >
                <nav className="flex-1 p-2" style={{ width: '162px' }}>
                  {showPcClockEntry && (
                    <div className="mb-1">
                      <button
                        onClick={() => setShowMobileClockPanel(true)}
                        className={`flex items-center gap-2 px-3 rounded text-sm text-white transition-colors ${
                          showMobileClockPanel ? 'bg-[#0958d9]' : 'bg-[#1677ff] hover:bg-[#0958d9]'
                        }`}
                        style={{
                          fontWeight: 600,
                          width: '136px',
                          height: '37px',
                          transform: 'translate(6px, 7px)'
                        }}
                      >
                        <Monitor className="w-3.5 h-3.5" style={{ transform: 'translate(-6px, -2px)' }} />
                        <span className="flex-1 text-left" style={{ transform: 'translate(-6px, -2px)' }}>
                          电脑端打卡
                        </span>
                      </button>
                    </div>
                  )}
                  {menuItems.map((item, index) => (
                <div key={index} className="mb-1">
                  <button
                    onClick={() => {
                      if (item.label === 'API接入文档') {
                        window.open('https://open.dingtalk.com/document/development/attendance-overview', '_blank');
                        return;
                      }
                      setSelectedMenu(item.label);
                      if (item.submenu) {
                        toggleMenu(item.label);
                      }
                    }}
                    className={`flex items-center gap-2 px-3 rounded text-sm ${
                      selectedMenu === item.label && !item.submenu
                        ? 'bg-[#E0E2E4] text-gray-700'
                        : 'text-gray-700 hover:bg-[#EAECED]'
                    }`}
                    style={{ 
                      fontWeight: selectedMenu === item.label && !item.submenu ? 645 : 545,
                      width: '136px',
                      height: '37px',
                      transform: 'translate(6px, 7px)'
                    }}
                  >
                    {item.label === '考勤概览' ? (
                      <svg className="w-3.5 h-3.5" style={{ transform: 'translate(-6px, -2px) scaleX(-1)' }} viewBox="0 0 1024 1024" fill="currentColor">
                        <path d="M495.680991 93.119825c5.11999 0 9.343982 4.159992 9.343982 9.279983v416.639219H921.600192c5.11999 0 9.279983 4.159992 9.279983 9.279982v30.271944a462.719132 462.719132 0 0 1-36.671932 181.24766 463.359131 463.359131 0 0 1-99.711813 147.903722A463.359131 463.359131 0 0 1 465.409047 1023.99808a462.719132 462.719132 0 0 1-181.24766-36.671931 463.359131 463.359131 0 0 1-147.903722-99.711813A463.359131 463.359131 0 0 1 0.00192 558.590953c0-62.847882 12.351977-123.839768 36.671931-181.31166a463.359131 463.359131 0 0 1 99.711813-147.839723 463.359131 463.359131 0 0 1 329.023383-136.319745z m-69.75987 81.087848A382.911282 382.911282 0 0 0 192.19356 285.439465a383.80728 383.80728 0 0 0-113.151788 273.215488c0 103.167807 40.191925 200.255625 113.151788 273.151487a383.80728 383.80728 0 0 0 271.359491 113.151788 385.855277 385.855277 0 0 0 273.727487-111.99979 383.167282 383.167282 0 0 0 112.447789-234.75156H425.857122zM568.576854 0.064L601.600792 3.071994a464.767129 464.767129 0 0 1 285.311465 133.759749 462.911132 462.911132 0 0 1 134.015749 284.671467l3.007994 32.767938a9.279983 9.279983 0 0 1-9.279982 10.047981l-446.847163 1.151998a9.343982 9.343982 0 0 1-9.279982-9.279982V9.215983c0-5.43999 4.671991-9.599982 10.111981-9.151983zM637.440725 87.999835V386.559275l298.30344-0.767998a384.19128 384.19128 0 0 0-104.703803-193.279638A386.559275 386.559275 0 0 0 637.440725 87.999835z" />
                      </svg>
                    ) : (
                      <item.icon className="w-3.5 h-3.5" style={{ transform: 'translate(-6px, -2px)' }} />
                    )}
                    <span className="flex-1 text-left" style={{ transform: 'translate(-6px, -2px)' }}>{item.label}</span>
                    {item.submenu && (
                      expandedMenus.includes(item.label) ? 
                        <ChevronDown className="w-3.5 h-3.5" style={{ transform: 'translate(-6px, -2px)' }} /> : 
                        <ChevronRight className="w-3.5 h-3.5" style={{ transform: 'translate(-6px, -2px)' }} />
                    )}
                  </button>
                  
                  {item.submenu && expandedMenus.includes(item.label) && (
                    <div className="mt-1">
                      {item.submenu.map((subitem, subIndex) => (
                        <button
                          key={subIndex}
                          data-tour={subitem === '报表设置' ? 'report-settings' : undefined}
                          onClick={() => setSelectedMenu(subitem)}
                          className={`text-left pl-9 pr-3 rounded text-sm ${
                            selectedMenu === subitem
                              ? 'bg-[#E0E2E4] text-gray-700'
                              : 'text-gray-600 hover:bg-[#EAECED]'
                          }`}
                          style={{ 
                            fontWeight: selectedMenu === subitem ? 645 : 545,
                            width: '136px',
                            height: '37px',
                            transform: 'translate(6px, 7px)'
                          }}
                        >
                          <span style={{ display: 'inline-block', transform: 'translate(-6px, -2px)' }}>{subitem}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </aside>
        </div>

            {/* Main Content */}
            <main className="flex-1 min-w-0 overflow-auto bg-[rgb(255,255,255)]">
              {renderPageContent()}
            </main>
          </>
        )}

        {showMobileClockPanel && (
          <div className="fixed right-0 top-[30px] z-[9999]">
            <div className="w-[440px] h-[calc(100vh-30px)] bg-white rounded-none border border-gray-200 shadow-2xl overflow-hidden">
              <div className="h-10 border-b border-gray-100 px-4 flex items-center justify-between bg-[#F9FAFB]">
                <span className="text-sm text-gray-700 font-medium">得尔夫集团</span>
                <button
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                  onClick={() => setShowMobileClockPanel(false)}
                  aria-label="关闭手机预览容器"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <iframe
                title="考勤APP预览"
                src={appPreviewUrl}
                className="w-full h-[calc(100%-40px)] border-0 bg-white"
              />
            </div>
          </div>
        )}
      </div>


      {/* 人事百事通侧边栏 */}
      <HRAssistantDrawer
        isOpen={showHRAssistant}
        onClose={() => setShowHRAssistant(false)}
        initialQuestion={assistantInitialQuestion}
      />
    </div>
  );
}