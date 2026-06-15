import { ChevronLeft, ChevronRight, ChevronDown, Search, Share2, X } from 'lucide-react';
import { useState } from 'react';
import type { DocumentType } from '../App';

interface DocumentHelpPageProps {
  onBack?: () => void;
  initialDocument?: string; // 初始显示的文档
  onOpenDocument?: (type: DocumentType, title: string) => void;
}

export function DocumentHelpPage({ onBack, initialDocument = '轻松入门', onOpenDocument }: DocumentHelpPageProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>(['钉钉文档', '帮助中心', '文档功能', '考勤打卡']);
  const [currentDocument, setCurrentDocument] = useState<string>(initialDocument);

  const toggleItem = (item: string) => {
    setExpandedItems(prev =>
      prev.includes(item)
        ? prev.filter(i => i !== item)
        : [...prev, item]
    );
  };

  // 获取文档标题
  const getDocumentTitle = () => {
    switch (currentDocument) {
      case '如何设置考勤组':
        return '如何设置考勤组';
      case '添加考勤成员视频说明':
        return '添加考勤成员视频说明';
      case '轻松入门':
      default:
        return '轻松入门，使用钉钉文档高效协作';
    }
  };

  // 渲染文档内容
  const renderDocumentContent = () => {
    if (currentDocument === '如何设置考勤组') {
      return (
        <>
          {/* Banner */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">
                📋
              </div>
              <p className="text-sm">
                考勤组是钉钉考勤的核心功能，通过合理设置考勤组，可以实现灵活高效的考勤管理
              </p>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-10">
            {/* Section 1 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">什么是考勤组？</h2>
              <div className="text-sm text-gray-700 space-y-3">
                <p>
                  考勤组是钉钉考勤管理的基本单位，用于对不同部门、不同岗位的员工进行分组管理。每个考勤组可以设置独立的考勤规则、打卡时间和打卡地点。
                </p>
                <p>
                  通过考勤组，企业可以针对不同的工作场景，制定灵活的考勤制度，满足各类员工的考勤需求。
                </p>
              </div>
            </div>

            {/* Section 2 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">如何创建考勤组？</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 1</span>
                    <span className="text-gray-900">进入考勤管理</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    在钉钉工作台中，找到"<span className="text-blue-600 font-medium">考勤打卡</span>"应用，点击进入考勤管理页面。在左侧导航栏选择"<span className="font-medium">考勤组管理</span>\"。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 2</span>
                    <span className="text-gray-900">新增考勤组</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    点击页面右上角的"<span className="font-medium">新增考勤组</span>\"按钮，进入考勤组创建页面。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 3</span>
                    <span className="text-gray-900">填写基本信息</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    填写考勤组名称、选择考勤类型（固定班制/排班制/自由工时）。根据企业实际情况选择合适的考勤类型。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 4</span>
                    <span className="text-gray-900">添加考勤人员</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    点击"<span className="font-medium">添加参与人</span>\"按钮，选择需要加入该考勤组的员工或部门。可以通过搜索功能快速查找员工。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 5</span>
                    <span className="text-gray-900">设置打卡时间</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    设置上下班打卡时间，可以设置多个班次。支持设置弹性时间、允许迟到分钟数等灵活配置。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 6</span>
                    <span className="text-gray-900">设置打卡地点</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    添加有效的打卡地点，可以设置多个地点。支持设置打卡范围（精确到米），确保员工在指定区域内打卡。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 7</span>
                    <span className="text-gray-900">完成创建</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    检查所有设置无误后，点击"<span className="font-medium">保存</span>\"按钮完成考勤组创建。考勤组将立即生效。
                  </p>
                </div>
              </div>
            </div>

            {/* Section 3 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">考勤组类型说明</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">固定班制</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    适用于上下班时间固定的员工，如行政、财务等岗位。可以设置每天固定的上下班时间，支持设置休息时间和加班规则。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">排班制</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    适用于需要轮班工作的员工，如客服、生产线等岗位。支持灵活安排班次，可以按周、按月进行排班。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">自由工时</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    适用于工作时间灵活的员工，如销售、研发等岗位。只需设置每天的打卡次数，不限制具体的打卡时间。
                  </p>
                </div>
              </div>
            </div>

            {/* Section 4 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">常见问题</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">一个员工可以加入多个考勤组吗？</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 不可以。每个员工只能属于一个考勤组。如果需要调整，需要先将员工从原考勤组中移除，再添加到新的考勤组。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">修改考勤组设置会影响历史数据吗？</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 不会。修改考勤组设置只对未来生效，不会影响已经产生的历史考勤数据。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">如何删除考勤组？</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 在考勤组管理页面，点击对应考勤组的"删除"按钮。注意：删除考勤组前，需要先将组内的所有员工移除或转移到其他考勤组。
                  </p>
                </div>
              </div>
            </div>

            {/* Section 5 */}
            <div className="pb-8">
              <h2 className="text-xl mb-4">使用建议</h2>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    根据企业实际情况，合理划分考勤组，建议按部门或岗位进行分组
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    定期检查考勤组设置，确保符合最新的考勤制度要求
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    合理设置打卡地点和范围，既要保证考勤准确性，又要避免过于严格影响员工体验
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    建议为新员工单独创建试用期考勤组，转正后再调整到正式考勤组
                  </span>
                </div>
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
                  如需查看详细操作视频，可以点击考勤组管理页面右上角的"视频说明"按钮。
                  如有任何问题，欢迎联系钉钉客服获取帮助。
                </p>
              </div>
            </div>
          </div>
        </>
      );
    } else if (currentDocument === '添加考勤成员视频说明') {
      return (
        <>
          {/* Banner */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">
                👥
              </div>
              <p className="text-sm">
                快速了解如何为考勤组添加和管理考勤成员，让考勤管理更加便捷
              </p>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-10">
            {/* Section 1 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">添加考勤成员概述</h2>
              <div className="text-sm text-gray-700 space-y-3">
                <p>
                  考勤成员是考勤组的核心组成部分。合理添加和管理考勤成员，可以确保考勤数据的准确性和完整性。
                </p>
                <p>
                  钉钉支持多种方式添加考勤成员包括按员工添加、按部门添加、批量导入等，满足不同场景的需求。
                </p>
              </div>
            </div>

            {/* Section 2 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">添加成员的方法</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">单个添加员工</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    在考勤人员管理页面，点击"添加参与人"按钮，在弹出的人员选择器中搜索并选择需要添加的员工，点击确定即可。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">按部门添加</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    在人员选择器中切换到"部门"标签，选择需要添加的部门，该部门下的所有员工将自动加入考勤组。支持择多个部门。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">批量导入</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    点击"批量导入"按钮，下载Excel模板，填写员工信息后上传。系统会自动匹配并添加员工到考勤组。
                  </p>
                </div>
              </div>
            </div>

            {/* Section 3 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">管理考勤成员</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">查看成员列表</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    在考勤人员管理页面可以查看当前考勤组的所有成员。支持按部门筛选、按姓名搜索，方便快速查找。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">移除成员</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    点击成员列表中的"移除"按钮，可以将员工从当前考勤组中移除。批量移除可以勾选多个员工后点击"批量移除"。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">转移成员</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    选中需要转移的员工，点击"转移到其他考勤组"，选择目标考勤组即可完成转移。
                  </p>
                </div>
              </div>
            </div>

            {/* Section 4 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">常见问题</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">新员工入职后如何快速添加到考勤组</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 建议在员工入职流程中设置自动加入考勤组的规则。也可以在考勤组设置中开启"新员工自动加入"功能，指定默认考勤组。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">员工离职后需要从考勤组中移除吗？</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 不需要手动移除。员工在钉钉中离职后，系统会自动将其从所有考勤组中移除，但会保留其历史考勤数据。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">如何批量修改员工的考勤组？</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 在考勤人员管理页面，勾选需要调整的员工，点击"批量转移"按钮，选择目标考勤组即可完成批量调整。
                  </p>
                </div>
              </div>
            </div>

            {/* Section 5 */}
            <div className="pb-8">
              <h2 className="text-xl mb-4">操作提示</h2>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    添加员工前，请确认员工已在钉钉通讯录中，否则无法添加
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    按部门添加时，新加入该部门的员工会自动加入考勤组
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    建议定期检查考勤组成员，及时更新人员变动
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    使用批量导入功能时，请严格按照模板格式填写，避免导入失败
                  </span>
                </div>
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
                  更多详细的操作说明，请查看考勤人员管理页面的视频教程。
                  如有任何疑问，欢迎联系钉钉客服获取帮助。
                </p>
              </div>
            </div>
          </div>
        </>
      );
    } else {
      // 默认显示"轻松入门"文档
      return (
        <>
          {/* Banner */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">
                📄
              </div>
              <p className="text-sm">
                钉钉文档让团队协作更高效，支持多人实时编辑、评论和分享
              </p>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-10">
            {/* Section 1 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">什么是钉钉文档？</h2>
              <div className="text-sm text-gray-700 space-y-3">
                <p>
                  钉钉文档是一款在线协作文档工具，支持多人实时编辑、评论和分享。团队成员可以同时在一个文档中工作，所有的修改都会实时同步，让协作变得更加高效。
                </p>
                <p>
                  无论是会议纪要、项目规划、还是团队知识库，钉钉文档都能帮助您的团队更好地协作。
                </p>
              </div>
            </div>

            {/* Section 2 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">主要功能</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">时协作编辑</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    多人可以同时编辑同一个文档，看到彼此的光标位置，实时查看其他人的修改内容。支持文字、图片、表格、链接等多种内容格式。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">智能评论</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    可以对文档的任何部分添加评论，@相关成员进行讨论。评论支持富文本格式，还可以上传图片和文件。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">权限管理</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    灵活的权限设置，可以为不同的成员设置查看、评论或编辑权限。支持分享链接时设置密码和有效期。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">历史版本</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    自动保存文档的每一个版本，可以随时查看历史记录，对比不同版本的差异，还可以恢复到任意历史版本。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-center gap-2">
                    <span className="text-blue-600">•</span>
                    <span className="text-gray-900">模板库</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    提供丰富的文档模板，包括会议纪要、项目计划、周报月报等，帮助您快速创建专业的文档。
                  </p>
                </div>
              </div>
            </div>

            {/* Section 3 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">如何开始使用？</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 1</span>
                    <span className="text-gray-900">创建文档</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    在钉钉工作台中，找到"<span className="text-blue-600 font-medium">文档</span>"应用，点击"<span className="font-medium">新建文档</span>"按钮，选择空白文档或使用模板创建。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 2</span>
                    <span className="text-gray-900">编辑内容</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    使用富文本编辑器输入内容，可以插入图片、表格、链接等。工具栏提供了丰富的格式化选项，让您的文档更加美观。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 3</span>
                    <span className="text-gray-900">邀请协作</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    点击右上角的"<span className="font-medium">分享</span>"按钮，选择要邀请的成员，设置相应的权限。被邀请的成员会收到通知，可以立即加入协作。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2">
                    <span className="text-blue-600 mr-2">步骤 4</span>
                    <span className="text-gray-900">实时协作</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-12">
                    团队成员可以同时编辑文档，通过评论功能进行讨论。所有的修改都会实时同步，确保每个人看到的都是最新版本。
                  </p>
                </div>
              </div>
            </div>

            {/* Section 4 */}
            <div className="pb-8 border-b border-gray-100">
              <h2 className="text-xl mb-4">常见问题</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">如何设置文档的访问权限？</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 点击文档右上角的"分享"按钮，可以设置谁可以查看、评论或编辑文档。您还可以生成分享链接，设置链接密码和有效期。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">文档是否会自动保存？</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 是的，钉钉文档会自动保存您的每一次编辑。您无需手动保存，所有的修改都会实时同步到云端。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">如何查看文档的修改历史？</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 点击文档右上角的"更多"按钮，选择"历史版本"，即可查看文档的所有历史记录，对比不同版本的差异，或恢复到某个历史版本。
                  </p>
                </div>

                <div>
                  <h3 className="text-base mb-2 flex items-start gap-2">
                    <span className="text-blue-600">Q:</span>
                    <span className="text-gray-900">是否支持导出文档？</span>
                  </h3>
                  <p className="text-sm text-gray-700 ml-6">
                    <span className="text-blue-600">A:</span> 支持。您可以将文档导出为Word、PDF等多种格式，方便在其他应用中使用或打印。
                  </p>
                </div>
              </div>
            </div>

            {/* Section 5 */}
            <div className="pb-8">
              <h2 className="text-xl mb-4">使用技巧</h2>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    使用 <span className="font-medium">@功能</span> 可以快速@团队成员，让他们收到通知并查看相关内容
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    善用 <span className="font-medium">文档模板</span>，可以节省大量时间，提高工作效率
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    定期整理 <span className="font-medium">文档目录</span>，使用文件夹分类管理，让文档井然有序
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    利用 <span className="font-medium">评论功能</span> 进行异步沟通，减少会议时间
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>
                    重要文档可以 <span className="font-medium">添加到收藏</span>，方便快速访问
                  </span>
                </div>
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
                  如果您在使用过程中遇到任何问题，可以联系钉钉客服获取帮助。
                  您也可以在帮助中心搜索更多相关内容，或观看视频教程了解详细操作步骤。
                </p>
              </div>
            </div>
          </div>
        </>
      );
    }
  };

  return (
    <div className="flex h-full bg-white">
      {/* Left Sidebar Navigation */}
      <aside className="w-[280px] border-r border-gray-200 flex flex-col bg-gray-50">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white text-xs">
              钉
            </div>
            <span className="text-sm">钉钉文档</span>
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
          <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-600 bg-blue-50 rounded">
            <span className="text-xs">📄</span>
            <span>我的文档</span>
          </button>
        </div>

        {/* Navigation Tree */}
        <nav className="flex-1 overflow-y-auto p-2">
          {/* 主导航菜单 */}
          <div className="mb-2 space-y-0.5">
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📁</span>
              <span>共享文档</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>⭐</span>
              <span>收藏</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>🗑️</span>
              <span>回收站</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📊</span>
              <span>表格</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📝</span>
              <span>文档</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>🎨</span>
              <span>思维导图</span>
            </button>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded">
              <span>📋</span>
              <span>表单</span>
            </button>
          </div>

          <div className="pt-2 border-t border-gray-200 mt-2">
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded mb-1">
              <span>➕</span>
              <span>新建文档</span>
            </button>
          </div>

          {/* 钉钉文档区域 */}
          <div className="pt-2 border-t border-gray-200 mt-2">
            <div className="px-3 py-1 text-xs text-gray-500 flex items-center justify-between">
              <span>文档中心</span>
              <button className="hover:text-gray-700">...</button>
            </div>
            
            {/* 钉钉文档（展开状态） */}
            <div className="mt-1">
              <button
                onClick={() => toggleItem('钉钉文档')}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-600 bg-blue-50 rounded"
              >
                {expandedItems.includes('钉钉文档') ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
                <span>📚</span>
                <span>钉钉文档</span>
              </button>

              {/* 钉钉文档下的帮助中心 */}
              {expandedItems.includes('钉钉文档') && (
                <div className="ml-3 mt-1 space-y-0.5">
                  {/* 帮助中心 */}
                  <div>
                    <button
                      onClick={() => toggleItem('帮助中心')}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded"
                    >
                      {expandedItems.includes('帮助中心') ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      <span>❓</span>
                      <span>帮助中心</span>
                    </button>

                    {/* 帮助中心的子项 */}
                    {expandedItems.includes('帮中心') && (
                      <div className="ml-3 mt-1 space-y-0.5">
                        <button className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded">
                          <span>📖</span>
                          <span>快速入门</span>
                        </button>

                        {/* 文档功能 */}
                        <div>
                          <button
                            onClick={() => toggleItem('文档功能')}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded"
                          >
                            {expandedItems.includes('文档功能') ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                            <span>⚙️</span>
                            <span>文档功能</span>
                          </button>

                          {/* 文档功能的子项 */}
                          {expandedItems.includes('文档功能') && (
                            <div className="ml-3 mt-1 space-y-0.5">
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>✏️</span>
                                <span>创建文档</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>👥</span>
                                <span>协作编辑</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-blue-600 bg-blue-50 rounded">
                                <span>📝</span>
                                <span>轻松入门</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>🔐</span>
                                <span>权限管理</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>💬</span>
                                <span>评论与反馈</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>📤</span>
                                <span>分享与导出</span>
                              </button>
                              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">
                                <span>🔍</span>
                                <span>搜索功能</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 其他文档相关项 */}
                  <button className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded">
                    <span>🎓</span>
                    <span>视频教程</span>
                  </button>

                  {/* 考勤打卡 */}
                  <div>
                    <button
                      onClick={() => toggleItem('考勤打卡')}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded"
                    >
                      {expandedItems.includes('考勤打卡') ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      <span>⏰</span>
                      <span>考勤打卡</span>
                    </button>

                    {/* 考勤打卡的子项 */}
                    {expandedItems.includes('考勤打卡') && (
                      <div className="ml-3 mt-1 space-y-0.5">
                        <button 
                          onClick={() => {
                            if (onOpenDocument) {
                              onOpenDocument('help-document', '如何设置考勤组');
                            }
                          }}
                          className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded"
                        >
                          <span>📋</span>
                          <span>如何设置考勤组</span>
                        </button>
                        <button 
                          onClick={() => {
                            console.log('点击添加考勤成员视频说明按钮', onOpenDocument);
                            if (onOpenDocument) {
                              onOpenDocument('attendance-member-video', '添加考勤成员视频说明');
                            }
                          }}
                          className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded"
                        >
                          <span>👥</span>
                          <span>添加考勤成员视频说明</span>
                        </button>
                      </div>
                    )}
                  </div>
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

      {/* Main Content Area */}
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
            <h1 className="text-lg">{getDocumentTitle()}</h1>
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
            {renderDocumentContent()}
          </div>
        </div>
      </main>
    </div>
  );
}