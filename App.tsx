import { useState } from "react";
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Sidebar } from "./components/Sidebar";
import { MessageList } from "./components/MessageList";
import { ChatArea } from "./components/ChatArea";
import { TopBar } from "./components/TopBar";
import { Workspace } from "./components/Workspace";
import { AttendanceGroupManagement } from "./components/AttendanceGroupManagement";
import { ProjectPreviewPage } from "./components/ProjectPreviewPage";
import { Toaster } from "./components/ui/sonner";

// 文档类型定义
export type DocumentType = 'directory' | 'help-document' | 'attendance-member-video' | 'paas-guide';

export interface OpenDocument {
  id: string;
  type: DocumentType;
  title: string;
}

export default function App() {
  const searchParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null;
  const isPreviewMode = searchParams?.get("preview") === "1";
  const startupMenu = searchParams?.get("menu");
  const startupView = searchParams?.get("view");
  const forceAttendanceGroupPage = startupView === "attendance-group";
  const isStartupAttendance = startupMenu === "attendance";
  const isStartupDoc = startupMenu === "doc";
  const initialMenu = isStartupAttendance || isStartupDoc ? startupMenu : "workspace";

  if (isPreviewMode) {
    return <ProjectPreviewPage />;
  }

  if (forceAttendanceGroupPage) {
    return (
      <div className="h-screen bg-white overflow-hidden">
        <AttendanceGroupManagement
          isFullscreen={false}
          onFullscreenToggle={() => {}}
        />
      </div>
    );
  }

  const [messageListWidth, setMessageListWidth] = useState(240);
  const [sidebarWidth, setSidebarWidth] = useState(60);
  const [isMultiSelectMode, setIsMultiSelectMode] =
    useState(false);
  const [selectedMessages, setSelectedMessages] = useState<
    number[]
  >([]);
  const [themeColors, setThemeColors] = useState([
    "#9333EA",
    "#3B82F6",
  ]); // 默认紫蓝渐变
  const [enableSidebarGrouping, setEnableSidebarGrouping] =
    useState(true); // 启用侧边栏会话分组
  const [currentMenu, setCurrentMenu] =
    useState<string>(initialMenu); // 当前选中的菜单，默认显示工作台
  const [isFullscreen, setIsFullscreen] = useState(false); // 全屏状态
  const [showAttendanceFromSidebar, setShowAttendanceFromSidebar] = useState(isStartupAttendance); // 从侧边栏触发显示考勤
  const [showDocumentFromSidebar, setShowDocumentFromSidebar] = useState(isStartupDoc); // 从侧边栏触发显示文档
  const [showOAApprovalFromSidebar, setShowOAApprovalFromSidebar] = useState(false); // 从侧边栏触发显示OA审批
  
  // 文档管理状态
  const [openDocuments, setOpenDocuments] = useState<OpenDocument[]>([]);
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);

  // 打开文档
  const handleOpenDocument = (type: DocumentType, title: string) => {
    const id = `${type}-${Date.now()}`;
    const newDoc: OpenDocument = { id, type, title };
    setOpenDocuments(prev => [...prev, newDoc]);
    setActiveDocumentId(id);
    setShowDocumentFromSidebar(true);
    setShowAttendanceFromSidebar(false);
    setCurrentMenu('doc');
  };

  // 切换文档
  const handleSwitchDocument = (id: string) => {
    setActiveDocumentId(id);
    setShowDocumentFromSidebar(true);
    setShowAttendanceFromSidebar(false);
    setCurrentMenu('doc');
  };

  // 关闭文档
  const handleCloseDocument = (id: string) => {
    setOpenDocuments(prev => {
      const newDocs = prev.filter(doc => doc.id !== id);
      // 如果关闭的是当前活动文档，切换到最后一个文档
      if (activeDocumentId === id) {
        if (newDocs.length > 0) {
          setActiveDocumentId(newDocs[newDocs.length - 1].id);
        } else {
          setActiveDocumentId(null);
          setShowDocumentFromSidebar(false);
        }
      }
      return newDocs;
    });
  };

  // 获取当前活动文档
  const activeDocument = openDocuments.find(doc => doc.id === activeDocumentId);

  // 计算当前显示的页面
  const currentPage: 'attendance' | 'doc' | undefined = showAttendanceFromSidebar ? 'attendance' : showDocumentFromSidebar ? 'doc' : undefined;

  // 根据主题颜色生成背景类
  const getBackgroundClass = () => {
    return "bg-gradient-to-br";
  };

  const getBackgroundStyle = () => {
    // 全屏时移除背景色
    if (isFullscreen) {
      return {
        backgroundImage: 'none',
        backgroundColor: '#ffffff'
      };
    }
    return {
      backgroundImage: `linear-gradient(to bottom right, ${themeColors[0]}20, ${themeColors[1]}15, ${themeColors[0]}20)`,
    };
  };

  // 修复 React Strict Mode 下 DndProvider 重复挂载的问题
  if (typeof window !== 'undefined') {
    // @ts-ignore
    window.__isReactDndBackendSetUp = false;
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div
        className="h-screen flex flex-col overflow-hidden"
        style={getBackgroundStyle()}
      >
        {/* Top Bar */}
        <TopBar
          themeColors={themeColors}
          setThemeColors={setThemeColors}
          onNavigationChange={setSidebarWidth}
          enableGrouping={enableSidebarGrouping}
          onGroupingChange={setEnableSidebarGrouping}
          isFullscreen={isFullscreen}
          onFullscreenClose={() => setIsFullscreen(false)}
        />

        {/* Main Content */}
        <div className={`flex flex-1 overflow-hidden ${isFullscreen ? '' : 'pb-1 pr-1'}`}>
          {/* Left Sidebar - 全屏时隐藏 */}
          {!isFullscreen && (
            <Sidebar
              width={sidebarWidth}
              onWidthChange={setSidebarWidth}
              themeColors={themeColors}
              setThemeColors={setThemeColors}
              enableGrouping={enableSidebarGrouping}
              setEnableGrouping={setEnableSidebarGrouping}
              currentPage={currentPage}
              onMenuSelect={(menu) => {
                setCurrentMenu(menu);
                if (menu === 'attendance') {
                  setShowAttendanceFromSidebar(true);
                  setShowDocumentFromSidebar(false);
                  setActiveDocumentId(null);
                } else if (menu === 'doc') {
                  setShowDocumentFromSidebar(true);
                  setShowAttendanceFromSidebar(false);
                  setActiveDocumentId(null); // 清空活动文档ID，显示文档目录
                } else if (menu === 'workspace') {
                  setShowAttendanceFromSidebar(false);
                  setShowDocumentFromSidebar(false);
                  setActiveDocumentId(null);
                }
              }}
              openDocuments={openDocuments}
              activeDocumentId={activeDocumentId}
              onOpenDocument={handleOpenDocument}
              onSwitchDocument={handleSwitchDocument}
              onCloseDocument={handleCloseDocument}
            />
          )}

          {/* 根据选中的菜单显示不同的内容 */}
          {currentMenu === "workspace" || currentMenu === "attendance" || currentMenu === "doc" ? (
            /* 工作台视图 */
            <Workspace 
              themeColors={themeColors} 
              onFullscreenChange={setIsFullscreen}
              initialShowAttendance={showAttendanceFromSidebar}
              onAttendanceClose={() => setShowAttendanceFromSidebar(false)}
              initialShowDocument={showDocumentFromSidebar}
              onDocumentClose={() => setShowDocumentFromSidebar(false)}
              activeDocument={activeDocument}
              onOpenDocument={handleOpenDocument}
              initialShowOAApproval={showOAApprovalFromSidebar}
              onOAApprovalClose={() => setShowOAApprovalFromSidebar(false)}
            />
          ) : (
            /* 消息视图 */
            <>
              <MessageList
                width={messageListWidth}
                onWidthChange={setMessageListWidth}
                sidebarWidth={sidebarWidth}
                enableSidebarGrouping={enableSidebarGrouping}
              />
              <ChatArea
                isMultiSelectMode={isMultiSelectMode}
                setIsMultiSelectMode={setIsMultiSelectMode}
                selectedMessages={selectedMessages}
                setSelectedMessages={setSelectedMessages}
              />
            </>
          )}
        </div>
      </div>
      <Toaster />
    </DndProvider>
  );
}