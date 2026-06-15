import { ChevronLeft, ChevronRight, ChevronDown, Search, Share2, X } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';

interface HelpDocumentPageProps {
  onBack?: () => void;
}

export function HelpDocumentPage({ onBack }: HelpDocumentPageProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>(['考勤概览', '钉钉使用手册', '功能概览']);

  const toggleItem = (item: string) => {
    setExpandedItems(prev =>
      prev.includes(item)
        ? prev.filter(i => i !== item)
        : [...prev, item]
    );
  };

  return (
    <div className="flex h-screen bg-white">
      {/* Left Sidebar Navigation */}
      <aside className="w-[280px] border-r border-gray-200 flex flex-col bg-gray-50">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white text-xs">
              钉
            </div>
            <span className="text-sm">懂你宝贝</span>
            <button className="ml-auto text-gray-400 hover:text-gray-600">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="text-gray-400 hover:text-gray-600">
              <ChevronRight className="w-4 h-4" />
            </button>
            <button className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sidebar Menu */}
        <div className="p-3 border-b border-gray-200 bg-white">
          <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 bg-red-50 rounded">
            <span className="text-xs">🔥</span>
            <span>消息</span>
            <span className="ml-auto bg-red-600 text-white text-xs px-1.5 rounded">888</span>
          </button>
        </div>

        {/* Navigation Tree */}
        <nav className="flex-1 overflow-y-auto p-2">
          {/* 主导航菜单 */}
          <div className="mb-2 space-y-0.5">
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>🔍</span>
              <span>通讯录</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>💬</span>
              <span>动态</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📹</span>
              <span>会议</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📁</span>
              <span>钉盘</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📅</span>
              <span>日历</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>✅</span>
              <span>待办</span>
              <span className="ml-auto bg-red-600 text-white text-xs px-1.5 rounded">888</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📞</span>
              <span>DING</span>
              <span className="ml-auto bg-red-600 text-white text-xs px-1.5 rounded">2</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📧</span>
              <span>邮箱</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📋</span>
              <span>项目</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>⚙️</span>
              <span>应用中心</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📦</span>
              <span>收藏</span>
            </button>
          </div>

          <div className="pt-2 border-t border-gray-200 mt-2">
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded mb-1">
              <span>➕</span>
              <span>添加</span>
            </button>
          </div>

          {/* 考勤概览区域 */}
          <div className="pt-2 border-t border-gray-200 mt-2">
            <div className="px-3 py-1 text-xs text-gray-500 flex items-center justify-between">
              <span>最近使用</span>
              <button className="hover:text-gray-700">...</button>
            </div>
            
            {/* 考勤概览（展开状态） */}
            <div className="mt-1">
              <button
                onClick={() => toggleItem('考勤概览')}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-600 bg-blue-50 rounded"
              >
                {expandedItems.includes('考勤概览') ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
                <span>📊</span>
                <span>考勤概览</span>
              </button>

              {/* 考勤概览下的钉钉使用手册 */}
              {expandedItems.includes('考勤概览') && (
                <div className="ml-3 mt-1 space-y-0.5">
                  {/* 钉钉使用手册 */}
                  <div>
                    <button
                      onClick={() => toggleItem('钉钉使用手册')}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded"
                    >
                      {expandedItems.includes('钉钉使用手册') ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      <span>📘</span>
                      <span>钉钉使用手册</span>
                    </button>

                    {/* 钉钉使用手册的子项 */}
                    {expandedItems.includes('钉钉使用手册') && (
                      <div className="ml-3 mt-1 space-y-0.5">
                        <button className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded">
                          <span>📄</span>
                          <span>使用指南</span>
                        </button>

                        {/* 功能概览 */}
                        <div>
                          <button
                            onClick={() => toggleItem('功能概览')}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded"
                          >
                            {expandedItems.includes('功能概览') ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                            <span>📋</span>
                            <span>功能概览</span>
                          </button>

                          {/* 功能概览的子项 */}
                          {expandedItems.includes('功能概览') && (
                            <div className="ml-3 mt-1 space-y-0.5">
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>🤖</span>
                                <span>AI提问</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>⭕</span>
                                <span>钉钉ONE</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>🎯</span>
                                <span>钉钉AI陪练管理</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>📖</span>
                                <span>AI操作手册</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>👑</span>
                                <span>钉钉365会员</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>🎓</span>
                                <span>钉钉教育</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>🤝</span>
                                <span>AI助理</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>⚡</span>
                                <span>专属AI</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-blue-600 bg-blue-50 rounded">
                                <span>👥</span>
                                <span>智能人事平台</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 其他考勤相关项 */}
                  <button className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded">
                    <span>👥</span>
                    <span>考勤设置上手</span>
                  </button>
                </div>
              )}
            </div>

            {/* 更多选项 */}
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded mt-1">
              <span>⋮</span>
              <span>更多</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content Area - Full Width */}
      <main className="flex-1 flex flex-col bg-white overflow-hidden">
        {/* Header */}
        <div className="px-6 py-3 border-b border-gray-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="text-gray-400 hover:text-gray-600"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <h1 className="text-lg">考勤统计常见问题</h1>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded border border-gray-200">
              <Share2 className="w-4 h-4" />
              <span>分享</span>
            </button>
            <button className="p-1.5 text-gray-600 hover:bg-gray-50 rounded">
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-12 py-8">
            {/* Banner */}
            <div className="bg-gradient-to-r from-orange-400 to-orange-500 text-white p-6 rounded-lg mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">
                  💡
                </div>
                <p className="text-sm">
                  组织管理员可直接签约钉钉服务专家、1V1讲解测量产品功能
                </p>
              </div>
            </div>

            {/* FAQ Content */}
            <div className="space-y-10">
              {/* Question 1 */}
              <div className="pb-8 border-b border-gray-100">
                <h2 className="text-xl mb-4 flex items-start gap-3">
                  <span className="text-blue-600">Q1</span>
                  <span>如何导出离职员工考勤数据?</span>
                </h2>
                <div className="ml-12">
                  <p className="text-sm text-gray-700 mb-4">
                    <span className="text-blue-600">答：</span>有以下三种方式导出：
                  </p>
                  <ul className="space-y-4 text-sm text-gray-700">
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        打开 <span className="text-blue-600 font-medium">电脑钉钉</span> {' > '} 工作台 {' > '} <span className="font-medium">考勤打卡</span> {' > '} <span className="font-medium">考勤统计</span> {' > '} 报表管理 {' > '} 月度汇总 {' > '} 选择需要导出的 <span className="font-medium">考勤时间</span> 和 <span className="font-medium">人员范围</span>（从已离职，人员选择，离职员工即可批量选择人员）, 导出报表即可；
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        打开 <span className="text-blue-600 font-medium">手机钉钉</span> {' > '} 工作台 {' > '} <span className="font-medium">考勤打卡</span> {' > '} 统计 {' > '} <span className="font-medium">团队统计</span> {' > '} <span className="font-medium">考勤证明</span> (选择需要导出的 <span className="font-medium">考勤时间</span> 和已离职的 <span className="font-medium">人员范围</span>）, 人员范围选择 <span className="font-medium">全公司</span> {' > '} <span className="font-medium">导出提取</span> 即可导出查看，导出的考勤报表不包含了 <span className="font-medium">离职员工</span> 的考勤数据;
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        考勤证明：打开 <span className="text-blue-600 font-medium">电脑钉钉</span> {' > '} 工作台 {' > '} <span className="font-medium">考勤打卡</span> {' > '} <span className="font-medium">考勤统计</span> {' > '} <span className="font-medium">考勤证明</span> (选择需要 <span className="font-medium">考勤时间</span> 和已离职的 <span className="font-medium">人员范围</span>） <span className="font-medium">删除人员范围</span>)
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Question 2 */}
              <div className="pb-8 border-b border-gray-100">
                <h2 className="text-xl mb-4 flex items-start gap-3">
                  <span className="text-blue-600">Q2</span>
                  <span>考勤报表数据的导出规则是怎么样的? 怎么才能导出180天前的报表?</span>
                </h2>
                <div className="ml-12">
                  <p className="text-sm text-gray-700 mb-3">
                    <span className="text-blue-600">答：</span>管理员后台支持在导出180天以内的考勤数据，如需导出180天前的数据，建议升级至钉钉专业版
                  </p>
                  <ul className="text-sm">
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        (可 <span className="text-blue-600 underline cursor-pointer hover:text-blue-700">点击咨询</span> 咨询如何开通专业版)
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Question 3 */}
              <div className="pb-8 border-b border-gray-100">
                <h2 className="text-xl mb-4 flex items-start gap-3">
                  <span className="text-blue-600">Q3</span>
                  <span>如何查看员工某天的打卡时间?</span>
                </h2>
                <div className="ml-12">
                  <p className="text-sm text-gray-700">
                    <span className="text-blue-600">答：</span>可以通过以下方式查看：
                  </p>
                  <ul className="space-y-3 text-sm text-gray-700 mt-3">
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        打开 <span className="text-blue-600 font-medium">电脑钉钉</span> {' > '} 工作台 {' > '} <span className="font-medium">考勤打卡</span> {' > '} <span className="font-medium">考勤统计</span> {' > '} 每日统计，选择对应日期和人员即可查看
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Question 4 */}
              <div className="pb-8 border-b border-gray-100">
                <h2 className="text-xl mb-4 flex items-start gap-3">
                  <span className="text-blue-600">Q4</span>
                  <span>如何设置考勤规则？</span>
                </h2>
                <div className="ml-12">
                  <p className="text-sm text-gray-700 mb-3">
                    <span className="text-blue-600">答：</span>管理员可以通过以下步骤设置考勤规则：
                  </p>
                  <ul className="space-y-3 text-sm text-gray-700">
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        打开 <span className="text-blue-600 font-medium">电脑钉钉</span> {' > '} 工作台 {' > '} <span className="font-medium">考勤打卡</span> {' > '} <span className="font-medium">考勤设置</span>
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        在考勤组管理中，可以创建新的考勤组或编辑现有考勤组
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        设置打卡时间、地点、WiFi、班次等规则
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Question 5 */}
              <div className="pb-8">
                <h2 className="text-xl mb-4 flex items-start gap-3">
                  <span className="text-blue-600">Q5</span>
                  <span>考勤异常如何处理？</span>
                </h2>
                <div className="ml-12">
                  <p className="text-sm text-gray-700 mb-3">
                    <span className="text-blue-600">答：</span>对于考勤异常，可以通过以下方式处理：
                  </p>
                  <ul className="space-y-3 text-sm text-gray-700">
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        员工可以在 <span className="font-medium">手机钉钉</span> {' > '} 工作台 {' > '} <span className="font-medium">考勤打卡</span> 中提交补卡申请
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        管理员可以在 <span className="font-medium">异常处理</span> 中批量处理考勤异常
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        支持请假、出差、外勤等多种异常类型的处理
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer Tips */}
            <div className="mt-12 p-6 bg-blue-50 rounded-lg">
              <div className="flex items-start gap-3">
                <span className="text-2xl">💡</span>
                <div>
                  <h3 className="text-sm mb-2">温馨提示</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    如果以上内容无法解决您的问题，您可以联系钉钉客服或在帮助中心搜索更多相关内容。
                    管理员还可以访问钉钉开放平台查看详细的API文档和开发指南。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}