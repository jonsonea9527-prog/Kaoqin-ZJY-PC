import React, { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, Edit2, HelpCircle, Play, History, Save, Plus, MoreVertical, X, Search, Calendar, RotateCcw, List, Check, AlertTriangle, Copy, Trash2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { ActionConfig } from './ActionConfig';
import type { ActionInfo } from './ActionConfig';
import { ActionSelector } from './ActionSelector';
import { TimingTriggerConfig } from './TimingTriggerConfig';
import { TriggerSelector } from './TriggerSelector';
import { AttendancePunchConfig } from './AttendancePunchConfig';
import { WebhookTriggerConfig } from './WebhookTriggerConfig';
import { DataAssetTriggerConfig } from './DataAssetTriggerConfig';
import { DebugDrawer } from './DebugDrawer';
import { ChecklistDrawer } from './ChecklistDrawer';
import { DebugIcon } from '../../imports/svg-debug-icon';
import { ChecklistIcon } from '../../imports/svg-checklist-icon';
import { HistoryVersionIcon } from '../../imports/svg-history-version-icon';
import { ServiceConsultModal } from './ServiceConsultModal';
import { HistoryVersionDrawer, VersionEntry } from './HistoryVersionDrawer';
import { ExecutionRecordDrawer } from './ExecutionRecordDrawer';
import { ConditionBranchConfig } from './ConditionBranchConfig';
import type { BranchData } from './ConditionBranchConfig';
import { LoopConfig } from './LoopConfig';
import { ParallelBranchConfig } from './ParallelBranchConfig';

// 流程模板数据（从"流程新建"卡片传入）
export interface FlowTemplateData {
  flowName: string;
  trigger?: {
    type: string;
    name: string;
    summary: string;
    iconType: 'timing' | 'employee_punch' | 'result_modified' | 'cheat_punch' | 'webhook' | 'data_asset';
  };
  action?: {
    id: string;
    title: string;
    category: string;
    iconUrl?: string;
    icon?: string;
    bgColor?: string;
    robotMsgPreset?: {
      recipients: Array<{ id: string; name: string; avatar?: string }>;
      groups: Array<{ id: string; name: string }>;
      title: string;
      content: string;
    };
  };
}

interface AutomationFlowEditorProps {
  onBack: () => void;
  onPublish?: (flowName: string, description: string) => void;
  template?: FlowTemplateData;
}

// 动作节点数据
interface ActionNodeData {
  id: string;
  type: 'empty' | 'condition_branch' | 'loop' | 'parallel_branch';
  configured: boolean;
  actionInfo?: ActionInfo | null;
  branches?: BranchData[];
  branchActions?: Record<string, string[]>; // branchId -> action IDs (parallel branch)
}

// 触发器配置数据
interface TriggerConfigData {
  type: string;       // e.g. 'employee_punch', 'timing', 'webhook', 'data_asset', etc.
  name: string;       // display name
  summary: string;    // configured fields summary
  iconType: 'timing' | 'employee_punch' | 'result_modified' | 'cheat_punch' | 'webhook' | 'data_asset';
}

// 触发器图标组件
function TriggerNodeIcon({ iconType }: { iconType: TriggerConfigData['iconType'] }) {
  const iconMap: Record<string, { bg: string; content: React.ReactNode }> = {
    timing: {
      bg: '#E8F3FF',
      content: <Calendar style={{ width: 16, height: 16, color: '#0089FF' }} />,
    },
    employee_punch: {
      bg: '#0089FF',
      content: <Check style={{ width: 16, height: 16, color: '#fff', strokeWidth: 3 }} />,
    },
    result_modified: {
      bg: '#FF8800',
      content: <Edit2 style={{ width: 14, height: 14, color: '#fff' }} />,
    },
    cheat_punch: {
      bg: '#EF4444',
      content: <AlertTriangle style={{ width: 14, height: 14, color: '#fff' }} />,
    },
    webhook: {
      bg: '#7C3AED',
      content: <span style={{ color: '#fff', fontSize: 14, lineHeight: 1 }}>↓</span>,
    },
    data_asset: {
      bg: '#06B6D4',
      content: <span style={{ fontSize: 13 }}>📊</span>,
    },
  };
  const cfg = iconMap[iconType] || iconMap.timing;
  return (
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: '50%',
        backgroundColor: cfg.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {cfg.content}
    </div>
  );
}

function PortalTooltipButton({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null);

  const showTooltip = useCallback(() => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setTooltipPos({
      top: rect.bottom + 6,
      left: rect.left + rect.width / 2,
    });
  }, []);

  const hideTooltip = useCallback(() => {
    setTooltipPos(null);
  }, []);

  return (
    <>
      <button
        ref={btnRef}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onClick={onClick}
        className="flex items-center justify-center bg-white border border-gray-300 transition-colors hover:bg-[#EBEBEB]"
        style={{ width: '32px', height: '32px', borderRadius: '5px' }}
      >
        {icon}
      </button>
      {tooltipPos &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              top: tooltipPos.top,
              left: tooltipPos.left,
              transform: 'translateX(-50%)',
              padding: '4px 8px',
              backgroundColor: 'rgba(0,0,0,0.75)',
              color: '#fff',
              fontSize: '12px',
              borderRadius: '4px',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              zIndex: 9999,
            }}
          >
            {label}
          </div>,
          document.body
        )}
    </>
  );
}

const HELP_MENU_ITEMS = [
  {
    label: '使用指南',
    href: 'https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L73RmQye968xD91maP',
  },
  {
    label: '提交反馈',
    href: 'https://alidocs.dingtalk.com/notable/share/form/v01oJGq76BaadjAnAKe_md4xhXs_TfogYRD',
  },
  {
    label: '加入交流群',
    href: 'https://h5.dingtalk.com/ecologicalOrg/index.html?code=v1%2Ck1%2CbbwEJ9IU50qD0GVGfs2yQvXHZsY6pnOE%2F7c29ttI4f8%3D&origin=1&dd_darkmode=true&dd_mini_app_id=5000000005018615&dtaction=os#/inviteOutsideJoin',
  },
  {
    label: '我要咨询',
    href: null,
  },
];

function HelpMenuButton({ onConsult }: { onConsult: () => void }) {
  const btnRef = useRef<HTMLDivElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showMenu = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setMenuPos({
      top: rect.bottom + 4,
      left: rect.left + rect.width / 2,
    });
  }, []);

  const scheduleClose = useCallback(() => {
    closeTimer.current = setTimeout(() => {
      setMenuPos(null);
    }, 150);
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  return (
    <>
      <div
        ref={btnRef}
        onMouseEnter={showMenu}
        onMouseLeave={scheduleClose}
        className="flex items-center justify-center cursor-pointer"
        style={{ width: '16px', height: '16px', marginRight: '4px' }}
      >
        <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 transition-colors" />
      </div>
      {menuPos &&
        createPortal(
          <div
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            style={{
              position: 'fixed',
              top: menuPos.top,
              left: menuPos.left,
              transform: 'translateX(-50%)',
              zIndex: 9999,
            }}
          >
            <div
              style={{
                backgroundColor: '#fff',
                borderRadius: '8px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                border: '1px solid #E5E6EB',
                padding: '4px 0',
                minWidth: '120px',
              }}
            >
              {HELP_MENU_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="cursor-pointer transition-colors hover:bg-[#F2F3F5]"
                  style={{
                    padding: '8px 16px',
                    fontSize: '13px',
                    color: '#1F2329',
                    whiteSpace: 'nowrap',
                  }}
                  onClick={() => {
                    setMenuPos(null);
                    if (item.href) {
                      window.open(item.href, '_blank');
                    } else {
                      onConsult();
                    }
                  }}
                >
                  {item.label}
                </div>
              ))}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

// 节点更多菜单组件
function NodeMoreMenu({ 
  nodeType, 
  onCopy, 
  onDelete 
}: { 
  nodeType: 'trigger' | 'action';
  onCopy: () => void;
  onDelete: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);

  const showMenu = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setMenuPos({
      top: rect.bottom + 4,
      left: rect.left + rect.width / 2,
    });
  }, []);

  const hideMenu = useCallback(() => {
    setMenuPos(null);
  }, []);

  // 点击外部关闭菜单
  useEffect(() => {
    if (!menuPos) return;
    
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current && 
        !menuRef.current.contains(e.target as Node) &&
        btnRef.current &&
        !btnRef.current.contains(e.target as Node)
      ) {
        hideMenu();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuPos, hideMenu]);

  return (
    <>
      <button 
        ref={btnRef}
        onClick={showMenu}
        className="ml-auto p-1 hover:bg-gray-100 rounded transition-colors flex-shrink-0"
      >
        <MoreVertical className="w-4 h-4 text-gray-400" />
      </button>
      {menuPos &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: menuPos.top,
              left: menuPos.left,
              transform: 'translateX(-50%)',
              zIndex: 9999,
            }}
          >
            <div
              style={{
                backgroundColor: '#fff',
                borderRadius: '8px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                border: '1px solid #E5E6EB',
                padding: '4px 0',
                minWidth: '120px',
              }}
            >
              <div
                className="cursor-pointer transition-colors hover:bg-[#F2F3F5] flex items-center gap-2"
                style={{
                  padding: '8px 16px',
                  fontSize: '13px',
                  color: '#1F2329',
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  hideMenu();
                  onCopy();
                }}
              >
                <Copy className="w-4 h-4" />
                <span>复制</span>
              </div>
              <div
                className="cursor-pointer transition-colors hover:bg-[#F2F3F5] flex items-center gap-2"
                style={{
                  padding: '8px 16px',
                  fontSize: '13px',
                  color: '#FF3B30',
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  hideMenu();
                  onDelete();
                }}
              >
                <Trash2 className="w-4 h-4" style={{ color: '#FF3B30' }} />
                <span>删除</span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export function AutomationFlowEditor({ onBack, onPublish, template }: AutomationFlowEditorProps) {
  const [showTriggerSelector, setShowTriggerSelector] = useState(false);
  const [showActionSelector, setShowActionSelector] = useState(false);
  const [showTimingConfig, setShowTimingConfig] = useState(false);
  const [showAttendancePunchConfig, setShowAttendancePunchConfig] = useState(false);
  const [attendancePunchTrigger, setAttendancePunchTrigger] = useState('employee_punch');
  const [showWebhookConfig, setShowWebhookConfig] = useState(false);
  const [showDataAssetConfig, setShowDataAssetConfig] = useState(false);
  const [flowName, setFlowName] = useState(template?.flowName || '新建自动化流程');
  const [isEditingName, setIsEditingName] = useState(false);
  const [rightPanelView, setRightPanelView] = useState<'trigger' | 'checklist' | 'version' | 'record' | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showConsultModal, setShowConsultModal] = useState(false);
  const [showDebugDrawer, setShowDebugDrawer] = useState(false);
  const [showChecklistDrawer, setShowChecklistDrawer] = useState(false);
  const [showHistoryVersionDrawer, setShowHistoryVersionDrawer] = useState(false);
  const [showExecutionRecordDrawer, setShowExecutionRecordDrawer] = useState(false);

  // 动作配置状态
  const [showActionConfig, setShowActionConfig] = useState(false);
  const [selectedAction, setSelectedAction] = useState<ActionInfo | null>(null);
  const [activeActionNodeIndex, setActiveActionNodeIndex] = useState<number | null>(null);

  // 条件分支配置状态
  const [showConditionBranchConfig, setShowConditionBranchConfig] = useState(false);

  // 循环配置状态
  const [showLoopConfig, setShowLoopConfig] = useState(false);

  // 并行分支配置状态
  const [showParallelBranchConfig, setShowParallelBranchConfig] = useState(false);

  // 已配置的触发器数据（模板可预设）
  const [triggerConfig, setTriggerConfig] = useState<TriggerConfigData | null>(
    template?.trigger
      ? {
          type: template.trigger.type,
          name: template.trigger.name,
          summary: template.trigger.summary,
          iconType: template.trigger.iconType,
        }
      : null
  );

  // 版本历史
  const formatTime = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  };

  const [versions, setVersions] = useState<VersionEntry[]>([
    { id: '1', name: '版本1', savedAt: formatTime(), isEditing: true }
  ]);
  const [lastSavedTime, setLastSavedTime] = useState(formatTime());

  // 保存操作
  const handleSave = () => {
    const time = formatTime();
    setLastSavedTime(time);
    setVersions(prev => {
      // 将之前编辑中的版本标记为非编辑中
      const cleared = prev.map(v => ({ ...v, isEditing: false }));
      // 新增一个版本记录
      const newVersion: VersionEntry = {
        id: (prev.length + 1).toString(),
        name: `版本${prev.length + 1}`,
        savedAt: time,
        isEditing: true,
      };
      return [newVersion, ...cleared];
    });
    toast.success('保存成功');
  };

  // 发布操作
  const handlePublish = () => {
    // 生成描述摘要
    let description = '';
    if (triggerConfig) {
      const actionDesc = actionNodes
        .filter(n => n.configured && n.actionInfo)
        .map(n => n.actionInfo!.title)
        .join('、');
      description = `当${triggerConfig.name}时${actionDesc ? `，就${actionDesc}` : ''}`;
    }
    // 回调给父组件
    if (onPublish) {
      onPublish(flowName, description);
    }
  };

  // 重命名版本
  const handleRenameVersion = (id: string, newName: string) => {
    setVersions(prev => prev.map(v => v.id === id ? { ...v, name: newName } : v));
  };

  // 动作节点数组（模板可预设已配置的动作节点）
  const [actionNodes, setActionNodes] = useState<Array<ActionNodeData>>(() => {
    if (template?.action) {
      return [{
        id: '1',
        type: 'empty',
        configured: true,
        actionInfo: {
          id: template.action.id,
          title: template.action.title,
          category: template.action.category,
          iconUrl: template.action.iconUrl,
          icon: template.action.icon,
          bgColor: template.action.bgColor,
        },
      }];
    }
    return [{ id: '1', type: 'empty', configured: false }];
  });

  // 添加新的动作节点
  const addActionNode = (afterIndex: number) => {
    const newNode: ActionNodeData = { id: Date.now().toString(), type: 'empty', configured: false };
    setActionNodes(prev => {
      const updated = [...prev];
      updated.splice(afterIndex + 1, 0, newNode);
      return updated;
    });
  };

  // 条件分支：添加分支
  const addBranchToNode = (nodeIndex: number) => {
    setActionNodes(prev => {
      const updated = [...prev];
      const node = updated[nodeIndex];
      if (node.branches) {
        const nonDefaultCount = node.branches.filter(b => !b.isDefault).length;
        const newBranch: BranchData = {
          id: Date.now().toString(),
          name: `分支${nonDefaultCount + 1}`,
          isDefault: false,
        };
        const defaultIdx = node.branches.findIndex(b => b.isDefault);
        const newBranches = [...node.branches];
        if (defaultIdx >= 0) {
          newBranches.splice(defaultIdx, 0, newBranch);
        } else {
          newBranches.push(newBranch);
        }
        updated[nodeIndex] = { ...node, branches: newBranches };
      }
      return updated;
    });
  };

  // 并行分支：添加分支
  const addParallelBranchToNode = (nodeIndex: number) => {
    setActionNodes(prev => {
      const updated = [...prev];
      const node = updated[nodeIndex];
      if (node.branches) {
        const newBranch: BranchData = {
          id: Date.now().toString(),
          name: `分支${node.branches.length + 1}`,
          isDefault: false,
        };
        updated[nodeIndex] = { ...node, branches: [...node.branches, newBranch] };
      }
      return updated;
    });
  };

  // 并行分支：为某个分支添加动作节点
  const addActionToBranch = (nodeIndex: number, branchId: string) => {
    setActionNodes(prev => {
      const updated = [...prev];
      const node = updated[nodeIndex];
      const ba = { ...(node.branchActions || {}) };
      const existing = ba[branchId] || [];
      ba[branchId] = [...existing, `ba_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`];
      updated[nodeIndex] = { ...node, branchActions: ba };
      return updated;
    });
  };

  // 条件/并行分支：更新分支数据
  const updateNodeBranches = (nodeIndex: number, newBranches: BranchData[]) => {
    setActionNodes(prev => {
      const updated = [...prev];
      updated[nodeIndex] = { ...updated[nodeIndex], branches: newBranches };
      return updated;
    });
  };

  // 处理选择执行动作（区分普通动作和结构型逻辑工具）
  const handleSelectAction = (action: ActionInfo) => {
    if (action.id === 'condition' && activeActionNodeIndex !== null) {
      // 条件分支
      setActionNodes(prev => {
        const updated = [...prev];
        updated[activeActionNodeIndex] = {
          ...updated[activeActionNodeIndex],
          type: 'condition_branch',
          configured: true,
          actionInfo: action,
          branches: [
            { id: 'b1', name: '分支1', isDefault: false },
            { id: 'b2', name: '默认分支', isDefault: true },
          ],
        };
        // 确保条件分支后有至少一个空动作节点
        const hasEmptyAfter = updated.slice(activeActionNodeIndex + 1).some(n => n.type === 'empty');
        if (!hasEmptyAfter) {
          updated.splice(activeActionNodeIndex + 1, 0, {
            id: Date.now().toString(),
            type: 'empty',
            configured: false,
          });
        }
        return updated;
      });
      setShowActionSelector(false);
      setShowConditionBranchConfig(true);
    } else if (action.id === 'parallel' && activeActionNodeIndex !== null) {
      // 并行分支
      setActionNodes(prev => {
        const updated = [...prev];
        updated[activeActionNodeIndex] = {
          ...updated[activeActionNodeIndex],
          type: 'parallel_branch',
          configured: true,
          actionInfo: action,
          branches: [
            { id: 'pb1', name: '分支1', isDefault: false },
            { id: 'pb2', name: '分支2', isDefault: false },
          ],
          branchActions: {},
        };
        return updated;
      });
      setShowActionSelector(false);
      setShowParallelBranchConfig(true);
    } else if (action.id === 'loop' && activeActionNodeIndex !== null) {
      // 循环 - 不自动增加后续节点，循环体内已包含动作节点
      setActionNodes(prev => {
        const updated = [...prev];
        updated[activeActionNodeIndex] = {
          ...updated[activeActionNodeIndex],
          type: 'loop',
          configured: true,
          actionInfo: action,
        };
        return updated;
      });
      setShowActionSelector(false);
      setShowLoopConfig(true);
    } else {
      // 普通动作 - 保存到节点并同步画布
      setSelectedAction(action);
      if (activeActionNodeIndex !== null) {
        setActionNodes(prev => {
          const updated = [...prev];
          updated[activeActionNodeIndex] = {
            ...updated[activeActionNodeIndex],
            configured: true,
            actionInfo: action,
          };
          return updated;
        });
      }
      setShowActionSelector(false);
      setShowActionConfig(true);
    }
  };

  // 计算步骤编号
  const computeStepNumbers = () => {
    const result: Array<{ main: number; branches?: number[]; branchActionSteps?: number[][]; loopBody?: number }> = [];
    let step = 2;
    for (const node of actionNodes) {
      if (node.type === 'parallel_branch' && node.branches) {
        const mainStep = step++;
        const branchActionSteps: number[][] = [];
        node.branches.forEach(b => {
          const actions = node.branchActions?.[b.id] || [];
          branchActionSteps.push(actions.map(() => step++));
        });
        result.push({ main: mainStep, branchActionSteps });
      } else if (node.type === 'condition_branch' && node.branches) {
        const mainStep = step++;
        const branchSteps = node.branches.map(() => step++);
        result.push({ main: mainStep, branches: branchSteps });
      } else if (node.type === 'loop') {
        const mainStep = step++;
        const loopBodyStep = step++;
        result.push({ main: mainStep, loopBody: loopBodyStep });
      } else {
        result.push({ main: step++ });
      }
    }
    return result;
  };
  const stepNumbers = computeStepNumbers();

  // 条件分支图标URL
  const CONDITION_BRANCH_ICON = 'https://img.alicdn.com/imgextra/i2/O1CN01FBR1wx1D1UmhaYQxD_!!6000000000156-55-tps-24-24.svg';
  const BRANCH_NODE_W = 200;
  const BRANCH_GAP = 100;

  // 并行分支图标URL & 布局常量
  const PARALLEL_BRANCH_ICON = 'https://img.alicdn.com/imgextra/i3/O1CN01OiX3st1XzlDPQd4OV_!!6000000002995-55-tps-24-24.svg';
  const PBRANCH_NODE_W = 240;
  const PBRANCH_GAP = 60;

  // 循环图标URL & 布局常量
  const LOOP_ICON = 'https://img.alicdn.com/imgextra/i3/O1CN01ZyKAQ61iAQb6EYPru_!!6000000004372-55-tps-24-24.svg';
  const LOOP_W = 640;
  const LOOP_MAIN_X = 320;   // 主流程线X = 容器中心，与画布其他节点对齐
  const LOOP_LEFT_X = 100;   // 左侧回环线X
  const LOOP_RIGHT_X = 520;  // 右侧垂直线X (200px right of main, 动作节点中心)
  const LOOP_ACTION_W = 240; // 循环体内动作节点宽度

  // 点击画布触发节点：如果已配置则打开对应配置侧边栏，否则打开选择器
  const handleTriggerNodeClick = () => {
    if (triggerConfig) {
      // 根据已配置的类型重新打开对应配置侧边栏
      switch (triggerConfig.iconType) {
        case 'timing':
          setShowTimingConfig(true);
          break;
        case 'employee_punch':
        case 'result_modified':
        case 'cheat_punch':
          setAttendancePunchTrigger(triggerConfig.type);
          setShowAttendancePunchConfig(true);
          break;
        case 'webhook':
          setShowWebhookConfig(true);
          break;
        case 'data_asset':
          setShowDataAssetConfig(true);
          break;
      }
    } else {
      setShowTriggerSelector(true);
    }
  };

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: '#F2F2F6' }}>
      {/* 顶部标题栏 */}
      <div className="flex items-center justify-between flex-shrink-0" style={{ height: '52px', padding: '0 24px 0 8px', backgroundColor: '#F2F2F6' }}>
        {/* 左侧域 */}
        <div className="flex items-center gap-3 flex-1">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-black/5 rounded transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2">
              {isEditingName ? (
                <input
                  type="text"
                  value={flowName}
                  onChange={(e) => setFlowName(e.target.value)}
                  onBlur={() => setIsEditingName(false)}
                  onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                  className="outline-none bg-white text-gray-900"
                  style={{
                    width: '370px',
                    height: '28px',
                    fontSize: '15px',
                    padding: '0 8px',
                    borderRadius: '4px',
                    border: '1px solid #0089FF',
                  }}
                  autoFocus
                />
              ) : (
                <>
                  <h1 className="text-gray-900" style={{ fontSize: '15px' }}>{flowName}</h1>
                  <button 
                    onClick={() => setIsEditingName(true)}
                    className="p-1 hover:bg-black/5 rounded transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-gray-500" />
                  </button>
                </>
              )}
            </div>
            {triggerConfig && (
              <span className="text-gray-400" style={{ fontSize: '12px', lineHeight: '16px' }}>
                当{triggerConfig.name}时{actionNodes.filter(n => n.configured && n.actionInfo).map(n => n.actionInfo!.title).join('、') ? `，就${actionNodes.filter(n => n.configured && n.actionInfo).map(n => n.actionInfo!.title).join('、')}` : ''}
              </span>
            )}
            {!template && (
              <span className="text-gray-400" style={{ fontSize: '12px', lineHeight: '16px' }}>未发布 | 草稿保存于 {lastSavedTime}</span>
            )}
          </div>
        </div>

        {/* 右侧按钮组 */}
        <div className="flex items-center gap-2">
          {/* 帮助菜单 */}
          <HelpMenuButton onConsult={() => setShowConsultModal(true)} />
          {/* 调试 */}
          <PortalTooltipButton
            icon={<DebugIcon className="text-gray-600" style={{ width: '16px', height: '16px' }} />}
            label="调试"
            onClick={() => setShowDebugDrawer(true)}
          />
          {/* 检查清单 */}
          <PortalTooltipButton
            icon={<ChecklistIcon className="text-gray-600" style={{ width: '16px', height: '16px' }} />}
            label="检查清单"
            onClick={() => setShowChecklistDrawer(true)}
          />
          {/* 历史版本 */}
          <PortalTooltipButton
            icon={<HistoryVersionIcon className="text-gray-600" style={{ width: '16px', height: '16px' }} />}
            label="历史版本"
            onClick={() => setShowHistoryVersionDrawer(true)}
          />

          <button onClick={() => setShowExecutionRecordDrawer(true)} className="flex items-center justify-center gap-2 px-4 border border-gray-300 rounded hover:bg-black/5 transition-colors bg-white" style={{ height: '32px', borderRadius: '5px', lineHeight: '32px' }}>
            <History className="w-4 h-4" />
            <span style={{ fontSize: '13px' }}>执行记录</span>
          </button>
          
          <button onClick={handleSave} className="flex items-center justify-center px-4 border border-gray-300 rounded hover:bg-black/5 transition-colors bg-white" style={{ height: '32px', borderRadius: '5px', lineHeight: '32px' }}>
            <span style={{ fontSize: '13px' }}>保存</span>
          </button>
          
          <button onClick={handlePublish} className="flex items-center justify-center px-4 text-white rounded hover:opacity-90 transition-opacity" style={{ height: '32px', borderRadius: '5px', backgroundColor: '#0089FF', lineHeight: '32px' }}>
            <span style={{ fontSize: '13px' }}>发布</span>
          </button>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* 流程画布区域 */}
        <div className="flex-1 overflow-auto relative" style={{ backgroundColor: '#F2F2F6' }}>
          {/* 工具栏 - 右上角 */}
          <div className="absolute top-4 right-4 z-10 flex items-center bg-white rounded-lg px-3 shadow-sm" style={{ height: '40px' }}>
            <div className="flex items-center gap-3">
              <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                <RotateCcw className="w-4 h-4 text-gray-600" />
              </button>
              <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                <RotateCcw className="w-4 h-4 text-gray-600 transform scale-x-[-1]" />
              </button>
              
              <div className="w-px h-5 bg-gray-300"></div>
              
              <div className="flex items-center gap-2">
                <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                  <span className="text-gray-600">−</span>
                </button>
                <span className="text-sm text-gray-600 min-w-[40px] text-center">100%</span>
                <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          {/* 流程节点区域 */}
          <div className="flex flex-col items-center pt-16 pb-12">
            {/* 开始节点 - 宽扁横向矩形 */}
            <div
              className="bg-white shadow-sm border border-gray-200 flex items-center hover:shadow-md transition-shadow cursor-pointer"
              style={{ width: '240px', height: '56px', borderRadius: '8px', padding: '0 12px' }}
              onClick={handleTriggerNodeClick}
            >
              {triggerConfig ? (
                <>
                  <TriggerNodeIcon iconType={triggerConfig.iconType} />
                  <div className="ml-3 flex-1 overflow-hidden" style={{ minWidth: 0 }}>
                    <div className="text-gray-900 whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '13px' }}>
                      1. {triggerConfig.name}
                    </div>
                    {triggerConfig.summary && (
                      <div className="whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '12px', color: '#0089FF', lineHeight: '18px', marginTop: '2px' }}>
                        {triggerConfig.summary}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div
                    className="w-8 h-8 border-2 border-dashed rounded flex-shrink-0"
                    style={{ borderColor: '#C9CDD4', backgroundColor: '#F2F2F6' }}
                  ></div>
                  <span className="ml-3 whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '14px', color: '#000', fontWeight: 'bold' }}>1. 选择触发条件</span>
                </>
              )}
            </div>

            {/* 连接线 */}
            <div className="flex flex-col items-center" style={{ height: '40px' }}>
              <div className="w-px flex-1 bg-gray-300"></div>
              <button
                className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-gray-300 transition-colors"
                onClick={() => addActionNode(-1)}
              >
                <Plus className="w-4 h-4 text-gray-500" />
              </button>
              <div className="w-px flex-1 bg-gray-300"></div>
            </div>

            {/* 动作节点 */}
            {actionNodes.map((node, index) => {
              const stepInfo = stepNumbers[index];

              // ====== 条件分支节点 ======
              if (node.type === 'condition_branch' && node.branches && stepInfo.branches) {
                const branchCount = node.branches.length;
                const totalW = branchCount * BRANCH_NODE_W + (branchCount - 1) * BRANCH_GAP;
                const firstCenter = BRANCH_NODE_W / 2;
                const lastCenter = totalW - BRANCH_NODE_W / 2;

                return (
                  <div key={node.id} className="flex flex-col items-center">
                    {/* 条件分支主节点 - 蓝色激活边框 */}
                    <div
                      className="bg-white cursor-pointer"
                      style={{
                        width: '280px',
                        borderRadius: '8px',
                        border: '2px solid #0089FF',
                        boxShadow: '0 0 0 3px rgba(0,137,255,0.12)',
                        padding: '12px',
                      }}
                      onClick={() => {
                        setActiveActionNodeIndex(index);
                        setShowConditionBranchConfig(true);
                      }}
                    >
                      <div className="flex items-center">
                        <img src={CONDITION_BRANCH_ICON} alt="条件分支" className="w-5 h-5 flex-shrink-0" />
                        <span className="ml-2 whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '13px', fontWeight: 'bold', color: '#1F2329' }}>
                          {stepInfo.main}. 条件分支
                        </span>
                        <NodeMoreMenu
                          nodeType="action"
                          onCopy={() => {
                            const newNode = { ...node, id: Date.now().toString(), branches: node.branches?.map(b => ({ ...b, id: Date.now().toString() + b.id })) };
                            setActionNodes(prev => {
                              const updated = [...prev];
                              updated.splice(index + 1, 0, newNode);
                              return updated;
                            });
                          }}
                          onDelete={() => {
                            if (actionNodes.length > 1) {
                              setActionNodes(prev => prev.filter(n => n.id !== node.id));
                            }
                          }}
                        />
                      </div>
                      <div className="truncate" style={{ fontSize: '12px', color: '#86909C', marginTop: '4px' }}>
                        通过条件判断，执行不同的分支
                      </div>
                      <button
                        className="w-full mt-2 border border-gray-200 rounded bg-white hover:bg-gray-50 transition-colors flex items-center justify-center"
                        style={{ height: '30px', fontSize: '12px', color: '#595959', borderRadius: '4px' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          addBranchToNode(index);
                        }}
                      >
                        添加分支
                      </button>
                    </div>

                    {/* 主节点下方 + 按钮 */}
                    <div className="flex flex-col items-center" style={{ height: '40px' }}>
                      <div className="w-px flex-1 bg-gray-300" />
                      <button
                        className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-gray-300 transition-colors"
                        onClick={() => addActionNode(index)}
                      >
                        <Plus className="w-4 h-4 text-gray-500" />
                      </button>
                      <div className="w-px flex-1 bg-gray-300" />
                    </div>

                    {/* 分支区域 */}
                    <div style={{ width: `${totalW}px` }} className="flex flex-col items-center">
                      {/* 分叉连接线 */}
                      <div style={{ position: 'relative', width: '100%', height: '20px' }}>
                        {/* 水平线 */}
                        <div style={{
                          position: 'absolute', top: 0,
                          left: `${firstCenter}px`,
                          width: `${lastCenter - firstCenter}px`,
                          height: '1px', backgroundColor: '#D1D5DB',
                        }} />
                        {/* 每个分支的下垂线 */}
                        {node.branches.map((_, bi) => (
                          <div
                            key={bi}
                            style={{
                              position: 'absolute', top: 0,
                              left: `${bi * (BRANCH_NODE_W + BRANCH_GAP) + BRANCH_NODE_W / 2}px`,
                              width: '1px', height: '20px', backgroundColor: '#D1D5DB',
                            }}
                          />
                        ))}
                      </div>

                      {/* 分支节点并排 */}
                      <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between' }}>
                        {node.branches.map((branch, bi) => (
                          <div key={branch.id} className="flex flex-col items-center" style={{ width: `${BRANCH_NODE_W}px` }}>
                            {/* 分支节点卡片 */}
                            <div
                              className="bg-white shadow-sm border border-gray-200 flex items-center hover:shadow-md transition-shadow cursor-pointer"
                              style={{ width: `${BRANCH_NODE_W}px`, height: '56px', borderRadius: '8px', padding: '0 10px' }}
                              onClick={() => {
                                setActiveActionNodeIndex(index);
                                setShowConditionBranchConfig(true);
                              }}
                            >
                              {/* IF / ELSE 标签 */}
                              {branch.isDefault ? (
                                <span
                                  className="flex-shrink-0 mr-1.5"
                                  style={{
                                    backgroundColor: '#E8F3FF', color: '#0089FF',
                                    padding: '1px 6px', borderRadius: '3px',
                                    fontSize: '11px', fontWeight: 600, fontStyle: 'italic',
                                  }}
                                >
                                  ELSE
                                </span>
                              ) : (
                                <span
                                  className="flex-shrink-0 mr-1.5"
                                  style={{
                                    backgroundColor: '#F2F3F5', color: '#86909C',
                                    padding: '1px 6px', borderRadius: '3px',
                                    fontSize: '11px', fontWeight: 600, fontStyle: 'italic',
                                  }}
                                >
                                  IF
                                </span>
                              )}
                              <span className="whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '13px', color: '#000', fontWeight: 'bold' }}>
                                {stepInfo.branches![bi]}. {branch.name}
                              </span>
                              <NodeMoreMenu
                                nodeType="action"
                                onCopy={() => {
                                  if (!branch.isDefault) {
                                    const newBranch: BranchData = { ...branch, id: Date.now().toString(), name: `${branch.name} 副本` };
                                    setActionNodes(prev => {
                                      const updated = [...prev];
                                      const nd = updated[index];
                                      if (nd.branches) {
                                        const newBranches = [...nd.branches];
                                        newBranches.splice(bi + 1, 0, newBranch);
                                        updated[index] = { ...nd, branches: newBranches };
                                      }
                                      return updated;
                                    });
                                  }
                                }}
                                onDelete={() => {
                                  if (!branch.isDefault && node.branches && node.branches.filter(b => !b.isDefault).length > 1) {
                                    setActionNodes(prev => {
                                      const updated = [...prev];
                                      const nd = updated[index];
                                      if (nd.branches) {
                                        updated[index] = { ...nd, branches: nd.branches.filter(b => b.id !== branch.id) };
                                      }
                                      return updated;
                                    });
                                  }
                                }}
                              />
                            </div>

                            {/* 分支下方 + 按钮 */}
                            <div className="flex flex-col items-center" style={{ height: '40px' }}>
                              <div className="w-px flex-1 bg-gray-300" />
                              <button className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-gray-300 transition-colors">
                                <Plus className="w-4 h-4 text-gray-500" />
                              </button>
                              <div className="w-px flex-1 bg-gray-300" />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* 汇合连接线 */}
                      <div style={{ position: 'relative', width: '100%', height: '20px' }}>
                        {/* 每个分支的上升线 */}
                        {node.branches.map((_, bi) => (
                          <div
                            key={bi}
                            style={{
                              position: 'absolute', top: 0,
                              left: `${bi * (BRANCH_NODE_W + BRANCH_GAP) + BRANCH_NODE_W / 2}px`,
                              width: '1px', height: '10px', backgroundColor: '#D1D5DB',
                            }}
                          />
                        ))}
                        {/* 水平汇合线 */}
                        <div style={{
                          position: 'absolute', top: '10px',
                          left: `${firstCenter}px`,
                          width: `${lastCenter - firstCenter}px`,
                          height: '1px', backgroundColor: '#D1D5DB',
                        }} />
                        {/* 中心向下线 */}
                        <div style={{
                          position: 'absolute', top: '10px',
                          left: '50%',
                          width: '1px', height: '10px', backgroundColor: '#D1D5DB',
                        }} />
                      </div>
                    </div>

                    {/* 汇合后 + 按钮 */}
                    <div className="flex flex-col items-center" style={{ height: '40px' }}>
                      <div className="w-px flex-1 bg-gray-300" />
                      <button
                        className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-gray-300 transition-colors"
                        onClick={() => addActionNode(index)}
                      >
                        <Plus className="w-4 h-4 text-gray-500" />
                      </button>
                      <div className="w-px flex-1 bg-gray-300" />
                    </div>
                  </div>
                );
              }

              // ====== 并行分支节点 ======
              if (node.type === 'parallel_branch' && node.branches) {
                const pBranchCount = node.branches.length;
                const pTotalW = pBranchCount * PBRANCH_NODE_W + (pBranchCount - 1) * PBRANCH_GAP;
                const pFirstCenter = PBRANCH_NODE_W / 2;
                const pLastCenter = pTotalW - PBRANCH_NODE_W / 2;
                const bActionSteps = stepInfo.branchActionSteps || [];

                return (
                  <div key={node.id} className="flex flex-col items-center">
                    {/* 并行分支主节点 - 蓝色激活边框 */}
                    <div
                      className="bg-white cursor-pointer"
                      style={{
                        width: '280px',
                        borderRadius: '8px',
                        border: '2px solid #0089FF',
                        boxShadow: '0 0 0 3px rgba(0,137,255,0.12)',
                        padding: '12px',
                      }}
                      onClick={() => {
                        setActiveActionNodeIndex(index);
                        setShowParallelBranchConfig(true);
                      }}
                    >
                      <div className="flex items-center">
                        <img src={PARALLEL_BRANCH_ICON} alt="并行分支" className="w-5 h-5 flex-shrink-0" />
                        <span className="ml-2 whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '13px', fontWeight: 'bold', color: '#1F2329' }}>
                          {stepInfo.main}. 并行分支
                        </span>
                        <NodeMoreMenu
                          nodeType="action"
                          onCopy={() => {
                            const newNode = { ...node, id: Date.now().toString(), branches: node.branches?.map(b => ({ ...b, id: Date.now().toString() + b.id })), branchActions: { ...(node.branchActions || {}) } };
                            setActionNodes(prev => {
                              const updated = [...prev];
                              updated.splice(index + 1, 0, newNode);
                              return updated;
                            });
                          }}
                          onDelete={() => {
                            if (actionNodes.length > 1) {
                              setActionNodes(prev => prev.filter(n => n.id !== node.id));
                            }
                          }}
                        />
                      </div>
                      <div className="truncate" style={{ fontSize: '12px', color: '#86909C', marginTop: '4px' }}>
                        同时执行所有分支操作
                      </div>
                      <button
                        className="w-full mt-2 border border-gray-200 rounded bg-white hover:bg-gray-50 transition-colors flex items-center justify-center"
                        style={{ height: '30px', fontSize: '12px', color: '#595959', borderRadius: '4px' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          addParallelBranchToNode(index);
                        }}
                      >
                        添加分支
                      </button>
                    </div>

                    {/* 主节点下方连接线 */}
                    <div className="flex flex-col items-center" style={{ height: '24px' }}>
                      <div className="w-px flex-1 bg-gray-300" />
                    </div>

                    {/* 分支区域 */}
                    <div style={{ width: `${pTotalW}px` }} className="flex flex-col items-center">
                      {/* 分叉连接线 */}
                      <div style={{ position: 'relative', width: '100%', height: '20px' }}>
                        {/* 水平线 */}
                        <div style={{
                          position: 'absolute', top: 0,
                          left: `${pFirstCenter}px`,
                          width: `${pLastCenter - pFirstCenter}px`,
                          height: '1px', backgroundColor: '#D1D5DB',
                        }} />
                        {/* 每个分支的下垂线 */}
                        {node.branches.map((_, bi) => (
                          <div
                            key={bi}
                            style={{
                              position: 'absolute', top: 0,
                              left: `${bi * (PBRANCH_NODE_W + PBRANCH_GAP) + PBRANCH_NODE_W / 2}px`,
                              width: '1px', height: '20px', backgroundColor: '#D1D5DB',
                            }}
                          />
                        ))}
                      </div>

                      {/* 分支内容列 */}
                      <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        {node.branches.map((branch, bi) => {
                          const branchActionIds = node.branchActions?.[branch.id] || [];
                          const branchSteps = bActionSteps[bi] || [];

                          return (
                            <div key={branch.id} className="flex flex-col items-center" style={{ width: `${PBRANCH_NODE_W}px` }}>
                              {/* 分支文字标签 */}
                              <span style={{ fontSize: '12px', color: '#C0C4CC', marginBottom: '8px', marginTop: '4px' }}>
                                {branch.name}
                              </span>

                              {/* 已添加的动作节点卡片 */}
                              {branchActionIds.map((actionId, ai) => (
                                <div key={actionId} className="flex flex-col items-center w-full">
                                  {/* (+) 按钮 - 节点间 */}
                                  <div className="flex flex-col items-center" style={{ height: '36px' }}>
                                    <div className="w-px flex-1 bg-gray-300" />
                                    <button
                                      className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-gray-300 transition-colors"
                                      onClick={() => addActionToBranch(index, branch.id)}
                                    >
                                      <Plus className="w-3.5 h-3.5 text-gray-500" />
                                    </button>
                                    <div className="w-px flex-1 bg-gray-300" />
                                  </div>
                                  {/* 动作节点卡片 */}
                                  <div
                                    className="bg-white shadow-sm border border-gray-200 flex items-center hover:shadow-md transition-shadow cursor-pointer"
                                    style={{ width: `${PBRANCH_NODE_W}px`, height: '56px', borderRadius: '8px', padding: '0 10px' }}
                                    onClick={() => {
                                      // TODO: open action selector for this branch action
                                    }}
                                  >
                                    <div
                                      className="w-8 h-8 border-2 border-dashed rounded flex-shrink-0"
                                      style={{ borderColor: '#C9CDD4', backgroundColor: '#F2F2F6' }}
                                    />
                                    <span className="ml-2 whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '13px', color: '#000', fontWeight: 'bold' }}>
                                      {branchSteps[ai] !== undefined ? `${branchSteps[ai]}. ` : ''}选择执行动作
                                    </span>
                                    <NodeMoreMenu
                                      nodeType="action"
                                      onCopy={() => addActionToBranch(index, branch.id)}
                                      onDelete={() => {
                                        setActionNodes(prev => {
                                          const updated = [...prev];
                                          const nd = updated[index];
                                          const ba = { ...(nd.branchActions || {}) };
                                          ba[branch.id] = (ba[branch.id] || []).filter(id => id !== actionId);
                                          updated[index] = { ...nd, branchActions: ba };
                                          return updated;
                                        });
                                      }}
                                    />
                                  </div>
                                </div>
                              ))}

                              {/* 底部 (+) 按钮 - 添加新动作 */}
                              <div className="flex flex-col items-center" style={{ height: '36px' }}>
                                <div className="w-px flex-1 bg-gray-300" />
                                <button
                                  className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-gray-300 transition-colors"
                                  onClick={() => addActionToBranch(index, branch.id)}
                                >
                                  <Plus className="w-3.5 h-3.5 text-gray-500" />
                                </button>
                                <div className="w-px flex-1 bg-gray-300" />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* 汇合连接线 */}
                      <div style={{ position: 'relative', width: '100%', height: '20px' }}>
                        {/* 每个分支的上升线 */}
                        {node.branches.map((_, bi) => (
                          <div
                            key={bi}
                            style={{
                              position: 'absolute', top: 0,
                              left: `${bi * (PBRANCH_NODE_W + PBRANCH_GAP) + PBRANCH_NODE_W / 2}px`,
                              width: '1px', height: '10px', backgroundColor: '#D1D5DB',
                            }}
                          />
                        ))}
                        {/* 水平汇合线 */}
                        <div style={{
                          position: 'absolute', top: '10px',
                          left: `${pFirstCenter}px`,
                          width: `${pLastCenter - pFirstCenter}px`,
                          height: '1px', backgroundColor: '#D1D5DB',
                        }} />
                        {/* 中心向下线 */}
                        <div style={{
                          position: 'absolute', top: '10px',
                          left: '50%',
                          width: '1px', height: '10px', backgroundColor: '#D1D5DB',
                        }} />
                      </div>
                    </div>

                    {/* 汇合后 + 按钮 */}
                    <div className="flex flex-col items-center" style={{ height: '40px' }}>
                      <div className="w-px flex-1 bg-gray-300" />
                      <button
                        className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-gray-300 transition-colors"
                        onClick={() => addActionNode(index)}
                      >
                        <Plus className="w-4 h-4 text-gray-500" />
                      </button>
                      <div className="w-px flex-1 bg-gray-300" />
                    </div>
                  </div>
                );
              }

              // ====== 循环节点 ======
              if (node.type === 'loop' && stepInfo.loopBody !== undefined) {
                // 循环体布局Y坐标
                const LB_TOP_Y = 0;      // 顶部水平线（折点处）
                const LB_PLUS1_Y = 40;   // 右分支 (+) 按钮中心
                const LB_ACTION_Y = 76;  // 动作节点顶部
                const LB_ACTION_BOT = LB_ACTION_Y + 56; // 动作节点底部
                const LB_PLUS2_Y = LB_ACTION_BOT + 28;  // 动作节点下方 (+) 中心
                const LB_BOTTOM_Y = LB_PLUS2_Y + 36;    // 底部水平线
                const LB_TOTAL_H = LB_BOTTOM_Y + 30;    // 容器总高度（主线继续向下）

                return (
                  <div key={node.id} className="flex flex-col items-center">
                    {/* 循环主节点 - 蓝色激活边框 */}
                    <div
                      className="bg-white cursor-pointer"
                      style={{
                        width: '280px',
                        borderRadius: '8px',
                        border: '2px solid #0089FF',
                        boxShadow: '0 0 0 3px rgba(0,137,255,0.12)',
                        padding: '12px',
                      }}
                      onClick={() => {
                        setActiveActionNodeIndex(index);
                        setShowLoopConfig(true);
                      }}
                    >
                      <div className="flex items-center">
                        <img src={LOOP_ICON} alt="循环" className="w-5 h-5 flex-shrink-0" />
                        <span className="ml-2 whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '13px', fontWeight: 'bold', color: '#1F2329' }}>
                          {stepInfo.main}. 循环
                        </span>
                        <NodeMoreMenu
                          nodeType="action"
                          onCopy={() => {
                            const newNode = { ...node, id: Date.now().toString() };
                            setActionNodes(prev => {
                              const updated = [...prev];
                              updated.splice(index + 1, 0, newNode);
                              return updated;
                            });
                          }}
                          onDelete={() => {
                            if (actionNodes.length > 1) {
                              setActionNodes(prev => prev.filter(n => n.id !== node.id));
                            }
                          }}
                        />
                      </div>
                      <div className="truncate" style={{ fontSize: '12px', color: '#86909C', marginTop: '4px' }}>
                        指定循环方式，循环执行
                      </div>
                    </div>

                    {/* 循环节点到折点的连接线（无加号按钮） */}
                    <div className="flex flex-col items-center" style={{ height: '24px' }}>
                      <div className="w-px flex-1 bg-gray-300" />
                    </div>

                    {/* 循环体容器 - 左侧回旋连线拓扑 */}
                    <div style={{ position: 'relative', width: `${LOOP_W}px`, height: `${LB_TOTAL_H}px` }}>

                      {/* === 矩形循环路径（左-上-右-下 四条边） === */}

                      {/* 顶部水平线（贯穿 左侧→右侧） */}
                      <div style={{ position: 'absolute', left: `${LOOP_LEFT_X}px`, top: `${LB_TOP_Y}px`, width: `${LOOP_RIGHT_X - LOOP_LEFT_X}px`, height: '1px', backgroundColor: '#D1D5DB' }} />

                      {/* 右侧垂直线（顶部→底部） */}
                      <div style={{ position: 'absolute', left: `${LOOP_RIGHT_X}px`, top: `${LB_TOP_Y}px`, width: '1px', height: `${LB_BOTTOM_Y - LB_TOP_Y}px`, backgroundColor: '#D1D5DB' }} />

                      {/* 底部水平线（右侧→左侧） */}
                      <div style={{ position: 'absolute', left: `${LOOP_LEFT_X}px`, top: `${LB_BOTTOM_Y}px`, width: `${LOOP_RIGHT_X - LOOP_LEFT_X}px`, height: '1px', backgroundColor: '#D1D5DB' }} />

                      {/* 左侧回环垂直线（底部→顶部，向上） */}
                      <div style={{ position: 'absolute', left: `${LOOP_LEFT_X}px`, top: `${LB_TOP_Y}px`, width: '1px', height: `${LB_BOTTOM_Y - LB_TOP_Y}px`, backgroundColor: '#D1D5DB' }} />

                      {/* === 主流程垂直线（分为上下两段，中间空心） === */}
                      {/* 下段：从底部水平线向下延伸到 (+) 按钮区域 */}
                      <div style={{ position: 'absolute', left: `${LOOP_MAIN_X}px`, top: `${LB_BOTTOM_Y}px`, width: '1px', height: `${LB_TOTAL_H - LB_BOTTOM_Y}px`, backgroundColor: '#D1D5DB' }} />

                      {/* === 方向箭头 === */}

                      {/* 顶部水平线右侧小箭头 → （折点右侧，指示流向动作节点） */}
                      <div style={{
                        position: 'absolute',
                        left: `${LOOP_MAIN_X + 12}px`,
                        top: `${LB_TOP_Y - 4}px`,
                        width: 0, height: 0,
                        borderTop: '5px solid transparent',
                        borderBottom: '5px solid transparent',
                        borderLeft: '7px solid #D1D5DB',
                      }} />

                      {/* 左侧回环线顶端向上箭头 ↑ */}
                      <div style={{
                        position: 'absolute',
                        left: `${LOOP_LEFT_X - 4}px`,
                        top: `${LB_TOP_Y - 5}px`,
                        width: 0, height: 0,
                        borderLeft: '5px solid transparent',
                        borderRight: '5px solid transparent',
                        borderBottom: '8px solid #D1D5DB',
                      }} />

                      {/* === "循环" 文字标签（左侧回环线旁） === */}
                      <div style={{
                        position: 'absolute',
                        left: `${LOOP_LEFT_X - 32}px`,
                        top: `${(LB_TOP_Y + LB_BOTTOM_Y) / 2 - 12}px`,
                        color: '#C9CDD4',
                        fontSize: '12px',
                        lineHeight: '20px',
                      }}>
                        循环
                      </div>

                      {/* === (+) 按钮 === */}

                      {/* 右分支上方 (+)（顶部水平线转下后） */}
                      <div style={{ position: 'absolute', left: `${LOOP_RIGHT_X - 14}px`, top: `${LB_PLUS1_Y - 14}px` }}>
                        <button className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors">
                          <Plus className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>

                      {/* 动作节点下方 (+) */}
                      <div style={{ position: 'absolute', left: `${LOOP_RIGHT_X - 14}px`, top: `${LB_PLUS2_Y - 14}px` }}>
                        <button className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors">
                          <Plus className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>

                      {/* 主线上 (+)（折点下方，连接到流程结束） */}
                      <div style={{ position: 'absolute', left: `${LOOP_MAIN_X - 14}px`, top: `${LB_BOTTOM_Y + 6}px` }}>
                        <button
                          className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors"
                          onClick={() => addActionNode(index)}
                        >
                          <Plus className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>

                      {/* === 循环体内动作节点 === */}
                      <div style={{
                        position: 'absolute',
                        left: `${LOOP_RIGHT_X - LOOP_ACTION_W / 2}px`,
                        top: `${LB_ACTION_Y}px`,
                      }}>
                        <div
                          className="bg-white shadow-sm border border-gray-200 flex items-center hover:shadow-md transition-shadow cursor-pointer"
                          style={{ width: `${LOOP_ACTION_W}px`, height: '56px', borderRadius: '8px', padding: '0 12px' }}
                          onClick={() => {
                            /* 将来可为循环体内动作节点打开 ActionSelector */
                          }}
                        >
                          <div
                            className="w-8 h-8 border-2 border-dashed rounded flex-shrink-0"
                            style={{ borderColor: '#C9CDD4', backgroundColor: '#F2F2F6' }}
                          />
                          <span className="ml-3 whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '13px', color: '#000', fontWeight: 'bold' }}>
                            {stepInfo.loopBody}. 选择执行动作
                          </span>
                          <NodeMoreMenu
                            nodeType="action"
                            onCopy={() => {}}
                            onDelete={() => {}}
                          />
                        </div>
                      </div>
                    </div>

                    {/* 循环体下方连接线（到流程结束或下一节点） */}
                    <div className="flex flex-col items-center" style={{ height: '10px' }}>
                      <div className="w-px flex-1 bg-gray-300" />
                    </div>
                  </div>
                );
              }

              // ====== 普通动作节点（空或已配置）======
              return (
                <div key={node.id} className="flex flex-col items-center">
                  <div
                    className="bg-white shadow-sm flex items-center hover:shadow-md transition-shadow cursor-pointer"
                    style={{
                      width: '240px',
                      height: '56px',
                      borderRadius: '8px',
                      padding: '0 12px',
                      border: node.configured && node.actionInfo
                        ? '2px solid #0089FF'
                        : '1px solid #E5E7EB',
                      boxShadow: node.configured && node.actionInfo
                        ? '0 0 0 3px rgba(0,137,255,0.12)'
                        : undefined,
                    }}
                    onClick={() => {
                      setActiveActionNodeIndex(index);
                      if (node.configured && node.actionInfo) {
                        // 已配置 → 直接打开 ActionConfig
                        setSelectedAction(node.actionInfo);
                        setShowActionConfig(true);
                      } else {
                        // 未配置 → 打开 ActionSelector
                        setShowActionSelector(true);
                      }
                    }}
                  >
                    {node.configured && node.actionInfo ? (
                      <>
                        {node.actionInfo.iconUrl ? (
                          <div className="w-8 h-8 bg-gray-100 rounded flex-shrink-0 flex items-center justify-center">
                            <img src={node.actionInfo.iconUrl} alt={node.actionInfo.title} className="w-5 h-5" />
                          </div>
                        ) : (
                          <div className={`w-8 h-8 ${node.actionInfo.bgColor || 'bg-blue-100'} rounded flex-shrink-0 flex items-center justify-center text-base`}>
                            {node.actionInfo.icon || '⚡'}
                          </div>
                        )}
                        <div className="ml-3 flex-1 overflow-hidden" style={{ minWidth: 0 }}>
                          <div className="text-gray-900 whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '13px' }}>
                            {stepInfo.main}. {node.actionInfo.title}
                          </div>
                          <div className="whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '12px', color: '#0089FF', lineHeight: '18px', marginTop: '2px' }}>
                            {node.actionInfo.category}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div
                          className="w-8 h-8 border-2 border-dashed rounded flex-shrink-0"
                          style={{ borderColor: '#C9CDD4', backgroundColor: '#F2F2F6' }}
                        />
                        <span className="ml-3 whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontSize: '14px', color: '#000', fontWeight: 'bold' }}>{stepInfo.main}. 选择执行动作</span>
                      </>
                    )}
                    <NodeMoreMenu
                      nodeType="action"
                      onCopy={() => {
                        const newNode: ActionNodeData = { ...node, id: Date.now().toString() };
                        setActionNodes(prev => {
                          const updated = [...prev];
                          updated.splice(index + 1, 0, newNode);
                          return updated;
                        });
                      }}
                      onDelete={() => {
                        if (actionNodes.length > 1) {
                          setActionNodes(prev => prev.filter(n => n.id !== node.id));
                        }
                      }}
                    />
                  </div>

                  <div className="flex flex-col items-center" style={{ height: '40px' }}>
                    <div className="w-px flex-1 bg-gray-300" />
                    <button
                      className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-gray-300 transition-colors"
                      onClick={() => addActionNode(index)}
                    >
                      <Plus className="w-4 h-4 text-gray-500" />
                    </button>
                    <div className="w-px flex-1 bg-gray-300" />
                  </div>
                </div>
              );
            })}

            {/* 结束节点 - 胶囊形状 */}
            <div
              className="bg-white shadow-sm border border-gray-200 flex items-center justify-center"
              style={{ width: '120px', height: '36px', borderRadius: '18px' }}
            >
              <span className="whitespace-nowrap" style={{ fontSize: '14px', color: '#000', fontWeight: 'bold' }}>流程结束</span>
            </div>
          </div>
        </div>

        {/* 右侧面板 */}
        {rightPanelView && (
          <div className="w-[490px] bg-white border-l border-gray-200 flex flex-col">
            {/* 面板头部 */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-base font-medium text-gray-900">
                {rightPanelView === 'trigger' && '选择触发条件'}
                {rightPanelView === 'checklist' && '检查清单'}
                {rightPanelView === 'version' && '历史版本'}
                {rightPanelView === 'record' && '执行记录'}
              </h2>
              <button 
                onClick={() => setRightPanelView(null)}
                className="p-1.5 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* 面板内容 */}
            <div className="flex-1 overflow-auto">
              {rightPanelView === 'trigger' && (
                <div className="p-6">
                  {/* 搜索框 */}
                  <div className="mb-5">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="搜索触发事件"
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        className="w-full pl-10 pr-4 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                      />
                    </div>
                  </div>

                  {/* 触发事件分类 */}
                  <div className="space-y-5">
                    {/* 内置工具 */}
                    <div>
                      <h3 className="text-xs font-medium text-gray-900 mb-2.5">内置工具</h3>
                      <div className="flex flex-wrap gap-[10px]">
                        <button 
                          onClick={() => {
                            setShowTriggerSelector(false);
                            setShowTimingConfig(true);
                          }}
                          className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                        >
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-blue-600" />
                          </div>
                          <span className="text-[11px] text-gray-900">定时触发</span>
                        </button>
                      </div>
                    </div>

                    {/* 考勤打卡 */}
                    <div>
                      <h3 className="text-xs font-medium text-gray-900 mb-2.5">考勤打卡</h3>
                      <div className="flex flex-wrap gap-[10px]">
                        <button className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-green-600 text-base">✓</span>
                          </div>
                          <span className="text-[11px] text-gray-900 text-center">员工打卡时</span>
                        </button>
                        <button className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20">
                          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                            <Edit2 className="w-4 h-4 text-orange-600" />
                          </div>
                          <span className="text-[11px] text-gray-900 text-center">考勤结果被修改时</span>
                        </button>
                        <button className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20">
                          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                            <span className="text-red-600 text-base">⚠</span>
                          </div>
                          <span className="text-[11px] text-gray-900 text-center">作弊打卡时</span>
                        </button>
                      </div>
                    </div>

                    {/* Webhook */}
                    <div>
                      <h3 className="text-xs font-medium text-gray-900 mb-2.5">Webhook</h3>
                      <div className="flex flex-wrap gap-[10px]">
                        <button className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <span className="text-purple-600 text-base">↓</span>
                          </div>
                          <span className="text-[11px] text-gray-900 text-center">接收到数据时</span>
                        </button>
                      </div>
                    </div>

                    {/* 数据资产平台 */}
                    <div>
                      <h3 className="text-xs font-medium text-gray-900 mb-2.5">数据资产平台</h3>
                      <div className="flex flex-wrap gap-[10px]">
                        <button className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20">
                          <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                            <span className="text-cyan-600 text-base">📊</span>
                          </div>
                          <span className="text-[11px] text-gray-900 text-center">数据指标条件满足时</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 提示信息 */}
                  <div className="mt-5 p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs text-gray-600">
                      企业开发者可通过
                      <a href="#" className="text-blue-600 hover:underline mx-1">高级集成</a>
                      从钉钉连接平台获取更多触发件。
                    </p>
                  </div>
                </div>
              )}

              {rightPanelView === 'checklist' && (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="w-32 h-32 mx-auto mb-4 opacity-50">
                      <img src="https://img.alicdn.com/imgextra/i4/O1CN01JkeMte1lQrJhvRWtj_!!6000000004814-2-tps-360-360.png" alt="无数据" className="w-full h-full" />
                    </div>
                    <p className="text-gray-500">无异常节点</p>
                  </div>
                </div>
              )}

              {rightPanelView === 'version' && (
                <div className="p-6">
                  <div className="space-y-4">
                    <div className="relative pl-6 pb-6 border-l-2 border-orange-400">
                      <div className="absolute left-0 top-0 w-3 h-3 bg-orange-400 rounded-full transform -translate-x-[7px]"></div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="px-2 py-1 bg-orange-100 text-orange-600 text-xs rounded">编辑中</span>
                        <button className="text-blue-600 hover:underline text-sm">重命名</button>
                      </div>
                      <h4 className="font-medium text-gray-900 mb-1">版本1</h4>
                      <p className="text-sm text-gray-500">草稿保存于 16:48:45</p>
                    </div>
                  </div>
                </div>
              )}

              {rightPanelView === 'record' && (
                <div className="p-6">
                  {/* 时间筛选 */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 p-2 border border-gray-300 rounded">
                      <input type="text" placeholder="开始日期" className="flex-1 text-sm outline-none" />
                      <span className="text-gray-400">→</span>
                      <input type="text" placeholder="结束日期" className="flex-1 text-sm outline-none" />
                      <Calendar className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>

                  {/* 统计卡片 */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="p-3 bg-gray-50 rounded text-center">
                      <div className="text-xs text-gray-600 mb-1">累计执行</div>
                      <div className="text-xl font-medium">0</div>
                    </div>
                    <div className="p-3 bg-green-50 rounded text-center">
                      <div className="text-xs text-gray-600 mb-1">执行成功</div>
                      <div className="text-xl font-medium text-green-600">0</div>
                    </div>
                    <div className="p-3 bg-red-50 rounded text-center">
                      <div className="text-xs text-gray-600 mb-1">执行失败</div>
                      <div className="text-xl font-medium text-red-600">0</div>
                    </div>
                  </div>

                  {/* 无数据状态 */}
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="w-32 h-32 mx-auto mb-4 opacity-50">
                        <img src="https://img.alicdn.com/imgextra/i4/O1CN019V5Laa1JL54vlyQ2F_!!6000000001011-2-tps-360-360.png" alt="无数据" className="w-full h-full" />
                      </div>
                      <p className="text-gray-500">暂无容</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 动作选择器 */}
        {showActionSelector && (
          <ActionSelector
            onClose={() => setShowActionSelector(false)}
            onSelectAction={handleSelectAction}
          />
        )}

        {/* 动作配置侧边栏 */}
        {showActionConfig && selectedAction && (
          <ActionConfig
            action={selectedAction}
            onClose={() => {
              setShowActionConfig(false);
              setShowActionSelector(false);
            }}
            onBack={() => {
              setShowActionConfig(false);
              setShowActionSelector(true);
            }}
            initialRobotMsgConfig={
              template?.action?.robotMsgPreset && selectedAction?.id === 'send_message'
                ? {
                    recipients: template.action.robotMsgPreset.recipients.map(r => ({ id: r.id, name: r.name, type: 'person' as const })),
                    groups: template.action.robotMsgPreset.groups.map(g => ({ id: g.id, name: g.name, type: 'group' as const })),
                    visibleScope: [],
                    title: template.action.robotMsgPreset.title,
                    content: template.action.robotMsgPreset.content,
                    buttons: [],
                  }
                : undefined
            }
          />
        )}

        {/* 条件分支配置侧边栏 */}
        {showConditionBranchConfig && activeActionNodeIndex !== null && actionNodes[activeActionNodeIndex]?.type === 'condition_branch' && actionNodes[activeActionNodeIndex]?.branches && (
          <ConditionBranchConfig
            onClose={() => setShowConditionBranchConfig(false)}
            branches={actionNodes[activeActionNodeIndex].branches!}
            onBranchesChange={(newBranches) => updateNodeBranches(activeActionNodeIndex, newBranches)}
          />
        )}

        {/* 并行分支配置侧边栏 */}
        {showParallelBranchConfig && activeActionNodeIndex !== null && actionNodes[activeActionNodeIndex]?.type === 'parallel_branch' && actionNodes[activeActionNodeIndex]?.branches && (
          <ParallelBranchConfig
            onClose={() => setShowParallelBranchConfig(false)}
            branches={actionNodes[activeActionNodeIndex].branches!}
            onBranchesChange={(newBranches) => updateNodeBranches(activeActionNodeIndex, newBranches)}
          />
        )}

        {/* 循环配置侧边栏 */}
        {showLoopConfig && activeActionNodeIndex !== null && actionNodes[activeActionNodeIndex]?.type === 'loop' && (
          <LoopConfig
            onClose={() => setShowLoopConfig(false)}
          />
        )}

        {/* 定时触发配置 */}
        {showTimingConfig && (
          <TimingTriggerConfig
            onClose={() => {
              setShowTimingConfig(false);
              setShowActionSelector(false);
              setShowTriggerSelector(false);
            }}
            onBack={() => {
              setShowTimingConfig(false);
              setShowTriggerSelector(true);
            }}
            category="内置工具"
            onSave={(summary: string) => {
              setTriggerConfig({
                type: 'timing',
                name: '定时触发',
                summary,
                iconType: 'timing',
              });
            }}
          />
        )}

        {/* 触发条件选择器 */}
        {showTriggerSelector && (
          <TriggerSelector
            onClose={() => setShowTriggerSelector(false)}
            onSelectTiming={() => {
              setShowTriggerSelector(false);
              setShowTimingConfig(true);
            }}
            onSelectAttendancePunch={(triggerType) => {
              setShowTriggerSelector(false);
              setAttendancePunchTrigger(triggerType);
              setShowAttendancePunchConfig(true);
            }}
            onSelectWebhook={() => {
              setShowTriggerSelector(false);
              setShowWebhookConfig(true);
            }}
            onSelectDataAsset={() => {
              setShowTriggerSelector(false);
              setShowDataAssetConfig(true);
            }}
          />
        )}

        {/* 考勤打卡配置 */}
        {showAttendancePunchConfig && (
          <AttendancePunchConfig
            onClose={() => {
              setShowAttendancePunchConfig(false);
              setShowTriggerSelector(false);
            }}
            onBack={() => {
              setShowAttendancePunchConfig(false);
              setShowTriggerSelector(true);
            }}
            category="考勤打卡"
            initialTrigger={attendancePunchTrigger}
            onSave={(name: string, summary: string, iconType: string) => {
              setTriggerConfig({
                type: attendancePunchTrigger,
                name,
                summary,
                iconType: iconType as TriggerConfigData['iconType'],
              });
            }}
          />
        )}

        {/* Webhook触发配置 */}
        {showWebhookConfig && (
          <WebhookTriggerConfig
            onClose={() => {
              setShowWebhookConfig(false);
              setShowTriggerSelector(false);
            }}
            onBack={() => {
              setShowWebhookConfig(false);
              setShowTriggerSelector(true);
            }}
            category="Webhook"
            onSave={(summary: string) => {
              setTriggerConfig({
                type: 'webhook',
                name: '接收到数据时',
                summary,
                iconType: 'webhook',
              });
            }}
          />
        )}

        {/* 数据资产平台触发配置 */}
        {showDataAssetConfig && (
          <DataAssetTriggerConfig
            onClose={() => {
              setShowDataAssetConfig(false);
              setShowTriggerSelector(false);
            }}
            onBack={() => {
              setShowDataAssetConfig(false);
              setShowTriggerSelector(true);
            }}
            category="数据资产平台"
            onSave={(summary: string) => {
              setTriggerConfig({
                type: 'data_asset',
                name: '数据指标条件满足时',
                summary,
                iconType: 'data_asset',
              });
            }}
          />
        )}

        {/* 调试抽屉 */}
        {showDebugDrawer && (
          <DebugDrawer
            onClose={() => setShowDebugDrawer(false)}
          />
        )}

        {/* 检查清单抽屉 */}
        {showChecklistDrawer && (
          <ChecklistDrawer
            onClose={() => setShowChecklistDrawer(false)}
          />
        )}

        {/* 历史版本抽屉 */}
        {showHistoryVersionDrawer && (
          <HistoryVersionDrawer
            onClose={() => setShowHistoryVersionDrawer(false)}
            versions={versions}
            lastSavedTime={lastSavedTime}
            onRename={handleRenameVersion}
            onSave={handleSave}
          />
        )}

        {/* 执行记录抽屉 */}
        {showExecutionRecordDrawer && (
          <ExecutionRecordDrawer
            onClose={() => setShowExecutionRecordDrawer(false)}
          />
        )}
      </div>

      {/* 咨询模态框 */}
      {showConsultModal && (
        <ServiceConsultModal
          onClose={() => setShowConsultModal(false)}
        />
      )}

    </div>
  );
}