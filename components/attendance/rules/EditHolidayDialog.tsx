import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Input } from '../../ui/input';
import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner@2.0.3';
import { DateRangePicker } from '../../schedule-enhanced/DateRangePicker';
import { SingleDatePicker } from './SingleDatePicker';
import { HolidayRuleTypeSelect } from './HolidayRuleTypeSelect';
import { HolidayNameCounter } from './HolidayNameCounter';
import {
  type HolidayRuleLine,
  HOLIDAY_MODAL_WIDTH,
  HOLIDAY_FOOTER_GAP,
  HOLIDAY_MODAL_MAX_HEIGHT_VH,
  HOLIDAY_MODAL_PADDING,
  resolveHolidayModalSize,
  holidayRequiredLabelStyle,
  holidayActionButtonStyle,
  holidayPrimaryButtonStyle,
  holidayActionButtonDisabledStyle,
  HOLIDAY_PRIMARY_BUTTON_BG,
  HOLIDAY_PRIMARY_BUTTON_BG_HOVER,
  holidayFormStyle,
  HOLIDAY_NAME_INPUT_WIDTH,
  holidayNameInputStyle,
  holidayDateRangePickerProps,
  HOLIDAY_RULE_ACTION_ICON_COLOR,
  validateHolidayRuleLines,
  validateHolidayRuleDateDuplicate,
  resolveHolidayRuleLinesForSave,
} from './holidayDialogFormConfig';

interface EditHolidayDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  year?: number;
  /** statutoryView：法定节假日查看侧栏，修改按钮置灰不可点 */
  variant?: 'edit' | 'statutoryView';
  onSave?: (data: any) => void;
  initialData?: {
    name: string;
    ruleLines: HolidayRuleLine[];
  };
}

export function EditHolidayDialog({
  open,
  onOpenChange,
  year,
  variant = 'edit',
  onSave,
  initialData,
}: EditHolidayDialogProps) {
  const isStatutoryView = variant === 'statutoryView';
  const dialogTitle = '修改节假日规则';
  const primaryButtonLabel = '修改';
  const [holidayName, setHolidayName] = useState('');
  const [ruleLines, setRuleLines] = useState<HolidayRuleLine[]>([
    { id: '1', type: '节假日', startDate: '', endDate: '' },
  ]);
  const [typeSelectOpen, setTypeSelectOpen] = useState(false);

  // 仅在弹窗打开时初始化；勿将 initialData 放入依赖（父组件每次渲染会新建对象，导致新增规则行被重置）
  useEffect(() => {
    if (!open) return;
    if (initialData) {
      setHolidayName(initialData.name);
      setRuleLines(
        initialData.ruleLines.length > 0
          ? initialData.ruleLines.map((line) => ({ ...line }))
          : [{ id: '1', type: '节假日', startDate: '', endDate: '' }]
      );
    } else {
      setHolidayName('');
      setRuleLines([{ id: '1', type: '节假日', startDate: '', endDate: '' }]);
    }
    setTypeSelectOpen(false);
  }, [open]);

  const { height: modalHeight, formScrollable } = useMemo(
    () => resolveHolidayModalSize(ruleLines.length),
    [ruleLines.length]
  );

  const handleSave = () => {
    if (!holidayName.trim()) {
      toast.error('请输入节假日名称');
      return;
    }

    const ruleError = validateHolidayRuleLines(ruleLines);
    if (ruleError) {
      toast.error(ruleError);
      return;
    }

    const duplicateError = validateHolidayRuleDateDuplicate(ruleLines);
    if (duplicateError) {
      toast.error(duplicateError);
      return;
    }

    const linesToSave = resolveHolidayRuleLinesForSave(ruleLines);

    toast.success('修改成功');
    onOpenChange(false);
    onSave?.({
      holidayName,
      ruleLines: linesToSave,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 gap-0 [&>button]:hidden flex flex-col overflow-visible rounded-[8px] border-0 bg-white"
        overlayClassName="!z-[10001]"
        aria-describedby="edit-holiday-description"
        onPointerDownOutside={(e) => {
          const target = e.target as HTMLElement;
          if (
            target.closest('[data-calendar-popup="true"]') ||
            target.closest('[data-holiday-rule-type-select="true"]') ||
            target.closest('[data-holiday-rule-type-dropdown="true"]')
          ) {
            e.preventDefault();
          }
        }}
        onInteractOutside={(e) => {
          const target = e.target as HTMLElement;
          if (
            target.closest('[data-calendar-popup="true"]') ||
            target.closest('[data-holiday-rule-type-select="true"]') ||
            target.closest('[data-holiday-rule-type-dropdown="true"]')
          ) {
            e.preventDefault();
          }
        }}
        style={{
          width: HOLIDAY_MODAL_WIDTH,
          maxWidth: HOLIDAY_MODAL_WIDTH,
          height: formScrollable ? modalHeight : 'auto',
          maxHeight: `${HOLIDAY_MODAL_MAX_HEIGHT_VH}vh`,
          zIndex: 10002,
        }}
      >
        <DialogTitle className="sr-only">{dialogTitle}</DialogTitle>
        <DialogDescription className="sr-only" id="edit-holiday-description">
          {dialogTitle}
        </DialogDescription>

        <div
          className={`flex flex-col bg-white box-border ${formScrollable ? 'h-full min-h-0' : ''}`}
          style={{ padding: HOLIDAY_MODAL_PADDING }}
        >
          <div
            className="flex items-center justify-between flex-shrink-0"
            style={{ marginBottom: '20px' }}
          >
            <h2 className="font-bold" style={{ fontSize: '16px', color: '#333333' }}>
              {dialogTitle}
            </h2>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="p-1 hover:bg-gray-100 rounded-md transition-colors"
            >
              <X className="w-5 h-5" style={{ color: '#999999' }} />
            </button>
          </div>

          <form
            className={`ant-form ant-form-horizontal ${
              formScrollable && !typeSelectOpen ? 'flex-1 min-h-0 overflow-y-auto' : 'flex-shrink-0'
            }`}
            style={holidayFormStyle}
            onSubmit={(e) => e.preventDefault()}
          >
            <div style={{ marginBottom: '20px' }}>
              <label style={holidayRequiredLabelStyle}>
                <span style={{ color: '#FF0000' }}>*</span>
                <span>节假日名称</span>
              </label>
              <div style={{ position: 'relative', width: HOLIDAY_NAME_INPUT_WIDTH }}>
                <Input
                  placeholder="请输入"
                  value={holidayName}
                  onChange={(e) => setHolidayName(e.target.value)}
                  maxLength={100}
                  style={holidayNameInputStyle}
                  className="h-8 rounded-[5px] focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-[rgba(0,0,0,0.25)]"
                />
                <HolidayNameCounter length={holidayName.length} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
                规则设置
                <span style={{ color: '#8C8C8C' }}>（不设置规则表示该节假日不放假）</span>
              </label>
              {ruleLines.map((line, index) => (
                <div
                  key={line.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: index < ruleLines.length - 1 ? '8px' : 0,
                  }}
                >
                  <HolidayRuleTypeSelect
                    value={line.type}
                    onOpenChange={setTypeSelectOpen}
                    onChange={(type) => {
                      const newLines = [...ruleLines];
                      newLines[index].type = type;
                      setRuleLines(newLines);
                    }}
                  />

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '9px',
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    {line.type === '调休日' ? (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          flex: 1,
                          minWidth: 0,
                          flexWrap: 'wrap',
                        }}
                      >
                        <SingleDatePicker
                          value={line.startDate}
                          onChange={(date) => {
                            const newLines = [...ruleLines];
                            newLines[index].startDate = date;
                            setRuleLines(newLines);
                          }}
                          placeholder="请选择日期"
                        />
                        <span style={{ fontSize: '14px', color: '#000000', whiteSpace: 'nowrap' }}>
                          的上班调整至
                        </span>
                        <SingleDatePicker
                          value={line.endDate}
                          onChange={(date) => {
                            const newLines = [...ruleLines];
                            newLines[index].endDate = date;
                            setRuleLines(newLines);
                          }}
                          placeholder="请选择日期"
                        />
                      </div>
                    ) : (
                      <DateRangePicker
                        startDate={line.startDate}
                        endDate={line.endDate}
                        onStartDateChange={(startDate) => {
                          const newLines = [...ruleLines];
                          newLines[index].startDate = startDate;
                          setRuleLines(newLines);
                        }}
                        onEndDateChange={(endDate) => {
                          const newLines = [...ruleLines];
                          newLines[index].endDate = endDate;
                          setRuleLines(newLines);
                        }}
                        {...holidayDateRangePickerProps}
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setRuleLines([
                          ...ruleLines,
                          {
                            id: Date.now().toString(),
                            type: '节假日',
                            startDate: '',
                            endDate: '',
                          },
                        ]);
                      }}
                      className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                      style={{
                        width: '17px',
                        height: '17px',
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                      }}
                      aria-label="添加规则行"
                    >
                      <svg viewBox="0 0 1024 1024" width="17" height="17" aria-hidden>
                        <path
                          d="M512 938.666667C276.362667 938.666667 85.333333 747.637333 85.333333 512S276.362667 85.333333 512 85.333333s426.666667 191.029333 426.666667 426.666667-191.029333 426.666667-426.666667 426.666667z m0-64c200.298667 0 362.666667-162.368 362.666667-362.666667S712.298667 149.333333 512 149.333333 149.333333 311.701333 149.333333 512s162.368 362.666667 362.666667 362.666667z m32-394.666667h128a32 32 0 0 1 0 64H544v128a32 32 0 0 1-64 0V544H352a32 32 0 0 1 0-64h128V352a32 32 0 0 1 64 0v128z"
                          fill={HOLIDAY_RULE_ACTION_ICON_COLOR}
                        />
                      </svg>
                    </button>

                    {ruleLines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRuleLines(ruleLines.filter((l) => l.id !== line.id));
                        }}
                        className="flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                        style={{
                          width: '15px',
                          height: '15px',
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                        }}
                        aria-label="删除规则行"
                      >
                        <svg viewBox="0 0 1024 1024" width="17" height="17" aria-hidden>
                          <path
                            d="M511.984367 1024C229.223981 1024 0.007817 794.768202 0.007817 511.992183S229.223981 0.015633 511.984367 0.015633 1023.992183 229.231798 1023.992183 511.992183 794.744752 1024 511.984367 1024z m0.922367-945.489321C273.028626 78.510679 78.565396 272.801942 78.565396 512.461184s194.478863 433.966138 434.356972 433.966138S947.248073 752.136059 947.248073 512.461184 752.784843 78.510679 512.922368 78.510679z m174.374376 473.596678H338.547992a39.646173 39.646173 0 1 1 0-79.292347h348.733118a39.646173 39.646173 0 1 1 0 79.292347z"
                            fill={HOLIDAY_RULE_ACTION_ICON_COLOR}
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </form>

          <div
            className="flex items-center justify-end gap-3 flex-shrink-0"
            style={{ marginTop: formScrollable ? 'auto' : HOLIDAY_FOOTER_GAP }}
          >
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
              style={{ ...holidayActionButtonStyle }}
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isStatutoryView}
              className="text-white transition-colors"
              style={
                isStatutoryView ? holidayActionButtonDisabledStyle : holidayPrimaryButtonStyle
              }
              onMouseEnter={
                isStatutoryView
                  ? undefined
                  : (e) => {
                      e.currentTarget.style.backgroundColor = HOLIDAY_PRIMARY_BUTTON_BG_HOVER;
                    }
              }
              onMouseLeave={
                isStatutoryView
                  ? undefined
                  : (e) => {
                      e.currentTarget.style.backgroundColor = HOLIDAY_PRIMARY_BUTTON_BG;
                    }
              }
            >
              {primaryButtonLabel}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
