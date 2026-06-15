import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, ExternalLink, Search, Grid3x3, Hammer, ChevronRight as ChevronRightIcon, Bell, Calendar, Clock, X } from 'lucide-react';
import { motion } from 'motion/react';
import { WorkspaceWindow } from './WorkspaceWindow';
import announcementBanner from "figma:asset/f01f9679c3a2fe09c2d362530fdb07d085f21837.png";
import { AnnouncementCarousel } from './AnnouncementCarousel';
import { AttendanceDashboard } from './AttendanceDashboard';
import { DocumentHelpPage } from './DocumentHelpPage';
import { HelpDocument } from './HelpDocument';
import { AddAttendanceMemberVideoExplanation } from './AddAttendanceMemberVideoExplanation';
import { PaaSGuideDocument } from './PaaSGuideDocument';
import { LeaveApprovalSettingsPage } from './vacation/pages/LeaveApprovalSettingsPage';
import type { OpenDocument, DocumentType } from '../App';

export function Workspace({ 
  themeColors, 
  onFullscreenChange,
  initialShowAttendance = false,
  onAttendanceClose,
  initialShowDocument = false,
  onDocumentClose,
  activeDocument,
  onOpenDocument,
  initialShowOAApproval = false,
  onOAApprovalClose,
}: { 
  themeColors?: string[], 
  onFullscreenChange?: (isFullscreen: boolean) => void,
  initialShowAttendance?: boolean,
  onAttendanceClose?: () => void,
  initialShowDocument?: boolean,
  onDocumentClose?: () => void,
  activeDocument?: OpenDocument,
  onOpenDocument?: (type: DocumentType, title: string) => void,
  initialShowOAApproval?: boolean,
  onOAApprovalClose?: () => void,
}) {
  const [activeTab, setActiveTab] = useState<'personal' | 'all' | 'admin'>('all');
  const [showWindow, setShowWindow] = useState(false);
  const [showAttendance, setShowAttendance] = useState(initialShowAttendance);
  const [showDocument, setShowDocument] = useState(initialShowDocument);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showLeaveApproval, setShowLeaveApproval] = useState(initialShowOAApproval);
  const [attendanceRestoreMenu, setAttendanceRestoreMenu] = useState<string | undefined>();

  // 同步props变化到state
  useEffect(() => {
    setShowAttendance(initialShowAttendance);
  }, [initialShowAttendance]);

  useEffect(() => {
    setShowDocument(initialShowDocument);
  }, [initialShowDocument]);

  useEffect(() => {
    if (initialShowOAApproval) {
      setShowLeaveApproval(true);
      setShowAttendance(true);
    }
  }, [initialShowOAApproval]);

  // 切换全屏状态并通知父组件
  const toggleFullscreen = () => {
    const newFullscreenState = !isFullscreen;
    setIsFullscreen(newFullscreenState);
    onFullscreenChange?.(newFullscreenState);
  };

  // 处理考勤页面关闭
  const handleAttendanceClose = () => {
    setShowAttendance(false);
    onAttendanceClose?.();
  };

  // 处理帮助文档页面关闭
  const handleDocumentClose = () => {
    setShowDocument(false);
    onDocumentClose?.();
  };

  const handleLeaveApprovalBack = () => {
    setShowLeaveApproval(false);
    setShowAttendance(true);
    setAttendanceRestoreMenu("假期管理");
    onOAApprovalClose?.();
  };

  const openLeaveApprovalSettings = () => {
    setShowLeaveApproval(true);
    setShowAttendance(true);
  };

  const renderEmbeddedToolbar = (onBack: () => void) => (
    <div className="h-[35px] bg-[#FAFAFA] px-1 border-b border-gray-200">
      <div className="flex items-center justify-between h-full">
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            onClick={onBack}
            aria-label="返回"
          >
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          </button>
          <button type="button" className="p-1.5 hover:bg-gray-200 rounded transition-colors">
            <ChevronRight className="w-4 h-4 text-gray-500" />
          </button>
          <button type="button" className="p-1.5 hover:bg-gray-200 rounded transition-colors">
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="p-1 hover:bg-gray-200 rounded transition-colors"
            title={isFullscreen ? "退出全屏" : "全屏显示"}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? (
              <svg className="w-[14px] h-[14px] text-gray-600" viewBox="0 0 1024 1024" fill="currentColor">
                <path d="M926.24 618.24v309.12H97.76V96.8h308.16V0.16H49.6C23.04 0.16 1.44 21.76 1.44 48.48v927.2C1.44 1002.24 23.04 1024 49.6 1024h924.8c26.56 0 48.16-21.76 48.16-48.32V618.24h-96.32z" />
                <path d="M664.64 404.8h355.68v-96.32H792.32L1005.76 94.56a54.752 54.752 0 0 0 0-77.28c-21.12-21.28-55.68-21.28-77.12 0l-216 216.48V0h-96v356.64c0 26.56 21.44 48.16 48 48.16z" />
              </svg>
            ) : (
              <svg className="w-[14px] h-[14px] text-gray-600" viewBox="0 0 1024 1024" fill="currentColor">
                <path d="M927 252.37v221.02l-87.97 1.45-0.03-65.94-180.61 188.95-61.65-61.89 187.66-196.3-82.42 0.05 1.46-87.34H927z m-333.14 63.41l0.07-104.55H188.54v405.39l104.62-0.07V348.54c0-18.06 14.64-32.69 32.69-32.69l268.01-0.07z m58.92-196.09c18.06 0 32.69 14.64 32.69 32.69v163.46h-0.07v91.54H384.7v405.39h405.39L790.02 512h91.6v359.62c0 18.06-14.64 32.69-32.69 32.69H325.85c-18.06 0-32.69-14.64-32.69-32.69V708.16H129.69c-18.06 0-32.69-14.64-32.69-32.69V152.38c0-18.06 14.64-32.69 32.69-32.69h523.09z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="p-1 hover:bg-gray-200 rounded transition-colors"
            title="关闭"
            onClick={onBack}
          >
            <X className="w-[14px] h-[14px] text-gray-600" />
          </button>
        </div>
      </div>
    </div>
  );

  // OA 审批管理后台：保留工作台顶栏，隐藏考勤菜单
  if (showLeaveApproval) {
    return (
      <div className={`flex-1 flex flex-col ${isFullscreen ? '' : 'mb-1 mr-1'}`}>
        <div className="flex-1 flex flex-col bg-white rounded-lg overflow-hidden shadow-sm min-h-0">
          {renderEmbeddedToolbar(handleLeaveApprovalBack)}
          <div className="flex-1 min-h-0 overflow-hidden">
            <LeaveApprovalSettingsPage standalone onBack={handleLeaveApprovalBack} />
          </div>
        </div>
      </div>
    );
  }

  // 如果显示考勤打卡，则渲染考勤仪表板
  if (showAttendance) {
    return (
      <div className={`flex-1 flex flex-col ${isFullscreen ? '' : 'mb-1 mr-1'}`}>
        <div className="flex-1 flex flex-col bg-white rounded-lg overflow-hidden shadow-sm">
          {renderEmbeddedToolbar(handleAttendanceClose)}

          {/* 考勤仪表板内容 */}
          <div className="flex-1 overflow-hidden">
            <AttendanceDashboard 
              isFullscreen={isFullscreen} 
              onShowDocument={() => {
                setShowAttendance(false);
                setShowDocument(true);
              }}
              onOpenDocument={onOpenDocument}
              onNavigateToOAApproval={openLeaveApprovalSettings}
              initialSelectedMenu={attendanceRestoreMenu}
              onInitialSelectedMenuConsumed={() => setAttendanceRestoreMenu(undefined)}
            />
          </div>
        </div>
      </div>
    );
  }

  // 如果显示帮助文档，则渲染帮助文档
  if (showDocument) {
    // 根据activeDocument类型渲染不同的文档组件
    let DocumentComponent;
    let documentTitle = '文档';

    if (activeDocument) {
      switch (activeDocument.type) {
        case 'help-document':
          DocumentComponent = HelpDocument;
          documentTitle = activeDocument.title;
          break;
        case 'attendance-member-video':
          DocumentComponent = AddAttendanceMemberVideoExplanation;
          documentTitle = activeDocument.title;
          break;
        case 'paas-guide':
          DocumentComponent = PaaSGuideDocument;
          documentTitle = activeDocument.title;
          break;
        case 'directory':
        default:
          DocumentComponent = DocumentHelpPage;
          documentTitle = '文档中心';
          break;
      }
    }

    return (
      <div className={`flex-1 flex flex-col ${isFullscreen ? '' : 'mb-1 mr-1'}`}>
        <div className="flex-1 flex flex-col bg-white rounded-lg overflow-hidden shadow-sm">
          {/* 顶部工具栏 */}
          <div className="h-[35px] bg-[#FAFAFA] px-1 border-b border-gray-200">
            <div className="flex items-center justify-between h-full">
              {/* 左侧：返回按钮 */}
              <div className="flex items-center gap-1">
                <button 
                  className="p-1.5 hover:bg-gray-200 rounded transition-colors" 
                  onClick={handleDocumentClose}
                >
                  <ChevronLeft className="w-4 h-4 text-gray-500" />
                </button>
                
                {/* 前进按钮 */}
                <button 
                  className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                
                {/* 刷新按钮 */}
                <button 
                  className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                >
                  <svg className="w-4 h-4 text-gray-500" viewBox="0 0 1024 1024" fill="currentColor">
                    <path d="M742.784 163.328l-22.656-82.112L786.304 64l54.336 196.672-198.528 51.52-18.112-65.536 82.496-21.44a360.96 360.96 0 0 0-282.88-41.344c-192.32 51.2-306.432 247.68-254.912 438.848 51.52 191.104 249.216 304.512 441.472 253.312a359.04 359.04 0 0 0 266.176-317.632l71.872 5.696a430.784 430.784 0 0 1-319.36 381.12c-230.784 61.44-467.968-74.624-529.792-304-61.824-229.312 75.072-465.088 305.92-526.528a433.536 433.536 0 0 1 337.792 48.64z" />
                  </svg>
                </button>
              </div>

              {/* 右侧：全屏按钮和关闭按钮 */}
              <div className="flex items-center gap-1">
                <button
                  className="p-1 hover:bg-gray-200 rounded transition-colors"
                  title={isFullscreen ? "退出全屏" : "全屏显示"}
                  onClick={toggleFullscreen}
                >
                  {isFullscreen ? (
                    <svg className="w-[14px] h-[14px] text-gray-600" viewBox="0 0 1024 1024" fill="currentColor">
                      <path d="M926.24 618.24v309.12H97.76V96.8h308.16V0.16H49.6C23.04 0.16 1.44 21.76 1.44 48.48v927.2C1.44 1002.24 23.04 1024 49.6 1024h924.8c26.56 0 48.16-21.76 48.16-48.32V618.24h-96.32z" />
                      <path d="M664.64 404.8h355.68v-96.32H792.32L1005.76 94.56a54.752 54.752 0 0 0 0-77.28c-21.12-21.28-55.68-21.28-77.12 0l-216 216.48V0h-96v356.64c0 26.56 21.44 48.16 48 48.16z" />
                    </svg>
                  ) : (
                    <svg className="w-[14px] h-[14px] text-gray-600" viewBox="0 0 1024 1024" fill="currentColor">
                      <path d="M927 252.37v221.02l-87.97 1.45-0.03-65.94-180.61 188.95-61.65-61.89 187.66-196.3-82.42 0.05 1.46-87.34H927z m-333.14 63.41l0.07-104.55H188.54v405.39l104.62-0.07V348.54c0-18.06 14.64-32.69 32.69-32.69l268.01-0.07z m58.92-196.09c18.06 0 32.69 14.64 32.69 32.69v163.46h-0.07v91.54H384.7v405.39h405.39L790.02 512h91.6v359.62c0 18.06-14.64 32.69-32.69 32.69H325.85c-18.06 0-32.69-14.64-32.69-32.69V708.16H129.69c-18.06 0-32.69-14.64-32.69-32.69V152.38c0-18.06 14.64-32.69 32.69-32.69h523.09z" />
                    </svg>
                  )}
                </button>
                <button
                  className="p-1 hover:bg-gray-200 rounded transition-colors"
                  title="关闭"
                  onClick={handleDocumentClose}
                >
                  <X className="w-[14px] h-[14px] text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          {/* 帮助文档内容 */}
          <div className="flex-1 overflow-hidden">
            {activeDocument && DocumentComponent ? (
              <DocumentComponent />
            ) : (
              <DocumentHelpPage onOpenDocument={onOpenDocument} />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className={`flex-1 flex flex-col ${isFullscreen ? '' : 'mb-1 mr-1'}`}>
      <div className="flex-1 flex flex-col bg-white rounded-lg overflow-hidden shadow-sm">
      {/* 顶部标签栏 */}
      <div className="h-[35px] w-full bg-[#FAFAFA] px-1">
        <div className="flex items-center justify-between h-full w-full">
          {/* 左侧：前进、后退、刷新 */}
          <div className="flex items-center gap-2">
            <button className="p-1 hover:bg-gray-200 rounded transition-colors" title="后退">
              <ChevronLeft className="w-[14px] h-[14px] text-gray-600" />
            </button>
            <button className="p-1 hover:bg-gray-200 rounded transition-colors" title="前进">
              <ChevronRight className="w-[14px] h-[14px] text-gray-600" />
            </button>
            <button className="p-1 hover:bg-gray-200 rounded transition-colors" title="刷新">
              <RefreshCw className="w-[14px] h-[14px] text-gray-600" />
            </button>
          </div>

          {/* 右侧：独立窗口 */}
          <button
            className="p-1 hover:bg-gray-200 rounded transition-colors"
            title="在独立窗口打开"
            onClick={() => setShowWindow(true)}
          >
            <ExternalLink className="w-[14px] h-[14px] text-gray-600" />
          </button>
        </div>
      </div>

      {/* 标签栏 - 固定在顶部 - 全屏时隐藏 */}
      {!isFullscreen && (
        <div className="h-[40px] bg-[#F2F2F6] pl-3 pr-6">
          <div className="flex items-center justify-between h-full">
            {/* 左侧：标签切换 */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('personal')}
                className={`h-10 px-3 flex items-center justify-center text-sm relative rounded transition-colors hover:bg-gray-300 ${
                  activeTab === 'personal' ? 'font-bold text-black' : 'text-gray-600'
                }`}
              >
                个人
                {activeTab === 'personal' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[20px] h-[3px] bg-black"
                  />
                )}
              </button>
              <button
                onClick={() => setActiveTab('all')}
                className={`h-10 px-3 flex items-center justify-center text-sm relative rounded transition-colors hover:bg-gray-300 ${
                  activeTab === 'all' ? 'font-bold text-black' : 'text-gray-600'
                }`}
              >
                全员
                {activeTab === 'all' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[20px] h-[3px] bg-black"
                  />
                )}
              </button>
              <button
                onClick={() => setActiveTab('admin')}
                className={`h-10 px-3 flex items-center justify-center text-sm relative rounded transition-colors hover:bg-gray-300 ${
                  activeTab === 'admin' ? 'font-bold text-black' : 'text-gray-600'
                }`}
              >
                管理员
                {activeTab === 'admin' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[20px] h-[3px] bg-black"
                  />
                )}
              </button>
            </div>

            {/* 右侧：搜索、应用中心、应用搭建 */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索"
                  className="pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-[200px]"
                />
              </div>
              <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                <Grid3x3 className="w-4 h-4" />
                应用中心
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                <Hammer className="w-4 h-4" />
                应用搭建
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 主内容区 - 可滚动 */}
      <div className="flex-1 bg-[#F2F2F6] overflow-y-auto">
        {/* 内容区域 */}
        <div className="w-full min-w-[790px] max-w-[1290px] mx-auto px-[25px] py-4 space-y-4 bg-[#F2F2F6]">
          {/* 公告模块 */}
          <div className="bg-white rounded-lg overflow-hidden h-[180px]">
            <div className="flex h-full">
              {/* 左侧轮播图区域 */}
              <div className="w-[410px] h-[156px] my-auto ml-4 relative rounded-lg overflow-hidden flex-shrink-0">
                <AnnouncementCarousel />
              </div>

              {/* 右侧内容区域 */}
              <div className="flex-1 flex flex-col px-4 py-3">
                {/* 顶部：公告标题和管理 */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-orange-500 rounded flex items-center justify-center">
                      <Bell className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-sm text-gray-900" style={{ fontWeight: 600 }}>公告</span>
                    <svg className="w-3 h-3 text-gray-400" viewBox="0 0 16 16" fill="currentColor">
                      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <button className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600">
                    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
                      <path d="M8 4a1 1 0 011-1h5a1 1 0 011 1v1a1 1 0 01-1 1H9a1 1 0 01-1-1V4zM8 8a1 1 0 011-1h5a1 1 0 011 1v1a1 1 0 01-1 1H9a1 1 0 01-1-1V8zM9 11a1 1 0 00-1 1v1a1 1 0 001 1h5a1 1 0 001-1v-1a1 1 0 00-1-1H9zM6 4a1 1 0 11-2 0 1 1 0 012 0zM6 8a1 1 0 11-2 0 1 1 0 012 0zM5 13a1 1 0 100-2 1 1 0 000 2z"/>
                    </svg>
                    管理
                  </button>
                </div>

                {/* 中间：公告列表 */}
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-900">周五打扫卫生通知</span>
                    <span className="text-xs text-gray-400">2021-11-12</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-900">春节假期通知</span>
                    <span className="text-xs text-gray-400">2020-01-18</span>
                  </div>
                </div>

                {/* 底部：发公告按钮 */}
                <button className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 mt-2">
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                    <path d="M8 3v10M3 8h10" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  发公告
                </button>
              </div>
            </div>
          </div>

          {/* 左右布局容器 */}
          <div className="flex gap-4">
            {/* 左侧列 */}
            <div className="flex-1 space-y-4">
              {/* 置顶应用模块 */}
              <div className="bg-white rounded-lg">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <span className="text-sm">置顶应用</span>
                  <button className="text-sm text-gray-500 hover:text-gray-700">设置</button>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-4 gap-4">
                    {/* 考勤打卡 */}
                    <button 
                      className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setShowAttendance(true)}
                    >
                      <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs text-gray-700">考勤打卡</span>
                    </button>

                    {/* 签到 */}
                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
                        <Bell className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs text-gray-700">签到</span>
                    </button>

                    {/* OA审批 */}
                    <button 
                      className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={openLeaveApprovalSettings}
                    >
                      <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">OA审批</span>
                    </button>

                    {/* 日志 */}
                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs text-gray-700">日志</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 全员常用模块 */}
              <div className="bg-white rounded-lg">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <span className="text-sm">全员常用</span>
                  <button className="text-sm text-gray-500 hover:text-gray-700">管理</button>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-4 gap-4">
                    {/* 第一行 */}
                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zm0 2v14h14V5H5zm2 2h10v2H7V7zm0 4h10v2H7v-2zm0 4h7v2H7v-2z"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">服务窗</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Bell className="w-6 h-6 text-orange-500" />
                      </div>
                      <span className="text-xs text-gray-700">公告</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-orange-200 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-orange-600" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">OA审批</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs text-gray-700">日志</span>
                    </button>

                    {/* 第二行 */}
                    <button 
                      className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setShowAttendance(true)}
                    >
                      <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs text-gray-700">考勤打卡</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-yellow-600" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">考勤确认</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">计件日报</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-green-600" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">智能考勤机</span>
                    </button>

                    {/* 第三行 */}
                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">智能前台</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 1.99-.9 1.99-2L23 5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">高级排班与算薪</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-orange-500" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">签到</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-12 h-12 bg-orange-200 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-orange-700" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.996 2.996 0 00-5.5-1.65l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z"/>
                        </svg>
                      </div>
                      <span className="text-xs text-gray-700">邮箱</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 右侧列 */}
            <div className="w-[340px] space-y-4">
              {/* 待办模块 */}
              <div className="bg-white rounded-lg">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                    <span className="text-sm">待办</span>
                    <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">10+</span>
                  </div>
                  <button className="text-sm text-gray-500 hover:text-gray-700">设置</button>
                </div>
                <div className="p-4">
                  <div className="text-center py-6">
                    <div className="text-6xl mb-2">2222</div>
                    <div className="text-sm text-gray-500">待办事项</div>
                  </div>
                </div>
              </div>

              {/* 考勤打卡模块 */}
              <div className="bg-white rounded-lg">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center">
                      <Clock className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="text-sm">考勤打卡</span>
                  </div>
                  <button className="text-sm text-gray-500 hover:text-gray-700" onClick={() => setShowAttendance(true)}>设置</button>
                </div>
                <div className="p-4">
                  <div className="space-y-3">
                    <div className="text-sm text-gray-700">今天你在考勤组未打卡1793天，已累计打卡26天</div>
                    <div className="text-xs text-gray-500">管理的考勤组</div>
                    <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
                        </svg>
                        <span className="text-sm text-gray-700">办公室查理部门1考勤组</span>
                      </div>
                      <span className="text-xs text-gray-400">3人</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
    {/* 独立窗口 */}
    {showWindow && <WorkspaceWindow onClose={() => setShowWindow(false)} themeColors={themeColors} />}
    </>
  );
}

// 需要从 App.tsx 传递主题色
export function WorkspaceWithTheme({ themeColors }: { themeColors?: string[] }) {
  return <Workspace themeColors={themeColors} />;
}