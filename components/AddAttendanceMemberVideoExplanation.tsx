import videoCover from "figma:asset/1e247cbc430a4a0e597fa1c490b6f5be01aa8867.png";

export function AddAttendanceMemberVideoExplanation() {
  return (
    <div className="h-full flex bg-white">
      {/* 主内容区 */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-8 py-6">
          {/* 标题 */}
          <h1 className="text-2xl mb-8">添加考勤成员视频说明</h1>

          {/* 视频部分 */}
          <div className="mb-8">
            <h2 className="text-lg mb-4">一分钟了解添加考勤成员</h2>
            <div className="relative w-full bg-gray-100 rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
              {/* 视频封面图 */}
              <img 
                src={videoCover} 
                alt="添加考勤成员视频封面" 
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* 视频控制栏 */}
              <div className="absolute bottom-0 left-0 right-0 bg-black/80 text-white px-4 py-2 flex items-center gap-3">
                <button className="hover:opacity-80">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </button>
                <span className="text-sm">0:00 / 1:07</span>
                <div className="flex-1 h-1 bg-white/30 rounded-full">
                  <div className="h-full w-0 bg-white rounded-full"></div>
                </div>
                <button className="hover:opacity-80">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
                  </svg>
                </button>
                <button className="hover:opacity-80">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                  </svg>
                </button>
                <button className="hover:opacity-80">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* 常见问题 */}
          <div className="mb-8">
            <h2 className="text-lg mb-4">常见问题</h2>
            
            <div className="space-y-6">
              {/* 问题1 */}
              <div>
                <h3 className="mb-2">1、部门成员可以自动加入考勤组吗？</h3>
                <div className="flex gap-2 text-sm text-gray-700">
                  <span className="flex-shrink-0">💡</span>
                  <p>
                    支持。可以在在成员中选定某部门后，即加入该部门下所有人员。同时新增了【+跟新成员进入入】、如新进员工入人员，或者员工入人员调其他部门【该部门下，属考同步调整出考勤组内】
                    （以个人加入考勤组部门除外）。
                  </p>
                </div>
              </div>

              {/* 问题2 */}
              <div>
                <h3 className="mb-2">2、把员工加进考勤组后，员工在电脑端看不到打卡页面？</h3>
                <p className="text-sm text-gray-700">说明：</p>
              </div>

              {/* 问题3 */}
              <div>
                <h3 className="mb-2">3、当员工在有效期未填，会继续加入考勤组吗？</h3>
              </div>

              {/* 问题4 */}
              <div>
                <h3 className="mb-2">4、当员工已上班开始打卡时，会继续加入考勤组吗？</h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 右侧大纲导航 */}
      <div className="w-64 border-l border-gray-200 bg-gray-50 p-4 overflow-y-auto">
        <h3 className="text-sm mb-3">大纲</h3>
        <div className="space-y-1 text-sm">
          <a href="#video" className="block text-blue-600 hover:underline">
            一分钟了解添加考勤成员
          </a>
          <a href="#faq" className="block text-blue-600 hover:underline">
            常见问题
          </a>
          <div className="ml-3 space-y-1 text-xs text-gray-600">
            <a href="#q1" className="block hover:text-blue-600">
              1、部门成员可以自动加入考勤组吗？
            </a>
            <a href="#q2" className="block hover:text-blue-600">
              2、把员工加进考勤组后，员工在电脑...
            </a>
            <a href="#q3" className="block hover:text-blue-600">
              3、当员工在有效期未填，会继续加入考...
            </a>
            <a href="#q4" className="block hover:text-blue-600">
              4、当员工已上班开始打卡时，会继续加...
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}