import { ChevronLeft, ChevronRight, Edit } from 'lucide-react';
import { Button } from '../../ui/button';
import { DrawerSidebar } from '../../schedule-enhanced/shared/DrawerSidebar';
import { useState, useRef, useEffect, useMemo } from 'react';
import { EditHolidayRuleSettingsDialog } from './EditHolidayRuleSettingsDialog';
import { AddHolidayDialog } from './AddHolidayDialog';
import { EditHolidayDialog } from './EditHolidayDialog';
import { ViewHolidayRuleSheet } from './ViewHolidayRuleSheet';
import { HolidayRuleEditTable } from './HolidayRuleEditTable';
import {
  HolidayRuleListPagination,
  HOLIDAY_RULE_LIST_PAGE_SIZE,
} from './HolidayRuleListPagination';
import { toast } from 'sonner@2.0.3';
import {
  formatHolidayRuleContent,
  getHolidayRuleContentLabel,
  HOLIDAY_EMPTY_RULE_CONTENT,
} from './holidayDialogFormConfig';

export interface NewHolidayRuleCreateContext {
  ruleName: string;
  selectedScope: string;
  selectedAttendanceGroups: Array<{ id: string; name: string }>;
  selectedPersons: Array<{ id: string; name: string }>;
}

interface EditHolidayCalendarRuleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rule?: {
    id: number;
    name: string;
    scope: string;
    updateTime: string;
  };
  /** 从「新增节假日规则」弹窗创建后打开时为 true，表格展示空状态 */
  isNewlyCreated?: boolean;
  createContext?: NewHolidayRuleCreateContext | null;
  /** 该规则已保存的节假日数据；未配置时为空 */
  initialHolidaysData?: RuleHolidaysData;
  /** 节假日增删改后回写父级 */
  onHolidaysDataChange?: (data: RuleHolidaysData) => void;
}

interface Manager {
  id: string;
  name: string;
}

interface AttendanceGroup {
  id: string;
  name: string;
}

interface Holiday {
  id: string;
  name: string;
  content: string;
  updater: string;
  updateTime: string;
  ruleLines: Array<{
    id: string;
    type: string;
    startDate: string;
    endDate: string;
  }>;
}

export type RuleHolidaysData = {
  [year: number]: Holiday[];
};

type HolidaysDataType = RuleHolidaysData;

export const EMPTY_HOLIDAYS_DATA: RuleHolidaysData = {
  2025: [],
  2026: [],
  2027: [],
};

export const DEFAULT_HOLIDAYS_DATA: RuleHolidaysData = {
  2025: [
    {
      id: '1',
      name: '热署节',
      content: '休息日:2025-07-17 ~ 2025-07-18',
      updater: '赵佳宇',
      updateTime: '2025-07-17 14:30',
      ruleLines: [
        { id: '1', type: '休息日', startDate: '2025-07-17', endDate: '2025-07-18' },
      ],
    },
  ],
  2026: [
    {
      id: '4',
      name: '春节',
      content: '休息日:2026-01-29 ~ 2026-02-04',
      updater: '赵佳宇',
      updateTime: '2026-01-15 09:30',
      ruleLines: [
        { id: '1', type: '休息日', startDate: '2026-01-29', endDate: '2026-02-04' },
      ],
    },
    {
      id: '5',
      name: '国庆节',
      content: '休息日:2026-10-01 ~ 2026-10-07',
      updater: '赵佳宇',
      updateTime: '2026-09-20 10:00',
      ruleLines: [
        { id: '1', type: '休息日', startDate: '2026-10-01', endDate: '2026-10-07' },
      ],
    },
  ],
  2027: [
    {
      id: '2',
      name: '春节',
      content: '休息日:2027-02-10 ~ 2027-02-16',
      updater: '张三',
      updateTime: '2027-01-20 10:00',
      ruleLines: [
        { id: '1', type: '休息日', startDate: '2027-02-10', endDate: '2027-02-16' },
      ],
    },
    {
      id: '3',
      name: '国庆节',
      content: '休息日:2027-10-01 ~ 2027-10-07',
      updater: '李四',
      updateTime: '2027-09-15 16:20',
      ruleLines: [
        { id: '1', type: '休息日', startDate: '2027-10-01', endDate: '2027-10-07' },
      ],
    },
  ],
};

const cloneHolidaysData = (data: RuleHolidaysData): RuleHolidaysData =>
  JSON.parse(JSON.stringify(data)) as RuleHolidaysData;

export function EditHolidayCalendarRuleSheet({
  open,
  onOpenChange,
  rule,
  isNewlyCreated = false,
  createContext = null,
  initialHolidaysData = EMPTY_HOLIDAYS_DATA,
  onHolidaysDataChange,
}: EditHolidayCalendarRuleSheetProps) {
  const [year, setYear] = useState(2026);
  const [holidayListPage, setHolidayListPage] = useState(1);
  const [hoveredManager, setHoveredManager] = useState(false);
  const [showEditSettingsDialog, setShowEditSettingsDialog] = useState(false);
  const [showAddHolidayDialog, setShowAddHolidayDialog] = useState(false);
  const [showEditHolidayDialog, setShowEditHolidayDialog] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [showViewSheet, setShowViewSheet] = useState(false);
  
  // 规则设置状态
  const [ruleName, setRuleName] = useState(rule?.name || '节假日规则');
  const [managers, setManagers] = useState<Manager[]>([
    { id: '1', name: '赵佳宇' }
  ]);
  const [scopeType, setScopeType] = useState<'考勤组' | '负责人'>('考勤组');
  const [attendanceGroups, setAttendanceGroups] = useState<AttendanceGroup[]>([]);

  const [holidaysData, setHolidaysData] = useState<HolidaysDataType>(EMPTY_HOLIDAYS_DATA);

  const applyHolidaysData = (updater: (prev: HolidaysDataType) => HolidaysDataType) => {
    setHolidaysData((prev) => {
      const next = updater(prev);
      onHolidaysDataChange?.(next);
      return next;
    });
  };

  const lastInitKeyRef = useRef<string | null>(null);

  // 打开侧边栏或切换规则时初始化；保存回写不重复初始化，避免清空已添加数据
  useEffect(() => {
    if (!open) {
      lastInitKeyRef.current = null;
      return;
    }

    // 仅规则切换/重新打开时初始化，避免新增节假日后因条数变化被父级旧数据覆盖
    const initKey = `${rule?.id ?? 'none'}-${open}`;
    if (lastInitKeyRef.current === initKey) return;
    lastInitKeyRef.current = initKey;

    setRuleName(rule?.name ?? '节假日规则');
    setYear(2026);

    if (isNewlyCreated) {
      // 复制场景下父级已写入 initialHolidaysData，需一并带入；纯新增则为空
      setHolidaysData(cloneHolidaysData(initialHolidaysData));
      if (createContext) {
        setScopeType(createContext.selectedScope === '负责人' ? '负责人' : '考勤组');
        setAttendanceGroups(
          createContext.selectedAttendanceGroups.map((g) => ({ id: g.id, name: g.name }))
        );
        setManagers(
          createContext.selectedPersons.map((p) => ({ id: p.id, name: p.name }))
        );
      }
    } else {
      setHolidaysData(cloneHolidaysData(initialHolidaysData));
    }
  }, [open, isNewlyCreated, rule?.id, rule?.name, createContext, initialHolidaysData]);

  const holidays = holidaysData[year] || [];

  useEffect(() => {
    setHolidayListPage(1);
  }, [year, rule?.id, open]);

  const pagedHolidays = useMemo(() => {
    const start = (holidayListPage - 1) * HOLIDAY_RULE_LIST_PAGE_SIZE;
    return holidays.slice(start, start + HOLIDAY_RULE_LIST_PAGE_SIZE).map((holiday) => ({
      ...holiday,
      content: getHolidayRuleContentLabel(holiday),
    }));
  }, [holidays, holidayListPage]);

  const handlePrevYear = () => {
    if (year > 2025) {
      setYear(year - 1);
    }
  };

  const handleNextYear = () => {
    if (year < 2027) {
      setYear(year + 1);
    }
  };

  // 获取当前时间
  const getCurrentTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  // 新增节假日
  const handleAddHoliday = (data: {
    holidayName: string;
    ruleLines?: Holiday['ruleLines'];
  }) => {
    const ruleLines =
      data.ruleLines && data.ruleLines.length > 0
        ? data.ruleLines
        : [{ id: String(Date.now()), type: '节假日', startDate: '', endDate: '' }];
    const newHoliday: Holiday = {
      id: Date.now().toString(),
      name: data.holidayName,
      content: formatHolidayRuleContent(ruleLines) || HOLIDAY_EMPTY_RULE_CONTENT,
      updater: managers[0]?.name || '赵佳宇',
      updateTime: getCurrentTime(),
      ruleLines,
    };

    applyHolidaysData((prev) => ({
      ...prev,
      [year]: [newHoliday, ...(prev[year] || [])],
    }));
  };

  // 编辑节假日
  const handleEditHoliday = (data: {
    holidayName: string;
    ruleLines?: Holiday['ruleLines'];
  }) => {
    if (!editingHoliday) return;

    const ruleLines =
      data.ruleLines && data.ruleLines.length > 0
        ? data.ruleLines
        : [{ id: editingHoliday.ruleLines[0]?.id ?? String(Date.now()), type: '节假日', startDate: '', endDate: '' }];

    const updatedHoliday: Holiday = {
      ...editingHoliday,
      name: data.holidayName,
      content: formatHolidayRuleContent(ruleLines) || HOLIDAY_EMPTY_RULE_CONTENT,
      updater: managers[0]?.name || '赵佳宇',
      updateTime: getCurrentTime(),
      ruleLines,
    };

    applyHolidaysData((prev) => ({
      ...prev,
      [year]: (prev[year] || []).map((h) => (h.id === editingHoliday.id ? updatedHoliday : h)),
    }));

    setEditingHoliday(null);
  };

  // 删除节假日
  const handleDeleteHoliday = (holidayId: string) => {
    applyHolidaysData((prev) => ({
      ...prev,
      [year]: (prev[year] || []).filter((h) => h.id !== holidayId),
    }));
    toast.success('删除成功');
  };

  // 打开编辑弹窗
  const handleOpenEditDialog = (holiday: Holiday) => {
    setEditingHoliday(holiday);
    setShowEditHolidayDialog(true);
  };

  return (
    <>
      <DrawerSidebar
        isOpen={open}
        onClose={() => onOpenChange(false)}
        title={ruleName}
        width="720px"
      >
        <div style={{ padding: '20px 20px 0' }}>
          {/* 顶部操作栏 */}
          <div className="flex items-center justify-between" style={{ marginBottom: '16px' }}>
            {/* 左侧：年份选择和新增按钮 */}
            <div className="flex items-center gap-3">
              <div 
                className="flex items-center gap-2 bg-white rounded"
                style={{ 
                  width: '112px', 
                  height: '28px',
                  padding: '0 8px'
                }}
              >
                <span 
                  role="img" 
                  tabIndex={-1} 
                  onClick={handlePrevYear}
                  className="cursor-pointer hover:opacity-70"
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    opacity: year <= 2025 ? 0.3 : 1,
                    pointerEvents: year <= 2025 ? 'none' : 'auto'
                  }}
                >
                  <svg className="dt__icon" viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" aria-hidden="true">
                    <path d="M692.352 120.043a42.667 42.667 0 00-57.515-4.139l-2.773 2.41-367.595 347.009a64 64 0 00-2.602 90.453l2.581 2.603 367.573 347.306a42.667 42.667 0 0061.184-59.392l-2.56-2.645-351.168-331.797 351.147-331.499a42.667 42.667 0 004.139-57.515l-2.411-2.773z"></path>
                  </svg>
                </span>
                <div className="text-sm font-bold text-gray-900 flex-1 text-center whitespace-nowrap">{year} 年</div>
                <span 
                  role="img" 
                  tabIndex={-1} 
                  onClick={handleNextYear}
                  className="cursor-pointer hover:opacity-70"
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    opacity: year >= 2027 ? 0.3 : 1,
                    pointerEvents: year >= 2027 ? 'none' : 'auto'
                  }}
                >
                  <svg className="dt__icon" viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" aria-hidden="true">
                    <path d="M327.765 116.373a48 48 0 0165.024-4.416l2.838 2.475L763.2 461.44a69.333 69.333 0 012.816 98.005l-2.795 2.795-367.573 347.307a48 48 0 01-68.565-67.094l2.624-2.666 347.05-327.936-347.05-327.616a48 48 0 01-4.416-65.024l2.474-2.838z"></path>
                  </svg>
                </span>
              </div>

              <Button 
                className="text-white text-sm"
                style={{ 
                  width: '116px', 
                  height: '28px', 
                  padding: '0',
                  backgroundColor: '#007FFF',
                  borderRadius: '5px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#0066CC';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#007FFF';
                }}
                onClick={() => setShowAddHolidayDialog(true)}
              >
                + 新增节假日
              </Button>
            </div>

            {/* 右侧：负责人和应用范围 */}
            <div className="flex items-center" style={{ gap: '8px' }}>
              <div className="flex items-center whitespace-nowrap" style={{ gap: '4px' }}>
                <span className="text-sm text-gray-600">负责人：</span>
                <div className="flex items-center relative" style={{ gap: '2px' }}>
                  <span className="text-sm text-gray-900">{managers[0]?.name || '-'}</span>
                  {managers.length > 1 && (
                    <span 
                      className="text-sm text-gray-900 cursor-pointer"
                      onMouseEnter={() => setHoveredManager(true)}
                      onMouseLeave={() => setHoveredManager(false)}
                    >
                      +{managers.length - 1}
                      {hoveredManager && (
                        <div 
                          style={{
                            position: 'absolute',
                            top: '100%',
                            left: '0',
                            marginTop: '4px',
                            backgroundColor: '#000000',
                            color: '#FFFFFF',
                            padding: '8px 12px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            whiteSpace: 'nowrap',
                            zIndex: 1000,
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
                          }}
                        >
                          {managers.slice(1).map(m => m.name).join('、')}
                        </div>
                      )}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center whitespace-nowrap" style={{ gap: '4px' }}>
                <span className="text-sm text-gray-600">应用范围：</span>
                <span className="text-sm text-gray-900">
                  {scopeType === '负责人' ? '全公司' : 
                   attendanceGroups.length === 0 ? '未使用' :
                   attendanceGroups.length === 1 ? (attendanceGroups[0].name.length > 5 ? attendanceGroups[0].name.slice(0, 5) : attendanceGroups[0].name) :
                   `${attendanceGroups[0].name.length > 5 ? attendanceGroups[0].name.slice(0, 5) : attendanceGroups[0].name}等${attendanceGroups.length}个考勤组`}
                </span>
              </div>
              <button 
                className="p-1 hover:bg-gray-100 rounded"
                style={{ flexShrink: 0 }}
                onClick={() => setShowEditSettingsDialog(true)}
              >
                <Edit className="w-4 h-4 text-blue-600" />
              </button>
            </div>
          </div>

          <HolidayRuleEditTable
            holidays={pagedHolidays}
            onAddHoliday={() => setShowAddHolidayDialog(true)}
            onEditHoliday={handleOpenEditDialog}
            onDeleteHoliday={handleDeleteHoliday}
          />
          {holidays.length > 0 && (
            <HolidayRuleListPagination
              total={holidays.length}
              currentPage={holidayListPage}
              onPageChange={setHolidayListPage}
              className="mt-4"
            />
          )}
        </div>
      </DrawerSidebar>

      {/* 编辑节假日/休息日规则弹窗 */}
      <EditHolidayRuleSettingsDialog
        open={showEditSettingsDialog}
        onOpenChange={setShowEditSettingsDialog}
        rule={rule}
        onSave={(data) => {
          setRuleName(data.ruleName);
          setManagers(data.managers);
          setScopeType(data.scopeType);
          setAttendanceGroups(data.attendanceGroups);
        }}
      />

      {/* 新增节假日弹窗 */}
      <AddHolidayDialog
        open={showAddHolidayDialog}
        onOpenChange={setShowAddHolidayDialog}
        year={year}
        existingHolidayNames={holidays.map((h) => h.name)}
        onSave={handleAddHoliday}
      />

      {/* 编辑节假日弹窗 */}
      <EditHolidayDialog
        open={showEditHolidayDialog}
        onOpenChange={(open) => {
          setShowEditHolidayDialog(open);
          if (!open) {
            setEditingHoliday(null);
          }
        }}
        year={year}
        initialData={editingHoliday ? {
          name: editingHoliday.name,
          ruleLines: editingHoliday.ruleLines
        } : undefined}
        onSave={handleEditHoliday}
      />

      {/* 查看节假日规则侧边栏 */}
      <ViewHolidayRuleSheet
        open={showViewSheet}
        onOpenChange={setShowViewSheet}
        rule={{
          name: ruleName,
          scope: scopeType === '负责人' ? '全公司' : 
                 attendanceGroups.length === 0 ? '未使用' :
                 attendanceGroups.length === 1 ? attendanceGroups[0].name :
                 `${attendanceGroups[0].name}等${attendanceGroups.length}个考勤组`
        }}
        initialYear={year}
        holidaysData={holidays.map(h => ({
          name: h.name,
          content: h.content.split(' / '),
          updater: h.updater,
          updateTime: h.updateTime,
          ruleLines: h.ruleLines
        }))}
        onSave={(holidayName, data) => {
          // 更新对应的节假日数据
          handleEditHoliday(data);
        }}
      />

    </>
  );
}