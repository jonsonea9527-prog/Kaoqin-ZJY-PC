import { ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';

export function PaaSGuideDocument() {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex h-full bg-white">
      {/* 左侧内容区 */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[800px] mx-auto px-8 py-6">
          {/* 标题 */}
          <h1 className="text-2xl mb-8 text-gray-900">人事PaaS使用指南</h1>

          {/* 使用场景 */}
          <section id="usage-scenario" className="mb-12">
            <h2 className="text-xl mb-4 text-gray-900">使用场景</h2>
            <div className="text-sm text-gray-700 leading-relaxed space-y-3">
              <p>
                人事PaaS平台是钉钉为企业提供的低代码开发平台，企业可以根据自身业务需求，在钉钉考勤、审批、报表等基础功能之上，进行深度定制和扩展。
              </p>
              <p>
                适用于以下场景：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>企业有特殊的考勤规则，标准功能无法满足</li>
                <li>需要将考勤数据与企业内部系统（如ERP、HRM）进行深度集成</li>
                <li>希望在考勤页面上展示企业自定义的数据和功能</li>
                <li>需要根据企业文化定制考勤流程和界面</li>
              </ul>
            </div>
          </section>

          {/* 功能介绍 */}
          <section id="feature-intro" className="mb-12">
            <h2 className="text-xl mb-4 text-gray-900">功能介绍</h2>
            <p className="text-sm text-gray-700 leading-relaxed mb-6">
              人事PaaS平台提供三大核心能力，帮助企业快速实现考勤系统的定制化开发：
            </p>

            {/* 核心页面定制 */}
            <div id="page-customization" className="mb-8">
              <h3 className="text-lg mb-3 text-gray-900">1. 核心页面定制</h3>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <img
                  src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop"
                  alt="核心页面定制示例"
                  className="w-full rounded border border-gray-200"
                />
              </div>
              <div className="text-sm text-gray-700 leading-relaxed space-y-2">
                <p>
                  <strong className="text-gray-900">能力说���：</strong>
                  支持对考勤打卡页、统计页、详情页等核心页面进行自定义开发，可以添加企业特有的功能模块，调整页面布局和交互方式。
                </p>
                <p>
                  <strong className="text-gray-900">应用示例：</strong>
                  某制造企业在打卡页面上增加了生产线选择功能，员工打卡时可以选择当前所在的生产线，便于后续的工时统计和产能分析。
                </p>
              </div>
            </div>

            {/* 考勤规则定制 */}
            <div id="rule-customization" className="mb-8">
              <h3 className="text-lg mb-3 text-gray-900">2. 考勤规则定制</h3>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <img
                  src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format&fit=crop"
                  alt="考勤规则定制示例"
                  className="w-full rounded border border-gray-200"
                />
              </div>
              <div className="text-sm text-gray-700 leading-relaxed space-y-2">
                <p>
                  <strong className="text-gray-900">能力说明：</strong>
                  提供灵活的规则引擎，支持企业自定义打卡规则、加班规则、请假规则等，可以实现复杂的考勤逻辑。
                </p>
                <p>
                  <strong className="text-gray-900">应用示例：</strong>
                  某零售企业实现了弹性工作制，员工每月累计工作满160小时即可，不限制每天的上下班时间。通过自定义规则，系统自动统计员工的月度工时，并在不足时发出提醒。
                </p>
              </div>
            </div>

            {/* 数据集成能力 */}
            <div id="data-integration" className="mb-8">
              <h3 className="text-lg mb-3 text-gray-900">3. 数据集成能力</h3>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <img
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop"
                  alt="数据集成能力示例"
                  className="w-full rounded border border-gray-200"
                />
              </div>
              <div className="text-sm text-gray-700 leading-relaxed space-y-2">
                <p>
                  <strong className="text-gray-900">能力说明：</strong>
                  提供标准API接口，支持考勤数据的导入导出，可以与企业现有的人事系统、财务系统等进行数据同步。
                </p>
                <p>
                  <strong className="text-gray-900">应用示例：</strong>
                  某集团企业将钉钉考勤数据自动同步到SAP系统，用于薪资计算和成本分析，大大减少了人工处理的工作量。
                </p>
              </div>
            </div>
          </section>

          {/* 如何开始 */}
          <section id="getting-started" className="mb-12">
            <h2 className="text-xl mb-4 text-gray-900">如何开始</h2>
            <div className="text-sm text-gray-700 leading-relaxed space-y-3">
              <p>
                <strong className="text-gray-900">第一步：申请开通</strong>
              </p>
              <p className="ml-4">
                联系您的钉钉专属服务顾问，或拨打400-xxx-xxxx申请开通人事PaaS平台权限。我们的技术团队会与您沟通具体需求，评估开发工作量。
              </p>
              
              <p className="pt-2">
                <strong className="text-gray-900">第二步：需求沟通</strong>
              </p>
              <p className="ml-4">
                由钉钉技术团队与企业进行需求对接，明确定制开发的功能范围、技术方案和开发周期。
              </p>
              
              <p className="pt-2">
                <strong className="text-gray-900">第三步：开发实施</strong>
              </p>
              <p className="ml-4">
                钉钉技术团队进行定制开发，企业可以参与测试验收，确保功能符合预期。
              </p>
              
              <p className="pt-2">
                <strong className="text-gray-900">第四步：上线运营</strong>
              </p>
              <p className="ml-4">
                功能开发完成后，部署到企业的钉钉环境中，正式上线使用。钉钉提供持续的技术支持和维护服务。
              </p>
            </div>
          </section>

          {/* 常见问题 */}
          <section id="faq" className="mb-12">
            <h2 className="text-xl mb-4 text-gray-900">常见问题</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm mb-2">
                  <strong className="text-gray-900">Q: 人事PaaS平台是否收费？</strong>
                </p>
                <p className="text-sm text-gray-700 ml-4">
                  A: 人事PaaS平台本身不收费，但定制开发会根据需求的复杂度收取相应的开发服务费用。具体费用需要与钉钉团队沟通后确定。
                </p>
              </div>
              
              <div>
                <p className="text-sm mb-2">
                  <strong className="text-gray-900">Q: 开发周期一般需要多久？</strong>
                </p>
                <p className="text-sm text-gray-700 ml-4">
                  A: 根据定制需求的复杂度，开发周期从2周到2个月不等。简单的页面定制可能只需要2-3周，复杂的规则引擎开发可能需要1-2个月。
                </p>
              </div>
              
              <div>
                <p className="text-sm mb-2">
                  <strong className="text-gray-900">Q: 企业需要有技术团队吗？</strong>
                </p>
                <p className="text-sm text-gray-700 ml-4">
                  A: 不需要。钉钉技术团队会负责所有的开发工作，企业只需要明确需求并参与测试验收即可。当然，如果企业有技术团队，可以更深度地参与开发过程。
                </p>
              </div>
              
              <div>
                <p className="text-sm mb-2">
                  <strong className="text-gray-900">Q: 定制的功能会影响标准功能吗？</strong>
                </p>
                <p className="text-sm text-gray-700 ml-4">
                  A: 不会。定制功能是在标准功能基础上的扩展，不会影响钉钉考勤的标准功能使用。企业可以同时使用标准功能和定制功能。
                </p>
              </div>
            </div>
          </section>

          {/* 联系我们 */}
          <section id="contact" className="mb-12">
            <h2 className="text-xl mb-4 text-gray-900">联系我们</h2>
            <div className="bg-blue-50 rounded-lg p-6">
              <p className="text-sm text-gray-700 mb-3">
                如果您对人事PaaS平台感兴趣，或有任何问题，欢迎联系我们：
              </p>
              <div className="text-sm text-gray-700 space-y-2">
                <p>📞 服务热线：400-xxx-xxxx</p>
                <p>📧 商务邮箱：business@dingtalk.com</p>
                <p>💬 在线咨询：点击页面右下角的"HR助手"图标</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* 右侧目录导航 */}
      <div className="w-[240px] border-l border-gray-200 bg-gray-50 p-6 overflow-y-auto flex-shrink-0">
        <h3 className="text-sm mb-4 text-gray-900">目录</h3>
        <nav className="space-y-2">
          <button
            onClick={() => scrollToSection('usage-scenario')}
            className="block w-full text-left text-sm text-gray-600 hover:text-blue-600 py-1 transition-colors"
          >
            使用场景
          </button>
          <button
            onClick={() => scrollToSection('feature-intro')}
            className="block w-full text-left text-sm text-gray-600 hover:text-blue-600 py-1 transition-colors"
          >
            功能介绍
          </button>
          <button
            onClick={() => scrollToSection('page-customization')}
            className="block w-full text-left text-sm text-gray-500 hover:text-blue-600 py-1 pl-4 transition-colors"
          >
            · 核心页面定制
          </button>
          <button
            onClick={() => scrollToSection('rule-customization')}
            className="block w-full text-left text-sm text-gray-500 hover:text-blue-600 py-1 pl-4 transition-colors"
          >
            · 考勤规则定制
          </button>
          <button
            onClick={() => scrollToSection('data-integration')}
            className="block w-full text-left text-sm text-gray-500 hover:text-blue-600 py-1 pl-4 transition-colors"
          >
            · 数据集成能力
          </button>
          <button
            onClick={() => scrollToSection('getting-started')}
            className="block w-full text-left text-sm text-gray-600 hover:text-blue-600 py-1 transition-colors"
          >
            如何开始
          </button>
          <button
            onClick={() => scrollToSection('faq')}
            className="block w-full text-left text-sm text-gray-600 hover:text-blue-600 py-1 transition-colors"
          >
            常见问题
          </button>
          <button
            onClick={() => scrollToSection('contact')}
            className="block w-full text-left text-sm text-gray-600 hover:text-blue-600 py-1 transition-colors"
          >
            联系我们
          </button>
        </nav>
      </div>
    </div>
  );
}