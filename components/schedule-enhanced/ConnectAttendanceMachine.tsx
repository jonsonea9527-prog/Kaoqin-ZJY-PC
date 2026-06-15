import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface ConnectAttendanceMachineProps {
  onBack: () => void;
}

export function ConnectAttendanceMachine({ onBack }: ConnectAttendanceMachineProps) {
  const [activeTab, setActiveTab] = useState('1');
  const [machineModel, setMachineModel] = useState('dingtalk');
  const [isStepsExpanded, setIsStepsExpanded] = useState(true);

  const handlePurchase = () => {
    console.log('点击购买');
    // 实际项目中这里会打开购买链接
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 页面标题 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <button
          onClick={onBack}
          className="mr-2 p-1 hover:bg-gray-100 rounded transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>连接考勤机</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        <div className="p-5">
          {/* 标签页 */}
          <div className="border-b border-gray-200">
            <div className="flex gap-0 relative">
              <button
                onClick={() => setActiveTab('1')}
                className="px-4 py-3 relative transition-colors hover:opacity-80"
                style={{
                  fontSize: '16px',
                  color: activeTab === '1' ? '#000000' : 'rgba(23, 26, 29, 0.6)',
                  fontWeight: activeTab === '1' ? 'bold' : 'normal'
                }}
              >
                导出钉钉通讯录
              </button>
              <button
                onClick={() => setActiveTab('2')}
                className="px-4 py-3 relative transition-colors hover:opacity-80"
                style={{
                  fontSize: '16px',
                  color: activeTab === '2' ? '#000000' : 'rgba(23, 26, 29, 0.6)',
                  fontWeight: activeTab === '2' ? 'bold' : 'normal'
                }}
              >
                导入考勤记录
              </button>
              {/* 指示条 - 20×3px黑条，与文本居中对齐 */}
              <div
                className="absolute bottom-0 transition-all duration-300"
                style={{
                  left: activeTab === '1' ? '51px' : '173px',
                  width: '20px',
                  height: '3px',
                  backgroundColor: '#000000'
                }}
              />
            </div>
          </div>

          {/* 标签页内容 */}
          <div className="pt-6" style={{ maxWidth: '1150px' }}>
            {activeTab === '1' && (
              <div>
                {/* 机型选择和购买按钮 */}
                <div className="relative mb-9">
                  <h4 className="absolute text-sm" style={{ lineHeight: '30px' }}>
                    选择机型
                  </h4>
                  <div className="flex items-center" style={{ marginLeft: '64px' }}>
                    <div className="relative">
                      <select
                        value={machineModel}
                        onChange={(e) => setMachineModel(e.target.value)}
                        className="appearance-none px-3 py-1.5 pr-8 border border-gray-300 rounded text-sm text-gray-700 bg-white focus:outline-none focus:border-blue-500 cursor-pointer"
                        style={{ width: '140px' }}
                      >
                        <option value="dingtalk">钉钉智能考勤机</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    <button
                      onClick={handlePurchase}
                      className="ml-2 px-4 py-1.5 bg-[#1890FF] text-white rounded text-sm hover:bg-blue-600 transition-colors"
                    >
                      点击购买
                    </button>
                  </div>
                </div>

                {/* 操作步骤折叠面板 */}
                <div className="border border-gray-200 rounded">
                  <button
                    onClick={() => setIsStepsExpanded(!isStepsExpanded)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight
                        className={`w-4 h-4 text-gray-600 transition-transform ${
                          isStepsExpanded ? 'rotate-90' : ''
                        }`}
                      />
                      <span className="text-sm text-gray-700">操作步骤</span>
                    </div>
                  </button>

                  {isStepsExpanded && (
                    <div className="px-4 pb-6 pt-2">
                      <div className="grid grid-cols-4 gap-6">
                        {/* 步骤1 */}
                        <div>
                          <img
                            src="https://img.alicdn.com/tfs/TB1YEUwSFXXXXaJXpXXXXXXXXXX-458-344.png"
                            alt="步骤1"
                            className="w-full border-2 border-gray-100 rounded mb-4"
                          />
                          <div className="flex gap-3">
                            <div
                              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                              style={{ backgroundColor: '#2DB7F5' }}
                            >
                              1
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm text-gray-900 mb-1">手机打开钉钉APP</h4>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                首先确保网络环境良好并打开手机蓝牙，打开手机钉钉APP
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 步骤2 */}
                        <div>
                          <img
                            src="https://img.alicdn.com/tfs/TB1do3wSFXXXXajXpXXXXXXXXXX-458-344.png"
                            alt="步骤2"
                            className="w-full border-2 border-gray-100 rounded mb-4"
                          />
                          <div className="flex gap-3">
                            <div
                              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                              style={{ backgroundColor: '#2DB7F5' }}
                            >
                              2
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm text-gray-900 mb-1">扫描设置</h4>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                打开钉钉app左上角扫描按钮，对着考勤机外表二维码扫描
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 步骤3 */}
                        <div>
                          <img
                            src="https://img.alicdn.com/tfs/TB15yQeSFXXXXXqXVXXXXXXXXXX-458-344.png"
                            alt="步骤3"
                            className="w-full border-2 border-gray-100 rounded mb-4"
                          />
                          <div className="flex gap-3">
                            <div
                              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                              style={{ backgroundColor: '#2DB7F5' }}
                            >
                              3
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm text-gray-900 mb-1">连接网络</h4>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                扫描二维码之后，app上面操作考勤机连接wifi
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 步骤4 */}
                        <div>
                          <img
                            src="https://img.alicdn.com/tfs/TB13n3JSFXXXXahXXXXXXXXXXXX-458-344.png"
                            alt="步骤4"
                            className="w-full border-2 border-gray-100 rounded mb-4"
                          />
                          <div className="flex gap-3">
                            <div
                              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                              style={{ backgroundColor: '#2DB7F5' }}
                            >
                              4
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm text-gray-900 mb-1">绑定团队</h4>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                网络连接成功之后，即可绑定团队，根据你的需求完成考勤人员设置。
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === '2' && (
              <div>
                {/* 机型选择 */}
                <div className="relative mb-4">
                  <h4 className="absolute text-sm" style={{ lineHeight: '30px' }}>
                    选择机型
                  </h4>
                  <div style={{ marginLeft: '64px' }}>
                    <div className="relative inline-block">
                      <select
                        value={machineModel}
                        onChange={(e) => setMachineModel(e.target.value)}
                        className="appearance-none px-3 py-1.5 pr-8 border border-gray-300 rounded text-sm text-gray-700 bg-white focus:outline-none focus:border-blue-500 cursor-pointer"
                        style={{ width: '140px' }}
                      >
                        <option value="dingtalk">钉钉智能考勤机</option>
                        <option value="other">其他考勤机</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* 提示文案 - 与组件左边框对齐 */}
                <div className="mt-2 mb-4 text-sm" style={{ color: '#999999' }}>
                  提示：<br />
                  1.上传考勤记录最大周期为两个月
                </div>

                {/* 操作步骤折叠面板 */}
                <div className="mt-5 border border-gray-200 rounded">
                  <button
                    onClick={() => setIsStepsExpanded(!isStepsExpanded)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight
                        className={`w-4 h-4 text-gray-600 transition-transform ${
                          isStepsExpanded ? 'rotate-90' : ''
                        }`}
                      />
                      <span className="text-sm text-gray-700">操作步骤</span>
                    </div>
                  </button>

                  {isStepsExpanded && (
                    <div className="px-4 pb-6 pt-2">
                      <div className="grid grid-cols-4 gap-6">
                        {/* 步骤1 */}
                        <div>
                          <img
                            src="https://img.alicdn.com/tfs/TB1YEUwSFXXXXaJXpXXXXXXXXXX-458-344.png"
                            alt="步骤1"
                            className="w-full border-2 border-gray-100 rounded mb-4"
                          />
                          <div className="flex gap-3">
                            <div
                              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                              style={{ backgroundColor: '#2DB7F5' }}
                            >
                              1
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm text-gray-900 mb-1">手机打开钉钉APP</h4>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                首先确保网络环境良好并打开手机蓝牙，打开手机钉钉APP
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 步骤2 */}
                        <div>
                          <img
                            src="https://img.alicdn.com/tfs/TB1do3wSFXXXXajXpXXXXXXXXXX-458-344.png"
                            alt="步骤2"
                            className="w-full border-2 border-gray-100 rounded mb-4"
                          />
                          <div className="flex gap-3">
                            <div
                              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                              style={{ backgroundColor: '#2DB7F5' }}
                            >
                              2
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm text-gray-900 mb-1">扫描设置</h4>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                打开钉钉app左上角扫描按钮，对着考勤机外表二维码扫描
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 步骤3 */}
                        <div>
                          <img
                            src="https://img.alicdn.com/tfs/TB15yQeSFXXXXXqXVXXXXXXXXXX-458-344.png"
                            alt="步骤3"
                            className="w-full border-2 border-gray-100 rounded mb-4"
                          />
                          <div className="flex gap-3">
                            <div
                              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                              style={{ backgroundColor: '#2DB7F5' }}
                            >
                              3
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm text-gray-900 mb-1">连接网络</h4>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                扫描二维码之后，app上面操作考勤机连接wifi
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 步骤4 */}
                        <div>
                          <img
                            src="https://img.alicdn.com/tfs/TB13n3JSFXXXXahXXXXXXXXXXXX-458-344.png"
                            alt="步骤4"
                            className="w-full border-2 border-gray-100 rounded mb-4"
                          />
                          <div className="flex gap-3">
                            <div
                              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                              style={{ backgroundColor: '#2DB7F5' }}
                            >
                              4
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm text-gray-900 mb-1">绑定团队</h4>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                网络连接成功之后，即可绑定团队，根据你的需求完成考勤人员设置。
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}