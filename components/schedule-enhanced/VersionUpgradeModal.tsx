import { X, Check, Minus } from 'lucide-react';
import { useState } from 'react';

interface VersionUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
}

interface FeatureItem {
  name: string;
  advanced: boolean | 'dash'; // true=支持, false=不支持, 'dash'=横线
  flagship: boolean | 'dash';
}

interface FeatureCategory {
  title: string;
  features: FeatureItem[];
}

export function VersionUpgradeModal({ 
  isOpen, 
  onClose, 
  title = "导出班次 升级版本即可使用",
  description = "支持导出班次，进行班次规则备份和校验"
}: VersionUpgradeModalProps) {
  const [contactTime, setContactTime] = useState('工作时间（9点-18点）联系');

  if (!isOpen) return null;

  const featureCategories: FeatureCategory[] = [
    {
      title: '基础设置',
      features: [
        { name: '工作日历', advanced: true, flagship: true },
        { name: '工时制度', advanced: true, flagship: true },
        { name: '假勤审批', advanced: true, flagship: true },
      ]
    },
    {
      title: '考勤组、班次管理',
      features: [
        { name: '考勤人员', advanced: true, flagship: true },
        { name: '考勤人员自定义筛选', advanced: 'dash', flagship: true },
        { name: '考勤时间', advanced: true, flagship: true },
        { name: '考勤方式', advanced: true, flagship: true },
        { name: '关联规则', advanced: true, flagship: true },
        { name: '复制考勤组、班次', advanced: 'dash', flagship: true },
        { name: '导出考勤组、班次', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '排班管理',
      features: [
        { name: '按人排班', advanced: true, flagship: true },
        { name: '按周期排班', advanced: true, flagship: true },
        { name: '按班组，班次排班', advanced: true, flagship: true },
        { name: '划线排班', advanced: true, flagship: true },
        { name: '排班管控', advanced: true, flagship: true },
        { name: '排班合规', advanced: true, flagship: true },
        { name: '排班提醒', advanced: true, flagship: true },
        { name: '排班分析', advanced: true, flagship: true },
        { name: '员工调度', advanced: true, flagship: true },
      ]
    },
    {
      title: '打卡管理',
      features: [
        { name: '考勤机打卡', advanced: true, flagship: true },
        { name: '手机打卡', advanced: true, flagship: true },
        { name: '三方数据同步', advanced: 'dash', flagship: true },
        { name: '多时区打卡', advanced: 'dash', flagship: true },
        { name: '签到数据同步考勤', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '补卡管理',
      features: [
        { name: '补卡次数', advanced: true, flagship: true },
        { name: '补卡类型', advanced: true, flagship: true },
        { name: '补卡时限', advanced: true, flagship: true },
      ]
    },
    {
      title: '加班管理',
      features: [
        { name: '工作日加班', advanced: true, flagship: true },
        { name: '休息日加班', advanced: true, flagship: true },
        { name: '节假日加班', advanced: true, flagship: true },
        { name: '加班时长分割', advanced: true, flagship: true },
        { name: '加班时长包含排班', advanced: true, flagship: true },
        { name: '班次内加班', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '假期管理',
      features: [
        { name: '手动发假', advanced: true, flagship: true },
        { name: '定期发假', advanced: true, flagship: true },
        { name: '加班转调休', advanced: true, flagship: true },
        { name: '根据城市匹配额度', advanced: true, flagship: true },
        { name: '根据性别自动发假', advanced: true, flagship: true },
        { name: '假期过期转加班费', advanced: true, flagship: true },
        { name: '假期预支', advanced: true, flagship: true },
        { name: '批量请假', advanced: true, flagship: true },
        { name: '假期使用统计', advanced: true, flagship: true },
      ]
    },
    {
      title: '考勤统计',
      features: [
        { name: '按日/周/月查看团队统计', advanced: true, flagship: true },
        { name: '自定义团队统计', advanced: 'dash', flagship: true },
        { name: '按日/周/月查看员工统计', advanced: true, flagship: true },
        { name: '自定义员工统计', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '考勤报表',
      features: [
        { name: '打卡原始记录', advanced: true, flagship: true },
        { name: '汇总统计报表', advanced: true, flagship: true },
        { name: '年度报表', advanced: 'dash', flagship: true },
        { name: '考勤封帐', advanced: 'dash', flagship: true },
        { name: '报表自定义', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '考勤定制',
      features: [
        { name: '考勤页面定制', advanced: 'dash', flagship: true },
        { name: '考勤规则定制', advanced: 'dash', flagship: true },
      ]
    },
  ];

  const renderIcon = (value: boolean | 'dash') => {
    if (value === true) {
      return <Check className="w-4.5 h-4.5 text-gray-900" />;
    } else if (value === 'dash') {
      return <Minus className="w-4.5 h-4.5 text-gray-300" />;
    }
    return null;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 遮罩层 */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      
      {/* 弹窗内容 */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        {/* 标题 */}
        <div className="px-6 py-4">
          <h2 className="text-lg text-gray-900 text-[16px] font-bold">{title}</h2>
        </div>

        {/* 内容区域 - 可滚动 */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* 描述 */}
          <p className="text-sm text-gray-600 mb-4">{description}</p>

          {/* 功能图片 */}
          <div className="mb-6 bg-gray-100 rounded-lg overflow-hidden">
            <img 
              src="https://img.alicdn.com/imgextra/i2/O1CN010cdqO11h1tchJF7n6_!!6000000004218-2-tps-1656-960.png"
              alt="功能展示"
              className="w-full h-auto"
            />
          </div>

          {/* 版本对比标题 */}
          <h3 className="text-base text-gray-900 mb-4">各版本功能对比</h3>

          {/* 功能对比表格 */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {/* 表头 */}
            <div className="grid grid-cols-3 bg-gray-50">
              <div className="px-4 py-3 border-r border-gray-200">
                <span className="text-sm text-gray-700">功能</span>
              </div>
              <div className="px-4 py-3 border-r border-gray-200 bg-gradient-to-r from-[#E6F0FF] to-[#B7C6ED] border-2 border-[rgba(0,39,106,0.6)]">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-900">假勤高级版</span>
                  <span className="ml-2 px-2 py-0.5 bg-blue-600 text-white text-xs rounded">当前</span>
                </div>
              </div>
              <div className="px-4 py-3 bg-gradient-to-r from-[#FFF0E8] to-[#F3BAA3]">
                <span className="text-sm text-gray-900">假勤旗舰版</span>
              </div>
            </div>

            {/* 功能列表 */}
            <div>
              {featureCategories.map((category, categoryIndex) => (
                <div key={categoryIndex}>
                  {/* 分类标题行 */}
                  <div className="grid grid-cols-3 bg-gray-50 border-t border-gray-200">
                    <div className="px-4 py-3 border-r border-gray-200">
                      <span className="text-sm text-gray-900">{category.title}</span>
                    </div>
                    <div className="px-4 py-3 border-r border-gray-200 bg-[#E5EEFF]"></div>
                    <div className="px-4 py-3 bg-[rgba(255,213,181,0.25)]"></div>
                  </div>
                  
                  {/* 功能行 */}
                  {category.features.map((feature, featureIndex) => (
                    <div 
                      key={featureIndex}
                      className="grid grid-cols-3 border-t border-gray-200 hover:bg-gray-50"
                    >
                      <div className="px-4 py-3 border-r border-gray-200">
                        <span className="text-sm text-gray-700">{feature.name}</span>
                      </div>
                      <div className="px-4 py-3 border-r border-gray-200 bg-[#E5EEFF] flex items-center">
                        {renderIcon(feature.advanced)}
                      </div>
                      <div className="px-4 py-3 bg-[rgba(255,213,181,0.25)] flex items-center">
                        {renderIcon(feature.flagship)}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 底部操作栏 */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-col gap-3">
            {/* 上方：专家电话服务 */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-700">专家电话服务</span>
              <select
                value={contactTime}
                onChange={(e) => setContactTime(e.target.value)}
                className="px-3 py-2 rounded text-sm focus:outline-none"
              >
                <option value="工作时间（9点-18点）联系">工作时间（9点-18点）联系</option>
                <option value="非工作时间联系">非工作时间联系</option>
              </select>
            </div>

            {/* 下方：声明和按钮组 */}
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500 text-[14px]">
                阅读<span className="text-blue-600 cursor-pointer hover:underline">个人信息保护法律声明</span>
              </div>
              <div className="flex items-center gap-3">
                <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-100 text-sm">
                  立即升级
                </button>
                <button className="px-6 py-2 bg-[rgb(255,214,183)] text-[rgb(0,0,0)] rounded hover:bg-blue-700 text-sm">
                  同意声明并咨询
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}