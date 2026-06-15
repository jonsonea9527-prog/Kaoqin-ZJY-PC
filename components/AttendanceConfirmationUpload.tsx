import { Info } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import { MonthPicker } from './schedule-enhanced/shared/MonthPicker';
import { DateTimePicker } from './DateTimePicker';
import { SchedulePersonSelector, SelectedItem } from './schedule-enhanced/shared/SchedulePersonSelector';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { InfoTooltip } from './vacation/shared/InfoTooltip';

// 考勤确认助手通知示例图（占位）
const attendanceTooltipImage = 'https://via.placeholder.com/388x200?text=考勤确认助手通知示例';

// 隐藏空数据项弹窗的所有考勤字段常量 - 提取到组件外部避免每次渲染重新创建
const ALL_ATTENDANCE_FIELDS = [
  '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数', 
  '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果', 
  '出差时长', '休息日（转加班费）', '工作日（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假', 
  '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆', 
  '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长', 
  '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班', 
  '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
];

interface AttendanceConfirmationUploadProps {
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

export function AttendanceConfirmationUpload({ onBack, onComplete }: AttendanceConfirmationUploadProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchMethod, setMatchMethod] = useState<'userId' | 'jobNumber' | 'name'>('userId');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(30);
  
  // Excel解析相关状态
  const [availableMatchFields, setAvailableMatchFields] = useState<Array<'userId' | 'jobNumber' | 'name'>>([]);
  const [showSheetSelectModal, setShowSheetSelectModal] = useState(false);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [excelWorkbook, setExcelWorkbook] = useState<XLSX.WorkBook | null>(null);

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

  // 预计算隐藏空数据项弹窗的过滤字段和全选状态
  const filteredAttendanceFields = useMemo(
    () => ALL_ATTENDANCE_FIELDS.filter(field => field.includes(hideEmptySearchKeyword)),
    [hideEmptySearchKeyword]
  );
  const isAllAttendanceFieldsSelected = useMemo(
    () => filteredAttendanceFields.length > 0 && filteredAttendanceFields.every(field => hideEmptyItems.includes(field)),
    [filteredAttendanceFields, hideEmptyItems]
  );

  const steps = [
    { step: 1, label: '上传Excel考勤报表' },
    { step: 2, label: '预览表格数据' },
    { step: 3, label: '设置考勤确认' }
  ];

  // 解析Excel文件
  const parseExcelFile = (file: File, sheetName?: string) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        // 如果没有指定sheet名称，检查是否有多个sheet
        if (!sheetName) {
          if (workbook.SheetNames.length > 1) {
            // 显示sheet选择弹窗
            setSheetNames(workbook.SheetNames);
            setSelectedSheet(workbook.SheetNames[0]);
            setExcelWorkbook(workbook);
            setShowSheetSelectModal(true);
            return;
          } else {
            sheetName = workbook.SheetNames[0];
          }
        }
        
        // 解析指定的sheet
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];
        
        if (jsonData.length === 0) {
          toast.error('Excel文件解析出来的内容为空');
          return;
        }
        
        // 获取表头（第一行）
        const headers = jsonData[0] || [];
        
        // 检查是否包含必需字段
        const hasUserId = headers.some(h => h && h.toString().trim() === '员工UserID');
        const hasJobNumber = headers.some(h => h && h.toString().trim() === '工号');
        const hasName = headers.some(h => h && h.toString().trim() === '姓名');
        
        if (!hasUserId && !hasJobNumber && !hasName) {
          toast.error('Excel文件解析出来的内容为空');
          return;
        }
        
        // 设置可用的匹配字段
        const fields: Array<'userId' | 'jobNumber' | 'name'> = [];
        if (hasUserId) fields.push('userId');
        if (hasJobNumber) fields.push('jobNumber');
        if (hasName) fields.push('name');
        
        setAvailableMatchFields(fields);
        setMatchMethod(fields[0]); // 默认选择第一个可用字段
        setShowMatchModal(true);
        
      } catch (error) {
        console.error('Excel解析错误:', error);
        toast.error('Excel文件解析失败，请检查文件格式');
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleFileSelect = () => {
    // 触发文件选择
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        setUploadedFile(file);
        parseExcelFile(file);
      }
    };
    input.click();
  };
  
  // 确认选择的sheet
  const handleConfirmSheet = () => {
    if (!excelWorkbook || !selectedSheet || !uploadedFile) return;
    
    setShowSheetSelectModal(false);
    parseExcelFile(uploadedFile, selectedSheet);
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

  return (
    <div style={{ minWidth: '820px' }} className="h-full flex flex-col bg-white">
      {/* CSS hover tooltips - 替代 querySelector DOM 操作，避免布局抖动 */}
      <style>{`
        .tooltip-hover-trigger:hover > .info-tooltip {
          opacity: 1 !important;
        }
        .attendance-tooltip-trigger:hover > .attendance-tooltip {
          opacity: 1 !important;
          visibility: visible !important;
        }
      `}</style>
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
                    backgroundColor: item.step === currentStep ? '#1677ff' : 'white',
                    border: item.step === currentStep ? 'none' : (item.step < currentStep ? '2px solid #1677ff' : '2px solid #d9d9d9'),
                    color: item.step === currentStep ? 'white' : '#999',
                    fontSize: '16px',
                    fontWeight: 500,
                    flexShrink: 0
                  }}>
                    {item.step < currentStep ? (
                      <svg viewBox="0 0 1024 1024" width="20" height="20">
                        <path d="M892.064 261.888a31.936 31.936 0 0 0-45.216 1.472L421.664 717.248l-220.448-185.216a32 32 0 1 0-41.152 48.992l243.648 204.704a31.872 31.872 0 0 0 20.576 7.488 31.808 31.808 0 0 0 23.36-10.112L893.536 307.136a32 32 0 0 0-1.472-45.248z" fill="#1677ff" />
                      </svg>
                    ) : (
                      item.step
                    )}
                  </div>
                  
                  {/* 步骤文字 */}
                  <div style={{
                    marginLeft: '12px',
                    fontSize: '14px',
                    color: item.step === currentStep ? '#333' : (item.step < currentStep ? '#333' : '#999'),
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
          <>
            {/* 上传区域 */}
            <div style={{ padding: '0 24px 24px' }}>
              <div 
                onClick={handleFileSelect}
                style={{
                  width: '792px',
                  height: '302px',
                  margin: '0 auto',
                  border: '2px dashed #d9d9d9',
                  borderRadius: '4px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  backgroundColor: '#fafafa',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxSizing: 'border-box'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#1677ff';
                  e.currentTarget.style.backgroundColor = '#f0f7ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#d9d9d9';
                  e.currentTarget.style.backgroundColor = '#fafafa';
                }}
              >
                {/* 上传图标 */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  marginBottom: '24px' 
                }}>
                  <div style={{
                    position: 'relative',
                    width: '80px',
                    height: '80px'
                  }}>
                    {/* 文件夹图标 */}
                    <div style={{
                      position: 'absolute',
                      left: '10px',
                      top: '10px',
                      width: '50px',
                      height: '40px',
                      border: '2px dashed #d9d9d9',
                      borderRadius: '4px',
                      backgroundColor: 'white'
                    }} />
                    
                    {/* 上传箭头 */}
                    <div style={{
                      position: 'absolute',
                      right: '5px',
                      top: '5px',
                      width: '30px',
                      height: '30px',
                      backgroundColor: '#1677ff',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
                        <path d="M8 2L8 11M8 2L5 5M8 2L11 5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                        <path d="M3 14L13 14" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* 上传说明文字 */}
                <div style={{
                  fontSize: '14px',
                  color: '#666',
                  marginBottom: '24px',
                  lineHeight: '22px'
                }}>
                  直接上传你现有的Excel考勤报表，系统智能解析，无需模板
                </div>

                {/* 选择文件按钮 */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFileSelect();
                  }}
                  style={{
                    padding: '8px 32px',
                    backgroundColor: '#1677ff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '14px',
                    cursor: 'pointer',
                    fontWeight: 400
                  }}
                >
                  选择文件
                </button>

                {/* 显示已选择的文件 */}
              </div>

              {/* 说明区域 */}
              <div style={{
                width: '792px',
                height: '105px',
                margin: '24px auto 0',
                padding: '20px 24px',
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}>
                <div style={{ fontSize: '16px', color: '#333', fontWeight: 700, marginBottom: '8px' }}>
                  说明：
                </div>
                <div style={{ fontSize: '14px', color: '#666', lineHeight: '22px' }}>
                  • 如需下载导入模板，请点击{' '}
                  <a 
                    href="#" 
                    style={{ color: '#1677ff', textDecoration: 'none', cursor: 'pointer' }}
                    onClick={(e) => {
                      e.preventDefault();
                      // 创建Excel表头
                      const headers = ['姓名', '员工UserID', '工号', '手机号码', '应到出勤天数', '实际出勤天数', '出差天数', '事假', '病假', '丧假', '调休', '年假', '产假', '加班天数', '迟到次数', '早退次数', '上班缺卡次数', '下班缺卡次数', '旷工天数'];
                      const csvContent = headers.join('\t') + '\n';
                      
                      // 创建Blob对象
                      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
                      
                      // 创建下载链接
                      const link = document.createElement('a');
                      const url = URL.createObjectURL(blob);
                      link.setAttribute('href', url);
                      link.setAttribute('download', '考勤确认单导入模板.csv');
                      link.style.visibility = 'hidden';
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      URL.revokeObjectURL(url);
                    }}
                  >
                    下载模板
                  </a>
                </div>
              </div>

              {/* 底部空白占位 */}
              <div style={{ height: '120px' }} />
            </div>
          </>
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
              color: '#999'
            }}>
              <Info size={16} color="#999" style={{ marginTop: '2px', flexShrink: 0 }} />
              <span>确认概创建成功后，可以对考勤数据重新编辑</span>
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
                    }}>工号</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '120px'
                    }}>手机号码</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '120px'
                    }}>应到出勤天数</th>
                    <th style={{
                      padding: '0 16px',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#333',
                      borderBottom: '1px solid #f0f0f0',
                      borderRight: '1px solid #f0f0f0',
                      minWidth: '120px'
                    }}>实际出勤天数</th>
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
                      }}>{row.userId}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.jobNumber}</td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#666',
                        borderBottom: '1px solid #f0f0f0',
                        borderRight: '1px solid #f0f0f0'
                      }}>{row.phone}</td>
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
                  border: '1px solid #1677ff',
                  borderRadius: '4px',
                  backgroundColor: '#1677ff',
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
                  width: '108px',
                  height: '40px',
                  fontSize: '14px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  color: '#333',
                  cursor: 'pointer'
                }}
                onClick={() => {
                  setCurrentStep(1);
                  setUploadedFile(null);
                }}
              >
                重新上传
              </button>
              <button
                style={{
                  width: '108px',
                  height: '40px',
                  fontSize: '14px',
                  border: 'none',
                  borderRadius: '4px',
                  backgroundColor: '#1677ff',
                  color: 'white',
                  cursor: 'pointer'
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
                    borderLeft: '3px solid #1677ff'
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
                          backgroundColor: showTip ? '#1677ff' : '#d9d9d9',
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
                          placeholder="请仔细核对考勤数据，并及时���认！"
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
                    borderLeft: '3px solid #1677ff'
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
                            {selectedFields.slice(0, 3).map((field) => (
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
                                  {field.length > 4 ? field.slice(0, 4) + '...' : field}
                                </span>
                              </React.Fragment>
                            ))}
                            {selectedFields.length > 3 && (
                              <span style={{ color: '#999', flexShrink: 0 }}>...</span>
                            )}
                          </>
                        ) : (
                          <span style={{ color: '#999', fontSize: '14px' }}>请选择</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 数据为空时自动隐��� */}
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
                        className="tooltip-hover-trigger"
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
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
                    borderLeft: '3px solid #1677ff'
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
                        className="tooltip-hover-trigger"
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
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
                        backgroundColor: afterRead ? '#1677ff' : '#d9d9d9',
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
                        className="tooltip-hover-trigger"
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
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
                        backgroundColor: employeeSign ? '#1677ff' : '#d9d9d9',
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
                        className="tooltip-hover-trigger"
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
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
                        backgroundColor: autoConfirm ? '#1677ff' : '#d9d9d9',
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
                          minWidth: '200px',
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
                        className="tooltip-hover-trigger"
                        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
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
                        backgroundColor: employeeFeedback ? '#1677ff' : '#d9d9d9',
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
                          style={{ color: '#1677ff', marginLeft: '8px', textDecoration: 'none' }}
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
                        className="attendance-tooltip-trigger"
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

                {/* 模板设��� */}
                <div style={{
                  padding: '16px',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  marginBottom: '24px'
                }}>
                  {templates.length > 0 ? (
                    /* 有模板时：显示模板标签列表和按钮在同一行 */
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
                          border: '1px solid #1677ff',
                          color: '#1677ff',
                          borderRadius: '4px',
                          backgroundColor: 'white'
                        }}>
                          不使用模板
                        </span>
                        {templates.map((template, index) => (
                          <span key={index} style={{
                            padding: '2px 12px',
                            fontSize: '14px',
                            backgroundColor: '#e6f7ff',
                            color: '#1677ff',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                          }}>
                            {template}
                            <span 
                              style={{ cursor: 'pointer', fontSize: '16px' }}
                              onClick={() => {
                                setTemplates(templates.filter((_, i) => i !== index));
                              }}
                            >
                              ×
                            </span>
                          </span>
                        ))}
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
                          color: '#1677ff',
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
                  ) : (
                    /* 无模板时：显示输入框和按钮在同一行 */
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}>
                      <input
                        type="text"
                        placeholder=""
                        disabled
                        style={{
                          flex: 1,
                          padding: '6px 12px',
                          fontSize: '14px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          backgroundColor: 'white',
                          outline: 'none',
                          cursor: 'not-allowed'
                        }}
                      />
                      <div style={{
                        width: '1px',
                        height: '24px',
                        backgroundColor: '#d9d9d9'
                      }} />
                      <a 
                        href="#" 
                        style={{
                          fontSize: '14px',
                          color: '#1677ff',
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
                  )}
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
                    重新上传
                  </button>
                  <button
                    style={{
                      padding: '8px 32px',
                      fontSize: '14px',
                      border: 'none',
                      borderRadius: '4px',
                      backgroundColor: '#1677ff',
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
                {/* ���机外壳 */}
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
                        fontSize: '12px',
                        fontWeight: 600,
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
                                borderBottom: (field === '病假' || index < selectedFields.length - 1) ? '1px solid #f0f0f0' : 'none'
                              }}
                            >
                              <span style={{ fontSize: '14px', color: '#666' }}>{field}</span>
                              <span style={{ fontSize: '14px', color: '#333' }}>
                                {field === '姓名' ? '刘欣欣' : '0'}
                              </span>
                            </div>
                            {field === '病假' && (
                              <div
                                key={`${field}-signature`}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  padding: '12px',
                                  borderBottom: index < selectedFields.length - 1 ? '1px solid #f0f0f0' : 'none'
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
                          borderRadius: '4px',
                          backgroundColor: '#1677ff',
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

      {/* 匹配员工方式弹窗 */}
      {showMatchModal && (
        <>
          {/* 遮罩层 */}
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.45)',
              zIndex: 2000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onClick={() => setShowMatchModal(false)}
          >
            {/* 弹窗内容 */}
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                width: '520px',
                maxWidth: '90%',
                overflow: 'hidden',
                boxShadow: '0 3px 6px -4px rgba(0,0,0,.12), 0 6px 16px 0 rgba(0,0,0,.08), 0 9px 28px 8px rgba(0,0,0,.05)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 弹窗标题 */}
              <div style={{
                padding: '20px 24px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: 500, color: '#333', margin: 0 }}>
                  请选择匹配员工的方式
                </h3>
              </div>

              {/* 弹窗主体内容 */}
              <div style={{ padding: '24px' }}>
                {/* 通过员工UserID匹配 */}
                {availableMatchFields.includes('userId') && (
                  <div
                    style={{
                      width: '472px',
                      height: '56px',
                      border: matchMethod === 'userId' ? '1px solid #1677ff' : '1px solid #d9d9d9',
                      borderRadius: '4px',
                      padding: '16px 24px',
                      marginBottom: '16px',
                      cursor: 'pointer',
                      backgroundColor: matchMethod === 'userId' ? '#e6f7ff' : 'white',
                      transition: 'all 0.3s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      boxSizing: 'border-box'
                    }}
                    onClick={() => setMatchMethod('userId')}
                  >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: '#333' }}>
                      通过 <span>【员工UserID】</span> 匹配员工
                    </span>
                    {/* 帮助图标 */}
                    <InfoTooltip content="UserID是钉钉中员工账号的唯一标识，可以用来精准匹配员工">
                      <div style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: '1px solid #1677ff',
                        color: '#1677ff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        cursor: 'help'
                      }}>
                        ?
                      </div>
                    </InfoTooltip>
                  </div>
                  {/* 单选按钮 */}
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: matchMethod === 'userId' ? '6px solid #1677ff' : '2px solid #d9d9d9',
                      backgroundColor: 'white',
                      flexShrink: 0,
                      transition: 'all 0.3s'
                    }}
                  />
                  </div>
                )}

                {/* 通过工号匹配 */}
                {availableMatchFields.includes('jobNumber') && (
                  <div
                    style={{
                      width: '472px',
                      height: '56px',
                      border: matchMethod === 'jobNumber' ? '1px solid #1677ff' : '1px solid #d9d9d9',
                      borderRadius: '4px',
                      padding: '16px 24px',
                      marginBottom: '16px',
                      cursor: 'pointer',
                      backgroundColor: matchMethod === 'jobNumber' ? '#e6f7ff' : 'white',
                      transition: 'all 0.3s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      boxSizing: 'border-box'
                    }}
                    onClick={() => setMatchMethod('jobNumber')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '14px', color: '#333' }}>
                        通过 <span>【工号】</span> 匹配员工
                      </span>
                    </div>
                    {/* 单选按钮 */}
                    <div
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: matchMethod === 'jobNumber' ? '6px solid #1677ff' : '2px solid #d9d9d9',
                        backgroundColor: 'white',
                        flexShrink: 0,
                        transition: 'all 0.3s'
                      }}
                    />
                  </div>
                )}

                {/* 通过姓名匹配 */}
                {availableMatchFields.includes('name') && (
                  <div
                    style={{
                      width: '472px',
                      height: '56px',
                      border: matchMethod === 'name' ? '1px solid #1677ff' : '1px solid #d9d9d9',
                      borderRadius: '4px',
                      padding: '16px 24px',
                      marginBottom: '0',
                      cursor: 'pointer',
                      backgroundColor: matchMethod === 'name' ? '#e6f7ff' : 'white',
                      transition: 'all 0.3s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      boxSizing: 'border-box'
                    }}
                    onClick={() => setMatchMethod('name')}
                  >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: '#333' }}>
                      通过 <span>【姓名】</span> 匹配员工
                    </span>
                  </div>
                  {/* 单选按钮 */}
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: matchMethod === 'name' ? '6px solid #1677ff' : '2px solid #d9d9d9',
                      backgroundColor: 'white',
                      flexShrink: 0,
                      transition: 'all 0.3s'
                    }}
                  />
                  </div>
                )}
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
                    width: '88px',
                    height: '32px',
                    fontSize: '14px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    color: '#333',
                    cursor: 'pointer'
                  }}
                  onClick={handleReupload}
                >
                  重新上传
                </button>
                <button
                  style={{
                    width: '88px',
                    height: '32px',
                    fontSize: '14px',
                    border: 'none',
                    borderRadius: '4px',
                    backgroundColor: '#1677ff',
                    color: 'white',
                    cursor: 'pointer'
                  }}
                  onClick={handleConfirmMatch}
                >
                  确定匹配
                </button>
              </div>
            </div>
          </div>
        </>
      )}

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
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedFields.length === 19}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedFields(['姓名', '员工UserID', '工号', '手机号码', '应到出勤天数', '实际出勤天数', '出差天数', '事假', '病假', '丧假', '调休', '年假', '产假', '加班天数', '迟到次数', '早退次数', '上班缺卡次数', '下班缺卡次数', '旷工天数']);
                        } else {
                          setSelectedFields([]);
                        }
                      }}
                      style={{
                        width: '16px',
                        height: '16px',
                        cursor: 'pointer',
                        accentColor: '#1890FF'
                      }}
                    />
                    <span style={{ fontSize: '14px', color: '#333' }}>全选</span>
                  </label>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '12px', color: '#999' }}>将考勤项分组显示，员工端显示更清晰</span>
                    <button style={{
                      padding: '4px 15px',
                      fontSize: '14px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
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
                  {['姓名', '员工UserID', '工号', '手机号码', '应到出勤天数', '实际出勤天数', '出差天数', '事假', '病假', '丧假', '调休', '年假', '产假', '加班天数', '迟到次数', '早退次数', '上班缺卡次数', '下班缺卡次数', '旷工天数'].map((field) => {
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
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px', 
                          cursor: 'pointer',
                          flex: 1
                        }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedFields([...selectedFields, field]);
                              } else {
                                setSelectedFields(selectedFields.filter(f => f !== field));
                              }
                            }}
                            style={{
                              width: '16px',
                              height: '16px',
                              cursor: 'pointer',
                              accentColor: '#1890FF'
                            }}
                          />
                          <span style={{ fontSize: '14px', color: '#333' }}>{field}</span>
                        </label>
                        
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
                        color: '#1890FF',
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
                        color: '#1890FF',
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
                  borderRadius: '4px',
                  backgroundColor: '#1677ff',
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
                {/* 左侧标题和搜索 */}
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

                {/* 全选 */}
                <div style={{
                  padding: '12px 20px',
                  borderBottom: '1px solid #f0f0f0'
                }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={isAllAttendanceFieldsSelected}
                      onChange={(e) => {
                        if (e.target.checked) {
                          const newItems = [...hideEmptyItems];
                          filteredAttendanceFields.forEach(field => {
                            if (!newItems.includes(field)) {
                              newItems.push(field);
                            }
                          });
                          setHideEmptyItems(newItems);
                        } else {
                          setHideEmptyItems(hideEmptyItems.filter(item => !filteredAttendanceFields.includes(item)));
                        }
                      }}
                      style={{
                        width: '16px',
                        height: '16px',
                        cursor: 'pointer',
                        accentColor: '#1890FF'
                      }}
                    />
                    <span style={{ fontSize: '14px', color: '#666' }}>全选</span>
                  </label>
                </div>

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
                    {filteredAttendanceFields.map(field => (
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
                      >
                        <input
                          type="checkbox"
                          checked={hideEmptyItems.includes(field)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setHideEmptyItems([...hideEmptyItems, field]);
                            } else {
                              setHideEmptyItems(hideEmptyItems.filter(item => item !== field));
                            }
                          }}
                          style={{
                            width: '16px',
                            height: '16px',
                            cursor: 'pointer',
                            accentColor: '#1890FF'
                          }}
                        />
                        <span>{field}</span>
                      </label>
                    ))}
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
                            color: '#1890ff',
                            border: '1px solid #91d5ff'
                          }}
                        >
                          <span>{field}</span>
                          <span 
                            onClick={() => setHideEmptyItems(hideEmptyItems.filter(item => item !== field))}
                            style={{ 
                              cursor: 'pointer', 
                              color: '#1890ff',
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
                  borderRadius: '4px',
                  backgroundColor: '#1677ff',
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
          
          // 只选择第一个人员
          if (personItems.length > 0) {
            setFeedbackPerson(personItems[0].name);
            setShowPersonSelectModal(false);
          } else {
            // 如果没有选择人员，给出提示
            alert('请选择人员，不能选择部门');
          }
        }}
        title="选择考勤答疑人员"
        showOnlyDepartments={false}
        singleSelect={true}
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
                  e.target.style.borderColor = '#1677ff';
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
                  borderRadius: '4px',
                  backgroundColor: '#1677ff',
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

      {/* 选择工作表弹窗 */}
      {showSheetSelectModal && (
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
            zIndex: 2000
          }}
          onClick={() => setShowSheetSelectModal(false)}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              width: '480px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗标题 */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid #f0f0f0'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: 500, color: '#333', margin: 0 }}>
                请选择需要导入的工作表
              </h3>
            </div>

            {/* 弹窗内容 */}
            <div style={{ padding: '24px' }}>
              <select
                value={selectedSheet}
                onChange={(e) => setSelectedSheet(e.target.value)}
                style={{
                  width: '100%',
                  height: '36px',
                  padding: '0 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#333',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {sheetNames.map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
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
                onClick={() => setShowSheetSelectModal(false)}
                style={{
                  padding: '6px 16px',
                  fontSize: '14px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  color: '#333',
                  cursor: 'pointer',
                  height: '32px'
                }}
              >
                取消
              </button>
              <button
                onClick={handleConfirmSheet}
                style={{
                  padding: '6px 16px',
                  fontSize: '14px',
                  border: 'none',
                  borderRadius: '4px',
                  backgroundColor: '#1677ff',
                  color: 'white',
                  cursor: 'pointer',
                  height: '32px'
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