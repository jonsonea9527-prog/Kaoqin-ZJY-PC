import { ArrowLeft, Filter, Check, X } from 'lucide-react';
import { useState } from 'react';
import { PluginIntroduction } from './PluginIntroduction';
import { ComprehensiveWorkHoursSettings } from './ComprehensiveWorkHoursSettings';
import { AttendanceReportConfig } from './AttendanceReportConfig';

interface PluginCenterProps {
  onBack: () => void;
}

interface Plugin {
  id: number;
  name: string;
  icon: string;
  description: string;
  isActivated: boolean;
  iconBgColor: string;
  iconColor: string;
}

export function PluginCenter({ onBack }: PluginCenterProps) {
  const [showIntroduction, setShowIntroduction] = useState(false);
  const [selectedPlugin, setSelectedPlugin] = useState<string>('');
  const [showSettings, setShowSettings] = useState(false);

  const plugins: Plugin[] = [
    {
      id: 1,
      name: '综合工时制',
      icon: 'filter',
      description: '综合工时制根据实际工作需求，以周期方式调整工作时长，与法定标准工时持平。',
      isActivated: true,
      iconBgColor: '#555CE1',
      iconColor: '#FFFFFF'
    },
    {
      id: 2,
      name: '人件费率',
      icon: 'filter',
      description: '排班系统实时显示每日人件费和人件费率，帮助店长精准把控门店成本投入，实现更有效的资源利用。',
      isActivated: false,
      iconBgColor: '#555CE1',
      iconColor: '#FFFFFF'
    },
    {
      id: 3,
      name: '调度考勤报表',
      icon: 'filter',
      description: '提供按天调度、小时支援的考勤结果报表。支持手动修改考勤结果和考勤数据与《钉钉薪酬》打通。',
      isActivated: true,
      iconBgColor: '#555CE1',
      iconColor: '#FFFFFF'
    }
  ];

  const handleIntroduce = (pluginName: string) => {
    setSelectedPlugin(pluginName);
    setShowIntroduction(true);
  };

  const handleSettings = (pluginName: string) => {
    setSelectedPlugin(pluginName);
    setShowSettings(true);
  };

  const handleContactActivate = (pluginName: string) => {
    console.log('联系开通:', pluginName);
  };

  // 如果显示介绍页面，则渲染 PluginIntroduction 组件
  if (showIntroduction) {
    return (
      <PluginIntroduction
        pluginName={selectedPlugin}
        onBack={() => setShowIntroduction(false)}
      />
    );
  }

  // 如果显示设置页面，则渲染对应插件的设置组件
  if (showSettings) {
    // 根据不同的插件名称渲染不同的设置页面
    if (selectedPlugin === '综合工时制') {
      return (
        <ComprehensiveWorkHoursSettings
          pluginName={selectedPlugin}
          onBack={() => setShowSettings(false)}
        />
      );
    } else if (selectedPlugin === '调度考勤报表') {
      return (
        <AttendanceReportConfig
          onBack={() => setShowSettings(false)}
        />
      );
    }
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>插件中心</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto bg-[rgb(255,255,255)]">
        <div className="p-6">
          {/* 插件卡片列表 */}
          <div className="flex items-start gap-[16px]">
            {plugins.map((plugin) => (
              <div
                key={plugin.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col"
                style={{
                  width: '320px',
                  height: '183px',
                  padding: '16px 12px'
                }}
              >
                {/* 头部 */}
                <div className="flex items-center justify-between">
                  {/* 左侧：图标和名称 */}
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: plugin.iconBgColor }}
                    >
                      <Filter className="w-4 h-4" style={{ color: plugin.iconColor }} />
                    </div>
                    <span className="text-black font-bold" style={{ fontSize: '14px' }}>{plugin.name}</span>
                  </div>

                  {/* 右侧：开通状态 */}
                  <div className="flex items-center gap-1">
                    {plugin.isActivated ? (
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-[1px]" style={{ width: '68px', height: '24px', backgroundColor: '#E0F5E8' }}>
                        <svg className="w-3 h-3" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                          <path d="M512 0C228.430769 0 0 228.430769 0 512s228.430769 512 512 512 512-228.430769 512-512S795.569231 0 512 0z m0 945.230769C271.753846 945.230769 78.769231 752.246154 78.769231 512S271.753846 78.769231 512 78.769231s433.230769 192.984615 433.230769 433.230769-192.984615 433.230769-433.230769 433.230769z" fill="#1afa29"></path>
                          <path d="M716.8 330.830769l-208.738462 248.123077c-15.753846 15.753846-43.323077 19.692308-59.076923 7.876923L299.323077 472.615385c-15.753846-11.815385-43.323077-7.876923-55.138462 7.876923-11.815385 15.753846-7.876923 43.323077 7.876923 55.138461l149.661539 114.215385c19.692308 15.753846 47.261538 23.630769 74.830769 23.630769 35.446154 0 70.892308-15.753846 94.523077-43.323077l208.738462-248.123077c15.753846-15.753846 11.815385-43.323077-3.938462-55.138461-19.692308-15.753846-43.323077-15.753846-59.076923 3.938461z" fill="#1afa29"></path>
                        </svg>
                        <span className="text-xs text-green-600 whitespace-nowrap">已开通</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-[1px]" style={{ width: '68px', height: '24px', backgroundColor: '#EAECED' }}>
                        <svg className="w-3 h-3" viewBox="0 0 1035 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                          <path d="M972.550494 326.095636c-24.872645-58.823304-60.482966-111.631728-105.828482-156.977244-45.345516-45.345516-98.15394-80.944698-156.977244-105.828482-60.917374-25.763738-125.599617-38.829396-192.253405-38.829396S386.155332 37.526172 325.22682 63.28991c-58.812166 24.872645-111.631728 60.482966-156.977244 105.828482s-80.944698 98.15394-105.828482 156.977244c-25.763738 60.917374-38.829396 125.599617-38.829396 192.253405s13.065657 131.336031 38.829396 192.264543c24.872645 58.812166 60.482966 111.631728 105.828482 156.977244s98.15394 80.944698 156.977244 105.828482c60.917374 25.763738 125.599617 38.829396 192.264543 38.829396s131.336031-13.065657 192.253405-38.829396c58.823304-24.872645 111.631728-60.482966 156.977244-105.828482 45.345516-45.345516 80.944698-98.15394 105.828482-156.977244 25.763738-60.917374 38.829396-125.599617 38.829395-192.264543s-13.065657-131.336031-38.829395-192.253405zM517.491363 923.139364c-223.196624 0-404.779185-181.582561-404.779184-404.779185s181.571422-404.790323 404.779184-404.790323 404.779185 181.582561 404.779185 404.779185-181.582561 404.779185-404.779185 404.779184z m218.62977-560.40865L580.491668 518.360179l155.629465 155.629466c17.398599 17.398599 17.398599 45.612844 0 63.011443-8.699299 8.699299-20.105295 13.054519-31.500152 13.054518s-22.800853-4.355219-31.500153-13.054518L517.491363 581.371623 361.861898 737.001088c-8.699299 8.699299-20.105295 13.054519-31.500152 13.054518s-22.800853-4.355219-31.500153-13.054518c-17.398599-17.398599-17.398599-45.612844 0-63.011443l155.629466-155.629466-155.629466-155.629465c-17.398599-17.398599-17.398599-45.612844 0-63.011443s45.612844-17.398599 63.011444 0L517.502502 455.348736l155.629465-155.629465c17.398599-17.398599 45.612844-17.398599 63.011443 0s17.398599 45.612844 0 63.011443z" fill="#bfbfbf"></path>
                        </svg>
                        <span className="text-xs text-gray-500 whitespace-nowrap">未开通</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 内容区域 */}
                <div 
                  className="flex-1"
                  style={{
                    width: '294px',
                    height: '87px',
                    padding: '12px 48px 12px 36px'
                  }}
                >
                  <p className="text-sm text-gray-600 leading-[1.6]">
                    {plugin.description}
                  </p>
                </div>

                {/* 底部按钮 */}
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleIntroduce(plugin.name)}
                    className="py-1.5 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors"
                    style={{ width: '61px' }}
                  >
                    介 绍
                  </button>
                  {plugin.isActivated ? (
                    <button
                      onClick={() => handleSettings(plugin.name)}
                      className="py-1.5 bg-[#348AF7] text-white rounded text-sm hover:opacity-90 transition-colors"
                      style={{ width: '61px' }}
                    >
                      设 置
                    </button>
                  ) : (
                    <button
                      onClick={() => handleContactActivate(plugin.name)}
                      className="py-1.5 bg-[#348AF7] text-white rounded text-sm hover:opacity-90 transition-colors"
                      style={{ width: '86px' }}
                    >
                      联系开通
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}