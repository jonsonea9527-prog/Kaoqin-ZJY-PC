import { useState } from 'react';
import { Search, Filter, MoreVertical, ToggleLeft, Users, Clock, FileText, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';

export function AttendanceAutomation() {
  const [activeTab, setActiveTab] = useState('流程群组');

  const workflows = [
    {
      id: 1,
      title: '员工新进打卡管理',
      description: '员工今天入职后自动打卡，需要管理审批后，新打卡事项自动生效。查看详情',
      status: '审批推荐',
      creator: '张三',
      updateTime: '2025-11-11 14:30:00',
      type: '打卡通知'
    },
    {
      id: 2,
      title: '上下班打卡通知',
      description: '员工今天进行打卡管理，新打卡事项点方案，及时到达。查看详情',
      status: '审批推荐',
      creator: '李四',
      updateTime: '2025-11-10 09:15:00',
      type: '打卡通知'
    },
    {
      id: 3,
      title: '考勤流程基础建设通知',
      description: '每日汇总打卡及打卡流程基础建议',
      status: '审批推荐',
      creator: '王五',
      updateTime: '2025-11-09 16:45:00',
      type: '打卡通知'
    },
    {
      id: 4,
      title: '审批推进打卡通知',
      description: '员工通过审批打卡管理，新打卡事项打卡通知。查看详情',
      status: '审批推荐',
      creator: '赵六',
      updateTime: '2025-11-08 11:20:00',
      type: '异常通知'
    },
    {
      id: 5,
      title: '月度流程汇总通知',
      description: '每月汇总近期打卡流程汇总通知，包含指标通知。查看详情',
      status: '审批推荐',
      creator: '孙七',
      updateTime: '2025-11-07 13:30:00',
      type: '异常通知'
    },
    {
      id: 6,
      title: '员工建议进打卡管理',
      description: '员工今天进行打卡管理，新打卡事项点统计方案，及时到达。查看详情',
      status: '审批推荐',
      creator: '周八',
      updateTime: '2025-11-06 10:00:00',
      type: '打卡通知'
    },
    {
      id: 7,
      title: '员工建议进打卡管理',
      description: '员工建议审批进行管理，新打卡事项自动基础。查看详情',
      status: '审批推荐',
      creator: '吴九',
      updateTime: '2025-11-05 15:20:00',
      type: '打卡通知'
    },
    {
      id: 8,
      title: '每日反审批推通知',
      description: '每日反审批推新打卡流程，新指标通知。查看详情',
      status: '审批推荐',
      creator: '郑十',
      updateTime: '2025-11-04 09:45:00',
      type: '打卡通知'
    },
    {
      id: 9,
      title: '员工定期打卡管理',
      description: '员工定期审批打卡管理，新打卡事项点工方案，及时到达。查看详情',
      status: '审批推荐',
      creator: '钱一',
      updateTime: '2025-11-03 14:10:00',
      type: '打卡通知'
    }
  ];

  const managedWorkflows = [
    {
      id: 1,
      name: '流程1',
      description: '针对新进员工工作中审批',
      creator: '张三',
      enabled: true
    },
    {
      id: 2,
      name: '流程',
      description: '流程签到触发，通过新人入职流程规则管理广度',
      creator: '李四',
      enabled: true
    }
  ];

  const renderFlowGroups = () => (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
          <button className="text-sm text-blue-600 border-b-2 border-blue-600 pb-1">从流程群组</button>
        </div>
        <button className="text-sm text-gray-600 hover:text-gray-900">打卡通知</button>
      </div>

      <div className="mb-4 flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索流程群组名称"
            className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {workflows.map((workflow) => (
          <Card key={workflow.id} className="p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Clock className="w-4 h-4 text-blue-600" />
                </div>
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
              </div>
              <div className="flex gap-1">
                <Badge className="bg-orange-100 text-orange-600 text-xs px-2 py-0">
                  {workflow.status.split(' ')[0]}
                </Badge>
                <Badge className="bg-orange-100 text-orange-600 text-xs px-2 py-0">
                  {workflow.status.split(' ')[1]}
                </Badge>
              </div>
            </div>

            <h3 className="text-sm mb-2">{workflow.title}</h3>
            <p className="text-xs text-gray-500 mb-3 line-clamp-2">{workflow.description}</p>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                <span>{workflow.type}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <button className="flex items-center gap-1 hover:text-blue-600">
                  【打卡通知】使用举例
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
              <div className="text-xs text-gray-500">
                创建人：{workflow.creator} · {workflow.updateTime}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-6">
        <h3 className="text-sm mb-4">异常推荐</h3>
        <div className="grid grid-cols-3 gap-4">
          {workflows.slice(0, 3).map((workflow) => (
            <Card key={workflow.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Clock className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <FileText className="w-4 h-4 text-gray-600" />
                  </div>
                </div>
                <div className="flex gap-1">
                  <Badge className="bg-orange-100 text-orange-600 text-xs px-2 py-0">
                    {workflow.status.split(' ')[0]}
                  </Badge>
                  <Badge className="bg-orange-100 text-orange-600 text-xs px-2 py-0">
                    {workflow.status.split(' ')[1]}
                  </Badge>
                </div>
              </div>

              <h3 className="text-sm mb-2">{workflow.title}</h3>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">{workflow.description}</p>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  <span>【打卡通知】我创建的</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  【异常推荐】最近使用者5人
                </div>
                <button className="text-xs text-blue-600 hover:underline">查看详情</button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  const renderFlowManagement = () => (
    <div className="p-6">
      <div className="flex gap-6">
        <div className="w-48 space-y-2">
          <Button className="w-full bg-blue-600 hover:bg-blue-700">+ 流程群组</Button>
          
          <div className="bg-white rounded-lg border border-gray-200 p-3 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                <span className="text-gray-700">全部流程</span>
              </div>
              <span className="text-gray-400">2</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">运行中</span>
              </div>
              <span className="text-gray-400">1</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <ToggleLeft className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">未启用</span>
              </div>
              <span className="text-gray-400">1</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">我创建的</span>
              </div>
              <span className="text-gray-400">0</span>
            </div>
          </div>

          <div className="text-xs text-gray-500 p-3">
            自定义分组
          </div>

          <div className="bg-blue-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">●</span>
              </div>
              <span className="text-sm">新建分组</span>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索流程群组名称"
                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-gray-300">
              <Filter className="w-4 h-4 text-gray-400" />
              筛选
            </button>
            <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-gray-300">
              排序
            </button>
          </div>

          <div className="space-y-4">
            {managedWorkflows.map((flow) => (
              <Card key={flow.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-sm">{flow.name}</h3>
                      <span className="text-xs text-gray-400">针对新进员工工作中审批</span>
                    </div>
                    <div className="text-sm text-gray-600">{flow.description}</div>
                    <div className="text-xs text-gray-400 mt-2">针对新进员工工作中审批</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={flow.enabled} readOnly className="sr-only peer" />
                      <div className="w-11 h-6 bg-blue-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    </label>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderMonitoring = () => (
    <div className="p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
            流程执行
          </button>
          <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
            流程记录
          </button>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">新建流程通知</Button>
        <div className="flex-1"></div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索流程监控名称"
            className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <Button variant="outline" className="border-gray-200">
          <Search className="w-4 h-4" />
        </Button>
      </div>

      <div className="mb-4">
        <div className="flex gap-6 text-sm border-b border-gray-200">
          <button className="px-1 py-3 text-gray-500 hover:text-gray-900">创建合规</button>
          <button className="px-1 py-3 text-gray-500 hover:text-gray-900">事件状态流</button>
          <button className="px-1 py-3 text-gray-500 hover:text-gray-900">通知对象</button>
          <button className="px-1 py-3 text-gray-500 hover:text-gray-900">最近操作时间</button>
          <button className="px-1 py-3 text-gray-500 hover:text-gray-900">监听</button>
          <button className="px-1 py-3 text-gray-500 hover:text-gray-900">操作</button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-32">
        <div className="w-32 h-32 mb-6">
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="40" r="15" fill="#3B82F6" />
            <path d="M45 60 L45 85 L75 85 L75 60" stroke="#E5E7EB" strokeWidth="2" fill="none" />
            <rect x="50" y="70" width="8" height="15" fill="#E5E7EB" />
            <rect x="62" y="70" width="8" height="15" fill="#E5E7EB" />
            <ellipse cx="60" cy="100" rx="25" ry="3" fill="#E5E7EB" />
          </svg>
        </div>
        <div className="text-sm text-gray-500">暂无内容</div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex items-center gap-6 text-sm">
          <button
            onClick={() => setActiveTab('流程群组')}
            className={`px-1 py-3 ${
              activeTab === '流程群组'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            流程群组
          </button>
          <button
            onClick={() => setActiveTab('流程管理')}
            className={`px-1 py-3 ${
              activeTab === '流程管理'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            流程管理 1/2
          </button>
          <button
            onClick={() => setActiveTab('流程监控')}
            className={`px-1 py-3 ${
              activeTab === '流程监控'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            流程监控
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === '流程群组' && renderFlowGroups()}
        {activeTab === '流程管理' && renderFlowManagement()}
        {activeTab === '流程监控' && renderMonitoring()}
      </div>
    </div>
  );
}
