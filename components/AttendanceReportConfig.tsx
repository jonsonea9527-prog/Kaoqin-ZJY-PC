import { ArrowLeft, ChevronDown, X } from 'lucide-react';
import { useState, useRef, useEffect, useMemo } from 'react';
import { DrawerSidebar } from './schedule-enhanced/shared/DrawerSidebar';

interface AttendanceReportConfigProps {
  onBack: () => void;
}

type SidebarType = 'field-binding' | 'sync-payroll' | null;

interface FieldBinding {
  id: number;
  fieldName: string;
  attendanceField: string;
  isSplitAsWorkHours: boolean;
  isCheckboxDisabled: boolean;
  isEditable?: boolean; // 是否可编辑（新增的行）
}

export function AttendanceReportConfig({ onBack }: AttendanceReportConfigProps) {
  const [activeSidebar, setActiveSidebar] = useState<SidebarType>(null);
  
  // 同步到钉钉薪酬开关状态
  const [isSyncToPayroll, setIsSyncToPayroll] = useState(false);
  
  // 验证错误状态 - 记录哪些字段有错误
  const [validationErrors, setValidationErrors] = useState<Set<number>>(new Set());
  
  // 下拉框状态管理
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [hoveredDropdownId, setHoveredDropdownId] = useState<number | null>(null);
  const dropdownRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  
  // 用于生成唯一ID
  const [nextId, setNextId] = useState(12);
  
  // 考勤字段选项数据源（从考勤统计-报表设置-字段管理页面中获取）
  const attendanceFieldOptions = [
    '应出勤天数',
    '出勤天数',
    '工作时长',
    '迟到时长',
    '早退时长',
    '加班总时长',
    '迟到次数',
    '早退次数',
    '旷工天数',
    '考勤结果'
  ];
  
  // 字段绑定数据
  const [fieldBindings, setFieldBindings] = useState<FieldBinding[]>([
    { id: 1, fieldName: '应出勤天数', attendanceField: '应出勤天数', isSplitAsWorkHours: false, isCheckboxDisabled: true, isEditable: false },
    { id: 2, fieldName: '出勤天数', attendanceField: '出勤天数', isSplitAsWorkHours: false, isCheckboxDisabled: true, isEditable: false },
    { id: 3, fieldName: '出勤工时', attendanceField: '工作时长', isSplitAsWorkHours: true, isCheckboxDisabled: false, isEditable: false },
    { id: 4, fieldName: '迟到时长', attendanceField: '迟到时长', isSplitAsWorkHours: false, isCheckboxDisabled: false, isEditable: false },
    { id: 5, fieldName: '早退时长', attendanceField: '早退时长', isSplitAsWorkHours: false, isCheckboxDisabled: false, isEditable: false },
    { id: 6, fieldName: '加班总时长', attendanceField: '加班总时长', isSplitAsWorkHours: false, isCheckboxDisabled: true, isEditable: false },
    { id: 7, fieldName: '迟到次数', attendanceField: '迟到次数', isSplitAsWorkHours: false, isCheckboxDisabled: true, isEditable: false },
    { id: 8, fieldName: '早退次数', attendanceField: '早退次数', isSplitAsWorkHours: false, isCheckboxDisabled: true, isEditable: false },
    { id: 9, fieldName: '旷工天数', attendanceField: '旷工天数', isSplitAsWorkHours: false, isCheckboxDisabled: true, isEditable: false },
    { id: 10, fieldName: '考勤结果', attendanceField: '考勤结果', isSplitAsWorkHours: false, isCheckboxDisabled: true, isEditable: false },
  ]);

  // 初始表单数据（用于dirty tracking）
  const [initialFieldBindings, setInitialFieldBindings] = useState<FieldBinding[] | null>(null);
  const [initialSyncToPayroll, setInitialSyncToPayroll] = useState<boolean | null>(null);
  
  // ===== 侧边栏关闭确认弹窗 - Dirty Tracking =====
  const CONFIRM_CLOSE_MESSAGE = '你修改的设置尚未保存，确定要离开吗？';

  // 字段绑定侧边栏 dirty check
  const isFieldBindingDirty = useMemo(() => {
    if (!initialFieldBindings) return false;
    
    // 比较长度
    if (fieldBindings.length !== initialFieldBindings.length) return true;
    
    // 逐项比较
    for (let i = 0; i < fieldBindings.length; i++) {
      const current = fieldBindings[i];
      const initial = initialFieldBindings.find(f => f.id === current.id);
      
      if (!initial) return true;
      if (current.fieldName !== initial.fieldName) return true;
      if (current.attendanceField !== initial.attendanceField) return true;
      if (current.isSplitAsWorkHours !== initial.isSplitAsWorkHours) return true;
    }
    
    return false;
  }, [fieldBindings, initialFieldBindings]);

  // 同步薪酬侧边栏 dirty check
  const isSyncPayrollDirty = useMemo(() => {
    if (initialSyncToPayroll === null) return false;
    return isSyncToPayroll !== initialSyncToPayroll;
  }, [isSyncToPayroll, initialSyncToPayroll]);

  // 处理绑定考勤字段变更
  const handleAttendanceFieldChange = (id: number, value: string) => {
    setFieldBindings(prev => prev.map(field => 
      field.id === id ? { ...field, attendanceField: value } : field
    ));
    setOpenDropdownId(null);
  };

  // 清空选择
  const handleClearSelection = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    handleAttendanceFieldChange(id, '');
  };

  // 新增字段
  const handleAddField = () => {
    const newField: FieldBinding = {
      id: nextId,
      fieldName: '',
      attendanceField: '',
      isSplitAsWorkHours: false,
      isCheckboxDisabled: false,
      isEditable: true
    };
    setFieldBindings(prev => [...prev, newField]);
    setNextId(prev => prev + 1);
  };

  // 删除字段
  const handleDeleteField = (id: number) => {
    setFieldBindings(prev => prev.filter(field => field.id !== id));
  };

  // 处理字段名变更
  const handleFieldNameChange = (id: number, value: string) => {
    setFieldBindings(prev => prev.map(field => 
      field.id === id ? { ...field, fieldName: value } : field
    ));
    // 清除该字段的验证错误
    if (value.trim()) {
      setValidationErrors(prev => {
        const newErrors = new Set(prev);
        newErrors.delete(id);
        return newErrors;
      });
    }
  };

  // 处理工时拆分多选框变更
  const handleSplitAsWorkHoursChange = (id: number) => {
    setFieldBindings(prev => prev.map(field => 
      field.id === id && !field.isCheckboxDisabled 
        ? { ...field, isSplitAsWorkHours: !field.isSplitAsWorkHours } 
        : field
    ));
  };

  // 验证并保存
  const handleSave = () => {
    // 找出所有绑定了考勤字段但字段名为空的行
    const errors = new Set<number>();
    fieldBindings.forEach(field => {
      if (field.attendanceField && !field.fieldName.trim()) {
        errors.add(field.id);
      }
    });

    if (errors.size > 0) {
      // 有验证错误，设置错误状态
      setValidationErrors(errors);
      return;
    }

    // 验证通过，执行保存逻辑
    setValidationErrors(new Set());
    setActiveSidebar(null);
  };

  // 点击外部关闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isClickOutside = Object.values(dropdownRefs.current).every(
        ref => ref && !ref.contains(event.target as Node)
      );
      if (isClickOutside) {
        setOpenDropdownId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>调度考勤报表配置</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto bg-white">
        <div style={{ padding: '20px' }}>
          <form className="ant-form ant-form-vertical ant-form-hide-required-mark">
            {/* 考勤报表字段置 */}
            <div className="ant-row ant-form-item" style={{ marginBottom: '24px' }}>
              <div className="ant-col ant-form-item-label">
                <label>
                  <div className="form-item_title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: '#333333', fontWeight: 'bold' }}>考勤报表字段设置</span>
                    <button
                      type="button"
                      onClick={() => {
                        setInitialFieldBindings(JSON.parse(JSON.stringify(fieldBindings)));
                        setActiveSidebar('field-binding');
                      }}
                      className="ant-btn ant-btn-link"
                      style={{ 
                        padding: '0',
                        height: 'auto',
                        fontSize: '14px',
                        color: '#1890FF',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <span>设置</span>
                    </button>
                  </div>
                </label>
              </div>
              <div className="ant-col ant-form-item-control-wrapper">
                <div className="ant-form-item-control">
                  <span className="ant-form-item-children" style={{ fontSize: '14px', color: '#8C8C8C' }}>
                    调度考勤表数据来于《考勤报表》，支持绑定对应考勤字段用于获取考勤数据。
                  </span>
                </div>
              </div>
            </div>

            {/* 同步考勤数据到钉钉薪酬 */}
            <div className="ant-row ant-form-item" style={{ marginBottom: '24px' }}>
              <div className="ant-col ant-form-item-label">
                <label>
                  <div className="form-item_title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: '#333333', fontWeight: 'bold' }}>同步考勤数据到《钉钉薪酬》</span>
                    <button
                      type="button"
                      onClick={() => {
                        setInitialSyncToPayroll(isSyncToPayroll);
                        setActiveSidebar('sync-payroll');
                      }}
                      className="ant-btn ant-btn-link"
                      style={{ 
                        padding: '0',
                        height: 'auto',
                        fontSize: '14px',
                        color: '#1890FF',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <span>设置</span>
                    </button>
                  </div>
                </label>
              </div>
              <div className="ant-col ant-form-item-control-wrapper">
                <div className="ant-form-item-control">
                  <span className="ant-form-item-children" style={{ fontSize: '14px', color: '#8C8C8C' }}>
                    考勤数据可同步至《小微薪酬》应用，便于进行成本拆分与分析。
                  </span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* 考勤报表字段绑定侧边栏 */}
      {activeSidebar === 'field-binding' && (
        <DrawerSidebar
          isOpen={true}
          title="考勤报表字段绑定"
          onClose={() => setActiveSidebar(null)}
          hasUnsavedChanges={isFieldBindingDirty}
          confirmMessage={CONFIRM_CLOSE_MESSAGE}
          footer={
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setActiveSidebar(null)}
                style={{
                  padding: '5px 15px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '2px',
                  backgroundColor: 'white',
                  color: '#333333',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSave}
                style={{
                  padding: '5px 15px',
                  border: 'none',
                  borderRadius: '2px',
                  backgroundColor: '#1890FF',
                  color: 'white',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                保存
              </button>
            </div>
          }
        >
          <div style={{ padding: '16px', paddingBottom: '16px' }}>
            {/* 表格 */}
            <div style={{ overflow: 'visible' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #E8EAEC' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #E8E8E8', backgroundColor: '#FAFAFA' }}>
                    <th style={{ padding: '8px 12px', textAlign: 'center', fontSize: '12px', color: '#8C8C8C', fontWeight: 'normal', width: '160px', borderRight: '1px solid #E8EAEC' }}>字段名</th>
                    <th style={{ padding: '8px 12px', textAlign: 'center', fontSize: '12px', color: '#8C8C8C', fontWeight: 'normal', width: '160px', borderRight: '1px solid #E8EAEC' }}>绑定考勤字段</th>
                    <th style={{ padding: '8px 12px', textAlign: 'center', fontSize: '12px', color: '#8C8C8C', fontWeight: 'normal', width: '170px', borderRight: '1px solid #E8EAEC' }}>是否作为出勤工时进行拆分</th>
                    <th style={{ padding: '8px 12px', textAlign: 'center', fontSize: '12px', color: '#8C8C8C', fontWeight: 'normal', width: '50px' }}>　</th>
                  </tr>
                </thead>
                <tbody>
                  {fieldBindings.map((field) => (
                    <tr key={field.id} style={{ borderBottom: '1px solid #E8E8E8' }}>
                      {/* 字段名 */}
                      <td style={{ padding: '7px 10px', textAlign: 'center', borderRight: '1px solid #E8EAEC' }}>
                        <input
                          type="text"
                          value={field.fieldName}
                          placeholder="请输入"
                          disabled={!field.isEditable}
                          onChange={(e) => handleFieldNameChange(field.id, e.target.value)}
                          style={{
                            width: '140px',
                            height: '32px',
                            padding: '4px 11px',
                            border: `1px solid ${validationErrors.has(field.id) ? '#FF4D4F' : '#D9D9D9'}`,
                            borderRadius: '2px',
                            fontSize: '14px',
                            color: '#333333',
                            backgroundColor: field.isEditable ? 'white' : '#F5F5F5',
                            cursor: field.isEditable ? 'pointer' : 'not-allowed',
                            boxSizing: 'border-box'
                          }}
                        />
                        {/* 显示验证错误 */}
                        {validationErrors.has(field.id) && (
                          <div style={{ color: '#FF4D4F', fontSize: '12px', marginTop: '4px', textAlign: 'left' }}>
                            请输入字段名
                          </div>
                        )}
                      </td>
                      
                      {/* 绑定考勤字段 */}
                      <td style={{ padding: '7px 10px', textAlign: 'center', position: 'relative', borderRight: '1px solid #E8EAEC' }}>
                        <div
                          ref={el => dropdownRefs.current[field.id] = el}
                          onMouseEnter={() => setHoveredDropdownId(field.id)}
                          onMouseLeave={() => setHoveredDropdownId(null)}
                          onClick={() => setOpenDropdownId(openDropdownId === field.id ? null : field.id)}
                          style={{
                            width: '140px',
                            height: '32px',
                            padding: '4px 11px',
                            paddingRight: '32px',
                            border: `1px solid ${(openDropdownId === field.id || hoveredDropdownId === field.id) && field.attendanceField ? '#1890FF' : '#D9D9D9'}`,
                            borderRadius: '2px',
                            fontSize: '14px',
                            color: field.attendanceField ? '#333333' : '#8C8C8C',
                            backgroundColor: 'white',
                            cursor: 'pointer',
                            position: 'relative',
                            userSelect: 'none',
                            boxSizing: 'border-box',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          <span>{field.attendanceField || '请选择'}</span>
                          
                          {/* 右侧图标区域 */}
                          <div
                            style={{
                              position: 'absolute',
                              right: '8px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              display: 'flex',
                              alignItems: 'center'
                            }}
                          >
                            {/* 有值且悬浮时显示清除按钮，否则显示下拉箭头 */}
                            {field.attendanceField && hoveredDropdownId === field.id ? (
                              <X
                                onClick={(e) => handleClearSelection(field.id, e)}
                                style={{
                                  width: '14px',
                                  height: '14px',
                                  color: '#8C8C8C',
                                  cursor: 'pointer'
                                }}
                              />
                            ) : (
                              <ChevronDown
                                style={{
                                  width: '14px',
                                  height: '14px',
                                  color: '#8C8C8C'
                                }}
                              />
                            )}
                          </div>

                          {/* 下拉选项菜单 */}
                          {openDropdownId === field.id && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              style={{
                                position: 'absolute',
                                top: 'calc(100% + 2px)',
                                left: '-1px',
                                width: '140px',
                                backgroundColor: 'white',
                                border: '1px solid #D9D9D9',
                                borderRadius: '2px',
                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                                zIndex: 9999,
                                maxHeight: '200px',
                                overflowY: 'auto'
                              }}
                            >
                              {attendanceFieldOptions.map((option) => (
                                <div
                                  key={option}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAttendanceFieldChange(field.id, option);
                                  }}
                                  onMouseEnter={(e) => {
                                    (e.currentTarget as HTMLDivElement).style.backgroundColor = '#F5F5F5';
                                  }}
                                  onMouseLeave={(e) => {
                                    (e.currentTarget as HTMLDivElement).style.backgroundColor = 'white';
                                  }}
                                  style={{
                                    padding: '5px 12px',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    color: '#333333',
                                    backgroundColor: 'white'
                                  }}
                                >
                                  {option}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                      
                      {/* 是否作为出勤工时进行拆分 */}
                      <td style={{ padding: '7px 10px', textAlign: 'center', borderRight: '1px solid #E8EAEC' }}>
                        <input
                          type="checkbox"
                          checked={field.isSplitAsWorkHours}
                          disabled={field.isCheckboxDisabled}
                          onChange={() => handleSplitAsWorkHoursChange(field.id)}
                          style={{
                            width: '16px',
                            height: '16px',
                            cursor: field.isCheckboxDisabled ? 'not-allowed' : 'pointer'
                          }}
                        />
                      </td>
                      
                      {/* 删除按钮 */}
                      <td style={{ padding: '7px 10px', textAlign: 'center' }}>
                        <button
                          type="button"
                          disabled={!field.isEditable}
                          onClick={() => handleDeleteField(field.id)}
                          style={{
                            padding: '0',
                            border: 'none',
                            background: 'none',
                            color: '#1890FF',
                            fontSize: '14px',
                            cursor: field.isEditable ? 'pointer' : 'not-allowed',
                            opacity: field.isEditable ? 1 : 0.4
                          }}
                        >
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* 新增字段按钮 */}
            <div style={{ marginTop: '8px' }}>
              <button
                type="button"
                onClick={handleAddField}
                style={{
                  padding: '4px 15px',
                  border: 'none',
                  borderRadius: '5px',
                  backgroundColor: '#1890FF',
                  color: 'white',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                新增字段
              </button>
            </div>
          </div>
        </DrawerSidebar>
      )}

      {/* 同步考勤数据到薪酬侧边栏 */}
      {activeSidebar === 'sync-payroll' && (
        <DrawerSidebar
          isOpen={true}
          title="同步考勤数据到薪酬"
          onClose={() => setActiveSidebar(null)}
          hasUnsavedChanges={isSyncPayrollDirty}
          confirmMessage={CONFIRM_CLOSE_MESSAGE}
          footer={
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setActiveSidebar(null)}
                style={{
                  padding: '5px 15px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '2px',
                  backgroundColor: 'white',
                  color: '#333333',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  // 保存逻辑
                  setActiveSidebar(null);
                }}
                style={{
                  padding: '5px 15px',
                  border: 'none',
                  borderRadius: '2px',
                  backgroundColor: '#1890FF',
                  color: 'white',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                保存
              </button>
            </div>
          }
        >
          <div style={{ padding: '24px' }}>
            {/* 开关项 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <span style={{ fontSize: '14px', color: '#333333', fontWeight: 'bold' }}>同步考勤数据到《钉钉薪酬》</span>
              <button
                type="button"
                onClick={() => setIsSyncToPayroll(!isSyncToPayroll)}
                style={{
                  position: 'relative',
                  width: '44px',
                  height: '22px',
                  backgroundColor: isSyncToPayroll ? '#1890FF' : '#BFBFBF',
                  borderRadius: '100px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s',
                  padding: 0,
                  flexShrink: 0
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: isSyncToPayroll ? '24px' : '2px',
                    width: '18px',
                    height: '18px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    transition: 'left 0.3s',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                  }}
                />
              </button>
            </div>
            
            {/* 说明文案 */}
            <div style={{ 
              fontSize: '14px',
              color: '#000000',
              lineHeight: '22px'
            }}>
              开启后每日定时同步钉钉考勤数据，同步后自动推送至《钉钉薪酬》
            </div>
          </div>
        </DrawerSidebar>
      )}
    </div>
  );
}