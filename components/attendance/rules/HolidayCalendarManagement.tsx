import { ChevronLeft, Search } from 'lucide-react';
import { Button } from '../../ui/button';
import { useEffect, useMemo, useState } from 'react';
import {
  AddHolidayCalendarRuleDialog,
  type HolidayCalendarRuleFormData,
} from './AddHolidayCalendarRuleDialog';
import { CopyHolidayCalendarRuleDialog } from './CopyHolidayCalendarRuleDialog';
import { ViewHolidayRuleSheet } from './ViewHolidayRuleSheet';
import {
  EditHolidayCalendarRuleSheet,
  NewHolidayRuleCreateContext,
  EMPTY_HOLIDAYS_DATA,
  DEFAULT_HOLIDAYS_DATA,
  type RuleHolidaysData,
} from './EditHolidayCalendarRuleSheet';
import { StandardTable } from '../../shared/StandardTable';
import {
  HolidayRuleListPagination,
  HOLIDAY_RULE_LIST_PAGE_SIZE,
} from './HolidayRuleListPagination';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../ui/alert-dialog';
import { AlertCircle } from 'lucide-react';
import emptyStateImage from '/assets/empty-state-box.png';
import {
  getMainlandChinaStatutoryHolidays,
  MAINLAND_CHINA_STATUTORY_HOLIDAYS_BY_YEAR,
} from './mainlandChinaStatutoryHolidaysData';
import { buildInternationalHolidayRulesSeed } from './internationalHolidayRulesSeedData';
import {
  formatHolidayRuleScopeText,
  parseHolidayRuleScopeFromText,
  type HolidayRuleScopeSettings,
} from './holidayRuleScopeUtils';

const internationalHolidaySeed = buildInternationalHolidayRulesSeed();

type HolidayRuleRow = (typeof internationalHolidaySeed.rules)[number] & {
  isDefault: boolean;
  isReadOnly?: boolean;
};

/** 系统预置规则（默认规则 + 国家/地区预置）：列表仅可进入查看/编辑侧栏、复制；节假日明细不可删 */
const isViewOnlyRule = (rule: { isDefault?: boolean; isReadOnly?: boolean }) =>
  Boolean(rule.isDefault || rule.isReadOnly);

const cloneRuleHolidaysData = (data: RuleHolidaysData): RuleHolidaysData =>
  JSON.parse(JSON.stringify(data)) as RuleHolidaysData;

/** 默认规则（中国大陆法定节假日）的节假日数据转为可编辑结构 */
const buildMainlandChinaAsRuleHolidaysData = (): RuleHolidaysData => {
  const result = cloneRuleHolidaysData(EMPTY_HOLIDAYS_DATA);
  for (const year of Object.keys(MAINLAND_CHINA_STATUTORY_HOLIDAYS_BY_YEAR).map(Number)) {
    result[year] = getMainlandChinaStatutoryHolidays(year).map((item, index) => ({
      id: `mc-${year}-${index}`,
      name: item.name,
      content: item.content.join(' / '),
      updater: item.updater || '赵佳宇',
      updateTime: item.updateTime,
      ruleLines: item.ruleLines.map((line, lineIndex) => ({
        ...line,
        id: `mc-${year}-${index}-${lineIndex}`,
      })),
    }));
  }
  return result;
};

const cloneRuleHolidaysDataWithNewIds = (source: RuleHolidaysData): RuleHolidaysData => {
  const cloned = cloneRuleHolidaysData(source);
  let nextId = Date.now();
  for (const year of Object.keys(cloned).map(Number)) {
    cloned[year] = (cloned[year] ?? []).map((holiday) => ({
      ...holiday,
      id: String(nextId++),
      ruleLines: holiday.ruleLines.map((line) => ({
        ...line,
        id: String(nextId++),
      })),
    }));
  }
  return cloned;
};

interface HolidayCalendarManagementProps {
  onBack: () => void;
}

export function HolidayCalendarManagement({ onBack }: HolidayCalendarManagementProps) {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isCopyDialogOpen, setIsCopyDialogOpen] = useState(false);
  const [isViewSheetOpen, setIsViewSheetOpen] = useState(false);
  const [viewingRule, setViewingRule] = useState<HolidayRuleRow | null>(null);
  const [ruleScopeSettingsMap, setRuleScopeSettingsMap] = useState<
    Record<number, HolidayRuleScopeSettings>
  >({});
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [copyingRuleName, setCopyingRuleName] = useState<string>('');
  const [copyingRuleId, setCopyingRuleId] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<string>('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [listPage, setListPage] = useState(1);

  // 将 rules 改为 useState 以支持数据更新（含国家/地区预置规则）
  const [rules, setRules] = useState(() => [
    {
      id: 1,
      name: '中国大陆法定节假日',
      isDefault: true,
      scope: '全公司（设置了其他规则的除外）',
      updateTime: '',
    },
    {
      id: 2,
      name: '其他地区节假日',
      isDefault: false,
      scope: '未使用',
      updateTime: '2025-11-10 17:04',
    },
    {
      id: 3,
      name: '门店经理节假日',
      isDefault: false,
      scope: 'pss测试',
      updateTime: '2025-11-10 16:53',
    },
    {
      id: 4,
      name: '区域经理节假日',
      isDefault: false,
      scope: '张艳',
      updateTime: '2025-09-18 11:48',
    },
    ...internationalHolidaySeed.rules,
  ]);

  const [editingRule, setEditingRule] = useState<typeof rules[0] | null>(null);
  const [isNewRuleEdit, setIsNewRuleEdit] = useState(false);
  const [newRuleCreateContext, setNewRuleCreateContext] = useState<NewHolidayRuleCreateContext | null>(null);

  // 各规则已配置的节假日（新建规则默认无记录即为空；列表预置规则带示例数据）
  const [ruleHolidaysMap, setRuleHolidaysMap] = useState<Record<number, RuleHolidaysData>>(() => {
    const seed = JSON.parse(JSON.stringify(DEFAULT_HOLIDAYS_DATA)) as RuleHolidaysData;
    return {
      2: seed,
      3: JSON.parse(JSON.stringify(seed)),
      4: JSON.parse(JSON.stringify(seed)),
      ...internationalHolidaySeed.holidaysMap,
    };
  });

  const getHolidaysForRule = (ruleId: number) =>
    ruleHolidaysMap[ruleId] ?? EMPTY_HOLIDAYS_DATA;

  const getHolidaysSourceForCopy = (sourceRuleId: number): RuleHolidaysData => {
    if (sourceRuleId === 1) {
      return buildMainlandChinaAsRuleHolidaysData();
    }
    return getHolidaysForRule(sourceRuleId);
  };

  // 默认规则置顶，其余规则按添加顺序展示在其下方
  const sortedRules = useMemo(() => {
    const defaultRules = rules.filter((rule) => rule.isDefault);
    const otherRules = rules.filter((rule) => !rule.isDefault);
    return [...defaultRules, ...otherRules];
  }, [rules]);

  const displayRules = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    if (!keyword) return sortedRules;
    return sortedRules.filter((rule) => rule.name.toLowerCase().includes(keyword));
  }, [sortedRules, searchKeyword]);

  useEffect(() => {
    setListPage(1);
  }, [searchKeyword]);

  const pagedDisplayRules = useMemo(() => {
    const start = (listPage - 1) * HOLIDAY_RULE_LIST_PAGE_SIZE;
    return displayRules.slice(start, start + HOLIDAY_RULE_LIST_PAGE_SIZE);
  }, [displayRules, listPage]);

  const appendRuleBelowDefaults = (
    prevRules: typeof rules,
    newRule: (typeof rules)[number]
  ) => {
    const defaultRules = prevRules.filter((rule) => rule.isDefault);
    const otherRules = prevRules.filter((rule) => !rule.isDefault);
    return [...defaultRules, newRule, ...otherRules];
  };

  // 定义表格列配置
  const columns = [
    {
      key: 'name',
      title: '规则名称',
      width: '30%',
      render: (value: string, row: any) => (
        <div className="flex items-center gap-2">
          <span className="text-sm">{value}</span>
          {row.isDefault && (
            <span className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded">默认</span>
          )}
        </div>
      ),
    },
    {
      key: 'scope',
      title: '应用范围',
      width: '30%',
      render: (value: string) => (
        <span className={`text-sm ${value === '未使用' ? 'text-muted-foreground' : ''}`}>
          {value}
        </span>
      ),
    },
    {
      key: 'updateTime',
      title: '更新时间',
      width: '20%',
    },
    {
      key: 'actions',
      title: '操作',
      width: '20%',
      align: 'left' as const,
      render: (_: any, row: any) => (
        <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
          {isViewOnlyRule(row) ? (
            <>
              <Button
                variant="ghost"
                onClick={() => handleView(row)}
                className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
                style={{ color: '#1890FF' }}
              >
                {!row.isDefault ? '编辑' : '查看'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleCopy(row)}
                className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
                style={{ color: '#1890FF' }}
              >
                复制
              </Button>
              <Button
                variant="ghost"
                disabled
                className="h-auto p-0 text-sm text-muted-foreground cursor-not-allowed"
              >
                删除
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                onClick={() => handleEdit(row)}
                className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
                style={{ color: '#1890FF' }}
              >
                编辑
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleCopy(row)}
                className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
                style={{ color: '#1890FF' }}
              >
                复制
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleDelete(row.name)}
                className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
                style={{ color: '#1890FF' }}
              >
                删除
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const getScopeSettingsForRule = (rule: HolidayRuleRow): HolidayRuleScopeSettings =>
    ruleScopeSettingsMap[rule.id] ?? parseHolidayRuleScopeFromText(rule.scope);

  const viewingRuleScopeSettings = useMemo(() => {
    if (!viewingRule?.isReadOnly) return undefined;
    return getScopeSettingsForRule(viewingRule);
  }, [viewingRule?.id, viewingRule?.scope, viewingRule?.isReadOnly, ruleScopeSettingsMap]);

  const handleViewScopeChange = (ruleId: number, settings: HolidayRuleScopeSettings) => {
    const scopeText = formatHolidayRuleScopeText(
      settings.scopeType,
      settings.attendanceGroups
    );
    setRuleScopeSettingsMap((prev) => ({ ...prev, [ruleId]: settings }));
    setRules((prev) =>
      prev.map((item) => (item.id === ruleId ? { ...item, scope: scopeText } : item))
    );
    setViewingRule((prev) =>
      prev?.id === ruleId ? { ...prev, scope: scopeText } : prev
    );
  };

  const handleView = (rule: HolidayRuleRow) => {
    setViewingRule(rule);
    setIsViewSheetOpen(true);
  };

  const handleEdit = (rule: typeof rules[0]) => {
    setEditingRule(rule);
    setIsNewRuleEdit(false);
    setNewRuleCreateContext(null);
    setIsEditSheetOpen(true);
  };

  const handleRowClick = (row: (typeof rules)[number]) => {
    if (isViewOnlyRule(row)) {
      handleView(row as HolidayRuleRow);
    } else {
      handleEdit(row);
    }
  };

  const handleCopy = (rule: (typeof rules)[number]) => {
    setCopyingRuleName(rule.name);
    setCopyingRuleId(rule.id);
    setIsCopyDialogOpen(true);
  };

  const handleDelete = (ruleName: string) => {
    setRuleToDelete(ruleName);
    setDeleteDialogOpen(true);
  };

  const handleCreateRuleFromDialog = (ruleData: HolidayCalendarRuleFormData) => {
    handleCreateRuleFromDialogInternal(ruleData);
  };

  const handleCopyRuleFromDialog = (ruleData: HolidayCalendarRuleFormData) => {
    const sourceRuleId = copyingRuleId;
    handleCreateRuleFromDialogInternal(ruleData, sourceRuleId ?? undefined);
    setCopyingRuleId(null);
  };

  const handleCreateRuleFromDialogInternal = (
    ruleData: HolidayCalendarRuleFormData,
    copyFromRuleId?: number
  ) => {
    const newRule = {
      id: Date.now(),
      name: ruleData.ruleName,
      isDefault: false,
      scope:
        ruleData.selectedScope === '负责人'
          ? '全公司'
          : ruleData.selectedAttendanceGroups.length === 0
            ? '未使用'
            : ruleData.selectedAttendanceGroups.map((g) => g.name).join('、'),
      updateTime: new Date()
        .toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })
        .replace(/\//g, '-'),
    };

    setRules((prevRules) => appendRuleBelowDefaults(prevRules, newRule));

    if (copyFromRuleId != null) {
      const sourceHolidays = getHolidaysSourceForCopy(copyFromRuleId);
      setRuleHolidaysMap((prev) => ({
        ...prev,
        [newRule.id]: cloneRuleHolidaysDataWithNewIds(sourceHolidays),
      }));
    }

    setNewRuleCreateContext({
      ruleName: ruleData.ruleName,
      selectedScope: ruleData.selectedScope,
      selectedAttendanceGroups: ruleData.selectedAttendanceGroups,
      selectedPersons: ruleData.selectedPersons,
    });
    setEditingRule(newRule);
    setIsNewRuleEdit(true);
    setIsEditSheetOpen(true);
  };

  const confirmDelete = () => {
    setRules((prevRules) => {
      const target = prevRules.find((rule) => rule.name === ruleToDelete);
      if (target) {
        setRuleHolidaysMap((prevMap) => {
          const next = { ...prevMap };
          delete next[target.id];
          return next;
        });
      }
      return prevRules.filter((rule) => rule.name !== ruleToDelete);
    });
    setDeleteDialogOpen(false);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题区域 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <button onClick={onBack} className="rounded p-1 cursor-pointer">
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>节假日规则</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 筛选栏 - 距标题栏20px，高度32px */}
        <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '20px' }}>
          <div className="flex items-center justify-between h-[32px]">
            <Button 
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-[4px]"
              onClick={() => setIsAddSheetOpen(true)}
            >
              + 新增节假日规则
            </Button>
            
            <div className="relative w-80">
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="请输入规则名称"
                className="w-full pl-3 pr-10 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
          </div>

          {/* 表格区域 - 距筛选栏13px */}
          <div style={{ paddingTop: '13px', paddingBottom: '24px' }}>
            <StandardTable
              columns={columns}
              data={pagedDisplayRules}
              rowKey="id"
              emptyText="暂无节假日日历规则，请点击上方按钮新增"
              emptyContent={
                searchKeyword.trim() ? (
                  <div
                    className="flex flex-col items-center justify-center"
                    style={{ padding: '80px 0' }}
                  >
                    <img
                      src={emptyStateImage}
                      alt="暂无内容"
                      style={{ width: '160px', height: '160px' }}
                    />
                    <div style={{ marginTop: '16px', fontSize: '14px', color: 'rgba(0, 0, 0, 0.45)' }}>
                      暂无内容
                    </div>
                  </div>
                ) : undefined
              }
              headerBackgroundColor="#F1F2F3"
              onRowClick={handleRowClick}
            />

            {displayRules.length > 0 && (
              <HolidayRuleListPagination
                total={displayRules.length}
                currentPage={listPage}
                onPageChange={setListPage}
                className="pt-4"
              />
            )}
          </div>
        </div>

        {/* 新增节假日规则弹窗 */}
        <AddHolidayCalendarRuleDialog
          open={isAddSheetOpen}
          onOpenChange={setIsAddSheetOpen}
          existingRuleNames={rules.map((rule) => rule.name)}
          onSaveAndEdit={handleCreateRuleFromDialog}
        />

        {/* 复制节假日规则弹窗（复用新增弹窗样式） */}
        <CopyHolidayCalendarRuleDialog
          open={isCopyDialogOpen}
          onOpenChange={(open) => {
            setIsCopyDialogOpen(open);
            if (!open) setCopyingRuleId(null);
          }}
          originalRuleName={copyingRuleName}
          existingRuleNames={rules.map((rule) => rule.name)}
          onSaveAndEdit={handleCopyRuleFromDialog}
        />
        
        {/* 查看节假日规则弹窗 */}
        <ViewHolidayRuleSheet
          open={isViewSheetOpen}
          onOpenChange={(open) => {
            setIsViewSheetOpen(open);
            if (!open) setViewingRule(null);
          }}
          rule={viewingRule ?? undefined}
          initialYear={2026}
          useStatutoryHolidays={viewingRule?.isDefault ?? true}
          ruleHolidaysData={
            viewingRule && !viewingRule.isDefault
              ? getHolidaysForRule(viewingRule.id)
              : undefined
          }
          scopeEditable={Boolean(viewingRule?.isReadOnly)}
          initialScopeSettings={viewingRuleScopeSettings}
          onScopeChange={
            viewingRule?.isReadOnly
              ? (settings) => handleViewScopeChange(viewingRule.id, settings)
              : undefined
          }
        />

        {/* 编辑节假日规则弹窗 */}
        <EditHolidayCalendarRuleSheet
          key={editingRule ? `${editingRule.id}-${isNewRuleEdit}` : 'holiday-rule-sheet'}
          open={isEditSheetOpen}
          onOpenChange={(open) => {
            setIsEditSheetOpen(open);
            if (!open) {
              setIsNewRuleEdit(false);
              setNewRuleCreateContext(null);
            }
          }}
          rule={editingRule ?? undefined}
          isNewlyCreated={isNewRuleEdit}
          createContext={newRuleCreateContext}
          initialHolidaysData={
            editingRule ? getHolidaysForRule(editingRule.id) : EMPTY_HOLIDAYS_DATA
          }
          onHolidaysDataChange={(data) => {
            if (editingRule) {
              setRuleHolidaysMap((prev) => ({
                ...prev,
                [editingRule.id]: JSON.parse(JSON.stringify(data)) as RuleHolidaysData,
              }));
            }
          }}
        />

        {/* 删除规则确认弹窗 */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent className="sm:max-w-md" aria-describedby="delete-holiday-calendar-description">
            <AlertDialogHeader>
              <AlertDialogTitle className="sr-only">删除确认</AlertDialogTitle>
            </AlertDialogHeader>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-orange-500" />
              </div>
              <div className="flex-1">
                <AlertDialogDescription className="text-base text-foreground" id="delete-holiday-calendar-description">
                  是否删除规则"{ruleToDelete}"
                </AlertDialogDescription>
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>取消</AlertDialogCancel>
              <AlertDialogAction 
                className="bg-primary hover:bg-primary/90"
                onClick={confirmDelete}
              >
                确定
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}