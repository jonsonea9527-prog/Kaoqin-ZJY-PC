/* eslint-disable max-lines */
/** 国家/地区节假日预置数据（2026），由 scripts/generateInternationalHolidaySeed.mjs 生成 */
import type { RuleHolidaysData } from './EditHolidayCalendarRuleSheet';
import { EMPTY_HOLIDAYS_DATA } from './EditHolidayCalendarRuleSheet';

export interface HolidayCalendarRuleListItem {
  id: number;
  name: string;
  isDefault: boolean;
  /** 系统预置规则：仅可查看、复制，不可编辑、删除 */
  isReadOnly?: boolean;
  scope: string;
  updateTime: string;
}

type RawRow = readonly [ruleName: string, holidayName: string, dateRange: string];

const INTERNATIONAL_HOLIDAY_RAW_ROWS: RawRow[] = [
  ['阿联酋', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['阿联酋', 'Eid Al Fitr', '2026-03-20 ~ 2026-03-22'],
  ['阿联酋', 'Arafat Day', '2026-05-26 ~ 2026-05-26'],
  ['阿联酋', 'Eid Al Adha', '2026-05-27 ~ 2026-05-29'],
  ['阿联酋', 'Islamic New Year', '2026-06-17 ~ 2026-06-17'],
  ['阿联酋', 'Prophet\'s Birthday', '2026-08-25 ~ 2026-08-25'],
  ['阿联酋', 'UAE National Day', '2026-12-02 ~ 2026-12-03'],
  ['巴西', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['巴西', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['巴西', 'Tiradentes', '2026-04-21 ~ 2026-04-21'],
  ['巴西', 'Labor Day', '2026-05-01 ~ 2026-05-01'],
  ['巴西', 'Independence Day', '2026-09-07 ~ 2026-09-07'],
  ['巴西', 'Our Lady of Aparecida and Children\'s Day', '2026-10-12 ~ 2026-10-12'],
  ['巴西', 'All Souls\' Day', '2026-11-02 ~ 2026-11-02'],
  ['巴西', 'Republic Proclamation Day', '2026-11-15 ~ 2026-11-15'],
  ['巴西', 'Black Awareness Day', '2026-11-20 ~ 2026-11-20'],
  ['巴西', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['加拿大/英属哥伦比亚', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['加拿大/英属哥伦比亚', 'Family Day', '2026-02-16 ~ 2026-02-16'],
  ['加拿大/英属哥伦比亚', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['加拿大/英属哥伦比亚', 'Victoria Day', '2026-05-18 ~ 2026-05-18'],
  ['加拿大/英属哥伦比亚', 'Canada Day', '2026-07-01 ~ 2026-07-01'],
  ['加拿大/英属哥伦比亚', 'B.C. Day', '2026-08-03 ~ 2026-08-03'],
  ['加拿大/英属哥伦比亚', 'Labour Day', '2026-09-07 ~ 2026-09-07'],
  ['加拿大/英属哥伦比亚', 'National Day for Truth and Reconciliation', '2026-09-30 ~ 2026-09-30'],
  ['加拿大/英属哥伦比亚', 'Thanksgiving Day', '2026-10-12 ~ 2026-10-12'],
  ['加拿大/英属哥伦比亚', 'Remembrance Day', '2026-11-11 ~ 2026-11-11'],
  ['加拿大/安大略', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['加拿大/安大略', 'Family Day', '2026-02-16 ~ 2026-02-16'],
  ['加拿大/安大略', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['加拿大/安大略', 'Victoria Day', '2026-05-18 ~ 2026-05-18'],
  ['加拿大/安大略', 'Canada Day', '2026-07-01 ~ 2026-07-01'],
  ['加拿大/安大略', 'Labour Day', '2026-09-07 ~ 2026-09-07'],
  ['加拿大/安大略', 'National Day for Truth and Reconciliation', '2026-09-30 ~ 2026-09-30'],
  ['加拿大/安大略', 'Thanksgiving Day', '2026-10-12 ~ 2026-10-12'],
  ['加拿大/安大略', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['加拿大/安大略', 'Boxing Day', '2026-12-26 ~ 2026-12-26'],
  ['加拿大/魁北克', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['加拿大/魁北克', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['加拿大/魁北克', 'Easter Monday', '2026-04-06 ~ 2026-04-06'],
  ['加拿大/魁北克', 'Victoria Day', '2026-05-18 ~ 2026-05-18'],
  ['加拿大/魁北克', 'Saint-Jean-Baptiste Day', '2026-06-24 ~ 2026-06-24'],
  ['加拿大/魁北克', 'Canada Day', '2026-07-01 ~ 2026-07-01'],
  ['加拿大/魁北克', 'Labour Day', '2026-09-07 ~ 2026-09-07'],
  ['加拿大/魁北克', 'National Day for Truth and Reconciliation', '2026-09-30 ~ 2026-09-30'],
  ['加拿大/魁北克', 'Thanksgiving Day', '2026-10-12 ~ 2026-10-12'],
  ['加拿大/魁北克', 'Remembrance Day', '2026-11-11 ~ 2026-11-11'],
  ['加拿大/魁北克', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['越南', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['越南', 'Lunar New Year', '2026-02-16 ~ 2026-02-20'],
  ['越南', 'Hung Kings Commemoration Day', '2026-04-27 ~ 2026-04-27'],
  ['越南', 'Reunification Day', '2026-04-30 ~ 2026-04-30'],
  ['越南', 'International Labor Day', '2026-05-01 ~ 2026-05-01'],
  ['越南', 'National Day', '2026-09-02 ~ 2026-09-02'],
  ['法国', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['法国', 'Easter Monday', '2026-04-06 ~ 2026-04-06'],
  ['法国', 'Labour Day', '2026-05-01 ~ 2026-05-01'],
  ['法国', 'Victory Day 1945', '2026-05-08 ~ 2026-05-08'],
  ['法国', 'Ascension Day', '2026-05-14 ~ 2026-05-14'],
  ['法国', 'Whit Monday', '2026-05-25 ~ 2026-05-25'],
  ['法国', 'Bastille Day', '2026-07-14 ~ 2026-07-14'],
  ['法国', 'Assumption Day', '2026-08-15 ~ 2026-08-15'],
  ['法国', 'All Saints\' Day', '2026-11-01 ~ 2026-11-01'],
  ['法国', 'Armistice Day', '2026-11-11 ~ 2026-11-11'],
  ['法国', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['德国', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['德国', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['德国', 'Easter Monday', '2026-04-06 ~ 2026-04-06'],
  ['德国', 'Labour Day', '2026-05-01 ~ 2026-05-01'],
  ['德国', 'Ascension Day', '2026-05-14 ~ 2026-05-14'],
  ['德国', 'Whit Monday', '2026-05-25 ~ 2026-05-25'],
  ['德国', 'Day of German Unity', '2026-10-03 ~ 2026-10-03'],
  ['德国', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['德国', 'Second Day of Christmas', '2026-12-26 ~ 2026-12-26'],
  ['泰国', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['泰国', 'New Year Special Holiday', '2026-01-02 ~ 2026-01-02'],
  ['泰国', 'Makha Bucha Day', '2026-03-03 ~ 2026-03-03'],
  ['泰国', 'Chakri Memorial Day', '2026-04-06 ~ 2026-04-06'],
  ['泰国', 'Songkran Festival', '2026-04-13 ~ 2026-04-15'],
  ['泰国', 'Labor Day', '2026-05-01 ~ 2026-05-01'],
  ['泰国', 'Coronation Day', '2026-05-04 ~ 2026-05-04'],
  ['泰国', 'Vesak Day', '2026-05-31 ~ 2026-05-31'],
  ['泰国', 'Queen Suthida\'s Birthday', '2026-06-03 ~ 2026-06-03'],
  ['泰国', 'King\'s Birthday', '2026-07-28 ~ 2026-07-28'],
  ['泰国', 'Asalha Puja Day', '2026-07-29 ~ 2026-07-29'],
  ['泰国', 'Buddhist Lent Day', '2026-07-30 ~ 2026-07-30'],
  ['泰国', 'Queen Mother\'s Birthday', '2026-08-12 ~ 2026-08-12'],
  ['泰国', 'King Bhumibol Memorial Day', '2026-10-13 ~ 2026-10-13'],
  ['泰国', 'King Chulalongkorn Day', '2026-10-23 ~ 2026-10-23'],
  ['泰国', 'King Bhumibol\'s Birthday', '2026-12-05 ~ 2026-12-05'],
  ['泰国', 'Constitution Day', '2026-12-10 ~ 2026-12-10'],
  ['泰国', 'New Year\'s Eve', '2026-12-31 ~ 2026-12-31'],
  ['韩国', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['韩国', 'Seollal', '2026-02-16 ~ 2026-02-18'],
  ['韩国', 'Independence Movement Day', '2026-03-01 ~ 2026-03-01'],
  ['韩国', 'Children\'s Day', '2026-05-05 ~ 2026-05-05'],
  ['韩国', 'Buddha\'s Birthday', '2026-05-24 ~ 2026-05-24'],
  ['韩国', 'Memorial Day', '2026-06-06 ~ 2026-06-06'],
  ['韩国', 'Liberation Day', '2026-08-15 ~ 2026-08-15'],
  ['韩国', 'Chuseok', '2026-09-24 ~ 2026-09-26'],
  ['韩国', 'National Foundation Day', '2026-10-03 ~ 2026-10-03'],
  ['韩国', 'Hangeul Day', '2026-10-09 ~ 2026-10-09'],
  ['韩国', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['日本', '元日', '2026-01-01 ~ 2026-01-01'],
  ['日本', '成人の日', '2026-01-12 ~ 2026-01-12'],
  ['日本', '建国記念の日', '2026-02-11 ~ 2026-02-11'],
  ['日本', '天皇誕生日', '2026-02-23 ~ 2026-02-23'],
  ['日本', '春分の日', '2026-03-20 ~ 2026-03-20'],
  ['日本', '昭和の日', '2026-04-29 ~ 2026-04-29'],
  ['日本', '憲法記念日', '2026-05-03 ~ 2026-05-03'],
  ['日本', 'みどりの日', '2026-05-04 ~ 2026-05-04'],
  ['日本', 'こどもの日', '2026-05-05 ~ 2026-05-05'],
  ['日本', '憲法記念日振替休日', '2026-05-06 ~ 2026-05-06'],
  ['日本', '海の日', '2026-07-20 ~ 2026-07-20'],
  ['日本', '山の日', '2026-08-11 ~ 2026-08-11'],
  ['日本', '敬老の日', '2026-09-21 ~ 2026-09-21'],
  ['日本', '国民の休日', '2026-09-22 ~ 2026-09-22'],
  ['日本', '秋分の日', '2026-09-23 ~ 2026-09-23'],
  ['日本', 'スポーツの日', '2026-10-12 ~ 2026-10-12'],
  ['日本', '文化の日', '2026-11-03 ~ 2026-11-03'],
  ['日本', '勤労感謝の日', '2026-11-23 ~ 2026-11-23'],
  ['新加坡', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['新加坡', 'Chinese New Year', '2026-02-17 ~ 2026-02-18'],
  ['新加坡', 'Hari Raya Puasa', '2026-03-21 ~ 2026-03-21'],
  ['新加坡', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['新加坡', 'Labour Day', '2026-05-01 ~ 2026-05-01'],
  ['新加坡', 'Hari Raya Haji', '2026-05-27 ~ 2026-05-27'],
  ['新加坡', 'Vesak Day', '2026-05-31 ~ 2026-05-31'],
  ['新加坡', 'National Day', '2026-08-09 ~ 2026-08-09'],
  ['新加坡', 'Deepavali', '2026-11-08 ~ 2026-11-08'],
  ['新加坡', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['菲律宾', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['菲律宾', 'Chinese New Year', '2026-02-17 ~ 2026-02-17'],
  ['菲律宾', 'Maundy Thursday', '2026-04-02 ~ 2026-04-02'],
  ['菲律宾', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['菲律宾', 'Black Saturday', '2026-04-04 ~ 2026-04-04'],
  ['菲律宾', 'Araw ng Kagitingan (Day of Valor)', '2026-04-09 ~ 2026-04-09'],
  ['菲律宾', 'Labor Day', '2026-05-01 ~ 2026-05-01'],
  ['菲律宾', 'Independence Day', '2026-06-12 ~ 2026-06-12'],
  ['菲律宾', 'National Heroes Day', '2026-08-31 ~ 2026-08-31'],
  ['菲律宾', 'Bonifacio Day', '2026-11-30 ~ 2026-11-30'],
  ['菲律宾', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['菲律宾', 'Rizal Day', '2026-12-30 ~ 2026-12-30'],
  ['印度', 'Republic Day', '2026-01-26 ~ 2026-01-26'],
  ['印度', 'Holi', '2026-03-04 ~ 2026-03-04'],
  ['印度', 'Id-ul-Fitr', '2026-03-21 ~ 2026-03-21'],
  ['印度', 'Rama Navami', '2026-03-26 ~ 2026-03-26'],
  ['印度', 'Mahavir Jayanti', '2026-03-31 ~ 2026-03-31'],
  ['印度', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['印度', 'Buddha Purnima', '2026-05-01 ~ 2026-05-01'],
  ['印度', 'Id-ul-Zuha (Bakrid)', '2026-05-27 ~ 2026-05-27'],
  ['印度', 'Muharram', '2026-06-26 ~ 2026-06-26'],
  ['印度', 'Independence Day', '2026-08-15 ~ 2026-08-15'],
  ['印度', 'Id-e-Milad', '2026-08-26 ~ 2026-08-26'],
  ['印度', 'Janmashtami', '2026-09-04 ~ 2026-09-04'],
  ['印度', 'Mahatma Gandhi Jayanti', '2026-10-02 ~ 2026-10-02'],
  ['印度', 'Dussehra', '2026-10-20 ~ 2026-10-20'],
  ['印度', 'Diwali', '2026-11-08 ~ 2026-11-08'],
  ['印度', 'Guru Nanak Jayanti', '2026-11-24 ~ 2026-11-24'],
  ['印度', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['古尔冈/哈里亚纳邦（印度）', 'Republic Day', '2026-01-26 ~ 2026-01-26'],
  ['古尔冈/哈里亚纳邦（印度）', 'Vasant Panchami', '2026-02-15 ~ 2026-02-15'],
  ['古尔冈/哈里亚纳邦（印度）', 'Maha Shivratri', '2026-02-17 ~ 2026-02-17'],
  ['古尔冈/哈里亚纳邦（印度）', 'Eid al-Fitr', '2026-03-21 ~ 2026-03-21'],
  ['古尔冈/哈里亚纳邦（印度）', 'Holi', '2026-03-28 ~ 2026-03-28'],
  ['古尔冈/哈里亚纳邦（印度）', 'Annual Closing of Banks', '2026-04-01 ~ 2026-04-01'],
  ['古尔冈/哈里亚纳邦（印度）', 'Dr Ambedkar Jayanti', '2026-04-14 ~ 2026-04-14'],
  ['古尔冈/哈里亚纳邦（印度）', 'Ram Navami', '2026-04-15 ~ 2026-04-15'],
  ['古尔冈/哈里亚纳邦（印度）', 'May Day', '2026-05-01 ~ 2026-05-01'],
  ['古尔冈/哈里亚纳邦（印度）', 'Buddha Purnima', '2026-05-21 ~ 2026-05-21'],
  ['古尔冈/哈里亚纳邦（印度）', 'Haryana Day', '2026-07-01 ~ 2026-07-01'],
  ['古尔冈/哈里亚纳邦（印度）', 'Muharram', '2026-07-17 ~ 2026-07-17'],
  ['古尔冈/哈里亚纳邦（印度）', 'Raksha Bandhan', '2026-08-03 ~ 2026-08-03'],
  ['古尔冈/哈里亚纳邦（印度）', 'Independence Day', '2026-08-15 ~ 2026-08-15'],
  ['古尔冈/哈里亚纳邦（印度）', 'Parsi New Year', '2026-08-17 ~ 2026-08-17'],
  ['古尔冈/哈里亚纳邦（印度）', 'Janmashtami', '2026-08-28 ~ 2026-08-28'],
  ['古尔冈/哈里亚纳邦（印度）', 'Mahatma Gandhi Jayanti', '2026-10-02 ~ 2026-10-02'],
  ['古尔冈/哈里亚纳邦（印度）', 'Dussehra', '2026-10-15 ~ 2026-10-15'],
  ['古尔冈/哈里亚纳邦（印度）', 'Eid al-Adha', '2026-10-24 ~ 2026-10-24'],
  ['古尔冈/哈里亚纳邦（印度）', 'Diwali', '2026-11-01 ~ 2026-11-01'],
  ['古尔冈/哈里亚纳邦（印度）', 'Deepavali Holiday', '2026-11-02 ~ 2026-11-02'],
  ['古尔冈/哈里亚纳邦（印度）', 'Guru Nanak Jayanti', '2026-11-10 ~ 2026-11-10'],
  ['古尔冈/哈里亚纳邦（印度）', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['孟买/马哈拉施特拉邦（印度）', 'Republic Day', '2026-01-26 ~ 2026-01-26'],
  ['孟买/马哈拉施特拉邦（印度）', 'Holi', '2026-03-03 ~ 2026-03-03'],
  ['孟买/马哈拉施特拉邦（印度）', 'Gudi Padwa', '2026-03-20 ~ 2026-03-20'],
  ['孟买/马哈拉施特拉邦（印度）', 'Maharashtra Day', '2026-05-01 ~ 2026-05-01'],
  ['孟买/马哈拉施特拉邦（印度）', 'Ganesh Chaturthi', '2026-09-15 ~ 2026-09-15'],
  ['孟买/马哈拉施特拉邦（印度）', 'Mahatma Gandhi Jayanti', '2026-10-02 ~ 2026-10-02'],
  ['孟买/马哈拉施特拉邦（印度）', 'Dussehra', '2026-10-20 ~ 2026-10-20'],
  ['孟买/马哈拉施特拉邦（印度）', 'Diwali', '2026-11-09 ~ 2026-11-09'],
  ['孟买/马哈拉施特拉邦（印度）', 'Bhai Dooj', '2026-11-11 ~ 2026-11-11'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Republic Day', '2026-01-26 ~ 2026-01-26'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Makar Sankranti', '2026-01-14 ~ 2026-01-14'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Maha Shivratri', '2026-02-17 ~ 2026-02-17'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Holi', '2026-03-28 ~ 2026-03-28'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Dr Ambedkar Jayanti', '2026-04-14 ~ 2026-04-14'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Ram Navami', '2026-04-15 ~ 2026-04-15'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Eid al-Fitr', '2026-03-21 ~ 2026-03-21'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Mahavir Jayanti', '2026-03-31 ~ 2026-03-31'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Buddha Purnima', '2026-05-01 ~ 2026-05-01'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Independence Day', '2026-08-15 ~ 2026-08-15'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Raksha Bandhan', '2026-08-03 ~ 2026-08-03'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Janmashtami', '2026-08-28 ~ 2026-08-28'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Gandhi Jayanti', '2026-10-02 ~ 2026-10-02'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Dussehra', '2026-10-15 ~ 2026-10-15'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Diwali', '2026-11-01 ~ 2026-11-01'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Vikram Samvat New Year', '2026-11-02 ~ 2026-11-02'],
  ['艾哈迈达巴德/古吉拉特邦（印度）', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Makara Sankranti', '2026-01-15 ~ 2026-01-15'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Republic Day', '2026-01-26 ~ 2026-01-26'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Maha Shivaratri', '2026-02-17 ~ 2026-02-17'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Holi', '2026-03-06 ~ 2026-03-06'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Ugadi', '2026-03-22 ~ 2026-03-22'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Ambedkar Jayanti', '2026-04-14 ~ 2026-04-14'],
  ['班加罗尔/卡纳塔克邦（印度）', 'May Day', '2026-05-01 ~ 2026-05-01'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Bakrid', '2026-07-31 ~ 2026-07-31'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Independence Day', '2026-08-15 ~ 2026-08-15'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Ganesh Chaturthi', '2026-08-29 ~ 2026-08-29'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Mahalaya Amavasya', '2026-10-12 ~ 2026-10-12'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Ayudha Puja', '2026-10-21 ~ 2026-10-21'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Vijayadashami', '2026-10-22 ~ 2026-10-22'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Deepavali', '2026-11-01 ~ 2026-11-01'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Kannada Rajyotsava', '2026-11-01 ~ 2026-11-01'],
  ['班加罗尔/卡纳塔克邦（印度）', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['海得拉巴/特伦甘纳邦（印度）', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Bhogi', '2026-01-13 ~ 2026-01-13'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Sankranti/Pongal', '2026-01-14 ~ 2026-01-14'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Republic Day', '2026-01-26 ~ 2026-01-26'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Maha Shivaratri', '2026-02-17 ~ 2026-02-17'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Holi', '2026-03-05 ~ 2026-03-05'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Ugadi', '2026-03-21 ~ 2026-03-21'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Ram Navami', '2026-03-29 ~ 2026-03-29'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Babu Jagjivan Ram\'s Birthday', '2026-04-05 ~ 2026-04-05'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Eid ul Fitr (Ramzan)', '2026-06-26 ~ 2026-06-26'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Bonalu', '2026-07-20 ~ 2026-07-20'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Independence Day', '2026-08-15 ~ 2026-08-15'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Sri Krishna Asthami', '2026-09-05 ~ 2026-09-05'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Vinayaka Chavithi', '2026-09-17 ~ 2026-09-17'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Mahatma Gandhi Jayanti', '2026-10-02 ~ 2026-10-02'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Bathukamma Starting Day', '2026-10-13 ~ 2026-10-13'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Vijaya Dasami', '2026-10-22 ~ 2026-10-22'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Deepavali', '2026-11-10 ~ 2026-11-10'],
  ['海得拉巴/特伦甘纳邦（印度）', 'Christmas', '2026-12-25 ~ 2026-12-25'],
  ['印度尼西亚', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['印度尼西亚', 'Chinese New Year', '2026-02-17 ~ 2026-02-17'],
  ['印度尼西亚', 'Nyepi (Bali Hindu New Year)', '2026-03-19 ~ 2026-03-19'],
  ['印度尼西亚', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['印度尼西亚', 'Labor Day', '2026-05-01 ~ 2026-05-01'],
  ['印度尼西亚', 'Ascension Day of Jesus Christ', '2026-05-14 ~ 2026-05-14'],
  ['印度尼西亚', 'Ascension of the Prophet', '2026-05-16 ~ 2026-05-16'],
  ['印度尼西亚', 'Waisak Day (Vesak)', '2026-05-31 ~ 2026-05-31'],
  ['印度尼西亚', 'Hari Raya Idul Fitri', '2026-06-25 ~ 2026-06-26'],
  ['印度尼西亚', 'Independence Day', '2026-08-17 ~ 2026-08-17'],
  ['印度尼西亚', 'Idul Adha', '2026-09-01 ~ 2026-09-01'],
  ['印度尼西亚', 'Islamic New Year', '2026-09-21 ~ 2026-09-21'],
  ['印度尼西亚', 'Prophet Muhammad\'s Birthday', '2026-11-30 ~ 2026-11-30'],
  ['印度尼西亚', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['南非', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['南非', 'Human Rights Day', '2026-03-21 ~ 2026-03-21'],
  ['南非', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['南非', 'Family Day', '2026-04-06 ~ 2026-04-06'],
  ['南非', 'Freedom Day', '2026-04-27 ~ 2026-04-27'],
  ['南非', 'Workers\' Day', '2026-05-01 ~ 2026-05-01'],
  ['南非', 'Youth Day', '2026-06-16 ~ 2026-06-16'],
  ['南非', 'National Women\'s Day', '2026-08-09 ~ 2026-08-09'],
  ['南非', 'Heritage Day', '2026-09-24 ~ 2026-09-24'],
  ['南非', 'Day of Reconciliation', '2026-12-16 ~ 2026-12-16'],
  ['南非', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['南非', 'Day of Goodwill', '2026-12-26 ~ 2026-12-26'],
  ['澳大利亚/维多利亚', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['澳大利亚/维多利亚', 'Australia Day', '2026-01-26 ~ 2026-01-26'],
  ['澳大利亚/维多利亚', 'Labour Day', '2026-03-09 ~ 2026-03-09'],
  ['澳大利亚/维多利亚', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['澳大利亚/维多利亚', 'Saturday before Easter Sunday', '2026-04-04 ~ 2026-04-04'],
  ['澳大利亚/维多利亚', 'Easter Sunday', '2026-04-05 ~ 2026-04-05'],
  ['澳大利亚/维多利亚', 'Easter Monday', '2026-04-06 ~ 2026-04-06'],
  ['澳大利亚/维多利亚', 'ANZAC Day', '2026-04-25 ~ 2026-04-25'],
  ['澳大利亚/维多利亚', 'King\'s Birthday', '2026-06-08 ~ 2026-06-08'],
  ['澳大利亚/维多利亚', 'Friday before the AFL Grand Final', '2026-09-25 ~ 2026-09-25'],
  ['澳大利亚/维多利亚', 'Melbourne Cup', '2026-11-03 ~ 2026-11-03'],
  ['澳大利亚/维多利亚', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['澳大利亚/维多利亚', 'Boxing Day', '2026-12-26 ~ 2026-12-26'],
  ['美国', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['美国', 'Martin Luther King Jr. Day', '2026-01-19 ~ 2026-01-19'],
  ['美国', 'Presidents\' Day', '2026-02-16 ~ 2026-02-16'],
  ['美国', 'Memorial Day', '2026-05-25 ~ 2026-05-25'],
  ['美国', 'Juneteenth', '2026-06-19 ~ 2026-06-19'],
  ['美国', 'Independence Day', '2026-07-03 ~ 2026-07-03'],
  ['美国', 'Independence Day', '2026-07-04 ~ 2026-07-04'],
  ['美国', 'Labor Day', '2026-09-07 ~ 2026-09-07'],
  ['美国', 'Columbus Day', '2026-10-12 ~ 2026-10-12'],
  ['美国', 'Veterans Day', '2026-11-11 ~ 2026-11-11'],
  ['美国', 'Thanksgiving Day', '2026-11-26 ~ 2026-11-26'],
  ['美国', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['马来西亚', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['马来西亚', 'Chinese New Year', '2026-02-17 ~ 2026-02-18'],
  ['马来西亚', 'Thaipusam', '2026-02-02 ~ 2026-02-02'],
  ['马来西亚', 'Nuzul Al-Quran', '2026-03-06 ~ 2026-03-06'],
  ['马来西亚', 'Hari Raya Puasa', '2026-03-20 ~ 2026-03-21'],
  ['马来西亚', 'Labor Day', '2026-05-01 ~ 2026-05-01'],
  ['马来西亚', 'Vesak Day', '2026-05-31 ~ 2026-05-31'],
  ['马来西亚', 'King\'s Birthday', '2026-06-01 ~ 2026-06-01'],
  ['马来西亚', 'Hari Raya Haji', '2026-05-27 ~ 2026-05-27'],
  ['马来西亚', 'Awal Muharram', '2026-06-17 ~ 2026-06-17'],
  ['马来西亚', 'National Day', '2026-08-31 ~ 2026-08-31'],
  ['马来西亚', 'Maulidur Rasul', '2026-08-25 ~ 2026-08-25'],
  ['马来西亚', 'Malaysia Day', '2026-09-16 ~ 2026-09-16'],
  ['马来西亚', 'Deepavali', '2026-11-08 ~ 2026-11-08'],
  ['马来西亚', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['中国香港', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['中国香港', 'Lunar New Year', '2026-02-17 ~ 2026-02-19'],
  ['中国香港', 'Ching Ming Festival', '2026-04-05 ~ 2026-04-05'],
  ['中国香港', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['中国香港', 'Easter Monday', '2026-04-06 ~ 2026-04-06'],
  ['中国香港', 'Labour Day', '2026-05-01 ~ 2026-05-01'],
  ['中国香港', 'Birthday of the Buddha', '2026-05-24 ~ 2026-05-24'],
  ['中国香港', 'Tuen Ng Festival', '2026-06-19 ~ 2026-06-19'],
  ['中国香港', 'HKSAR Establishment Day', '2026-07-01 ~ 2026-07-01'],
  ['中国香港', 'Day following the Chinese Mid-Autumn Festival', '2026-09-26 ~ 2026-09-26'],
  ['中国香港', 'National Day', '2026-10-01 ~ 2026-10-01'],
  ['中国香港', 'Chung Yeung Festival', '2026-10-18 ~ 2026-10-18'],
  ['中国香港', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['中国香港', 'Boxing Day', '2026-12-26 ~ 2026-12-26'],
  ['中国台湾', 'Founding Day of the Republic of China', '2026-01-01 ~ 2026-01-01'],
  ['中国台湾', 'Chinese New Year', '2026-02-16 ~ 2026-02-20'],
  ['中国台湾', 'Peace Memorial Day', '2026-02-28 ~ 2026-02-28'],
  ['中国台湾', 'Children\'s Day', '2026-04-04 ~ 2026-04-04'],
  ['中国台湾', 'Tomb Sweeping Day', '2026-04-05 ~ 2026-04-05'],
  ['中国台湾', 'Dragon Boat Festival', '2026-06-19 ~ 2026-06-19'],
  ['中国台湾', 'Mid-Autumn Festival', '2026-09-25 ~ 2026-09-25'],
  ['中国台湾', 'National Day', '2026-10-10 ~ 2026-10-10'],
  ['英国', 'New Year\'s Day', '2026-01-01 ~ 2026-01-01'],
  ['英国', 'Good Friday', '2026-04-03 ~ 2026-04-03'],
  ['英国', 'Easter Monday', '2026-04-06 ~ 2026-04-06'],
  ['英国', 'Early May bank holiday', '2026-05-04 ~ 2026-05-04'],
  ['英国', 'Spring bank holiday', '2026-05-25 ~ 2026-05-25'],
  ['英国', 'Summer bank holiday', '2026-08-31 ~ 2026-08-31'],
  ['英国', 'Christmas Day', '2026-12-25 ~ 2026-12-25'],
  ['英国', 'Boxing Day', '2026-12-26 ~ 2026-12-26'],
  ['英国', 'Boxing Day (Substitute Day)', '2026-12-28 ~ 2026-12-28'],
];

function parseDateRange(dateRange: string): { startDate: string; endDate: string; year: number } {
  const [startDate, endDate] = dateRange.split('~').map((s) => s.trim());
  const year = Number(startDate.slice(0, 4));
  return { startDate, endDate, year };
}

function buildHolidayRecord(
  ruleName: string,
  holidayName: string,
  dateRange: string,
  index: number
) {
  const { startDate, endDate } = parseDateRange(dateRange);
  const type = '节假日';
  const content = `${type}:${startDate} ~ ${endDate}`;
  return {
    id: `${ruleName}-${index}`,
    name: holidayName,
    content,
    updater: '',
    updateTime: '',
    ruleLines: [{ id: '1', type, startDate, endDate }],
  };
}

/** TSV 短名称 → 列表展示名称（与产品稿一致） */
const INTERNATIONAL_RULE_NAME_ALIASES: Record<string, string> = {
  '加拿大/英属哥伦比亚': '加拿大/不列颠哥伦比亚',
};

/** 展示名使用「法定节假日」后缀的规则（TSV 键） */
const INTERNATIONAL_STATUTORY_RULE_KEYS = new Set(['日本', '中国香港']);

export function formatInternationalRuleDisplayName(rawRuleName: string): string {
  if (rawRuleName.endsWith('节假日') || rawRuleName.endsWith('法定节假日')) {
    return rawRuleName;
  }
  const displayBase = INTERNATIONAL_RULE_NAME_ALIASES[rawRuleName] ?? rawRuleName;
  if (INTERNATIONAL_STATUTORY_RULE_KEYS.has(rawRuleName)) {
    return `${displayBase}法定节假日`;
  }
  return `${displayBase}节假日`;
}

export function buildInternationalHolidayRulesSeed(): {
  rules: HolidayCalendarRuleListItem[];
  holidaysMap: Record<number, RuleHolidaysData>;
} {
  const grouped = new Map<string, RawRow[]>();
  for (const row of INTERNATIONAL_HOLIDAY_RAW_ROWS) {
    const [ruleName] = row;
    if (!grouped.has(ruleName)) grouped.set(ruleName, []);
    grouped.get(ruleName).push(row);
  }

  const rules: HolidayCalendarRuleListItem[] = [];
  const holidaysMap: Record<number, RuleHolidaysData> = {};
  let id = 1000;

  for (const ruleName of grouped.keys()) {
    const rows = grouped.get(ruleName)!;
    rules.push({
      id,
      name: formatInternationalRuleDisplayName(ruleName),
      isDefault: false,
      isReadOnly: true,
      scope: '未使用',
      updateTime: '',
    });

    const data: RuleHolidaysData = {
      ...EMPTY_HOLIDAYS_DATA,
      2025: [],
      2026: [],
      2027: [],
    };

    rows.forEach(([_, holidayName, dateRange], index) => {
      const { year } = parseDateRange(dateRange);
      const holiday = buildHolidayRecord(ruleName, holidayName, dateRange, index);
      if (!data[year]) data[year] = [];
      data[year].push(holiday);
    });

    holidaysMap[id] = data;
    id += 1;
  }

  return { rules, holidaysMap };
}

export const INTERNATIONAL_HOLIDAY_RULE_COUNT = 27;
export const INTERNATIONAL_HOLIDAY_ROW_COUNT = 344;
