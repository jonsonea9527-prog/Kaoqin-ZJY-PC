import { ArrowLeft, Upload, FileText, Info } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';
import { DateRangePicker } from './schedule-enhanced/DateRangePicker';
import { MonthPicker } from './schedule-enhanced/shared/MonthPicker';
import { DateTimePicker } from './DateTimePicker';
import { SchedulePersonSelector, SelectedItem } from './schedule-enhanced/shared/SchedulePersonSelector';
import attendanceTooltipImage from 'figma:asset/77139ac50569d57add455419fa7545c882161a2b.png';
import { InfoTooltip } from './ui/info-tooltip';
import { DepartmentSelector, SelectedDepartment } from './schedule-enhanced/shared/DepartmentSelector';
import { AttendanceGroupSelector, SelectedAttendanceGroup } from './schedule-enhanced/shared/AttendanceGroupSelector';
import { CustomCheckbox } from './CustomCheckbox';

interface AttendanceConfirmationCreateProps {
  onBack?: () => void;
  onComplete?: (data: {
    month: string;
    title: string;
    showTip: boolean;
    tipContent: string;
    selectedFields: string[];
    afterRead: boolean;
    employeeSign: boolean;
    autoConfirm: boolean;
    employeeFeedback: boolean;
    feedbackPerson: string;
  }) => void;
}

// 模拟表格数据
const mockTableData = [
  { name: '刘欣欣', userId: '010056256...', jobNumber: '', phone: '', shouldAttend: '', actualAttend: '', businessTrip: '', personalLeave: '', sickLeave: '', late: '', leave: '', annualLeave: '' },
  { name: '董世颖', userId: '0103031819...', jobNumber: '', phone: '', shouldAttend: '', actualAttend: '', businessTrip: '', personalLeave: '', sickLeave: '', late: '', leave: '', annualLeave: '' },
  { name: '张悦玮', userId: '0107371346...', jobNumber: '', phone: '', shouldAttend: '', actualAttend: '', businessTrip: '', personalLeave: '', sickLeave: '', late: '', leave: '', annualLeave: '' },
  { name: 'YY', userId: '0109364426...', jobNumber: '18888', phone: '', shouldAttend: '', actualAttend: '', businessTrip: '', personalLeave: '', sickLeave: '', late: '', leave: '', annualLeave: '' },
  { name: '余皓', userId: '0111161525...', jobNumber: '', phone: '', shouldAttend: '', actualAttend: '', businessTrip: '', personalLeave: '', sickLeave: '', late: '', leave: '', annualLeave: '' },
  { name: '王娃秀', userId: '0116286703...', jobNumber: '', phone: '', shouldAttend: '', actualAttend: '', businessTrip: '', personalLeave: '', sickLeave: '', late: '', leave: '', annualLeave: '' },
  { name: '李小宝', userId: '0124442320...', jobNumber: '', phone: '', shouldAttend: '', actualAttend: '', businessTrip: '', personalLeave: '', sickLeave: '', late: '', leave: '', annualLeave: '' },
];

export function AttendanceConfirmationCreate({ onBack, onComplete }: AttendanceConfirmationCreateProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchMethod, setMatchMethod] = useState<'userId' | 'jobNumber' | 'name'>('userId');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(30);

  // 用于跟踪loading定时器，防止多次点击创建多个定时器
  const loadingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isLoadingRef = useRef(false);

  // 组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (loadingTimerRef.current) {
        clearInterval(loadingTimerRef.current);
        loadingTimerRef.current = null;
      }
    };
  }, []);

  // 步骤3配置项状态
  const [month, setMonth] = useState('2025-11');
  const [title, setTitle] = useState('2025年11月考勤确认单');
  const [showTip, setShowTip] = useState(true);
  const [tipContent, setTipContent] = useState('请仔细核对考勤数据，并及时确认！');
  const [selectedFields, setSelectedFields] = useState(['姓名', '工号', '手机号码', '应到出勤天数', '实际出勤天数', '出差天数', '事假', '病假', '丧假', '调休', '年假', '产假', '加班天数', '迟到次数', '早退次数', '上班缺卡次数', '下班缺卡次数', '旷工天数']);
  const [afterRead, setAfterRead] = useState(false);
  const [destroyTime, setDestroyTime] = useState(1);
  const [destroyTimeUnit, setDestroyTimeUnit] = useState<'分钟' | '小时' | '天'>('天');
  const [employeeSign, setEmployeeSign] = useState(true);
  const [autoConfirm, setAutoConfirm] = useState(false);
  const [autoConfirmDateTime, setAutoConfirmDateTime] = useState<Date | null>(null);
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const [employeeFeedback, setEmployeeFeedback] = useState(true);
  const [feedbackPerson, setFeedbackPerson] = useState('孙成');
  const [showFieldsModal, setShowFieldsModal] = useState(false);
  const [showHideEmptyModal, setShowHideEmptyModal] = useState(false);
  const [hideEmptyItems, setHideEmptyItems] = useState<string[]>([]);
  const [hideEmptySearchKeyword, setHideEmptySearchKeyword] = useState('');
  const [showPersonSelectModal, setShowPersonSelectModal] = useState(false);

  // 模板管理状态
  const [templates, setTemplates] = useState<string[]>([]);
  const [showAddTemplateModal, setShowAddTemplateModal] = useState(false);
  const [templateName, setTemplateName] = useState('');

  // 步骤1：设置考勤范围的状态
  const [attendanceItems, setAttendanceItems] = useState([
    '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数', 
    '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果', 
    '出差时长', '休息日（转加班费）', '工作日（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假', 
    '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆', 
    '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长', 
    '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班', 
    '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
  ]);
  const [startDate, setStartDate] = useState('2025-11-01');
  const [endDate, setEndDate] = useState('2025-11-30');
  const [personnelRange, setPersonnelRange] = useState('管理范围内全部员工');
  const [showDeptSelector, setShowDeptSelector] = useState(false);
  const [selectedDepts, setSelectedDepts] = useState<SelectedDepartment[]>([]);
  const [showGroupSelector, setShowGroupSelector] = useState(false);
  const [selectedGroups, setSelectedGroups] = useState<SelectedAttendanceGroup[]>([]);
  const [showItemsModal, setShowItemsModal] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  
  // Loading状态
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const steps = [
    { step: 1, label: '设置考勤范围' },
    { step: 2, label: '预览表格数据' },
    { step: 3, label: '设置考勤确认' }
  ];

  const handleFileSelect = () => {
    // 触发文件选择
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        setUploadedFile(file);
        // 显示匹配方式弹窗
        setShowMatchModal(true);
        console.log('选择的文件:', file.name);
      }
    };
    input.click();
  };

  const handleConfirmMatch = () => {
    // 确认匹配后进入步骤2
    setShowMatchModal(false);
    setCurrentStep(2);
  };

  const handleReupload = () => {
    // 重新上传
    setShowMatchModal(false);
    setUploadedFile(null);
    handleFileSelect();
  };

  const handleNextStep = () => {
    // 防止重复点击：如果正在loading中，直接返回
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;

    // 清理之前可能残留的定时器
    if (loadingTimerRef.current) {
      clearInterval(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }

    // 显示loading弹窗
    setShowLoadingModal(true);
    setLoadingProgress(0);
    
    // 进度条动画：2秒内从0%到100%
    const duration = 2000; // 2秒
    const intervalMs = 20; // 每20ms更新一次
    const totalSteps = duration / intervalMs;
    const increment = 100 / totalSteps;
    
    let currentProgress = 0;
    loadingTimerRef.current = setInterval(() => {
      currentProgress += increment;
      if (currentProgress >= 100) {
        currentProgress = 100;
        if (loadingTimerRef.current) {
          clearInterval(loadingTimerRef.current);
          loadingTimerRef.current = null;
        }
        // 进度完成后，短暂延迟然后关闭弹窗并进入下一步
        setTimeout(() => {
          setShowLoadingModal(false);
          setCurrentStep(2);
          isLoadingRef.current = false;
        }, 100);
      }
      setLoadingProgress(currentProgress);
    }, intervalMs);
  };

  return (
    <div style={{ minWidth: '820px' }} className="h-full flex flex-col bg-white">
      {/* 页面标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤确认</h1>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto">
        {/* 面包屑导航 */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
            <span 
              style={{ color: '#333', cursor: 'pointer' }}
              onClick={onBack}
            >
              考勤确认
            </span>
            <span style={{ color: '#d9d9d9' }}>{'>'}</span>
            <span style={{ color: '#333' }}>创建考勤确认</span>
          </div>
        </div>

        {/* 步骤条 */}
        <div style={{ padding: '40px 24px 32px' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center',
            width: '792px',
            margin: '0 auto',
            position: 'relative'
          }}>
            {steps.map((item, index) => (
              <div key={item.step} style={{ display: 'flex', alignItems: 'center', flex: index < steps.length - 1 ? 1 : 0, flexShrink: 0 }}>
                {/* 步骤项 */}
                <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                  {/* 步骤圆圈 */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: item.step === currentStep ? '#0089FF' : 'white',
                    border: item.step === currentStep ? 'none' : '2px solid #d9d9d9',
                    color: item.step === currentStep ? 'white' : '#999',
                    fontSize: '16px',
                    fontWeight: 500,
                    flexShrink: 0
                  }}>
                    {item.step < currentStep ? (
                      <svg viewBox="0 0 1024 1024" width="20" height="20">
                        <path d="M892.064 261.888a31.936 31.936 0 0 0-45.216 1.472L421.664 717.248l-220.448-185.216a32 32 0 1 0-41.152 48.992l243.648 204.704a31.872 31.872 0 0 0 20.576 7.488 31.808 31.808 0 0 0 23.36-10.112L893.536 307.136a32 32 0 0 0-1.472-45.248z" fill="#8a8a8a" />
                      </svg>
                    ) : (
                      item.step
                    )}
                  </div>
                  
                  {/* 步骤文字 */}
                  <div style={{
                    marginLeft: '12px',
                    fontSize: '14px',
                    color: item.step === currentStep ? '#333' : '#999',
                    fontWeight: item.step === currentStep ? 500 : 400,
                    whiteSpace: 'nowrap'
                  }}>
                    {item.label}
                  </div>
                </div>

                {/* 连接线（最后一个步骤不显示） */}
                {index < steps.length - 1 && (
                  <div style={{
                    flex: 1,
                    height: '2px',
                    backgroundColor: '#f0f0f0',
                    margin: '0 24px'
                  }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 根据当前步骤显示不同内容 */}
        {currentStep === 1 && (
          <div style={{ padding: '0 24px 40px' }}>
            <div style={{ 
              width: '792px', 
              margin: '0 auto'
            }}>
              {/* 三个表单字段的居中父容器 */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

              {/* 考勤确认项 */}
              <div style={{ 
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  minWidth: '140px',
                  justifyContent: 'flex-end'
                }}>
                  <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
                  <span style={{ fontSize: '14px', color: '#333' }}>考勤确认项</span>
                  <span style={{ marginLeft: '4px', display: 'inline-flex', alignItems: 'center' }}>
                    <InfoTooltip content="仅支持选择「报表设置」- 「字段设置」中创建的字段" maxWidth={280} iconSize={16} />
                  </span>
                  <span style={{ fontSize: '14px', color: '#333' }}>：</span>
                </div>
                <div 
                  onClick={() => setShowItemsModal(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '4px 11px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    height: '32px',
                    cursor: 'pointer',
                    gap: '8px',
                    width: '300px',
                    boxSizing: 'border-box'
                  }}
                >
                  <div style={{ 
                    flex: 1,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: '14px',
                    color: attendanceItems.length > 0 ? '#333' : '#999',
                    lineHeight: '22px'
                  }}>
                    {attendanceItems.length > 0
                      ? attendanceItems.join('，')
                      : '请选择考勤确认项'}
                  </div>
                  <svg 
                    viewBox="64 64 896 896" 
                    width="12" 
                    height="12" 
                    fill="#999"
                    style={{ flexShrink: 0 }}
                  >
                    <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z" />
                  </svg>
                </div>
              </div>

              {/* 考勤周期 */}
              <div style={{ 
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  minWidth: '140px',
                  justifyContent: 'flex-end'
                }}>
                  <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
                  <span style={{ fontSize: '14px', color: '#333' }}>考勤周期：</span>
                </div>
                <div style={{ width: '300px' }}>
                  <DateRangePicker
                    startDate={startDate}
                    endDate={endDate}
                    onStartDateChange={setStartDate}
                    onEndDateChange={setEndDate}
                    width="300px"
                    height="32px"
                    fontSize="14px"
                  />
                </div>
              </div>

              {/* 人员范围 */}
              <div style={{ 
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  minWidth: '140px',
                  justifyContent: 'flex-end'
                }}>
                  <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
                  <span style={{ fontSize: '14px', color: '#333' }}>人员范围</span>
                  <span style={{ marginLeft: '4px', display: 'inline-flex', alignItems: 'center' }}>
                    <InfoTooltip content="仅支持向你管理范围内的员工发送考勤确认单" maxWidth={280} iconSize={16} />
                  </span>
                  <span style={{ fontSize: '14px', color: '#333' }}>：</span>
                </div>
                <div style={{ position: 'relative', width: '300px' }}>
                  <select
                    value={personnelRange}
                    onChange={(e) => {
                      setPersonnelRange(e.target.value);
                      setSelectedDepts([]);
                      setSelectedGroups([]);
                    }}
                    style={{
                      width: '100%',
                      padding: '4px 32px 4px 11px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '14px',
                      color: '#333',
                      backgroundColor: 'white',
                      appearance: 'none',
                      cursor: 'pointer',
                      height: '32px',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option>管理范围内全部员工</option>
                    <option>部门</option>
                    <option>考勤组</option>
                  </select>
                  <svg 
                    viewBox="64 64 896 896" 
                    width="12" 
                    height="12" 
                    fill="#999"
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none'
                    }}
                  >
                    <path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z" />
                  </svg>
                </div>
              </div>

              {/* 选择部门（人员范围=部门时显示） */}
              {personnelRange === '部门' && (
                <div style={{ 
                  marginBottom: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    minWidth: '140px',
                    justifyContent: 'flex-end'
                  }}>
                    <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
                    <span style={{ fontSize: '14px', color: '#333' }}>选择部门</span>
                    <span style={{ fontSize: '14px', color: '#333' }}>：</span>
                  </div>
                  <div 
                    onClick={() => setShowDeptSelector(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 11px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      backgroundColor: 'white',
                      height: '32px',
                      cursor: 'pointer',
                      width: '300px',
                      boxSizing: 'border-box',
                      overflow: 'hidden'
                    }}
                  >
                    {selectedDepts.length > 0 ? (() => {
                      const totalCount = selectedDepts.length;
                      const maxDisplay = 4;
                      const displayItems = totalCount > maxDisplay ? selectedDepts.slice(0, maxDisplay) : selectedDepts;
                      const remainingCount = totalCount - maxDisplay;
                      return (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
                          {displayItems.map(dept => (
                            <div 
                              key={dept.id}
                              style={{ 
                                display: 'flex',
                                alignItems: 'center',
                                backgroundColor: '#EEEFF0',
                                padding: '2px 8px',
                                borderRadius: '2px',
                                fontSize: '14px',
                                height: '24px',
                                lineHeight: '24px',
                                gap: '4px',
                                flexShrink: 1,
                                minWidth: 0
                              }}
                            >
                              <svg viewBox="0 0 1024 1024" width="14" height="14" style={{ flexShrink: 0 }}>
                                <path d="M882.377 667.32h-59.739V512c0-19.775-16.067-35.843-35.842-35.843h-250.9V356.681h59.737c19.776 0 35.843-16.068 35.843-35.843V153.57c0-19.775-16.067-35.843-35.843-35.843H428.367c-19.776 0-35.843 16.068-35.843 35.843v167.267c0 19.775 16.067 35.843 35.843 35.843h59.738v119.476h-250.9c-19.776 0-35.843 16.068-35.843 35.843v155.32h-59.739c-19.775 0-35.842 16.067-35.842 35.842V870.43c0 19.775 16.067 35.843 35.842 35.843H308.89c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371h-59.738c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.266c19.776 0 35.843-16.068 35.843-35.843V703.162c0-19.775-16.067-35.843-35.843-35.843h-59.738V523.948h238.953v143.371H715.11c-19.776 0-35.843 16.068-35.843 35.843V870.43c0 19.775 16.067 35.843 35.843 35.843h167.267c19.775 0 35.842-16.068 35.842-35.843V703.162c0-19.775-16.067-35.843-35.842-35.843zM440.314 165.518h143.372V308.89H440.314V165.52z m-143.371 549.59v143.372H153.57V715.11h143.372z m286.743 143.372H440.314V715.11h143.372V858.48z m286.743 0H727.057V715.11H870.43V858.48z" fill="#333333" />
                              </svg>
                              <span style={{ 
                                color: '#333333',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                minWidth: 0
                              }}>
                                {dept.name}
                              </span>
                            </div>
                          ))}
                          {remainingCount > 0 && (
                            <div style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              height: '24px',
                              padding: '0 8px',
                              backgroundColor: '#EEEFF0',
                              borderRadius: '2px',
                              fontSize: '14px',
                              color: '#333333',
                              flexShrink: 0
                            }}>
                              +{remainingCount}个...
                            </div>
                          )}
                        </div>
                      );
                    })() : (
                      <span style={{ fontSize: '14px', color: '#999' }}>请选择</span>
                    )}
                  </div>
                </div>
              )}

              {/* 选择考勤组（人员范围=考勤组时显示） */}
              {personnelRange === '考勤组' && (
                <div style={{ 
                  marginBottom: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    minWidth: '140px',
                    justifyContent: 'flex-end'
                  }}>
                    <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
                    <span style={{ fontSize: '14px', color: '#333' }}>选择考勤组</span>
                    <span style={{ fontSize: '14px', color: '#333' }}>：</span>
                  </div>
                  <div 
                    onClick={() => setShowGroupSelector(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 11px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      backgroundColor: 'white',
                      height: '32px',
                      cursor: 'pointer',
                      width: '300px',
                      boxSizing: 'border-box',
                      overflow: 'hidden'
                    }}
                  >
                    {selectedGroups.length > 0 ? (() => {
                      const totalCount = selectedGroups.length;
                      const maxDisplay = 5;
                      const displayItems = totalCount > maxDisplay ? selectedGroups.slice(0, 4) : selectedGroups;
                      const remainingCount = totalCount > maxDisplay ? totalCount - 4 : 0;
                      return (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
                          {displayItems.map(group => (
                            <div 
                              key={group.id}
                              style={{ 
                                display: 'flex',
                                alignItems: 'center',
                                backgroundColor: '#EEEFF0',
                                padding: '2px',
                                borderRadius: '2px',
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
                              <span style={{ 
                                color: '#333333',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                minWidth: 0
                              }}>
                                {totalCount > maxDisplay ? `${group.name}...` : group.name}
                              </span>
                            </div>
                          ))}
                          {remainingCount > 0 && (
                            <div style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              height: '24px',
                              padding: '0 8px',
                              backgroundColor: '#EEEFF0',
                              borderRadius: '2px',
                              fontSize: '14px',
                              color: '#333333',
                              flexShrink: 0
                            }}>
                              +{remainingCount}个...
                            </div>
                          )}
                        </div>
                      );
                    })() : (
                      <span style={{ fontSize: '14px', color: '#999' }}>请选择</span>
                    )}
                  </div>
                </div>
              )}

              {/* 底部按钮 */}
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '12px',
                marginBottom: '80px'
              }}>
                <button
                  style={{
                    fontSize: '14px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    color: '#333',
                    cursor: 'pointer',
                    width: '108px',
                    height: '40px'
                  }}
                  onClick={onBack}
                >
                  返 回
                </button>
                <button
                  style={{
                    fontSize: '14px',
                    border: 'none',
                    borderRadius: '5px',
                    backgroundColor: '#0089FF',
                    color: 'white',
                    cursor: 'pointer',
                    width: '108px',
                    height: '40px'
                  }}
                  onClick={handleNextStep}
                >
                  下一步
                </button>
              </div>
              </div>{/* 居中父容器结束 */}
            </div>
          </div>
        )}

        {/* 步骤2：预览表格数据 */}
        {currentStep === 2 && (
          <div style={{ padding: '0 24px 24px' }}>
            {/* 提示信息 */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              marginBottom: '24px',
              fontSize: '14px',
              color: '#333'
            }}>
              <Info size={16} color="#0089FF" style={{ marginTop: '2px', flexShrink: 0 }} />
              <span>确认单创建成功后，可以对考勤数据再编辑</span>
            </div>

            {/* 表格容器 */}
            <div style={{
              border: '1px solid #f0f0f0',
              borderRadius: '4px',
              overflow: 'auto'
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: '1200px'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#fafafa', height: '42px' }}>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '130px'
                    }}>员工UserID</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '100px'
                    }}>姓名</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '120px'
                    }}>应出勤天数</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '100px'
                    }}>出勤天数</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '100px'
                    }}>出差天数</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '80px'
                    }}>事假</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '80px'
                    }}>病假</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '80px'
                    }}>迟到</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '80px'
                    }}>请假</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      minWidth: '80px'
                    }}>年假</th>
                  </tr>
                </thead>
                <tbody>
                  {mockTableData.map((row, index) => (
                    <tr key={index} style={{
                      backgroundColor: 'white',
                      height: '48px',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fafafa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                    >
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.userId}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#333',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.name}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.shouldAttend}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.actualAttend}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.businessTrip}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.personalLeave}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.sickLeave}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.late}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.leave}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0'
                      }}>{row.annualLeave}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 分页器 */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '16px',
              gap: '8px'
            }}>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1); // 切换每页条数时重置到第一页
                }}
                style={{
                  height: '32px',
                  padding: '0 8px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  color: '#333',
                  fontSize: '14px',
                  cursor: 'pointer',
                  marginRight: '8px'
                }}
              >
                <option value={30}>30条/页</option>
                <option value={50}>50条/页</option>
                <option value={100}>100条/页</option>
              </select>
              <button
                style={{
                  width: '32px',
                  height: '32px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  color: '#666',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              >
                {'<'}
              </button>
              <button
                style={{
                  width: '32px',
                  height: '32px',
                  border: '1px solid #0089FF',
                  borderRadius: '5px',
                  backgroundColor: '#0089FF',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                {currentPage}
              </button>
              <button
                style={{
                  width: '32px',
                  height: '32px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  color: '#666',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                {'>'}
              </button>
            </div>

            {/* 底部按钮 */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '12px',
              marginTop: '40px',
              marginBottom: '120px'
            }}>
              <button
                style={{
                  padding: '8px 32px',
                  fontSize: '14px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  color: '#333',
                  cursor: 'pointer',
                  height: '40px',
                  minWidth: '120px'
                }}
                onClick={() => {
                  setCurrentStep(1);
                  setUploadedFile(null);
                }}
              >
                重新同步
              </button>
              <button
                style={{
                  padding: '8px 32px',
                  fontSize: '14px',
                  border: 'none',
                  borderRadius: '5px',
                  backgroundColor: '#0089FF',
                  color: 'white',
                  cursor: 'pointer',
                  height: '40px',
                  minWidth: '120px'
                }}
                onClick={() => setCurrentStep(3)}
              >
                下一步
              </button>
            </div>
          </div>
        )}
        
        {/* 步骤3：设置考勤确认 */}
        {currentStep === 3 && (
          <div style={{ padding: '0 24px 24px' }}>
            <div style={{ display: 'flex', gap: '32px', alignItems: 'flex-start', justifyContent: 'center', maxWidth: '1200px', margin: '0 auto' }}>
              {/* 左侧配置区 */}
              <div style={{ flex: 1, maxWidth: '600px' }}>
                {/* 基本设置、显示设置、其他设置大卡片 */}
                <div style={{ backgroundColor: '#FAFAFA', borderRadius: '8px', padding: '24px', marginBottom: '24px' }}>
                  {/* 基本设置 */}
                  <div style={{ marginBottom: '32px' }}>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 500,
                    color: '#333',
                    marginBottom: '20px',
                    paddingLeft: '8px',
                    borderLeft: '3px solid #0089FF'
                  }}>
                    基本设置
                  </div>

                  {/* 所属月份 */}
                  <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '110px' }}>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      fontSize: '14px',
                      color: '#333',
                      marginRight: '12px'
                    }}>
                      <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
                      所属月份：
                    </label>
                    <MonthPicker
                      value={month}
                      onChange={(date) => {
                        // MonthPicker返回ISO格式，转换为YYYY-MM格式
                        const d = new Date(date);
                        const formattedMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                        setMonth(formattedMonth);
                        // 自动更新标题
                        setTitle(`${d.getFullYear()}年${String(d.getMonth() + 1).padStart(2, '0')}月考勤确认单`);
                      }}
                      placeholder="请选择月份"
                      width="300px"
                    />
                  </div>

                  {/* 标题 */}
                  <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '110px' }}>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      fontSize: '14px',
                      color: '#333',
                      marginRight: '12px'
                    }}>
                      <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
                      标题：
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="2025年11月考勤确认单"
                      style={{
                        width: '300px',
                        padding: '8px 12px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        fontSize: '14px',
                        color: '#333',
                        backgroundColor: '#fff'
                      }}
                    />
                  </div>

                  {/* 温馨提示 */}
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{
                      position: 'relative',
                      height: '22px',
                      marginBottom: '8px'
                    }}>
                      <label style={{
                        position: 'absolute',
                        left: '0',
                        width: '138px',
                        textAlign: 'right',
                        fontSize: '14px',
                        color: '#333',
                        lineHeight: '22px',
                        whiteSpace: 'nowrap'
                      }}>
                        温馨提示：
                      </label>
                      <label style={{
                        position: 'absolute',
                        left: '150px',
                        display: 'inline-block',
                        width: '44px',
                        height: '22px',
                        cursor: 'pointer'
                      }}>
                        <input
                          type="checkbox"
                          checked={showTip}
                          onChange={(e) => setShowTip(e.target.checked)}
                          style={{ display: 'none' }}
                        />
                        <span style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: showTip ? '#0089FF' : '#d9d9d9',
                          borderRadius: '22px',
                          transition: 'background-color 0.3s'
                        }} />
                        <span style={{
                          position: 'absolute',
                          left: showTip ? '24px' : '2px',
                          top: '2px',
                          width: '18px',
                          height: '18px',
                          backgroundColor: 'white',
                          borderRadius: '50%',
                          transition: 'left 0.3s',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }} />
                      </label>
                    </div>
                    {showTip && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingRight: '110px' }}>
                        <textarea
                          value={tipContent}
                          onChange={(e) => setTipContent(e.target.value)}
                          placeholder="请仔细核对考勤数据，并及时确认！"
                          style={{
                            width: '300px',
                            padding: '8px 12px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            fontSize: '14px',
                            color: '#333',
                            minHeight: '80px',
                            resize: 'vertical',
                            backgroundColor: '#fff'
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* 显示设置 */}
                <div style={{ marginBottom: '32px' }}>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 500,
                    color: '#333',
                    marginBottom: '20px',
                    paddingLeft: '8px',
                    borderLeft: '3px solid #0089FF'
                  }}>
                    显示设置
                  </div>

                  {/* 需要显示的考勤项 */}
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', paddingRight: '110px' }}>
                      <label style={{
                        position: 'absolute',
                        left: '0',
                        top: '8px',
                        width: '138px',
                        textAlign: 'right',
                        fontSize: '14px',
                        color: '#333',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end'
                      }}>
                        <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
                        需要显示的考勤项：
                      </label>
                      <div 
                        onClick={() => setShowFieldsModal(true)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '8px 12px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          height: '40px',
                          width: '300px',
                          backgroundColor: '#fff',
                          cursor: 'pointer',
                          overflow: 'hidden',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {selectedFields.length > 0 ? (
                          <>
                            {selectedFields.map((field, index) => (
                              <React.Fragment key={field}>
                                <span style={{
                                  padding: '2px 8px',
                                  fontSize: '14px',
                                  backgroundColor: '#fafafa',
                                  border: '1px solid #d9d9d9',
                                  borderRadius: '2px',
                                  color: '#666',
                                  flexShrink: 0
                                }}>
                                  {field}
                                </span>
                              </React.Fragment>
                            ))}
                            <span style={{ color: '#999', flexShrink: 0 }}>...</span>
                          </>
                        ) : (
                          <span style={{ color: '#999', fontSize: '14px' }}>请选择</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 数据为空时自动隐藏 */}
                  <div style={{ marginBottom: '20px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '110px' }}>
                    <label style={{
                      position: 'absolute',
                      left: '0',
                      width: '138px',
                      textAlign: 'right',
                      fontSize: '14px',
                      color: '#333',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '4px'
                    }}>
                      数据为空时自动隐藏
                      <span 
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
                        onMouseEnter={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '1';
                        }}
                        onMouseLeave={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '0';
                        }}
                      >
                        <svg 
                          viewBox="0 0 1024 1024" 
                          width="14" 
                          height="14"
                          style={{ cursor: 'help', verticalAlign: 'middle' }}
                        >
                          <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" 
                          fill="#999"
                        />
                        </svg>
                        <span style={{
                          position: 'absolute',
                          left: '50%',
                          bottom: '100%',
                          transform: 'translateX(-50%)',
                          marginBottom: '8px',
                          padding: '8px 12px',
                          backgroundColor: '#000',
                          color: '#fff',
                          fontSize: '12px',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap',
                          opacity: 0,
                          pointerEvents: 'none',
                          transition: 'opacity 0.2s',
                          zIndex: 1000
                        }}
                        className="info-tooltip">
                          在员工收到的考勤确认单上，隐藏数值为空（或数值为0）的考勤字段
                        </span>
                      </span>
                      ：
                    </label>
                    <div
                      onClick={() => setShowHideEmptyModal(true)}
                      style={{
                        width: '300px',
                        minHeight: '42px',
                        padding: '6px 8px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        fontSize: '14px',
                        color: hideEmptyItems.length > 0 ? '#333' : '#999',
                        backgroundColor: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '4px',
                        position: 'relative'
                      }}
                    >
                      {hideEmptyItems.length > 0 ? (
                        <>
                          {hideEmptyItems.slice(0, 3).map((field) => (
                            <span
                              key={field}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '2px 8px',
                                backgroundColor: '#f5f5f5',
                                borderRadius: '4px',
                                fontSize: '12px',
                                color: '#666',
                                border: '1px solid #e8e8e8'
                              }}
                            >
                              {field.length > 4 ? field.slice(0, 4) + '...' : field}
                            </span>
                          ))}
                          {hideEmptyItems.length > 3 && (
                            <span style={{ 
                              color: '#666',
                              fontSize: '12px'
                            }}>...</span>
                          )}
                        </>
                      ) : (
                        <span style={{ paddingLeft: '4px' }}>请选择</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 其他设置 */}
                <div style={{ marginBottom: '32px' }}>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 500,
                    color: '#333',
                    marginBottom: '20px',
                    paddingLeft: '8px',
                    borderLeft: '3px solid #0089FF'
                  }}>
                    其他设置
                  </div>

                  {/* 阅后即焚 */}
                  <div style={{
                    position: 'relative',
                    height: '22px',
                    marginBottom: '16px'
                  }}>
                    <label style={{
                      position: 'absolute',
                      left: '0',
                      width: '138px',
                      textAlign: 'right',
                      fontSize: '14px',
                      color: '#333',
                      lineHeight: '22px',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '4px'
                    }}>
                      阅后即焚
                      <span 
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
                        onMouseEnter={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '1';
                        }}
                        onMouseLeave={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '0';
                        }}
                      >
                        <svg 
                          viewBox="0 0 1024 1024" 
                          width="14" 
                          height="14"
                          style={{ cursor: 'help', verticalAlign: 'middle' }}
                        >
                          <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" 
                          fill="#999"
                        />
                        </svg>
                        <span style={{
                          position: 'absolute',
                          left: '50%',
                          bottom: '100%',
                          transform: 'translateX(-50%)',
                          marginBottom: '8px',
                          padding: '8px 12px',
                          backgroundColor: '#000',
                          color: '#fff',
                          fontSize: '12px',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap',
                          opacity: 0,
                          pointerEvents: 'none',
                          transition: 'opacity 0.2s',
                          zIndex: 1000
                        }}
                        className="info-tooltip">
                          在员工查看考勤确认一定时间之后，将变为不可查阅
                        </span>
                      </span>
                      ：
                    </label>
                    <label style={{
                      position: 'absolute',
                      left: '150px',
                      display: 'inline-block',
                      width: '44px',
                      height: '22px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={afterRead}
                        onChange={(e) => setAfterRead(e.target.checked)}
                        style={{ display: 'none' }}
                      />
                      <span style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: afterRead ? '#0089FF' : '#d9d9d9',
                        borderRadius: '22px',
                        transition: 'background-color 0.3s'
                      }} />
                      <span style={{
                        position: 'absolute',
                        left: afterRead ? '24px' : '2px',
                        top: '2px',
                        width: '18px',
                        height: '18px',
                        backgroundColor: 'white',
                        borderRadius: '50%',
                        transition: 'left 0.3s',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                      }} />
                    </label>
                  </div>

                  {/* 阅后即焚时间设置 */}
                  {afterRead && (
                    <div style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      paddingRight: '110px',
                      marginBottom: '16px',
                      paddingLeft: '150px'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '12px',
                        color: '#333',
                        whiteSpace: 'nowrap'
                      }}>
                        <span>员工查看</span>
                        <input
                          type="number"
                          min="1"
                          value={destroyTime}
                          onChange={(e) => setDestroyTime(Math.max(1, parseInt(e.target.value) || 1))}
                          style={{
                            width: '80px',
                            height: '32px',
                            padding: '4px 11px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            fontSize: '12px',
                            color: '#333',
                            textAlign: 'center'
                          }}
                        />
                        <select
                          value={destroyTimeUnit}
                          onChange={(e) => setDestroyTimeUnit(e.target.value as '分钟' | '小时' | '天')}
                          style={{
                            width: '100px',
                            height: '32px',
                            padding: '4px 11px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            fontSize: '12px',
                            color: '#333',
                            backgroundColor: '#fff',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="分钟">分钟</option>
                          <option value="小时">小时</option>
                          <option value="天">天</option>
                        </select>
                        <span>后自动销毁</span>
                      </div>
                    </div>
                  )}

                  {/* 员工签名 */}
                  <div style={{
                    position: 'relative',
                    height: '22px',
                    marginBottom: '16px'
                  }}>
                    <label style={{
                      position: 'absolute',
                      left: '0',
                      width: '138px',
                      textAlign: 'right',
                      fontSize: '14px',
                      color: '#333',
                      lineHeight: '22px',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '4px'
                    }}>
                      员工签名
                      <span 
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
                        onMouseEnter={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '1';
                        }}
                        onMouseLeave={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '0';
                        }}
                      >
                        <svg 
                          viewBox="0 0 1024 1024" 
                          width="14" 
                          height="14"
                          style={{ cursor: 'help', verticalAlign: 'middle' }}
                        >
                          <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" 
                          fill="#999"
                        />
                        </svg>
                        <span style={{
                          position: 'absolute',
                          left: '50%',
                          bottom: '100%',
                          transform: 'translateX(-50%)',
                          marginBottom: '8px',
                          padding: '8px 12px',
                          backgroundColor: '#000',
                          color: '#fff',
                          fontSize: '12px',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap',
                          opacity: 0,
                          pointerEvents: 'none',
                          transition: 'opacity 0.2s',
                          zIndex: 1000
                        }}
                        className="info-tooltip">
                          开启后，员工确认考勤时需要手写签名
                        </span>
                      </span>
                      ：
                    </label>
                    <label style={{
                      position: 'absolute',
                      left: '150px',
                      display: 'inline-block',
                      width: '44px',
                      height: '22px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={employeeSign}
                        onChange={(e) => setEmployeeSign(e.target.checked)}
                        style={{ display: 'none' }}
                      />
                      <span style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: employeeSign ? '#0089FF' : '#d9d9d9',
                        borderRadius: '22px',
                        transition: 'background-color 0.3s'
                      }} />
                      <span style={{
                        position: 'absolute',
                        left: employeeSign ? '24px' : '2px',
                        top: '2px',
                        width: '18px',
                        height: '18px',
                        backgroundColor: 'white',
                        borderRadius: '50%',
                        transition: 'left 0.3s',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                      }} />
                    </label>
                  </div>

                  {/* 自动确认 */}
                  <div style={{
                    position: 'relative',
                    height: '22px',
                    marginBottom: '16px'
                  }}>
                    <label style={{
                      position: 'absolute',
                      left: '0',
                      width: '138px',
                      textAlign: 'right',
                      fontSize: '14px',
                      color: '#333',
                      lineHeight: '22px',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '4px'
                    }}>
                      自动确认
                      <span 
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
                        onMouseEnter={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '1';
                        }}
                        onMouseLeave={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '0';
                        }}
                      >
                        <svg 
                          viewBox="0 0 1024 1024" 
                          width="14" 
                          height="14"
                          style={{ cursor: 'help', verticalAlign: 'middle' }}
                        >
                          <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" 
                          fill="#999"
                        />
                        </svg>
                        <span style={{
                          position: 'absolute',
                          left: '50%',
                          bottom: '100%',
                          transform: 'translateX(-50%)',
                          marginBottom: '8px',
                          padding: '8px 12px',
                          backgroundColor: '#000',
                          color: '#fff',
                          fontSize: '12px',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap',
                          opacity: 0,
                          pointerEvents: 'none',
                          transition: 'opacity 0.2s',
                          zIndex: 1000
                        }}
                        className="info-tooltip">
                          开启后，员工考勤确认单会在设置时间后自动确认
                        </span>
                      </span>
                      ：
                    </label>
                    <label style={{
                      position: 'absolute',
                      left: '150px',
                      display: 'inline-block',
                      width: '44px',
                      height: '22px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={autoConfirm}
                        onChange={(e) => setAutoConfirm(e.target.checked)}
                        style={{ display: 'none' }}
                      />
                      <span style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: autoConfirm ? '#0089FF' : '#d9d9d9',
                        borderRadius: '22px',
                        transition: 'background-color 0.3s'
                      }} />
                      <span style={{
                        position: 'absolute',
                        left: autoConfirm ? '24px' : '2px',
                        top: '2px',
                        width: '18px',
                        height: '18px',
                        backgroundColor: 'white',
                        borderRadius: '50%',
                        transition: 'left 0.3s',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                      }} />
                    </label>
                  </div>

                  {/* 自动确认时间设置 */}
                  {autoConfirm && (
                    <div style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      paddingLeft: '150px',
                      marginBottom: '16px'
                    }}>
                      <div
                        onClick={() => setShowDateTimePicker(true)}
                        style={{
                          padding: '4px 11px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '14px',
                          color: autoConfirmDateTime ? '#333' : '#999',
                          cursor: 'pointer',
                          width: '200px',
                          height: '32px',
                          display: 'flex',
                          alignItems: 'center',
                          backgroundColor: '#fff'
                        }}
                      >
                        {autoConfirmDateTime
                          ? `${autoConfirmDateTime.getFullYear()}-${(autoConfirmDateTime.getMonth() + 1).toString().padStart(2, '0')}-${autoConfirmDateTime.getDate().toString().padStart(2, '0')} ${autoConfirmDateTime.getHours().toString().padStart(2, '0')}:${autoConfirmDateTime.getMinutes().toString().padStart(2, '0')}:${autoConfirmDateTime.getSeconds().toString().padStart(2, '0')}`
                          : '请选择日期时间'}
                      </div>
                      <span style={{
                        marginLeft: '8px',
                        fontSize: '14px',
                        color: '#333'
                      }}>
                        后，没有确认的考勤确认单将自动确认
                      </span>
                    </div>
                  )}

                  {/* 员工反馈 */}
                  <div style={{
                    position: 'relative',
                    minHeight: '22px',
                    marginBottom: '16px'
                  }}>
                    <label style={{
                      position: 'absolute',
                      left: '0',
                      width: '138px',
                      textAlign: 'right',
                      fontSize: '14px',
                      color: '#333',
                      lineHeight: '22px',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '4px'
                    }}>
                      员工反馈
                      <span 
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
                        onMouseEnter={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '1';
                        }}
                        onMouseLeave={(e) => {
                          const tooltip = e.currentTarget.querySelector('.info-tooltip') as HTMLElement;
                          if (tooltip) tooltip.style.opacity = '0';
                        }}
                      >
                        <svg 
                          viewBox="0 0 1024 1024" 
                          width="14" 
                          height="14"
                          style={{ cursor: 'help', verticalAlign: 'middle' }}
                        >
                          <path d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" 
                          fill="#999"
                        />
                        </svg>
                        <span style={{
                          position: 'absolute',
                          left: '50%',
                          bottom: '100%',
                          transform: 'translateX(-50%)',
                          marginBottom: '8px',
                          padding: '8px 12px',
                          backgroundColor: '#000',
                          color: '#fff',
                          fontSize: '12px',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap',
                          opacity: 0,
                          pointerEvents: 'none',
                          transition: 'opacity 0.2s',
                          zIndex: 1000
                        }}
                        className="info-tooltip">
                          开启后，允许员工在考勤确认单上反馈考勤问题
                        </span>
                      </span>
                      ：
                    </label>
                    <label style={{
                      position: 'absolute',
                      left: '150px',
                      display: 'inline-block',
                      width: '44px',
                      height: '22px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={employeeFeedback}
                        onChange={(e) => setEmployeeFeedback(e.target.checked)}
                        style={{ display: 'none' }}
                      />
                      <span style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: employeeFeedback ? '#0089FF' : '#d9d9d9',
                        borderRadius: '22px',
                        transition: 'background-color 0.3s'
                      }} />
                      <span style={{
                        position: 'absolute',
                        left: employeeFeedback ? '24px' : '2px',
                        top: '2px',
                        width: '18px',
                        height: '18px',
                        backgroundColor: 'white',
                        borderRadius: '50%',
                        transition: 'left 0.3s',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                      }} />
                    </label>
                    {employeeFeedback && (
                      <div style={{
                        position: 'absolute',
                        left: '206px',
                        top: '0',
                        fontSize: '14px',
                        color: '#666',
                        lineHeight: '22px'
                      }}>
                        考勤答疑人员：<span style={{ color: '#333' }}>{feedbackPerson}</span>
                        <a 
                          href="#" 
                          onClick={(e) => {
                            e.preventDefault();
                            setShowPersonSelectModal(true);
                          }}
                          style={{ color: '#0089FF', marginLeft: '8px', textDecoration: 'none' }}
                        >
                          更换
                        </a>
                      </div>
                    )}
                  </div>

                  {/* 通知方式 */}
                  <div style={{
                    position: 'relative',
                    height: '22px',
                    marginBottom: '0'
                  }}>
                    <label style={{
                      position: 'absolute',
                      left: '0',
                      width: '138px',
                      textAlign: 'right',
                      fontSize: '14px',
                      color: '#333',
                      lineHeight: '22px'
                    }}>
                      通知方式：
                    </label>
                    <div style={{ 
                      position: 'absolute',
                      left: '150px',
                      fontSize: '14px',
                      color: '#666',
                      lineHeight: '22px'
                    }}>
                      考勤确认助手通知+待办
                      <span 
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          border: '1px solid #d9d9d9',
                          color: '#999',
                          fontSize: '12px',
                          marginLeft: '4px',
                          cursor: 'help',
                          verticalAlign: 'middle',
                          position: 'relative'
                        }}
                        onMouseEnter={(e) => {
                          const tooltip = e.currentTarget.querySelector('.attendance-tooltip');
                          if (tooltip instanceof HTMLElement) {
                            tooltip.style.opacity = '1';
                            tooltip.style.visibility = 'visible';
                          }
                        }}
                        onMouseLeave={(e) => {
                          const tooltip = e.currentTarget.querySelector('.attendance-tooltip');
                          if (tooltip instanceof HTMLElement) {
                            tooltip.style.opacity = '0';
                            tooltip.style.visibility = 'hidden';
                          }
                        }}
                      >
                        ?
                        {/* 悬浮提示框 */}
                        <div 
                          className="attendance-tooltip"
                          style={{
                            position: 'absolute',
                            bottom: '28px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '420px',
                            backgroundColor: '#fff',
                            border: '1px solid #e0e0e0',
                            borderRadius: '8px',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                            padding: '16px',
                            zIndex: 1000,
                            opacity: 0,
                            visibility: 'hidden',
                            transition: 'opacity 0.2s ease, visibility 0.2s ease',
                            pointerEvents: 'none'
                          }}
                        >
                          {/* 文案 */}
                          <div style={{
                            fontSize: '14px',
                            color: '#333',
                            lineHeight: '1.6',
                            marginBottom: '12px'
                          }}>
                            将通过「考勤确认助手」发送考勤确认单，如果员工当天未查看，次日将再发送一个「待办」。
                          </div>
                          {/* 图片 */}
                          <img 
                            src={attendanceTooltipImage}
                            alt="考勤确认助手示例"
                            style={{
                              width: '100%',
                              borderRadius: '4px',
                              border: '1px solid #f0f0f0'
                            }}
                          />
                          {/* 小三角箭头 */}
                          <div style={{
                            position: 'absolute',
                            bottom: '-8px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 0,
                            height: 0,
                            borderLeft: '8px solid transparent',
                            borderRight: '8px solid transparent',
                            borderTop: '8px solid #fff'
                          }} />
                          <div style={{
                            position: 'absolute',
                            bottom: '-9px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 0,
                            height: 0,
                            borderLeft: '8px solid transparent',
                            borderRight: '8px solid transparent',
                            borderTop: '8px solid #e0e0e0'
                          }} />
                        </div>
                      </span>
                    </div>
                  </div>
                </div>
                </div>

                {/* 模板设置 */}
                <div style={{
                  padding: '16px',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  marginBottom: '24px'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <div style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      flexWrap: 'wrap',
                      padding: '6px 12px',
                      backgroundColor: 'white',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      minHeight: '32px'
                    }}>
                      <span style={{
                        padding: '2px 12px',
                        fontSize: '14px',
                        border: '1px solid #0089FF',
                        color: '#0089FF',
                        borderRadius: '5px',
                        backgroundColor: 'white'
                      }}>
                        不使用模板
                      </span>
                      <span style={{
                        padding: '2px 12px',
                        fontSize: '14px',
                        backgroundColor: '#e6f7ff',
                        color: '#0089FF',
                        borderRadius: '5px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        初次模板
                        <span style={{ cursor: 'pointer' }}>×</span>
                      </span>
                    </div>
                    <div style={{
                      width: '1px',
                      height: '24px',
                      backgroundColor: '#d9d9d9'
                    }} />
                    <a 
                      href="#" 
                      style={{
                        fontSize: '14px',
                        color: '#0089FF',
                        textDecoration: 'none',
                        whiteSpace: 'nowrap'
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        setShowAddTemplateModal(true);
                      }}
                    >
                      + 添加以上设置为模板
                    </a>
                  </div>
                </div>

                {/* 底部按钮 */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '12px',
                  marginBottom: '120px'
                }}>
                  <button
                    style={{
                      padding: '8px 32px',
                      fontSize: '14px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      backgroundColor: 'white',
                      color: '#333',
                      cursor: 'pointer',
                      height: '40px',
                      minWidth: '120px'
                    }}
                    onClick={() => {
                      setCurrentStep(1);
                      setUploadedFile(null);
                    }}
                  >
                    重新同步
                  </button>
                  <button
                    style={{
                      padding: '8px 32px',
                      fontSize: '14px',
                      border: 'none',
                      borderRadius: '5px',
                      backgroundColor: '#0089FF',
                      color: 'white',
                      cursor: 'pointer',
                      height: '40px',
                      minWidth: '120px'
                    }}
                    onClick={() => {
                      console.log('完成设置');
                      // 调用 onComplete 回调，传递配置数据
                      if (onComplete) {
                        onComplete({
                          month,
                          title,
                          showTip,
                          tipContent,
                          selectedFields,
                          afterRead,
                          employeeSign,
                          autoConfirm,
                          employeeFeedback,
                          feedbackPerson
                        });
                      }
                      // 跳转回考勤确认详情页
                      if (onBack) {
                        onBack();
                      }
                    }}
                  >
                    完成设置
                  </button>
                </div>
              </div>

              {/* 右侧手机预览区 */}
              <div style={{
                width: '360px',
                flexShrink: 0,
                position: 'sticky',
                top: '24px'
              }}>
                {/* 手机外壳 */}
                <div style={{
                  width: '270px',
                  height: '536px',
                  border: '8px solid #ffffff',
                  borderRadius: '36px',
                  backgroundColor: '#000000',
                  overflow: 'hidden',
                  position: 'relative',
                  boxShadow: '0 0 0 2px #e0e0e0, 0 10px 30px rgba(0,0,0,0.15)'
                }}>
                  {/* 手机内容 */}
                  <div style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundColor: 'white'
                  }}>
                    {/* 固定标题栏 */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '16px 12px',
                      borderBottom: '1px solid #f0f0f0',
                      flexShrink: 0,
                      position: 'relative'
                    }}>
                      <h2 style={{
                        fontSize: '16px',
                        fontWeight: 500,
                        color: '#333',
                        margin: 0,
                        textAlign: 'center'
                      }}>
                        {title}
                      </h2>
                      <span style={{
                        padding: '2px 8px',
                        backgroundColor: '#ff9500',
                        color: 'white',
                        fontSize: '12px',
                        borderRadius: '4px',
                        whiteSpace: 'nowrap',
                        position: 'absolute',
                        right: '12px'
                      }}>
                        预览
                      </span>
                    </div>

                    {/* 可滚动内容区域 */}
                    <div style={{
                      flex: 1,
                      overflow: 'auto',
                      padding: '16px 12px'
                    }}>
                      {/* 温馨提示 */}
                      {showTip && tipContent && (
                        <div style={{
                          padding: '12px',
                          backgroundColor: '#fffbe6',
                          border: '1px solid #ffe58f',
                          borderRadius: '4px',
                          marginBottom: '16px'
                        }}>
                          <div style={{
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#333',
                            marginBottom: '4px'
                          }}>
                            温馨提示
                          </div>
                          <div style={{
                            fontSize: '13px',
                            color: '#666',
                            lineHeight: '1.6'
                          }}>
                            {tipContent}
                          </div>
                        </div>
                      )}

                      {/* 考勤数据列表 */}
                      <div style={{
                        border: '1px solid #f0f0f0',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        {selectedFields.map((field, index) => (
                          <React.Fragment key={field}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '12px',
                                borderBottom: (index === selectedFields.length - 1) ? 'none' : '1px solid #f0f0f0'
                              }}
                            >
                              <span style={{ fontSize: '14px', color: '#666' }}>{field}</span>
                              <span style={{ fontSize: '14px', color: '#333' }}>
                                {field === '姓名' ? '刘欣欣' : '0'}
                              </span>
                            </div>
                            {index === selectedFields.length - 1 && (
                              <div
                                key={`${field}-signature`}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  padding: '12px',
                                  borderBottom: 'none'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, minWidth: 0 }}>
                                  <span style={{ fontSize: '12px', color: '#666', whiteSpace: 'nowrap' }}>签名：</span>
                                  <img 
                                    src="https://img.renlijia.com/201909/RLJD5GaUu1n6i0M39W9VtdmIXR-318-128.png" 
                                    alt="签名"
                                    style={{ height: '16px', objectFit: 'contain', flexShrink: 0 }}
                                  />
                                </div>
                                <span style={{ fontSize: '12px', color: '#999', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                                  2025.12.18 03:35
                                </span>
                              </div>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* 固定底部按钮 */}
                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      padding: '12px',
                      borderTop: '1px solid #f0f0f0',
                      flexShrink: 0,
                      backgroundColor: 'white'
                    }}>
                      {employeeFeedback && (
                        <button style={{
                          flex: 1,
                          padding: '10px',
                          fontSize: '13px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          backgroundColor: 'white',
                          color: '#333',
                          cursor: 'pointer'
                        }}>
                          对考勤有疑问
                        </button>
                      )}
                      {employeeSign && (
                        <button style={{
                          flex: 1,
                          padding: '10px',
                          fontSize: '13px',
                          border: 'none',
                          borderRadius: '5px',
                          backgroundColor: '#0089FF',
                          color: 'white',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px'
                        }}>
                          <svg width="14" height="14" viewBox="0 0 16 16" fill="white">
                            <path d="M3 8L6 11L13 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                          </svg>
                          签名确认
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 需要显示的考勤项弹窗 */}
      {showFieldsModal && (
        <>
          {/* 遮罩层 */}
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(140, 140, 140, 0.3)',
              zIndex: 1000
            }}
            onClick={() => setShowFieldsModal(false)}
          />
          
          {/* 弹窗内容 */}
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '900px',
            height: '620px',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1001,
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* 弹窗标题 */}
            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '16px',
              fontWeight: 500,
              color: '#333'
            }}>
              需要显示的考勤项
            </div>

            {/* 弹窗主体内容 */}
            <div style={{ padding: '20px 24px', display: 'flex', gap: '24px', flex: 1, overflow: 'hidden' }}>
              {/* 左侧设置区 */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* 全选和新建分组 */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px'
                }}>
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                    onClick={() => {
                      if (selectedFields.length === 19) {
                        setSelectedFields([]);
                      } else {
                        setSelectedFields(['姓名', '员工UserID', '工号', '手机号码', '应到出勤天数', '实际出勤天数', '出差天数', '事假', '病假', '丧假', '调休', '年假', '产假', '加班天数', '迟到次数', '早退次数', '上班缺卡次数', '下班缺卡次数', '旷工天数']);
                      }
                    }}
                  >
                    <CustomCheckbox
                      checked={selectedFields.length === 19}
                      indeterminate={selectedFields.length > 0 && selectedFields.length < 19}
                      onChange={() => {}}
                    />
                    <span style={{ fontSize: '14px', color: '#333' }}>全选</span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '12px', color: '#999' }}>将考勤项分组显示，员工端显示更清晰</span>
                    <button style={{
                      padding: '4px 15px',
                      fontSize: '14px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '5px',
                      backgroundColor: 'white',
                      color: '#333',
                      cursor: 'pointer',
                      height: '32px'
                    }}>
                      新建分组
                    </button>
                  </div>
                </div>

                {/* 考勤项列表 */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0', flex: 1, overflow: 'auto' }}>
                  {['姓名', '员工UserID', '工号', '手机号码', '应到出勤天数', '实��出勤天数', '出差天数', '事假', '病假', '丧假', '调休', '年假', '产假', '加班天数', '迟到次数', '早退次数', '上班缺卡次数', '下班缺卡次数', '旷工天数'].map((field, index) => {
                    const isSelected = selectedFields.includes(field);
                    return (
                      <div
                        key={field}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '12px 0',
                          borderBottom: '1px solid #f0f0f0'
                        }}
                      >
                        <div
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '8px', 
                            cursor: 'pointer',
                            flex: 1
                          }}
                          onClick={() => {
                            if (isSelected) {
                              setSelectedFields(selectedFields.filter(f => f !== field));
                            } else {
                              setSelectedFields([...selectedFields, field]);
                            }
                          }}
                        >
                          <CustomCheckbox
                            checked={isSelected}
                            onChange={() => {}}
                          />
                          <span style={{ fontSize: '14px', color: '#333' }}>{field}</span>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ fontSize: '14px', color: '#ccc', cursor: 'not-allowed' }}>移动到</span>
                          <span style={{ fontSize: '14px', color: '#ccc', cursor: 'not-allowed' }}>备注</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 右侧手机预览 */}
              <div style={{ width: '270px', flexShrink: 0 }}>
                <div style={{
                  width: '240px',
                  height: '480px',
                  border: '8px solid #ffffff',
                  borderRadius: '36px',
                  backgroundColor: '#000000',
                  overflow: 'hidden',
                  boxShadow: '0 0 0 2px #e0e0e0, 0 10px 30px rgba(0,0,0,0.15)'
                }}>
                  <div style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundColor: 'white',
                    overflow: 'hidden'
                  }}>
                    {/* 手机标题栏 */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '12px',
                      borderBottom: '1px solid #f0f0f0',
                      flexShrink: 0
                    }}>
                      <span style={{ fontSize: '14px', fontWeight: 500, color: '#333' }}>
                        {title}
                      </span>
                    </div>

                    {/* 手机内容区 */}
                    <div style={{
                      flex: 1,
                      overflow: 'auto',
                      padding: '12px',
                      fontSize: '12px'
                    }}>
                      {/* 温馨提示 */}
                      {showTip && (
                        <div style={{
                          backgroundColor: '#fffbe6',
                          border: '1px solid #ffe58f',
                          borderRadius: '4px',
                          padding: '8px',
                          marginBottom: '12px'
                        }}>
                          <div style={{ fontWeight: 500, color: '#333', marginBottom: '4px' }}>温馨提示</div>
                          <div style={{ color: '#666', lineHeight: '1.5' }}>{tipContent}</div>
                        </div>
                      )}

                      {/* 考勤项列表 */}
                      <div>
                        {selectedFields.map((field, index) => (
                          <div key={field} style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            padding: '8px 0',
                            borderBottom: index < selectedFields.length - 1 ? '1px solid #f0f0f0' : 'none'
                          }}>
                            <div style={{ color: '#666', fontSize: '12px' }}>{field}</div>
                            <div style={{ color: '#333', fontSize: '12px', fontWeight: 500 }}>0</div>
                          </div>
                        ))}
                      </div>

                      {/* 签名区域 */}
                      {employeeSign && (
                        <div style={{
                          marginTop: '16px',
                          paddingTop: '12px',
                          borderTop: '1px solid #f0f0f0'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <span style={{ color: '#666', fontSize: '12px' }}>签名：</span>
                            <div style={{
                              width: '80px',
                              height: '30px',
                              border: '1px dashed #d9d9d9',
                              borderRadius: '2px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '10px',
                              color: '#999'
                            }}>
                              签名图片
                            </div>
                          </div>
                          <div style={{ color: '#999', fontSize: '10px' }}>2025.12.18 05:34</div>
                        </div>
                      )}
                    </div>

                    {/* 手机底部按钮 */}
                    <div style={{
                      display: 'flex',
                      borderTop: '1px solid #f0f0f0',
                      flexShrink: 0
                    }}>
                      <div style={{
                        flex: 1,
                        padding: '12px',
                        textAlign: 'center',
                        color: '#0089FF',
                        fontSize: '14px',
                        cursor: 'pointer',
                        borderRight: '1px solid #f0f0f0'
                      }}>
                        对考勤有疑问
                      </div>
                      <div style={{
                        flex: 1,
                        padding: '12px',
                        textAlign: 'center',
                        color: '#0089FF',
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}>
                        签名确认
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 弹窗底部按钮 */}
            <div style={{
              padding: '12px 24px',
              borderTop: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}>
              <button
                style={{
                  padding: '6px 20px',
                  fontSize: '14px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  color: '#333',
                  cursor: 'pointer',
                  height: '32px'
                }}
                onClick={() => setShowFieldsModal(false)}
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
                onClick={() => setShowFieldsModal(false)}
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}

      {/* 隐藏空数据项弹窗 */}
      {showHideEmptyModal && (
        <>
          {/* 遮罩层 */}
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(140, 140, 140, 0.3)',
              zIndex: 1000
            }}
            onClick={() => setShowHideEmptyModal(false)}
          />
          
          {/* 弹窗内容 */}
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '1000px',
            height: '600px',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1001,
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* 弹窗标题 */}
            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '16px',
              fontWeight: 500,
              color: '#333'
            }}>
              隐藏空数据项
            </div>

            {/* 弹窗主体内容 */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
              {/* 左侧：选择字段 */}
              <div style={{ 
                width: '615px', 
                borderRight: '1px solid #f0f0f0',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}>
                {/* 左侧标题和搜�� */}
                <div style={{ 
                  padding: '16px 20px',
                  borderBottom: '1px solid #f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div style={{ 
                    fontSize: '14px', 
                    color: '#333',
                    fontWeight: 500,
                    whiteSpace: 'nowrap'
                  }}>
                    选择字段
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      placeholder="请输入搜索内容"
                      value={hideEmptySearchKeyword}
                      onChange={(e) => setHideEmptySearchKeyword(e.target.value)}
                      style={{
                        width: '200px',
                        padding: '6px 32px 6px 12px',
                        fontSize: '14px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        outline: 'none'
                      }}
                    />
                    <svg
                      viewBox="64 64 896 896"
                      width="14"
                      height="14"
                      fill="#999"
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none'
                      }}
                    >
                      <path d="M909.6 854.5L649.9 594.8C690.2 542.7 712 479 712 412c0-80.2-31.3-155.4-87.9-212.1-56.6-56.7-132-87.9-212.1-87.9s-155.5 31.3-212.1 87.9C143.2 256.5 112 331.8 112 412c0 80.1 31.3 155.5 87.9 212.1C256.5 680.8 331.8 712 412 712c67 0 130.6-21.8 182.7-62l259.7 259.6a8.2 8.2 0 0 0 11.6 0l43.6-43.5a8.2 8.2 0 0 0 0-11.6zM570.4 570.4C528 612.7 471.8 636 412 636s-116-23.3-158.4-65.6C211.3 528 188 471.8 188 412s23.3-116.1 65.6-158.4C296 211.3 352.2 188 412 188s116.1 23.2 158.4 65.6S636 352.2 636 412s-23.3 116.1-65.6 158.4z"></path>
                    </svg>
                  </div>
                </div>

                {/* 全选（隐藏空数据项 - 自定义三态勾选框） */}
                {(() => {
                  const allFieldsHE = [
                    '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数',
                    '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果',
                    '出差时长', '休息日（转加班费）', '工作日（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假',
                    '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆',
                    '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长',
                    '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班',
                    '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
                  ];
                  const filtHE = allFieldsHE.filter(f => f.includes(hideEmptySearchKeyword));
                  const selCntHE = filtHE.filter(f => hideEmptyItems.includes(f)).length;
                  const allChkHE = filtHE.length > 0 && selCntHE === filtHE.length;
                  const someChkHE = selCntHE > 0 && !allChkHE;
                  return (
                    <div style={{ padding: '12px 20px', borderBottom: '1px solid #f0f0f0' }}>
                      <div
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                        onClick={() => {
                          if (allChkHE) {
                            setHideEmptyItems(hideEmptyItems.filter(item => !filtHE.includes(item)));
                          } else {
                            const nw = [...hideEmptyItems];
                            filtHE.forEach(f => { if (!nw.includes(f)) nw.push(f); });
                            setHideEmptyItems(nw);
                          }
                        }}
                      >
                        <CustomCheckbox
                          checked={allChkHE}
                          indeterminate={someChkHE}
                          onChange={() => {}}
                        />
                        <span style={{ fontSize: '14px', color: '#666' }}>全选</span>
                      </div>
                    </div>
                  );
                })()}

                {/* 字段列表 */}
                <div style={{ 
                  flex: 1, 
                  overflowY: 'auto',
                  padding: '0 20px'
                }}>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '12px 16px',
                    padding: '16px 0'
                  }}>
                    {[
                      '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数', 
                      '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果', 
                      '出差时长', '休息日（转加班费）', '工作���（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假', 
                      '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆', 
                      '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长', 
                      '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班', 
                      '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
                    ].filter(field => field.includes(hideEmptySearchKeyword)).map(field => {
                      const isSelectedHE = hideEmptyItems.includes(field);
                      return (
                        <label 
                          key={field} 
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '8px', 
                            cursor: 'pointer',
                            fontSize: '14px',
                            color: '#333'
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            if (isSelectedHE) {
                              setHideEmptyItems(hideEmptyItems.filter(item => item !== field));
                            } else {
                              setHideEmptyItems([...hideEmptyItems, field]);
                            }
                          }}
                        >
                          <CustomCheckbox
                            checked={isSelectedHE}
                            onChange={() => {}}
                          />
                          <span>{field}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 右侧：已选字段 */}
              <div style={{ 
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}>
                {/* 右侧标题 */}
                <div style={{ 
                  padding: '16px 20px',
                  borderBottom: '1px solid #f0f0f0',
                  fontSize: '14px',
                  color: '#333',
                  fontWeight: 500
                }}>
                  已选字段（{hideEmptyItems.length}项）
                </div>

                {/* 已选列表 */}
                <div style={{ 
                  flex: 1, 
                  overflowY: 'auto',
                  padding: '16px 20px'
                }}>
                  {hideEmptyItems.length === 0 ? (
                    <div style={{ 
                      textAlign: 'center', 
                      color: '#999', 
                      fontSize: '14px',
                      marginTop: '40px'
                    }}>
                      暂未选择任何字段
                    </div>
                  ) : (
                    <div style={{ 
                      display: 'flex', 
                      flexWrap: 'wrap',
                      gap: '8px',
                      alignContent: 'flex-start'
                    }}>
                      {hideEmptyItems.map((field) => (
                        <div 
                          key={field}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 8px',
                            backgroundColor: '#e6f7ff',
                            borderRadius: '4px',
                            fontSize: '14px',
                            color: '#0089FF',
                            border: '1px solid #91d5ff'
                          }}
                        >
                          <span>{field}</span>
                          <span 
                            onClick={() => setHideEmptyItems(hideEmptyItems.filter(item => item !== field))}
                            style={{ 
                              cursor: 'pointer', 
                              color: '#0089FF',
                              fontSize: '16px',
                              lineHeight: 1,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            ×
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 底部按钮 */}
            <div style={{
              padding: '12px 24px',
              borderTop: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}>
              <button
                style={{
                  padding: '6px 20px',
                  fontSize: '14px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: '#fff',
                  color: '#333',
                  cursor: 'pointer'
                }}
                onClick={() => setShowHideEmptyModal(false)}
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
                  color: '#fff',
                  cursor: 'pointer'
                }}
                onClick={() => setShowHideEmptyModal(false)}
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}
      
      {/* 选择部门弹窗（复用考勤存证页面的 DepartmentSelector） */}
      <DepartmentSelector
        isOpen={showDeptSelector}
        onClose={() => setShowDeptSelector(false)}
        onConfirm={(departments) => {
          setSelectedDepts(departments);
          setShowDeptSelector(false);
        }}
        title="请选择部门"
        initialSelected={selectedDepts}
      />

      {/* 选择考勤组弹窗 */}
      <AttendanceGroupSelector
        isOpen={showGroupSelector}
        onClose={() => setShowGroupSelector(false)}
        onConfirm={(groups) => {
          setSelectedGroups(groups);
          setShowGroupSelector(false);
        }}
        title="请选择考勤组"
        initialSelected={selectedGroups}
      />

      {/* 考勤确认项选择弹窗 */}
      {showItemsModal && (
        <>
          {/* 遮罩层 */}
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(140, 140, 140, 0.3)',
              zIndex: 1000
            }}
            onClick={() => setShowItemsModal(false)}
          />
          
          {/* 弹窗内容 */}
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '1000px',
            height: '600px',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1001,
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* 弹窗标题 */}
            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '16px',
              fontWeight: 500,
              color: '#333'
            }}>
              请选择考勤确认项
            </div>

            {/* 弹窗主体内容 */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
              {/* 左侧：选择字段 */}
              <div style={{ 
                width: '615px', 
                borderRight: '1px solid #f0f0f0',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}>
                {/* 左侧标题和搜索 */}
                <div style={{ 
                  padding: '0 20px',
                  height: '52px',
                  borderBottom: '1px solid #f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  boxSizing: 'border-box'
                }}>
                  <div style={{ 
                    fontSize: '14px', 
                    color: '#333',
                    fontWeight: 500,
                    whiteSpace: 'nowrap'
                  }}>
                    选择字段
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      placeholder="请输入搜索内容"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      style={{
                        width: '200px',
                        padding: '6px 32px 6px 12px',
                        fontSize: '14px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        outline: 'none'
                      }}
                    />
                    <svg
                      viewBox="64 64 896 896"
                      width="14"
                      height="14"
                      fill="#999"
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none'
                      }}
                    >
                      <path d="M909.6 854.5L649.9 594.8C690.2 542.7 712 479 712 412c0-80.2-31.3-155.4-87.9-212.1-56.6-56.7-132-87.9-212.1-87.9s-155.5 31.3-212.1 87.9C143.2 256.5 112 331.8 112 412c0 80.1 31.3 155.5 87.9 212.1C256.5 680.8 331.8 712 412 712c67 0 130.6-21.8 182.7-62l259.7 259.6a8.2 8.2 0 0 0 11.6 0l43.6-43.5a8.2 8.2 0 0 0 0-11.6zM570.4 570.4C528 612.7 471.8 636 412 636s-116-23.3-158.4-65.6C211.3 528 188 471.8 188 412s23.3-116.1 65.6-158.4C296 211.3 352.2 188 412 188s116.1 23.2 158.4 65.6S636 352.2 636 412s-23.3 116.1-65.6 158.4z"></path>
                    </svg>
                  </div>
                </div>

                {/* 全选（自定义三态勾选框） */}
                {(() => {
                  const allFieldsForSA = [
                    '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数',
                    '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果',
                    '出差时长', '休息日（转加班费）', '工作日（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假',
                    '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆',
                    '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长',
                    '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班',
                    '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
                  ];
                  const filtSA = allFieldsForSA.filter(f => f.includes(searchKeyword));
                  const selCntSA = filtSA.filter(f => attendanceItems.includes(f)).length;
                  const allChk = filtSA.length > 0 && selCntSA === filtSA.length;
                  const someChk = selCntSA > 0 && !allChk;
                  return (
                    <div style={{ padding: '12px 20px', borderBottom: '1px solid #f0f0f0' }}>
                      <div
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                        onClick={() => {
                          if (allChk) {
                            setAttendanceItems(attendanceItems.filter(item => !filtSA.includes(item)));
                          } else {
                            const nw = [...attendanceItems];
                            filtSA.forEach(f => { if (!nw.includes(f)) nw.push(f); });
                            setAttendanceItems(nw);
                          }
                        }}
                      >
                        <CustomCheckbox
                          checked={allChk}
                          indeterminate={someChk}
                          onChange={() => {}}
                        />
                        <span style={{ fontSize: '14px', color: '#333' }}>全选</span>
                      </div>
                    </div>
                  );
                })()}
                {/* 字段列表 */}
                <div style={{ flex: 1, overflow: 'auto', padding: '12px 20px' }}>
                  <div style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '8px 12px'
                  }}>
                    {[
                      '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数', 
                      '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果', 
                      '出差时长', '休息日（转加班费）', '工作日（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假', 
                      '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆', 
                      '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长', 
                      '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班', 
                      '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
                    ].filter(field => field.includes(searchKeyword)).map((field) => {
                      const isSelected = attendanceItems.includes(field);
                      return (
                        <label 
                          key={field}
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '8px', 
                            cursor: 'pointer',
                            overflow: 'hidden'
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            if (isSelected) {
                              setAttendanceItems(attendanceItems.filter(f => f !== field));
                            } else {
                              setAttendanceItems([...attendanceItems, field]);
                            }
                          }}
                        >
                          <CustomCheckbox
                            checked={isSelected}
                            onChange={() => {}}
                          />
                          <span style={{ 
                            fontSize: '14px', 
                            color: '#333',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {field}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 右侧：已选字段 */}
              <div style={{ 
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}>
                <div style={{ 
                  padding: '0 20px',
                  height: '52px',
                  fontSize: '14px',
                  color: '#333',
                  fontWeight: 500,
                  borderBottom: '1px solid #f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  boxSizing: 'border-box'
                }}>
                  已选字段：
                </div>
                <div style={{ 
                  flex: 1, 
                  overflow: 'auto',
                  padding: '16px 20px'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: '12px' 
                  }}>
                    {attendanceItems.map((field) => (
                      <div
                        key={field}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          width: '100px',
                          height: '28px',
                          padding: '5px 6px',
                          backgroundColor: '#0089FF1F',
                          borderRadius: '4px',
                          fontSize: '12px',
                          color: '#0089FF',
                          boxSizing: 'border-box'
                        }}
                      >
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{field}</span>
                        <svg
                          viewBox="64 64 896 896"
                          width="10"
                          height="10"
                          fill="#0089FF"
                          style={{ cursor: 'pointer', flexShrink: 0 }}
                          onClick={() => {
                            setAttendanceItems(attendanceItems.filter(f => f !== field));
                          }}
                        >
                          <path d="M799.86 166.31c.02 0 .04.02.08.06l57.69 57.7c.04.03.05.05.06.08a.12.12 0 010 .06c0 .03-.02.05-.06.09L569.93 512l287.7 287.7c.04.04.05.06.06.09a.12.12 0 010 .07c0 .02-.02.04-.06.08l-57.7 57.69c-.03.04-.05.05-.07.06a.12.12 0 01-.07 0c-.03 0-.05-.02-.09-.06L512 569.93l-287.7 287.7c-.04.04-.06.05-.09.06a.12.12 0 01-.07 0c-.02 0-.04-.02-.08-.06l-57.69-57.7c-.04-.03-.05-.05-.06-.07a.12.12 0 010-.07c0-.03.02-.05.06-.09L454.07 512l-287.7-287.7c-.04-.04-.05-.06-.06-.09a.12.12 0 010-.07c0-.02.02-.04.06-.08l57.7-57.69c.03-.04.05-.05.07-.06a.12.12 0 01.07 0c.03 0 .05.02.09.06L512 454.07l287.7-287.7c.04-.04.06-.05.09-.06a.12.12 0 01.07 0z"></path>
                        </svg>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 弹窗底部按钮 */}
            <div style={{
              padding: '12px 24px',
              borderTop: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}>
              <button
                style={{
                  padding: '6px 20px',
                  fontSize: '14px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  color: '#333',
                  cursor: 'pointer',
                  height: '32px'
                }}
                onClick={() => setShowItemsModal(false)}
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
                onClick={() => setShowItemsModal(false)}
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}

      {/* Loading弹窗 */}
      {showLoadingModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '32px 40px',
            minWidth: '400px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
          }}>
            {/* 提示文字 */}
            <div style={{
              fontSize: '14px',
              color: '#333',
              marginBottom: '24px',
              textAlign: 'center'
            }}>
              正在生成考勤确认单，请稍候...
            </div>
            
            {/* 进度条容器 */}
            <div style={{
              width: '100%',
              height: '8px',
              backgroundColor: '#f0f0f0',
              borderRadius: '4px',
              overflow: 'hidden',
              position: 'relative'
            }}>
              {/* 进度条 */}
              <div style={{
                width: `${loadingProgress}%`,
                height: '100%',
                backgroundColor: '#0089FF',
                borderRadius: '4px',
                transition: 'width 0.02s linear'
              }} />
            </div>
            
            {/* 百分比文字 */}
            <div style={{
              fontSize: '14px',
              color: '#666',
              marginTop: '12px',
              textAlign: 'center'
            }}>
              {Math.round(loadingProgress)}%
            </div>
          </div>
        </div>
      )}

      {/* 日期时间选择器 */}
      {showDateTimePicker && (
        <DateTimePicker
          value={autoConfirmDateTime}
          onChange={setAutoConfirmDateTime}
          onClose={() => setShowDateTimePicker(false)}
        />
      )}

      {/* 人员选择弹窗 */}
      <SchedulePersonSelector
        isOpen={showPersonSelectModal}
        onClose={() => setShowPersonSelectModal(false)}
        onConfirm={(items: SelectedItem[]) => {
          // 过滤出人员类型的选项（排除部门）
          const personItems = items.filter(item => item.type === 'person');
          
          if (personItems.length > 0) {
            // 使用第一个选中的人员
            setFeedbackPerson(personItems[0].name);
          }
          
          setShowPersonSelectModal(false);
        }}
        title="选择考勤答疑人员"
        initialSelectedItems={feedbackPerson ? [{ id: '1', name: feedbackPerson, type: 'person' as const }] : []}
        maxSelection={1}
      />

      {/* 保存为模板弹窗 */}
      {showAddTemplateModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
          onClick={() => setShowAddTemplateModal(false)}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              width: '400px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗标题 */}
            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <h3 className="text-xl" style={{ margin: 0, color: '#333', fontWeight: 600 }}>
                保存为模板
              </h3>
              <button
                onClick={() => setShowAddTemplateModal(false)}
                style={{
                  border: 'none',
                  background: 'none',
                  fontSize: '20px',
                  cursor: 'pointer',
                  color: '#999',
                  padding: 0,
                  lineHeight: 1
                }}
              >
                ×
              </button>
            </div>

            {/* 弹窗内容 */}
            <div style={{ padding: '24px' }}>
              <div style={{ marginBottom: '8px', fontSize: '14px', color: '#333' }}>
                模板名称
              </div>
              <input
                type="text"
                placeholder="请输入模板名称"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: '14px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#0089FF';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d9d9d9';
                }}
              />
            </div>

            {/* 弹窗底部按钮 */}
            <div style={{
              padding: '12px 24px',
              borderTop: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '8px'
            }}>
              <button
                onClick={() => {
                  setShowAddTemplateModal(false);
                  setTemplateName('');
                }}
                style={{
                  padding: '6px 16px',
                  fontSize: '14px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  color: '#333',
                  cursor: 'pointer'
                }}
              >
                取消
              </button>
              <button
                onClick={() => {
                  if (templateName.trim()) {
                    setTemplates([...templates, templateName.trim()]);
                    setShowAddTemplateModal(false);
                    setTemplateName('');
                  }
                }}
                style={{
                  padding: '6px 16px',
                  fontSize: '14px',
                  border: 'none',
                  borderRadius: '5px',
                  backgroundColor: '#0089FF',
                  color: 'white',
                  cursor: templateName.trim() ? 'pointer' : 'not-allowed',
                  opacity: templateName.trim() ? 1 : 0.6
                }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
