import { ArrowLeft, Search, X, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Pagination } from './shared/Pagination';
import { DateRangePicker } from './DateRangePicker';
import { DepartmentPersonSelector, SelectedItem } from './shared/DepartmentPersonSelector';
import { DrawerSidebar } from './shared/DrawerSidebar';
import { ClearableSelect } from './shared/ClearableSelect';

interface SystemLogProps {
  onBack: () => void;
}

interface OperationLogDetailItem {
  name: string;
  detail: string;
}

interface OperationLogItem {
  id: number;
  time: string;
  user: string;
  module: string;
  type: string;
  detail: string;
  detailItems?: OperationLogDetailItem[];
}

interface MessageLogItem {
  id: number;
  pushTime: string;
  messageType: string;
  pushStatus: string;
  receiver: string;
  content: string;
}

export function SystemLog({ onBack }: SystemLogProps) {
  const [activeTab, setActiveTab] = useState<'operation' | 'message'>('operation');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedModule, setSelectedModule] = useState('all');
  
  // 获取今天的日期字符串 YYYY-MM-DD
  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  const [dateRange, setDateRange] = useState<[string, string]>(() => {
    const today = getTodayString();
    return [today, today];
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  
  // 消息推送日志的筛选条件
  const [selectedMessageType, setSelectedMessageType] = useState('');
  const [selectedReceiver, setSelectedReceiver] = useState<SelectedItem[]>([]);
  const [includeResigned, setIncludeResigned] = useState(false);
  const [showReceiverSelector, setShowReceiverSelector] = useState(false);

  // 操作记录侧边栏状态
  const [showDetailSidebar, setShowDetailSidebar] = useState(false);
  const [selectedLog, setSelectedLog] = useState<OperationLogItem | null>(null);
  const [detailCurrentPage, setDetailCurrentPage] = useState(1);
  const [detailPageSize, setDetailPageSize] = useState(10);
  
  // 自定义下拉框状态
  const [showModuleDropdown, setShowModuleDropdown] = useState(false);
  const moduleDropdownRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moduleDropdownRef.current && !moduleDropdownRef.current.contains(event.target as Node)) {
        setShowModuleDropdown(false);
      }
    };

    if (showModuleDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showModuleDropdown]);

  // 操作模块选项
  const moduleOptions = [
    { value: 'all', label: '全部' },
    { value: 'schedule', label: '排班' },
    { value: 'rule', label: '排班规则' },
    { value: 'person', label: '排班人' },
    { value: 'team', label: '班组设置' },
    { value: 'cycleSchedule', label: '周期排班' },
    { value: 'permission', label: '权限设置' },
    { value: 'defaultRule', label: '默认规则' },
    { value: 'dispatch', label: '调度记录' },
    { value: 'comprehensiveHours', label: '综合工时' },
    { value: 'autoSchedule', label: '自动排班' },
    { value: 'aiSchedule', label: 'AI智能排班' }
  ];

  // 消息类型选项
  const messageTypeOptions = [
    { value: '考勤预警', label: '考勤预警' },
    { value: '未排班提醒', label: '未排班提醒' }
  ];

  // 操作日志模拟数据
  const operationLogs: OperationLogItem[] = [
    {
      id: 1,
      time: '2024-12-05 14:32:15',
      user: '张三',
      module: '考勤组管理',
      type: '新增',
      detail: '新增考勤组"总部考勤组"，包含成员20人',
      detailItems: [
        { name: '李明', detail: '技术部 - 前端开发工程师' },
        { name: '王芳', detail: '技术部 - 后端开发工程师' },
        { name: '张伟', detail: '产品部 - 产品经理' },
        { name: '刘洋', detail: '设计部 - UI设计师' },
        { name: '陈静', detail: '市场部 - 市场专员' },
        { name: '赵强', detail: '销售部 - 销售经理' },
        { name: '孙丽', detail: '人力资源部 - HR专员' },
        { name: '周杰', detail: '财务部 - 会计' },
        { name: '吴涛', detail: '技术部 - 测试工程师' },
        { name: '郑敏', detail: '运营部 - 运营专员' },
        { name: '钱浩', detail: '技术部 - 架构师' },
        { name: '孙婷', detail: '客服部 - 客服主管' },
        { name: '李娜', detail: '行政部 - 行政助理' },
        { name: '王磊', detail: '技术部 - 运维工程师' },
        { name: '张琳', detail: '设计部 - 平面设计师' },
        { name: '刘强', detail: '销售部 - 销售代表' },
        { name: '陈伟', detail: '产品部 - 产品助理' },
        { name: '赵丽', detail: '市场部 - 品牌经理' },
        { name: '孙鹏', detail: '技术部 - 数据分析师' },
        { name: '周敏', detail: '财务部 - 出纳' }
      ]
    },
    {
      id: 2,
      time: '2024-12-05 13:15:42',
      user: '李四',
      module: '班管理',
      type: '编辑',
      detail: '修改班次"早班"，将上班时间从08:00调整为08:30',
      detailItems: [
        { name: '上班时间', detail: '从 08:00 调整为 08:30' },
        { name: '下班时间', detail: '保持 17:30 不变' },
        { name: '打卡时段', detail: '上班打卡时段调整为 08:00-09:00' },
        { name: '影响范围', detail: '影响总部考勤组全体成员' }
      ]
    },
    {
      id: 3,
      time: '2024-12-05 11:20:33',
      user: '王五',
      module: '排班管理',
      type: '发布',
      detail: '发布2024年12月排班表，共涉及150名员工',
      detailItems: [
        { name: '排班周期', detail: '2024年12月1日 - 2024年12月31日' },
        { name: '涉及部门', detail: '技术部、产品部、设计部、市场部、销售部' },
        { name: '班次类型', detail: '早班、晚班、夜班、休息' },
        { name: '总工作日', detail: '22天' },
        { name: '总休息日', detail: '9天' }
      ]
    },
    {
      id: 4,
      time: '2024-12-05 10:05:18',
      user: '赵六',
      module: '权限管理',
      type: '删除',
      detail: '删除权限角色"临时管理员"',
      detailItems: [
        { name: '角色名称', detail: '临时管理员' },
        { name: '删除原因', detail: '项目结束，临时权限到期' },
        { name: '原有权限', detail: '考勤查看、排班查看、报表导出' },
        { name: '影响用户', detail: '无用户使用此角色' }
      ]
    },
    {
      id: 5,
      time: '2024-12-04 16:45:27',
      user: '刘七',
      module: '班组管理',
      type: '新增',
      detail: '新增班组"客服组A"，设置班组长为张小明',
      detailItems: [
        { name: '班组名称', detail: '客服组A' },
        { name: '班组', detail: '张' },
        { name: '所属部门', detail: '客服部' },
        { name: '班组人数', detail: '8人' },
        { name: '工作时段', detail: '09:00-18:00' }
      ]
    }
  ];

  // 消息推送日志模拟数据
  const messageLogs: MessageLogItem[] = [
    {
      id: 1,
      pushTime: '2025-01-16 08:30',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '张伟',
      content: '考勤异常提醒\n您在2025-01-15的考勤记录存在异常：缺少下班打卡记录。请及时补卡或联系HR处理。'
    },
    {
      id: 2,
      pushTime: '2025-01-16 08:25',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '李明',
      content: '迟到提醒\n您在2025-01-16 09:15打卡，迟到15分钟。本月已累计迟到2次，请注意准时上班。'
    },
    {
      id: 3,
      pushTime: '2025-01-16 07:00',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '王芳',
      content: '加班时长预警\n您本周加班时长已达18小时，接近上限20小时。请合理安排工作时间，注意休息。'
    },
    {
      id: 4,
      pushTime: '2025-01-16 01:03',
      messageType: '未排班提醒',
      pushStatus: '成功',
      receiver: '黄玲玲',
      content: '2025-01-16，排班组-未排班-s \n今天至未来7天内未排班天数已超过3天的人员总数为2人，请及时注意所属考勤组的排班情况。'
    },
    {
      id: 5,
      pushTime: '2025-01-16 01:03',
      messageType: '未排班提醒',
      pushStatus: '成功',
      receiver: '李佳',
      content: '2025-01-16，排班-未排班-s \n您今天至未来7天内未排班天数已超过3天，请及时关注，或联系排班管理员进行排班。'
    },
    {
      id: 6,
      pushTime: '2025-01-15 18:30',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '陈静',
      content: '缺卡提醒\n您在2025-01-15未进行打卡。如有特殊情况，请及时申请补卡，否则将按旷工处理。'
    },
    {
      id: 7,
      pushTime: '2025-01-15 17:00',
      messageType: '考勤预警',
      pushStatus: '失败',
      receiver: '赵强',
      content: '外勤打卡提醒\n您今日有外勤任务请注意使用外勤打卡功能，并上传现场照片。'
    },
    {
      id: 8,
      pushTime: '2025-01-15 09:00',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '孙丽',
      content: '月度考勤统计\n您本月出勤率为95%，迟到1次，早退0次，请假2天。整体表现良好，请继续保持。'
    },
    {
      id: 9,
      pushTime: '2025-01-15 01:03',
      messageType: '未排班提醒',
      pushStatus: '成功',
      receiver: '韦小宝',
      content: '2025-01-15，排班组-未排班-s \n您今天至未来7天内未排班天数已超过3天，请及时关注，或联系排班管理员进行排班。'
    },
    {
      id: 10,
      pushTime: '2025-01-14 22:30',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '周杰',
      content: '夜班打卡提醒\n您明日（2025-01-15）需上夜班，工作时间为22:00-次日06:00，请注意按时打卡。'
    },
    {
      id: 11,
      pushTime: '2025-01-14 18:45',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '吴涛',
      content: '早退提醒\n您在2025-01-14 17:30打卡下班，早退30分钟。请确认是否有特殊情况需要申请。'
    },
    {
      id: 12,
      pushTime: '2025-01-14 08:00',
      messageType: '未排班提醒',
      pushStatus: '成功',
      receiver: '玲',
      content: '2025-01-14，排班组-对班打卡 \n今天至未来7天内未排班天数已超过3天的人员总数为1人，请及时关注所属考勤组的排班情况。'
    },
    {
      id: 13,
      pushTime: '2025-01-14 01:03',
      messageType: '未排班提醒',
      pushStatus: '成功',
      receiver: '王洋群',
      content: '2025-01-14，排班组-对班打卡 \n您今天至未来7天内未排班天数已超过3天，请及时关注，或联系排班管理员进行排班。'
    },
    {
      id: 14,
      pushTime: '2025-01-13 16:20',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '郑敏',
      content: '连续工作提醒\n您已连续工作6天未休息，请注意劳逸结合。根据公司规定，连续工作不得超过7天。'
    },
    {
      id: 15,
      pushTime: '2025-01-13 09:30',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '钱浩',
      content: '补卡申请通过\n您申请的2025-01-12补卡已审批通过。请下次注意按时打卡。'
    },
    {
      id: 16,
      pushTime: '2025-01-13 01:03',
      messageType: '未排班提醒',
      pushStatus: '成功',
      receiver: '黄玲玲',
      content: '2025-01-13，排班组-对班未打卡111 \n今天至未来7天内未排班天数已超过3天的人员总数为1人，请及时关注所属考勤组的排班情况。'
    },
    {
      id: 17,
      pushTime: '2025-01-12 17:00',
      messageType: '考勤预警',
      pushStatus: '失败',
      receiver: '孙婷',
      content: '异常打卡地点\n系统检测到您今日打卡地点与公司地址相距较远（超过500米），请确认是否为外勤打卡。'
    },
    {
      id: 18,
      pushTime: '2025-01-12 08:15',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '李娜',
      content: '请假到期提醒\n您的年假将于2025-01-20到期，剩余3天未使用。请合理安排假期。'
    },
    {
      id: 19,
      pushTime: '2025-01-12 01:03',
      messageType: '未排班提醒',
      pushStatus: '成功',
      receiver: '胡咏文',
      content: '2025-01-12，排班组-对班未打卡111 \n您今天至未来7天内未排班天数已超过3天，请及时关注，或联系排班管理员进行排班。'
    },
    {
      id: 20,
      pushTime: '2025-01-11 19:00',
      messageType: '考勤预警',
      pushStatus: '成功',
      receiver: '王磊',
      content: '加班申请提醒\n您今日工作时长已超过标准工时2小时，请及时提交加班申请以便统计加班时长。'
    }
  ];

  // 计算接收人员显示文本
  const getReceiverDisplayText = () => {
    if (selectedReceiver.length === 0) return '全部';
    if (selectedReceiver.length === 1) return selectedReceiver[0].name;
    return `${selectedReceiver[0].name}等${selectedReceiver.length}人`;
  };

  // 过滤消息推送日志
  const filteredMessageLogs = messageLogs.filter((log) => {
    // 消息类型筛选
    if (selectedMessageType && log.messageType !== selectedMessageType) {
      return false;
    }

    // 接收人员筛选
    if (selectedReceiver.length > 0) {
      const receiverNames = selectedReceiver.map(r => r.name);
      if (!receiverNames.includes(log.receiver)) {
        return false;
      }
    }

    return true;
  });

  const totalOperationRecords = operationLogs.length;
  const totalMessageRecords = filteredMessageLogs.length;

  const handleViewDetail = (id: number) => {
    const log = operationLogs.find(item => item.id === id);
    if (log) {
      setSelectedLog(log);
      setShowDetailSidebar(true);
      setDetailCurrentPage(1); // 重置分页
    }
  };

  const handleReceiverConfirm = (selectedPersons: SelectedItem[]) => {
    console.log('选择的接收人员:', selectedPersons);
    setSelectedReceiver(selectedPersons);
    setShowReceiverSelector(false);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>系统日志</h1>
      </div>

      {/* Tab导航 - 高度49px，只有右侧24px内边距 */}
      <div className="bg-white border-b border-gray-200 pr-6 h-[49px] flex items-end">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab('operation')}
            className={`pb-3 relative text-sm text-center ${
              activeTab === 'operation'
                ? 'text-[#0089FF]'
                : 'text-gray-600 hover:text-gray-800'
            }`}
            style={{ width: '96px' }}
          >
            操作日志
            {activeTab === 'operation' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('message')}
            className={`pb-3 relative text-sm ${
              activeTab === 'message'
                ? 'text-[#0089FF]'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            消息推送日志
            {activeTab === 'message' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
        </div>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        <div className="px-6">
          {/* 筛选条件 - 距Tab栏20px，高度32px */}
          {activeTab === 'operation' ? (
            // 操作日志筛选条件
            <div className="flex justify-end items-center gap-4 mt-5 h-[32px] flex-wrap">
              {/* 时间 */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">时间：</span>
                <div style={{ width: '240px' }}>
                  <DateRangePicker
                    startDate={dateRange[0]}
                    endDate={dateRange[1]}
                    onStartDateChange={(date) => {
                      setDateRange([date, dateRange[1]]);
                    }}
                    onEndDateChange={(date) => {
                      setDateRange([dateRange[0], date]);
                    }}
                    placeholder="开始日期 ~ 结束日期"
                  />
                </div>
              </div>

              {/* 操作模块 */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">操作模块：</span>
                <div className="relative" ref={moduleDropdownRef}>
                  <button
                    onClick={() => setShowModuleDropdown(!showModuleDropdown)}
                    className="px-3 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 flex items-center justify-between bg-white h-[32px]"
                    style={{ width: '150px' }}
                  >
                    <span className="truncate">
                      {moduleOptions.find(option => option.value === selectedModule)?.label || '全部'}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-600 flex-shrink-0 ml-1" />
                  </button>
                  {showModuleDropdown && (
                    <div className="absolute left-0 top-full mt-1 bg-white border border-gray-300 rounded shadow-lg z-10" style={{ width: '150px' }}>
                      <ul className="overflow-y-auto text-sm" style={{ maxHeight: '324px' }}>
                        {moduleOptions.map((option) => (
                          <li 
                            key={option.value}
                            onClick={() => {
                              setSelectedModule(option.value);
                              setShowModuleDropdown(false);
                            }}
                            className="px-3 py-2 cursor-pointer hover:bg-gray-100 text-gray-700"
                          >
                            {option.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* 关键字搜索 */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">关键字：</span>
                <div className="flex items-center border border-gray-300 rounded overflow-hidden h-[32px]" style={{ width: '240px' }}>
                  <input
                    type="text"
                    placeholder="请输入关键字"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="flex-1 px-3 text-sm outline-none h-full"
                  />
                  <button className="px-3 bg-gray-50 border-l border-gray-300 hover:bg-gray-100 h-full flex items-center justify-center">
                    <Search className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            // 消息推送日志筛选条件
            <div className="flex justify-end items-center gap-4 mt-5 h-[32px]">
              {/* 时间 */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 whitespace-nowrap">时间：</span>
                <div style={{ width: '240px' }}>
                  <DateRangePicker
                    startDate={dateRange[0]}
                    endDate={dateRange[1]}
                    onStartDateChange={(date) => {
                      setDateRange([date, dateRange[1]]);
                    }}
                    onEndDateChange={(date) => {
                      setDateRange([dateRange[0], date]);
                    }}
                    placeholder="开始日期 ~ 结束日期"
                  />
                </div>
              </div>

              {/* 消息类型 */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 whitespace-nowrap">消息类型：</span>
                <ClearableSelect
                  value={selectedMessageType}
                  onChange={setSelectedMessageType}
                  options={messageTypeOptions}
                  placeholder="全部"
                  width="160px"
                  height="32px"
                />
              </div>

              {/* 接收人员 */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 whitespace-nowrap">接收人员：</span>
                <button
                  onClick={() => setShowReceiverSelector(true)}
                  className="px-3 border border-gray-300 rounded text-sm bg-white hover:border-blue-500 text-left h-[32px]"
                  style={{ width: '160px' }}
                >
                  <span className="text-gray-700 truncate">{getReceiverDisplayText()}</span>
                </button>
              </div>

              {/* 包含90天内离职员工 */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeResigned}
                  onChange={(e) => setIncludeResigned(e.target.checked)}
                  className="w-4 h-4 accent-[#0089FF]"
                />
                <span className="text-sm text-gray-600">包含90天内离职人员</span>
              </label>
            </div>
          )}

          {/* 表格 - 距筛选条件13px */}
          <div className="overflow-hidden mt-[13px]">
            <div className="overflow-x-auto">
              {activeTab === 'operation' ? (
                // 操作日志表格
                <table className="w-full text-sm">
                  <thead style={{ backgroundColor: '#F8F8F9' }}>
                    <tr>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>时间</th>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>操作用户</th>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>操作模块</th>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>操作类型</th>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '500px' }}>详细数据</th>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '120px' }}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {operationLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                          暂无数据
                        </td>
                      </tr>
                    ) : (
                      operationLogs.map((item) => (
                        <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600">{item.time}</td>
                          <td className="px-4 py-3 text-gray-700">{item.user}</td>
                          <td className="px-4 py-3 text-gray-600">{item.module}</td>
                          <td className="px-4 py-3 text-gray-600">{item.type}</td>
                          <td className="px-4 py-3 text-gray-600">
                            <div className="line-clamp-2">{item.detail}</div>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleViewDetail(item.id)}
                              className="text-blue-600 hover:underline text-sm"
                            >
                              查看
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              ) : (
                // 消息推送日志表格
                <table className="w-full text-sm">
                  <thead style={{ backgroundColor: '#F8F8F9' }}>
                    <tr>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>推送时间</th>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>消息类型</th>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>推送状态</th>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '200px' }}>接收人员</th>
                      <th className="px-4 py-3 text-left text-gray-600 font-normal" style={{ width: '500px' }}>推送内容</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMessageLogs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                          暂无数据
                        </td>
                      </tr>
                    ) : (
                      filteredMessageLogs.map((item) => (
                        <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600">{item.pushTime}</td>
                          <td className="px-4 py-3 text-gray-700">{item.messageType}</td>
                          <td className="px-4 py-3 text-gray-600">{item.pushStatus}</td>
                          <td className="px-4 py-3 text-gray-600">{item.receiver}</td>
                          <td className="px-4 py-3 text-gray-600">
                            <div className="whitespace-pre-line line-clamp-3">{item.content}</div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {/* 分页 */}
            <div className="border-t border-gray-200">
              <Pagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalRecords={activeTab === 'operation' ? totalOperationRecords : totalMessageRecords}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            </div>
          </div>
          
          {/* 底部padding */}
          <div className="h-[100px]"></div>
        </div>
      </div>

      {/* 接收人员选择器 */}
      {showReceiverSelector && (
        <DepartmentPersonSelector
          isOpen={showReceiverSelector}
          onClose={() => setShowReceiverSelector(false)}
          onConfirm={handleReceiverConfirm}
          initialSelectedItems={selectedReceiver}
        />
      )}

      {/* 操作记录侧边栏 */}
      {showDetailSidebar && selectedLog && (
        <DrawerSidebar
          isOpen={true}
          onClose={() => setShowDetailSidebar(false)}
          title="操作记录"
          topOffset="65px"
        >
          <div className="p-6">
            {/* 顶部文案 */}
            <div className="mb-6 text-sm text-gray-700">
              操作用户"{selectedLog.user}"{selectedLog.type}{selectedLog.module}"{selectedLog.detail.match(/\"([^\"]+)\"/)?.[1] || ''}"，{selectedLog.detail.split('，')[1] || ''}
            </div>

            {/* 详细数据表格 */}
            {selectedLog.detailItems && selectedLog.detailItems.length > 0 && (
              <>
                <div className="border-t border-b border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-gray-700" style={{ width: '30%' }}>姓名</th>
                          <th className="px-4 py-3 text-left text-gray-700" style={{ width: '70%' }}>详细数据</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedLog.detailItems
                          .slice((detailCurrentPage - 1) * detailPageSize, detailCurrentPage * detailPageSize)
                          .map((item, index) => (
                            <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                              <td className="px-4 py-3 text-gray-700">{item.name}</td>
                              <td className="px-4 py-3 text-gray-600">{item.detail}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                {/* 分页器 */}
                <div className="mt-4 flex justify-end">
                  <Pagination
                    currentPage={detailCurrentPage}
                    pageSize={detailPageSize}
                    totalRecords={selectedLog.detailItems.length}
                    onPageChange={setDetailCurrentPage}
                    onPageSizeChange={setDetailPageSize}
                    showRecordCount={false}
                    showPageSizeSelector={false}
                  />
                </div>
              </>
            )}
          </div>
        </DrawerSidebar>
      )}
    </div>
  );
}