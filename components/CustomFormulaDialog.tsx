import { useState, useRef, useEffect } from 'react';
import { X, Search, ChevronRight, ChevronDown } from 'lucide-react';

interface CustomFormulaDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: (formula: string) => void;
  initialFormula?: string;
}

// 字段数据类型
interface FieldItem {
  id: string;
  name: string;
  type: 'number' | 'text';
  description: string;
  example?: string;
}

// 字段分组
interface FieldGroup {
  id: string;
  name: string;
  collapsed: boolean;
  fields: FieldItem[];
}

// 函数数据类型
interface FunctionItem {
  id: string;
  name: string;
  description: string;
  usage: string;
  params: string;
}

// 常用公式数据类型
interface CommonFormulaItem {
  id: string;
  name: string;
  description: string;
  example: string;
  formula: string[];
}

// 公式内容项类型
type FormulaItem = 
  | { type: 'field'; id: string; name: string }
  | { type: 'text'; content: string };

export function CustomFormulaDialog({ isOpen, onClose, onConfirm, initialFormula }: CustomFormulaDialogProps) {
  const [activeTab, setActiveTab] = useState<'fields' | 'functions' | 'formulas'>('fields');
  const [searchText, setSearchText] = useState('');
  const [functionSearchText, setFunctionSearchText] = useState('');
  const [formulaSearchText, setFormulaSearchText] = useState('');
  const [selectedField, setSelectedField] = useState<FieldItem | null>({
    id: 'e1',
    name: '小时',
    type: 'text',
    description: '该字段暂无说明',
    example: '该字段暂无值示例'
  });
  
  const [selectedFunction, setSelectedFunction] = useState<FunctionItem | null>({
    id: 'fn1',
    name: '加班审批单统计',
    description: '按审批单统计加班时长。\n使用方法 #加班审批单统计#(天)',
    usage: '#加班审批单统计#(天)',
    params: '参数说明:天,小时'
  });

  const [selectedFormula, setSelectedFormula] = useState<CommonFormulaItem | null>({
    id: 'cf1',
    name: '阶梯迟到统计',
    description: '根据迟到的分钟数来设置不同的扣款机制。',
    example: '如：迟到10分钟以内，不算迟到；30分钟以内迟到一次扣款50；30分钟以上迟到一次扣100。\n公式解读：统计30分钟以内迟到次数及30分钟以上的迟到次数，根据次数乘以对应的金额。',
    formula: [
      'if ( #迟到时长#(所有类型) >= 10 and #迟到时长#(所有类型) <= 30) { return 50;} ',
      'if ( #迟到时长#(所有类型) >30) { return 100;} ',
      'else return 0; '
    ]
  });

  // 公式内容
  const [formulaItems, setFormulaItems] = useState<FormulaItem[]>([]);

  const inputRef = useRef<HTMLDivElement>(null);

  // 初始化公式内容 - 解析initialFormula
  useEffect(() => {
    if (isOpen && initialFormula) {
      // 解析公式字符串，提取字段和普通文本
      const regex = /#([^#]+)#/g;
      const items: FormulaItem[] = [];
      let lastIndex = 0;
      let match;

      while ((match = regex.exec(initialFormula)) !== null) {
        // 添加字段前的文本
        if (match.index > lastIndex) {
          const text = initialFormula.substring(lastIndex, match.index);
          if (text) {
            items.push({ type: 'text', content: text });
          }
        }
        
        // 添加字段
        items.push({ 
          type: 'field', 
          id: match[1], 
          name: match[1] 
        });
        
        lastIndex = regex.lastIndex;
      }

      // 添加最后的文本
      if (lastIndex < initialFormula.length) {
        const text = initialFormula.substring(lastIndex);
        if (text) {
          items.push({ type: 'text', content: text });
        }
      }

      setFormulaItems(items);
    }
  }, [isOpen, initialFormula]);

  // 函数表数据
  const [functions] = useState<FunctionItem[]>([
    { id: 'fn1', name: '加班审单统计', description: '按审批单统计加班时长。\n使用方法 #加班审批单统计#(天)', usage: '#加班审批单统计#(天)', params: '参数说明:天,小时' },
    { id: 'fn2', name: '加班时长', description: '统计员工的加班时长', usage: '#加班时长#()', params: '无参数' },
    { id: 'fn3', name: '请假时长', description: '统计员工的请假时长', usage: '#请假时长#()', params: '无参数' },
    { id: 'fn4', name: '时间戳获取', description: '获取当前时间戳', usage: '#时间戳获取#()', params: '无参数' },
    { id: 'fn5', name: '出差时长', description: '统计员工的出差时长', usage: '#出差时长#()', params: '无参数' },
    { id: 'fn6', name: '应出勤天数', description: '计算应该出勤的天数', usage: '#应出勤天数#()', params: '无参数' },
    { id: 'fn7', name: '外出时长', description: '统计员工的外出时长', usage: '#外出时长#()', params: '无参数' },
    { id: 'fn8', name: '智能人事字段获取', description: '获取智能人事中的字段数据', usage: '#智能人事字段获取#(字段名)', params: '参数说明:字段名' },
    { id: 'fn9', name: '工作时长', description: '统计员工的工作时长', usage: '#工作时长#()', params: '无参数' },
    { id: 'fn10', name: '迟到时长', description: '统计员工的迟到时长', usage: '#迟到时长#()', params: '无参数' },
    { id: 'fn11', name: '出勤班次', description: '获取出勤班次信息', usage: '#出勤班次#()', params: '无参数' },
    { id: 'fn12', name: '时间比较', description: '比较两个时间的大小', usage: '#时间比较#(时间1,时间2)', params: '参数说明:时间1,时间2' },
    { id: 'fn13', name: '星期比较', description: '比较星期几', usage: '#星期比较#(星期)', params: '参数说明:星期' },
    { id: 'fn14', name: '晚走晚到允许晚到时长', description: '计算晚走晚到允许的晚到时长', usage: '#晚走晚到允许晚到时长#()', params: '无参数' },
    { id: 'fn15', name: '加班时长按规则计算', description: '按照规则计算加班时长', usage: '#加班时长按规则计算#(规则)', params: '参数说明:规则' },
    { id: 'fn16', name: '名称比较', description: '比较名称是否相同', usage: '#名称比较#(名称1,名称2)', params: '参数说明:名称1,名称2' },
    { id: 'fn17', name: '早退时长函数', description: '计算早退时长', usage: '#早退时长函数#()', params: '无参数' },
    { id: 'fn18', name: '多班次的出勤班次', description: '获取多班次的出勤班次', usage: '#多班次的出勤班次#()', params: '无参数' },
    { id: 'fn19', name: '缺卡次数函数', description: '计算缺卡次数', usage: '#缺卡次数函数#()', params: '无数' },
    { id: 'fn20', name: '打卡结果', description: '获取打卡结果', usage: '#打卡结果#()', params: '无参数' },
    { id: 'fn21', name: '当日数据', description: '获取当日考勤数据', usage: '#当日数据#()', params: '无参数' },
    { id: 'fn22', name: '实时数据', description: '获取实时考勤数据', usage: '#实时数据#()', params: '无参数' },
    { id: 'fn23', name: '早退次数函数', description: '计算早退次数', usage: '#早退次数函数#()', params: '无参数' },
    { id: 'fn24', name: '班段时长', description: '计算班段时长', usage: '#班段时长#()', params: '无参数' },
    { id: 'fn25', name: '迟到次数函数', description: '计算迟到次数', usage: '#迟到次数函数#()', params: '无参数' },
    { id: 'fn26', name: '时间戳格式化', description: '格式化时间戳', usage: '#时间戳格式化#(时间戳,格)', params: '参数说明:时间戳,格式' },
    { id: 'fn27', name: '多班次的工作时长', description: '计算多班次的工作时长', usage: '#多班次的工作时长#()', params: '无参数' },
    { id: 'fn28', name: '字符串转时间戳', description: '将字符串转换为时间', usage: '#字符串转时间戳#(字符串)', params: '参数说明:字符串' },
    { id: 'fn29', name: '取整函数', description: '对数值进行取整', usage: '#取整函数#(数值)', params: '参数说明:数值' },
    { id: 'fn30', name: '日期信息', description: '获取日期相关信息', usage: '#日期信息#()', params: '无参数' }
  ]);

  // 常用公式列表数据
  const [commonFormulas] = useState<CommonFormulaItem[]>([
    { 
      id: 'cf1', 
      name: '阶梯迟到统计', 
      description: '根据迟到的分钟数来设置不同的扣款机制。', 
      example: '如：迟到10分钟以内，不算迟到；30分钟以内迟到一次扣款50；30分钟以上迟到一次扣100。\n公式解读：统计30分钟以内迟到次数及30分钟以上的迟到次数，根据次数乘以对应的金额。', 
      formula: [
        'if ( #迟到时长#(所有类型) >= 10 and #迟到时长#(所有类型) <= 30) { return 50;} ',
        'if ( #迟到时长#(所有类型) >30) { return 100;} ',
        'else return 0; '
      ] 
    },
    { id: 'cf2', name: '员工补贴计算（夜班补贴）', description: '计算夜班补贴金额', example: '示例说明', formula: ['#工作时长#() * 夜班贴单价'] },
    { id: 'cf3', name: '员工补贴计算（晚走补贴）', description: '计算晚走补贴金额', example: '示例说明', formula: ['#加班时长#() * 晚走补贴单价'] },
    { id: 'cf4', name: '加班工资计算', description: '计算加班工资', example: '示例说明', formula: ['#加班时长#() * 加班单价'] },
    { id: 'cf5', name: '统计某个班次的出勤时长', description: '统计特定班次的出勤时长', example: '示例说明', formula: ['#工作时长#(班次名称)'] },
    { id: 'cf6', name: '统计员工总非带薪假请假时长', description: '统计非带薪假时长', example: '示例说明', formula: ['#请假时长#(非带薪假)'] },
    { id: 'cf7', name: '统计员工星期日的加班时长', description: '统计周日加班时长', example: '示例说明', formula: ['if (#星期比较#(星期日)) { return #加班时长#(); }'] },
    { id: 'cf8', name: '不同的考勤组设置不同的考勤统计规则', description: '根据考勤组设置规则', example: '示例说明', formula: ['if (#考勤组名称# == "A组") { return 规则A; }'] },
    { id: 'cf9', name: '请假2小时以内不作统计', description: '请假时长小于2小时不统计', example: '示例说明', formula: ['if (#请假时长#() > 2) { return #请假时长#(); } else return 0;'] },
    { id: 'cf10', name: '统计出员工周末18点后加班打卡次数', description: '统计周末晚间加班次数', example: '示例说明', formula: ['周末18点后打卡统计'] },
    { id: 'cf11', name: '统计迟到早退1～10分钟的次数', description: '统计轻微迟到早退次数', example: '示例说明', formula: ['if (#迟到时长#() >= 1 and #迟到时长#() <= 10) { return 1; }'] },
    { id: 'cf12', name: '不同职级的薪资计算', description: '根据职级计算薪资', example: '示例说明', formula: ['if (#职级# == "P6") { return 薪资标准; }'] },
    { id: 'cf13', name: '根据不同时间点自定义计算', description: '根据时间点计算', example: '示例说明', formula: ['#时间比较#(时间点)'] },
    { id: 'cf14', name: '根据最晚打卡时间发放晚走补贴', description: '根据最晚打卡时间计算补贴', example: '示例说明', formula: ['#最后一次下班打卡时间#'] },
    { id: 'cf15', name: '根据迟到时长计算扣款金额', description: '根据迟到时长扣款', example: '示例说明', formula: ['#迟到时长#() * 扣款单价'] },
    { id: 'cf16', name: '对工作时长进行自定义取整计算', description: '工作时长取整', example: '示例说明', formula: ['#取整函数#(#工作时长#())'] },
    { id: 'cf17', name: '统计员工每天提前打卡的时长', description: '统计提前打卡时长', example: '示例说明', formula: ['提前打卡时长计算'] },
    { id: 'cf18', name: '获取员工总请假时长', description: '获取总请假时长', example: '示例说明', formula: ['#请假时长#()'] },
    { id: 'cf19', name: '只计算在职期间的考勤数据用法', description: '只统计在职期间数据', example: '示例说明', formula: ['if (#员工状态# == "在职") { return 考勤数据; }'] }
  ]);

  // 字段列表数据
  const [fieldGroups, setFieldGroups] = useState<FieldGroup[]>([
    {
      id: 'employee',
      name: '员工信息',
      collapsed: false,
      fields: [
        { id: 'e1', name: '小时', type: 'text', description: '该字段暂无说明', example: '该字段暂无值示例' },
        { id: 'e2', name: '生日', type: 'text', description: '员工生日', example: '该字段暂无值示例' },
        { id: 'e3', name: '关系', type: 'text', description: '员工关系', example: '该字段暂无值示例' },
        { id: 'e4', name: '文本类型', type: 'text', description: '文本类型字段', example: '该字段暂无值示例' },
        { id: 'e5', name: '法定退休时间', type: 'text', description: '员工法定退休时间', example: '该字段暂无值示例' },
        { id: 'e6', name: '岗位类别', type: 'text', description: '员工岗位类别', example: '该字段暂无值示例' },
        { id: 'e7', name: '实人认证', type: 'text', description: '实人认证状态', example: '该字段暂无值示例' },
        { id: 'e8', name: '司龄（系统计算）', type: 'text', description: '系统自动计算的司龄', example: '该字段暂无值示例' },
        { id: 'e9', name: '直属主管', type: 'text', description: '员工直属主管', example: '该字段暂无值示例' },
        { id: 'e10', name: '职务', type: 'text', description: '员工职务', example: '该字段暂无值示例' },
        { id: 'e11', name: '职位', type: 'text', description: '员工职位', example: '该字段暂无值示例' },
        { id: 'e12', name: '职级', type: 'text', description: '员工职级', example: '该字段暂无值示例' },
        { id: 'e13', name: '员工状态', type: 'text', description: '员工当前状态', example: '该字段暂无值示例' },
        { id: 'e14', name: '员工类型', type: 'text', description: '员工类型分类', example: '该字段暂无值示例' },
        { id: 'e15', name: '计划转正日期', type: 'text', description: '计划转正的日期', example: '该字段暂无值示例' },
        { id: 'e16', name: '岗位职级(升级前字段)', type: 'text', description: '升级前的岗位职级', example: '该字段暂无值示例' },
        { id: 'e17', name: '试用期', type: 'text', description: '试用期时长', example: '该字段暂无值示例' },
        { id: 'e18', name: '实际转正日期', type: 'text', description: '实际转正的日期', example: '该字段暂无值示例' },
        { id: 'e19', name: '毕业院校', type: 'text', description: '员工毕业院校', example: '该字段暂无值示例' },
        { id: 'e20', name: '开户行', type: 'text', description: '银行卡开户行', example: '该字段暂无值示例' },
        { id: 'e21', name: '银行卡号', type: 'text', description: '员工银行卡号', example: '该字段暂无值示例' },
        { id: 'e22', name: '合同公司', type: 'text', description: '签订合同的公司', example: '该字段暂无值示例' },
        { id: 'e23', name: '合同期限', type: 'text', description: '劳动合同期限', example: '该字段暂无值示例' },
        { id: 'e24', name: '续签次数', type: 'text', description: '合同续签次数', example: '该字段暂无值示例' },
        { id: 'e25', name: '合同类型', type: 'text', description: '劳动合同类型', example: '该字段暂无值示例' },
        { id: 'e26', name: '首次合同到期日', type: 'text', description: '首次合同到期日期', example: '该字段暂无值示例' },
        { id: 'e27', name: '首次合同起始日', type: 'text', description: '首次合同起始��期', example: '该字段暂无值示例' },
        { id: 'e28', name: '现合同到期日', type: 'text', description: '当前合同到期日期', example: '该字段暂无值示例' },
        { id: 'e29', name: '现合同起始日', type: 'text', description: '当前合同起始日期', example: '该字段暂无值示例' },
        { id: 'e30', name: '紧急联系人姓名', type: 'text', description: '紧急联系人的姓名', example: '该字段暂无值示例' },
        { id: 'e31', name: '联系人电话', type: 'text', description: '紧急联系人电话', example: '该字段暂无值示例' },
        { id: 'e32', name: '联系人关系', type: 'text', description: '与紧急联系人的关系', example: '该字段暂无值示例' },
        { id: 'e33', name: '入职时间', type: 'text', description: '员工入职时间', example: '该字段暂无值示例' },
        { id: 'e34', name: '分机号', type: 'text', description: '办公室分机号', example: '该字段暂无值示例' },
        { id: 'e35', name: '办公地点', type: 'text', description: '员工办公地点', example: '该字段暂无值示例' },
        { id: 'e36', name: '备注', type: 'text', description: '员工备注信息', example: '该字段暂无值示例' },
        { id: 'e37', name: '姓名', type: 'text', description: '员工姓名', example: '该字段暂无值示例' },
        { id: 'e38', name: '工号', type: 'text', description: '员工工号', example: '该字段暂无值示例' },
        { id: 'e39', name: '手机号', type: 'text', description: '员工手机号码', example: '该字段暂无值示例' },
        { id: 'e40', name: '职位(升级前字段)', type: 'text', description: '升级前的职位', example: '该字段暂无值示例' },
        { id: 'e41', name: '邮箱', type: 'text', description: '员工邮箱地址', example: '该字段暂无值示例' },
        { id: 'e42', name: '部门', type: 'text', description: '员工所属部门', example: '该字段暂无值示例' }
      ]
    },
    {
      id: 'attendance',
      name: '考勤字段',
      collapsed: true,
      fields: [
        { id: 'f1', name: '旷工迟到次数', type: 'number', description: '班次中设置了旷工迟到规则，员工旷工迟到次数', example: '该字段暂无值示例' },
        { id: 'f2', name: '旷工天数', type: 'number', description: '统计员工旷工的总天数', example: '该字段暂无值示例' },
        { id: 'f3', name: '补卡次数', type: 'number', description: '员工提交补卡申请的次数', example: '该字段暂无值示例' },
        { id: 'f4', name: '打卡次数', type: 'number', description: '员工打卡的总次数', example: '该字段暂无值示例' },
        { id: 'f5', name: '早退时长', type: 'number', description: '统计早退的总时长', example: '该字段暂无值示例' },
        { id: 'f6', name: '早退次数', type: 'number', description: '统计早退的次数', example: '该字段暂无值示例' },
        { id: 'f7', name: '全天考勤结果', type: 'text', description: '当天整体的考勤结果', example: '该字段暂无值示例' },
        { id: 'f8', name: '首次下班打卡结果', type: 'text', description: '首次下班打卡的结果', example: '该字段暂无值示例' },
        { id: 'f9', name: '首次下班打卡时间', type: 'text', description: '首次下班打卡的时间', example: '该字段暂无值示例' },
        { id: 'f10', name: '首次上班打卡结果', type: 'text', description: '首次上班打卡的结果', example: '该字段暂无值示例' },
        { id: 'f11', name: '首次上班打卡时间', type: 'text', description: '首次上班打卡的时间', example: '该字段暂无值示例' },
        { id: 'f12', name: '是入职日', type: 'text', description: '判断是否为入职日', example: '该字段暂无值示例' },
        { id: 'f13', name: '是离职日', type: 'text', description: '判断是否为离职日', example: '该字段暂无值示例' },
        { id: 'f14', name: '是法定节假日', type: 'text', description: '判断是否为法定节假日', example: '该字段暂无值示例' },
        { id: 'f15', name: '排了班', type: 'text', description: '判断是否有排班', example: '该字段暂无值示例' },
        { id: 'f16', name: '排了休', type: 'text', description: '判断是否排休', example: '该字段暂无值示例' },
        { id: 'f17', name: '缺卡次数', type: 'number', description: '统计缺卡的次数', example: '该字段暂无值示例' },
        { id: 'f18', name: '最后一次下班打卡结果', type: 'text', description: '最后一次下班打卡的结果', example: '该字段暂无值示例' },
        { id: 'f19', name: '最后一次下班打卡时间', type: 'text', description: '最后一次下班打卡的时间', example: '该字段暂无值示例' },
        { id: 'f20', name: '迟到次数', type: 'number', description: '统计迟到的次数', example: '该字段暂无值示例' },
        { id: 'f21', name: '下班缺卡次数', type: 'number', description: '下班时缺卡的次数', example: '该字段暂无值示例' },
        { id: 'f22', name: '上班缺卡次数', type: 'number', description: '上班时缺卡的次数', example: '该字段暂无值示例' },
        { id: 'f23', name: '关联的审批单', type: 'text', description: '关联的审批单信息', example: '该字段暂无值示例' },
        { id: 'f24', name: '班次数量', type: 'number', description: '排班的班次数量', example: '该字段暂无值示例' },
        { id: 'f25', name: '排班总时长', type: 'number', description: '排班的总时长', example: '该字段暂无值示例' },
        { id: 'f26', name: '排班净时长', type: 'number', description: '排班的净工作时长', example: '该字段暂无值示例' },
        { id: 'f27', name: '班次名称', type: 'text', description: '班次的名称', example: '该字段暂无值示例' },
        { id: 'f28', name: '班次详情', type: 'text', description: '班次的详细信息', example: '该字段暂无值示例' },
        { id: 'f29', name: '第2次下班打卡结果', type: 'text', description: '第2次下班打卡的结果', example: '该字段暂无值示例' },
        { id: 'f30', name: '第2次下班打卡时间', type: 'text', description: '第2次下班打卡的时间', example: '该字段暂无值示例' },
        { id: 'f31', name: '第2次上班打卡结果', type: 'text', description: '第2次上班打卡的结果', example: '该字段暂无值示例' },
        { id: 'f32', name: '第2次上班打卡时间', type: 'text', description: '第2次上班打卡的时间', example: '该字段暂无值示例' },
        { id: 'f33', name: '严重迟到次数', type: 'text', description: '严重迟到的次数', example: '该字段暂无值示例' },
        { id: 'f34', name: '第3次下班打卡结果', type: 'text', description: '第3次下班打卡的结果', example: '该字段暂无值示例' },
        { id: 'f35', name: '第3次下班打卡时间', type: 'text', description: '第3次下班打卡的时间', example: '该字段暂无值示例' },
        { id: 'f36', name: '第3次上班打卡结果', type: 'text', description: '第3次上班打卡的结果', example: '该字段暂无值示例' },
        { id: 'f37', name: '第3次上班打卡时间', type: 'text', description: '第3次上班打卡的时间', example: '该字段暂无值示例' },
        { id: 'f38', name: '考勤组名称', type: 'text', description: '所属考勤组的名称', example: '该字段暂无值示例' }
      ]
    }
  ]);

  // 操作符列表
  const operators = [
    '+', '-', '*', '/', '=', '!=', '==', '<', '<=', '>', '>=', '%', '!', '+=', '-=', '++',
    '(', ')', '{', '}', 'if', 'else', 'then', 'return', 'and', 'or'
  ];

  // 切换分组展开/折叠
  const toggleGroup = (groupId: string) => {
    setFieldGroups(fieldGroups.map(group => 
      group.id === groupId ? { ...group, collapsed: !group.collapsed } : group
    ));
  };

  // 点击字段添加到公式
  const handleFieldClick = (field: FieldItem) => {
    setSelectedField(field);
    setFormulaItems([...formulaItems, { type: 'field', id: field.id, name: field.name }]);
    // 聚焦到输框
    inputRef.current?.focus();
  };

  // 点击操作符添加到公式
  const handleOperatorClick = (operator: string) => {
    // 如果最后一项是文本，追加到最后一项
    if (formulaItems.length > 0 && formulaItems[formulaItems.length - 1].type === 'text') {
      const newItems = [...formulaItems];
      const lastItem = newItems[newItems.length - 1];
      if (lastItem.type === 'text') {
        lastItem.content += operator;
      }
      setFormulaItems(newItems);
    } else {
      // 否则新建一个文本项
      setFormulaItems([...formulaItems, { type: 'text', content: operator }]);
    }
    inputRef.current?.focus();
  };

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Backspace') {
      // 检查是否有选中内容
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        
        // 如果没有选中内容（光标位置），删除最后一项
        if (range.collapsed) {
          e.preventDefault();
          if (formulaItems.length > 0) {
            const lastItem = formulaItems[formulaItems.length - 1];
            if (lastItem.type === 'field') {
              // 删除整个字段标签
              setFormulaItems(formulaItems.slice(0, -1));
            } else if (lastItem.type === 'text') {
              // 删除文本的最后一个字符
              if (lastItem.content.length > 1) {
                const newItems = [...formulaItems];
                const newLastItem = newItems[newItems.length - 1];
                if (newLastItem.type === 'text') {
                  newLastItem.content = newLastItem.content.slice(0, -1);
                }
                setFormulaItems(newItems);
              } else {
                // 如果文本只有一个字符，删除整个项
                setFormulaItems(formulaItems.slice(0, -1));
              }
            }
          }
        }
      }
    }
  };

  // 处理输入
  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const text = e.currentTarget.textContent || '';
    
    // 只有当用户输入普通文本时才更新
    if (text && !text.includes('#')) {
      // 如果最后一项是文本，更新它
      if (formulaItems.length > 0 && formulaItems[formulaItems.length - 1].type === 'text') {
        const newItems = [...formulaItems];
        const lastItem = newItems[newItems.length - 1];
        if (lastItem.type === 'text') {
          // 获取新输入的内容
          const newChar = text.slice(text.lastIndexOf(lastItem.content) + lastItem.content.length);
          if (newChar) {
            lastItem.content += newChar;
            setFormulaItems(newItems);
          }
        }
      } else {
        // 否则创建新的文本项
        const newChar = text.charAt(text.length - 1);
        if (newChar) {
          setFormulaItems([...formulaItems, { type: 'text', content: newChar }]);
        }
      }
    }
  };

  // 渲染公式内容
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.innerHTML = formulaItems.map((item, index) => {
        if (item.type === 'field') {
          return `<span key="${index}" class="inline-block px-2 py-0.5 rounded text-xs mr-1" style="background-color: #E6F3FF; color: #000000; user-select: none;" contenteditable="false">#${item.name}#</span>`;
        } else {
          return `<span key="${index}" contenteditable="true">${item.content}</span>`;
        }
      }).join('');
      
      // 将光标移到末尾
      const range = document.createRange();
      const selection = window.getSelection();
      if (inputRef.current.lastChild) {
        range.setStartAfter(inputRef.current.lastChild);
        range.collapse(true);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  }, [formulaItems]);

  if (!isOpen) return null;

  // 定义事件处理函数 - 防止穿透的标准解决方案
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };

  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  return (
    <div 
      className="fixed inset-0 z-[2000] flex items-center justify-center"
      style={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        pointerEvents: 'auto'
      }}
      onMouseDown={handleOverlayInteraction}
      onMouseUp={handleOverlayInteraction}
      onClick={handleOverlayClick}
      onPointerDown={handleOverlayInteraction}
      onPointerUp={handleOverlayInteraction}
      onTouchStart={handleOverlayInteraction}
      onTouchEnd={handleOverlayInteraction}
    >
      {/* 弹窗主体 */}
      <div 
        className="rounded-lg shadow-xl flex flex-col overflow-hidden"
        style={{ width: '720px', height: '750px', backgroundColor: '#F3F5F6', pointerEvents: 'auto' }}
        onClick={handleContentInteraction}
        onMouseDown={handleContentInteraction}
        onMouseUp={handleContentInteraction}
        onPointerDown={handleContentInteraction}
        onPointerUp={handleContentInteraction}
        onTouchStart={handleContentInteraction}
        onTouchEnd={handleContentInteraction}
      >
        {/* 标题栏 720*55 */}
        <div 
          className="flex items-center justify-between px-6 flex-shrink-0"
          style={{ height: '55px' }}
        >
          <h2 className="font-bold" style={{ fontSize: '16px', color: '#000000' }}>自定义公式</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 内容区域 720*630 */}
        <div className="flex flex-col items-center" style={{ height: '630px', padding: '0 16px' }}>
          {/* 上方：公式编辑区 - 688*315 */}
          <div 
            className="flex flex-col bg-white flex-shrink-0" 
            style={{ width: '688px', height: '315px', borderRadius: '5px', overflow: 'hidden' }}
          >
            {/* 公式输入框 233px */}
            <div className="w-full relative" style={{ height: '233px' }}>
              <div 
                ref={inputRef}
                className="w-full h-full p-4 text-sm focus:outline-none overflow-auto bg-white"
                style={{ 
                  outline: 'none'
                }}
                contentEditable
                suppressContentEditableWarning
                onKeyDown={handleKeyDown}
                onInput={handleInput}
              />
            </div>

            {/* 操作符面板 80px */}
            <div 
              className="flex items-center px-4 border-t border-gray-100"
              style={{ height: '82px', backgroundColor: 'rgba(23, 26, 29, 0.03)' }}
            >
              <div className="flex flex-wrap gap-2">
                {operators.map((op, index) => (
                  <button
                    key={index}
                    className="px-3 py-1 hover:bg-white transition-colors rounded"
                    style={{ 
                      color: '#595959',
                      minWidth: '32px',
                      fontSize: '12px',
                      backgroundColor: 'transparent'
                    }}
                    onClick={() => handleOperatorClick(op)}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 下方：字段选择区 688*315 (46+269) */}
          <div className="flex flex-col flex-shrink-0" style={{ width: '688px', height: '315px' }}>
            {/* Tab导航 46px */}
            <div className="flex items-center space-x-6" style={{ height: '46px', padding: '0 4px' }}>
              <button
                className={`text-sm transition-colors relative h-full flex items-center ${
                  activeTab === 'fields' ? 'font-bold text-[#171A1D]' : 'text-[#171A1D99] hover:text-[#171A1D]'
                }`}
                onClick={() => setActiveTab('fields')}
              >
                字段
              </button>
              <button
                className={`text-sm transition-colors relative h-full flex items-center ${
                  activeTab === 'functions' ? 'font-bold text-[#171A1D]' : 'text-[#171A1D99] hover:text-[#171A1D]'
                }`}
                onClick={() => setActiveTab('functions')}
              >
                函数
              </button>
              <button
                className={`text-sm transition-colors relative h-full flex items-center ${
                  activeTab === 'formulas' ? 'font-bold text-[#171A1D]' : 'text-[#171A1D99] hover:text-[#171A1D]'
                }`}
                onClick={() => setActiveTab('formulas')}
              >
                常用公式
              </button>
            </div>

            {/* Tab内容 269px */}
            <div className="flex-1 flex overflow-hidden bg-white rounded-b-lg rounded-tr-lg" style={{ height: '269px' }}>
              {activeTab === 'fields' && (
                <>
                  {/* 左侧：字段列表 */}
                  <div className="flex flex-col border-r border-gray-200" style={{ width: '200px' }}>
                    {/* 搜索框 */}
                    <div className="flex-shrink-0 flex items-center justify-center py-3 border-b border-gray-200">
                      <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="搜索"
                          maxLength={140}
                          className="pl-8 pr-3 text-sm focus:outline-none"
                          style={{
                            width: '184px',
                            height: '32px',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E5E5E5',
                            borderRadius: '5px'
                          }}
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* 字段分组列表 */}
                    <div className="flex-1 overflow-y-auto">
                      {fieldGroups.map((group) => (
                        <div key={group.id} className="border-b border-gray-100 last:border-0">
                          <div 
                            className="px-3 py-2 flex items-center cursor-pointer hover:bg-gray-50"
                            onClick={() => toggleGroup(group.id)}
                          >
                            {group.collapsed ? (
                              <ChevronRight className="w-4 h-4 text-gray-400 mr-1" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-400 mr-1" />
                            )}
                            <span style={{ fontSize: '13px', color: 'rgba(23, 26, 29, 0.4)' }} className="font-medium">{group.name}</span>
                          </div>
                          
                          {!group.collapsed && (
                            <div className="bg-white">
                              {group.fields
                                .filter(f => f.name.includes(searchText))
                                .map((field) => (
                                  <div
                                    key={field.id}
                                    className={`py-2 pl-6 pr-6 cursor-pointer transition-colors flex items-center justify-between group ${
                                      selectedField?.id === field.id ? 'bg-blue-50' : 'hover:bg-blue-50'
                                    }`}
                                    onClick={() => handleFieldClick(field)}
                                    onMouseEnter={() => setSelectedField(field)}
                                  >
                                    <span 
                                      style={{ fontSize: '14px' }}
                                      className={`truncate mr-2 ${
                                        selectedField?.id === field.id ? 'text-[#3F85FF]' : 'text-[#171A1D] group-hover:text-[#3F85FF]'
                                      }`}
                                      title={field.name}
                                    >
                                      {field.name}
                                    </span>
                                    <div
                                      style={{
                                        width: '26px',
                                        height: '18px',
                                        border: `1px solid ${field.type === 'number' ? '#FF9200' : 'rgba(23, 26, 29, 0.25)'}`,
                                        color: field.type === 'number' ? '#FF9200' : 'rgba(23, 26, 29, 0.6)',
                                        borderRadius: '2px',
                                        fontSize: '10px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxSizing: 'border-box'
                                      }}
                                    >
                                      {field.type === 'number' ? '数字' : '文本'}
                                    </div>
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 右侧：字段详情 */}
                  <div className="flex-1 flex flex-col p-4 bg-white overflow-y-auto">
                    {selectedField ? (
                      <>
                        <div className="mb-2 font-bold" style={{ fontSize: '16px', color: '#171A1D' }}>
                          {selectedField.name}
                        </div>
                        <div className="mb-4" style={{ fontSize: '12px', color: 'rgba(23, 26, 29, 0.6)' }}>
                          {selectedField.description}
                        </div>
                        <div 
                          className="rounded flex flex-col justify-center"
                          style={{
                            width: '368px',
                            minHeight: '68px',
                            backgroundColor: '#F5F6F7',
                            padding: '12px'
                          }}
                        >
                          <div className="mb-1" style={{ fontSize: '12px', color: 'rgba(23, 26, 29, 0.6)' }}>示例</div>
                          <div style={{ fontSize: '12px', color: '#000000' }}>{selectedField.example}</div>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                        请选择字段查看详情
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'functions' && (
                <>
                  {/* 左侧：函数列表 */}
                  <div className="flex flex-col border-r border-gray-200" style={{ width: '200px' }}>
                    {/* 搜索框 */}
                    <div className="flex-shrink-0 flex items-center justify-center py-3 border-b border-gray-200">
                      <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="搜索"
                          maxLength={140}
                          className="pl-8 pr-3 text-sm focus:outline-none"
                          style={{
                            width: '184px',
                            height: '32px',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E5E5E5',
                            borderRadius: '5px'
                          }}
                          value={functionSearchText}
                          onChange={(e) => setFunctionSearchText(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* 函数列表 */}
                    <div className="flex-1 overflow-y-auto">
                      <div className="p-2 space-y-1">
                        {functions.filter(f => f.name.includes(functionSearchText)).map((fn) => (
                          <div
                            key={fn.id}
                            className={`flex items-center justify-between px-3 py-2 rounded cursor-pointer transition-colors ${
                              selectedFunction?.id === fn.id
                                ? 'bg-blue-50'
                                : 'hover:bg-gray-50'
                            }`}
                            onClick={() => {
                              setSelectedFunction(fn);
                              setFormulaItems([...formulaItems, { type: 'text', content: `#${fn.name}#()` }]);
                              inputRef.current?.focus();
                            }}
                            onMouseEnter={() => setSelectedFunction(fn)}
                          >
                            <span className="text-sm flex-1" style={{ color: '#262626' }}>
                              {fn.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 右侧：函数详情 */}
                  <div className="flex-1 flex flex-col p-4 bg-white overflow-y-auto">
                    {selectedFunction ? (
                      <div>
                        <div className="font-bold mb-2" style={{ fontSize: '16px', color: '#000000' }}>
                          {selectedFunction.name}
                        </div>
                        <div className="mb-4" style={{ fontSize: '12px', color: 'rgba(23, 26, 29, 0.6)' }}>
                          {selectedFunction.description}
                        </div>
                        
                        <div 
                          className="rounded flex flex-col justify-center mb-3"
                          style={{
                            width: '353px',
                            minHeight: '68px',
                            backgroundColor: '#F5F6F7',
                            padding: '12px'
                          }}
                        >
                          <div className="mb-1" style={{ fontSize: '12px', color: 'rgba(23, 26, 29, 0.6)' }}>使用方法</div>
                          <div style={{ fontSize: '12px', color: '#000000', wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>{selectedFunction.usage}</div>
                        </div>

                        <div 
                          className="rounded flex flex-col justify-center"
                          style={{
                            width: '353px',
                            minHeight: '68px',
                            backgroundColor: '#F5F6F7',
                            padding: '12px'
                          }}
                        >
                          <div className="mb-1" style={{ fontSize: '12px', color: 'rgba(23, 26, 29, 0.6)' }}>语法</div>
                          <div style={{ fontSize: '12px', color: '#000000', wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>{selectedFunction.params}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                        请选择函数查看详情
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'formulas' && (
                <>
                  {/* 左侧：常用公式列表 */}
                  <div className="flex flex-col border-r border-gray-200" style={{ width: '200px' }}>
                    {/* 搜索框 */}
                    <div className="flex-shrink-0 flex items-center justify-center py-3 border-b border-gray-200">
                      <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="搜索"
                          maxLength={140}
                          className="pl-8 pr-3 text-sm focus:outline-none"
                          style={{
                            width: '184px',
                            height: '32px',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E5E5E5',
                            borderRadius: '5px'
                          }}
                          value={formulaSearchText}
                          onChange={(e) => setFormulaSearchText(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* 常用公式列表 */}
                    <div className="flex-1 overflow-y-auto">
                      <div className="p-3 space-y-1">
                        {commonFormulas.map((formula) => (
                          <div
                            key={formula.id}
                            className={`px-3 py-2 rounded cursor-pointer transition-colors ${
                              selectedFormula?.id === formula.id
                                ? 'bg-blue-50'
                                : 'hover:bg-gray-50'
                            }`}
                            onClick={() => {
                              setSelectedFormula(formula);
                              setFormulaItems([...formulaItems, { type: 'text', content: formula.formula.join('\n') }]);
                              inputRef.current?.focus();
                            }}
                            onMouseEnter={() => setSelectedFormula(formula)}
                          >
                            <div className="text-sm text-[#262626] mb-1">{formula.name}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 右侧：公式详情 */}
                  <div className="flex-1 flex flex-col p-4 bg-white overflow-y-auto">
                    {selectedFormula ? (
                      <div className="flex flex-col">
                        <div className="font-bold mb-2" style={{ fontSize: '16px', color: '#000000' }}>
                          {selectedFormula.name}
                        </div>
                        <div className="mb-4" style={{ fontSize: '12px', color: 'rgba(23, 26, 29, 0.6)' }}>
                          {selectedFormula.description}
                        </div>
                        
                        <div 
                          className="rounded flex flex-col justify-center mb-3"
                          style={{
                            width: '353px',
                            minHeight: '68px',
                            backgroundColor: '#F5F6F7',
                            padding: '12px'
                          }}
                        >
                          <div className="mb-1" style={{ fontSize: '12px', color: 'rgba(23, 26, 29, 0.6)' }}>示例</div>
                          <div style={{ fontSize: '12px', color: '#000000', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{selectedFormula.example}</div>
                        </div>

                        <div 
                          className="rounded flex flex-col justify-center"
                          style={{
                            width: '353px',
                            minHeight: '68px',
                            backgroundColor: '#F5F6F7',
                            padding: '12px'
                          }}
                        >
                          <div className="mb-1" style={{ fontSize: '12px', color: 'rgba(23, 26, 29, 0.6)' }}>自定义公式</div>
                          <div style={{ fontSize: '12px', color: '#000000', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                            {selectedFormula.formula.join('\n')}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                        请选择公式查看详情
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        
        {/* 底部按钮栏 720*65 */}
        <div 
          className="flex items-center justify-end px-6 space-x-3 flex-shrink-0"
          style={{ height: '65px', backgroundColor: '#FFFFFF', borderTop: '1px solid #E5E6EB' }}
        >
          <button 
            onClick={onClose}
            className="px-4 py-1.5 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button 
            onClick={() => {
              if (onConfirm) {
                // 构造公式字符串
                const formulaStr = formulaItems.map(item => {
                  if (item.type === 'field') {
                    return `#${item.name}#`;
                  }
                  return item.content;
                }).join('');
                onConfirm(formulaStr);
              }
              onClose();
            }}
            className="px-4 py-1.5 bg-[#0089FF] text-white rounded text-sm hover:bg-blue-600 transition-colors shadow-sm"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}