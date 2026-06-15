import { ArrowLeft } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import detailImage from 'figma:asset/12b1482ea91945c256bfbf0507ff0934ccfaab1e.png';
import scheduleReportImage from 'figma:asset/9fa8de8f35a68839ce0e112d4ba91a3449068405.png';

interface PluginIntroductionProps {
  pluginName: string;
  onBack: () => void;
}

export function PluginIntroduction({ pluginName, onBack }: PluginIntroductionProps) {
  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0" style={{ paddingTop: '14.61px', paddingBottom: '14.61px' }}>
        <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>插件介绍</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto" style={{ backgroundColor: '#F8FBFF' }}>
        <div className="Introduce-item">
          {/* App Info 区域 */}
          <div className="app-info bg-[rgb(248,251,255)] px-6 py-6">
            <div className="flex items-start gap-4">
              {/* Logo */}
              <img 
                src={
                  pluginName === '综合工时制' 
                    ? 'https://static.dingtalk.com/media/lALPDeC24jYMwH7M8Mzw_240_240.png'
                    : pluginName === '人件费率'
                    ? 'https://static.dingtalk.com/media/lALPDeC24jYMwH7M8Mzw_240_240.png'
                    : 'https://static.dingtalk.com/media/lALPDeC24jYMwH7M8Mzw_240_240.png'
                }
                alt="logo"
                className="w-[60px] h-[60px] rounded-lg flex-shrink-0"
              />
              
              {/* Info - 中间内容区 */}
              <div className="flex-1">
                <div className="text-base font-medium text-gray-800 mb-2">{pluginName}</div>
                <div className="text-xs text-gray-600 leading-relaxed">
                  {pluginName === '综合工时制' && (
                    '综合计算工时制是因工作性质特殊或者受季节及自然条件综合计算工时制限制，需在一段时间内连续作业，采取以周、月、季、年等为周期综合计算工作时间的一种工时制度。插件支持按特定制度给考勤组或人员设置工时上限，从而达成部门成本管控和员工工时合规性的目的。'
                  )}
                  {pluginName === '人件费率' && (
                    '排班系统实时显示每日人件和人件费率，帮助店长精准把控门店成本投入，实现更有效的资源利用。通过智能化的成本分析，帮助企业优化人力配置，提升经营效益。'
                  )}
                  {pluginName === '调度考勤报表' && (
                    '提供按天调度、小时支援的考勤结果报表。支持手动修改考勤结果和考勤数据与《钉钉薪酬》打通。实现跨门店人员调度管理，提升整体运营效率。'
                  )}
                </div>
              </div>

              {/* Actions - 右按钮 */}
              <div className="flex items-start flex-shrink-0">
                <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#1890ff] hover:text-[#40a9ff] transition-colors">
                  <img 
                    src="https://img.alicdn.com/tfs/TB1zC9aXbY1gK0jSZTEXXXDQVXa-16-16.png" 
                    alt="consult"
                    className="w-3.5 h-3.5"
                  />
                  免费咨询
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-[#F8FBFF] px-6 pt-4">
            <div className="border-b border-gray-200 flex justify-center">
              <div className="inline-block px-4 py-2 text-sm font-medium text-[#1890ff] border-b-2 border-[#1890ff]">
                详情
              </div>
            </div>
          </div>

          {/* Tab Content */}
          <div className="tab-wrap px-6 py-6">
            <div className="tab-detail bg-white rounded flex justify-center">
              {pluginName === '综合工时制' && (
                <img 
                  src="https://app67443.eapps.dingtalkcloud.com/menhuImage/plugin/synthesize.png"
                  alt="详情"
                  className="w-[640px]"
                />
              )}
              {pluginName === '人件费率' && (
                <ImageWithFallback 
                  src={detailImage}
                  alt="详情"
                  className="w-[640px]"
                />
              )}
              {pluginName === '调度考勤报表' && (
                <ImageWithFallback 
                  src={scheduleReportImage}
                  alt="详情"
                  className="w-[640px]"
                  style={{ marginBottom: '80px' }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}