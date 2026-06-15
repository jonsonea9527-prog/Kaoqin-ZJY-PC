import { ArrowLeft, Download, Upload, Check, ChevronDown, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner@2.0.3";
import { OrganizationTreeSidebar } from "../sidebars/OrganizationTreeSidebar";
import { DepartmentPersonSelector, SelectedItem } from "../shared/DepartmentPersonSelector";
import { FilterSelect } from "../shared/FilterSelect";
import { ImageWithFallback } from "../../figma/ImageWithFallback";
import modifyBalanceExample from "figma:asset/1de0cfaaf20669ffcdf1207d56ef6b21de7e589a.png";
import multiPeriodBalanceExample from "figma:asset/3ee741397db915866c487a837b29230d91a17bbe.png";
import incrementImportExample from "figma:asset/813d4a06ef6d1292e696f1da3f8ff50eda605292.png";

interface EmployeeLeaveBalanceModifyPageProps {
  onBack: () => void;
}

type TabType = "modify" | "multiPeriod" | "increment";

export function EmployeeLeaveBalanceModifyPage({ onBack }: EmployeeLeaveBalanceModifyPageProps) {
  // 当前标签页
  const [activeTab, setActiveTab] = useState<TabType>("modify");

  // 步骤完成状态 - 每个标签页独立管理
  const [modifySteps, setModifySteps] = useState({
    step1: false,
    step2: false,
    step3: false,
    step4: false,
  });

  const [multiPeriodSteps, setMultiPeriodSteps] = useState({
    step1: false,
    step2: false,
    step3: false,
    step4: false,
  });

  const [incrementSteps, setIncrementSteps] = useState({
    step1: false,
    step2: false,
    step3: false,
    step4: false,
  });

  // 假期选择
  const [selectedHolidays, setSelectedHolidays] = useState<string[]>([]);
  const holidays = [
    { id: "holiday1", name: "调休假" },
    { id: "holiday2", name: "庆" },
    { id: "holiday3", name: "测试育儿假" },
    { id: "holiday4", name: "年假" },
    { id: "holiday5", name: "假期过期提醒" },
    { id: "holiday6", name: "调休测试假期" },
    { id: "holiday7", name: "测试" },
    { id: "holiday8", name: "测试21111" },
    { id: "holiday9", name: "测试假期" },
    { id: "holiday10", name: "假期过期提醒123" },
    { id: "holiday11", name: "城市配额" },
    { id: "holiday12", name: "预支年假" },
  ];

  // 部门人员选择
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [employeeType, setEmployeeType] = useState("员工类型");
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  
  // 选择部门与人员弹窗
  const [showDepartmentSelector, setShowDepartmentSelector] = useState(false);

  // 文件选择
  const [modifySelectedFile, setModifySelectedFile] = useState<File | null>(null);
  const [multiPeriodSelectedFile, setMultiPeriodSelectedFile] = useState<File | null>(null);
  const [incrementSelectedFile, setIncrementSelectedFile] = useState<File | null>(null);

  // Loading状态
  const [isDownloading, setIsDownloading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // 下载进度状态
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [showDownloadProgress, setShowDownloadProgress] = useState(false);

  // 查看发放规则悬浮窗
  const [showRulesHover, setShowRulesHover] = useState(false);

  // 上传确认弹窗
  const [showUploadConfirm, setShowUploadConfirm] = useState(false);

  // 导入成功弹窗
  const [showImportSuccess, setShowImportSuccess] = useState(false);

  // 删除文件悬浮状态
  const [showFileDelete, setShowFileDelete] = useState(false);

  // 删除文件
  const handleDeleteFile = () => {
    // 清空对应标签页的文件
    switch (activeTab) {
      case "modify":
        setModifySelectedFile(null);
        break;
      case "multiPeriod":
        setMultiPeriodSelectedFile(null);
        break;
      case "increment":
        setIncrementSelectedFile(null);
        break;
    }

    // 重置步骤状态
    const currentSteps = getCurrentSteps();
    setCurrentSteps({ ...currentSteps, step3: false });
    toast.success("文件已删除");
  };

  // 获取当前标签页的步骤状态
  const getCurrentSteps = () => {
    switch (activeTab) {
      case "modify":
        return modifySteps;
      case "multiPeriod":
        return multiPeriodSteps;
      case "increment":
        return incrementSteps;
    }
  };

  // 获取当前正在进行的步骤编号
  const getCurrentStepNumber = () => {
    const steps = getCurrentSteps();
    if (!steps.step1) return 1;
    if (!steps.step2) return 2;
    if (!steps.step3) return 3;
    if (!steps.step4) return 4;
    return 5; // 所有步骤都完成了
  };

  // 获取当前标签页的文件
  const getCurrentFile = () => {
    switch (activeTab) {
      case "modify":
        return modifySelectedFile;
      case "multiPeriod":
        return multiPeriodSelectedFile;
      case "increment":
        return incrementSelectedFile;
    }
  };

  // 设置当前标签页的步骤
  const setCurrentSteps = (steps: any) => {
    switch (activeTab) {
      case "modify":
        setModifySteps(steps);
        break;
      case "multiPeriod":
        setMultiPeriodSteps(steps);
        break;
      case "increment":
        setIncrementSteps(steps);
        break;
    }
  };

  // 全选假期
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedHolidays(holidays.map(h => h.id));
    } else {
      setSelectedHolidays([]);
    }
  };

  // 切换假期选择
  const toggleHoliday = (holidayId: string) => {
    if (selectedHolidays.includes(holidayId)) {
      setSelectedHolidays(selectedHolidays.filter(id => id !== holidayId));
    } else {
      setSelectedHolidays([...selectedHolidays, holidayId]);
    }
  };

  // 下载模板
  const handleDownloadTemplate = () => {
    // 验证
    if (selectedHolidays.length === 0) {
      toast.error("请选择需要导出的假期");
      return;
    }

    if (!selectedDepartment || selectedDepartment === "全公司") {
      // 允许选择全公司
    }

    // 开始下载
    setIsDownloading(true);
    setShowDownloadProgress(true);
    setDownloadProgress(0);

    // 模拟下载过程
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setDownloadProgress(currentProgress);
      if (currentProgress >= 100) {
        clearInterval(interval);
        
        // 进度完成后，触发实际文件下载
        setTimeout(() => {
          setShowDownloadProgress(false);
          setIsDownloading(false);
          
          // 创建一个模拟的Excel文件下载
          const link = document.createElement('a');
          const fileName = activeTab === 'modify' ? '员工假期余额修改模板.xlsx' : 
                          activeTab === 'multiPeriod' ? '多有效期余额修改模板.xlsx' : 
                          '增量导入模板.xlsx';
          link.download = fileName;
          
          // 创建一个空的Blob作为模拟文件
          const blob = new Blob(['模板文件内容'], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          link.href = URL.createObjectURL(blob);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(link.href);
          
          toast.success("模板下载成功");
          
          // 只标记第一步完成
          const currentSteps = getCurrentSteps();
          setCurrentSteps({ ...currentSteps, step1: true });
        }, 300);
      }
    }, 150);
  };

  // 选择文件
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // 验证文件格式
      const validExtensions = [".xlsx", ".xls"];
      const fileExtension = file.name.substring(file.name.lastIndexOf("."));
      
      if (!validExtensions.includes(fileExtension.toLowerCase())) {
        toast.error("请选择正确的Excel文件");
        return;
      }

      // 设置对应标签页的文件
      switch (activeTab) {
        case "modify":
          setModifySelectedFile(file);
          break;
        case "multiPeriod":
          setMultiPeriodSelectedFile(file);
          break;
        case "increment":
          setIncrementSelectedFile(file);
          break;
      }

      const currentSteps = getCurrentSteps();
      setCurrentSteps({ ...currentSteps, step1: true, step2: true, step3: true });
      toast.success(`已选择：${file.name}`);
    }
  };

  // 上传文件
  const handleUpload = () => {
    const currentFile = getCurrentFile();
    if (!currentFile) {
      toast.error("请先选择文件");
      return;
    }

    setShowUploadConfirm(true);
  };

  // 确认上传
  const confirmUpload = () => {
    setShowUploadConfirm(false);
    setIsUploading(true);

    // 模拟上传过程
    setTimeout(() => {
      setIsUploading(false);
      const currentSteps = getCurrentSteps();
      setCurrentSteps({ ...currentSteps, step4: true });
      setShowImportSuccess(true);
    }, 2000);
  };

  const currentSteps = getCurrentSteps();
  const currentFile = getCurrentFile();
  const currentStepNum = getCurrentStepNumber();

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <button onClick={onBack} className="rounded p-1 cursor-pointer">
          <ArrowLeft className="w-5 h-5" style={{ color: '#666666' }} />
        </button>
        <span className="font-bold" style={{ fontSize: '16px', color: '#333333' }}>员工假期余额</span>
      </div>

      {/* 内容区 */}
      <div className="flex-1 overflow-y-auto">
        <div className="w-full px-6 py-6 bg-white">
          {/* 标签页导航 */}
          <div className="mb-3">
            <div className="flex items-center border-b" style={{ borderColor: '#E8E8E8' }}>
              <button
                onClick={() => setActiveTab("modify")}
                className={`py-3 px-4 transition-colors relative border rounded-t ${
                  activeTab === "modify"
                    ? "bg-white border-b-transparent"
                    : "text-gray-800 bg-gray-50 hover:bg-gray-100"
                }`}
                style={{ 
                  fontSize: "14px", 
                  borderColor: activeTab === "modify" ? '#E8E8E8 #E8E8E8 transparent #E8E8E8' : '#E8E8E8',
                  color: activeTab === "modify" ? '#1890FF' : undefined
                }}
              >
                修改余额
              </button>
              <button
                onClick={() => setActiveTab("multiPeriod")}
                className={`py-3 px-4 transition-colors relative border rounded-t ${
                  activeTab === "multiPeriod"
                    ? "bg-white border-b-transparent"
                    : "text-gray-800 bg-gray-50 hover:bg-gray-100"
                }`}
                style={{ 
                  fontSize: "14px", 
                  borderColor: activeTab === "multiPeriod" ? '#E8E8E8 #E8E8E8 transparent #E8E8E8' : '#E8E8E8',
                  color: activeTab === "multiPeriod" ? '#1890FF' : undefined
                }}
              >
                多有效期余额修改
              </button>
              <button
                onClick={() => setActiveTab("increment")}
                className={`py-3 px-4 transition-colors relative border rounded-t ${
                  activeTab === "increment"
                    ? "bg-white border-b-transparent"
                    : "text-gray-800 bg-gray-50 hover:bg-gray-100"
                }`}
                style={{ 
                  fontSize: "14px", 
                  borderColor: activeTab === "increment" ? '#E8E8E8 #E8E8E8 transparent #E8E8E8' : '#E8E8E8',
                  color: activeTab === "increment" ? '#1890FF' : undefined
                }}
              >
                增量导入
              </button>
            </div>
          </div>

          {/* 黄色提示条 - 仅在多有效期余额修改标签页显示 */}
          {activeTab === "multiPeriod" && (
            <div className="bg-yellow-50 rounded-lg py-2 px-4 mb-3 mt-6 flex items-start gap-3">
              <div className="w-8 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-3 text-yellow-600 mt-0.5" />
              </div>
              <p className="text-sm" style={{ color: "#856404" }}>
                多有效期余额导入目前仅支持按年发放的假期
              </p>
            </div>
          )}

          {/* 标签页内容区域 */}
          <div className="relative">
            {/* 第一步：下载模板 */}
            <div className="p-6 relative bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                  {1 < currentStepNum ? (
                    // 已完成的步骤：显示SVG图标
                    <svg viewBox="0 0 1024 1024" width="32" height="32" style={{ display: 'block' }}>
                      <path d="M512 0C228.430769 0 0 228.430769 0 512s228.430769 512 512 512 512-228.430769 512-512S795.569231 0 512 0z m0 945.230769C271.753846 945.230769 78.769231 752.246154 78.769231 512S271.753846 78.769231 512 78.769231s433.230769 192.984615 433.230769 433.230769-192.984615 433.230769-433.230769 433.230769z" fill="#0089FF" />
                      <path d="M716.8 330.830769l-208.738462 248.123077c-15.753846 15.753846-43.323077 19.692308-59.076923 7.876923L299.323077 472.615385c-15.753846-11.815385-43.323077-7.876923-55.138462 7.876923-11.815385 15.753846-7.876923 43.323077 7.876923 55.138461l149.661539 114.215385c19.692308 15.753846 47.261538 23.630769 74.830769 23.630769 35.446154 0 70.892308-15.753846 94.523077-43.323077l208.738462-248.123077c15.753846-15.753846 11.815385-43.323077-3.938462-55.138461-19.692308-15.753846-43.323077-15.753846-59.076923 3.938461z" fill="#0089FF" />
                    </svg>
                  ) : 1 === currentStepNum ? (
                    // 当前步骤：显示蓝底白字数字
                    <div 
                      className="flex items-center justify-center w-8 h-8 rounded-full"
                      style={{
                        backgroundColor: '#1890FF',
                        color: '#FFFFFF'
                      }}
                    >
                      1
                    </div>
                  ) : (
                    // 未开始的步骤：显示灰色边框白底数字
                    <div 
                      className="flex items-center justify-center w-8 h-8 rounded-full"
                      style={{
                        backgroundColor: '#FFFFFF',
                        color: '#999999',
                        border: '1px solid #D9D9D9'
                      }}
                    >
                      1
                    </div>
                  )}
                  {/* 竖线连接到下一步 */}
                  <div className="absolute left-1/2 -translate-x-1/2 w-px bg-gray-300" style={{ top: '40px', height: '410px' }}></div>
                </div>
                <h2 style={{ fontSize: "13px", color: "#333333", fontWeight: "bold" }}>下载员工假期余额模板</h2>
                
                {/* 按钮组 */}
                <button
                  onClick={handleDownloadTemplate}
                  disabled={isDownloading}
                  className="flex items-center gap-2 text-white px-3 py-1.5 rounded transition-colors"
                  style={{ 
                    fontSize: "11px",
                    backgroundColor: isDownloading ? '#91D5FF' : '#1890FF',
                    cursor: isDownloading ? 'not-allowed' : 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    if (!isDownloading) {
                      e.currentTarget.style.backgroundColor = '#40A9FF';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isDownloading) {
                      e.currentTarget.style.backgroundColor = '#1890FF';
                    }
                  }}
                >
                  {isDownloading ? "模板导出中..." : "下载模板"}
                </button>
                <button
                  onMouseEnter={() => setShowRulesHover(true)}
                  onMouseLeave={() => setShowRulesHover(false)}
                  className="bg-white text-gray-700 px-3 py-1.5 rounded border transition-colors cursor-pointer relative"
                  style={{ 
                    fontSize: "12px",
                    borderColor: '#D9D9D9'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.color = '#1890FF';
                    e.currentTarget.style.borderColor = '#1890FF';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.color = '#595959';
                    e.currentTarget.style.borderColor = '#D9D9D9';
                  }}
                >
                  查看发放规则
                  {/* 悬浮窗 */}
                  {showRulesHover && (
                    <div 
                      className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-lg z-[1000] w-[400px] p-4"
                      style={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}
                      onMouseEnter={() => setShowRulesHover(true)}
                      onMouseLeave={() => setShowRulesHover(false)}
                    >
                      <div className="space-y-2">
                        {activeTab === "modify" && (
                          <>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>调休假：加班时长自动计入调休余额</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>年假：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试：手动发放</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>假期过期提醒 123：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>司庆：每月动发放,每月2号</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>假期过期提醒：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试21111：每年自动发放,07-01</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>城市配额：每年自发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试育儿假：每年自动发放,子女出生日期</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>调休测试假期：手动发放</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试假期：每年自动发,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>预支年假：手动发放</div>
                            </div>
                          </>
                        )}
                        {activeTab === "multiPeriod" && (
                          <>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>年假：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>期过期提醒 123：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>假期过期提醒：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试21111：每年自动发放,07-01</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>城市配额：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试育儿假：年自动发放,子女出生日期</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>��试假期：每年自动发放,每年1月1日</div>
                            </div>
                          </>
                        )}
                        {activeTab === "increment" && (
                          <>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>调休假：加班时长自动计入调休余额</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>年假：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试：手动发放</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>假期过期提醒 123：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>司庆：每月自动发放,每月2号</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>假期过期提醒：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试21111：每年自动发放,07-01</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>城市配额：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试育儿假：每年自动发放,子女出生日期</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>调休测试假期：手动发放</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>测试假期：每年自动发放,每年1月1日</div>
                            </div>
                            <div className="pb-2">
                              <div style={{ fontSize: "12px", color: "#333333", textAlign: "left" }}>预支年假：手动发放</div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </button>
              </div>

              <div className="ml-11">
                {/* 假期选择 */}
                <div className="mb-6" style={{ padding: "16px" }}>
                  {/* 假期选择表格 */}
                  <table className="w-full border-collapse border border-gray-200">
                    <thead>
                      <tr style={{ backgroundColor: '#FFFFFF' }}>
                        <th 
                          colSpan={10} 
                          className="border-b border-gray-200"
                        >
                          <div className="flex items-center justify-between px-4 py-3">
                            <span style={{ fontSize: "12px", fontWeight: "500", color: "#262626" }}>
                              选择需要导入的假期
                            </span>
                            <button 
                              onClick={() => handleSelectAll(selectedHolidays.length !== holidays.length)}
                              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                            >
                              <div className="w-4 h-4 rounded-sm flex items-center justify-center" style={{ border: '1px solid #D9D9D9', backgroundColor: selectedHolidays.length === holidays.length ? '#1890FF' : '#FFFFFF' }}>
                                {selectedHolidays.length === holidays.length && (
                                  <Check className="w-3 h-3" style={{ color: '#FFFFFF' }} strokeWidth={3} />
                                )}
                              </div>
                              <span style={{ fontSize: "11px", color: "#595959" }}>全选</span>
                            </button>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* 第一行：前10个假期 */}
                      <tr>
                        {holidays.slice(0, 10).map((holiday) => (
                          <td 
                            key={holiday.id}
                            className="border-r border-b border-gray-200 last:border-r-0"
                          >
                            <button 
                              onClick={() => toggleHoliday(holiday.id)}
                              className="flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors px-2 py-2 w-full h-full"
                            >
                              <span style={{ fontSize: "12px", color: "#262626", lineHeight: "18px" }}>
                                {holiday.name}
                              </span>
                              <div className="w-4 h-4 flex-shrink-0 ml-1">
                                {selectedHolidays.includes(holiday.id) && (
                                  <div className="w-4 h-4 rounded-full bg-white flex items-center justify-center" style={{ border: '2px solid #1890FF' }}>
                                    <Check className="w-3 h-3" style={{ color: '#1890FF' }} strokeWidth={3} />
                                  </div>
                                )}
                              </div>
                            </button>
                          </td>
                        ))}
                      </tr>
                      {/* 第二行：剩余假期 */}
                      {holidays.length > 10 && (
                        <tr>
                          {holidays.slice(10).map((holiday) => (
                            <td 
                              key={holiday.id}
                              className="border-r border-b-0 border-gray-200 last:border-r-0"
                            >
                              <button 
                                onClick={() => toggleHoliday(holiday.id)}
                                className="flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors px-2 py-2 w-full h-full"
                              >
                                <span style={{ fontSize: "12px", color: "#262626", lineHeight: "18px" }}>
                                  {holiday.name}
                                </span>
                                <div className="w-4 h-4 flex-shrink-0 ml-1">
                                  {selectedHolidays.includes(holiday.id) && (
                                    <div className="w-4 h-4 rounded-full bg-white flex items-center justify-center" style={{ border: '2px solid #1890FF' }}>
                                      <Check className="w-3 h-3" style={{ color: '#1890FF' }} strokeWidth={3} />
                                    </div>
                                  )}
                                </div>
                              </button>
                            </td>
                          ))}
                          {/* 填充空单元到10列 */}
                          {Array.from({ length: 10 - holidays.slice(10).length }).map((_, index) => (
                            <td 
                              key={`empty-${index}`}
                              className="border-r border-b-0 border-gray-200 last:border-r-0"
                            >
                              <div className="px-2 py-2">&nbsp;</div>
                            </td>
                          ))}
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* 部门人员选择 */}
                <div className="flex items-center gap-4">
                  <div style={{ fontSize: "12px", color: "#666666", paddingLeft: "16px" }}>选择需要导入的部门/人员</div>
                  <button
                    onClick={() => setShowDepartmentSelector(true)}
                    className="flex items-center justify-between gap-2 px-4 py-2 border border-gray-300 rounded bg-white hover:border-blue-500 transition-colors cursor-pointer"
                    style={{ fontSize: "11px", minWidth: "200px" }}
                  >
                    <span style={{ color: "#666666" }}>{selectedDepartment || "\u00A0"}</span>
                  </button>
                  <FilterSelect
                    value={employeeType}
                    onChange={setEmployeeType}
                    options={["员工类型", "无类型", "全职", "兼职", "实习", "劳务派遣", "退休返聘", "劳务外包"]}
                    placeholder="员工类型"
                    width="160px"
                  />
                </div>
              </div>
            </div>

            {/* 第二步：填写模板说明 */}
            <div className="p-6 relative bg-white mt-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                  {2 < currentStepNum ? (
                    // 已完成的步骤：显示SVG图标
                    <svg viewBox="0 0 1024 1024" width="32" height="32" style={{ display: 'block' }}>
                      <path d="M512 0C228.430769 0 0 228.430769 0 512s228.430769 512 512 512 512-228.430769 512-512S795.569231 0 512 0z m0 945.230769C271.753846 945.230769 78.769231 752.246154 78.769231 512S271.753846 78.769231 512 78.769231s433.230769 192.984615 433.230769 433.230769-192.984615 433.230769-433.230769 433.230769z" fill="#0089FF" />
                      <path d="M716.8 330.830769l-208.738462 248.123077c-15.753846 15.753846-43.323077 19.692308-59.076923 7.876923L299.323077 472.615385c-15.753846-11.815385-43.323077-7.876923-55.138462 7.876923-11.815385 15.753846-7.876923 43.323077 7.876923 55.138461l149.661539 114.215385c19.692308 15.753846 47.261538 23.630769 74.830769 23.630769 35.446154 0 70.892308-15.753846 94.523077-43.323077l208.738462-248.123077c15.753846-15.753846 11.815385-43.323077-3.938462-55.138461-19.692308-15.753846-43.323077-15.753846-59.076923 3.938461z" fill="#0089FF" />
                    </svg>
                  ) : 2 === currentStepNum ? (
                    // 当前步骤：显示蓝底白字数字
                    <div 
                      className="flex items-center justify-center w-8 h-8 rounded-full"
                      style={{
                        backgroundColor: '#1890FF',
                        color: '#FFFFFF'
                      }}
                    >
                      2
                    </div>
                  ) : (
                    // 未开始的步骤：显示灰色边框白底数字
                    <div 
                      className="flex items-center justify-center w-8 h-8 rounded-full"
                      style={{
                        backgroundColor: '#FFFFFF',
                        color: '#999999',
                        border: '1px solid #D9D9D9'
                      }}
                    >
                      2
                    </div>
                  )}
                  {/* 竖线连接到下步 */}
                  <div className="absolute left-1/2 -translate-x-1/2 w-px bg-gray-300" style={{ top: '40px', height: '320px' }}></div>
                </div>
                <h2 style={{ fontSize: "13px", color: currentSteps.step2 ? "#333333" : "#999999", fontWeight: "bold" }}>在模板中输入修改后的余额</h2>
              </div>

              <div className="ml-11">
                <div className="bg-[rgb(255,255,255)] p-4 rounded mb-4">
                  <div style={{ fontSize: "12px", display: "flex", alignItems: "flex-start" }}>
                    <span style={{ color: "#333333" }}>示例：</span>
                    <span style={{ fontSize: "11px", color: "#666666" }}>
                      {activeTab === "modify" && "员工菲当前剩余年假12，年需新增3天，增加后年假一共15天，则应在Excel中输入15"}
                      {activeTab === "multiPeriod" && "员工芳菲当前剩余年假12天，其中去年剩余5天，今年发放7天；需要将去年的年假增加1今年的年假增加2天，则应在Excel中输入去年6，今年9"}
                      {activeTab === "increment" && "员工方菲当前剩余年假12天，需要增加1天，则应在Excel中输入1；"}
                    </span>
                  </div>
                </div>

                {/* 表格示例 */}
                <div className="inline-block">
                  {activeTab === "modify" && (
                    <img
                      src={modifyBalanceExample}
                      alt="修改余额示例"
                      style={{ width: '600px', height: '120px' }}
                      className="object-contain"
                    />
                  )}
                  {activeTab === "multiPeriod" && (
                    <img
                      src={multiPeriodBalanceExample}
                      alt="多有效期余额修改示例"
                      style={{ width: '1110px', height: '170px' }}
                      className="object-contain"
                    />
                  )}
                  {activeTab === "increment" && (
                    <img
                      src={incrementImportExample}
                      alt="增量导入示例"
                      style={{ width: '730px', height: '140px' }}
                      className="object-contain"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* 第三步：选择文件 */}
            <div className="p-6 relative bg-white mt-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                  {3 < currentStepNum ? (
                    // 已完成的步骤：显示SVG图标
                    <svg viewBox="0 0 1024 1024" width="32" height="32" style={{ display: 'block' }}>
                      <path d="M512 0C228.430769 0 0 228.430769 0 512s228.430769 512 512 512 512-228.430769 512-512S795.569231 0 512 0z m0 945.230769C271.753846 945.230769 78.769231 752.246154 78.769231 512S271.753846 78.769231 512 78.769231s433.230769 192.984615 433.230769 433.230769-192.984615 433.230769-433.230769 433.230769z" fill="#0089FF" />
                      <path d="M716.8 330.830769l-208.738462 248.123077c-15.753846 15.753846-43.323077 19.692308-59.076923 7.876923L299.323077 472.615385c-15.753846-11.815385-43.323077-7.876923-55.138462 7.876923-11.815385 15.753846-7.876923 43.323077 7.876923 55.138461l149.661539 114.215385c19.692308 15.753846 47.261538 23.630769 74.830769 23.630769 35.446154 0 70.892308-15.753846 94.523077-43.323077l208.738462-248.123077c15.753846-15.753846 11.815385-43.323077-3.938462-55.138461-19.692308-15.753846-43.323077-15.753846-59.076923 3.938461z" fill="#0089FF" />
                    </svg>
                  ) : 3 === currentStepNum ? (
                    // 当前步骤：显示蓝底白字数字
                    <div 
                      className="flex items-center justify-center w-8 h-8 rounded-full"
                      style={{
                        backgroundColor: '#1890FF',
                        color: '#FFFFFF'
                      }}
                    >
                      3
                    </div>
                  ) : (
                    // 未开始的步骤：显示灰色边框白底数字
                    <div 
                      className="flex items-center justify-center w-8 h-8 rounded-full"
                      style={{
                        backgroundColor: '#FFFFFF',
                        color: '#999999',
                        border: '1px solid #D9D9D9'
                      }}
                    >
                      3
                    </div>
                  )}
                  {/* 竖线连接到下一步 */}
                  <div className="absolute left-1/2 -translate-x-1/2 w-px bg-gray-300" style={{ top: '40px', height: '30px' }}></div>
                </div>
                <h2 style={{ fontSize: "13px", color: currentSteps.step3 ? "#333333" : "#999999", fontWeight: "bold" }}>请选择填写好的Excel文件</h2>
                
                {/* 选择模板按钮 */}
                <input
                  type="file"
                  id={`file-upload-${activeTab}`}
                  accept=".xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <label
                  htmlFor={`file-upload-${activeTab}`}
                  className="inline-flex items-center gap-2 text-white px-3 py-1.5 rounded cursor-pointer transition-colors"
                  style={{ 
                    fontSize: "11px",
                    backgroundColor: '#1890FF'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#40A9FF';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#1890FF';
                  }}
                >
                  选择模板
                </label>
                
                {/* 文件名展示 - 链接图标 + 文件名 + 悬浮删除 */}
                {currentFile && (
                  <div 
                    className="flex items-center gap-1.5 cursor-pointer"
                    style={{ marginLeft: '20px' }}
                    onMouseEnter={() => setShowFileDelete(true)}
                    onMouseLeave={() => setShowFileDelete(false)}
                  >
                    {/* 链接图标 */}
                    <svg width="14" height="14" viewBox="0 0 1024 1024" fill="none">
                      <path d="M824.01 147.68l-1.98-1.98c-104.74-104.75-275.21-104.77-379.99 0l-292.9 292.91c-12.13 12.13-12.13 31.79 0 43.91 12.13 12.13 31.78 12.13 43.91 0l292.9-292.91c80.55-80.56 211.6-80.54 292.16 0l1.98 1.98c80.54 80.55 80.54 211.62 0 292.16L672.67 591.17l-32.95 33.75-233.13 233.1c-49.39 49.37-129.74 49.37-179.11 0l-6.74-6.74c-23.92-23.93-37.09-55.73-37.09-89.56 0-33.82 13.18-65.63 37.1-89.55L330.23 562.7c0.03-0.03 0.08-0.04 0.11-0.07L535.58 357.4c20.46-20.45 53.76-20.46 74.2-0.01 20.47 20.47 20.47 53.77 0.01 74.23L385.81 655.57c-12.13 12.12-12.13 31.78 0 43.91 6.06 6.07 14.01 9.1 21.96 9.1 7.95 0 15.89-3.03 21.96-9.1L653.7 475.53c44.67-44.67 44.68-117.36 0-162.06-44.67-44.64-117.34-44.63-162.03 0.01l-65.7 65.69c-0.03 0.03-0.07 0.04-0.1 0.07L176.83 628.25c-73.6 73.58-73.61 193.34-0.01 266.94l6.74 6.74c36.8 36.81 85.13 55.19 133.47 55.19 48.33 0 96.67-18.4 133.47-55.19l232.28-232.25c0.03-0.03 0.07-0.04 0.1-0.07l5.23-5.26 0.24-0.24 135.66-136.44c104.75-104.77 104.75-275.23 0-379.99z" fill="#666666" />
                    </svg>
                    {/* 文件名 */}
                    <span style={{ fontSize: '12px', color: '#666666' }}>{currentFile.name}</span>
                    {/* 悬浮时显示删除图标 */}
                    {showFileDelete && (
                      <svg 
                        width="14" 
                        height="14" 
                        viewBox="0 0 16 16" 
                        fill="none" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteFile();
                        }}
                        style={{ cursor: 'pointer', marginLeft: '4px' }}
                      >
                        <path d="M12 4L4 12M4 4L12 12" stroke="#FF4D4F" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    )}
                  </div>
                )}
              </div>

            </div>

            {/* 第四步：上传文件 */}
            <div className="px-6 pb-6 pt-1 bg-white mt-1">
              <div className="flex items-center gap-3 mb-4">
                {/* 第4步特殊处理：上传成功后仍保持蓝底白字状态，不显示完成图标 */}
                {4 === currentStepNum || currentSteps.step4 ? (
                  // 当前步骤或已完成：都显示蓝底白字数字
                  <div 
                    className="flex items-center justify-center w-8 h-8 rounded-full"
                    style={{
                      backgroundColor: '#1890FF',
                      color: '#FFFFFF'
                    }}
                  >
                    4
                  </div>
                ) : (
                  // 未开始的步骤：显示灰色边框白底数字
                  <div 
                    className="flex items-center justify-center w-8 h-8 rounded-full"
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#999999',
                      border: '1px solid #D9D9D9'
                    }}
                  >
                    4
                  </div>
                )}
                <h2 style={{ fontSize: "13px", color: currentSteps.step4 ? "#333333" : "#999999", fontWeight: "bold" }}>上传修改好的员工假期余额</h2>
                
                {/* 上传按钮 */}
                <button
                  onClick={handleUpload}
                  disabled={!currentFile || isUploading}
                  className="px-3 py-1.5 rounded transition-colors"
                  style={{ 
                    fontSize: "11px",
                    backgroundColor: (!currentFile || isUploading) ? '#F5F5F5' : '#1890FF',
                    color: (!currentFile || isUploading) ? '#999999' : '#FFFFFF',
                    border: (!currentFile || isUploading) ? '1px solid #D9D9D9' : 'none',
                    cursor: (!currentFile || isUploading) ? 'not-allowed' : 'pointer',
                    opacity: (!currentFile || isUploading) ? 0.5 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (currentFile && !isUploading) {
                      e.currentTarget.style.backgroundColor = '#40A9FF';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (currentFile && !isUploading) {
                      e.currentTarget.style.backgroundColor = '#1890FF';
                    }
                  }}
                >
                  {isUploading ? "上传中..." : "上传"}
                </button>
              </div>

              <div className="ml-11">
                {/* 这里原本有上传按钮，已移到标题旁 */}
              </div>
            </div>
          </div>

          {/* 底部空白区域 */}
          <div style={{ height: '100px' }}></div>
        </div>
      </div>

      {/* 上传确认弹窗 */}
      {showUploadConfirm && (
        <>
          <div className="fixed z-[1001]" style={{ top: '65px', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(140, 140, 140, 0.5)' }} />
          <div className="fixed bg-white rounded-lg z-[1010]"
            style={{ 
              top: '185px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '416px',
              height: '163px',
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
              padding: '32px 32px 24px 32px'
            }}
          >
            <div className="flex items-start gap-3 mb-4">
              {/* 警告图标 */}
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" style={{ flexShrink: 0, marginTop: '2px' }}>
                <circle cx="11" cy="11" r="10" stroke="#FAAD14" strokeWidth="2" fill="none"/>
                <text x="11" y="16" textAnchor="middle" fill="#FAAD14" fontSize="16" fontWeight="bold">?</text>
              </svg>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#333333', marginBottom: '8px' }}>覆盖系统余额</h3>
                <p style={{ fontSize: '14px', color: '#666666', lineHeight: '1.5' }}>
                  上传成功后，Excel中的余额会覆盖系统中的余额
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowUploadConfirm(false)}
                className="border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                style={{ 
                  width: '64px',
                  height: '32px',
                  borderRadius: '5px',
                  color: '#666666',
                  fontSize: '14px'
                }}
              >
                取消
              </button>
              <button
                onClick={confirmUpload}
                className="text-white rounded transition-colors"
                style={{ 
                  width: '64px',
                  height: '32px',
                  borderRadius: '5px',
                  backgroundColor: '#1890FF',
                  fontSize: '14px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#40A9FF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#1890FF';
                }}
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}

      {/* 导入成功弹窗 */}
      {showImportSuccess && (
        <>
          <div className="fixed z-[1001]" style={{ top: '65px', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(140, 140, 140, 0.5)' }} />
          <div className="fixed bg-white rounded-lg z-[1010]"
            style={{ 
              top: '185px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '416px',
              height: '142px',
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
              padding: '32px 32px 24px 32px'
            }}
          >
            <div className="flex items-start gap-3 mb-6">
              {/* 成功图标 */}
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" style={{ flexShrink: 0, marginTop: '2px' }}>
                <circle cx="11" cy="11" r="10" stroke="#52C41A" strokeWidth="2" fill="none"/>
                <path d="M7 11.5L10.5 15L15 8.5" stroke="#52C41A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#333333' }}>导入成功</h3>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowImportSuccess(false)}
                className="text-white rounded transition-colors"
                style={{ 
                  width: '64px',
                  height: '32px',
                  borderRadius: '5px',
                  backgroundColor: '#1890FF',
                  fontSize: '14px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#40A9FF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#1890FF';
                }}
              >
                OK
              </button>
            </div>
          </div>
        </>
      )}

      {/* 组织构侧边栏 */}
      <OrganizationTreeSidebar
        isExpanded={isSidebarExpanded}
        onClose={() => setIsSidebarExpanded(false)}
        selectedDepartment={selectedDepartment}
        onSelectDepartment={setSelectedDepartment}
      />

      {/* 选择门与人员弹窗 */}
      <DepartmentPersonSelector
        isOpen={showDepartmentSelector}
        onClose={() => setShowDepartmentSelector(false)}
        onConfirm={(selectedItems: SelectedItem[]) => {
          // 将选择的门和人员名称组合显示
          const names = selectedItems.map(item => item.name);
          const displayText = names.length > 0 ? names.join("、") : "全公司";
          setSelectedDepartment(displayText);
        }}
        title="选择门与人员"
      />

      {/* 下载进度弹窗 */}
      {showDownloadProgress && (
        <>
          <div className="fixed z-[1001]" style={{ top: '65px', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(140, 140, 140, 0.5)' }} />
          <div 
            className="fixed bg-white rounded-lg z-[1020] flex flex-col justify-between"
            style={{ 
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '520px',
              height: '150px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              padding: '20px 24px'
            }}
          >
            <div className="flex items-center justify-between">
              <span style={{ fontSize: '14px', color: '#333333' }}>模板导出中，请稍等...</span>
              <button 
                onClick={() => setShowDownloadProgress(false)}
                className="cursor-pointer hover:opacity-70 transition-opacity"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M12 4L4 12M4 4L12 12" stroke="#999999" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            <div className="flex-1 flex items-center">
              <div className="w-full" style={{ position: 'relative' }}>
                <div 
                  className="rounded-full" 
                  style={{ 
                    width: '100%', 
                    height: '8px', 
                    backgroundColor: '#F0F0F0'
                  }}
                >
                  <div 
                    className="rounded-full transition-all duration-150" 
                    style={{ 
                      width: `${downloadProgress}%`, 
                      height: '100%', 
                      backgroundColor: '#1890FF'
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end">
              <span style={{ fontSize: '14px', color: '#666666' }}>{downloadProgress}%</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}