import { useState } from 'react';
import { X } from 'lucide-react';
import videoCover from 'figma:asset/176114ade9670de572fd02923d57e8e4ebdde12d.png';

export function HelpDocument() {
  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden">
      {/* 标题栏 */}
      <div className="h-[62px] border-b border-gray-200 flex items-center px-6">
        <svg className="w-5 h-5 mr-3" viewBox="0 0 1024 1024" fill="#336df3" fillOpacity="0.9">
          <path d="M799.79135804 8.9834772a95.13134935 95.13134935 0 0 1 95.13134933 95.13134935v422.3831911c-49.77272198-45.51083751-115.67972081-75.15376599-184.40260757-75.153766h-3.31057095a42.80910721 42.80910721 0 0 0-39.42243118-59.47611961H233.7217769a42.80910721 42.80910721 0 0 0-0.68494571 85.61821441h359.9770259c-75.03960835 35.08444165-132.49894336 102.81796236-146.57838305 187.52291583-92.31546141 21.72800018-150.84026753 114.30982935-150.84026753 216.32868842 0 44.25510373 20.81473925 86.5695279 52.43639976 121.76812715H100.53788782a95.13134935 95.13134935 0 0 1-95.13134934-95.13134934V104.11482655a95.13134935 95.13134935 0 0 1 95.13134934-95.13134935h699.21541768z m-472.11786052 561.27496114H233.7217769a42.80910721 42.80910721 0 0 0-0.68494571 85.6182144h94.67471886a42.80910721 42.80910721 0 0 0 0-85.6182144z m340.11360015-356.74256002H233.7217769a42.80910721 42.80910721 0 0 0-0.68494571 85.61821439h434.75026648a42.80910721 42.80910721 0 0 0 0-85.61821439z m42.77105469 332.95972269c89.49957347 0 164.76749706 60.92211612 186.79991756 143.61028497A187.21849551 187.21849551 0 0 0 734.98788287 759.3415083l-1.02741859 1.29378634a24.88636099 24.88636099 0 0 0 40.03127182 29.60487594h0.03805253a137.55993116 137.55993116 0 0 1 129.75916051-49.08777628v0.7610508a137.48382607 137.48382607 0 0 1 114.7284073 135.61925163 137.40772099 137.40772099 0 0 1-134.17325511 137.48382607h-329.61109919a155.86320276 155.86320276 0 0 1-155.74904515-155.90125532c0-74.20245247 51.75145405-136.22809226 121.00707637-152.0579488a193.42105949 193.42105949 0 0 1 190.52906644-160.54366513z" />
        </svg>
        <h1 className="text-[16px] text-[#333333]">如何设置考勤组</h1>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧主内容区 */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-[800px] mx-auto px-6 py-8">
            {/* 主标题 */}
            <h2 className="text-[24px] mb-6">如何设置考勤组</h2>

            {/* 视频标题 */}
            <h3 className="text-[16px] mb-4">快速了解如何设置考勤组</h3>

            {/* 视频播放器 */}
            <div className="mb-8 bg-black rounded-lg overflow-hidden" style={{ height: '400px' }}>
              <div className="w-full h-full flex items-center justify-center relative">
                {/* 视频封面图片 */}
                <img 
                  src={videoCover} 
                  alt="视频封面"
                  className="w-full h-full object-cover"
                />
                
                {/* 底部控制条 */}
                <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-black/80 to-transparent flex items-end px-4 pb-2">
                  <div className="flex items-center gap-3 text-white text-sm w-full">
                    {/* 播放按钮 */}
                    <button className="hover:opacity-80">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    </button>
                    
                    {/* 时间显示 */}
                    <span className="text-xs">0:00 / 2:38</span>
                    
                    {/* 进度条 */}
                    <div className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                      <div className="h-full bg-white w-0"></div>
                    </div>
                    
                    {/* 右侧按钮组 */}
                    <div className="flex items-center gap-2">
                      <button className="hover:opacity-80">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
                        </svg>
                      </button>
                      <button className="hover:opacity-80">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                        </svg>
                      </button>
                      <button className="hover:opacity-80">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 常见问题标题 */}
            <h3 className="text-[18px] mb-4">常见问题</h3>

            {/* 问题列表 */}
            <div className="space-y-6">
              {/* 问题1 */}
              <div>
                <h4 className="text-[14px] mb-2">
                  <span className="mr-2">1.</span>
                  <span>如何设置大小周考勤组？</span>
                </h4>
                <p className="text-[14px] text-gray-600 leading-relaxed ml-5">
                  如果<span className="text-blue-600">同行记</span>里是用了大小周的考勤方案，即一周工作 6 天一周工作 5 天，宜识状况参照如下，你可以按照以下 2 种方式设置大小周考勤：
                </p>
              </div>

              {/* 问题1的子问题 */}
              <div className="ml-5 space-y-4">
                <div>
                  <h5 className="text-[14px] mb-2">方式 1 设置两种日期</h5>
                  <p className="text-[14px] text-gray-600 leading-relaxed">
                    在同【<span className="text-blue-600">固定班制</span>】案例，设<span className="text-blue-600">识出考勤日期</span>【周内日期】，选择22c中的7周四日期；
                  </p>
                  <p className="text-[14px] text-gray-600 leading-relaxed mt-2">
                    非周内日: 1工作2~考勤2工1-设置~考勤地址~进入班制考勤制度~考勤时间~转换日期生周四;
                  </p>
                </div>

                <div>
                  <h5 className="text-[14px] mb-2">方式 2 设置两种班型进入人员库本</h5>
                  <p className="text-[14px] text-gray-600 leading-relaxed">
                    建议先下载周六日志考勤本班型、大量周六本1和考勤本作为资源生成入库记录本时，已经设定好
                  </p>
                </div>
              </div>

              {/* 问题2 */}
              <div>
                <h4 className="text-[14px] mb-2">
                  <span className="mr-2">2.</span>
                  <span>四种考勤方式的区别和特点适用场景？</span>
                </h4>
              </div>

              {/* 问题3 */}
              <div>
                <h4 className="text-[14px] mb-2">
                  <span className="mr-2">3.</span>
                  <span>若假期于本人入离小时项目中干吗？记录人离为小时怎么使用？</span>
                </h4>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧目录栏 */}
        <div className="w-[280px] border-l border-gray-200 bg-gray-50 overflow-y-auto flex-shrink-0">
          <div className="p-6">
            {/* 大纲标题 */}
            <h3 className="text-[14px] mb-4">大纲</h3>

            {/* 如何设置考勤组 */}
            <div className="mb-6">
              <h4 className="text-[13px] text-blue-600 mb-2 cursor-pointer hover:underline">
                如何设置考勤组
              </h4>
              <div className="ml-3 space-y-2 text-[12px] text-gray-600">
                <div className="cursor-pointer hover:text-blue-600">
                  快递了解如何设置考勤组
                </div>
              </div>
            </div>

            {/* 常见问题 */}
            <div>
              <h4 className="text-[13px] mb-3">常见问题</h4>
              <div className="space-y-2 text-[12px] text-gray-600">
                <div className="cursor-pointer hover:text-blue-600">
                  1、如何设置大小周考勤组？
                </div>
                <div className="ml-3 space-y-1.5 text-[12px]">
                  <div className="cursor-pointer hover:text-blue-600">
                    方式 1 设置两种日期
                  </div>
                  <div className="cursor-pointer hover:text-blue-600">
                    方式 2 设置两种班型进入人员库本
                  </div>
                </div>
                <div className="cursor-pointer hover:text-blue-600">
                  2、四种考勤方式的区别和特点适用场景？
                </div>
                <div className="cursor-pointer hover:text-blue-600">
                  3、若假期于本人入离小时项目中干吗？记录人离为...
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}