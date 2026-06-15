import { useState } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import type { ActionInfo } from './ActionConfig';

interface ActionSelectorProps {
  onClose: () => void;
  onSelectAction?: (action: ActionInfo) => void;
}

export function ActionSelector({ onClose, onSelectAction }: ActionSelectorProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [activeTab, setActiveTab] = useState('为你推荐');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    http: true,
    logic: true,
    tools: true,
    ai_capability: true
  });

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const actionGroups = [
    {
      id: 'notification',
      title: '消息通知',
      actions: [
        {
          id: 'send_message',
          icon: '💬',
          bgColor: 'bg-blue-100',
          title: '机器人发消息到指定用户或群'
        },
        {
          id: 'send_card',
          icon: '📋',
          bgColor: 'bg-blue-100',
          title: '机器人发卡片到指定用户或群'
        }
      ]
    },
    {
      id: 'aitable',
      title: 'AI 表格',
      actions: [
        {
          id: 'add_record',
          icon: '📝',
          bgColor: 'bg-green-100',
          title: '新增记录'
        }
      ]
    },
    {
      id: 'todo',
      title: '待办',
      actions: [
        {
          id: 'create_todo',
          icon: '✓',
          bgColor: 'bg-orange-100',
          title: '创建钉钉待办'
        }
      ]
    }
  ];

  // 逻辑/工具 tab 的数据
  const logicToolGroups = [
    {
      id: 'http',
      title: 'HTTP',
      collapsible: true,
      actions: [
        {
          id: 'http_request',
          iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAPAF0QDwBrAhQ_2GyUNLDQbMGsY6HZsAB9MAAAABASWMeQgACapvcGVuLnRvb2xzCgAL0Qvj.png',
          title: 'HTTP 请求'
        }
      ]
    },
    {
      id: 'logic',
      title: '执行逻辑',
      collapsible: true,
      actions: [
        {
          id: 'condition',
          iconUrl: 'https://img.alicdn.com/imgextra/i2/O1CN01FBR1wx1D1UmhaYQxD_!!6000000000156-55-tps-24-24.svg',
          title: '条件分支'
        },
        {
          id: 'loop',
          iconUrl: 'https://img.alicdn.com/imgextra/i3/O1CN01ZyKAQ61iAQb6EYPru_!!6000000004372-55-tps-24-24.svg',
          title: '循环'
        },
        {
          id: 'parallel',
          iconUrl: 'https://img.alicdn.com/imgextra/i3/O1CN01OiX3st1XzlDPQd4OV_!!6000000002995-55-tps-24-24.svg',
          title: '并行分支'
        },
        {
          id: 'filter',
          iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAeAF0QHgBrBTu9caROzmSQc0TfJdN04AB9JQG6-pCAAJqm9wZW4udG9vbHMKAAvRFp4.png',
          title: '条件筛选'
        }
      ]
    },
    {
      id: 'tools',
      title: '内置工具',
      collapsible: true,
      actions: [
        {
          id: 'datetime',
          iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAeAF0QHgBrB_kmSGlsjozgcjo7_79bEAB9MAAAABASWMeQgACapvcGVuLnRvb2xzCgAL0Rfi.png',
          title: '获取指定的日期时间'
        }
      ]
    }
  ];

  // AI tab 的数据
  const aiGroups = [
    {
      id: 'ai_capability',
      title: 'AI能力',
      collapsible: true,
      actions: [
        {
          id: 'generate_audio',
          iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAeAF0QHgBrCKAd4VP7iSKQc1eRjv_PQAB9JQG6-pCAAJqm9wZW4udG9vbHMKAAvRTlA.png',
          title: '生成音频'
        },
        {
          id: 'generate_image',
          iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAeAF0QHgBrB_7wi5ssHF-gc0TfJigBYAB9JQG6-pCAAJqm9wZW4udG9vbHMKAAvRKAE.png',
          title: '生成图片'
        },
        {
          id: 'ask_ai',
          iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAeAF0QHgBrBMtM5MzLNyswc0TfJgHSIAB9JQG6-pCAAJqm9wZW4udG9vbHMKAAvRLsM.png',
          title: '向AI提问'
        },
        {
          id: 'field_extract',
          iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAeAF0QHgBrB_nu4p1TPe1QczaVvy-qMAB9JQG6-pCAAJqm9wZW4udG9vbHMKAAvRKgM.png',
          title: '字段提取'
        },
        {
          id: 'quark_ai_search',
          iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwELAqNwbmcDBgTRAPAF0QDwBrAyx0QDm7qkeAexJ-48eBEAB9MAAAABASWMeQgACapvcGVuLnRvb2xzCgAL0Q_4.png',
          title: '夸克AI搜索'
        }
      ]
    }
  ];

  // 钉钉协作 tab 的数据（无分组，直接显示所有动作）
  const dingCollaborationActions = [
    {
      id: 'message_notification',
      iconUrl: 'https://img.alicdn.com/imgextra/i1/O1CN01YieVEW1EsSBEBlHr6_!!6000000000407-2-tps-512-512.png',
      title: '消息通知'
    },
    {
      id: 'ai_table',
      iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAPAF0QDwBrAmk_iDgeHrugbMGsXdDnQAB9MAAAABASWMeQgACapvcGVuLnRvb2xzCgAL0RAx.png',
      title: 'AI 表格'
    },
    {
      id: 'todo',
      iconUrl: 'https://down.dingtalk.com/ddmedia/iQEKAqNqcGcDAgTNAeAFzQHgBtoAIYQBpAtR3SICqgxDqZmzb-u-umMDzwAAAYtqgPr4BM0i0QcACAAJp2FwcHJvdmU.jpg',
      title: '待办'
    },
    {
      id: 'calendar',
      iconUrl: 'https://down.dingtalk.com/ddmedia/iQELAqNqcGcDAgTNAeAFzQHgBtoAIYQBpAtR3SICqgdLGt0zMf016okDzwAAAYtvu1ClBM0lNgcACAAJp2FwcHJvdmU.jpg',
      title: '日程'
    },
    {
      id: 'dingtalk_doc',
      iconUrl: 'https://down.dingtalk.com/ddmedia/iQELAqNwbmcDAgTMyAXMyAbaACGEAaQhZtXJAqooftZg8i23R4EFA88AAAGNDDHyzATNEkYHAAgACadhcHByb3Zl.png',
      title: '钉钉文档'
    }
  ];

  // 其他业务 tab 的数据（无分组，直接显示所有动作）
  const otherBusinessActions = [
    {
      id: 'news_search',
      iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAPAF0QDwBrDvMnUNqfQ6dwbMGsYrpxgAB9MAAAABASWMeQgACapvcGVuLnRvb2xzCgAL0RJy.png',
      title: '资讯搜索'
    },
    {
      id: '1688',
      iconUrl: 'https://down-cdn.dingtalk.com/ddmedia/iwElAqNwbmcDBgTRAPAF0QDwBrA2r5tt7wC_TgbMGsXY_ogAB9MAAAABASWMeQgACapvcGVuLnRvb2xzCgAL0R3T.png',
      title: '1688'
    },
    {
      id: 'amap',
      iconUrl: 'https://down.dingtalk.com/ddmedia/iAELAqNwbmcDAgQwBTAG2gAjhAGkIQWuEgKq0FdL0CovuwEsFAPPAAABjoNSiWUEzgFETeQHAAgA.png',
      title: '高德地图'
    }
  ];

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div 
        className="fixed inset-0 bg-[rgba(0,0,0,0)] bg-opacity-0 z-[100]"
        onClick={onClose}
      />
      
      {/* 侧边栏 */}
      <div className="w-[490px] bg-white border-l border-gray-200 flex flex-col absolute right-0 top-0 bottom-0 z-[101]" style={{ borderRadius: '5px' }}>
        {/* 面板头部 */}
        <div className="flex items-center justify-between flex-shrink-0" style={{ height: '44px', padding: '12px 16px' }}>
          <h2 style={{ fontSize: '14px', color: '#1F2329', fontWeight: 700 }}>选择执行动作</h2>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 面板内容 */}
        <div className="flex-1 overflow-auto">
          <div style={{ padding: '24px 12px 8px' }}>
            {/* 搜索框 */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索执行动作"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-10 pr-4 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
            </div>

            {/* 标签页 */}
            <div className="mb-6 border-b border-gray-200">
              <div className="flex gap-4">
                {['为你推荐', '逻辑/工具', 'AI', '钉钉协作', '其他业务'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-2 text-xs relative transition-colors ${
                      activeTab === tab
                        ? 'text-[#1890FF]'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab}
                    {activeTab === tab && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1890FF]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* 执行动作分类 */}
            <div className="space-y-5">
              {activeTab === '逻辑/工具' ? (
                logicToolGroups.map((group) => (
                  <div key={group.id}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-medium mb-2.5" style={{ color: '#171A1D66' }}>{group.title}</h3>
                      {group.collapsible && (
                        <button
                          onClick={() => toggleGroup(group.id)}
                          className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                        >
                          <ChevronDown
                            className={`w-4 h-4 text-gray-500 ${
                              expandedGroups[group.id] ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      )}
                    </div>
                    {expandedGroups[group.id] && (
                      <div className="flex flex-wrap gap-[10px]">
                        {group.actions.map((action) => (
                          <button
                            key={action.id}
                            className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                            onClick={() => onSelectAction?.({ id: action.id, title: action.title, iconUrl: action.iconUrl, category: group.title })}
                          >
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-base">
                              <img
                                src={action.iconUrl}
                                alt={action.title}
                                className="w-5 h-5"
                              />
                            </div>
                            <span className="text-[11px] text-gray-900 text-center leading-tight">{action.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              ) : activeTab === 'AI' ? (
                aiGroups.map((group) => (
                  <div key={group.id}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-medium mb-2.5" style={{ color: '#171A1D66' }}>{group.title}</h3>
                      {group.collapsible && (
                        <button
                          onClick={() => toggleGroup(group.id)}
                          className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                        >
                          <ChevronDown
                            className={`w-4 h-4 text-gray-500 ${
                              expandedGroups[group.id] ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      )}
                    </div>
                    {expandedGroups[group.id] && (
                      <div className="flex flex-wrap gap-[10px]">
                        {group.actions.map((action) => (
                          <button
                            key={action.id}
                            className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                            onClick={() => onSelectAction?.({ id: action.id, title: action.title, iconUrl: action.iconUrl, category: group.title })}
                          >
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-base">
                              <img
                                src={action.iconUrl}
                                alt={action.title}
                                className="w-5 h-5"
                              />
                            </div>
                            <span className="text-[11px] text-gray-900 text-center leading-tight">{action.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              ) : activeTab === '钉钉协作' ? (
                <div>
                  <div className="flex flex-wrap gap-[10px]">
                    {dingCollaborationActions.map((action) => (
                      <button
                        key={action.id}
                        className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                        onClick={() => onSelectAction?.({ id: action.id, title: action.title, iconUrl: action.iconUrl, category: '钉钉协作' })}
                      >
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-base">
                          <img
                            src={action.iconUrl}
                            alt={action.title}
                            className="w-5 h-5"
                          />
                        </div>
                        <span className="text-[11px] text-gray-900 text-center leading-tight">{action.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : activeTab === '其他业务' ? (
                <div>
                  <div className="flex flex-wrap gap-[10px]">
                    {otherBusinessActions.map((action) => (
                      <button
                        key={action.id}
                        className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                        onClick={() => onSelectAction?.({ id: action.id, title: action.title, iconUrl: action.iconUrl, category: '其他业务' })}
                      >
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-base">
                          <img
                            src={action.iconUrl}
                            alt={action.title}
                            className="w-5 h-5"
                          />
                        </div>
                        <span className="text-[11px] text-gray-900 text-center leading-tight">{action.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                actionGroups.map((group) => (
                  <div key={group.id}>
                    <h3 className="text-xs font-medium mb-2.5" style={{ color: '#171A1D66' }}>{group.title}</h3>
                    <div className="flex flex-wrap gap-[10px]">
                      {group.actions.map((action) => (
                        <button
                          key={action.id}
                          className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-blue-50 transition-colors w-20"
                          onClick={() => onSelectAction?.({ id: action.id, title: action.title, icon: action.icon, bgColor: action.bgColor, category: group.title })}
                        >
                          <div className={`w-10 h-10 ${action.bgColor} rounded-lg flex items-center justify-center text-base`}>
                            {action.icon}
                          </div>
                          <span className="text-[11px] text-gray-900 text-center leading-tight">{action.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* 提示信息 */}
            <div className="mt-5 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-gray-600">
                企业开发者可通过
                <a 
                  href="https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L73RmQyDVP4dp25maP?dontjump=true" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-blue-600 hover:underline mx-1"
                >
                  高级集成
                </a>
                从钉钉连接平台获取更多执行动作。
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}