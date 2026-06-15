import { useState, useRef } from "react";
import { ArrowLeft, Plus, ChevronDown, ChevronRight } from "lucide-react";
import { FormGroupsTable, FormGroupsTableRef } from "./FormGroupsTable";

interface OAApprovalManagementPageProps {
  onBack: () => void;
}

export function OAApprovalManagementPage({ onBack }: OAApprovalManagementPageProps) {
  const [activeMenu, setActiveMenu] = useState("form");
  const [activeGroupIndex, setActiveGroupIndex] = useState(0);
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});
  const formGroupsTableRef = useRef<FormGroupsTableRef>(null);

  // 分组列表 - 移到顶部tab位置
  const groups = [
    "薪酬", "25年11月", "25年9月版本", "测试组事", "25年5月", "IPO公司",
    "门店巡检理", "办测试...", "云计", "人事行政", "财务管理", "采购管理",
    "行政管理", "法务管理", "项目理", "客户管理", "销售管理", "市场活动",
    "产品研发", "质量管理", "供应链管理", "仓物流", "资产管理", "IT运维",
    "其他", "已停用"
  ];

  // 处理分组点击 - 滚动到对应分组
  const handleGroupClick = (groupIndex: number) => {
    setActiveGroupIndex(groupIndex);
    formGroupsTableRef.current?.scrollToGroup(groupIndex);
  };

  // 切换子菜单展开状态
  const toggleSubmenu = (menuId: string) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F5F5F6] overflow-hidden">
      {/* 顶部标题栏 */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
            <span className="text-base">返回</span>
          </button>
          <h1 className="text-xl font-semibold">OA审批管理</h1>
        </div>
        <button className="flex items-center gap-2 bg-[#1890FF] text-white px-4 py-2 rounded hover:bg-[#0066FF] transition-colors">
          <Plus className="h-4 w-4" />
          <span>创建表单</span>
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* 左侧菜单栏 */}
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
          {/* 标题区域 */}
          <div className="px-4 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <img 
                className="w-8 h-8 rounded" 
                src="https://img.alicdn.com/imgextra/i3/O1CN01cRJlqs1PaYLBMU8sS_!!6000000001857-0-tps-480-480.jpg_145x145q80.jpg" 
                alt="OA"
              />
              <div className="text-sm font-medium">OA审批管理后台</div>
            </div>
          </div>

          {/* 菜单项 */}
          <div className="flex-1 overflow-y-auto py-2">
            {/* 表单管理 */}
            <button
              onClick={() => setActiveMenu("form")}
              className={`w-full px-2 py-2.5 flex items-center gap-2.5 text-left transition-colors ${
                activeMenu === "form"
                  ? "bg-[#E6F7FF] text-[#1890FF]"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <svg width="1em" height="1em" fill="none" viewBox="0 0 48 48" className="flex-shrink-0 ml-2">
                <path fill="currentColor" fillRule="evenodd" d="M5 11v26q0 2.485 1.757 4.243Q8.515 43 11 43h26q2.485 0 4.243-1.757Q43 39.485 43 37V11q0-2.485-1.757-4.243Q39.485 5 37 5H11Q8.515 5 6.757 6.757 5 8.515 5 11m4.586 27.414Q9 37.828 9 37V11q0-.828.586-1.414T11 9h26q.828 0 1.414.586T39 11v26q0 .828-.586 1.414T37 39H11q-.828 0-1.414-.586M27 17H17a2 2 0 1 1 0-4h10a2 2 0 1 1 0 4m6 8H17a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4m-10 8h-6a2 2 0 1 1 0-4h6a2 2 0 1 1 0 4"></path>
              </svg>
              <div className="text-sm">表单管理</div>
            </button>

            {/* 数据管理 */}
            <button
              onClick={() => setActiveMenu("dataManage")}
              className={`w-full px-2 py-2.5 flex items-center gap-2.5 text-left transition-colors ${
                activeMenu === "dataManage"
                  ? "bg-[#E6F7FF] text-[#1890FF]"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <svg width="1em" height="1em" fill="none" viewBox="0 0 48 48" className="flex-shrink-0 ml-2">
                <path fill="currentColor" d="M5 37V11q0-2.485 1.757-4.243Q8.515 5 11 5h26q2.485 0 4.243 1.757Q43 8.515 43 11v26q0 2.485-1.757 4.243Q39.485 43 37 43H11q-2.485 0-4.243-1.757Q5 39.485 5 37m4 0q0 2 2 2h5.5v-7.5H9zm0-9.5h7.5v-7H9zm30-11V11q0-2-2-2H11q-2 0-2 2v5.5zm0 4h-7.5v7H39zm0 11h-7.5V39H37q2 0 2-2zM27.5 39v-7.5h-7V39zm-7-11.5h7v-7h-7z"></path>
              </svg>
              <div className="text-sm">数据管理</div>
            </button>

            {/* 应用管理 */}
            <button
              onClick={() => setActiveMenu("appManage")}
              className={`w-full px-2 py-2.5 flex items-center gap-2.5 text-left transition-colors ${
                activeMenu === "appManage"
                  ? "bg-[#E6F7FF] text-[#1890FF]"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" className="flex-shrink-0 ml-2">
                <path d="M471.85 74.027a85.333 85.333 0 0175.82-2.219l4.48 2.24 320 170.667a85.333 85.333 0 0145.055 70.57l.128 4.715v384a85.333 85.333 0 01-41.088 72.96l-4.096 2.347-320 170.666a85.333 85.333 0 01-75.818 2.219l-4.48-2.24-320-170.667a85.333 85.333 0 01-45.056-70.57l-.128-4.715V320a85.333 85.333 0 0141.088-72.96l4.096-2.347 320-170.666zM512 149.333L192 320v384l320 170.667L832 704V320L512 149.333zM315.435 344.747l3.008 1.45L512 447.424l193.557-101.227a42.667 42.667 0 0142.454 73.942l-2.902 1.664-190.442 99.584v203.946a42.667 42.667 0 11-85.334 0V521.408l-190.442-99.605a42.667 42.667 0 0136.544-77.035z"></path>
              </svg>
              <div className="text-sm">应用管理</div>
            </button>

            {/* 集成开放 */}
            <div>
              <button
                onClick={() => toggleSubmenu("integration")}
                className="w-full px-2 py-2.5 flex items-center justify-between text-left transition-colors text-gray-700 hover:bg-gray-50"
              >
                <div className="flex items-center gap-2.5">
                  <svg width="1em" height="1em" viewBox="0 0 18 18" fill="currentColor" className="flex-shrink-0 ml-2">
                    <path d="M.75 3.75v7.5q0 .932.659 1.591.659.659 1.591.659h5.25v1.125H4.5a.75.75 0 000 1.5h9a.75.75 0 000-1.5H9.75V13.5H15q.932 0 1.591-.659.659-.659.659-1.591v-7.5q0-.932-.659-1.591Q15.932 1.5 15 1.5H3q-.932 0-1.591.659Q.75 2.818.75 3.75zm14.78 8.03q-.22.22-.53.22H3q-.31 0-.53-.22-.22-.22-.22-.53v-7.5q0-.31.22-.53Q2.69 3 3 3h12q.31 0 .53.22.22.22.22.53v7.5q0 .31-.22.53zm-6.714-1.725l3.75-4.313.016-.02a.75.75 0 00-1.148-.964L8.212 8.464 6.53 6.782a.75.75 0 00-1.06 1.06l2.25 2.25a.743.743 0 00.582.219.75.75 0 00.514-.256z" fillRule="evenodd"></path>
                  </svg>
                  <div className="text-sm">集成开放</div>
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${expandedMenus.integration ? '' : '-rotate-90'}`} />
              </button>
            </div>

            {/* 系统管理 */}
            <div>
              <button
                onClick={() => toggleSubmenu("systemManage")}
                className="w-full px-2 py-2.5 flex items-center justify-between text-left transition-colors text-gray-700 hover:bg-gray-50"
              >
                <div className="flex items-center gap-2.5">
                  <svg width="1em" height="1em" fill="none" viewBox="0 0 48 48" className="flex-shrink-0 ml-2">
                    <path fill="currentColor" fillRule="evenodd" d="M6.695 11.486a4.024 4.024 0 0 1 5.376-1.54l.624.333c2.314 1.233 5.124-.363 5.252-2.981a3.575 3.575 0 0 1 3.57-3.401h5.215a3.575 3.575 0 0 1 3.57 3.4c.128 2.62 2.938 4.215 5.252 2.982l.625-.332a4.024 4.024 0 0 1 5.376 1.54l2.048 3.547a4.495 4.495 0 0 1-1.243 5.879c-2.462 1.796-2.462 5.467 0 7.262a4.495 4.495 0 0 1 1.243 5.879L41.555 37.6a4.024 4.024 0 0 1-5.376 1.54l-.624-.332c-2.315-1.233-5.124.363-5.252 2.981a3.575 3.575 0 0 1-3.571 3.402h-5.214a3.576 3.576 0 0 1-3.571-3.402c-.128-2.619-2.938-4.214-5.252-2.981l-.624.332a4.024 4.024 0 0 1-5.377-1.54l-2.124-3.68a4.59 4.59 0 0 1 1.057-5.835 4.588 4.588 0 0 0 0-7.084 4.59 4.59 0 0 1-1.057-5.836zm1.34 5.68q-.25.432.135.748a8.5 8.5 0 0 1 2.346 3.042 8.5 8.5 0 0 1 .783 3.588 8.5 8.5 0 0 1-.783 3.588 8.5 8.5 0 0 1-2.347 3.042q-.384.316-.135.748l2.124 3.68q.012.02.032.009l.625-.333a7.44 7.44 0 0 1 3.775-.89 7.5 7.5 0 0 1 3.526.989 7.5 7.5 0 0 1 2.656 2.52 7.4 7.4 0 0 1 1.14 3.295h4.426a7.4 7.4 0 0 1 1.14-3.294 7.5 7.5 0 0 1 2.656-2.521 7.5 7.5 0 0 1 3.526-.989 7.44 7.44 0 0 1 3.775.89l.624.333q.02.01.032-.01l2.048-3.547q.223-.385-.137-.647a8.37 8.37 0 0 1-2.615-3.104 8.4 8.4 0 0 1-.873-3.759q0-1.986.873-3.758a8.37 8.37 0 0 1 2.615-3.105q.36-.261.137-.647l-2.048-3.547q-.012-.02-.032-.01l-.625.333a7.44 7.44 0 0 1-3.775.89 7.5 7.5 0 0 1-3.525-.989 7.5 7.5 0 0 1-2.656-2.52 7.4 7.4 0 0 1-1.14-3.294h-4.426a7.4 7.4 0 0 1-1.14 3.293 7.5 7.5 0 0 1-2.656 2.521 7.5 7.5 0 0 1-3.526.989 7.44 7.44 0 0 1-3.775-.89l-.624-.333q-.021-.01-.032.01zM32 24a7.9 7.9 0 0 1-.562 2.945 7.9 7.9 0 0 1-1.781 2.712 7.9 7.9 0 0 1-2.712 1.781A7.9 7.9 0 0 1 24 32a7.9 7.9 0 0 1-2.945-.562 7.9 7.9 0 0 1-2.712-1.781 7.9 7.9 0 0 1-1.781-2.712A7.9 7.9 0 0 1 16 24q0-1.526.562-2.945a7.9 7.9 0 0 1 1.781-2.712 7.9 7.9 0 0 1 2.712-1.781A7.9 7.9 0 0 1 24 16a7.9 7.9 0 0 1 2.945.562q1.54.61 2.712 1.781a7.9 7.9 0 0 1 1.781 2.712Q32 22.475 32 24m-4 0q0-1.657-1.172-2.828A3.85 3.85 0 0 0 24 20q-1.657 0-2.828 1.172A3.85 3.85 0 0 0 20 24q0 1.657 1.172 2.828A3.85 3.85 0 0 0 24 28q1.657 0 2.828-1.172A3.85 3.85 0 0 0 28 24"></path>
                  </svg>
                  <div className="text-sm">系统管理</div>
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${expandedMenus.systemManage ? '' : '-rotate-90'}`} />
              </button>
            </div>

            {/* 跨组织管理 */}
            <button
              onClick={() => setActiveMenu("externalTemplate")}
              className={`w-full px-2 py-2.5 flex items-center gap-2.5 text-left transition-colors ${
                activeMenu === "externalTemplate"
                  ? "bg-[#E6F7FF] text-[#1890FF]"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" className="flex-shrink-0 ml-2">
                <path d="M544.32 202.987c99.968-99.99 262.059-99.99 362.027 0 98.304 98.304 99.946 256.682 4.864 357.034l-4.907 5.056-304.192 301.654a128 128 0 01-176.235 3.797l-4.01-3.797-291.52-289.046-12.672-12.672c-100.011-99.946-100.011-262.058-.022-362.026 98.304-98.304 256.683-99.947 356.992-4.907l5.035 4.907 32.277 33.429 32.363-33.43zm-124.97 60.33a170.667 170.667 0 00-245.547 237.035l4.16 4.31 12.565 12.543 291.413 288.918a42.667 42.667 0 0057.387 2.474l2.71-2.474 221.205-219.371-104-104.533-28.011 28.032a138.667 138.667 0 01-199.573-192.534l3.456-3.584 16.917-16.917-32.683-33.899zm426.666 0a170.667 170.667 0 00-237.056-4.16l-4.31 4.16-41.386 42.902.213.213-12.48 12.48-8.256 8.576a44.384 44.384 0 01-3.605 3.35l-43.67 43.647a53.333 53.333 0 0072.854 77.824l2.56-2.41 58.07-58.24a42.667 42.667 0 0158.197-2.198l2.346 2.176 134.358 135.019 20.608-20.437 5.674-5.803a170.667 170.667 0 00-4.117-237.099z"></path>
              </svg>
              <div className="text-sm">跨组织管理</div>
            </button>

            {/* 版本管理 */}
            <button
              onClick={() => setActiveMenu("oaPlus")}
              className={`w-full px-2 py-2.5 flex items-center gap-2.5 text-left transition-colors ${
                activeMenu === "oaPlus"
                  ? "bg-[#E6F7FF] text-[#1890FF]"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <svg width="1em" height="1em" fill="none" viewBox="0 0 48.003 48" className="flex-shrink-0 ml-2">
                <path fill="currentColor" fillRule="evenodd" d="M31.761 15.243Q33.52 17 36.004 17t4.243-1.757q1.757-1.758 1.757-4.243t-1.757-4.243Q38.489 5 36.004 5T31.76 6.757Q30.76 7.76 30.328 9H8.004a2 2 0 1 0 0 4h22.324q.43 1.24 1.433 2.243m5.657-2.829q-.586.585-1.414.586a1.93 1.93 0 0 1-1.414-.586A1.93 1.93 0 0 1 34.004 11q0-.828.586-1.414Q35.176 9 36.004 9q.829 0 1.414.586T38.004 11t-.586 1.414M40.004 22H29.68q-.43-1.24-1.433-2.243Q26.489 18 24.004 18t-4.243 1.757Q18.76 20.76 18.328 22H8.004a2 2 0 1 0 0 4h10.324q.43 1.24 1.433 2.243Q21.52 30 24.004 30t4.243-1.757Q29.249 27.239 29.68 26h10.324a2 2 0 1 0 0-4m-14.586.586q.585.585.586 1.414 0 .829-.586 1.414-.585.585-1.414.586a1.93 1.93 0 0 1-1.414-.586A1.93 1.93 0 0 1 22.004 24q0-.829.586-1.414.585-.585 1.414-.586.829 0 1.414.586M7.761 41.243Q9.52 43 12.004 43t4.243-1.757Q17.249 40.239 17.68 39h22.324a2 2 0 1 0 0-4H17.68q-.43-1.24-1.433-2.243Q14.489 31 12.004 31T7.76 32.757 6.004 37t1.757 4.243m5.657-5.657q.586.586.586 1.414 0 .829-.586 1.414-.585.585-1.414.586a1.93 1.93 0 0 1-1.414-.586A1.93 1.93 0 0 1 10.004 37q0-.829.586-1.414.585-.585 1.414-.586.829 0 1.414.586"></path>
              </svg>
              <div className="text-sm flex items-center gap-2">
                版本管理
                <span className="px-1.5 py-0.5 bg-gray-200 text-gray-600 text-xs rounded">试用过期</span>
              </div>
            </button>
          </div>

          {/* 底部帮助内容 */}
          <div className="border-t border-gray-100 py-2">
            <button className="w-full px-4 py-2 flex items-center gap-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <svg width="1em" height="1em" fill="none" viewBox="0 0 48 48">
                <path fill="currentColor" d="M24 44.997c11.598 0 21-9.402 21-21s-9.402-21-21-21-21 9.402-21 21 9.402 21 21 21M39.806 17.74Q41 20.754 41 23.997t-1.194 6.258q-1.296 3.273-3.785 5.763-2.49 2.49-5.763 3.785-3.015 1.194-6.258 1.194t-6.258-1.194q-3.273-1.296-5.763-3.785-2.49-2.49-3.785-5.763Q7 27.24 7 23.997t1.194-6.258q1.296-3.273 3.785-5.763 2.49-2.49 5.763-3.785Q20.757 6.997 24 6.997t6.258 1.194q3.273 1.296 5.763 3.785 2.49 2.49 3.785 5.763m-10.22 5.672L26 19.825v13.172a2 2 0 1 1-4 0V19.825l-3.585 3.586a2.001 2.001 0 1 1-2.83-2.828l7-7a2 2 0 0 1 2.83 0l7 7a2 2 0 1 1-2.83 2.828"></path>
              </svg>
              <span>返回旧版</span>
            </button>
            <button className="w-full px-4 py-2 flex items-center gap-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <svg width="1em" height="1em" fill="none" viewBox="0 0 48 48">
                <path fill="currentColor" fillRule="evenodd" d="M37 10v3a2 2 0 1 0 4 0v-3q0-2.485-1.757-4.243Q37.485 4 35 4H13q-2.485 0-4.243 1.757Q7 7.515 7 10v28q0 2.485 1.757 4.243Q10.515 44 13 44h22q2.485 0 4.243-1.757Q41 40.485 41 38v-6a2 2 0 1 0-4 0v6q0 .828-.586 1.414T35 40H19V8h16q.828 0 1.414.586T37 10M15 8v32h-2q-.828 0-1.414-.586T11 38V10q0-.828.586-1.414T13 8zm26.486 9.304a2.559 2.559 0 0 1 1.131 4.313L30 34.837c-.174.174-.39.3-.625.368l-3.452.986a.722.722 0 0 1-.895-.894l.987-3.452c.067-.236.194-.451.367-.626L39 18a2.56 2.56 0 0 1 2.486-.696"></path>
              </svg>
              <span>更新日志</span>
            </button>
            <button className="w-full px-4 py-2 flex items-center gap-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <svg width="1em" height="1em" fill="none" viewBox="0 0 48 48">
                <path fill="currentColor" fillRule="evenodd" d="M43.526 31.73Q45 28.006 45 24t-1.474-7.73q-1.601-4.044-4.677-7.12-3.075-3.075-7.119-4.676Q28.006 3 24 3t-7.73 1.474q-4.044 1.601-7.12 4.677-3.075 3.075-4.676 7.119Q3 19.994 3 24t1.474 7.73q1.601 4.044 4.677 7.12 3.075 3.075 7.119 4.676Q19.994 45 24 45t7.73-1.474q4.044-1.601 7.12-4.677 3.075-3.075 4.676-7.119m-3.72-13.988Q41 20.757 41 24t-1.194 6.258q-1.296 3.273-3.785 5.763-2.49 2.49-5.763 3.785Q27.243 41 24 41t-6.258-1.194q-3.273-1.296-5.763-3.785-2.49-2.49-3.785-5.763Q7 27.243 7 24t1.194-6.258q1.296-3.273 3.785-5.763 2.49-2.49 5.763-3.785Q20.757 7 24 7t6.258 1.194q3.273 1.296 5.763 3.785 2.49 2.49 3.785 5.763M17 19.091V19q0-2.9 2.05-4.95T24 12t4.95 2.05T31 19v.25q0 1.57-.65 3t-1.833 2.462L26 26.91V28a2 2 0 1 1-4 0v-2a2 2 0 0 1 .685-1.507l3.202-2.794Q27 20.727 27 19.25V19q0-1.243-.879-2.121Q25.243 16 24 16t-2.121.879Q21 17.757 21 19v.09a2 2 0 1 1-4 0M24 37a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"></path>
              </svg>
              <span>帮助中心</span>
            </button>
            <button className="w-full px-4 py-2 flex items-center gap-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <svg width="1em" height="1em" fill="none" viewBox="0 0 48 48">
                <path fill="currentColor" fillRule="evenodd" d="M3 13v22q0 2.485 1.757 4.243Q6.515 41 9 41h30q2.485 0 4.243-1.757Q45 37.485 45 35V13q0-2.485-1.757-4.243Q41.485 7 39 7H9Q6.515 7 4.757 8.757 3 10.515 3 13m4.586 23.414Q7 35.828 7 35V13q0-.828.586-1.414T9 11h30q.828 0 1.414.586T41 13v22q0 .828-.586 1.414T39 37H9q-.828 0-1.414-.586M18.172 24l-5.586 5.586a2 2 0 1 0 2.829 2.828l7-7a2 2 0 0 0 0-2.828l-7-7a2 2 0 0 0-2.83 2.828zM35 33h-9a2 2 0 1 1 0-4h9a2 2 0 1 1 0 4"></path>
              </svg>
              <span>API接入</span>
            </button>
          </div>
        </div>

        {/* 右侧内容区 */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* 顶部分组标签栏 - 横向滚动 */}
          <div className="bg-white border-b border-gray-200 flex items-center overflow-x-auto">
            <div className="flex items-center px-4 py-2 gap-1 min-w-max">
              {groups.map((group, index) => (
                <button
                  key={index}
                  onClick={() => handleGroupClick(index)}
                  className={`px-3 py-1.5 text-sm whitespace-nowrap rounded transition-colors ${
                    activeGroupIndex === index
                      ? "bg-[#E6F7FF] text-[#1890FF]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>

          {/* 表格内容区 */}
          <div className="flex-1 bg-[#F5F5F6] overflow-hidden flex flex-col">
            <FormGroupsTable
              ref={formGroupsTableRef}
              onActiveGroupChange={(groupIndex) => setActiveGroupIndex(groupIndex)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}