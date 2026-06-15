import { useState, useRef, useEffect } from 'react';
import { Search, Plus, Settings, ChevronRight, ChevronLeft, X, RefreshCw, MoreHorizontal, AtSign, Star, Clock, Gift, ArrowLeft } from 'lucide-react';
import { MessageItem } from './MessageItem';
import { motion, AnimatePresence } from 'motion/react';
import { MenuIcon } from './MenuIcon';
import { GroupManagementModal } from './GroupManagementModal';
import { ConversationContextMenu } from './ConversationContextMenu';

const conversations = [
  {
    id: 1,
    type: 'group' as const,
    name: '三楼技术',
    tags: ['内部群', '部门'],
    lastMessage: '[审批]暑期实习生申请',
    time: '09:16',
    unread: 2,
    avatar: '三',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1小时前
  },
  {
    id: 2,
    type: 'private' as const,
    name: '王大人',
    lastMessage: '10:30 的会议注意预定会议室',
    time: '09:05',
    avatar: '王',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2小时前
  },
  {
    id: 3,
    type: 'group' as const,
    name: '09/22部门一组',
    tags: ['部门'],
    lastMessage: '审批单已提交成功【橙色审核单】',
    time: '昨天',
    unread: 5,
    avatar: '09',
    timestamp: new Date(Date.now() - 25 * 60 * 60 * 1000), // 25小时前
  },
  {
    id: 4,
    type: 'group' as const,
    name: '工作通知办公室群组',
    tags: ['内部群', '全员'],
    lastMessage: '叮！好消息来了~',
    time: '11:42',
    unread: 1,
    avatar: '工',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3小时前
  },
  {
    id: 5,
    type: 'stationed' as const,
    name: 'TITI AI解释社团组',
    lastMessage: '用浅显通俗的语言解答问题',
    time: '昨天',
    avatar: 'TI',
    timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000), // 20小时前
  },
  {
    id: 6,
    type: 'group' as const,
    name: '工作通知-临时会议群...',
    tags: ['外部群'],
    lastMessage: '叮！[人事通知]TITI人事通知',
    time: '天',
    unread: 1,
    avatar: '工',
    timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000), // 22小时前
  },
  {
    id: 7,
    type: 'private' as const,
    name: '助推助手',
    lastMessage: '感谢领导的认可赞扬。我会保持....',
    time: '昨天',
    unread: 2,
    avatar: '助',
    timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000), // 18小时前
  },
  {
    id: 8,
    type: 'group' as const,
    name: '周相M 所有者',
    tags: ['内部群'],
    lastMessage: '[审批]项目支出审核表',
    time: '05-24',
    unread: 2,
    avatar: '周',
    timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30天前
  },
  {
    id: 9,
    type: 'group' as const,
    name: '144444496 同...',
    tags: ['内部群'],
    lastMessage: '[审批]报销审批单流程报销单',
    time: '05-13',
    unread: 1,
    avatar: '14',
    timestamp: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000), // 45天前
  },
  {
    id: 10,
    type: 'group' as const,
    name: '大规归到群...',
    tags: ['外部群'],
    lastMessage: '高考预测 跨大别墅】功能二 黄山',
    time: '04-25',
    unread: 1,
    avatar: '大',
    timestamp: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60天前
  },
  {
    id: 11,
    type: 'group' as const,
    name: '工作通知-前端开发部门...',
    tags: ['部门'],
    lastMessage: 'TITI-发展需要提示此正文',
    time: '04-15',
    unread: 2,
    avatar: '工',
    timestamp: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000), // 70天前
  },
  {
    id: 12,
    type: 'private' as const,
    name: '李经理',
    lastMessage: '今天下午的项目评审会议准备好了吗？',
    time: '04-10',
    avatar: '李',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5小时前
  },
  {
    id: 13,
    type: 'group' as const,
    name: '产品需求讨论组',
    tags: ['内部群'],
    lastMessage: '新版本UI设计稿已上传',
    time: '04-08',
    unread: 3,
    avatar: '产',
    timestamp: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90天前
  },
  {
    id: 14,
    type: 'group' as const,
    name: '客户服务中心',
    tags: ['外部群'],
    lastMessage: '客户反馈问题汇总表',
    time: '04-05',
    avatar: '客',
    timestamp: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000), // 100天前
  },
  {
    id: 15,
    type: 'private' as const,
    name: '张总监',
    lastMessage: '收到，明天给你答复',
    time: '04-03',
    avatar: '张',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4小时前
  },
  {
    id: 16,
    type: 'group' as const,
    name: '技术分享交流群',
    tags: ['内部群', '部门'],
    lastMessage: '[分享]React 18新特性详解',
    time: '04-01',
    unread: 8,
    avatar: '技',
    timestamp: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000), // 120天前
  },
  {
    id: 17,
    type: 'stationed' as const,
    name: 'AI智能助手',
    lastMessage: '有什么可以帮助您的吗？',
    time: '03-28',
    avatar: 'AI',
    timestamp: new Date(Date.now() - 5.5 * 60 * 60 * 1000), // 5.5小时前
  },
  {
    id: 18,
    type: 'group' as const,
    name: '市场部周例会',
    tags: ['全员'],
    lastMessage: '本周工作总结请按时提交',
    time: '03-25',
    unread: 1,
    avatar: '市',
    timestamp: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000), // 150天前
  },
  {
    id: 19,
    type: 'private' as const,
    name: '刘设计',
    lastMessage: '设计稿修改完了，请查收',
    time: '03-22',
    avatar: '刘',
    timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000), // 3.5小时前
  },
  {
    id: 20,
    type: 'group' as const,
    name: '跨部门协作项目组',
    tags: ['内部群', '部门'],
    lastMessage: '[通知]项目进度同步会议',
    time: '03-20',
    unread: 5,
    avatar: '跨',
    timestamp: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000), // 180天前
  },
  {
    id: 21,
    type: 'group' as const,
    name: '研发中心',
    tags: ['内部群'],
    lastMessage: '代码审查会议安排',
    time: '03-18',
    avatar: '研',
    timestamp: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000), // 200天前
  },
  {
    id: 22,
    type: 'private' as const,
    name: '陈主管',
    lastMessage: '下周一早上9点开会',
    time: '03-15',
    avatar: '陈',
    timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5小时前
  },
  {
    id: 23,
    type: 'group' as const,
    name: '运营推广团队',
    tags: ['部门'],
    lastMessage: '本月KPI数据分析报告',
    time: '03-12',
    unread: 2,
    avatar: '运',
    timestamp: new Date(Date.now() - 250 * 24 * 60 * 60 * 1000), // 250天前
  },
  {
    id: 24,
    type: 'group' as const,
    name: '外部合作伙伴群',
    tags: ['外部群'],
    lastMessage: '合作协议已发送，请查收',
    time: '03-10',
    avatar: '外',
    timestamp: new Date(Date.now() - 280 * 24 * 60 * 60 * 1000), // 280天前
  },
  {
    id: 25,
    type: 'private' as const,
    name: '赵秘书',
    lastMessage: '文件已归档',
    time: '03-08',
    avatar: '赵',
    timestamp: new Date(Date.now() - 5.8 * 60 * 60 * 1000), // 5.8小时前
  },
  // 新增单聊数据
  {
    id: 26,
    type: 'private' as const,
    name: '孙经理',
    lastMessage: '晚上一起吃饭吗？',
    time: '14:30',
    unread: 1,
    avatar: '孙',
    timestamp: new Date(Date.now() - 0.5 * 60 * 60 * 1000),
  },
  {
    id: 27,
    type: 'private' as const,
    name: '周工',
    lastMessage: '代码review完成了',
    time: '13:45',
    avatar: '周',
    timestamp: new Date(Date.now() - 1.2 * 60 * 60 * 1000),
  },
  {
    id: 28,
    type: 'private' as const,
    name: '吴总',
    lastMessage: '报告已经看完了，很不错',
    time: '12:20',
    avatar: '吴',
    timestamp: new Date(Date.now() - 2.6 * 60 * 60 * 1000),
  },
  {
    id: 29,
    type: 'private' as const,
    name: '郑小姐',
    lastMessage: '明天的培训记得参加',
    time: '11:15',
    unread: 2,
    avatar: '郑',
    timestamp: new Date(Date.now() - 3.7 * 60 * 60 * 1000),
  },
  {
    id: 30,
    type: 'private' as const,
    name: '何主任',
    lastMessage: '文档已经上传到云盘',
    time: '10:30',
    avatar: '何',
    timestamp: new Date(Date.now() - 4.5 * 60 * 60 * 1000),
  },
  // 新增群聊数据
  {
    id: 31,
    type: 'group' as const,
    name: '产品设计讨论群',
    tags: ['内部群'],
    lastMessage: '新原型图已上传，大家看看',
    time: '15:20',
    unread: 5,
    avatar: '产',
    timestamp: new Date(Date.now() - 0.3 * 60 * 60 * 1000),
  },
  {
    id: 32,
    type: 'group' as const,
    name: '前端技术组',
    tags: ['内部群', '部门'],
    lastMessage: '[分享]Vue3最佳实践',
    time: '14:50',
    unread: 12,
    avatar: '前',
    timestamp: new Date(Date.now() - 0.8 * 60 * 60 * 1000),
  },
  {
    id: 33,
    type: 'group' as const,
    name: '后端开发团队',
    tags: ['内部群', '部门'],
    lastMessage: '服务器部署完成',
    time: '13:30',
    unread: 3,
    avatar: '后',
    timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
  },
  {
    id: 34,
    type: 'group' as const,
    name: 'UI设计师群',
    tags: ['内部群'],
    lastMessage: '设计规范文档更新了',
    time: '12:45',
    unread: 7,
    avatar: 'UI',
    timestamp: new Date(Date.now() - 2.2 * 60 * 60 * 1000),
  },
  {
    id: 35,
    type: 'group' as const,
    name: '测试部门',
    tags: ['内部群', '部门'],
    lastMessage: 'Bug修复确认通过',
    time: '11:20',
    unread: 2,
    avatar: '测',
    timestamp: new Date(Date.now() - 3.6 * 60 * 60 * 1000),
  },
  {
    id: 36,
    type: 'group' as const,
    name: '运维技术支持',
    tags: ['内部群'],
    lastMessage: '数据库备份已完成',
    time: '10:00',
    avatar: '运',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
  // 新增免打扰数据
  {
    id: 37,
    type: 'group' as const,
    name: '公司通知群',
    tags: ['全员'],
    lastMessage: '[通知]下周放假安排',
    time: '昨天',
    avatar: '公',
    timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000),
  },
  {
    id: 38,
    type: 'group' as const,
    name: '行政后勤群',
    tags: ['全员'],
    lastMessage: '办公用品申请表',
    time: '昨天',
    avatar: '行',
    timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000),
  },
  {
    id: 39,
    type: 'private' as const,
    name: '人事小王',
    lastMessage: '社保缴纳通知',
    time: '昨天',
    avatar: '人',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: 40,
    type: 'group' as const,
    name: '福利群',
    tags: ['全员'],
    lastMessage: '员工福利发放通知',
    time: '昨天',
    avatar: '福',
    timestamp: new Date(Date.now() - 26 * 60 * 60 * 1000),
  },
];

interface MessageListProps {
  width: number;
  onWidthChange: (width: number) => void;
  sidebarWidth: number;
  enableSidebarGrouping: boolean;
}

export function MessageList({ width, onWidthChange, sidebarWidth, enableSidebarGrouping }: MessageListProps) {
  const [isResizing, setIsResizing] = useState(false);
  const [isHoveringDivider, setIsHoveringDivider] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
  const [isGroupPanelOpen, setIsGroupPanelOpen] = useState(false);
  const [isGroupPanelManuallyOpened, setIsGroupPanelManuallyOpened] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState('消息');
  const [conversationList, setConversationList] = useState(conversations);
  const [groupOrder, setGroupOrder] = useState([
    { id: 'pinned', name: '置顶', hasMenu: false },
    { id: 'work', name: '工作', hasMenu: false },
    { id: 'single-chat', name: '单聊', hasMenu: true },
    { id: 'group-chat', name: '群聊', hasMenu: true },
    { id: 'function', name: '功能', hasMenu: false },
    { id: 'do-not-disturb', name: '消息免打扰', hasMenu: true },
  ]);
  const startX = useRef(0);
  const startWidth = useRef(0);

  const minWidth = 240;
  const maxWidth = 460;
  const maxWidthWithoutGroup = 600;
  const groupPanelWidth = 140;

  const allGroupItems = [
    { name: '消息', count: '99+' },
    { name: '置顶' },
    { name: '八十度计算...', count: 62 },
    { name: '未读', count: '99+' },
    { name: '@我', count: 4 },
    { name: '单聊' },
    { name: '群', count: 1 },
    { name: '话题圈' },
    { name: '好友' },
    { name: '稍后处理' },
    { name: '通知', count: '99+' },
    { name: '免打扰' },
    { name: '特别关注' },
    { name: '红包' },
    { name: '我创建的', hasArrow: true },
  ];

  // 处理删除会话
  const handleDeleteConversation = (id: number) => {
    setConversationList(prev => prev.filter(conv => conv.id !== id));
  };

  // 处理分组面板的打开/关闭
  const handleToggleGroupPanel = () => {
    if (!isGroupPanelOpen) {
      // 打开分组面板时，根据当前 activeTab 设置 selectedGroup
      setSelectedGroup(activeTab === 'all' ? '消息' : '未读');
      setIsGroupPanelManuallyOpened(true);
    } else {
      // 关闭分组面板时，根据 selectedGroup 设置 activeTab
      if (selectedGroup === '消息') {
        setActiveTab('all');
      } else if (selectedGroup === '未读') {
        setActiveTab('unread');
      }
      setIsGroupPanelManuallyOpened(false);
    }
    setIsGroupPanelOpen(!isGroupPanelOpen);
  };

  // 处理分组项选择
  const handleGroupSelect = (groupName: string) => {
    setSelectedGroup(groupName);
  };

  // 处理删除选中的分组（恢复到"消息"）
  const handleRemoveGroup = () => {
    setSelectedGroup('消息');
    setActiveTab('all');
  };

  // 判断是否是特分组（消息和未读）
  const isSpecialGroup = selectedGroup === '消息' || selectedGroup === '未读';

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true);
    startX.current = e.clientX;
    startWidth.current = width;
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const diff = e.clientX - startX.current;
      let newWidth = startWidth.current + diff;

      // 如果分组面板是手动打开的，使用原逻辑
      if (isGroupPanelManuallyOpened) {
        // 限制宽度范围
        if (newWidth < minWidth) {
          newWidth = minWidth;
        } else if (newWidth > maxWidth) {
          newWidth = maxWidth;
        }

        // 当拖到最小宽度时，自动收起分组面板
        if (newWidth <= minWidth && isGroupPanelOpen) {
          setIsGroupPanelOpen(false);
        }
        
        // 当宽度达到380px且分组面板收起时，自动展开分组面板
        if (newWidth >= 380 && !isGroupPanelOpen) {
          setIsGroupPanelOpen(true);
          // 根据当前 activeTab 设置 selectedGroup
          setSelectedGroup(activeTab === 'all' ? '消息' : '未读');
        }
      } else {
        // 如果分组面板未手动打开，最大宽度可以到 600px，且不自动展开分组面板
        if (newWidth < minWidth) {
          newWidth = minWidth;
        } else if (newWidth > maxWidthWithoutGroup) {
          newWidth = maxWidthWithoutGroup;
        }
      }

      onWidthChange(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, onWidthChange, isGroupPanelOpen, isGroupPanelManuallyOpened, activeTab]);

  const totalWidth = width + (isGroupPanelOpen ? groupPanelWidth : 0);

  // 纵向分组模式的配置
  const verticalGroupPanelWidth = 80; // 纵向分组面板宽度
  const verticalGroups = [
    { id: 'important', name: '重点', icon: '★' },
    { id: 'work', name: '工作', icon: '工' },
  ];
  const [selectedVerticalGroup, setSelectedVerticalGroup] = useState('important');

  // 纵向分组数据
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [isGroupDetailView, setIsGroupDetailView] = useState(false);
  const [currentDetailGroup, setCurrentDetailGroup] = useState<typeof messageGroups[0] | null>(null);
  const [mainScrollPosition, setMainScrollPosition] = useState(0);
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const [isGroupManagementOpen, setIsGroupManagementOpen] = useState(false);
  const [isHoveringGroupManagement, setIsHoveringGroupManagement] = useState(false);
  
  // 右键菜单相关状态
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    conversationId: number;
  } | null>(null);
  const [pinnedConversations, setPinnedConversations] = useState<Set<number>>(new Set([1]));
  
  // 刷新按钮相关状态
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isHoveringRefresh, setIsHoveringRefresh] = useState(false);
  const [hideReadConversations, setHideReadConversations] = useState(false); // 是否收起已读会话
  
  // 标记会话为已读
  const handleMarkAsRead = (id: number) => {
    setConversationList(prev => 
      prev.map(conv => 
        conv.id === id ? { ...conv, unread: undefined } : conv
      )
    );
  };
  
  // 过滤6小时内的消息
  const filterRecentConversations = (convs: typeof conversations) => {
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
    return convs.filter(conv => conv.timestamp && conv.timestamp >= sixHoursAgo);
  };
  
  // 根据groupOrder生成messageGroups
  const messageGroups = groupOrder.map(groupConfig => {
    if (groupConfig.id === 'pinned') {
      return {
        id: 'pinned',
        name: '置顶',
        hasArrow: true,
        conversations: conversationList.filter(c => c.id === 1),
      };
    } else if (groupConfig.id === 'work') {
      return {
        id: 'work',
        name: '工作',
        hasArrow: true,
        conversations: conversationList.filter(c => [4, 6, 8, 9, 11].includes(c.id)),
      };
    } else if (groupConfig.id === 'function') {
      return {
        id: 'function',
        name: '功能',
        hasArrow: true,
        conversations: conversationList.filter(c => [5, 17].includes(c.id)),
      };
    } else if (groupConfig.id === 'single-chat') {
      return {
        id: 'single-chat',
        name: '单聊',
        hasArrow: true,
        conversations: conversationList.filter(c => c.type === 'private'),
      };
    } else if (groupConfig.id === 'group-chat') {
      return {
        id: 'group-chat',
        name: '群聊',
        hasArrow: true,
        conversations: conversationList.filter(c => c.type === 'group'),
      };
    } else if (groupConfig.id === 'do-not-disturb') {
      return {
        id: 'do-not-disturb',
        name: '消息免打扰',
        hasArrow: true,
        conversations: conversationList.filter(c => c.type === 'stationed'),
      };
    }
    return {
      id: groupConfig.id,
      name: groupConfig.name,
      hasArrow: true,
      conversations: [],
    };
  });

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  // 进入分组详情视图
  const enterGroupDetail = (group: typeof messageGroups[0]) => {
    // 保存当前滚动位置
    if (mainScrollRef.current) {
      setMainScrollPosition(mainScrollRef.current.scrollTop);
    }
    setCurrentDetailGroup(group);
    setIsGroupDetailView(true);
  };

  // 返回主列表视图
  const exitGroupDetail = () => {
    setIsGroupDetailView(false);
    setCurrentDetailGroup(null);
    // 恢复滚动位置
    setTimeout(() => {
      if (mainScrollRef.current) {
        mainScrollRef.current.scrollTop = mainScrollPosition;
      }
    }, 0);
  };

  // 右键菜单处理
  const handleContextMenu = (e: React.MouseEvent, conversationId: number) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      conversationId,
    });
  };

  const handlePin = (id: number) => {
    setPinnedConversations(prev => new Set(prev).add(id));
  };

  const handleUnpin = (id: number) => {
    setPinnedConversations(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleMarkAsUnread = (id: number) => {
    console.log('标为未读:', id);
  };

  // 如果不启用侧边栏分组，使用纵向分组布局
  if (!enableSidebarGrouping) {
    return (
      <>
        <div className="flex relative mb-1 rounded-bl-lg rounded-br-lg rounded-tl-lg" style={{ width: `${width}px` }}>
          {/* 消息列 - 纵向分组模式 */}
          <div className="bg-[#F5F7FB] border-r border-gray-200 flex flex-col relative flex-1 rounded-tl-lg rounded-bl-lg rounded-tr-lg rounded-br-lg overflow-hidden">
            {!isGroupDetailView ? (
              /* 主列表视图 */
              <>
                {/* 顶部区域 */}
                <div className="bg-[#F5F7FB]">
                  {/* 第一行：已开启聊天分组 + 刷新 */}
                  <div className="h-[40px] pl-5 flex items-center justify-between">
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>已开启聊天分组</span>
                    <div className="relative flex items-center pr-4">
                      {/* 刷新按钮的 tooltip */}
                      {isHoveringRefresh && (
                        <div 
                          className="absolute bottom-full right-0 mb-2 bg-gray-800 text-white px-3 py-1.5 rounded-lg whitespace-nowrap z-50 shadow-lg"
                          style={{ fontSize: '12px' }}
                        >
                          收起已读会话（⌘+R）
                        </div>
                      )}
                      <button 
                        className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded"
                        onMouseEnter={() => setIsHoveringRefresh(true)}
                        onMouseLeave={() => setIsHoveringRefresh(false)}
                        onClick={() => {
                          setIsRefreshing(true);
                          setHideReadConversations(!hideReadConversations);
                          setTimeout(() => setIsRefreshing(false), 1000);
                        }}
                      >
                        {isRefreshing ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <RefreshCw className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  
                  {/* 第二行：功能图标 */}
                  <div className="h-[48px] pl-5 pr-4 flex items-center justify-between -mt-[10px]">
                    <div className="flex items-center gap-1.5 -ml-1.5">
                      <button 
                        className="text-orange-500 hover:bg-gray-100 rounded-lg p-1.5 transition-colors"
                        title="@我的"
                      >
                        <AtSign className="w-4 h-4" />
                      </button>
                      <button 
                        className="text-yellow-500 hover:bg-gray-100 rounded-lg p-1.5 transition-colors"
                        title="特别关注"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                      <button 
                        className="text-gray-400 hover:bg-gray-100 rounded-lg p-1.5 transition-colors"
                        title="稍后处理"
                      >
                        <Clock className="w-4 h-4" />
                      </button>
                      <button 
                        className="text-gray-400 hover:bg-gray-100 rounded-lg p-1.5 transition-colors"
                        title="红包"
                      >
                        <Gift className="w-4 h-4" />
                      </button>
                    </div>
                    <button 
                      className="text-gray-400 hover:bg-gray-100 rounded-lg p-1.5 transition-colors -mr-1.5"
                      title="效率套件设置"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* 分割线 */}
                  <div className="px-[14px] -mt-[4px]">
                    <div className="border-t border-gray-200" />
                  </div>
                </div>

                {/* 消息分组列表 */}
                <div className="flex-1 overflow-y-auto pt-2" ref={mainScrollRef}>
                  {messageGroups.map((group, groupIndex) => {
                    // 主列表中只显示6小时内的消息
                    const recentConvs = filterRecentConversations(group.conversations);
                    
                    return (
                      <div key={group.id}>
                        {/* 分组标题 - 所有分组都可点击 */}
                        <div 
                          className="h-[32px] mr-2 pl-3 pr-2 flex items-center justify-between cursor-pointer hover:bg-gray-200 transition-colors rounded-lg"
                          onClick={() => enterGroupDetail(group)}
                          style={{ marginLeft: '7px', marginTop: groupIndex === 0 ? '0px' : '2px' }}
                        >
                          <span className="text-sm text-gray-900" style={{ fontWeight: 500 }}>{group.name}</span>
                          {group.hasArrow && (
                            <ChevronRight 
                              className="w-3.5 h-3.5 text-gray-400"
                            />
                          )}
                        </div>

                        {/* 分组下的会话列表 - 只显示6小时内的消息 */}
                        {recentConvs.length > 0 && (
                          <div className="mt-0.5">
                            {recentConvs.map((conv) => (
                              <MessageItem
                                key={conv.id}
                                conv={conv}
                                onDelete={handleDeleteConversation}
                                mode="vertical"
                                isSelected={selectedConversationId === conv.id}
                                onSelect={() => setSelectedConversationId(conv.id)}
                                isPinned={group.id === 'pinned'}
                                onContextMenu={handleContextMenu}
                                onMarkAsRead={handleMarkAsRead}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  
                  {/* 底部入口区域 */}
                  <div>
                    {/* 消息免打扰 - 与分组标题保持一致的样式 */}
                    <div 
                      className="h-[32px] mr-2 pl-3 pr-2 flex items-center justify-between cursor-pointer hover:bg-gray-200 transition-colors rounded-lg"
                      style={{ marginLeft: '7px', marginTop: '2px' }}
                    >
                      <span className="text-sm text-gray-900" style={{ fontWeight: 500 }}>消息免打扰</span>
                      <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                    </div>
                    
                    {/* 分组管理 */}
                    <div
                      className="h-[36px] mr-2 flex items-center justify-center gap-2 text-gray-500 hover:bg-gray-200 rounded-lg transition-colors mt-0.5 mb-1.5 cursor-pointer"
                      style={{ fontSize: '14px', marginLeft: '7px' }}
                      onClick={() => setIsGroupManagementOpen(true)}
                      onMouseEnter={() => setIsHoveringGroupManagement(true)}
                      onMouseLeave={() => setIsHoveringGroupManagement(false)}
                    >
                      <Settings className="w-4 h-4" />
                      <span>分组管理</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* 分组详情视图 */
              <>
                {/* 标题行 */}
                <div className="bg-[#F5F7FB]">
                  <div 
                    className="h-[32px] mr-2 pl-3 pr-2 flex items-center cursor-pointer hover:bg-gray-200 transition-colors rounded-lg"
                    onClick={exitGroupDetail}
                    style={{ marginLeft: '7px', marginTop: '8px' }}
                  >
                    <ChevronLeft className="w-3.5 h-3.5 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-900" style={{ fontWeight: 500 }}>{currentDetailGroup?.name}</span>
                  </div>
                  
                  {/* 分割线 */}
                  <div className="px-[14px] mt-2">
                    <div className="border-t border-gray-200" />
                  </div>
                </div>

                {/* 消息列表 */}
                <div className="flex-1 overflow-y-auto pt-2">
                  {currentDetailGroup?.conversations.map((conv) => (
                    <MessageItem
                      key={conv.id}
                      conv={conv}
                      onDelete={handleDeleteConversation}
                      mode="vertical"
                      isSelected={selectedConversationId === conv.id}
                      onSelect={() => setSelectedConversationId(conv.id)}
                      isPinned={currentDetailGroup.id === 'pinned'}
                      onContextMenu={handleContextMenu}
                      onMarkAsRead={handleMarkAsRead}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Resizable Divider */}
          <div
            className={`absolute top-0 w-1 h-full cursor-col-resize transition-all z-10 ${
              isHoveringDivider || isResizing ? 'bg-blue-400' : 'bg-transparent hover:bg-blue-300'
            }`}
            style={{ right: '-2px' }}
            onMouseDown={handleMouseDown}
            onMouseEnter={() => setIsHoveringDivider(true)}
            onMouseLeave={() => setIsHoveringDivider(false)}
          >
            <div className="absolute -left-2 -right-2 top-0 bottom-0"></div>
          </div>
        </div>
        
        {/* Group Management Modal */}
        <GroupManagementModal 
          isOpen={isGroupManagementOpen} 
          onClose={() => setIsGroupManagementOpen(false)} 
          groupOrder={groupOrder}
          onGroupOrderChange={setGroupOrder}
        />

        {/* Context Menu */}
        {contextMenu && (
          <ConversationContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            conversationId={contextMenu.conversationId}
            isPinned={pinnedConversations.has(contextMenu.conversationId)}
            onClose={() => setContextMenu(null)}
            onPin={handlePin}
            onUnpin={handleUnpin}
            onMarkAsUnread={handleMarkAsUnread}
            onDelete={handleDeleteConversation}
          />
        )}
      </>
    );
  }

  // 横向分模式（原有逻辑）
  return (
    <div className="flex relative mb-1 rounded-bl-lg rounded-br-lg" style={{ width: `${totalWidth}px` }}>
      {/* Group Panel */}
      <AnimatePresence>
        {isGroupPanelOpen && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: groupPanelWidth }}
            exit={{ width: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="bg-[#F5F7FB] overflow-hidden flex-shrink-0 rounded-tl-lg rounded-bl-lg"
          >
            <div className="w-[140px] h-full flex flex-col rounded-bl-lg">
              {/* Header */}
              <div className="h-[50px] bg-[#F5F7FB] px-4 flex items-center justify-between rounded-tl-lg">
                <div className="flex items-center gap-2">
                  <button 
                    className="bg-gray-200 hover:bg-gray-300 rounded-full w-7 h-7 flex items-center justify-center transition-colors relative"
                    onClick={handleToggleGroupPanel}
                  >
                    <div className="flex items-center justify-center">
                      <ChevronLeft className="w-2.5 h-2.5 text-gray-500" style={{ marginRight: '-1px' }} />
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-3.5 h-3.5 text-gray-600"
                      >
                        <line x1="3" y1="3" x2="13" y2="3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                        <line x1="3" y1="8" x2="13" y2="8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                        <line x1="3" y1="13" x2="13" y2="13" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                      </svg>
                    </div>
                  </button>
                  <span className="text-sm">分组</span>
                </div>
                <button 
                  className="text-gray-500 hover:text-gray-700"
                  style={{ marginRight: '-4px' }}
                  onClick={handleToggleGroupPanel}
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>

              {/* Group List */}
              <div className="flex-1 overflow-y-auto py-2 px-2">
                {allGroupItems.map((item, index) => (
                  <div
                    key={index}
                    className={`px-3 h-[30px] mb-1 cursor-pointer flex items-center justify-between text-sm rounded-lg transition-colors ${
                      selectedGroup === item.name 
                        ? 'bg-gray-200' 
                        : 'hover:bg-gray-200'
                    }`}
                    onClick={() => handleGroupSelect(item.name)}
                    title={item.name}
                  >
                    <div className="flex items-center gap-1 min-w-0">
                      {item.hasArrow && (
                        <ChevronRight className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      )}
                      <span className="text-gray-900 truncate">{item.name}</span>
                    </div>
                    {item.count && (
                      <div 
                        className="h-[15px] min-w-[15px] px-1.5 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0 ml-1"
                        style={{ marginRight: '-3px' }}
                      >
                        <span className="text-[10px] text-gray-900">{item.count}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>



      {/* Message List */}
      <div 
        className={`bg-[#F5F7FB] border-r border-gray-200 flex flex-col relative flex-shrink-0 rounded-tr-lg rounded-br-lg overflow-hidden ${!isGroupPanelOpen ? 'rounded-tl-lg rounded-bl-lg' : 'border-l border-gray-200'}`}
        style={{ width: `${width}px` }}
      >
        {/* Header - 始终显示 */}
        {isGroupPanelOpen ? (
          /* 分面板展开时，只显组标题 */
          <div className="h-[50px] bg-[#F5F7FB] px-4 flex items-center">
            <span className="text-sm text-gray-900 font-semibold">{selectedGroup}</span>
          </div>
        ) : (
          /* 分组面板收起时，根据选中的分组显示不同内容 */
          <div className="h-[50px] bg-[#F5F7FB] px-3 flex items-center gap-3 rounded-tl-xl">
            {/* 左侧区域 */}
            <div className="flex items-center gap-3 flex-shrink-0" style={{ maxWidth: isSpecialGroup ? 'none' : '150px' }}>
              {/* 如果选中的是特殊分组（消息/未读），显示三横线图标 */}
              {isSpecialGroup ? (
                <>
                  <button 
                    className="bg-gray-200 hover:bg-gray-300 rounded-full w-7 h-7 flex items-center justify-center transition-colors flex-shrink-0"
                    onClick={handleToggleGroupPanel}
                  >
                    <MenuIcon className="w-4 h-4 text-gray-600" />
                  </button>
                  {/* 如果选中的是特殊分组，显示切换按钮 */}
                  <div className="flex items-center bg-gray-200 rounded-lg p-0.5">
                    <button
                      className={`px-3 py-1 rounded-md text-xs transition-all ${
                        activeTab === 'all'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                      style={{ fontWeight: activeTab === 'all' ? 600 : 400 }}
                      onClick={() => setActiveTab('all')}
                    >
                      消息 99+
                    </button>
                    <button
                      className={`px-3 py-1 rounded-md text-xs transition-all ${
                        activeTab === 'unread'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                      style={{ fontWeight: activeTab === 'unread' ? 600 : 400 }}
                      onClick={() => setActiveTab('unread')}
                    >
                      未读 99+
                    </button>
                  </div>
                </>
              ) : (
                /* 如果选中的是其他分组，左侧显示三横线+分组名+删除按钮，最大宽度150px */
                <div className="flex items-center bg-white rounded-lg p-0.5 gap-1 min-w-0 w-full">
                  <button 
                    className="hover:bg-gray-100 rounded-md px-3 py-1 transition-colors flex items-center gap-1.5 min-w-0"
                    onClick={handleToggleGroupPanel}
                  >
                    <MenuIcon className="w-4 h-4 text-gray-600 flex-shrink-0" />
                    <span className="text-xs text-gray-700 truncate">{selectedGroup}</span>
                    {allGroupItems.find(item => item.name === selectedGroup)?.count && (
                      <span className="text-gray-400 text-xs flex-shrink-0">
                        {allGroupItems.find(item => item.name === selectedGroup)?.count}
                      </span>
                    )}
                  </button>
                  <button
                    className="hover:bg-gray-100 rounded-md p-1 transition-colors flex-shrink-0"
                    onClick={handleRemoveGroup}
                  >
                    <X className="w-3.5 h-3.5 text-gray-500" />
                  </button>
                </div>
              )}
            </div>

            {/* 右侧区域 - 支持滚动（仅当选中非特殊分组时显示） */}
            {!isSpecialGroup && (
              <div className="flex-1 relative min-w-0">
                {/* 左侧渐变遮罩 */}
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#FAFBFC] to-transparent pointer-events-none z-10" />
                {/* 右侧渐变遮罩 */}
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#FAFBFC] to-transparent pointer-events-none z-10" />
                {/* 滚动容器 */}
                <div 
                  className="overflow-x-scroll w-full h-full flex items-center [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                >
                  <div className="flex items-center bg-gray-200 rounded-lg p-0.5 ml-auto flex-shrink-0">
                    <button
                      className={`px-3 py-1 rounded-md text-xs transition-all whitespace-nowrap ${
                        activeTab === 'all'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                      style={{ fontWeight: activeTab === 'all' ? 600 : 400 }}
                      onClick={() => setActiveTab('all')}
                    >
                      79
                    </button>
                    <button
                      className={`px-3 py-1 rounded-md text-xs transition-all whitespace-nowrap ${
                        activeTab === 'unread'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                      style={{ fontWeight: activeTab === 'unread' ? 600 : 400 }}
                      onClick={() => setActiveTab('unread')}
                    >
                      未读
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto pt-[1px]">
          {conversationList.map((conv) => (
            <MessageItem 
              key={conv.id} 
              conv={conv} 
              onDelete={handleDeleteConversation}
              isSelected={selectedConversationId === conv.id}
              onSelect={() => setSelectedConversationId(conv.id)}
              onContextMenu={handleContextMenu}
              onMarkAsRead={handleMarkAsRead}
            />
          ))}
        </div>
      </div>

      {/* Resizable Divider - 移到外层容器 */}
      <div
        className={`absolute top-0 w-1 h-full cursor-col-resize transition-all z-10 ${
          isHoveringDivider || isResizing ? 'bg-blue-400' : 'bg-transparent hover:bg-blue-300'
        }`}
        style={{ right: '-2px' }}
        onMouseDown={handleMouseDown}
        onMouseEnter={() => setIsHoveringDivider(true)}
        onMouseLeave={() => setIsHoveringDivider(false)}
      >
        {/* 扩大鼠标交互区域，向左右两侧延伸 */}
        <div className="absolute -left-2 -right-2 top-0 bottom-0"></div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ConversationContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          conversationId={contextMenu.conversationId}
          isPinned={pinnedConversations.has(contextMenu.conversationId)}
          onClose={() => setContextMenu(null)}
          onPin={handlePin}
          onUnpin={handleUnpin}
          onMarkAsUnread={handleMarkAsUnread}
          onDelete={handleDeleteConversation}
        />
      )}
    </div>
  );
}