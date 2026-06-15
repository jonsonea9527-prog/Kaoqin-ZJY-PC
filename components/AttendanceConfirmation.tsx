import { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, HelpCircle, Newspaper, Download } from 'lucide-react';
import { AttendanceConfirmationDetail } from './AttendanceConfirmationDetail';
import { AttendanceConfirmationUpload } from './AttendanceConfirmationUpload';
import { AttendanceEvidence } from './AttendanceEvidence';
import { AttendanceConfirmationReminder } from './AttendanceConfirmationReminder';
import { AttendanceConfirmationSettings } from './AttendanceConfirmationSettings';
import { AttendanceConfirmationCreate } from './AttendanceConfirmationCreate';
import emptyStateImage from 'figma:asset/82bf11dc68fa3a2a076c3a6cb177e63b44aab0b9.png';

// 定义月份数据接口
interface MonthData {
  totalEmployees: number;
  sent: number;
  viewed: number;
  confirmed: number;
}

// 定义考勤确认单接口
interface AttendanceConfirmationRecord {
  id: string;
  month: string;
  title: string;
  totalEmployees: number;
  sent: number;
  viewed: number;
  confirmed: number;
  showTip: boolean;
  tipContent: string;
  selectedFields: string[];
  afterRead: boolean;
  employeeSign: boolean;
  autoConfirm: boolean;
  employeeFeedback: boolean;
  feedbackPerson: string;
  createdAt: Date;
}

// 不同月份的考勤数据
const monthDataMap: Record<string, MonthData> = {
  '2025-08': { totalEmployees: 65, sent: 65, viewed: 62, confirmed: 58 },
  '2025-09': { totalEmployees: 70, sent: 65, viewed: 58, confirmed: 52 },
  '2025-10': { totalEmployees: 68, sent: 68, viewed: 64, confirmed: 61 },
  '2025-11': { totalEmployees: 70, sent: 0, viewed: 0, confirmed: 0 }, // 当前月
  '2025-12': { totalEmployees: 72, sent: 0, viewed: 0, confirmed: 0 }, // 未来月
  '2026-01': { totalEmployees: 73, sent: 0, viewed: 0, confirmed: 0 },
  '2026-02': { totalEmployees: 71, sent: 0, viewed: 0, confirmed: 0 },
};

export function AttendanceConfirmation() {
  const [selectedDate, setSelectedDate] = useState(new Date(2025, 10, 1)); // 2025年11月
  const [showDetail, setShowDetail] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createMethod, setCreateMethod] = useState<'upload' | 'sync'>('upload');
  const [showReminder, setShowReminder] = useState(false);
  const [showUploadPage, setShowUploadPage] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCreatePage, setShowCreatePage] = useState(false); // 新增：控制创建页面显示
  const [showDeleteDialog, setShowDeleteDialog] = useState(false); // 删除确认弹窗
  const [recordToDelete, setRecordToDelete] = useState<AttendanceConfirmationRecord | null>(null); // 待删除的记录
  
  // 考勤确认单记录列表
  const [confirmationRecords, setConfirmationRecords] = useState<AttendanceConfirmationRecord[]>([
    {
      id: '1',
      month: '2025-11',
      title: '2025年11月考勤确认单',
      totalEmployees: 70,
      sent: 0,
      viewed: 0,
      confirmed: 0,
      showTip: true,
      tipContent: '请仔细核对考勤数据，并及时确认！',
      selectedFields: ['姓名', '工号', '应到出勤天数', '实际出勤天数'],
      afterRead: false,
      employeeSign: true,
      autoConfirm: false,
      employeeFeedback: true,
      feedbackPerson: '孙成',
      createdAt: new Date('2025-11-01')
    }
  ]);

  const formatMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}年${month}月`;
  };

  const getMonthKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  const getCurrentMonthData = (): MonthData => {
    const key = getMonthKey(selectedDate);
    return monthDataMap[key] || { totalEmployees: 70, sent: 0, viewed: 0, confirmed: 0 };
  };

  // 获取当前月份的考勤确认单记录
  const getCurrentMonthRecords = () => {
    const key = getMonthKey(selectedDate);
    return confirmationRecords.filter(record => record.month === key);
  };

  const handlePrevMonth = () => {
    setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1));
  };

  const handleViewDetail = () => {
    setShowDetail(true);
  };

  const currentData = getCurrentMonthData();

  // 如果显示创建页面，渲染创建页面组件
  if (showCreatePage) {
    return <AttendanceConfirmationCreate onBack={() => setShowCreatePage(false)} />;
  }

  // 如果显示考勤存证页面，渲染考勤存证组件
  if (showEvidence) {
    return <AttendanceEvidence onBack={() => setShowEvidence(false)} />;
  }

  // 如果显示考勤确认提醒页面，渲染提醒组件
  if (showReminder) {
    return <AttendanceConfirmationReminder onBack={() => setShowReminder(false)} />;
  }

  // 如果显示设置页面，渲染设置组件
  if (showSettings) {
    return <AttendanceConfirmationSettings onBack={() => setShowSettings(false)} />;
  }

  // 如果显示详情页，渲染详情组件
  if (showDetail) {
    return <AttendanceConfirmationDetail selectedMonth={formatMonth(selectedDate)} onBack={() => setShowDetail(false)} />;
  }

  // 如果显示上传页面，渲染上传组件
  if (showUploadPage) {
    return <AttendanceConfirmationUpload 
      onBack={() => {
        setShowUploadPage(false);
      }} 
      onComplete={(data) => {
        // 创建新的考勤确认单记录
        const newRecord: AttendanceConfirmationRecord = {
          id: Date.now().toString(),
          month: data.month,
          title: data.title,
          totalEmployees: 70, // 默认值，实际应该从上传的数据中获取
          sent: 0,
          viewed: 0,
          confirmed: 0,
          showTip: data.showTip,
          tipContent: data.tipContent,
          selectedFields: data.selectedFields,
          afterRead: data.afterRead,
          employeeSign: data.employeeSign,
          autoConfirm: data.autoConfirm,
          employeeFeedback: data.employeeFeedback,
          feedbackPerson: data.feedbackPerson,
          createdAt: new Date()
        };
        
        // 添加到记录列表
        setConfirmationRecords([...confirmationRecords, newRecord]);
        
        // 切换到对应的月份
        const [year, monthNum] = data.month.split('-');
        setSelectedDate(new Date(parseInt(year), parseInt(monthNum) - 1, 1));
        
        // 关闭上传页面，显示详情页面
        setShowUploadPage(false);
        setShowDetail(true);
      }}
    />;
  }

  return (
    <div style={{ minWidth: '820px' }} className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤确认</h1>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto">
        <div className="salary-bill-page">
          {/* 头部操作栏 - 页面标准一规范 */}
          <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '20px' }}>
            <div className="flex items-center justify-between h-[32px]">
            {/* 左侧按钮组 */}
            <div className="flex items-center gap-3">
              {/* 创建考勤确认按钮 - 页面标准一主按钮 */}
              <div style={{ position: 'relative' }}>
                <button 
                  type="button" 
                  onClick={() => setShowCreateModal(true)}
                  className="px-4 text-white rounded flex items-center gap-2 h-[32px]"
                  style={{
                    backgroundColor: '#0089FF',
                    borderRadius: '5px',
                    fontSize: '14px',
                    border: 'none',
                    cursor: 'pointer',
                    position: 'relative',
                    zIndex: 10
                  }}
                >
                  <Plus size={16} />
                  <span>创建考勤确认</span>
                </button>

                {/* 脉冲动画效果 */}
                <div className="ripple-box" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
                  <div 
                    className="ripple-a"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      borderRadius: '5px',
                      backgroundColor: 'rgba(0, 137, 255, 0.4)',
                      animation: 'ripple 2s infinite'
                    }}
                  />
                  <div 
                    className="ripple-a"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      borderRadius: '5px',
                      backgroundColor: 'rgba(0, 137, 255, 0.4)',
                      animation: 'ripple 2s infinite 1s'
                    }}
                  />
                </div>
              </div>

              {/* 考勤存证按钮 - 页面标准一次按钮 */}
              <button 
                type="button" 
                className="px-4 text-gray-700 rounded flex items-center h-[32px] bg-white border border-gray-300 hover:border-[#0089FF] hover:text-[#0089FF]"
                style={{
                  borderRadius: '5px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onClick={() => setShowEvidence(true)}
              >
                <span>考勤存证</span>
              </button>

              {/* 考勤确认提醒按钮 - 页面标准一次按钮 */}
              <button 
                type="button" 
                className="px-4 text-gray-700 rounded flex items-center h-[32px] bg-white border border-gray-300 hover:border-[#0089FF] hover:text-[#0089FF]"
                style={{
                  borderRadius: '5px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onClick={() => setShowReminder(true)}
              >
                <span>考勤确认提醒</span>
              </button>
            </div>

            {/* 右侧月份选择器 - 页面标准一 h-[32px] */}
            <div className="flex items-center border border-gray-300 rounded" style={{ borderRadius: '5px', height: '32px' }}>
              <button 
                type="button" 
                onClick={handlePrevMonth}
                className="hover:bg-gray-50"
                style={{
                  padding: '0 10px',
                  height: '100%',
                  backgroundColor: 'white',
                  border: 'none',
                  borderRight: '1px solid #d9d9d9',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '5px 0 0 5px'
                }}
              >
                <ChevronLeft size={16} />
              </button>
              
              <div style={{ padding: '0 20px', fontSize: '14px', color: '#333', display: 'flex', alignItems: 'center', height: '100%' }}>
                {formatMonth(selectedDate)}
              </div>
              
              <button 
                type="button"
                onClick={handleNextMonth}
                className="hover:bg-gray-50"
                style={{
                  padding: '0 10px',
                  height: '100%',
                  backgroundColor: 'white',
                  border: 'none',
                  borderLeft: '1px solid #d9d9d9',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '0 5px 5px 0'
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
          </div>

          {/* 考勤确认单列表 - 页面标准一规范：距筛选栏13px */}
          <div style={{ padding: '13px 24px 0 24px' }}>
            <div className="main-content">
              {getCurrentMonthRecords().length === 0 ? (
                // 空状态 - 页面标准一规范
                <div style={{
                  textAlign: 'center',
                  paddingTop: '80px',
                  paddingBottom: '80px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}>
                  <img src={emptyStateImage} alt="空状态" style={{ width: '160px', height: '160px', marginBottom: '20px' }} />
                  <div style={{ fontSize: '14px', color: '#333', marginBottom: '8px' }}>
                    {formatMonth(selectedDate)}还未创建的考勤确认单
                  </div>
                  <div style={{ fontSize: '14px', color: '#999', marginBottom: '4px' }}>
                    点击左上角
                    <span 
                      style={{ color: '#0089FF', cursor: 'pointer' }}
                      onClick={() => setShowCreateModal(true)}
                    >
                      「+创建考勤确认」
                    </span>
                    快速创建
                  </div>
                  <div style={{ fontSize: '14px', color: '#999' }}>
                    切换月份可查看已发送的考勤确认单
                  </div>
                </div>
              ) : (
                // 渲染所有记录
                getCurrentMonthRecords().map((record) => (
                  <div key={record.id} className="billItem">
                    <div className="bill-box">
                      <div 
                        className="bill-card-box"
                        style={{
                          backgroundColor: 'white',
                          border: '1px solid #e8e8e8',
                          borderRadius: '8px',
                          padding: '24px',
                          marginBottom: '16px'
                        }}
                      >
                        {/* 横向布局：标题 | 数据统计 | 操作按钮 */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
                          {/* 左侧：图标 + 标题 */}
                          <div className="card-title" style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                            <div 
                              className="card-title-img"
                              style={{
                                width: '40px',
                                height: '40px',
                                backgroundColor: '#e6f7ff',
                                borderRadius: '50%',
                                marginRight: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              <svg width="24" height="24" viewBox="0 0 24 24" fill="#0089FF">
                                <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
                              </svg>
                            </div>
                            <div className="card-title-text" style={{ fontSize: '16px', fontWeight: 500, color: '#333', whiteSpace: 'nowrap' }}>
                              {record.title}
                            </div>
                          </div>

                          {/* 竖线分隔 */}
                          <div style={{ width: '1px', height: '40px', backgroundColor: '#e8e8e8', flexShrink: 0, marginLeft: '48px', marginRight: '0' }}></div>

                          {/* 中间：数据统计 - 横向排列 */}
                          <div className="card-body" style={{ display: 'flex', gap: '0', flex: 1, justifyContent: 'space-between', paddingLeft: '110px', paddingRight: '110px' }}>
                            <div className="number-content" style={{ textAlign: 'center', minWidth: '80px' }}>
                              <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px' }}>已发送</div>
                              <div className="value" style={{ fontSize: '24px', fontWeight: 600, color: '#333' }}>{record.sent}/{record.totalEmployees}</div>
                            </div>
                            <div className="number-content" style={{ textAlign: 'center', minWidth: '80px' }}>
                              <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px' }}>已查看</div>
                              <div className="value" style={{ fontSize: '24px', fontWeight: 600, color: '#333' }}>{record.viewed}</div>
                            </div>
                            <div className="number-content" style={{ textAlign: 'center', minWidth: '80px' }}>
                              <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px' }}>已确认</div>
                              <div className="value" style={{ fontSize: '24px', fontWeight: 600, color: '#333' }}>{record.confirmed}</div>
                            </div>
                          </div>

                          {/* 竖线分隔 */}
                          <div style={{ width: '1px', height: '40px', backgroundColor: '#e8e8e8', flexShrink: 0, marginLeft: '0', marginRight: '24px' }}></div>

                          {/* 右侧：操作按钮 - 横向排列 */}
                          <div className="card-handler" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                            <button 
                              type="button" 
                              className="ant-btn ant-btn-primary"
                              style={{
                                padding: '8px 20px',
                                backgroundColor: '#0089FF',
                                color: 'white',
                                border: 'none',
                                borderRadius: '5px',
                                fontSize: '14px',
                                cursor: 'pointer'
                              }}
                              onClick={handleViewDetail}
                            >
                              <span>查看详情</span>
                            </button>
                            <a 
                              className="handler-text"
                              style={{ color: '#0089FF', fontSize: '14px', cursor: 'pointer', textDecoration: 'none', whiteSpace: 'nowrap' }}
                              onClick={() => setShowSettings(true)}
                            >
                              设置
                            </a>
                            <a 
                              className="handler-text"
                              style={{ color: '#0089FF', fontSize: '14px', cursor: 'pointer', textDecoration: 'none', whiteSpace: 'nowrap' }}
                              onClick={() => {
                                setRecordToDelete(record);
                                setShowDeleteDialog(true);
                              }}
                            >
                              删除
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 底部Logo */}
          <div className="freeUseLogo-wrap" style={{ marginTop: '110px', paddingBottom: '24px', textAlign: 'center', display: 'flex', justifyContent: 'center' }}>
            <img 
              src="https://img.renlijia.com/202302/RLJ6Fjr3mUjx76x8PyL7m5kAts-354-32.png" 
              alt="人力家"
              style={{ height: '18px', opacity: 0.7 }}
            />
          </div>
        </div>
      </div>

      {/* 右侧悬浮工具栏 */}
      <div 
        className="guide-affix"
        style={{
          position: 'fixed',
          bottom: '32px',
          right: 0,
          backgroundColor: '#52606d',
          zIndex: 1000
        }}
      >
        <div className="aWrapper">
          <a 
            className="icon-font"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '12px 16px',
              color: 'white',
              fontSize: '12px',
              cursor: 'pointer',
              borderBottom: '1px solid rgba(255,255,255,0.2)',
              textDecoration: 'none'
            }}
          >
            <HelpCircle size={20} style={{ marginBottom: '4px' }} />
            <span>帮助</span>
          </a>
          <div className="helpCenterDivider"></div>
          <a 
            className="icon-font"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '12px 16px',
              color: 'white',
              fontSize: '12px',
              cursor: 'pointer',
              borderBottom: '1px solid rgba(255,255,255,0.2)',
              textDecoration: 'none'
            }}
          >
            <Newspaper size={20} style={{ marginBottom: '4px' }} />
            <span>资讯</span>
          </a>
          <div className="helpCenterDivider"></div>
          <a 
            className="icon-font"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '12px 16px',
              color: 'white',
              fontSize: '12px',
              cursor: 'pointer',
              textDecoration: 'none'
            }}
          >
            <Download size={20} style={{ marginBottom: '4px' }} />
            <span>导出</span>
          </a>
        </div>
      </div>

      {/* 创建考勤确认弹窗 */}
      {showCreateModal && (
        <>
          {/* 遮罩层 */}
          <div
            style={{
              position: 'fixed',
              top: '65px',
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(140, 140, 140, 0.5)',
              zIndex: 2000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onClick={() => setShowCreateModal(false)}
          >
            {/* 弹窗内容 */}
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                width: '520px',
                height: '338px',
                overflow: 'hidden',
                boxShadow: '0 3px 6px -4px rgba(0,0,0,.12), 0 6px 16px 0 rgba(0,0,0,.08), 0 9px 28px 8px rgba(0,0,0,.05)',
                display: 'flex',
                flexDirection: 'column'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 弹窗标题 */}
              <div style={{
                padding: '20px 24px',
                borderBottom: '1px solid #f0f0f0',
                height: '57px',
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: 500, color: '#333', margin: 0 }}>
                  创建考勤确认单
                </h3>
              </div>

              {/* 弹窗主体内容 */}
              <div style={{ padding: '24px', height: '228px', flexShrink: 0, overflow: 'hidden' }}>
                {/* 上传Excel文件选项 */}
                <div
                  style={{
                    border: createMethod === 'upload' ? '1px solid #0089FF' : '1px solid #d9d9d9',
                    borderRadius: '8px',
                    padding: '18px 26px 18px 16px',
                    marginBottom: '16px',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'all 0.3s',
                    width: '472px',
                    height: '82px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  onClick={() => setCreateMethod('upload')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '4px' }}>
                        上传Excel文件
                      </div>
                      <div style={{ fontSize: '14px', color: '#333', lineHeight: '22px' }}>
                        上传考勤报表文件，发起考勤确认
                      </div>
                    </div>
                    {/* 单选按钮 */}
                    <div
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: createMethod === 'upload' ? '6px solid #0089FF' : '2px solid #d9d9d9',
                        backgroundColor: 'white',
                        flexShrink: 0,
                        marginLeft: '16px',
                        transition: 'all 0.3s'
                      }}
                    />
                  </div>
                </div>

                {/* 同步考勤报表选项 */}
                <div
                  style={{
                    border: createMethod === 'sync' ? '1px solid #0089FF' : '1px solid #d9d9d9',
                    borderRadius: '8px',
                    padding: '18px 26px 18px 16px',
                    cursor: 'pointer',
                    position: 'relative',
                    backgroundColor: 'white',
                    transition: 'all 0.3s',
                    width: '472px',
                    height: '82px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  onClick={() => setCreateMethod('sync')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '4px' }}>
                        同步考勤报表
                      </div>
                      <div style={{ fontSize: '14px', color: '#333', lineHeight: '22px' }}>
                        无需上传文件，使用考勤月度汇总报表数据
                      </div>
                    </div>
                    {/* 单选按钮 */}
                    <div
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: createMethod === 'sync' ? '6px solid #0089FF' : '2px solid #d9d9d9',
                        backgroundColor: 'white',
                        flexShrink: 0,
                        marginLeft: '16px',
                        transition: 'all 0.3s'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* 弹窗底部按钮 */}
              <div style={{
                padding: '12px 24px',
                borderTop: '1px solid #f0f0f0',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                height: '53px',
                flexShrink: 0,
                alignItems: 'center'
              }}>
                <button
                  style={{
                    padding: '6px 20px',
                    fontSize: '14px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '5px',
                    backgroundColor: 'white',
                    color: '#333',
                    cursor: 'pointer',
                    height: '32px'
                  }}
                  onClick={() => setShowCreateModal(false)}
                >
                  取消
                </button>
                <button
                  style={{
                    padding: '6px 20px',
                    fontSize: '14px',
                    border: 'none',
                    borderRadius: '5px',
                    backgroundColor: '#0089FF',
                    color: 'white',
                    cursor: 'pointer',
                    height: '32px'
                  }}
                  onClick={() => {
                    // 这里可以添加确定后的逻辑
                    console.log('选择的创建方式:', createMethod);
                    setShowCreateModal(false);
                    if (createMethod === 'upload') {
                      setShowUploadPage(true);
                    } else if (createMethod === 'sync') {
                      setShowCreatePage(true);
                    }
                  }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 删除确认弹窗 */}
      {showDeleteDialog && recordToDelete && (
        <>
          {/* 遮罩层 */}
          <div
            style={{
              position: 'fixed',
              top: '65px',
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(140, 140, 140, 0.5)',
              zIndex: 2000,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              paddingTop: '150px'
            }}
            onClick={() => setShowDeleteDialog(false)}
          >
            {/* 弹窗内容 */}
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                width: '416px',
                height: '134px',
                padding: '32px 32px 24px',
                boxShadow: '0 3px 6px -4px rgba(0,0,0,.12), 0 6px 16px 0 rgba(0,0,0,.08), 0 9px 28px 8px rgba(0,0,0,.05)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 内容区：提示图标 + 文案 */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                {/* 警告图标 */}
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" style={{ flexShrink: 0, marginTop: '2px' }}>
                  <circle cx="11" cy="11" r="11" fill="#FAAD14"/>
                  <path d="M11 6V12" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                  <circle cx="11" cy="15" r="1" fill="white"/>
                </svg>
                
                {/* 文案 */}
                <div style={{ fontSize: '14px', color: '#333', lineHeight: '22px' }}>
                  确定删除「{recordToDelete.title}」吗？
                </div>
              </div>

              {/* 底部按钮 */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px'
              }}>
                <button
                  style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '5px',
                    backgroundColor: 'white',
                    color: '#333',
                    cursor: 'pointer',
                    height: '32px'
                  }}
                  onClick={() => setShowDeleteDialog(false)}
                >
                  取消
                </button>
                <button
                  style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    border: 'none',
                    borderRadius: '5px',
                    backgroundColor: '#0089FF',
                    color: 'white',
                    cursor: 'pointer',
                    height: '32px'
                  }}
                  onClick={() => {
                    // 删除记录
                    setConfirmationRecords(confirmationRecords.filter(r => r.id !== recordToDelete.id));
                    setShowDeleteDialog(false);
                  }}
                >
                  确认
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 添加CSS动画 */}
      <style>{`
        @keyframes ripple {
          0% {
            transform: scale(1);
            opacity: 0.4;
          }
          50% {
            transform: scale(1.15);
            opacity: 0.2;
          }
          100% {
            transform: scale(1.3);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}