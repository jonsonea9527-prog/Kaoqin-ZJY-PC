import { ArrowLeft, Search, ChevronRight, ChevronDown, ChevronLeft, Plus, AlertTriangle, X, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from './schedule-enhanced/shared/Pagination';
import { ExpandableSidebarButton } from './ExpandableSidebarButton';
import { AddShiftSidebar } from './schedule-enhanced/AddShiftSidebar';

interface SmallOrganizationManagementProps {
  onBack: () => void;
  onNavigateToAddGroup?: () => void;
  onNavigateToEditGroup?: (group: AttendanceGroup) => void;
}

// 考勤组数据类型
interface AttendanceGroup {
  id: number;
  name: string;
  memberCount: number;
  members: string;
  type: string;
  scheduleTime: string[];
  organization: string;
}

// 班次数据类型
interface Shift {
  id: number;
  name: string;
  workTime: string;
  organization: string;
}

// 部门树节点类型
interface DepartmentNode {
  id: string;
  name: string;
  count: number;
  children?: DepartmentNode[];
}

export function SmallOrganizationManagement({ onBack, onNavigateToAddGroup, onNavigateToEditGroup }: SmallOrganizationManagementProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));
  const [activeTab, setActiveTab] = useState<'attendanceGroup' | 'shift'>('attendanceGroup');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<AttendanceGroup | Shift | null>(null);
  const [showAddShiftSidebar, setShowAddShiftSidebar] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // 部门树数据
  const departmentTree: DepartmentNode = {
    id: 'root',
    name: '得尔夫集团',
    count: 21,
    children: [
      { id: 'dept1', name: '董事长', count: 0 },
      { id: 'dept2', name: '总裁', count: 0 },
      { id: 'dept3', name: '战略决策委员会', count: 0 },
      { id: 'dept4', name: '总裁办', count: 0 },
      { id: 'dept5', name: '财务管理中心', count: 0 },
      { id: 'dept6', name: '人力资源中心', count: 0 },
      { id: 'dept7', name: '行政管理中心', count: 0 },
      { id: 'dept8', name: '数据管理中心', count: 0 },
      { id: 'dept9', name: '平台管理中心', count: 0 },
      { id: 'dept10', name: '全国营销中心', count: 0 },
      { id: 'dept11', name: '商务事业部', count: 0 },
      { id: 'dept12', name: '全国客服中心', count: 0 },
      { id: 'dept13', name: '运营事业部', count: 0 },
      { id: 'dept14', name: '交付事业部', count: 0 },
      { id: 'dept15', name: '部', count: 0 },
      { id: 'dept16', name: '东区一部', count: 0 },
      { id: 'dept17', name: '东区二部', count: 0 },
      { id: 'dept18', name: '东区三部', count: 0 },
    ],
  };

  // 考勤组模拟数据 - 改为state以便删除
  const [attendanceGroups, setAttendanceGroups] = useState<AttendanceGroup[]>([
    {
      id: 1252176050,
      name: '办公室it部门考勤组',
      memberCount: 5,
      members: '潘姗姗、陈佩星、孙成、丫丫孙苑馨',
      type: '排班制',
      scheduleTime: [
        '测试班次SC003:09:00-18:00',
        '测试班次SC009:01:00-03:00',
        '测试班次SC004:13:20-13:35',
        '测试班次SC006:13:30-16:00',
        '...等17个班次',
      ],
      organization: '得尔夫集团',
    },
    {
      id: 1284081555,
      name: '排班组-对班打卡',
      memberCount: 1,
      members: '王洋群',
      type: '排班制',
      scheduleTime: ['班次C:16:00-19:00', '班次A:06:00-09:00', '班次Bb:11:00-14:00'],
      organization: '得尔夫集团',
    },
    {
      id: 1292141494,
      name: '测试-黄黄',
      memberCount: 0,
      members: '',
      type: '排班制',
      scheduleTime: ['测试:10:00-14:00'],
      organization: '得尔集',
    },
    {
      id: 1300320465,
      name: '11',
      memberCount: 0,
      members: '',
      type: '排班制',
      scheduleTime: ['0001:12:05-23:57'],
      organization: '得尔夫集团',
    },
    {
      id: 1311700830,
      name: '黄排排班',
      memberCount: 0,
      members: '',
      type: '排班制',
      scheduleTime: ['0001:12:05-23:57', '789:14:40-14:50', '0905:20:00-次日08:00', '0904:08:00-17:00', '...等7个班次'],
      organization: '得尔夫集团',
    },
    {
      id: 1313541312,
      name: '全国营销中心（测小组织）',
      memberCount: 0,
      members: '',
      type: '固定班制',
      scheduleTime: ['周日 休息', '周一 班次0001:12:05-23:57', '周二 班次0001:12:05-23:57', '周三 班次0001:12:05-23:57', '...等7个班次'],
      organization: '得尔夫集团',
    },
    {
      id: 1322160789,
      name: '测试',
      memberCount: 3,
      members: '黄玲玲、张小钉嘟嘟',
      type: '固定班制',
      scheduleTime: ['周日 休息', '周一 班次0001:12:05-23:57', '周二 班次0001:12:05-23:57', '周三 班次0001:12:05-23:57', '...等7个班次'],
      organization: '得尔夫集团',
    },
    {
      id: 1342308401,
      name: '假期工作组的测试',
      memberCount: 1,
      members: '蔡英俊',
      type: '固定班制',
      scheduleTime: ['周日 休息', '周一 班次A10:08:00-13:00 16:00-23:00', '周二 班次A10:08:00-13:00 16:00-23:00', '周三 班次A10:08:00-13:00 16:00-23:00', '...等7个班次'],
      organization: '得尔夫集',
    },
    {
      id: 1355610257,
      name: '运营测试',
      memberCount: 5,
      members: '樊蓉、梁平平、李、李琴、刘欣欣',
      type: '排班制',
      scheduleTime: ['测试测试:09:00-21:00'],
      organization: '得尔夫集团',
    },
    {
      id: 1366285610,
      name: 'pss考勤组',
      memberCount: 0,
      members: '',
      type: '固定制',
      scheduleTime: ['周日 班次Ss002:10:00-14:00', '周 班Ss002:10:00-14:00', '周二 班次Ss002:10:00-14:00', '周三 班次Ss002:10:00-14:00', '...等7个班次'],
      organization: '得尔夫集团',
    },
    {
      id: 1369051502,
      name: '排班组-未排班-s',
      memberCount: 2,
      members: '李佳、韦小宝',
      type: '排',
      scheduleTime: ['班次C:16:00-19:00', '班次A:06:00-09:00', '班次Bb:11:00-14:00'],
      organization: '得尔夫集团',
    },
    {
      id: 1370885487,
      name: '789',
      memberCount: 0,
      members: '',
      type: '固定班制',
      scheduleTime: ['周日 班次789:14:40-14:50', '周一 班次789:14:40-14:50', '周二 班次789:14:40-14:50', '周三 班次789:14:40-14:50', '...等7个班次'],
      organization: '得尔夫集团',
    },
    {
      id: 1375066465,
      name: '排班组-对班未打卡111',
      memberCount: 1,
      members: '胡咏文',
      type: '排班制',
      scheduleTime: ['班次C:16:00-19:00', '班次A:06:00-09:00', '班次Bb:11:00-14:00'],
      organization: '得尔夫集团',
    },
    {
      id: 1375335146,
      name: '人事',
      memberCount: 2,
      members: '候龙龙、朱莉艳',
      type: '排班制',
      scheduleTime: ['人事测试:08:30-17:30', '友达白班:08:00-20:00', '班次1:16:00-17:00'],
      organization: '得尔集团',
    },
    {
      id: 1386670459,
      name: '试-黄玲玲',
      memberCount: 0,
      members: '',
      type: '排班制',
      scheduleTime: ['0001:23:00-23:57', '789:14:40-14:50', '0904:08:00-17:00', 'A11B:08:00-16:00', '...等5个班次'],
      organization: '得尔夫集团',
    },
    {
      id: 1387985019,
      name: '张艳',
      memberCount: 1,
      members: '张艳',
      type: '固定班制',
      scheduleTime: ['周日 休息', '周一 班次0904:08:00-20:00', '周二 班次0904:08:00-20:00', '周三 班次0904:08:00-20:00', '...等7个班次'],
      organization: '得尔夫集团',
    },
    {
      id: 1389845223,
      name: 'pss测试',
      memberCount: 0,
      members: '',
      type: '固定班制',
      scheduleTime: ['周日 休', '周 班次0001:23:00-23:57', '周二 班次0001:23:00-23:57', '周三 班次pss测试:09:00-11:05', '...等7个班次'],
      organization: '得尔夫集团',
    },
    {
      id: 1397351012,
      name: '测试1',
      memberCount: 0,
      members: '',
      type: '固定班制',
      scheduleTime: ['周日 休', '周一 次0001:12:05-23:57', '周二 班次0001:12:05-23:57', '周�� 班次0001:12:05-23:57', '...等7个班次'],
      organization: '得尔夫集团',
    },
    {
      id: 1403426156,
      name: '佳宇测试考勤组',
      memberCount: 1,
      members: '赵佳宇',
      type: '排班制',
      scheduleTime: ['上午911:09:00-11:00', '下午1418:14:00-18:00', '中午1214:12:00-14:00', '晚上2022:20:00-22:00'],
      organization: '得尔夫集团',
    },
    {
      id: 1421955277,
      name: '测试-晨',
      memberCount: 1,
      members: '苏晓晨',
      type: '排班制',
      scheduleTime: ['B1:09:00-18:00', '0001:12:05-23:57'],
      organization: '得尔夫集团',
    },
  ]);

  // 班次模拟数据 - 改为state以便删除
  const [shifts, setShifts] = useState<Shift[]>([
    { id: 1364255739, name: '友达白班', workTime: '08:00-20:00', organization: '得尔夫集团' },
    { id: 1388540746, name: '11111', workTime: '13:40-18:00', organization: '得尔夫集团' },
    { id: 1100550156, name: '测试班次SC001', workTime: '10:00-18:00', organization: '得尔夫集团' },
    { id: 1100150148, name: '测试班次SC005', workTime: '17:30-22:00', organization: '得尔夫集团' },
    { id: 594805660, name: 'A10', workTime: '08:00-16:50 17:00-23:00', organization: '得尔夫集团' },
    { id: 1462315393, name: '测试班次', workTime: '13:40-13:45', organization: '得尔夫集' },
    { id: 1461751708, name: '晚上2022', workTime: '20:00-22:00', organization: '得尔夫集团' },
    { id: 1458256661, name: '下午1418', workTime: '14:00-18:00', organization: '得尔夫集团' },
    { id: 1458356657, name: '中午1214', workTime: '12:00-14:00', organization: '得尔夫集团' },
    { id: 1377401696, name: '上午911', workTime: '09:00-11:00', organization: '得尔夫集团' },
    { id: 1461751699, name: '正常班次', workTime: '09:00-18:00', organization: '得尔夫集团' },
    { id: 1457836629, name: '前期', workTime: '09:00-18:00', organization: '得尔夫集团' },
    { id: 1333560953, name: '0001', workTime: '12:05-23:57', organization: '得尔夫集团' },
    { id: 1457791331, name: '班次1', workTime: '16:00-17:00', organization: '得尔夫集团' },
    { id: 1425786005, name: '0904', workTime: '08:00-17:00', organization: '得尔夫集团' },
    { id: 1013515268, name: '测试', workTime: '10:00-14:00', organization: '得尔夫集团' },
    { id: 1440315337, name: 'pss测', workTime: '09:00-11:05', organization: '得尔夫集团' },
    { id: 1433672393, name: '测试班次SC0013', workTime: '16:00-23:00', organization: '得尔夫集团' },
    { id: 1350062551, name: '测试班次SC0012', workTime: '21:00-次16:00', organization: '得尔夫集团' },
    { id: 1425566073, name: '0905', workTime: '20:00-次日08:00', organization: '得夫集团' },
  ]);

  const totalRecords = activeTab === 'attendanceGroup' ? attendanceGroups.length : shifts.length;

  // 过滤数据 - 根据搜索关键字
  const filteredAttendanceGroups = attendanceGroups.filter(group => {
    if (!searchKeyword) return true;
    const keyword = searchKeyword.toLowerCase();
    return (
      group.name.toLowerCase().includes(keyword) ||
      group.members.toLowerCase().includes(keyword) ||
      group.type.toLowerCase().includes(keyword) ||
      group.organization.toLowerCase().includes(keyword)
    );
  });

  const filteredShifts = shifts.filter(shift => {
    if (!searchKeyword) return true;
    const keyword = searchKeyword.toLowerCase();
    return (
      shift.name.toLowerCase().includes(keyword) ||
      shift.workTime.toLowerCase().includes(keyword) ||
      shift.organization.toLowerCase().includes(keyword)
    );
  });

  // 根据当标签页选择对应的过滤数据
  const filteredData = activeTab === 'attendanceGroup' ? filteredAttendanceGroups : filteredShifts;
  const filteredTotalRecords = filteredData.length;

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const renderTreeNode = (node: DepartmentNode, level: number = 0) => {
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.id}>
        <div
          className="flex items-center py-2 px-3 cursor-pointer text-sm"
          style={{ paddingLeft: `${level * 20 + 12}px` }}
          onClick={() => hasChildren && toggleNode(node.id)}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="w-4 h-4 mr-1 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 mr-1 text-gray-400" />
            )
          ) : (
            <span className="w-4 h-4 mr-1"></span>
          )}
          <span className="text-black">
            {node.name}（{node.count}）
          </span>
        </div>
        {hasChildren && isExpanded && (
          <div>{node.children!.map((child) => renderTreeNode(child, level + 1))}</div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-[4px] flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>小组织管理</h1>
      </div>

      {/* Tab导航 */}
      <div className="bg-white border-b border-gray-200 flex pr-6 h-[49px] items-center">
        <button
          onClick={() => setActiveTab('attendanceGroup')}
          className={`px-4 h-full text-sm relative flex items-center ${
            activeTab === 'attendanceGroup'
              ? 'text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          小组织考勤组
          {activeTab === 'attendanceGroup' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
          )}
        </button>
        <button
          onClick={() => setActiveTab('shift')}
          className={`px-4 h-full text-sm relative flex items-center ${
            activeTab === 'shift'
              ? 'text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          小组织班次
          {activeTab === 'shift' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
          )}
        </button>
      </div>

      {/* 下方内容区域（侧边栏 + 主内容） */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧侧边栏 - 使用 ExpandableSidebarButton 组件 */}
        <ExpandableSidebarButton
          isExpanded={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          sidebarWidth="219px"
          animationDuration={300}
          expandButtonTop="50px"
          expandButtonLeft="0"
          showDefaultCollapseButton={true}
        >
          {/* 搜索框 */}
          <div className="p-3 flex items-center justify-between gap-3" style={{ backgroundColor: '#F2F2F2', height: '72px', paddingLeft: '11px', paddingRight: '11px' }}>
            {/* 左侧搜索框 */}
            <div className="flex items-center px-3 bg-white rounded border border-gray-300" style={{ width: '177px', height: '32px' }}>
              <Search className="w-4 h-4 text-gray-400 mr-2" />
              <input
                type="text"
                placeholder=""
                className="flex-1 bg-transparent text-gray-700 text-sm outline-none"
              />
            </div>
            
            {/* 右侧收起按钮 */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="bg-white flex items-center justify-center hover:bg-gray-50 transition-colors flex-shrink-0 rounded border border-gray-300 shadow-sm"
              style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
              aria-label="收起侧边栏"
            >
              <ChevronLeft className="w-3 h-3 text-gray-600" />
            </button>
          </div>

          {/* 部门树 */}
          <div className="flex-1 overflow-y-auto bg-white">{renderTreeNode(departmentTree)}</div>
        </ExpandableSidebarButton>

        {/* 右侧主内容区 */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* 可滚动内容区域 */}
          <div className="flex-1 overflow-auto bg-white">
            {/* 操作栏筛选栏区域 - 距Tab栏20px，左右内边距24px */}
            <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '20px' }}>
              {/* 操作栏 - 高度32px */}
              <div className="flex items-center justify-between h-[32px]">
                {/* 左侧按钮 */}
                <div className="flex items-center gap-3">
                  {activeTab === 'attendanceGroup' ? (
                    <button 
                      className="px-4 text-white rounded flex items-center gap-2 h-[32px]" 
                      style={{ backgroundColor: '#0089FF', borderRadius: '5px', fontSize: '14px' }}
                      onClick={onNavigateToAddGroup}
                    >
                      <Plus className="w-4 h-4" />
                      <span>新增考勤组</span>
                    </button>
                  ) : (
                    <>
                      <button 
                        className="px-4 text-white rounded flex items-center gap-2 h-[32px]" 
                        style={{ backgroundColor: '#0089FF', borderRadius: '5px', fontSize: '14px' }}
                        onClick={() => {
                          setEditingShift(null);
                          setIsEditMode(false);
                          setShowAddShiftSidebar(true);
                        }}
                      >
                        <Plus className="w-4 h-4" />
                        <span>新增班次</span>
                      </button>
                      <button 
                        className="px-4 bg-white text-gray-700 rounded hover:bg-gray-50 border border-gray-300 h-[32px]" 
                        style={{ borderRadius: '5px', fontSize: '14px' }}
                        onClick={() => {
                          // 生成CSV内容
                          const headers = ['班次名称', '考勤时间', '适用小组织'];
                          const csvContent = [
                            headers.join(','),
                            ...filteredShifts.map(shift => 
                              [
                                `"${shift.name}"`,
                                `"${shift.workTime}"`,
                                `"${shift.organization}"`
                              ].join(',')
                            )
                          ].join('\n');

                          // 添加BOM以支持中文
                          const BOM = '\uFEFF';
                          const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
                          
                          // 创建下载链接
                          const link = document.createElement('a');
                          const url = URL.createObjectURL(blob);
                          link.setAttribute('href', url);
                          link.setAttribute('download', `班次列表_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.csv`);
                          link.style.visibility = 'hidden';
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                          URL.revokeObjectURL(url);
                        }}
                      >
                        <span>导出班次</span>
                      </button>
                    </>
                  )}
                </div>

                {/* 右侧搜索 */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center px-3 border border-gray-300 rounded h-[32px]" style={{ borderRadius: '5px', width: '240px' }}>
                    <input
                      type="text"
                      placeholder="请输入关键字"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      className="flex-1 outline-none"
                      style={{ fontSize: '14px', color: '#333333' }}
                    />
                    <Search className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* 表格区域 - 距筛选栏13px，左右内边距24px */}
            <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '13px', paddingBottom: '24px' }}>
              {/* 表格 */}
              <div className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead style={{ backgroundColor: '#F8F8F9' }}>
                      {activeTab === 'attendanceGroup' ? (
                        <tr>
                          <th className="px-4 py-3 text-center" style={{ width: '60px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>
                            <input type="checkbox" className="cursor-pointer" style={{ width: '16px', height: '16px', border: '1px solid #CCCCCC', borderRadius: '2px', accentColor: '#0089FF', verticalAlign: 'middle' }} />
                          </th>
                          <th className="px-4 py-3 text-left" style={{ width: '150px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>名称</th>
                          <th className="px-4 py-3 text-center" style={{ width: '80px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>人数</th>
                          <th className="px-4 py-3 text-left" style={{ width: '120px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>考勤组人员</th>
                          <th className="px-4 py-3 text-center" style={{ width: '80px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>类型</th>
                          <th className="px-4 py-3 text-left" style={{ width: '250px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>考勤时间</th>
                          <th className="px-4 py-3 text-left" style={{ width: '130px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>对应小组织</th>
                          <th className="px-4 py-3 text-center" style={{ width: '120px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>操作</th>
                        </tr>
                      ) : (
                        <tr>
                          <th className="px-4 py-3 text-center" style={{ width: '60px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>
                            <input type="checkbox" className="cursor-pointer" style={{ width: '16px', height: '16px', border: '1px solid #CCCCCC', borderRadius: '2px', accentColor: '#0089FF', verticalAlign: 'middle' }} />
                          </th>
                          <th className="px-4 py-3 text-left" style={{ width: '225px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>班次名称</th>
                          <th className="px-4 py-3 text-left" style={{ width: '246px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>考勤时间</th>
                          <th className="px-4 py-3 text-left" style={{ width: '246px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>适用小组织</th>
                          <th className="px-4 py-3 text-center" style={{ width: '166px', fontSize: '14px', color: '#999999', fontWeight: 'normal', verticalAlign: 'middle' }}>操作</th>
                        </tr>
                      )}
                    </thead>
                    <tbody>
                      {activeTab === 'attendanceGroup'
                        ? filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((group) => (
                            <tr key={group.id} className="border-t border-gray-100 hover:bg-gray-50">
                              <td className="px-4 py-3 text-center" style={{ verticalAlign: 'middle' }}>
                                <input type="checkbox" className="cursor-pointer" style={{ width: '16px', height: '16px', border: '1px solid #CCCCCC', borderRadius: '2px', accentColor: '#0089FF', verticalAlign: 'middle' }} />
                              </td>
                              <td className="px-4 py-3 text-left text-sm text-gray-700" style={{ verticalAlign: 'middle' }}>{group.name}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ verticalAlign: 'middle' }}>{group.memberCount}</td>
                              <td className="px-4 py-3 text-left text-sm text-gray-700" style={{ verticalAlign: 'middle' }}>{group.members || '-'}</td>
                              <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ verticalAlign: 'middle' }}>{group.type}</td>
                              <td className="px-4 py-3 text-left text-sm text-gray-700" style={{ verticalAlign: 'middle' }}>
                                {group.scheduleTime.map((time, index) => (
                                  <div key={index}>{time}</div>
                                ))}
                              </td>
                              <td className="px-4 py-3 text-left text-sm text-gray-700" style={{ verticalAlign: 'middle' }}>{group.organization}</td>
                              <td className="px-4 py-3 text-center" style={{ verticalAlign: 'middle' }}>
                                <div className="flex items-center justify-center gap-3">
                                  <button className="text-blue-600 text-sm hover:underline" onClick={() => onNavigateToEditGroup && onNavigateToEditGroup(group)}>编辑</button>
                                  <button className="text-blue-600 text-sm hover:underline" onClick={() => { setIsDeleteModalOpen(true); setGroupToDelete(group); }}>删除</button>
                                </div>
                              </td>
                            </tr>
                          ))
                        : filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((shift) => (
                            <tr key={shift.id} className="border-t border-gray-100 hover:bg-gray-50">
                              <td className="px-4 py-3 text-center" style={{ verticalAlign: 'middle' }}>
                                <input type="checkbox" className="cursor-pointer" style={{ width: '16px', height: '16px', border: '1px solid #CCCCCC', borderRadius: '2px', accentColor: '#0089FF', verticalAlign: 'middle' }} />
                              </td>
                              <td className="px-4 py-3 text-left text-sm text-gray-700" style={{ verticalAlign: 'middle' }}>{shift.name}</td>
                              <td className="px-4 py-3 text-left text-sm text-gray-700" style={{ verticalAlign: 'middle' }}>{shift.workTime}</td>
                              <td className="px-4 py-3 text-left text-sm text-gray-700" style={{ verticalAlign: 'middle' }}>{shift.organization}</td>
                              <td className="px-4 py-3 text-center" style={{ verticalAlign: 'middle' }}>
                                <div className="flex items-center justify-center gap-3">
                                  <button 
                                    className="text-blue-600 text-sm hover:underline"
                                    onClick={() => {
                                      setEditingShift(shift);
                                      setIsEditMode(true);
                                      setShowAddShiftSidebar(true);
                                    }}
                                  >
                                    编辑
                                  </button>
                                  <button className="text-blue-600 text-sm hover:underline" onClick={() => { setIsDeleteModalOpen(true); setGroupToDelete(shift); }}>删除</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>
                </div>

                {/* 分页 */}
                <div className="border-t border-gray-200">
                  <Pagination
                    totalRecords={filteredTotalRecords}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={setPageSize}
                  />
                </div>
              </div>
              
              {/* 底部空白区域 */}
              <div style={{ height: '100px' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* 删除确认弹窗 */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-center" style={{ paddingTop: '225px' }}>
          {/* 遮罩层 */}
          <div 
            className="absolute inset-0 bg-[rgba(140,140,140,0.76)] bg-opacity-45"
            onClick={() => {
              setIsDeleteModalOpen(false);
              setGroupToDelete(null);
            }}
          />
          
          {/* 弹窗内容 */}
          <div className="relative bg-white rounded-lg shadow-xl" style={{ width: '400px', height: 'fit-content' }}>
            {/* 内容区 */}
            <div className="px-8 py-8">
              {/* 警告图标和提示文字 - 在同一行 */}
              <div className="flex items-center gap-3 mb-8">
                <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <div className="text-left text-sm text-gray-700">
                  该{activeTab === 'attendanceGroup' ? '考勤组' : '班次'}下的班组及排班周期将一并删除，是否确认删除该{activeTab === 'attendanceGroup' ? '考勤组' : '班次'}？
                </div>
              </div>

              {/* 底部按钮 - 右对齐 */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setGroupToDelete(null);
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 text-sm"
                >
                  取 消
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    if (groupToDelete) {
                      if (activeTab === 'shift') {
                        // 删除班次
                        setShifts(shifts.filter(s => s.id !== groupToDelete.id));
                        console.log('已删除班次:', groupToDelete);
                      } else if (activeTab === 'attendanceGroup') {
                        // 删除考勤组
                        setAttendanceGroups(attendanceGroups.filter(g => g.id !== groupToDelete.id));
                        console.log('已删除考勤组:', groupToDelete);
                      }
                    }
                    
                    setIsDeleteModalOpen(false);
                    setGroupToDelete(null);
                  }}
                  className="px-6 py-2 text-white rounded text-sm"
                  style={{ 
                    backgroundColor: '#0089FF',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                >
                  确 定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 新增班次侧边栏 */}
      {showAddShiftSidebar && (
        <AddShiftSidebar
          isOpen={showAddShiftSidebar}
          onClose={() => {
            setShowAddShiftSidebar(false);
            setEditingShift(null);
            setIsEditMode(false);
          }}
          onSave={(shiftData) => {
            // TODO: 实现添加班次逻辑
            console.log('新增班次:', shiftData);
            alert(`已添加班次: ${shiftData.shiftName}`);
            setShowAddShiftSidebar(false);
            setEditingShift(null);
            setIsEditMode(false);
          }}
          editingShift={editingShift}
          isEditMode={isEditMode}
        />
      )}
    </div>
  );
}