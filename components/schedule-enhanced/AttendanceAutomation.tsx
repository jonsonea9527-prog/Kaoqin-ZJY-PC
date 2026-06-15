import { useState, useRef, useEffect } from 'react';
import { Info, ChevronDown, Plus, Search, Filter, List, MoreHorizontal, X, Edit2, Copy, Share2, Save, Folder, Trash2, ChevronRight } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { AutomationFlowEditor } from './AutomationFlowEditor';
import type { FlowTemplateData } from './AutomationFlowEditor';
import { DateRangePicker } from './DateRangePicker';
import { CreateErrorMonitorModal } from './CreateErrorMonitorModal';
import { EditErrorMonitorModal } from './EditErrorMonitorModal';
import { ChatPickerModal } from './ChatPickerModal';
import type { MonitorItem } from './EditErrorMonitorModal';
import type { SelectedPerson } from './CreateErrorMonitorModal';
import emptyImg from '/assets/empty-state-box.png';

interface ProcessItem {
  id: number;
  name: string;
  description: string;
  status: 'running' | 'stopped';
  updatedBy: string;
  updatedTime: string;
  group?: string; // 添加分组字段
  isMyCreated?: boolean; // 是否我创建的
}

export function AttendanceAutomation() {
  const [activeTab, setActiveTab] = useState('流程新建');
  const [selectedCategory, setSelectedCategory] = useState('打卡通知');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showNotice1, setShowNotice1] = useState(true);
  const [showNotice2, setShowNotice2] = useState(true);
  const [showFlowEditor, setShowFlowEditor] = useState(false);
  const [activeFlowTemplate, setActiveFlowTemplate] = useState<FlowTemplateData | undefined>(undefined);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [showMoveSubmenu, setShowMoveSubmenu] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareProcessId, setShareProcessId] = useState<number | null>(null);
  const [shareScope, setShareScope] = useState<'ORG' | 'PUBLIC'>('ORG');
  const [editingProcessId, setEditingProcessId] = useState<number | null>(null);
  const [showChatPicker, setShowChatPicker] = useState(false);

  const copyToClipboard = (text: string): boolean => {
    const input = document.createElement('input');
    input.setAttribute('value', text);
    input.style.position = 'fixed';
    input.style.left = '0';
    input.style.top = '0';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.focus();
    input.select();
    input.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(input);
    return ok;
  };
  const [showDeleteProcessConfirm, setShowDeleteProcessConfirm] = useState(false);
  const [deletingProcessId, setDeletingProcessId] = useState<number | null>(null);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [customGroups, setCustomGroups] = useState<string[]>(['佳宇新建分组']);
  
  // 错误监控子tab状态
  const [errorMonitorSubTab, setErrorMonitorSubTab] = useState<'监控列表' | '通知记录'>('监控列表');
  const [showCreateErrorMonitorModal, setShowCreateErrorMonitorModal] = useState(false);
  const [showEditErrorMonitorModal, setShowEditErrorMonitorModal] = useState(false);
  const [editingMonitor, setEditingMonitor] = useState<MonitorItem | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingMonitorId, setDeletingMonitorId] = useState<string | null>(null);
  const [monitorList, setMonitorList] = useState<MonitorItem[]>([
    {
      id: 'monitor-init-1',
      name: '错误监控',
      flowList: ['流程18'],
      notifyPerson: [{ id: 'c3', name: '赵佳宇', type: 'contact' }],
      notifyMessage: '自动化流程执行失败，请及时关注',
      needErrorReason: false,
      noticeFrequency: 60,
      enabled: true,
      updatedTime: '2025-11-18 09:32:50',
    },
  ]);
  const [monitorSearchKeyword, setMonitorSearchKeyword] = useState('');
  const [notifyStartDate, setNotifyStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [notifyEndDate, setNotifyEndDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  // 筛选浮窗状态
  const [showFilterPopover, setShowFilterPopover] = useState(false);
  const [filterLogic, setFilterLogic] = useState<'all' | 'any'>('all');
  const [showFilterLogicDropdown, setShowFilterLogicDropdown] = useState(false);
  const [filterConditions, setFilterConditions] = useState<Array<{
    id: number;
    field: string;
    condition: string;
    value: string;
    showFieldDropdown: boolean;
    showConditionDropdown: boolean;
  }>>([{ id: 1, field: '', condition: '', value: '', showFieldDropdown: false, showConditionDropdown: false }]);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const filterPopoverRef = useRef<HTMLDivElement>(null);
  const nextConditionId = useRef(2);

  // 字段选项
  const fieldOptions = ['流程名称', '状态', '创建者', '更新时间', '分组'];
  // 条件选项（根据字段动态变化）
  const getConditionOptions = (field: string) => {
    switch (field) {
      case '流程名称':
      case '创建者':
      case '分组':
        return ['包含', '等于', '不等于', '为空', '不为空'];
      case '状态':
        return ['等于', '不等于'];
      case '更新时间':
        return ['等于', '早于', '晚于', '介于'];
      default:
        return ['包含', '等于', '不等于', '为空', '不为空'];
    }
  };

  // 生成当前时间字符串
  const getNowTimeStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  };

  // 搜索过滤后的监控列表
  const filteredMonitorList = monitorSearchKeyword.trim()
    ? monitorList.filter(m => m.name.includes(monitorSearchKeyword.trim()))
    : monitorList;

  // 新建监控
  const handleCreateMonitor = (data: { name: string; flowList: string[]; notifyPerson: SelectedPerson[]; notifyMessage: string; needErrorReason: boolean; noticeFrequency: number }) => {
    const newMonitor: MonitorItem = {
      id: `monitor-${Date.now()}`,
      ...data,
      enabled: true,
      updatedTime: getNowTimeStr(),
    };
    setMonitorList(prev => [newMonitor, ...prev]);
    setShowCreateErrorMonitorModal(false);
  };

  // 编辑监控
  const handleEditMonitor = (data: { name: string; flowList: string[]; notifyPerson: SelectedPerson[]; notifyMessage: string; needErrorReason: boolean; noticeFrequency: number }) => {
    if (!editingMonitor) return;
    setMonitorList(prev => prev.map(m => m.id === editingMonitor.id ? { ...m, ...data, updatedTime: getNowTimeStr() } : m));
    setShowEditErrorMonitorModal(false);
    setEditingMonitor(null);
  };

  // 删除监控
  const handleDeleteMonitor = () => {
    if (!deletingMonitorId) return;
    setMonitorList(prev => prev.filter(m => m.id !== deletingMonitorId));
    setShowDeleteConfirm(false);
    setDeletingMonitorId(null);
  };

  // 切换监控启用状态
  const toggleMonitorEnabled = (id: string) => {
    setMonitorList(prev => prev.map(m => m.id === id ? { ...m, enabled: !m.enabled, updatedTime: getNowTimeStr() } : m));
  };

  // 添加筛选条件
  const addFilterCondition = () => {
    setFilterConditions(prev => [
      ...prev,
      { id: nextConditionId.current++, field: '', condition: '', value: '', showFieldDropdown: false, showConditionDropdown: false }
    ]);
  };

  // 删除筛选条件
  const removeFilterCondition = (id: number) => {
    setFilterConditions(prev => {
      if (prev.length <= 1) return prev;
      return prev.filter(c => c.id !== id);
    });
  };

  // 更新筛选条件
  const updateFilterCondition = (id: number, updates: Partial<typeof filterConditions[0]>) => {
    setFilterConditions(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  // 重置筛选条件
  const resetFilterConditions = () => {
    setFilterConditions([{ id: 1, field: '', condition: '', value: '', showFieldDropdown: false, showConditionDropdown: false }]);
    setFilterLogic('all');
    nextConditionId.current = 2;
  };

  // 关闭所有下拉菜单
  const closeAllDropdowns = () => {
    setFilterConditions(prev => prev.map(c => ({ ...c, showFieldDropdown: false, showConditionDropdown: false })));
    setShowFilterLogicDropdown(false);
  };

  // 点击外部关闭筛选浮窗
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        showFilterPopover &&
        filterPopoverRef.current &&
        !filterPopoverRef.current.contains(e.target as Node) &&
        filterBtnRef.current &&
        !filterBtnRef.current.contains(e.target as Node)
      ) {
        setShowFilterPopover(false);
        closeAllDropdowns();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showFilterPopover]);

  // 创建refs用于滚动定位
  const categoryRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // 滚动到指定分类
  const scrollToCategory = (category: string) => {
    setSelectedCategory(category);
    const element = categoryRefs.current[category];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // 流程数据
  const [processes, setProcesses] = useState<ProcessItem[]>([
    { id: 21, name: '流程21', description: '', status: 'stopped', updatedBy: '陈佩星', updatedTime: '9 天前', isMyCreated: false },
    { id: 20, name: '流程20', description: '', status: 'stopped', updatedBy: '赵佳', updatedTime: '18 天前', isMyCreated: false },
    { id: 19, name: '流程18(1)', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '18 天前', isMyCreated: true, group: '佳宇新建分组' },
    { id: 18, name: '流程18', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '18 天前', isMyCreated: true },
    { id: 17, name: '流程17', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '18 天前', isMyCreated: true },
    { id: 16, name: '流程16', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '18 天前', isMyCreated: true },
    { id: 15, name: '流程15', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '18 天前', isMyCreated: true },
    { id: 14, name: '流程14', description: '当数据指标条件满足时，就向AI提问', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '18 天前', isMyCreated: true },
    { id: 13, name: '流程13', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '18 天前', isMyCreated: true },
    { id: 12, name: '流程12', description: '当作弊打卡时，就HTTP 请求', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '18 天前', isMyCreated: true },
    { id: 11, name: '流程11', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '21 天前', isMyCreated: true },
    { id: 9, name: '流程9', description: '当员工打卡时，就机器人发消息到指定用户或群', status: 'running', updatedBy: '赵佳宇', updatedTime: '18 天前', isMyCreated: true, group: '佳宇新建分组' },
    { id: 10, name: '流程10', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '21 天前', isMyCreated: true },
    { id: 8, name: '流程8', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '21 天前', isMyCreated: true },
    { id: 7, name: '流程7', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '21 天前', isMyCreated: true },
    { id: 6, name: '流程6', description: '当员工打卡时，就发送消息到指定用户或群', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '21 天前', isMyCreated: true },
    { id: 5, name: '【打卡通知】外勤打卡1', description: '当员工打卡时，就发送消息到指定用户或群', status: 'running', updatedBy: '赵佳宇', updatedTime: '21 天前', isMyCreated: true },
    { id: 4, name: '流程4', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '21 天前', isMyCreated: true },
    { id: 3, name: '流程3', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '21 天前', isMyCreated: true },
    { id: 2, name: '流程2', description: '', status: 'stopped', updatedBy: '赵佳宇', updatedTime: '21 天前', isMyCreated: true },
    { id: 1, name: '流程1', description: '', status: 'stopped', updatedBy: '孙苑馨', updatedTime: '2 个月前', isMyCreated: false },
    { id: 0, name: '流程', description: '当定时触发，就机器人发消息到指定用户或群', status: 'running', updatedBy: '孙苑馨', updatedTime: '2 个月前', isMyCreated: false }
  ]);

  // 筛选流程数据
  const filteredProcesses = processes.filter((process) => {
    // 搜索关键词筛选
    if (searchKeyword && !process.name.toLowerCase().includes(searchKeyword.toLowerCase())) {
      return false;
    }
    
    // 根据选中的筛选条件
    if (selectedFilter === 'ALL') {
      return true;
    } else if (selectedFilter === 'RUNNING') {
      return process.status === 'running';
    } else if (selectedFilter === 'STOP') {
      return process.status === 'stopped';
    } else if (selectedFilter === 'CREATED') {
      return process.isMyCreated === true;
    } else {
      // 自定义分组筛选
      return process.group === selectedFilter;
    }
  });

  // 计算各个筛选条件的数量
  const filterCounts = {
    all: processes.length,
    running: processes.filter(p => p.status === 'running').length,
    stopped: processes.filter(p => p.status === 'stopped').length,
    created: processes.filter(p => p.isMyCreated === true).length,
  };

  // 计算各个自定义分组的数量
  const getGroupCount = (groupName: string) => {
    return processes.filter(p => p.group === groupName).length;
  };

  const templates = {
    打卡通知: [
      {
        id: 1,
        title: '员工外勤打卡时，通知主管，实时掌握团队动态',
        image: 'https://gw.alicdn.com/imgextra/i3/O1CN014rMGun1ndLmizSYEZ_!!6000000005112-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 2,
        title: '员工打卡后通知主管，及时了解员工出勤',
        image: 'https://gw.alicdn.com/imgextra/i4/O1CN017zrFH61TFj2VorFKB_!!6000000002353-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 3,
        title: '考勤结果发生变更时及时通知部门主管，及时了解考勤情况',
        image: 'https://gw.alicdn.com/imgextra/i2/O1CN01pTtoQu1fPaxodqwFi_!!6000000003999-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      }
    ],
    异常提醒: [
      {
        id: 4,
        title: '严重迟到人数超出上限时及时知HR，帮助HR快速识别考勤异常',
        image: 'https://gw.alicdn.com/imgextra/i4/O1CN0101guWI1oKrPYaoKOq_!!6000000005207-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 5,
        title: '企业出勤率低于下限时，提醒HR，及时整改',
        image: 'https://gw.alicdn.com/imgextra/i3/O1CN01bqMuvA1NAKgIKDLKR_!!6000000001529-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 6,
        title: '员工迟到、早退打卡时通知主管，第��时间发现异常，及时了解沟通',
        image: 'https://gw.alicdn.com/imgextra/i4/O1CN01jQLsMQ1RlfQdpKjTp_!!6000000002152-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 7,
        title: '员工疑似作弊打卡时，推送消息给主管，及时核实情况并跟进处理',
        image: 'https://gw.alicdn.com/imgextra/i2/O1CN01YMcCge28gCAyeVjBQ_!!6000000007961-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 8,
        title: '缺卡人数超出上限时及时通知HR，提醒员工打卡或者补卡，避免考勤结果异常',
        image: 'https://gw.alicdn.com/imgextra/i4/O1CN01M3K6sr1OBXKwZOJvR_!!6000000001667-2-tps-600-338.png',
        badges: ['new', '官方荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 9,
        title: '员工漏打卡，提醒员工打卡或者补卡',
        image: 'https://gw.alicdn.com/imgextra/i3/O1CN01F1Z22n1NiDzRWt8qo_!!6000000001603-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 10,
        title: '当日请假人数超出上限时，提醒HR及时关注，保障企业用工',
        image: 'https://gw.alicdn.com/imgextra/i2/O1CN01GmZspb1bFjykh2nhP_!!6000000003436-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 11,
        title: '迟到人数超出上限时及时通知HR，便于及时干预，减少效率损失',
        image: 'https://gw.alicdn.com/imgextra/i1/O1CN01BJgmDa1C9S9BGo0yR_!!6000000000038-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      },
      {
        id: 12,
        title: '迟到旷工人数超出上限时，自动通知HR',
        image: 'https://gw.alicdn.com/imgextra/i2/O1CN01YnJcAk2214vOYHFE9_!!6000000007059-2-tps-600-338.png',
        badges: ['new', '官推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOBVgERLjG79'
      }
    ],
    合规预警: [
      {
        id: 13,
        title: '日出勤时长超出上限时，提醒HR，并将超出人员及日出勤时长同步到AI表中',
        image: 'https://gw.alicdn.com/imgextra/i2/O1CN01Kwvk8T1EEbq0AKVbL_!!6000000000320-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOxlZeJ2dG79'
      },
      {
        id: 14,
        title: '日加班时长超出上限时，提醒HR，并将超出人员及日加班时长同步到AI表中',
        image: 'https://gw.alicdn.com/imgextra/i2/O1CN01zfHJhh1YXecefO66s_!!6000000003069-2-tps-600-338.png',
        badges: ['new', '官方推荐'],
        docLink: 'https://alidocs.dingtalk.com/i/p/6w0oXWbvL2qz1JkvrwmPyOxlZeJ2dG79'
      }
    ]
  };

  // 模板对应的流程预设数据
  const flowTemplateMap: Record<number, FlowTemplateData> = {
    // 打卡通知 - 第1张卡片：外勤打卡通知
    1: {
      flowName: '【打卡通知】外勤打卡',
      trigger: {
        type: 'employee_punch',
        name: '员工打卡时',
        summary: '员工正常/异常/内勤/外勤打卡时，可提醒指定用户',
        iconType: 'employee_punch',
      },
      action: {
        id: 'send_message',
        title: '发送消息到指定用户或群',
        category: '消息通知',
        icon: '💬',
        bgColor: 'bg-blue-100',
        robotMsgPreset: {
          recipients: [{ id: 'supervisor_1', name: '1. 员工的直属主管' }],
          groups: [],
          title: '{姓名（文本）}外勤打卡通知',
          content: '您好，您团队的员工{姓名（文本）}于{打卡时间}发生了{位置类型（内勤/外勤）}打卡。\n\n请留意打卡真实性，感谢配合。',
        },
      },
    },
    // 打卡通知 - 第2张卡片：打卡后通知主管
    2: {
      flowName: '【打卡通知】员工打卡通知主管',
      trigger: {
        type: 'employee_punch',
        name: '员工打卡时',
        summary: '员工正常/异常打卡时，通知直属主管',
        iconType: 'employee_punch',
      },
      action: {
        id: 'send_message',
        title: '发送消息到指定用户或群',
        category: '消息通知',
        icon: '💬',
        bgColor: 'bg-blue-100',
        robotMsgPreset: {
          recipients: [{ id: 'supervisor_1', name: '1. 员工的直属主管' }],
          groups: [],
          title: '{姓名（文本）}打卡通知',
          content: '您好，您团队的员工{姓名（文本）}于{打卡时间}完成了打卡，打卡结果为{打卡结果}。',
        },
      },
    },
    // 打卡通知 - 第3张卡片：考勤结果变更通知
    3: {
      flowName: '【打卡通知】考勤结果变更通知',
      trigger: {
        type: 'result_modified',
        name: '考勤结果变更时',
        summary: '考勤结果发生变更时，通知部门主管',
        iconType: 'result_modified',
      },
      action: {
        id: 'send_message',
        title: '发送消息到指定用户或群',
        category: '消息通知',
        icon: '💬',
        bgColor: 'bg-blue-100',
        robotMsgPreset: {
          recipients: [{ id: 'supervisor_1', name: '1. 员工的直属主管' }],
          groups: [],
          title: '考勤结果变更通知',
          content: '您好，您团队员工{姓名（文本）}的考勤结果发生了变更，请及时关注。',
        },
      },
    },
  };

  const handleUseTemplate = (templateId: number) => {
    const tpl = flowTemplateMap[templateId];
    if (tpl) {
      setActiveFlowTemplate(tpl);
    } else {
      // 未配置预设的模板，使用空白流程
      setActiveFlowTemplate(undefined);
    }
    setShowFlowEditor(true);
  };

  const toggleProcessStatus = (id: number) => {
    setProcesses(prev => prev.map(p => p.id === id ? { ...p, status: p.status === 'running' ? 'stopped' as const : 'running' as const } : p));
  };

  // 编辑流程
  const handleEditProcess = (process: ProcessItem) => {
    setEditingProcessId(process.id);
    setActiveFlowTemplate(undefined);
    setShowFlowEditor(true);
    setOpenMenuId(null);
  };

  // 复制流程
  const handleCopyProcess = (process: ProcessItem) => {
    // 计算名称序号：查找同名(N)的最大N
    const baseName = process.name.replace(/\(\d+\)$/, '').trim();
    let maxSuffix = 0;
    processes.forEach(p => {
      if (p.name === baseName) maxSuffix = Math.max(maxSuffix, 0);
      const match = p.name.match(new RegExp(`^${baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\((\\d+)\\)$`));
      if (match) maxSuffix = Math.max(maxSuffix, parseInt(match[1]));
    });
    const newName = `${baseName}(${maxSuffix + 1})`;
    const newProcess: ProcessItem = {
      id: Date.now(),
      name: newName,
      description: process.description,
      status: 'stopped',
      updatedBy: '赵佳宇',
      updatedTime: '刚刚',
      isMyCreated: true,
      group: process.group,
    };
    // 插入到原流程后面
    setProcesses(prev => {
      const idx = prev.findIndex(p => p.id === process.id);
      const newList = [...prev];
      newList.splice(idx + 1, 0, newProcess);
      return newList;
    });
    setOpenMenuId(null);
    toast.success('流程已复制');
  };

  // 分享流程
  const handleShareProcess = (processId: number) => {
    setShareProcessId(processId);
    setShareScope('ORG');
    setShowShareModal(true);
    setOpenMenuId(null);
  };

  // 删除流程
  const handleDeleteProcess = (processId: number) => {
    setDeletingProcessId(processId);
    setShowDeleteProcessConfirm(true);
    setOpenMenuId(null);
  };

  const confirmDeleteProcess = () => {
    if (deletingProcessId) {
      setProcesses(prev => prev.filter(p => p.id !== deletingProcessId));
      toast.success('流程已删除');
    }
    setShowDeleteProcessConfirm(false);
    setDeletingProcessId(null);
  };

  // 发布流程回调
  const handlePublishFlow = (flowName: string, description: string) => {
    const isEditing = !!editingProcessId;
    if (editingProcessId) {
      // 编辑现有流程 → 更新
      setProcesses(prev => prev.map(p => p.id === editingProcessId ? { ...p, name: flowName, description, status: 'running', updatedBy: '赵佳宇', updatedTime: '刚刚' } : p));
      setEditingProcessId(null);
    } else {
      // 新建流程
      const newProcess: ProcessItem = {
        id: Date.now(),
        name: flowName,
        description,
        status: 'running',
        updatedBy: '赵佳宇',
        updatedTime: '刚刚',
        isMyCreated: true,
      };
      setProcesses(prev => [newProcess, ...prev]);
    }
    setShowFlowEditor(false);
    setActiveFlowTemplate(undefined);
    setActiveTab('流程管理');
    setTimeout(() => {
      toast.success(isEditing ? '流程已更新并启用' : '发布并启用成功');
    }, 100);
  };

  // 如果显示流程编辑器，则直接渲染编辑器
  if (showFlowEditor) {
    // 编辑已有流程时，构造一个简单模板带入流程名称（不预设触发器）
    const editorTemplate = editingProcessId
      ? (() => {
          const p = processes.find(proc => proc.id === editingProcessId);
          if (p) {
            return { flowName: p.name } as FlowTemplateData;
          }
          return undefined;
        })()
      : activeFlowTemplate;
    return (
      <AutomationFlowEditor
        onBack={() => { setShowFlowEditor(false); setActiveFlowTemplate(undefined); setEditingProcessId(null); }}
        onPublish={handlePublishFlow}
        template={editorTemplate}
      />
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* 顶部标签栏 - 横跨整个页面 */}
      <div className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="flex px-6">
          <button
            className="px-4 py-3 relative transition-colors hover:opacity-80 flex flex-col items-center"
            onClick={() => setActiveTab('流程新建')}
            style={{
              fontSize: '16px',
              color: activeTab === '流程新建' ? '#000000' : 'rgba(23, 26, 29, 0.6)',
              fontWeight: activeTab === '流程新建' ? 'bold' : 'normal'
            }}
          >
            流程新建
            {activeTab === '流程新建' && (
              <div 
                className="absolute bottom-0"
                style={{
                  width: '20px',
                  height: '3px',
                  backgroundColor: '#000000'
                }}
              />
            )}
          </button>
          <button
            className="px-4 py-3 relative transition-colors hover:opacity-80 flex flex-col items-center"
            onClick={() => setActiveTab('流程管理')}
            style={{
              fontSize: '16px',
              color: activeTab === '流程管理' ? '#000000' : 'rgba(23, 26, 29, 0.6)',
              fontWeight: activeTab === '流程管理' ? 'bold' : 'normal'
            }}
          >
            流程管理 {processes.filter(p => p.status === 'running').length}/{processes.length}
            {activeTab === '流程管理' && (
              <div 
                className="absolute bottom-0"
                style={{
                  width: '20px',
                  height: '3px',
                  backgroundColor: '#000000'
                }}
              />
            )}
          </button>
          <button
            className="px-4 py-3 relative transition-colors hover:opacity-80 flex flex-col items-center"
            onClick={() => setActiveTab('错误监控')}
            style={{
              fontSize: '16px',
              color: activeTab === '错误监控' ? '#000000' : 'rgba(23, 26, 29, 0.6)',
              fontWeight: activeTab === '错误监控' ? 'bold' : 'normal'
            }}
          >
            错误监控
            {activeTab === '错误监控' && (
              <div 
                className="absolute bottom-0"
                style={{
                  width: '20px',
                  height: '3px',
                  backgroundColor: '#000000'
                }}
              />
            )}
          </button>
        </div>
      </div>

      {/* 下方内容区域 */}
      {activeTab === '流程新建' && (
        <div className="flex flex-1 overflow-hidden">
          {/* 左侧边栏 */}
          <div className="bg-white border-r border-gray-200 flex flex-col" style={{ width: '200px' }}>
            {/* 创建按钮组 */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex" style={{ width: '168px', height: '32px' }}>
                <button 
                  onClick={() => { setActiveFlowTemplate(undefined); setEditingProcessId(null); setShowFlowEditor(true); }}
                  className="flex-1 flex items-center justify-center gap-2 text-white hover:opacity-90 transition-opacity" 
                  style={{ backgroundColor: '#007FFF', borderRadius: '5px 0 0 5px', fontSize: '14px' }}
                >
                  <span className="text-lg">+</span>
                  <span>从空白新建</span>
                </button>
                <button 
                  className="flex items-center justify-center text-white hover:opacity-90 transition-opacity" 
                  style={{ backgroundColor: '#007FFF', borderRadius: '0 5px 5px 0', width: '32px' }}
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 菜单列表 */}
            <div className="flex-1 overflow-y-auto flex flex-col">
              <div className="p-4 flex-1">
                <div className="mb-3 text-sm text-gray-900" style={{ paddingLeft: '2em' }}>我的模板</div>
                <div className="mb-3 text-sm text-gray-900" style={{ paddingLeft: '2em' }}>组织模板</div>
                
                <div className="mb-2 text-sm text-gray-500">从模板新建</div>
                
                <div 
                  className={`py-2 mb-1 cursor-pointer transition-colors text-sm ${selectedCategory === '打卡通知' ? 'bg-blue-50 text-blue-600' : 'text-gray-900 hover:bg-gray-50'}`}
                  style={{ borderRadius: '5px', paddingLeft: '2em', paddingRight: '0.75rem' }}
                  onClick={() => scrollToCategory('打卡通知')}
                >
                  打卡通知
                </div>
                <div 
                  className={`py-2 mb-1 cursor-pointer transition-colors text-sm ${selectedCategory === '异常提醒' ? 'bg-blue-50 text-blue-600' : 'text-gray-900 hover:bg-gray-50'}`}
                  style={{ borderRadius: '5px', paddingLeft: '2em', paddingRight: '0.75rem' }}
                  onClick={() => scrollToCategory('异常提醒')}
                >
                  异常提醒
                </div>
                <div 
                  className={`py-2 mb-1 cursor-pointer transition-colors text-sm ${selectedCategory === '合规预警' ? 'bg-blue-50 text-blue-600' : 'text-gray-900 hover:bg-gray-50'}`}
                  style={{ borderRadius: '5px', paddingLeft: '2em', paddingRight: '0.75rem' }}
                  onClick={() => scrollToCategory('合规预警')}
                >
                  合规预警
                </div>
              </div>

              {/* 底部反馈区 */}
              <div className="p-4 bg-gray-50 m-4" style={{ borderRadius: '5px' }}>
                <div className="text-xs text-gray-700 mb-2">想要更多能力？</div>
                <a href="https://alidocs.dingtalk.com/notable/share/form/v01oJGq76BaadjAnAKe_md4xhXs_TfogYRD" target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">
                  提交反馈
                </a>
              </div>
            </div>
          </div>

          {/* 右侧内容区 */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* 内容区域 */}
            <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
              {/* 打卡通知分类 */}
              <div ref={(el) => (categoryRefs.current['打卡通知'] = el)}>
                <h2 className="mb-4" style={{ fontSize: '16px', color: 'rgba(23, 26, 29, 0.6)' }}>打卡通知</h2>
                <div className="grid gap-4 mb-8" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 310px))' }}>
                  {templates.打卡通知.map((template) => (
                    <div key={template.id} className="group bg-white border border-gray-200 overflow-hidden hover:shadow-md transition-shadow" style={{ borderRadius: '5px' }}>
                      {/* 模板图片 */}
                      <div className="w-full bg-gray-100" style={{ height: '154px' }}>
                        <img src={template.image} alt={template.title} className="w-full h-full object-cover" />
                      </div>

                      {/* 模板内容 - 固定高度 */}
                      <div className="p-4" style={{ height: '108px' }}>
                        <div className="text-sm text-gray-700 mb-3" style={{ height: '44px', overflow: 'hidden' }}>
                          {template.title}
                          <a href={template.docLink} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline ml-1">
                            查看文档
                          </a>
                        </div>

                        {/* 标签和按钮区域 - 固定高度 */}
                        <div style={{ height: '32px' }} className="relative">
                          {/* 标签 - 默认显示，悬浮时隐藏 */}
                          <div className="absolute inset-0 flex gap-2 opacity-100 group-hover:opacity-0 transition-opacity">
                            {template.badges.map((badge, index) => (
                              <span 
                                key={index} 
                                className="px-2 bg-white text-blue-600 border border-gray-300" 
                                style={{ 
                                  borderRadius: '10px', 
                                  height: '18px', 
                                  fontSize: '12px',
                                  display: 'flex',
                                  alignItems: 'center'
                                }}
                              >
                                {badge}
                              </span>
                            ))}
                          </div>

                          {/* 操作按钮 - 默认隐藏，悬浮时显示 */}
                          <div className="absolute inset-0 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="flex-1 px-3 py-1 border border-gray-300 text-gray-700 text-sm hover:border-gray-400 hover:bg-gray-50 transition-colors" style={{ borderRadius: '5px' }}>
                              我要咨询
                            </button>
                            <button 
                              className="flex-1 px-3 py-1 bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors" 
                              style={{ borderRadius: '5px' }}
                              onClick={() => handleUseTemplate(template.id)}
                            >
                              立即使用
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 异常提醒分类 */}
              <div ref={(el) => (categoryRefs.current['异常提醒'] = el)}>
                <h2 className="mb-4" style={{ fontSize: '16px', color: 'rgba(23, 26, 29, 0.6)' }}>异常提醒</h2>
                <div className="grid gap-4 mb-8" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 310px))' }}>
                  {templates.异常提醒.map((template) => (
                    <div key={template.id} className="group bg-white border border-gray-200 overflow-hidden hover:shadow-md transition-shadow" style={{ borderRadius: '5px' }}>
                      {/* 模板图片 */}
                      <div className="w-full bg-gray-100" style={{ height: '154px' }}>
                        <img src={template.image} alt={template.title} className="w-full h-full object-cover" />
                      </div>

                      {/* 模板内容 - 固定高度 */}
                      <div className="p-4" style={{ height: '108px' }}>
                        <div className="text-sm text-gray-700 mb-3" style={{ height: '44px', overflow: 'hidden' }}>
                          {template.title}
                          <a href={template.docLink} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline ml-1">
                            查看文档
                          </a>
                        </div>

                        {/* 标签和按钮区域 - 固定高度 */}
                        <div style={{ height: '32px' }} className="relative">
                          {/* 标签 - 默认显示，悬浮时隐藏 */}
                          <div className="absolute inset-0 flex gap-2 opacity-100 group-hover:opacity-0 transition-opacity">
                            {template.badges.map((badge, index) => (
                              <span 
                                key={index} 
                                className="px-2 bg-white text-blue-600 border border-gray-300" 
                                style={{ 
                                  borderRadius: '10px', 
                                  height: '18px', 
                                  fontSize: '12px',
                                  display: 'flex',
                                  alignItems: 'center'
                                }}
                              >
                                {badge}
                              </span>
                            ))}
                          </div>

                          {/* 操作按钮 - 默认隐藏，悬浮时显示 */}
                          <div className="absolute inset-0 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="flex-1 px-3 py-1 border border-gray-300 text-gray-700 text-sm hover:border-gray-400 hover:bg-gray-50 transition-colors" style={{ borderRadius: '5px' }}>
                              我要咨询
                            </button>
                            <button 
                              className="flex-1 px-3 py-1 bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors" 
                              style={{ borderRadius: '5px' }}
                              onClick={() => handleUseTemplate(template.id)}
                            >
                              立即使用
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 合规预警分类 */}
              <div ref={(el) => (categoryRefs.current['合规预警'] = el)}>
                <h2 className="mb-4" style={{ fontSize: '16px', color: 'rgba(23, 26, 29, 0.6)' }}>合规预警</h2>
                <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 310px))' }}>
                  {templates.合规预警.map((template) => (
                    <div key={template.id} className="group bg-white border border-gray-200 overflow-hidden hover:shadow-md transition-shadow" style={{ borderRadius: '5px' }}>
                      {/* 模板图片 */}
                      <div className="w-full bg-gray-100" style={{ height: '154px' }}>
                        <img src={template.image} alt={template.title} className="w-full h-full object-cover" />
                      </div>

                      {/* 模板内容 - 固定高度 */}
                      <div className="p-4" style={{ height: '108px' }}>
                        <div className="text-sm text-gray-700 mb-3" style={{ height: '44px', overflow: 'hidden' }}>
                          {template.title}
                          <a href={template.docLink} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline ml-1">
                            查看文档
                          </a>
                        </div>

                        {/* 标签和按钮区域 - 固定高度 */}
                        <div style={{ height: '32px' }} className="relative">
                          {/* 标签 - 默认显示，悬浮时隐藏 */}
                          <div className="absolute inset-0 flex gap-2 opacity-100 group-hover:opacity-0 transition-opacity">
                            {template.badges.map((badge, index) => (
                              <span 
                                key={index} 
                                className="px-2 bg-white text-blue-600 border border-gray-300" 
                                style={{ 
                                  borderRadius: '10px', 
                                  height: '18px', 
                                  fontSize: '12px',
                                  display: 'flex',
                                  alignItems: 'center'
                                }}
                              >
                                {badge}
                              </span>
                            ))}
                          </div>

                          {/* 操作按钮 - 默认隐藏，悬浮时显示 */}
                          <div className="absolute inset-0 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="flex-1 px-3 py-1 border border-gray-300 text-gray-700 text-sm hover:border-gray-400 hover:bg-gray-50 transition-colors" style={{ borderRadius: '5px' }}>
                              我要咨询
                            </button>
                            <button 
                              className="flex-1 px-3 py-1 bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors" 
                              style={{ borderRadius: '5px' }}
                              onClick={() => handleUseTemplate(template.id)}
                            >
                              立即使用
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === '流程管理' && (
        <div className="flex flex-1 overflow-hidden">
          {/* 左侧边栏 */}
          <div className="bg-white border-r border-gray-200 flex flex-col" style={{ width: '200px', padding: '24px 16px' }}>
            {/* 新建按钮 */}
            <div className="border-b border-gray-200" style={{ paddingBottom: '24px' }}>
              <button className="flex items-center justify-center gap-2 text-white hover:opacity-90 transition-opacity" style={{ width: '167px', height: '36px', backgroundColor: '#0089FF', borderRadius: '5px' }}>
                <Plus className="w-4 h-4" />
                <span>流程新建</span>
              </button>
            </div>

            {/* 筛选菜单 */}
            <div className="flex-1 overflow-y-auto">
              <div style={{ paddingTop: '24px' }}>
                <div 
                  className={`flex items-center gap-2 px-3 py-2 mb-1 cursor-pointer rounded ${selectedFilter === 'ALL' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setSelectedFilter('ALL')}
                >
                  <List className="w-4 h-4" />
                  <span className="flex-1 text-sm">全部流程</span>
                  <span className="text-sm text-gray-500">{filterCounts.all}</span>
                </div>
                
                <div 
                  className={`flex items-center gap-2 px-3 py-2 mb-1 cursor-pointer rounded ${selectedFilter === 'RUNNING' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setSelectedFilter('RUNNING')}
                >
                  <div className="w-4 h-4 flex items-center justify-center">
                    <svg className="w-3 h-3" viewBox="0 0 1024 1024" fill="currentColor">
                      <path d="M507.456 64C262.528 64 64 262.752 64 507.904c0 245.12 198.528 443.872 443.456 443.872 244.896 0 443.456-198.752 443.456-443.872C950.912 262.752 752.352 64 507.456 64z m0 843.408c-220.432 0-399.136-178.88-399.136-399.504C108.32 287.2 287.04 108.368 507.456 108.368c220.432 0 399.136 178.88 399.136 399.536 0 220.624-178.704 399.504-399.136 399.504z m201.28-430.96C639.76 429.44 514.656 359.072 443.36 315.52c-29.232-18.496-53.776-11.088-56.144 21.504-1.728 87.248 0 255.52 0 344.32 1.44 33.04 30.592 37.408 55.92 24.08L708.16 544.736c-0.496-0.272 54.272-30.464 0.592-68.288z" />
                    </svg>
                  </div>
                  <span className="flex-1 text-sm">运行中</span>
                  <span className="text-sm text-gray-500">{filterCounts.running}</span>
                </div>
                
                <div 
                  className={`flex items-center gap-2 px-3 py-2 mb-1 cursor-pointer rounded ${selectedFilter === 'STOP' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setSelectedFilter('STOP')}
                >
                  <div className="w-4 h-4 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full border-2 border-current relative">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-0.5 bg-current transform rotate-45"></div>
                      </div>
                    </div>
                  </div>
                  <span className="flex-1 text-sm">未启用</span>
                  <span className="text-sm text-gray-500">{filterCounts.stopped}</span>
                </div>
                
                <div 
                  className={`flex items-center gap-2 px-3 py-2 mb-4 cursor-pointer rounded ${selectedFilter === 'CREATED' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setSelectedFilter('CREATED')}
                >
                  <Plus className="w-4 h-4" />
                  <span className="flex-1 text-sm">我创建的</span>
                  <span className="text-sm text-gray-500">{filterCounts.created}</span>
                </div>

                <div className="text-sm text-gray-600 mb-2">自定义分组</div>
                
                {customGroups.map((group) => (
                  <div 
                    key={group} 
                    className={`flex items-center gap-2 px-3 py-2 mb-3 cursor-pointer rounded ${selectedFilter === group ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                    onClick={() => setSelectedFilter(group)}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
                      <path d="M3 2h10a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" opacity="0.3"/>
                      <path d="M3 2h10a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1zm0 1v10h10V3H3z"/>
                    </svg>
                    <span className="flex-1 text-sm truncate">{group}</span>
                    <span className="text-sm text-gray-500">{getGroupCount(group)}</span>
                  </div>
                ))}

                <button 
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 border rounded text-sm hover:bg-blue-50"
                  style={{ borderColor: '#0089FF', color: '#0089FF', backgroundColor: '#fff' }}
                  onClick={() => setShowCreateGroupModal(true)}
                >
                  <Plus className="w-4 h-4" />
                  <span>新建分组</span>
                </button>
              </div>
            </div>

            {/* 底部进度条区域 */}
            <div className="p-4 border-t border-gray-200">
              <div className="text-xs text-gray-600 mb-2">本月连接流节点可执行量</div>
              <div className="mb-3">
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '0%' }}></div>
                </div>
                <div className="text-xs text-gray-600">
                  <span className="text-blue-600">0</span>/10000
                </div>
              </div>
              <button className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50">
                立即增购
              </button>
            </div>
          </div>

          {/* 右侧内容区 */}
          <div className="flex-1 flex flex-col overflow-hidden" style={{ backgroundColor: '#F2F2F6' }}>
            {/* 搜索和筛选区 */}
            <div className="relative px-6 py-4 flex items-center gap-3" style={{ backgroundColor: '#F2F2F6' }}>
              <div className="flex items-center gap-2 px-3 bg-white" style={{ width: '240px', height: '28px', borderRadius: '5px' }}>
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索流程名称"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="flex-1 outline-none text-sm bg-transparent"
                />
              </div>
              <div className="relative">
                <button
                  ref={filterBtnRef}
                  className={`flex items-center justify-center gap-2 text-sm bg-white hover:bg-gray-50 ${showFilterPopover ? 'text-[#0089FF]' : 'text-gray-700'}`}
                  style={{ width: '75px', height: '28px', borderRadius: '5px' }}
                  onClick={() => {
                    setShowFilterPopover(!showFilterPopover);
                    if (showFilterPopover) closeAllDropdowns();
                  }}
                >
                  <Filter className="w-4 h-4" />
                  筛选
                </button>

                {/* 筛选条件浮窗 */}
                {showFilterPopover && (
                  <div
                    ref={filterPopoverRef}
                    className="absolute left-0 top-full mt-1 bg-white z-30"
                    style={{
                      width: '484px',
                      borderRadius: '8px',
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
                      border: '1px solid #E5E6EB'
                    }}
                  >
                    {/* 头部：标题 + 逻辑选择器 */}
                    <div className="flex items-center justify-between" style={{ padding: '16px 16px 12px 16px' }}>
                      <span style={{ fontSize: '14px', color: '#1D2129', fontWeight: 500 }}>设置筛选条件</span>
                      {/* 逻辑下拉选择器 */}
                      <div className="relative">
                        <button
                          className="flex items-center gap-1 border border-gray-200 bg-white hover:bg-gray-50"
                          style={{
                            height: '28px',
                            padding: '0 8px',
                            borderRadius: '4px',
                            fontSize: '13px',
                            color: '#1D2129',
                            minWidth: '110px',
                            justifyContent: 'space-between'
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowFilterLogicDropdown(!showFilterLogicDropdown);
                          }}
                        >
                          <span>{filterLogic === 'all' ? '满足所有条件' : '满足任一条件'}</span>
                          <svg width="12" height="12" viewBox="0 0 1024 1024" fill="#86909C">
                            <path d="M899.093 294.165a42.667 42.667 0 014.139 57.515l-2.41 2.773-347.009 367.574a64 64 0 01-90.453 2.624l-2.603-2.582-347.306-367.573a42.667 42.667 0 0159.392-61.184l2.645 2.56 331.797 351.147 331.478-351.147a42.667 42.667 0 0157.536-4.139l2.773 2.432z" />
                          </svg>
                        </button>
                        {showFilterLogicDropdown && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowFilterLogicDropdown(false)} />
                            <div
                              className="absolute right-0 top-full mt-1 bg-white z-50"
                              style={{
                                borderRadius: '4px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                                border: '1px solid #E5E6EB',
                                minWidth: '110px',
                                overflow: 'hidden'
                              }}
                            >
                              <div
                                className="px-3 py-2 text-sm cursor-pointer hover:bg-gray-50"
                                style={{ color: filterLogic === 'all' ? '#0089FF' : '#1D2129' }}
                                onClick={() => { setFilterLogic('all'); setShowFilterLogicDropdown(false); }}
                              >
                                满足所有条件
                              </div>
                              <div
                                className="px-3 py-2 text-sm cursor-pointer hover:bg-gray-50"
                                style={{ color: filterLogic === 'any' ? '#0089FF' : '#1D2129' }}
                                onClick={() => { setFilterLogic('any'); setShowFilterLogicDropdown(false); }}
                              >
                                满足任一条件
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* 条件列表 */}
                    <div style={{ padding: '0 16px' }}>
                      {filterConditions.map((cond) => (
                        <div key={cond.id} className="flex items-center gap-2" style={{ marginBottom: '8px' }}>
                          {/* 字段选择器 */}
                          <div className="relative" style={{ flex: '0 0 120px' }}>
                            <button
                              className="flex items-center justify-between w-full border border-gray-200 bg-white hover:border-gray-300"
                              style={{
                                height: '32px',
                                padding: '0 8px',
                                borderRadius: '4px',
                                fontSize: '13px',
                                color: cond.field ? '#1D2129' : '#C9CDD4'
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setFilterConditions(prev => prev.map(c => ({
                                  ...c,
                                  showFieldDropdown: c.id === cond.id ? !c.showFieldDropdown : false,
                                  showConditionDropdown: false
                                })));
                                setShowFilterLogicDropdown(false);
                              }}
                            >
                              <span className="truncate">{cond.field || '请选择字段'}</span>
                              <svg width="12" height="12" viewBox="0 0 1024 1024" fill="#86909C" className="flex-shrink-0">
                                <path d="M899.093 294.165a42.667 42.667 0 014.139 57.515l-2.41 2.773-347.009 367.574a64 64 0 01-90.453 2.624l-2.603-2.582-347.306-367.573a42.667 42.667 0 0159.392-61.184l2.645 2.56 331.797 351.147 331.478-351.147a42.667 42.667 0 0157.536-4.139l2.773 2.432z" />
                              </svg>
                            </button>
                            {cond.showFieldDropdown && (
                              <>
                                <div className="fixed inset-0 z-40" onClick={() => updateFilterCondition(cond.id, { showFieldDropdown: false })} />
                                <div
                                  className="absolute left-0 top-full mt-1 bg-white z-50"
                                  style={{
                                    borderRadius: '4px',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                                    border: '1px solid #E5E6EB',
                                    minWidth: '120px',
                                    overflow: 'hidden'
                                  }}
                                >
                                  {fieldOptions.map(option => (
                                    <div
                                      key={option}
                                      className="px-3 py-2 text-sm cursor-pointer hover:bg-gray-50"
                                      style={{ color: cond.field === option ? '#0089FF' : '#1D2129' }}
                                      onClick={() => {
                                        updateFilterCondition(cond.id, {
                                          field: option,
                                          condition: '',
                                          value: '',
                                          showFieldDropdown: false
                                        });
                                      }}
                                    >
                                      {option}
                                    </div>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>

                          {/* 条件选择器 */}
                          <div className="relative" style={{ flex: '0 0 100px' }}>
                            <button
                              className="flex items-center justify-between w-full border border-gray-200 bg-white hover:border-gray-300"
                              style={{
                                height: '32px',
                                padding: '0 8px',
                                borderRadius: '4px',
                                fontSize: '13px',
                                color: cond.condition ? '#1D2129' : '#C9CDD4'
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setFilterConditions(prev => prev.map(c => ({
                                  ...c,
                                  showConditionDropdown: c.id === cond.id ? !c.showConditionDropdown : false,
                                  showFieldDropdown: false
                                })));
                                setShowFilterLogicDropdown(false);
                              }}
                            >
                              <span className="truncate">{cond.condition || '请选择条件'}</span>
                              <svg width="12" height="12" viewBox="0 0 1024 1024" fill="#86909C" className="flex-shrink-0">
                                <path d="M899.093 294.165a42.667 42.667 0 014.139 57.515l-2.41 2.773-347.009 367.574a64 64 0 01-90.453 2.624l-2.603-2.582-347.306-367.573a42.667 42.667 0 0159.392-61.184l2.645 2.56 331.797 351.147 331.478-351.147a42.667 42.667 0 0157.536-4.139l2.773 2.432z" />
                              </svg>
                            </button>
                            {cond.showConditionDropdown && (
                              <>
                                <div className="fixed inset-0 z-40" onClick={() => updateFilterCondition(cond.id, { showConditionDropdown: false })} />
                                <div
                                  className="absolute left-0 top-full mt-1 bg-white z-50"
                                  style={{
                                    borderRadius: '4px',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                                    border: '1px solid #E5E6EB',
                                    minWidth: '100px',
                                    overflow: 'hidden'
                                  }}
                                >
                                  {getConditionOptions(cond.field).map(option => (
                                    <div
                                      key={option}
                                      className="px-3 py-2 text-sm cursor-pointer hover:bg-gray-50"
                                      style={{ color: cond.condition === option ? '#0089FF' : '#1D2129' }}
                                      onClick={() => {
                                        updateFilterCondition(cond.id, { condition: option, showConditionDropdown: false });
                                      }}
                                    >
                                      {option}
                                    </div>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>

                          {/* 值输入框 */}
                          <div style={{ flex: 1 }}>
                            <input
                              type="text"
                              placeholder="请输入"
                              value={cond.value}
                              onChange={(e) => updateFilterCondition(cond.id, { value: e.target.value })}
                              className="w-full border border-gray-200 bg-white outline-none focus:border-[#0089FF]"
                              style={{
                                height: '32px',
                                padding: '0 8px',
                                borderRadius: '4px',
                                fontSize: '13px',
                                color: '#1D2129'
                              }}
                            />
                          </div>

                          {/* 删除按钮（多��条件时显示） */}
                          {filterConditions.length > 1 && (
                            <button
                              className="flex-shrink-0 flex items-center justify-center text-gray-400 hover:text-gray-600"
                              style={{ width: '20px', height: '20px' }}
                              onClick={() => removeFilterCondition(cond.id)}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* 添加条件 + 底部按钮 */}
                    <div style={{ padding: '4px 16px 16px 16px' }}>
                      {/* 添加条件 */}
                      <div
                        className="flex items-center gap-1 cursor-pointer"
                        style={{ color: '#0089FF', fontSize: '13px', marginBottom: '12px' }}
                        onClick={addFilterCondition}
                      >
                        <svg width="14" height="14" viewBox="0 0 1024 1024" fill="currentColor">
                          <path d="M512 106.667a42.667 42.667 0 0142.56 39.466l.107 3.2v320h320a42.667 42.667 0 013.2 85.227l-3.2.107h-320v320a42.667 42.667 0 01-85.227 3.2l-.107-3.2v-320h-320a42.667 42.667 0 01-3.2-85.227l3.2-.107h320v-320A42.667 42.667 0 01512 106.667z" />
                        </svg>
                        <span>添加条件</span>
                      </div>

                      {/* 底部操作按钮 */}
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="px-4 text-sm text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"
                          style={{ height: '32px', borderRadius: '5px' }}
                          onClick={resetFilterConditions}
                        >
                          重置
                        </button>
                        <button
                          className="px-4 text-sm text-white hover:opacity-90"
                          style={{ height: '32px', borderRadius: '5px', backgroundColor: '#0089FF' }}
                          onClick={() => {
                            console.log('执行筛选', { filterLogic, filterConditions });
                            setShowFilterPopover(false);
                            closeAllDropdowns();
                          }}
                        >
                          筛选
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <button className="flex items-center justify-center gap-2 text-sm text-gray-700 bg-white hover:bg-gray-50" style={{ width: '75px', height: '28px', borderRadius: '5px' }}>
                <List className="w-4 h-4" />
                排序
              </button>
            </div>

            {/* 流程��表 */}
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <div className="space-y-3">
                {filteredProcesses.map((process) => (
                  <div 
                    key={process.id} 
                    className="bg-white border border-gray-200 p-4 hover:shadow-sm transition-shadow relative" 
                    style={{ 
                      borderRadius: '5px',
                      height: process.status === 'running' && process.description ? '104px' : '80px'
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2" style={{ marginBottom: '6px' }}>
                          <span className="text-gray-900 font-bold" style={{ fontSize: '14px' }}>{process.name}</span>
                        </div>
                        {process.status === 'running' && process.description && (
                          <p className="text-xs" style={{ color: 'rgba(23, 26, 29, 0.6)', fontSize: '12px', marginBottom: '6px' }}>
                            {process.description}
                          </p>
                        )}
                        <div className="text-xs text-gray-400">
                          {process.updatedBy}更新于{process.updatedTime}
                        </div>
                      </div>
                      
                      {/* 右侧按钮组 */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {/* 开关按钮 */}
                        <button 
                          onClick={() => toggleProcessStatus(process.id)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            process.status === 'running' ? 'bg-blue-600' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              process.status === 'running' ? 'translate-x-5' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                        
                        {/* 更多按钮 */}
                        <div className="relative">
                          <button 
                            className="text-gray-400 hover:text-gray-600 p-1"
                            onClick={() => setOpenMenuId(openMenuId === process.id ? null : process.id)}
                          >
                            <MoreHorizontal className="w-5 h-5" />
                          </button>
                          
                          {/* 下拉菜单 */}
                          {openMenuId === process.id && (
                            <>
                              {/* 遮罩层 */}
                              <div 
                                className="fixed inset-0 z-10" 
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setShowMoveSubmenu(false);
                                }}
                              />
                              
                              {/* 菜单内容 */}
                              <div 
                                className="absolute right-0 top-8 z-20 bg-white shadow-lg border border-gray-200"
                                style={{ 
                                  borderRadius: '8px',
                                  width: '160px'
                                }}
                              >
                                <div className="py-2">
                                  <button 
                                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                    onClick={() => handleEditProcess(process)}
                                  >
                                    <Edit2 className="w-4 h-4" />
                                    编辑
                                  </button>
                                  
                                  <button 
                                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                    onClick={() => handleCopyProcess(process)}
                                  >
                                    <Copy className="w-4 h-4" />
                                    复制
                                  </button>
                                  
                                  <button 
                                    className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 ${
                                      process.status === 'stopped' 
                                        ? 'text-gray-400 cursor-not-allowed' 
                                        : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                    onClick={() => {
                                      if (process.status === 'running') {
                                        handleShareProcess(process.id);
                                      }
                                    }}
                                    disabled={process.status === 'stopped'}
                                  >
                                    <Share2 className="w-4 h-4" />
                                    分享流程
                                  </button>
                                  
                                  <button 
                                    className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 ${
                                      process.status === 'stopped' 
                                        ? 'text-gray-400 cursor-not-allowed' 
                                        : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                    onClick={() => {
                                      if (process.status === 'running') {
                                        console.log('保存为模板');
                                        setOpenMenuId(null);
                                      }
                                    }}
                                    disabled={process.status === 'stopped'}
                                  >
                                    <Save className="w-4 h-4" />
                                    保存为模板
                                  </button>
                                  
                                  {/* 移动到分组 - 带子菜单 */}
                                  <div 
                                    className="relative"
                                    onMouseEnter={() => setShowMoveSubmenu(true)}
                                    onMouseLeave={() => setShowMoveSubmenu(false)}
                                  >
                                    <button 
                                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between"
                                    >
                                      <div className="flex items-center gap-2">
                                        <Folder className="w-4 h-4" />
                                        移动到分组
                                      </div>
                                      <ChevronRight className="w-4 h-4" />
                                    </button>
                                    
                                    {/* 子菜单 */}
                                    {showMoveSubmenu && (
                                      <div 
                                        className="absolute left-full top-0 ml-1 bg-white shadow-lg border border-gray-200 z-30"
                                        style={{ 
                                          borderRadius: '8px',
                                          width: '160px'
                                        }}
                                      >
                                        <div className="py-2">
                                          <button 
                                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                            onClick={() => {
                                              console.log('移动到：佳宇新建分组');
                                              setOpenMenuId(null);
                                              setShowMoveSubmenu(false);
                                            }}
                                          >
                                            佳宇新建分组
                                          </button>
                                          
                                          <button 
                                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            onClick={() => {
                                              console.log('新建分组');
                                              setOpenMenuId(null);
                                              setShowMoveSubmenu(false);
                                            }}
                                          >
                                            <Plus className="w-4 h-4" />
                                            新建分组
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  
                                  <button 
                                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-50 flex items-center gap-2"
                                    onClick={() => handleDeleteProcess(process.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    删除
                                  </button>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === '错误监控' && (
        <div className="flex flex-col h-full bg-white" style={{ padding: '16px 24px' }}>
          {/* 按钮���换区 */}
          <div>
            <div className="flex gap-3">
              <button
                className="px-4 py-2 rounded text-sm transition-colors"
                style={{
                  backgroundColor: errorMonitorSubTab === '监控列表' ? 'rgb(224,239,255)' : '#FFFFFF',
                  color: errorMonitorSubTab === '监控列表' ? 'rgb(0,127,255)' : '#4E5969',
                  border: errorMonitorSubTab === '监控列表' ? 'none' : '1px solid #E5E6EB',
                }}
                onClick={() => setErrorMonitorSubTab('监控列表')}
              >
                监控列表({monitorList.length})
              </button>
              <button
                className="px-4 py-2 rounded text-sm transition-colors"
                style={{
                  backgroundColor: errorMonitorSubTab === '通知记录' ? 'rgb(224,239,255)' : '#FFFFFF',
                  color: errorMonitorSubTab === '通知记录' ? 'rgb(0,127,255)' : '#4E5969',
                  border: errorMonitorSubTab === '通知记录' ? 'none' : '1px solid #E5E6EB',
                }}
                onClick={() => setErrorMonitorSubTab('通知记录')}
              >
                通知记录
              </button>
            </div>
          </div>

          {/* ========== 监控列表 子Tab ========== */}
          {errorMonitorSubTab === '监控列表' && (
            <>
              {/* 操作 */}
              <div className="flex items-center justify-between gap-4" style={{ marginTop: '12px' }}>
                <button
                  className="px-4 text-white rounded text-sm"
                  style={{ height: '32px', borderRadius: '5px', backgroundColor: '#0089FF' }}
                  onClick={() => setShowCreateErrorMonitorModal(true)}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0075EB')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#0089FF')}
                >
                  新建错误监控
                </button>
                <div className="flex items-center border border-gray-300 rounded overflow-hidden bg-white" style={{ width: '300px' }}>
                  <input
                    type="text"
                    placeholder="搜索监控名称"
                    value={monitorSearchKeyword}
                    onChange={e => setMonitorSearchKeyword(e.target.value)}
                    className="flex-1 px-3 py-2 text-sm outline-none"
                  />
                  <button className="px-3 py-2 bg-[rgb(0,127,255)] text-white hover:bg-blue-700">
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 表格区域 */}
              <div className="flex-1 overflow-auto relative" style={{ marginTop: '12px' }}>
                <style>{`
                  .monitor-table-row {
                    transition: background-color 0.15s;
                  }
                  .monitor-table-row:hover {
                    background-color: #F8F8F9;
                  }
                  .monitor-op-link {
                    color: #0089FF;
                    font-size: 14px;
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 0;
                    transition: opacity 0.15s;
                  }
                  .monitor-op-link:hover {
                    opacity: 0.7;
                  }
                `}</style>
                <div className="bg-white rounded overflow-hidden">
                  <table className="w-full text-sm">
                    <thead style={{ backgroundColor: '#F8F8F9' }}>
                      <tr style={{ height: '48px' }}>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '20%' }}>监控名称</th>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '20%' }}>要监控的流</th>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '20%' }}>通知对象</th>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '20%' }}>最近修改时间</th>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '10%' }}>启用</th>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '10%' }}>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMonitorList.map(monitor => (
                        <tr key={monitor.id} className="monitor-table-row border-b border-gray-200" style={{ height: '52px' }}>
                          <td className="px-4" style={{ color: '#1F2329' }}>{monitor.name}</td>
                          <td className="px-4" style={{ color: '#4E5969' }}>{monitor.flowList.join('、')}</td>
                          <td className="px-4" style={{ color: '#4E5969' }}>{monitor.notifyPerson.map(p => p.name).join('、')}</td>
                          <td className="px-4" style={{ color: '#4E5969' }}>{monitor.updatedTime}</td>
                          <td className="px-4">
                            <button
                              className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
                              style={{ backgroundColor: monitor.enabled ? '#0089FF' : '#BFBFBF' }}
                              onClick={() => toggleMonitorEnabled(monitor.id)}
                            >
                              <span
                                className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                                style={{ transform: monitor.enabled ? 'translateX(18px)' : 'translateX(2px)' }}
                              />
                            </button>
                          </td>
                          <td className="px-4">
                            <div className="flex items-center gap-3">
                              <button
                                className="monitor-op-link"
                                onClick={() => {
                                  setEditingMonitor(monitor);
                                  setShowEditErrorMonitorModal(true);
                                }}
                              >
                                修改
                              </button>
                              <button
                                className="monitor-op-link"
                                onClick={() => {
                                  setDeletingMonitorId(monitor.id);
                                  setShowDeleteConfirm(true);
                                }}
                              >
                                删除
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 空状态 */}
                {filteredMonitorList.length === 0 && (
                  <div style={{
                    position: 'absolute',
                    top: '48px',
                    left: 0,
                    right: 0,
                    height: '240px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                    zIndex: 1,
                  }}>
                    <img src={emptyImg} alt="暂无数据" style={{ width: '160px', height: '160px' }} />
                    <span style={{ color: '#999999', fontSize: '14px', marginTop: '8px' }}>暂无数据</span>
                  </div>
                )}

                {/* 分页器 */}
                {filteredMonitorList.length > 0 && (
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm text-gray-600">共 {filteredMonitorList.length} 项</span>
                    <div className="flex items-center gap-2">
                      <button
                        disabled
                        className="px-2 py-1 border border-gray-300 rounded text-gray-400 cursor-not-allowed bg-white"
                      >
                        <ChevronDown className="w-4 h-4 rotate-90" />
                      </button>
                      <button className="px-3 py-1 bg-[rgb(0,127,255)] text-white rounded text-sm">1</button>
                      <button
                        disabled
                        className="px-2 py-1 border border-gray-300 rounded text-gray-400 cursor-not-allowed bg-white"
                      >
                        <ChevronDown className="w-4 h-4 -rotate-90" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ========== 通知记录 子Tab ========== */}
          {errorMonitorSubTab === '通知记录' && (
            <>
              {/* 筛选栏 */}
              <div className="flex items-center justify-end" style={{ marginTop: '12px' }}>
                <DateRangePicker
                  startDate={notifyStartDate}
                  endDate={notifyEndDate}
                  onStartDateChange={setNotifyStartDate}
                  onEndDateChange={setNotifyEndDate}
                  width="240px"
                  height="32px"
                  fontSize="12px"
                />
              </div>

              {/* 表格区域 */}
              <div className="flex-1 overflow-auto relative" style={{ marginTop: '12px' }}>
                <div className="bg-white rounded overflow-hidden">
                  <table className="w-full text-sm">
                    <thead style={{ backgroundColor: '#F8F8F9' }}>
                      <tr style={{ height: '48px' }}>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '20%' }}>监控名称</th>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '25%' }}>产生错误的流</th>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '20%' }}>通知时间</th>
                        <th className="px-4 text-left font-normal" style={{ color: '#86909C', width: '35%' }}>通知内容</th>
                      </tr>
                    </thead>
                    <tbody>
                    </tbody>
                  </table>
                </div>
                {/* 空状态 */}
                <div style={{
                  position: 'absolute',
                  top: '48px',
                  left: 0,
                  right: 0,
                  height: '240px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                  zIndex: 1
                }}>
                  <img src={emptyImg} alt="暂无数据" style={{ width: '160px', height: '160px' }} />
                  <span style={{ color: '#999999', fontSize: '14px', marginTop: '8px' }}>暂无数据</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 创建分组模态框 */}
      {showCreateGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(140, 140, 140, 0.5)' }}>
          <div className="bg-white shadow-lg" style={{ width: '640px', height: '172px', borderRadius: '8px' }}>
            {/* 标题栏 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-base font-medium text-gray-900">新建分组</h3>
              <button 
                className="text-gray-400 hover:text-gray-600"
                onClick={() => {
                  setShowCreateGroupModal(false);
                  setNewGroupName('');
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* 内容区 */}
            <div className="px-6 py-4">
              <input
                type="text"
                placeholder="请输入分组名称"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 text-sm outline-none focus:border-blue-500"
                style={{ borderRadius: '5px', height: '32px' }}
              />
            </div>
            
            {/* 底部按钮 */}
            <div className="flex items-center justify-end gap-2 px-6 pb-4">
              <button 
                className="px-4 text-sm text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"
                style={{ height: '32px', borderRadius: '5px' }}
                onClick={() => {
                  setShowCreateGroupModal(false);
                  setNewGroupName('');
                }}
              >
                取消
              </button>
              <button 
                className="px-4 text-sm text-white hover:opacity-90"
                style={{ height: '32px', borderRadius: '5px', backgroundColor: '#0089FF' }}
                onClick={() => {
                  if (newGroupName.trim()) {
                    setCustomGroups([...customGroups, newGroupName.trim()]);
                    setNewGroupName('');
                    setShowCreateGroupModal(false);
                  }
                }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 新建错误监控弹窗 */}
      <CreateErrorMonitorModal
        visible={showCreateErrorMonitorModal}
        onClose={() => setShowCreateErrorMonitorModal(false)}
        onConfirm={handleCreateMonitor}
      />

      {/* 编辑错误监控弹窗 */}
      <EditErrorMonitorModal
        visible={showEditErrorMonitorModal}
        onClose={() => {
          setShowEditErrorMonitorModal(false);
          setEditingMonitor(null);
        }}
        onConfirm={handleEditMonitor}
        monitorData={editingMonitor}
      />

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
          onClick={(e) => { if (e.target === e.currentTarget) { setShowDeleteConfirm(false); setDeletingMonitorId(null); } }}
        >
          <div
            className="bg-white shadow-lg"
            style={{ width: '416px', minHeight: '142px', borderRadius: '8px' }}
          >
            <div style={{ padding: '32px 32px 24px 32px' }}>
              <div className="flex items-start gap-3">
                <svg viewBox="64 64 896 896" focusable="false" width="22" height="22" fill="#FAAD14" aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }}>
                  <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm-32 232c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v272c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V296zm32 440a48.01 48.01 0 010-96 48.01 48.01 0 010 96z" />
                </svg>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 600, color: '#1F2329' }}>确认删除</div>
                  <div style={{ fontSize: '14px', color: '#4E5969', marginTop: '8px' }}>
                    删除后将无法恢复，确认删除该错误监控吗？
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2" style={{ marginTop: '24px' }}>
                <button
                  className="px-4 bg-white border"
                  style={{ height: '32px', borderRadius: '5px', borderColor: '#D9D9D9', fontSize: '14px', color: '#1F2329' }}
                  onClick={() => { setShowDeleteConfirm(false); setDeletingMonitorId(null); }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#0089FF')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = '#D9D9D9')}
                >
                  取消
                </button>
                <button
                  className="px-4 text-white"
                  style={{ height: '32px', borderRadius: '5px', backgroundColor: '#0089FF', fontSize: '14px' }}
                  onClick={handleDeleteMonitor}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0075EB')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#0089FF')}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 删除流程确认弹窗 */}
      {showDeleteProcessConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
          onClick={(e) => { if (e.target === e.currentTarget) { setShowDeleteProcessConfirm(false); setDeletingProcessId(null); } }}
        >
          <div
            className="bg-white shadow-lg"
            style={{ width: '416px', minHeight: '142px', borderRadius: '8px' }}
          >
            <div style={{ padding: '32px 32px 24px 32px' }}>
              <div className="flex items-start gap-3">
                <svg viewBox="64 64 896 896" focusable="false" width="22" height="22" fill="#FAAD14" aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }}>
                  <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm-32 232c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v272c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V296zm32 440a48.01 48.01 0 010-96 48.01 48.01 0 010 96z" />
                </svg>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 600, color: '#1F2329' }}>确认删除</div>
                  <div style={{ fontSize: '14px', color: '#4E5969', marginTop: '8px' }}>
                    删除后将无法恢复，确认删除该流程吗？
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2" style={{ marginTop: '24px' }}>
                <button
                  className="px-4 bg-white border"
                  style={{ height: '32px', borderRadius: '5px', borderColor: '#D9D9D9', fontSize: '14px', color: '#1F2329' }}
                  onClick={() => { setShowDeleteProcessConfirm(false); setDeletingProcessId(null); }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#0089FF')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = '#D9D9D9')}
                >
                  取消
                </button>
                <button
                  className="px-4 text-white"
                  style={{ height: '32px', borderRadius: '5px', backgroundColor: '#0089FF', fontSize: '14px' }}
                  onClick={confirmDeleteProcess}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0075EB')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#0089FF')}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 分享流程弹窗 */}
      {showShareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(140, 140, 140, 0.5)' }}
          onClick={(e) => { if (e.target === e.currentTarget) { setShowShareModal(false); setShareProcessId(null); } }}
        >
          <div
            className="bg-white shadow-lg"
            style={{ width: '480px', borderRadius: '8px' }}
          >
            {/* 弹窗头部 */}
            <div className="flex items-center justify-between" style={{ padding: '16px 24px', borderBottom: '1px solid #F0F0F0' }}>
              <span style={{ fontSize: '16px', fontWeight: 600, color: '#1F2329' }}>分享流程</span>
              <button
                className="flex items-center justify-center hover:bg-gray-100 transition-colors"
                style={{ width: '24px', height: '24px', borderRadius: '4px' }}
                onClick={() => { setShowShareModal(false); setShareProcessId(null); }}
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div style={{ padding: '24px' }}>
              <div style={{ fontSize: '14px', color: '#1F2329', marginBottom: '12px' }}>配置分享范围</div>

              {/* 分享范围选项 */}
              <div className="flex gap-3">
                {/* 组织内分享 */}
                <button
                  className="flex-1 text-left"
                  style={{
                    padding: '12px 16px',
                    borderRadius: '6px',
                    border: shareScope === 'ORG' ? '2px solid #0089FF' : '1px solid #D9D9D9',
                    backgroundColor: shareScope === 'ORG' ? '#F0F7FF' : '#FFFFFF',
                    cursor: 'pointer',
                  }}
                  onClick={() => setShareScope('ORG')}
                >
                  <div className="flex items-center gap-2" style={{ marginBottom: '4px' }}>
                    <div
                      style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        border: shareScope === 'ORG' ? '5px solid #0089FF' : '1px solid #D9D9D9',
                        backgroundColor: '#FFFFFF',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#1F2329' }}>组织内分享</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#86909C', paddingLeft: '24px' }}>组织内获取流程码的人可以使用</div>
                </button>

                {/* 公开分享 */}
                <button
                  className="flex-1 text-left"
                  style={{
                    padding: '12px 16px',
                    borderRadius: '6px',
                    border: shareScope === 'PUBLIC' ? '2px solid #0089FF' : '1px solid #D9D9D9',
                    backgroundColor: shareScope === 'PUBLIC' ? '#F0F7FF' : '#FFFFFF',
                    cursor: 'pointer',
                  }}
                  onClick={() => setShareScope('PUBLIC')}
                >
                  <div className="flex items-center gap-2" style={{ marginBottom: '4px' }}>
                    <div
                      style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        border: shareScope === 'PUBLIC' ? '5px solid #0089FF' : '1px solid #D9D9D9',
                        backgroundColor: '#FFFFFF',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#1F2329' }}>公开分享</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#86909C', paddingLeft: '24px' }}>所有获取流程码的钉钉用户都能使用</div>
                </button>
              </div>

              {/* 提示信息 */}
              <div className="flex items-start gap-1.5" style={{ marginTop: '16px' }}>
                <svg viewBox="0 0 1024 1024" width="14" height="14" fill="#86909C" style={{ flexShrink: 0, marginTop: '2px' }}>
                  <path d="M512 64c247.424 0 448 200.576 448 448S759.424 960 512 960 64 759.424 64 512 264.576 64 512 64zm0 81.45c-202.453 0-366.55 164.118-366.55 366.55 0 202.453 164.118 366.55 366.55 366.55 202.453 0 366.55-164.118 366.55-366.55 0-202.453-164.118-366.55-366.55-366.55zm0 259.883A42.667 42.667 0 01554.667 448v256a42.667 42.667 0 11-85.334 0V448A42.667 42.667 0 01512 405.333zm0-128a42.667 42.667 0 110 85.334 42.667 42.667 0 010-85.334z" />
                </svg>
                <span style={{ fontSize: '12px', color: '#86909C' }}>分享出去的流程将会自动清空部分敏感信息（不会影响已有流程）</span>
              </div>


            </div>

            {/* 弹窗底部 */}
            <div className="flex items-center justify-end gap-2" style={{ padding: '12px 24px', borderTop: '1px solid #F0F0F0' }}>
              <button
                className="px-4 bg-white border"
                style={{ height: '32px', borderRadius: '5px', borderColor: '#D9D9D9', fontSize: '14px', color: '#1F2329' }}
                onClick={() => { setShowShareModal(false); setShareProcessId(null); }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#0089FF')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = '#D9D9D9')}
              >
                取消
              </button>
              <button
                className="px-4 bg-white border"
                style={{ height: '32px', borderRadius: '5px', borderColor: '#D9D9D9', fontSize: '14px', color: '#1F2329' }}
                onClick={() => {
                  const hex = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
                  const copyText = `流程码${hex}，复制该文字，可在考勤自动化-流程新建-流程码导入 中粘贴使用`;
                  copyToClipboard(copyText);
                  toast.success('流程码已复制到剪贴板');
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#0089FF')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = '#D9D9D9')}
              >
                复制流程码
              </button>
              <button
                className="px-4 text-white"
                style={{ height: '32px', borderRadius: '5px', backgroundColor: '#0089FF', fontSize: '14px' }}
                onClick={() => {
                  setShowChatPicker(true);
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0075EB')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#0089FF')}
              >
                发送到聊天
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 聊天选择器弹窗 */}
      <ChatPickerModal
        visible={showChatPicker}
        onClose={() => setShowChatPicker(false)}
        onConfirm={(selected) => {
          const names = selected.map(s => s.name).join('、');
          toast.success(`已发送到：${names}`);
          setShowChatPicker(false);
          setShowShareModal(false);
          setShareProcessId(null);
        }}
      />
    </div>
  );
}