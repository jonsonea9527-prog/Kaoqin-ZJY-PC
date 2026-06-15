import { ArrowLeft } from 'lucide-react';
import React, { useState } from 'react';
import { MonthPicker } from './schedule-enhanced/shared/MonthPicker';
import { DateTimePicker } from './DateTimePicker';
import { SchedulePersonSelector, SelectedItem } from './schedule-enhanced/shared/SchedulePersonSelector';
import { CustomCheckbox } from './CustomCheckbox';
import attendanceTooltipImage from 'figma:asset/77139ac50569d57add455419fa7545c882161a2b.png';

interface AttendanceConfirmationSettingsProps {
  selectedMonth: string;
  onBack?: () => void;
}

export function AttendanceConfirmationSettings({ selectedMonth, onBack }: AttendanceConfirmationSettingsProps) {
  // 配置项状态
  const [month, setMonth] = useState(selectedMonth || '2025-11');
  const [title, setTitle] = useState(() => {
    if (!selectedMonth) {
      return '2025年11月考勤确认单';
    }
    const [year, monthNum] = selectedMonth.split('-');
    return `${year}年${monthNum}月考勤确认单`;
  });
  const [showTip, setShowTip] = useState(true);
  const [tipContent, setTipContent] = useState('请仔细核对考勤数据,并及时确认!');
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

  // 所有可选考勤项
  const allFields = [
    '姓名', '工号', '手机号码', '应到出勤天数', '实际出勤天数', '出差天数',
    '事假', '病假', '丧假', '调休', '年假', '产假', '陪产假', '婚假',
    '加班天数', '迟到次数', '早退次数', '上班缺卡次数', '下班缺卡次数', '旷工天数'
  ];

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <style>{`
        .breadcrumb-link-settings { cursor: pointer; color: #8c8c8c; transition: color 0.3s; }
        .breadcrumb-link-settings:hover { color: #0089FF; }
        .tooltip-trigger .info-tooltip { opacity: 0; pointer-events: none; transition: opacity 0.2s; }
        .tooltip-trigger:hover .info-tooltip { opacity: 1; }
        .attendance-tooltip-trigger .attendance-tooltip { opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 0.2s ease, visibility 0.2s ease; }
        .attendance-tooltip-trigger:hover .attendance-tooltip { opacity: 1 !important; visibility: visible !important; }
      `}</style>
      {/* 顶部导航栏 */}
      <div className="bg-white" style={{ 
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        borderBottom: '1px solid #f0f0f0'
      }}>
        <div className="flex items-center" style={{ 
          height: '56px',
          padding: '0 24px'
        }}>
          <h1 className="text-xl" style={{
            color: '#333',
            fontWeight: 600
          }}>
            考勤确认
          </h1>
        </div>
      </div>

      {/* 主内容区 */}
      <div style={{ padding: '24px', backgroundColor: '#ffffff' }}>
        {/* 面包屑导航 */}
        <div style={{
          fontSize: '14px',
          color: '#8c8c8c',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '24px',
          paddingLeft: '24px'
        }}>
          <span 
            onClick={onBack}
            className="breadcrumb-link-settings"
          >
            考勤确认
          </span>
          <span>&gt;</span>
          <span>设置考勤确认单</span>
        </div>
        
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
                      className="tooltip-trigger"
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
                      className="tooltip-trigger"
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
                      className="tooltip-trigger"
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
                      className="tooltip-trigger"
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
                      className="tooltip-trigger"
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
                onClick={onBack}
              >
                取消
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
                  console.log('保存设置');
                  if (onBack) {
                    onBack();
                  }
                }}
              >
                保存设置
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
                {/* 定标题栏 */}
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

                  {/* 考勤数据展示 */}
                  <div style={{
                    border: '1px solid #e8e8e8',
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    {/* 示例数据 */}
                    {selectedFields.slice(0, 6).map((field, index) => (
                      <div
                        key={field}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '10px 12px',
                          fontSize: '13px',
                          borderBottom: index < 5 ? '1px solid #f0f0f0' : 'none'
                        }}
                      >
                        <span style={{ color: '#666' }}>{field}</span>
                        <span style={{ color: '#333', fontWeight: 500 }}>
                          {index === 0 ? '张三' : index === 1 ? '001' : index === 2 ? '138****1234' : '22'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* 员工签名区域示例 */}
                  {employeeSign && (
                    <div style={{
                      marginTop: '16px',
                      padding: '12px',
                      border: '1px solid #e8e8e8',
                      borderRadius: '4px'
                    }}>
                      <div style={{
                        fontSize: '13px',
                        color: '#666',
                        marginBottom: '8px'
                      }}>
                        员工签名
                      </div>
                      <div style={{
                        height: '60px',
                        border: '1px dashed #d9d9d9',
                        borderRadius: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#999',
                        fontSize: '12px'
                      }}>
                        点击签名
                      </div>
                    </div>
                  )}

                  {/* 员工反馈区域示例 */}
                  {employeeFeedback && (
                    <div style={{
                      marginTop: '16px',
                      padding: '12px',
                      border: '1px solid #e8e8e8',
                      borderRadius: '4px'
                    }}>
                      <div style={{
                        fontSize: '13px',
                        color: '#666',
                        marginBottom: '8px'
                      }}>
                        考勤问题反馈
                      </div>
                      <div style={{
                        padding: '8px',
                        backgroundColor: '#fafafa',
                        borderRadius: '4px',
                        fontSize: '12px',
                        color: '#999'
                      }}>
                        请输入反馈内容...
                      </div>
                    </div>
                  )}
                </div>

                {/* 底部确认按钮 */}
                <div style={{
                  padding: '12px',
                  borderTop: '1px solid #f0f0f0',
                  flexShrink: 0
                }}>
                  <button style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: '#0089FF',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}>
                    确认
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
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
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <CustomCheckbox
                      checked={selectedFields.length === allFields.length}
                      indeterminate={selectedFields.length > 0 && selectedFields.length < allFields.length}
                      onChange={() => {
                        if (selectedFields.length === allFields.length) {
                          setSelectedFields([]);
                        } else {
                          setSelectedFields([...allFields]);
                        }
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
                  {allFields.map((field, index) => {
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
                          <CustomCheckbox
                            checked={isSelected}
                            onChange={() => {
                              if (isSelected) {
                                setSelectedFields(selectedFields.filter(f => f !== field));
                              } else {
                                setSelectedFields([...selectedFields, field]);
                              }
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
                      {showTip && tipContent && (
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
                    <CustomCheckbox
                      checked={(() => {
                        const allFields = [
                          '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数', 
                          '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果', 
                          '出差时长', '休息日（转加班费）', '工作日（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假', 
                          '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆', 
                          '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长', 
                          '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班', 
                          '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
                        ];
                        const filteredFields = allFields.filter(field => field.includes(hideEmptySearchKeyword));
                        return filteredFields.length > 0 && filteredFields.every(field => hideEmptyItems.includes(field));
                      })()}
                      indeterminate={(() => {
                        const allFields = [
                          '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数', 
                          '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果', 
                          '出差时长', '休息日（转加班费）', '工作日（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假', 
                          '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆', 
                          '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长', 
                          '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班', 
                          '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
                        ];
                        const filteredFields = allFields.filter(field => field.includes(hideEmptySearchKeyword));
                        const selectedCount = filteredFields.filter(field => hideEmptyItems.includes(field)).length;
                        return selectedCount > 0 && selectedCount < filteredFields.length;
                      })()}
                      onChange={() => {
                        const allFields = [
                          '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数', 
                          '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果', 
                          '出差时长', '休息日（转加班费）', '工作日（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假', 
                          '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆', 
                          '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长', 
                          '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班', 
                          '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
                        ];
                        const filteredFields = allFields.filter(field => field.includes(hideEmptySearchKeyword));
                        const allChecked = filteredFields.length > 0 && filteredFields.every(field => hideEmptyItems.includes(field));
                        
                        if (allChecked) {
                          setHideEmptyItems(hideEmptyItems.filter(item => !filteredFields.includes(item)));
                        } else {
                          const newItems = [...hideEmptyItems];
                          filteredFields.forEach(field => {
                            if (!newItems.includes(field)) {
                              newItems.push(field);
                            }
                          });
                          setHideEmptyItems(newItems);
                        }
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
                    {[
                      '应出勤天数', '出勤天数', '休息天数', '补卡次数', '迟到次数', '严重迟到次数', '早退次数', 
                      '上班缺卡次数', '下班缺卡次数', '旷工天数', '旷工迟到天数', '出勤班次', '工作时长', '考勤结果', 
                      '出差时长', '休息日（转加班费）', '工作日（转加班费）', '节假日（转加班费）', '迟到时长', '游戏假', 
                      '哺乳假', '手机端测试请假', '调休假', '年假', '产假', '测试', '事假', '假期过期提醒 123', '司庆', 
                      '假期过期提醒', '测试21111', '城市配额', '测试育儿假', '调休测试假期', '测试假期', '早退时长', 
                      '外出时长', '加班-审批单统计', '加班总时长', '休息日加班', '工作日加班', '节假日加班', 
                      '休息日（转调休）', '工作日（转调休）', '节假日（转调休）', '严重迟到时长'
                    ].filter(field => field.includes(hideEmptySearchKeyword)).map(field => (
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
                        <CustomCheckbox
                          checked={hideEmptyItems.includes(field)}
                          onChange={(checked) => {
                            if (checked) {
                              setHideEmptyItems([...hideEmptyItems, field]);
                            } else {
                              setHideEmptyItems(hideEmptyItems.filter(item => item !== field));
                            }
                          }}
                          size={16}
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