export interface MainlandChinaHolidayViewItem {
  name: string;
  content: string[];
  updater: string;
  updateTime: string;
  ruleLines: Array<{
    id: string;
    type: string;
    startDate: string;
    endDate: string;
  }>;
}

/** 中国大陆法定节假日 — 查看侧边栏按年度展示 */
export const MAINLAND_CHINA_STATUTORY_HOLIDAYS_BY_YEAR: Record<
  number,
  MainlandChinaHolidayViewItem[]
> = {
  2025: [
    {
      name: '元旦',
      content: ['节假日:2025-01-01 ~ 2025-01-01'],
      updater: '',
      updateTime: '',
      ruleLines: [{ id: '1', type: '节假日', startDate: '2025-01-01', endDate: '2025-01-01' }],
    },
    {
      name: '春节',
      content: [
        '节假日:2025-01-28 ~ 2025-01-31',
        '休息日:2025-02-01 ~ 2025-02-02',
        '调休日:2025-02-03 上班调整到 2025-01-26',
        '调休日:2025-02-04 上班调整到 2025-02-08',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2025-01-28', endDate: '2025-01-31' },
        { id: '2', type: '休息日', startDate: '2025-02-01', endDate: '2025-02-02' },
        { id: '3', type: '调休日', startDate: '2025-02-03', endDate: '2025-01-26' },
        { id: '4', type: '调休日', startDate: '2025-02-04', endDate: '2025-02-08' },
      ],
    },
    {
      name: '清明',
      content: [
        '节假日:2025-04-04 ~ 2025-04-04',
        '休息日:2025-04-05 ~ 2025-04-06',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2025-04-04', endDate: '2025-04-04' },
        { id: '2', type: '休息日', startDate: '2025-04-05', endDate: '2025-04-06' },
      ],
    },
    {
      name: '劳动节',
      content: [
        '节假日:2025-05-01 ~ 2025-05-02',
        '休息日:2025-05-03 ~ 2025-05-04',
        '调休日:2025-05-05 上班调整到 2025-04-27',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2025-05-01', endDate: '2025-05-02' },
        { id: '2', type: '休息日', startDate: '2025-05-03', endDate: '2025-05-04' },
        { id: '3', type: '调休日', startDate: '2025-05-05', endDate: '2025-04-27' },
      ],
    },
    {
      name: '端午节',
      content: [
        '节假日:2025-05-31 ~ 2025-05-31',
        '休息日:2025-06-01 ~ 2025-06-02',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2025-05-31', endDate: '2025-05-31' },
        { id: '2', type: '休息日', startDate: '2025-06-01', endDate: '2025-06-02' },
      ],
    },
    {
      name: '国庆节',
      content: [
        '节假日:2025-10-01 ~ 2025-10-03',
        '节假日:2025-10-06 ~ 2025-10-06',
        '休息日:2025-10-04 ~ 2025-10-05',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2025-10-01', endDate: '2025-10-03' },
        { id: '2', type: '节假日', startDate: '2025-10-06', endDate: '2025-10-06' },
        { id: '3', type: '休息日', startDate: '2025-10-04', endDate: '2025-10-05' },
      ],
    },
    {
      name: '中秋节',
      content: [
        '节假日:2025-10-06 ~ 2025-10-06',
        '调休日:2025-10-07 上班调整到 2025-09-28',
        '调休日:2025-10-08 上班调整到 2025-10-11',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2025-10-06', endDate: '2025-10-06' },
        { id: '2', type: '调休日', startDate: '2025-10-07', endDate: '2025-09-28' },
        { id: '3', type: '调休日', startDate: '2025-10-08', endDate: '2025-10-11' },
      ],
    },
  ],
  2026: [
    {
      name: '元旦',
      content: [
        '节假日:2026-01-01 ~ 2026-01-01',
        '休息日:2026-01-03 ~ 2026-01-03',
        '调休日:2026-01-02 上班调整到 2026-01-04',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2026-01-01', endDate: '2026-01-01' },
        { id: '2', type: '休息日', startDate: '2026-01-03', endDate: '2026-01-03' },
        { id: '3', type: '调休日', startDate: '2026-01-02', endDate: '2026-01-04' },
      ],
    },
    {
      name: '春节',
      content: [
        '节假日:2026-02-16 ~ 2026-02-19',
        '休息日:2026-02-15 ~ 2026-02-15',
        '休息日:2026-02-21 ~ 2026-02-22',
        '调休日:2026-02-20 上班调整到 2026-02-14',
        '调休日:2026-02-23 上班调整到 2026-02-28',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2026-02-16', endDate: '2026-02-19' },
        { id: '2', type: '休息日', startDate: '2026-02-15', endDate: '2026-02-15' },
        { id: '3', type: '休息日', startDate: '2026-02-21', endDate: '2026-02-22' },
        { id: '4', type: '调休日', startDate: '2026-02-20', endDate: '2026-02-14' },
        { id: '5', type: '调休日', startDate: '2026-02-23', endDate: '2026-02-28' },
      ],
    },
    {
      name: '清明',
      content: [
        '节假日:2026-04-05 ~ 2026-04-05',
        '休息日:2026-04-04 ~ 2026-04-04',
        '休息日:2026-04-06 ~ 2026-04-06',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2026-04-05', endDate: '2026-04-05' },
        { id: '2', type: '休息日', startDate: '2026-04-04', endDate: '2026-04-04' },
        { id: '3', type: '休息日', startDate: '2026-04-06', endDate: '2026-04-06' },
      ],
    },
    {
      name: '劳动节',
      content: [
        '节假日:2026-05-01 ~ 2026-05-02',
        '休息日:2026-05-03 ~ 2026-05-04',
        '调休日:2026-05-05 上班调整到 2026-05-09',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2026-05-01', endDate: '2026-05-02' },
        { id: '2', type: '休息日', startDate: '2026-05-03', endDate: '2026-05-04' },
        { id: '3', type: '调休日', startDate: '2026-05-05', endDate: '2026-05-09' },
      ],
    },
    {
      name: '端午节',
      content: [
        '节假日:2026-06-19 ~ 2026-06-19',
        '休息日:2026-06-20 ~ 2026-06-21',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2026-06-19', endDate: '2026-06-19' },
        { id: '2', type: '休息日', startDate: '2026-06-20', endDate: '2026-06-21' },
      ],
    },
    {
      name: '国庆节',
      content: [
        '节假日:2026-10-01 ~ 2026-10-03',
        '休息日:2026-10-04 ~ 2026-10-05',
        '调休日:2026-10-06 上班调整到 2026-09-20',
        '调休日:2026-10-07 上班调整到 2026-10-10',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2026-10-01', endDate: '2026-10-03' },
        { id: '2', type: '休息日', startDate: '2026-10-04', endDate: '2026-10-05' },
        { id: '3', type: '调休日', startDate: '2026-10-06', endDate: '2026-09-20' },
        { id: '4', type: '调休日', startDate: '2026-10-07', endDate: '2026-10-10' },
      ],
    },
    {
      name: '中秋节',
      content: [
        '节假日:2026-09-25 ~ 2026-09-25',
        '休息日:2026-09-26 ~ 2026-09-27',
      ],
      updater: '',
      updateTime: '',
      ruleLines: [
        { id: '1', type: '节假日', startDate: '2026-09-25', endDate: '2026-09-25' },
        { id: '2', type: '休息日', startDate: '2026-09-26', endDate: '2026-09-27' },
      ],
    },
  ],
};

export function getMainlandChinaStatutoryHolidays(year: number): MainlandChinaHolidayViewItem[] {
  return MAINLAND_CHINA_STATUTORY_HOLIDAYS_BY_YEAR[year] ?? [];
}
